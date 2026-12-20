"""Pydantic v2 request and response contracts for the portfolio API."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    app_env: str
    storage: Literal["dynamodb", "sqlite"]
    ses_enabled: bool
    languages: list[str]


class ContactRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180)
    subject: str = Field(default="Portfolio Inquiry", max_length=160)
    message: str = Field(..., min_length=10, max_length=2500)
    lang: Literal["es", "en"] = "es"
    website: str = Field(default="", max_length=120, description="Honeypot field (must stay empty)")

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        if not EMAIL_REGEX.match(value):
            raise ValueError("Invalid email address format.")
        return value.lower()

    @field_validator("subject")
    @classmethod
    def normalize_subject(cls, value: str) -> str:
        return value or "Portfolio Inquiry"


class ContactResponse(BaseModel):
    saved: bool
    id: str
    created_at: str
    notified_email: bool = False
    detail: str


class MetricEventRequest(BaseModel):
    event: Literal["page_view", "cv_download_es", "cv_download_en", "project_open"]


class MetricsSummaryResponse(BaseModel):
    page_view: int = 0
    cv_download_es: int = 0
    cv_download_en: int = 0
    project_open: int = 0
