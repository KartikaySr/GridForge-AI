"""ASGI entrypoint for Vercel; provision schema separately before serving traffic."""

import os

from cloud.portal import create_portal_app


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
    return os.environ["GRIDFORGE_WEB_ORIGIN"]


app = create_portal_app(
    os.environ["GRIDFORGE_CLOUD_DATABASE_URL"],
    _resolve_origin(),
    secure=True,
    migrate=False,
    loginless=True,
)
