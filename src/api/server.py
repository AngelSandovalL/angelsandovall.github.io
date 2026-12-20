"""FastAPI application serving portfolio APIs locally and on AWS Lambda."""

from __future__ import annotations

import json
import logging
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from src.api.schemas import (
    ContactRequest,
    ContactResponse,
    HealthResponse,
    MetricEventRequest,
    MetricsSummaryResponse,
)
from src.config import Settings, get_settings
from src.storage.repository import PortfolioRepository, create_repository

logger = logging.getLogger("portfolio.api")


@lru_cache(maxsize=4)
def _load_portfolio_json(data_dir: str, lang: str) -> dict[str, Any]:
    path = Path(data_dir) / f"portfolio.{lang}.json"
    if not path.exists():
        raise FileNotFoundError(f"Portfolio dataset not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def _extract_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def _send_ses_notification(settings: Settings, payload: ContactRequest, msg_id: str) -> bool:
    """Optionally send an email via Amazon SES (Free Tier) when configured."""
    if not settings.ses_from_email or not settings.ses_to_email:
        return False
    try:
        import boto3

        ses = boto3.client("ses", region_name=settings.aws_region)
        body_text = (
            f"New portfolio message ({msg_id})\n"
            f"Name: {payload.name}\n"
            f"Email: {payload.email}\n"
            f"Subject: {payload.subject}\n"
            f"Language: {payload.lang}\n\n"
            f"{payload.message}\n"
        )
        ses.send_email(
            Source=settings.ses_from_email,
            Destination={"ToAddresses": [settings.ses_to_email]},
            ReplyToAddresses=[payload.email],
            Message={
                "Subject": {"Data": f"[Portfolio] {payload.subject}", "Charset": "UTF-8"},
                "Body": {"Text": {"Data": body_text, "Charset": "UTF-8"}},
            },
        )
        return True
    except Exception as exc:  # pragma: no cover - network/IAM runtime guard
        logger.warning("SES notification failed for %s: %s", msg_id, exc)
        return False


def create_app(settings: Settings | None = None, repository: PortfolioRepository | None = None) -> FastAPI:
    cfg = settings or get_settings()
    repo = repository or create_repository(cfg)

    app = FastAPI(
        title="Angel Sandoval Portfolio API",
        version="2.0.0",
        description="Serverless FastAPI backend (AWS Lambda + DynamoDB Always Free / local SQLite).",
        docs_url="/api/docs" if cfg.app_env != "production" else None,
        redoc_url=None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    def get_repo() -> PortfolioRepository:
        return repo

    @app.get("/api/health", response_model=HealthResponse, tags=["system"])
    def health_check() -> HealthResponse:
        available_langs = [
            lang for lang in ("es", "en") if (cfg.data_dir / f"portfolio.{lang}.json").exists()
        ]
        return HealthResponse(
            status="ok",
            app_env=cfg.app_env,
            storage=cfg.storage_backend,  # type: ignore[arg-type]
            ses_enabled=bool(cfg.ses_from_email and cfg.ses_to_email),
            languages=available_langs,
        )

    @app.get("/api/portfolio", tags=["content"])
    def get_portfolio(lang: Literal["es", "en"] = Query(default="es")) -> dict[str, Any]:
        try:
            return _load_portfolio_json(str(cfg.data_dir), lang)
        except FileNotFoundError as exc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc

    @app.post("/api/contact", response_model=ContactResponse, status_code=status.HTTP_201_CREATED, tags=["contact"])
    def submit_contact(
        payload: ContactRequest,
        request: Request,
        store: PortfolioRepository = Depends(get_repo),
    ) -> ContactResponse:
        # Silent honeypot acceptance to neutralize automated spam bots without leaking validation
        if payload.website:
            return ContactResponse(
                saved=True,
                id="msg_filtered",
                created_at="1970-01-01T00:00:00+00:00",
                notified_email=False,
                detail="Message accepted.",
            )

        client_ip = _extract_client_ip(request)
        recent_count = store.count_recent_contacts(client_ip=client_ip, window_seconds=3600)
        if recent_count >= cfg.contact_rate_limit_per_hour:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many messages sent recently. Please try again later or email directly.",
            )

        receipt = store.save_contact_message(
            name=payload.name,
            email=payload.email,
            subject=payload.subject,
            message=payload.message,
            lang=payload.lang,
            client_ip=client_ip,
        )
        notified = _send_ses_notification(cfg, payload, receipt["id"])

        return ContactResponse(
            saved=True,
            id=receipt["id"],
            created_at=receipt["created_at"],
            notified_email=notified,
            detail="Message saved successfully.",
        )

    @app.get("/api/metrics", response_model=MetricsSummaryResponse, tags=["telemetry"])
    def read_metrics(store: PortfolioRepository = Depends(get_repo)) -> MetricsSummaryResponse:
        totals = store.get_metrics()
        return MetricsSummaryResponse(**totals)

    @app.post("/api/metrics/event", response_model=MetricsSummaryResponse, tags=["telemetry"])
    def record_metric_event(
        payload: MetricEventRequest,
        store: PortfolioRepository = Depends(get_repo),
    ) -> MetricsSummaryResponse:
        totals = store.increment_metric(payload.event)
        return MetricsSummaryResponse(**totals)

    # Single-process local production mode (mirrors valorscout-pro): serve built Vite SPA when present
    if cfg.frontend_dist_dir.exists() and (cfg.frontend_dist_dir / "index.html").exists():
        assets_dir = cfg.frontend_dist_dir / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str) -> FileResponse:
            if full_path.startswith("api/"):
                raise HTTPException(status_code=404, detail="API route not found")
            candidate = cfg.frontend_dist_dir / full_path
            if full_path and candidate.is_file():
                return FileResponse(candidate)
            return FileResponse(cfg.frontend_dist_dir / "index.html")

    return app


app = create_app()
