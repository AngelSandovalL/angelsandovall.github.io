# FastAPI REST API Reference

The backend exposes a compact, strictly validated REST API under `/api/*`. In AWS production, Amazon CloudFront proxies `/api/*` same-origin directly to the AWS Lambda Function URL (`src.api.lambda_handler.handler`).

---

## Endpoints

### `GET /api/health`
Returns backend health, active storage mode (`dynamodb` in AWS, `sqlite` locally), and loaded portfolio languages.

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "app_env": "production",
  "storage": "dynamodb",
  "ses_enabled": false,
  "languages": ["es", "en"]
}
```

---

### `GET /api/portfolio?lang=es|en`
Returns the structured bilingual portfolio JSON (`data/portfolio.es.json` or `data/portfolio.en.json`).

- **Query parameter:** `lang` (`"es"` or `"en"`, default `"es"`). Invalid values return `422 Unprocessable Entity`.

---

### `POST /api/contact`
Validates and persists a contact form submission to DynamoDB (or local SQLite) with optional Amazon SES notification.

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@company.com",
  "subject": "Microsoft Fabric Role",
  "message": "Hi Angel, we would love to connect regarding a BI & Fabric opportunity.",
  "lang": "en",
  "website": ""
}
```

**Built-in Protections:**
1. **Pydantic v2 Validation:** Enforces email format, min/max lengths, and whitespace stripping (`422` on invalid input).
2. **Honeypot (`website`):** Non-empty values are silently accepted (`id: "msg_filtered"`) without writing to DynamoDB or sending SES emails.
3. **Sliding-Window Rate Limit:** Limits each SHA-256 hashed client IP to `CONTACT_RATE_LIMIT_PER_HOUR` (default `5`) messages/hour (`429 Too Many Requests`).
4. **Auto-Expiry TTL:** DynamoDB records automatically expire after 180 days (`expires_at`).

**Response (`201 Created`):**
```json
{
  "saved": true,
  "id": "msg_a1b2c3d4e5f6",
  "created_at": "2026-12-19T05:00:00+00:00",
  "notified_email": false,
  "detail": "Message saved successfully."
}
```

---

### `GET /api/metrics` & `POST /api/metrics/event`
Tracks anonymous aggregate counters (`page_view`, `cv_download_es`, `cv_download_en`, `project_open`) without storing PII or cookies.

**`POST /api/metrics/event` Request:**
```json
{ "event": "cv_download_es" }
```

**Response (`200 OK`):**
```json
{
  "page_view": 42,
  "cv_download_es": 7,
  "cv_download_en": 5,
  "project_open": 19
}
```
