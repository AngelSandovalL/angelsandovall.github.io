"""Validate bilingual portfolio JSON parity and schema integrity."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_DIR = PROJECT_ROOT / "data"


def _collect_key_shape(obj: Any, prefix: str = "") -> set[str]:
    keys: set[str] = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            full = f"{prefix}.{k}" if prefix else k
            keys.add(full)
            keys.update(_collect_key_shape(v, full))
    elif isinstance(obj, list) and obj:
        keys.update(_collect_key_shape(obj[0], f"{prefix}[]"))
    return keys


def validate_portfolio_files(data_dir: Path = DATA_DIR) -> list[str]:
    errors: list[str] = []
    es_path = data_dir / "portfolio.es.json"
    en_path = data_dir / "portfolio.en.json"

    if not es_path.exists():
        errors.append(f"Missing {es_path}")
    if not en_path.exists():
        errors.append(f"Missing {en_path}")
    if errors:
        return errors

    es = json.loads(es_path.read_text(encoding="utf-8"))
    en = json.loads(en_path.read_text(encoding="utf-8"))

    es_keys = _collect_key_shape(es)
    en_keys = _collect_key_shape(en)

    only_es = sorted(es_keys - en_keys)
    only_en = sorted(en_keys - es_keys)
    if only_es:
        errors.append(f"Keys only in ES: {only_es}")
    if only_en:
        errors.append(f"Keys only in EN: {only_en}")

    for section in ("kpis",):
        if len(es.get(section, [])) != len(en.get(section, [])):
            errors.append(f"Length mismatch in '{section}': ES={len(es[section])} vs EN={len(en[section])}")

    if len(es["experience"]["roles"]) != len(en["experience"]["roles"]):
        errors.append("Experience roles length mismatch between ES and EN")

    es_project_ids = [p["id"] for p in es["projects"]["items"]]
    en_project_ids = [p["id"] for p in en["projects"]["items"]]
    if es_project_ids != en_project_ids:
        errors.append(f"Project IDs mismatch: ES={es_project_ids} vs EN={en_project_ids}")

    for lang_name, doc in (("es", es), ("en", en)):
        for proj in doc["projects"]["items"]:
            if "placeholder" in proj["title"].lower() or "placeholder" in proj["summary"].lower():
                errors.append(f"Placeholder text found in {lang_name} project {proj['id']}")
            if proj["visibility"] == "public" and not proj.get("repo_url"):
                errors.append(f"Public project {proj['id']} ({lang_name}) missing repo_url")

    return errors


def main() -> int:
    errors = validate_portfolio_files()
    if errors:
        for err in errors:
            print(f"[ERROR] {err}", file=sys.stderr)
        return 1
    print("[OK] portfolio.es.json and portfolio.en.json passed structural & content validation.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
