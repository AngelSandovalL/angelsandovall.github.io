"""Tests validating bilingual JSON parity, CV markdown sources, and assets."""

from __future__ import annotations

import json
from pathlib import Path

from src.scripts.validate_content import validate_portfolio_files

PROJECT_ROOT = Path(__file__).resolve().parent.parent


def test_bilingual_portfolio_json_validation():
    errors = validate_portfolio_files(PROJECT_ROOT / "data")
    assert errors == [], f"Content validation failed: {errors}"


def test_cv_markdown_sources_exist():
    assert (PROJECT_ROOT / "content" / "cv" / "CV_Angel_Sandoval_ES.md").is_file()
    assert (PROJECT_ROOT / "content" / "cv" / "CV_Angel_Sandoval_EN.md").is_file()


def test_public_assets_exist():
    assert (PROJECT_ROOT / "frontend" / "public" / "assets" / "images" / "AS_profile.webp").is_file()
    assert (PROJECT_ROOT / "frontend" / "public" / "assets" / "docs" / "CV_Angel_Sandoval_ES.pdf").is_file()
    assert (PROJECT_ROOT / "frontend" / "public" / "assets" / "docs" / "CV_Angel_Sandoval_EN.pdf").is_file()


def test_featured_projects_include_public_and_enterprise():
    for lang in ("es", "en"):
        doc = json.loads((PROJECT_ROOT / "data" / f"portfolio.{lang}.json").read_text(encoding="utf-8"))
        ids = {p["id"] for p in doc["projects"]["items"]}
        assert "valorscout-pro" in ids
        assert "workforce-2025" in ids
        assert "fabric-medallion-migration" in ids
        assert any(p["visibility"] == "public" for p in doc["projects"]["items"])
        assert any(p["visibility"] == "enterprise" for p in doc["projects"]["items"])


def test_no_phone_numbers_exposed_in_public_content():
    import re

    phone_pattern = re.compile(r"(\+\d{1,3}[\s.-]?)?\b\d{2,3}[\s.-]\d{4}[\s.-]\d{4}\b")
    paths = [
        PROJECT_ROOT / "data" / "portfolio.es.json",
        PROJECT_ROOT / "data" / "portfolio.en.json",
        PROJECT_ROOT / "content" / "cv" / "CV_Angel_Sandoval_ES.md",
        PROJECT_ROOT / "content" / "cv" / "CV_Angel_Sandoval_EN.md",
    ]
    for path in paths:
        content = path.read_text(encoding="utf-8")
        assert not phone_pattern.search(content), f"Phone number found in {path}"

