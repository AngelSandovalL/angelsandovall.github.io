"""Runtime configuration loader for local development and AWS Lambda."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - optional inside minimal Lambda package
    def load_dotenv(*_args, **_kwargs) -> bool:
        return False


PROJECT_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(PROJECT_ROOT / ".env")


def _parse_csv(raw: str | None, default: list[str]) -> list[str]:
    if not raw:
        return list(default)
    items = [item.strip() for item in raw.split(",") if item.strip()]
    return items or list(default)


@dataclass(frozen=True)
class Settings:
    app_env: str = field(default_factory=lambda: os.getenv("APP_ENV", "local"))
    aws_region: str = field(default_factory=lambda: os.getenv("AWS_REGION", "us-east-1"))
    dynamodb_table: str = field(default_factory=lambda: os.getenv("DYNAMODB_TABLE_NAME", "").strip())
    sqlite_path: Path = field(
        default_factory=lambda: Path(
            os.getenv("PORTFOLIO_DB_PATH", str(PROJECT_ROOT / "data" / "portfolio_local.db"))
        )
    )
    data_dir: Path = field(default_factory=lambda: Path(os.getenv("PORTFOLIO_DATA_DIR", str(PROJECT_ROOT / "data"))))
    frontend_dist_dir: Path = field(
        default_factory=lambda: Path(os.getenv("FRONTEND_DIST_DIR", str(PROJECT_ROOT / "frontend" / "dist")))
    )
    cors_origins: list[str] = field(
        default_factory=lambda: _parse_csv(
            os.getenv("CORS_ALLOW_ORIGINS"),
            ["http://localhost:5173", "http://127.0.0.1:5173", "http://127.0.0.1:8000"],
        )
    )
    ses_from_email: str = field(default_factory=lambda: os.getenv("SES_FROM_EMAIL", "").strip())
    ses_to_email: str = field(default_factory=lambda: os.getenv("SES_TO_EMAIL", "langel.sand@gmail.com").strip())
    contact_rate_limit_per_hour: int = field(
        default_factory=lambda: int(os.getenv("CONTACT_RATE_LIMIT_PER_HOUR", "5"))
    )

    @property
    def storage_backend(self) -> str:
        return "dynamodb" if self.dynamodb_table else "sqlite"


def get_settings() -> Settings:
    return Settings()
