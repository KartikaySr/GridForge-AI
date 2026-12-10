from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4

import pytest

from edge.storage.repository import Repository
from services.ai.contracts import AskRequest
from services.demonstration.contracts import DemoStep
from services.demonstration.service import DemoService
from services.dispatch.permissions import SIMULATION_PERMISSIONS, PermissionDenied, Principal
from services.registry.contracts import Asset, Facility, Organization, ProductionLine, SignalMapping
from services.reporting.contracts import ProductionWrite, ReportComparisonRequest
from services.reporting.service import ReportingService
from services.security.audit import AuditService
from services.security.contracts import Login, UserWrite
from services.security.identity import IdentityService
from services.security.policy import ROLES
from simulator.profiles import FMCG_STARTUP_PROFILE, get_profile


def _actor(demo: DemoService) -> Principal:
    return Principal(
        "fmcg-test-operator",
        demo.repo.org_id,
        demo.repo.facility_id,
        SIMULATION_PERMISSIONS,
        datetime.now(UTC) + timedelta(hours=1),
    )


def test_fmcg_profile_bootstrap_and_env_preservation(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    with pytest.raises(ValueError, match="Unknown simulation profile"):
        get_profile("nonexistent-industry")

    db_path = tmp_path / "fmcg.db"
    monkeypatch.setenv("GRIDFORGE_SIMULATION_PROFILE", "fmcg-startup")
    repo = Repository(db_path)
    try:
        records = repo.registry.records()
        org = next(r.entity for r in records if isinstance(r.entity, Organization))
        facility = next(r.entity for r in records if isinstance(r.entity, Facility))
        lines = [r.entity for r in records if isinstance(r.entity, ProductionLine)]
        assets = [r.entity for r in records if isinstance(r.entity, Asset)]
        mappings = [r.entity for r in records if isinstance(r.entity, SignalMapping)]

        assert "BrightCrate FMCG Labs" in org.name
        assert facility.timezone == "Asia/Kolkata"
        assert len(lines) == 3
        assert len(assets) == 8
        assert len(mappings) == 8
        assert sum(a.rated_kw for a in assets) == pytest.approx(1800.0)
        critical_ids = {a.id for a in assets if a.criticality == "CRITICAL"}
        assert critical_ids == {"FMCG-PAS-01", "FMCG-FIL-01"}
    finally:
        repo.close()

    # Reopening an existing database preserves its stored registry even if the env var changes.
    monkeypatch.setenv("GRIDFORGE_SIMULATION_PROFILE", "default")
    reopened = Repository(db_path)
    try:
        assets = [r.entity for r in reopened.registry.records() if isinstance(r.entity, Asset)]
        assert len(assets) == 8
        assert any(a.id == "FMCG-PAS-01" for a in assets)
    finally:
        reopened.close()


def test_fmcg_rehearsal_enforces_safety_gates_penalties_knowledge_and_reports() -> None:
    demo = DemoService(profile="fmcg-startup")
    actor = _actor(demo)
    try:
        for action in ("normal", "bad", "peak", "propose", "approve", "verify", "explain"):
            demo.step(DemoStep(request_id=uuid4(), action=action), actor)

        assert demo.run is not None
        assert demo.run.status == "PROPOSED"
        candidates = {c.asset_id: c for c in demo.run.candidates}

        # Food-safety critical equipment must be hard-excluded.
        for critical_id in ("FMCG-PAS-01", "FMCG-FIL-01"):
            candidate = candidates[critical_id]
            assert not candidate.eligible
            assert candidate.selected_kw == 0
            failed_codes = {c.code for c in candidate.constraints if not c.passed}
            assert "NONCRITICAL" in failed_codes
            assert "SIMULATED_CAPABILITY" in failed_codes

        # Baking oven has nonzero min_run/min_off and must be blocked by RUNTIME_DOWNTIME_EVIDENCE.
        oven = candidates["FMCG-OVN-01"]
        assert not oven.eligible
        assert oven.selected_kw == 0
        assert "RUNTIME_DOWNTIME_EVIDENCE" in {c.code for c in oven.constraints if not c.passed}

        # Penalty ordering: Cold Room (10) and Glycol Chiller (12) are exhausted first.
        assert candidates["FMCG-CLD-01"].selected_kw == pytest.approx(115.0)
        assert candidates["FMCG-CHL-01"].selected_kw == pytest.approx(135.0)

        assert demo.command is not None
        dispatched_assets = {a.asset_id for a in demo.command.actions}
        assert dispatched_assets.isdisjoint({"FMCG-PAS-01", "FMCG-FIL-01", "FMCG-OVN-01"})

        assert demo.verification is not None
        assert demo.verification.status == "VERIFIED"
        assert demo.verification.tariff.currency == "INR"
        assert demo.verification.net_energy_value is not None
        assert demo.verification.net_energy_value > 0
        assert demo.verification.demand_charge.status == "INCOMPLETE"

        # Verify all 4 FMCG SOP documents plus demo-evidence are ingested and retrievable.
        ai_snapshot = demo.ai.snapshot(actor)
        doc_keys = {d.document_key for d in ai_snapshot.documents}
        assert {d.document_key for d in FMCG_STARTUP_PROFILE.knowledge_documents} <= doc_keys
        assert "demo-evidence" in doc_keys

        sop_answer = demo.ai.ask(
            AskRequest(
                request_id=uuid4(),
                question="Why are FMCG-PAS-01 and FMCG-FIL-01 excluded from peak curtailment?",
            ),
            actor,
        )
        assert sop_answer.status == "ANSWERED"
        assert sop_answer.evidence
        assert any("FMCG-PAS-01" in e.excerpt for e in sop_answer.evidence)

        # Verify FMCG production reports and comparable SEC calculation across all 8 machines.
        demo.scenario = "normal"
        demo.advance(140)
        reporting = ReportingService(demo.repo)
        asset_ids = sorted(
            r.entity.id for r in demo.repo.registry.records() if isinstance(r.entity, Asset)
        )
        reports = []
        for offset, batch in zip((130, 70), FMCG_STARTUP_PROFILE.production_batches, strict=True):
            start = demo.now - timedelta(seconds=offset)
            report = reporting.create(
                ProductionWrite(
                    request_id=uuid4(),
                    product=batch.product,
                    starts_at=start,
                    ends_at=start + timedelta(seconds=60),
                    asset_ids=asset_ids,
                    good_tonnes=batch.good_tonnes,
                    rejected_tonnes=batch.rejected_tonnes,
                    note=batch.note,
                ),
                actor,
                demo.now,
            )
            assert report.status == "COMPLETE"
            assert report.sec_kwh_per_good_tonne is not None
            assert report.sec_kwh_per_good_tonne > 0
            reports.append(report)

        comparison = reporting.compare(
            ReportComparisonRequest(baseline_id=reports[0].id, comparison_id=reports[1].id),
            actor,
        )
        assert comparison.status == "COMPARABLE"
        assert comparison.sec_change_percent is not None
    finally:
        demo.close()


def test_fmcg_profile_defines_and_enforces_all_eight_rbac_roles() -> None:
    repo = Repository(None, profile="fmcg-startup")
    try:
        assert {entry.role for entry in FMCG_STARTUP_PROFILE.roles} == set(ROLES)
        audit = AuditService(repo)
        identity = IdentityService(repo, audit, uuid4())
        admin_principal = Principal(
            "bootstrap-admin",
            repo.org_id,
            repo.facility_id,
            ROLES["ORG_ADMIN"],
            datetime.now(UTC) + timedelta(hours=1),
        )
        passwords: dict[str, str] = {}
        for index, entry in enumerate(FMCG_STARTUP_PROFILE.roles):
            secret = f"SimRolePass-{index:02d}-Valid!"
            passwords[entry.username] = secret
            identity.create(
                UserWrite(username=entry.username, password=secret, role=entry.role),
                actor=None if index == 0 else admin_principal,
            )

        assert len(identity.users()) == 8
        now = datetime.now(UTC)

        # Shift operator can request dispatch and manage incidents, but cannot self-approve.
        identity.login(Login(username="shift.operator", password=passwords["shift.operator"]))
        operator = identity.current()
        assert operator is not None
        operator.require("dispatch.request", repo.org_id, repo.facility_id, now)
        operator.require("alert.manage", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            operator.require("dispatch.approve", repo.org_id, repo.facility_id, now)

        # OT engineer configures assets/devices/SOPs, but cannot approve dispatch or edit tariffs.
        identity.login(Login(username="controls.eng", password=passwords["controls.eng"]))
        engineer = identity.current()
        assert engineer is not None
        engineer.require("asset.update", repo.org_id, repo.facility_id, now)
        engineer.require("device.configure", repo.org_id, repo.facility_id, now)
        engineer.require("ai.ingest", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            engineer.require("dispatch.approve", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            engineer.require("tariff.update", repo.org_id, repo.facility_id, now)

        # Energy manager approves dispatch, verifies savings, and edits tariffs, but not users.
        identity.login(Login(username="energy.lead", password=passwords["energy.lead"]))
        energy = identity.current()
        assert energy is not None
        energy.require("dispatch.approve", repo.org_id, repo.facility_id, now)
        energy.require("finance.verify", repo.org_id, repo.facility_id, now)
        energy.require("tariff.update", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            energy.require("user.manage", repo.org_id, repo.facility_id, now)

        # Viewer is strictly read-only.
        identity.login(Login(username="exec.viewer", password=passwords["exec.viewer"]))
        viewer = identity.current()
        assert viewer is not None
        viewer.require("telemetry.read", repo.org_id, repo.facility_id, now)
        viewer.require("report.read", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            viewer.require("dispatch.request", repo.org_id, repo.facility_id, now)
        with pytest.raises(PermissionDenied):
            viewer.require("report.create", repo.org_id, repo.facility_id, now)
    finally:
        repo.close()
