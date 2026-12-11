"""Unit tests for unified .env.local loader and 3-key Groq advisory provider."""

from __future__ import annotations

import json
from pathlib import Path
from uuid import uuid4

import httpx
import pytest

from edge.storage.repository import Repository
from services.ai.contracts import Evidence
from services.ai.providers import GroqAdvisoryProvider, LocalEvidenceProvider
from services.ai.service import AIService
from services.config.env import demo_credentials, groq_api_keys, load_local_env, parse_env_text
from services.portal.contracts import PortalLogin
from services.security.contracts import Login


def _sample_evidence() -> list[Evidence]:
    return [
        Evidence(
            document_id=uuid4(),
            revision=1,
            title="Pasteurizer Food Safety SOP",
            source="sop/pasteurizer.md",
            chunk_id=uuid4(),
            start=0,
            end=65,
            digest="a" * 64,
            citation="sop/pasteurizer.md#1",
            excerpt="Pasteurizer FMCG-PST-01 is CRITICAL food-safety locked at 72C.",
            score=0.98,
        )
    ]


def test_parse_and_load_local_env(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("GRIDFORGE_DEMO_USERNAME", raising=False)
    monkeypatch.delenv("GRIDFORGE_DEMO_PASSWORD", raising=False)
    monkeypatch.delenv("GRIDFORGE_GROQ_API_KEY_1", raising=False)
    monkeypatch.delenv("GRIDFORGE_GROQ_API_KEY_2", raising=False)
    monkeypatch.delenv("GRIDFORGE_GROQ_API_KEY_3", raising=False)
    monkeypatch.delenv("GRIDFORGE_GROQ_API_KEYS", raising=False)

    env_text = """
    # Comment line
    GRIDFORGE_DEMO_USERNAME=ProjectMemo
    GRIDFORGE_DEMO_PASSWORD="12345678"
    export GRIDFORGE_GROQ_API_KEY_1=gsk_alpha
    GRIDFORGE_GROQ_API_KEY_2=gsk_beta
    GRIDFORGE_GROQ_API_KEY_3=gsk_gamma
    """
    assert parse_env_text(env_text)["GRIDFORGE_DEMO_PASSWORD"] == "12345678"

    (tmp_path / ".env.local").write_text(env_text, encoding="utf-8")
    loaded = load_local_env(tmp_path)
    assert loaded["GRIDFORGE_DEMO_USERNAME"] == "ProjectMemo"
    assert demo_credentials() == ("ProjectMemo", "12345678")
    assert groq_api_keys() == ["gsk_alpha", "gsk_beta", "gsk_gamma"]


def test_eight_char_password_accepted_by_contracts() -> None:
    assert Login(username="ProjectMemo", password="12345678").username == "ProjectMemo"
    assert PortalLogin(username="ProjectMemo", password="12345678").username == "ProjectMemo"


def test_groq_provider_rotates_and_fails_over_on_429() -> None:
    seen_auth: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        auth = request.headers["Authorization"]
        seen_auth.append(auth)
        if auth == "Bearer gsk_key_1":
            return httpx.Response(429, json={"error": {"message": "rate limited"}})
        return httpx.Response(
            200,
            json={
                "choices": [
                    {
                        "message": {
                            "content": (
                                "FMCG-PST-01 stays locked for food safety [sop/pasteurizer.md#1]."
                            )
                        }
                    }
                ]
            },
        )

    provider = GroqAdvisoryProvider(
        ["gsk_key_1", "gsk_key_2", "gsk_key_3"],
        transport=httpx.MockTransport(handler),
    )
    answer = provider.answer("Why is pasteurizer locked?", _sample_evidence())
    assert "[sop/pasteurizer.md#1]" in answer
    assert seen_auth == ["Bearer gsk_key_1", "Bearer gsk_key_2"]

    # Next call starts on key 2 (round-robin rotation)
    provider.answer("Second question?", _sample_evidence())
    assert seen_auth[-1] == "Bearer gsk_key_2"


def test_groq_provider_appends_citations_and_falls_back_when_offline() -> None:
    def no_citation_handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={"choices": [{"message": {"content": "Pasteurizer cannot be shed."}}]},
        )

    provider = GroqAdvisoryProvider(
        ["gsk_key_1"],
        transport=httpx.MockTransport(no_citation_handler),
    )
    answer = provider.answer("Can we shed pasteurizer?", _sample_evidence())
    assert "Sources: [sop/pasteurizer.md#1]" in answer

    def offline_handler(_request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("offline")

    offline_provider = GroqAdvisoryProvider(
        ["gsk_key_1", "gsk_key_2", "gsk_key_3"],
        transport=httpx.MockTransport(offline_handler),
    )
    fallback_answer = offline_provider.answer("Can we shed pasteurizer?", _sample_evidence())
    assert "Retrieved source excerpts" in fallback_answer
    assert "[sop/pasteurizer.md#1]" in fallback_answer


def test_groq_provider_sql_strips_fences_and_selects_provider_cleanly(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def sql_handler(_request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            content=json.dumps(
                {
                    "choices": [
                        {
                            "message": {
                                "content": (
                                    "```sql\n"
                                    "SELECT asset_id, value_kw, quality, flags, observed_at "
                                    "FROM ai_telemetry ORDER BY observed_at DESC LIMIT 20;\n"
                                    "```"
                                )
                            }
                        }
                    ]
                }
            ),
        )

    provider = GroqAdvisoryProvider(
        ["gsk_key_1"],
        transport=httpx.MockTransport(sql_handler),
    )
    sql = provider.sql("Show latest load telemetry")
    assert sql == (
        "SELECT asset_id, value_kw, quality, flags, observed_at "
        "FROM ai_telemetry ORDER BY observed_at DESC LIMIT 20"
    )

    # AIService selects GroqAdvisoryProvider when keys exist, else falls back cleanly to Local
    repo = Repository(None)
    try:
        monkeypatch.setenv("GRIDFORGE_AI_PROVIDER", "groq")
        monkeypatch.delenv("GRIDFORGE_GROQ_API_KEYS", raising=False)
        for k in (
            "GRIDFORGE_GROQ_API_KEY_1",
            "GRIDFORGE_GROQ_API_KEY_2",
            "GRIDFORGE_GROQ_API_KEY_3",
            "GROQ_API_KEY",
        ):
            monkeypatch.delenv(k, raising=False)
        assert isinstance(AIService(repo).provider, LocalEvidenceProvider)

        monkeypatch.setenv("GRIDFORGE_GROQ_API_KEYS", "gsk_1,gsk_2,gsk_3")
        selected = AIService(repo).provider
        assert isinstance(selected, GroqAdvisoryProvider)
        assert "3-key pool" in selected.name
    finally:
        repo.close()
