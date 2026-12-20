"""Persistence layer for contact inquiries and anonymous portfolio metrics.

Production (AWS Free Tier): Single-table DynamoDB (PROVISIONED 5 RCU / 5 WCU — Always Free).
Local development & pytest: Lightweight SQLite file (zero AWS credentials needed).
"""

from __future__ import annotations

import hashlib
import sqlite3
import time
import uuid
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from src.config import Settings


ALLOWED_METRIC_EVENTS = {"page_view", "cv_download_es", "cv_download_en", "project_open"}
CONTACT_TTL_DAYS = 180


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _hash_ip(client_ip: str) -> str:
    return hashlib.sha256(client_ip.encode("utf-8")).hexdigest()[:16]


class PortfolioRepository(ABC):
    """Unified repository interface for local SQLite and AWS DynamoDB."""

    @abstractmethod
    def save_contact_message(
        self,
        *,
        name: str,
        email: str,
        subject: str,
        message: str,
        lang: str,
        client_ip: str,
    ) -> dict[str, Any]:
        """Persist a validated contact inquiry and return its receipt metadata."""

    @abstractmethod
    def count_recent_contacts(self, client_ip: str, window_seconds: int = 3600) -> int:
        """Count submissions from the same hashed IP within the sliding window."""

    @abstractmethod
    def increment_metric(self, event_name: str) -> dict[str, int]:
        """Atomically increment an anonymous counter and return updated totals."""

    @abstractmethod
    def get_metrics(self) -> dict[str, int]:
        """Return all anonymous portfolio telemetry counters."""


class SQLiteRepository(PortfolioRepository):
    """Local-first SQLite repository for development, single-process mode, and tests."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS contact_messages (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    subject TEXT NOT NULL,
                    message TEXT NOT NULL,
                    lang TEXT NOT NULL,
                    ip_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    created_epoch INTEGER NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_contact_ip_epoch
                    ON contact_messages (ip_hash, created_epoch);

                CREATE TABLE IF NOT EXISTS portfolio_metrics (
                    metric_key TEXT PRIMARY KEY,
                    metric_value INTEGER NOT NULL DEFAULT 0,
                    updated_at TEXT NOT NULL
                );
                """
            )
            now = _utc_now_iso()
            for key in ALLOWED_METRIC_EVENTS:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO portfolio_metrics (metric_key, metric_value, updated_at)
                    VALUES (?, 0, ?)
                    """,
                    (key, now),
                )

    def save_contact_message(
        self,
        *,
        name: str,
        email: str,
        subject: str,
        message: str,
        lang: str,
        client_ip: str,
    ) -> dict[str, Any]:
        msg_id = f"msg_{uuid.uuid4().hex[:12]}"
        created_at = _utc_now_iso()
        created_epoch = int(time.time())
        ip_hash = _hash_ip(client_ip)

        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO contact_messages
                    (id, name, email, subject, message, lang, ip_hash, created_at, created_epoch)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (msg_id, name, email, subject, message, lang, ip_hash, created_at, created_epoch),
            )
        return {"id": msg_id, "created_at": created_at}

    def count_recent_contacts(self, client_ip: str, window_seconds: int = 3600) -> int:
        cutoff = int(time.time()) - window_seconds
        ip_hash = _hash_ip(client_ip)
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT COUNT(*) AS cnt
                FROM contact_messages
                WHERE ip_hash = ? AND created_epoch >= ?
                """,
                (ip_hash, cutoff),
            ).fetchone()
            return int(row["cnt"]) if row else 0

    def increment_metric(self, event_name: str) -> dict[str, int]:
        if event_name not in ALLOWED_METRIC_EVENTS:
            raise ValueError(f"Unsupported metric event: {event_name}")
        now = _utc_now_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO portfolio_metrics (metric_key, metric_value, updated_at)
                VALUES (?, 1, ?)
                ON CONFLICT(metric_key) DO UPDATE SET
                    metric_value = metric_value + 1,
                    updated_at = excluded.updated_at
                """,
                (event_name, now),
            )
        return self.get_metrics()

    def get_metrics(self) -> dict[str, int]:
        totals = {key: 0 for key in sorted(ALLOWED_METRIC_EVENTS)}
        with self._connect() as conn:
            rows = conn.execute("SELECT metric_key, metric_value FROM portfolio_metrics").fetchall()
            for row in rows:
                totals[str(row["metric_key"])] = int(row["metric_value"])
        return totals


class DynamoDBRepository(PortfolioRepository):
    """Single-table AWS DynamoDB repository designed for AWS Always Free Tier.

    Key schema:
      - Contact message:  PK = "CONTACT#<ip_hash>", SK = "<epoch>#<msg_id>"
      - Telemetry metric: PK = "METRICS",            SK = "GLOBAL"
    """

    def __init__(self, table_name: str, aws_region: str) -> None:
        import boto3  # Imported lazily so local dev without boto3 still works cleanly

        self._dynamodb = boto3.resource("dynamodb", region_name=aws_region)
        self._table = self._dynamodb.Table(table_name)

    def save_contact_message(
        self,
        *,
        name: str,
        email: str,
        subject: str,
        message: str,
        lang: str,
        client_ip: str,
    ) -> dict[str, Any]:
        msg_id = f"msg_{uuid.uuid4().hex[:12]}"
        created_at = _utc_now_iso()
        epoch = int(time.time())
        ttl = epoch + CONTACT_TTL_DAYS * 86400
        ip_hash = _hash_ip(client_ip)

        self._table.put_item(
            Item={
                "pk": f"CONTACT#{ip_hash}",
                "sk": f"{epoch}#{msg_id}",
                "id": msg_id,
                "name": name,
                "email": email,
                "subject": subject,
                "message": message,
                "lang": lang,
                "created_at": created_at,
                "created_epoch": epoch,
                "expires_at": ttl,
            }
        )
        return {"id": msg_id, "created_at": created_at}

    def count_recent_contacts(self, client_ip: str, window_seconds: int = 3600) -> int:
        from boto3.dynamodb.conditions import Key

        cutoff = int(time.time()) - window_seconds
        ip_hash = _hash_ip(client_ip)
        resp = self._table.query(
            KeyConditionExpression=Key("pk").eq(f"CONTACT#{ip_hash}") & Key("sk").gte(f"{cutoff}#"),
            Select="COUNT",
        )
        return int(resp.get("Count", 0))

    def increment_metric(self, event_name: str) -> dict[str, int]:
        if event_name not in ALLOWED_METRIC_EVENTS:
            raise ValueError(f"Unsupported metric event: {event_name}")

        resp = self._table.update_item(
            Key={"pk": "METRICS", "sk": "GLOBAL"},
            UpdateExpression="ADD #field :inc SET updated_at = :now",
            ExpressionAttributeNames={"#field": event_name},
            ExpressionAttributeValues={":inc": 1, ":now": _utc_now_iso()},
            ReturnValues="ALL_NEW",
        )
        attrs = resp.get("Attributes", {})
        return {key: int(attrs.get(key, 0)) for key in sorted(ALLOWED_METRIC_EVENTS)}

    def get_metrics(self) -> dict[str, int]:
        resp = self._table.get_item(Key={"pk": "METRICS", "sk": "GLOBAL"})
        item = resp.get("Item", {})
        return {key: int(item.get(key, 0)) for key in sorted(ALLOWED_METRIC_EVENTS)}


def create_repository(settings: Settings) -> PortfolioRepository:
    if settings.dynamodb_table:
        return DynamoDBRepository(table_name=settings.dynamodb_table, aws_region=settings.aws_region)
    return SQLiteRepository(db_path=settings.sqlite_path)
