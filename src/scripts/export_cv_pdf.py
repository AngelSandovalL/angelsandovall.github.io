"""Export ATS-friendly PDF CVs from content/cv/*.md into frontend/public/assets/docs/.

Usage:
    python -m src.scripts.export_cv_pdf
"""

from __future__ import annotations

import html
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
CV_SOURCE_DIR = PROJECT_ROOT / "content" / "cv"
CV_OUTPUT_DIR = PROJECT_ROOT / "frontend" / "public" / "assets" / "docs"

CV_PAIRS = [
    ("CV_Angel_Sandoval_ES.md", "CV_Angel_Sandoval_ES.pdf", "es"),
    ("CV_Angel_Sandoval_EN.md", "CV_Angel_Sandoval_EN.pdf", "en"),
]


def _inline_markdown(text: str) -> str:
    escaped = html.escape(text.replace(r"\~", "~"))
    escaped = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"\*(.+?)\*", r"<em>\1</em>", escaped)
    return escaped


def markdown_cv_to_html(md_text: str, lang: str) -> str:
    lines = [line.rstrip() for line in md_text.splitlines()]
    body_parts: list[str] = []
    in_list = False
    header_done = False

    def close_list() -> None:
        nonlocal in_list
        if in_list:
            body_parts.append("</ul>")
            in_list = False

    idx = 0
    while idx < len(lines):
        line = lines[idx].strip()
        if not line:
            close_list()
            idx += 1
            continue

        if line.startswith("# "):
            close_list()
            name = _inline_markdown(line[2:].strip())
            # Capture optional subtitle & contact lines directly beneath H1
            subtitle = ""
            contact = ""
            lookahead = idx + 1
            while lookahead < len(lines) and not lines[lookahead].strip():
                lookahead += 1
            if lookahead < len(lines) and lines[lookahead].strip().startswith("**") and lines[lookahead].strip().endswith("**"):
                subtitle = _inline_markdown(lines[lookahead].strip().strip("*"))
                idx = lookahead
                lookahead += 1
                while lookahead < len(lines) and not lines[lookahead].strip():
                    lookahead += 1
            if lookahead < len(lines) and "·" in lines[lookahead] and not lines[lookahead].strip().startswith("#"):
                contact = _inline_markdown(lines[lookahead].strip())
                idx = lookahead
            body_parts.append(
                "<header class='cv-header'>"
                f"<h1>{name}</h1>"
                + (f"<p class='cv-role'>{subtitle}</p>" if subtitle else "")
                + (f"<p class='cv-contact'>{contact}</p>" if contact else "")
                + "</header>"
            )
            header_done = True
            idx += 1
            continue

        if line.startswith("## "):
            close_list()
            body_parts.append(f"<h2>{_inline_markdown(line[3:].strip())}</h2>")
            idx += 1
            continue

        if line.startswith("### "):
            close_list()
            title_html = _inline_markdown(line[4:].strip())
            # Look ahead for date line right beneath H3
            lookahead = idx + 1
            while lookahead < len(lines) and not lines[lookahead].strip():
                lookahead += 1
            date_html = ""
            if lookahead < len(lines) and re.match(r"^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Ene|Abr|Ago|Dic|\d{4})", lines[lookahead].strip()):
                date_html = f"<span class='cv-date'>{_inline_markdown(lines[lookahead].strip())}</span>"
                idx = lookahead
            body_parts.append(f"<div class='role-head'><h3>{title_html}</h3>{date_html}</div>")
            idx += 1
            continue

        if line.startswith("- "):
            if not in_list:
                body_parts.append("<ul>")
                in_list = True
            body_parts.append(f"<li>{_inline_markdown(line[2:].strip())}</li>")
            idx += 1
            continue

        close_list()
        cls = " class='lead'" if not header_done else ""
        body_parts.append(f"<p{cls}>{_inline_markdown(line)}</p>")
        idx += 1

    close_list()
    body_html = "\n".join(body_parts)
    return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8" />
  <title>Luis Angel Sandoval Lopez - CV</title>
  <style>
    @page {{
      size: letter;
      margin: 0.45in 0.55in;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      font-size: 9.5pt;
      line-height: 1.38;
      margin: 0;
    }}
    .cv-header {{
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }}
    h1 {{
      font-size: 18pt;
      margin: 0 0 2px 0;
      letter-spacing: -0.02em;
      color: #0f172a;
    }}
    .cv-role {{
      font-size: 10.5pt;
      font-weight: 600;
      color: #1d4ed8;
      margin: 0 0 4px 0;
    }}
    .cv-contact {{
      font-size: 8.8pt;
      color: #475569;
      margin: 0;
    }}
    h2 {{
      font-size: 10.5pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 2px;
      margin: 11px 0 6px 0;
    }}
    .role-head {{
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin: 7px 0 3px 0;
    }}
    h3 {{
      font-size: 9.8pt;
      margin: 0;
      color: #0f172a;
    }}
    .cv-date {{
      font-size: 8.6pt;
      font-weight: 600;
      color: #475569;
      white-space: nowrap;
    }}
    p {{
      margin: 0 0 5px 0;
      color: #1e293b;
    }}
    ul {{
      margin: 2px 0 6px 0;
      padding-left: 16px;
    }}
    li {{
      margin-bottom: 2.5px;
      color: #1e293b;
    }}
    strong {{
      color: #0f172a;
    }}
  </style>
</head>
<body>
{body_html}
</body>
</html>
"""


def _find_headless_browser() -> str | None:
    candidates = [
        "chromium",
        "chromium-browser",
        "google-chrome",
        "google-chrome-stable",
        "msedge",
        "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
        "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "/mnt/c/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",
    ]
    for candidate in candidates:
        resolved = shutil.which(candidate)
        if resolved:
            return resolved
        if Path(candidate).exists():
            return candidate
    return None


def _render_pdf(html_content: str, output_pdf: Path) -> str:
    output_pdf.parent.mkdir(parents=True, exist_ok=True)

    # 1. Try WeasyPrint if installed
    try:
        from weasyprint import HTML  # type: ignore[import-not-found]

        HTML(string=html_content).write_pdf(str(output_pdf))
        return "weasyprint"
    except Exception:
        pass

    # 2. Try headless Chromium/Chrome/Edge
    browser = _find_headless_browser()
    if browser:
        with tempfile.TemporaryDirectory() as tmp:
            html_file = Path(tmp) / "cv.html"
            html_file.write_text(html_content, encoding="utf-8")
            html_arg = html_file.as_uri()
            out_arg = str(output_pdf)
            if browser.endswith(".exe"):
                # Convert WSL paths to Windows paths for Windows browser binaries
                html_win = subprocess.check_output(["wslpath", "-w", str(html_file)], text=True).strip()
                out_win = subprocess.check_output(["wslpath", "-w", str(output_pdf)], text=True).strip()
                html_arg = f"file:///{html_win.replace(chr(92), '/')}"
                out_arg = out_win
            subprocess.run(
                [
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-sandbox",
                    "--no-pdf-header-footer",
                    f"--print-to-pdf={out_arg}",
                    html_arg,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return f"browser:{Path(browser).name}"

    raise RuntimeError(
        "No PDF renderer available (install weasyprint or chromium/google-chrome/msedge)."
    )


def main() -> int:
    for src_name, out_name, lang in CV_PAIRS:
        src_path = CV_SOURCE_DIR / src_name
        out_path = CV_OUTPUT_DIR / out_name
        if not src_path.exists():
            print(f"[ERROR] Missing CV markdown source: {src_path}", file=sys.stderr)
            return 1
        html_doc = markdown_cv_to_html(src_path.read_text(encoding="utf-8"), lang=lang)
        engine = _render_pdf(html_doc, out_path)
        print(f"[OK] Generated {out_path.relative_to(PROJECT_ROOT)} via {engine}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
