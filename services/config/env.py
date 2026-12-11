"""Load gitignored .env.local variables for local runtime, triangle demos, and advisory AI."""

from __future__ import annotations

import os
from pathlib import Path

DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile"
_PLACEHOLDER_PREFIXES = ("replace-with-", "your-", "gsk_your_", "gsk_replace_")


def _strip_quotes(value: str) -> str:
    if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
        return value[1:-1]
    return value


def parse_env_text(text: str) -> dict[str, str]:
    parsed: dict[str, str] = {}
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        key, _, value = line.partition("=")
        key = key.strip()
        if not key:
            continue
        parsed[key] = _strip_quotes(value.strip())
    return parsed


def load_local_env(root: Path | None = None, *, override: bool = False) -> dict[str, str]:
    """Populate os.environ from .env.local (and .env fallback) without clobbering existing vars."""
    base = root or Path(__file__).resolve().parents[2]
    loaded: dict[str, str] = {}
    for filename in (".env.local", ".env"):
        candidate = base / filename
        if not candidate.is_file():
            continue
        for key, value in parse_env_text(candidate.read_text(encoding="utf-8")).items():
            if override or key not in os.environ:
                os.environ[key] = value
                loaded[key] = value
    return loaded


def _clean_secret(value: str | None) -> str | None:
    if not value:
        return None
    stripped = value.strip()
    if not stripped:
        return None
    lower = stripped.lower()
    if any(lower.startswith(prefix) for prefix in _PLACEHOLDER_PREFIXES):
        return None
    return stripped


def demo_credentials() -> tuple[str | None, str | None]:
    """Return configured demo (username, password) from env when both are non-placeholder."""
    username = _clean_secret(os.environ.get("GRIDFORGE_DEMO_USERNAME"))
    password = _clean_secret(os.environ.get("GRIDFORGE_DEMO_PASSWORD"))
    if username and password:
        return username, password
    return None, None


def groq_api_keys() -> list[str]:
    """Return ordered, deduplicated Groq API keys from GRIDFORGE_GROQ_API_KEYS or numbered vars."""
    candidates: list[str] = []
    combined = os.environ.get("GRIDFORGE_GROQ_API_KEYS", "")
    if combined:
        candidates.extend(part.strip() for part in combined.split(","))
    for name in (
        "GRIDFORGE_GROQ_API_KEY_1",
        "GRIDFORGE_GROQ_API_KEY_2",
        "GRIDFORGE_GROQ_API_KEY_3",
        "GROQ_API_KEY",
    ):
        value = os.environ.get(name)
        if value:
            candidates.append(value.strip())
    keys: list[str] = []
    for item in candidates:
        cleaned = _clean_secret(item)
        if cleaned and cleaned not in keys:
            keys.append(cleaned)
    return keys


def groq_model() -> str:
    return (os.environ.get("GRIDFORGE_GROQ_MODEL") or DEFAULT_GROQ_MODEL).strip()
