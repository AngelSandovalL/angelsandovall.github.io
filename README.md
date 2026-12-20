# Angel Sandoval — Professional Portfolio (AWS Free Tier Serverless)

Bilingual (**ES / EN**) professional portfolio for **Luis Angel Sandoval Lopez** (*Power BI Developer | BI & Microsoft Fabric*), built on the exact full-stack architecture of [`valorscout-pro`](https://github.com/AngelSandovalL/valorscout-pro) (**React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Recharts + Lucide** and **Python 3.12 + FastAPI + Pydantic v2 + pytest**) and engineered to run **100% within the AWS Free Tier**.

---

## Architecture Overview

```mermaid
flowchart LR
    Visitor["Visitor Browser\n(HTTPS · HTTP/2 & HTTP/3)"] --> CF["Amazon CloudFront\n(Always Free: 1 TB / 10M req/mo)\nSPA Function + Security Headers"]
    CF -->|"/* (Static SPA & PDFs)"| S3[("Amazon S3\nPrivate Bucket + OAC\nfrontend/dist")]
    CF -->|"/api/* (Same-Origin)"| Lambda["AWS Lambda (Python 3.12 · ARM64)\nFastAPI + Mangum\nFunction URL (No API GW Fee)"]
    Lambda <--> DDB[("Amazon DynamoDB\nPROVISIONED 5 RCU / 5 WCU\n(Always Free: 25 RCU/WCU, 25 GB)")]
    Lambda -.->|"Optional"| SES["Amazon SES\nContact Email Notification"]
```

### Why 100% AWS Free Tier?
- **Amazon CloudFront (Always Free):** 1 TB data transfer out/month + 10M HTTP/HTTPS requests/month + 2M CloudFront Function invocations/month.
- **AWS Lambda + Function URL (Always Free):** 1M requests/month + 400,000 GB-seconds/month with **zero API Gateway charges**.
- **Amazon DynamoDB (Always Free):** Provisioned `5 RCU / 5 WCU` sits comfortably inside the permanent **25 RCU / 25 WCU / 25 GB** Always Free tier, with 180-day TTL on contact messages.
- **Amazon S3 (Private + OAC):** Built SPA is `< 2 MB`, aggressively cached at CloudFront edge (`max-age=31536000, immutable` on hashed bundles).
- **Zero hidden costs:** No NAT Gateway, no RDS, no ALB, no KMS CMK, no mandatory Route 53 hosted zone, and CloudWatch Logs capped at 7 days retention.
- **Static-only resilience:** All ES/EN portfolio content is bundled at build time (`data/portfolio.{es,en}.json`), so the site loads instantaneously with 0 ms API latency and falls back to `mailto:` if deployed without the Lambda backend.

---

## Documentation Index

- **[docs/README.md](docs/README.md)** — Documentation overview.
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Full system topology, local vs. AWS runtime modes, and $0/month Free Tier cost breakdown.
- **[docs/API_REFERENCE.md](docs/API_REFERENCE.md)** — FastAPI REST endpoints, Pydantic v2 contracts, honeypot, and rate limiting.
- **[docs/AWS_DEPLOYMENT.md](docs/AWS_DEPLOYMENT.md)** — Step-by-step AWS SAM deploy guide, GitHub Actions OIDC setup, billing alarms, custom domain guide, and content update workflow.

---

## Quickstart (Local Development — `mamba` `ds` environment)

### 1. Environment Setup
```bash
mamba env update -n ds -f environment.yml   # or: mamba env create -f environment.yml
mamba activate ds
cp .env.example .env
cd frontend && npm install && cd ..
```

### 2. Validate, Test & Build
```bash
python -m src.scripts.validate_content
pytest -v
cd frontend && npm run build && cd ..
```

### 3. Run Locally
- **Single-process production preview (`http://127.0.0.1:8000`):**
  ```bash
  uvicorn src.api.server:app --port 8000
  ```
- **Hot-reload development mode (2 terminals):**
  - Terminal 1 (API): `uvicorn src.api.server:app --reload --port 8000`
  - Terminal 2 (UI): `cd frontend && npm run dev` (`http://localhost:5173`)

### 4. Regenerate ATS-Friendly CV PDFs from Markdown
```bash
python -m src.scripts.export_cv_pdf
```

---

## Project Structure

```text
.
├── content/cv/               # Source Markdown CVs (ES & EN)
├── data/                     # Bilingual single source of truth (portfolio.es.json & portfolio.en.json)
├── src/
│   ├── config.py             # Runtime settings (.env & AWS Lambda env vars)
│   ├── storage/repository.py # Dual storage: AWS DynamoDB (Always Free) / Local SQLite
│   ├── api/                  # FastAPI server, Pydantic v2 schemas & Mangum Lambda handler
│   └── scripts/              # Content parity validator & CV Markdown-to-PDF exporter
├── frontend/                 # React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + Recharts + Lucide
├── infra/                    # AWS SAM template (S3 + CloudFront OAC + Lambda + DynamoDB)
├── .github/workflows/        # CI (test + typecheck + build) & AWS OIDC CD deploy
├── docs/                     # Modular architecture, API & AWS Free Tier runbooks
└── tests/                    # pytest API & content integrity suite
```
