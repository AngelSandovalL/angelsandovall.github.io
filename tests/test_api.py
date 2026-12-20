"""FastAPI integration tests (SQLite local mode & serverless request contracts)."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from src.api.server import create_app
from src.config import PROJECT_ROOT, Settings


@pytest.fixture()
def client(tmp_path: Path) -> TestClient:
    settings = Settings(
        app_env="test",
        dynamodb_table="",
        sqlite_path=tmp_path / "test_portfolio.db",
        data_dir=PROJECT_ROOT / "data",
        frontend_dist_dir=tmp_path / "no_dist",
        contact_rate_limit_per_hour=2,
    )
    app = create_app(settings=settings)
    return TestClient(app)


def test_health_endpoint(client: TestClient):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["storage"] == "sqlite"
    assert set(body["languages"]) == {"es", "en"}


def test_portfolio_endpoint_es_and_en(client: TestClient):
    for lang in ("es", "en"):
        resp = client.get(f"/api/portfolio?lang={lang}")
        assert resp.status_code == 200
        body = resp.json()
        assert body["meta"]["lang"] == lang
        assert body["hero"]["name"] == "Luis Angel Sandoval Lopez"
        assert len(body["projects"]["items"]) >= 6


def test_portfolio_invalid_lang_returns_422(client: TestClient):
    resp = client.get("/api/portfolio?lang=fr")
    assert resp.status_code == 422


def test_contact_submission_validation_honeypot_and_rate_limit(client: TestClient):
    # Invalid payload (message too short, invalid email)
    bad = client.post(
        "/api/contact",
        json={"name": "A", "email": "not-an-email", "message": "short"},
    )
    assert bad.status_code == 422

    # Honeypot triggers silent acceptance without counting toward rate limit
    bot = client.post(
        "/api/contact",
        json={
            "name": "Spam Bot",
            "email": "bot@example.com",
            "subject": "Buy now",
            "message": "Automated spam message content here.",
            "website": "https://spam.example.com",
        },
    )
    assert bot.status_code == 201
    assert bot.json()["id"] == "msg_filtered"

    # Two valid submissions succeed (limit = 2/hour)
    for idx in range(2):
        ok = client.post(
            "/api/contact",
            headers={"x-forwarded-for": "203.0.113.10"},
            json={
                "name": f"Recruiter {idx}",
                "email": f"recruiter{idx}@company.com",
                "subject": "Data Engineer role",
                "message": "Hola Angel, nos encantaria platicar sobre una vacante de Microsoft Fabric.",
                "lang": "es",
            },
        )
        assert ok.status_code == 201
        data = ok.json()
        assert data["saved"] is True
        assert data["id"].startswith("msg_")

    # Third submission from same IP within window triggers HTTP 429
    limited = client.post(
        "/api/contact",
        headers={"x-forwarded-for": "203.0.113.10"},
        json={
            "name": "Recruiter 3",
            "email": "recruiter3@company.com",
            "subject": "Follow up",
            "message": "Another inquiry from the same IP within the same hour.",
            "lang": "en",
        },
    )
    assert limited.status_code == 429


def test_metrics_increment_and_read(client: TestClient):
    initial = client.get("/api/metrics")
    assert initial.status_code == 200
    assert initial.json()["page_view"] == 0

    inc = client.post("/api/metrics/event", json={"event": "page_view"})
    assert inc.status_code == 200
    assert inc.json()["page_view"] == 1

    inc_cv = client.post("/api/metrics/event", json={"event": "cv_download_es"})
    assert inc_cv.status_code == 200
    assert inc_cv.json()["cv_download_es"] == 1

    bad_event = client.post("/api/metrics/event", json={"event": "invalid_event"})
    assert bad_event.status_code == 422
