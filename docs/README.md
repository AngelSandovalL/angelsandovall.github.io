# Technical Documentation Index

This folder documents the architecture, API contracts, and AWS Free Tier deployment runbooks for **Angel Sandoval's Portfolio**.

- **[System Architecture & AWS Free Tier Cost Breakdown](ARCHITECTURE.md)** — Component topology, dual storage layer (DynamoDB / SQLite), local vs. AWS runtimes, and Free Tier guardrails.
- **[FastAPI REST API Reference](API_REFERENCE.md)** — Endpoints, Pydantic v2 request/response models, spam protection, and rate limiting.
- **[AWS Deployment & Operations Guide](AWS_DEPLOYMENT.md)** — Deploying via AWS SAM CLI or GitHub Actions OIDC, setting a `$0.01` billing alarm, attaching a custom domain later, and updating CV/projects.
