"""AWS Lambda ASGI adapter powered by Mangum.

Configured for Lambda Function URLs (and compatible with API Gateway HTTP API v2).
"""

from __future__ import annotations

from mangum import Mangum

from src.api.server import app

handler = Mangum(app, lifespan="off")
