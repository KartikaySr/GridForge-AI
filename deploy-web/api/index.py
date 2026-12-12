"""Standalone Vercel ASGI entrypoint for GridForge Web & Mobile Portal."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from cloud.portal import create_portal_app  # noqa: E402


def _resolve_origin() -> str:
    explicit = os.environ.get("GRIDFORGE_WEB_ORIGIN", "").strip().rstrip("/")
    if explicit:
        return explicit
    prod_host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL", "").strip()
    if prod_host:
        return f"https://{prod_host}"
    deploy_host = os.environ.get("VERCEL_URL", "").strip()
    if deploy_host:
        return f"https://{deploy_host}"
    raise RuntimeError(
        "Set GRIDFORGE_WEB_ORIGIN to your Vercel HTTPS URL (e.g. https://your-app.vercel.app)"
    )


app = create_portal_app(
    os.environ["GRIDFORGE_CLOUD_DATABASE_URL"],
    _resolve_origin(),
    secure=True,
    migrate=False,
    loginless=True,
)
