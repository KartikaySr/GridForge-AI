"""Named deterministic simulation profiles for local and multi-client rehearsals.

All organizations, facilities, machines, tariffs, production batches and SOPs defined here
are synthetic SIMULATION fixtures. They never represent commissioned OT equipment, utility
settlement agreements, or verified industrial savings.
"""

import os
from dataclasses import dataclass
from decimal import Decimal
from typing import Literal

from services.security.policy import Role
from simulator.factory import ASSETS, BASE_KW


@dataclass(frozen=True)
class RoleAccountProfile:
    username: str
    role: Role
    title: str
    clients: tuple[Literal["desktop", "web", "mobile"], ...]
    responsibilities: str


@dataclass(frozen=True)
class LineProfile:
    id: str
    name: str


@dataclass(frozen=True)
class AssetProfile:
    id: str
    name: str
    line_id: str
    rated_kw: float
    min_load_kw: float
    max_load_kw: float
    criticality: Literal["NORMAL", "CRITICAL"] = "NORMAL"
    flexible: bool = False
    max_reduction_kw: float = 0.0
    min_run_seconds: int = 0
    min_off_seconds: int = 0
    penalty: int = 10
    mapping_id: str = ""
    role_summary: str = ""


@dataclass(frozen=True)
class KnowledgeDocumentProfile:
    document_key: str
    title: str
    source: str
    text: str


@dataclass(frozen=True)
class ProductionBatchProfile:
    product: str
    good_tonnes: Decimal
    rejected_tonnes: Decimal
    note: str


@dataclass(frozen=True)
class SimulationProfile:
    key: str
    organization_name: str
    facility_name: str
    timezone: str
    device_id: str
    device_name: str
    lines: tuple[LineProfile, ...]
    assets: tuple[AssetProfile, ...]
    demand_threshold_multiplier: float
    policy_name: str
    policy_max_total_reduction_kw: float
    currency: str
    simulation_rate_per_kwh: Decimal
    tariff_name: str
    knowledge_documents: tuple[KnowledgeDocumentProfile, ...]
    production_batches: tuple[ProductionBatchProfile, ...]
    roles: tuple[RoleAccountProfile, ...]
    field_report_text: str


DEFAULT_PROFILE = SimulationProfile(
    key="default",
    organization_name="Simulation organization",
    facility_name="Synthetic factory",
    timezone="UTC",
    device_id="factory-simulator-v1",
    device_name="Factory simulator",
    lines=(LineProfile(id="simulation-line", name="Synthetic production line"),),
    assets=tuple(
        AssetProfile(
            id=f"SIM-{index}",
            name=label,
            line_id="simulation-line",
            rated_kw=float(rated),
            min_load_kw=0.0,
            max_load_kw=float(rated * 2),
            criticality="NORMAL",
            flexible=False,
            max_reduction_kw=0.0,
            penalty=1,
            mapping_id=f"power-{index}",
        )
        for index, (label, rated) in enumerate(zip(ASSETS, BASE_KW, strict=True), 1)
    ),
    demand_threshold_multiplier=1.2,
    policy_name="Isolated demonstration policy",
    policy_max_total_reduction_kw=2000.0,
    currency="USD",
    simulation_rate_per_kwh=Decimal("0.15"),
    tariff_name="Declared demonstration tariff",
    knowledge_documents=(),
    production_batches=(
        ProductionBatchProfile(
            product="Synthetic demonstration batch",
            good_tonnes=Decimal("1"),
            rejected_tonnes=Decimal("0.01"),
            note="SIMULATION: declared output for the demonstration batch.",
        ),
        ProductionBatchProfile(
            product="Synthetic demonstration batch",
            good_tonnes=Decimal("1"),
            rejected_tonnes=Decimal("0.01"),
            note="SIMULATION: declared output for the demonstration batch.",
        ),
    ),
    roles=(
        RoleAccountProfile(
            username="prototype",
            role="ORG_ADMIN",
            title="Prototype administrator",
            clients=("desktop", "web", "mobile"),
            responsibilities="Full local simulation administration and demonstration rehearsal.",
        ),
    ),
    field_report_text=(
        "SIMULATED inspection: compressor checked before the peak-demand rehearsal."
    ),
)

FMCG_STARTUP_PROFILE = SimulationProfile(
    key="fmcg-startup",
    organization_name="BrightCrate FMCG Labs (SIMULATION)",
    facility_name="Plant 01 — Beverage & Dry-Pack Facility (SIMULATION)",
    timezone="Asia/Kolkata",
    device_id="fmcg-plant-simulator-v1",
    device_name="FMCG plant telemetry simulator",
    lines=(
        LineProfile(id="line-cold-utility", name="Cold Chain & Plant Utilities"),
        LineProfile(id="line-thermal-proc", name="Thermal Processing & Baking"),
        LineProfile(id="line-highspeed-pack", name="High-Speed Bottling & Cartoning"),
    ),
    assets=(
        AssetProfile(
            id="FMCG-CLD-01",
            name="Cold Room Evaporators #1",
            line_id="line-cold-utility",
            rated_kw=210.0,
            min_load_kw=60.0,
            max_load_kw=420.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=115.0,
            penalty=10,
            mapping_id="fmcg-power-1",
            role_summary=(
                "Finished-goods cold storage evaporators; insulated thermal inertia allows "
                "lowest-penalty short curtailment during simulated demand peaks."
            ),
        ),
        AssetProfile(
            id="FMCG-CHL-01",
            name="Glycol Process Chiller #1",
            line_id="line-cold-utility",
            rated_kw=270.0,
            min_load_kw=90.0,
            max_load_kw=540.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=135.0,
            penalty=12,
            mapping_id="fmcg-power-2",
            role_summary=(
                "Primary chilled-glycol loop serving beverage cooling jackets; VFD capacity "
                "trim is second priority for peak shaving."
            ),
        ),
        AssetProfile(
            id="FMCG-CMP-01",
            name="Oil-Free Air Compressor #1",
            line_id="line-cold-utility",
            rated_kw=190.0,
            min_load_kw=55.0,
            max_load_kw=380.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=100.0,
            penalty=14,
            mapping_id="fmcg-power-3",
            role_summary=(
                "Oil-free compressed air for pneumatic valves and bottle blow-molding; "
                "receiver tank buffer permits bounded trim."
            ),
        ),
        AssetProfile(
            id="FMCG-MIX-01",
            name="High-Shear Batch Homogenizer",
            line_id="line-thermal-proc",
            rated_kw=220.0,
            min_load_kw=50.0,
            max_load_kw=440.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=115.0,
            penalty=20,
            mapping_id="fmcg-power-4",
            role_summary=(
                "Batch beverage emulsion and dry-mix blending unit; higher operational "
                "penalty than plant utilities."
            ),
        ),
        AssetProfile(
            id="FMCG-PCK-01",
            name="High-Speed Flow-Wrap & Cartoner",
            line_id="line-highspeed-pack",
            rated_kw=150.0,
            min_load_kw=40.0,
            max_load_kw=300.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=75.0,
            penalty=28,
            mapping_id="fmcg-power-5",
            role_summary=(
                "Secondary snack flow-wrapping and case cartoning line; downstream "
                "accumulation conveyor permits brief line-speed trim."
            ),
        ),
        AssetProfile(
            id="FMCG-OVN-01",
            name="Continuous Snack Baking Oven",
            line_id="line-thermal-proc",
            rated_kw=310.0,
            min_load_kw=140.0,
            max_load_kw=620.0,
            criticality="NORMAL",
            flexible=True,
            max_reduction_kw=110.0,
            min_run_seconds=900,
            min_off_seconds=600,
            penalty=40,
            mapping_id="fmcg-power-6",
            role_summary=(
                "Multi-zone snack baking and drying tunnel; nonzero minimum run/off "
                "constraints intentionally trigger RUNTIME_DOWNTIME_EVIDENCE blocking "
                "until verified operating-state history is implemented."
            ),
        ),
        AssetProfile(
            id="FMCG-PAS-01",
            name="UHT Flash Pasteurizer & CIP Skid",
            line_id="line-thermal-proc",
            rated_kw=285.0,
            min_load_kw=180.0,
            max_load_kw=570.0,
            criticality="CRITICAL",
            flexible=False,
            max_reduction_kw=0.0,
            penalty=100,
            mapping_id="fmcg-power-7",
            role_summary=(
                "Food-safety critical thermal pasteurization and clean-in-place skid; "
                "hard-excluded from optimization and dispatch."
            ),
        ),
        AssetProfile(
            id="FMCG-FIL-01",
            name="Aseptic Rotary Bottling Filler",
            line_id="line-highspeed-pack",
            rated_kw=165.0,
            min_load_kw=95.0,
            max_load_kw=330.0,
            criticality="CRITICAL",
            flexible=False,
            max_reduction_kw=0.0,
            penalty=100,
            mapping_id="fmcg-power-8",
            role_summary=(
                "Hygienic aseptic rotary filler requiring uninterrupted positive-pressure "
                "sterility; hard-excluded from curtailment."
            ),
        ),
    ),
    demand_threshold_multiplier=1.2,
    policy_name="FMCG startup peak-shaving policy (SIMULATION)",
    policy_max_total_reduction_kw=600.0,
    currency="INR",
    simulation_rate_per_kwh=Decimal("9.50"),
    tariff_name="Synthetic Industrial HT-ToU Peak Tariff (SIMULATION)",
    knowledge_documents=(
        KnowledgeDocumentProfile(
            document_key="fmcg-plant-charter",
            title="BrightCrate FMCG Startup Plant Charter & Machine Inventory (SIMULATION)",
            source="Simulated Engineering Charter v1 (SIMULATION)",
            text=(
                "SIMULATION DOCUMENT. BrightCrate FMCG Labs operates Plant 01 — Beverage & "
                "Dry-Pack Facility in timezone Asia/Kolkata with 1,800 kW total rated connected "
                "load across three production lines and eight monitored machines. "
                "Line 1 (line-cold-utility, 670 kW rated) contains Cold Room Evaporators #1 "
                "(FMCG-CLD-01, 210 kW), Glycol Process Chiller #1 (FMCG-CHL-01, 270 kW) and "
                "Oil-Free Air Compressor #1 (FMCG-CMP-01, 190 kW). "
                "Line 2 (line-thermal-proc, 815 kW rated) contains High-Shear Batch Homogenizer "
                "(FMCG-MIX-01, 220 kW), Continuous Snack Baking Oven (FMCG-OVN-01, 310 kW) and "
                "UHT Flash Pasteurizer & CIP Skid (FMCG-PAS-01, 285 kW). "
                "Line 3 (line-highspeed-pack, 315 kW rated) contains High-Speed Flow-Wrap & "
                "Cartoner (FMCG-PCK-01, 150 kW) and Aseptic Rotary Bottling Filler "
                "(FMCG-FIL-01, 165 kW). All telemetry, dispatch and financial values are "
                "synthetic simulation evidence; no physical OT equipment is connected."
            ),
        ),
        KnowledgeDocumentProfile(
            document_key="fmcg-curtailment-sop",
            title="FMCG Peak-Demand Curtailment & Food-Safety Interlock SOP (SIMULATION)",
            source="Simulated Plant Operations SOP-ENG-04 (SIMULATION)",
            text=(
                "SIMULATION SOP. When rolling-mean demand forecasts exceed the configured "
                "2,160 kW facility simulation threshold, GridForge evaluates hard safety and "
                "eligibility gates before proposing bounded load curtailment. "
                "Food-safety critical equipment — UHT Flash Pasteurizer & CIP Skid "
                "(FMCG-PAS-01) and Aseptic Rotary Bottling Filler (FMCG-FIL-01) — are marked "
                "CRITICAL and non-flexible and are hard-excluded from every proposal and "
                "dispatch action. Continuous Snack Baking Oven (FMCG-OVN-01) declares "
                "900-second minimum run and 600-second minimum off constraints and is blocked "
                "by the RUNTIME_DOWNTIME_EVIDENCE hard gate until verified operating-state "
                "history exists. Eligible curtailment (up to 540 kW combined) is allocated in "
                "strict relative penalty order: Cold Room Evaporators #1 (penalty 10, up to "
                "115 kW), Glycol Process Chiller #1 (penalty 12, up to 135 kW), Oil-Free Air "
                "Compressor #1 (penalty 14, up to 100 kW), High-Shear Batch Homogenizer "
                "(penalty 20, up to 115 kW), and High-Speed Flow-Wrap & Cartoner (penalty 28, "
                "up to 75 kW). Explicit operator approval is mandatory before simulated dispatch."
            ),
        ),
        KnowledgeDocumentProfile(
            document_key="fmcg-tariff-methodology",
            title="Synthetic Industrial HT-ToU Tariff & Verification Basis (SIMULATION)",
            source="Simulated Energy Finance Policy FIN-SIM-02 (SIMULATION)",
            text=(
                "SIMULATION FINANCIAL POLICY. The BrightCrate FMCG Labs rehearsal uses a "
                "declared synthetic industrial energy rate of 9.50 INR per kWh solely to "
                "demonstrate Decimal arithmetic, execution-window measurement, post-dispatch "
                "rebound accounting, and ledger separation between ESTIMATED and VERIFIED "
                "simulation states. Demand-charge savings remain INCOMPLETE because full "
                "billing-period utility interval meters, ratchets and contract rules are not "
                "connected. Synthetic INR values must never be reported as audited utility "
                "settlement or realized commercial savings."
            ),
        ),
        KnowledgeDocumentProfile(
            document_key="fmcg-batch-sec-guide",
            title="FMCG Batch Energy Intensity (SEC) & Quality-Gated Reporting Guide (SIMULATION)",
            source="Simulated Production Engineering Guide QA-SEC-01 (SIMULATION)",
            text=(
                "SIMULATION REPORTING GUIDE. Production energy intensity is tracked as "
                "Specific Energy Consumption (SEC) in kWh per good tonne across complete "
                "one-second telemetry intervals using operator-declared good and rejected "
                "output. Standard synthetic reference runs cover Cold-Pressed Oat Beverage "
                "250ml and Baked Millet Crunch 100g. Reports remain LOCAL_ONLY evidence and "
                "are not converted automatically into financial savings. If rejected output "
                "increases or throughput regresses between comparable periods, GridForge "
                "classifies the comparison as PRODUCTION_REGRESSION and withholds energy "
                "efficiency improvement claims."
            ),
        ),
        KnowledgeDocumentProfile(
            document_key="fmcg-roles-rbac-matrix",
            title="BrightCrate FMCG Startup Roles, RBAC & Separation of Duties (SIMULATION)",
            source="Simulated Governance Policy SEC-RBAC-01 (SIMULATION)",
            text=(
                "SIMULATION GOVERNANCE POLICY. BrightCrate FMCG Labs assigns all eight "
                "server-enforced GridForge roles across Desktop, Web and Mobile clients. "
                "ORG_ADMIN (founder.admin, Co-Founder / Plant Director) manages accounts "
                "and full facility governance. SUPER_ADMIN (platform.super) is reserved "
                "for emergency platform recovery. FACILITY_MANAGER (plant.manager) holds "
                "full operational authority except user management. ENERGY_MANAGER "
                "(energy.lead) configures optimization policies and tariffs, approves or "
                "cancels simulated dispatch, verifies synthetic savings, records production "
                "batches and manages incidents. OPERATOR (shift.operator) monitors live "
                "demand, requests or cancels simulated dispatch, and investigates incidents "
                "but CANNOT approve dispatch. OT_ENGINEER (controls.eng) maintains asset "
                "constraints, device mappings, simulator scenarios, diagnostics and SOP "
                "documents but CANNOT approve dispatch or change tariffs. ANALYST "
                "(ops.analyst) has read-only operational visibility plus Copilot analytics "
                "and audit inspection. VIEWER (exec.viewer) has strictly read-only access. "
                "Web Portal is read-only across synchronized streams; Mobile Companion "
                "provides scoped facility evidence and owner-isolated offline field notes "
                "with zero remote dispatch approval authority."
            ),
        ),
    ),
    production_batches=(
        ProductionBatchProfile(
            product="Cold-Pressed Oat Beverage 250ml",
            good_tonnes=Decimal("2.400"),
            rejected_tonnes=Decimal("0.036"),
            note=(
                "SIMULATION (Batch A): operator-declared baseline beverage shift run across "
                "utilities, UHT pasteurization, and aseptic bottling."
            ),
        ),
        ProductionBatchProfile(
            product="Cold-Pressed Oat Beverage 250ml",
            good_tonnes=Decimal("2.450"),
            rejected_tonnes=Decimal("0.032"),
            note=(
                "SIMULATION (Batch B): operator-declared comparison beverage batch after "
                "utility peak rehearsal; local-only evidence."
            ),
        ),
    ),
    roles=(
        RoleAccountProfile(
            username="founder.admin",
            role="ORG_ADMIN",
            title="Co-Founder / Plant Director",
            clients=("desktop", "web", "mobile"),
            responsibilities=(
                "Full facility governance, local user lifecycle, policy oversight, "
                "dispatch approval authority, and portfolio visibility."
            ),
        ),
        RoleAccountProfile(
            username="plant.manager",
            role="FACILITY_MANAGER",
            title="Plant Operations Manager",
            clients=("desktop", "web", "mobile"),
            responsibilities=(
                "Day-to-day plant operations, line/asset changes, dispatch approval, "
                "production batch declarations, and incident closure (no user management)."
            ),
        ),
        RoleAccountProfile(
            username="energy.lead",
            role="ENERGY_MANAGER",
            title="Energy & Sustainability Lead",
            clients=("desktop", "web", "mobile"),
            responsibilities=(
                "Optimization policy tuning, synthetic tariff configuration, dispatch "
                "approval, financial verification, SEC reporting, and SOP curation."
            ),
        ),
        RoleAccountProfile(
            username="shift.operator",
            role="OPERATOR",
            title="Shift Floor Operator",
            clients=("desktop", "mobile"),
            responsibilities=(
                "Live demand monitoring, requesting/canceling simulated curtailment, "
                "incident acknowledgement/investigation, and mobile field inspections "
                "(cannot self-approve dispatch)."
            ),
        ),
        RoleAccountProfile(
            username="controls.eng",
            role="OT_ENGINEER",
            title="Controls & Automation Engineer",
            clients=("desktop", "mobile"),
            responsibilities=(
                "Asset load bounds, simulator device/signal mappings, fault-scenario "
                "testing, diagnostics bundles, and SOP ingestion (cannot approve dispatch "
                "or modify tariffs)."
            ),
        ),
        RoleAccountProfile(
            username="ops.analyst",
            role="ANALYST",
            title="Operations & Finance Analyst",
            clients=("desktop", "web"),
            responsibilities=(
                "Read-only plant visibility, Copilot SELECT-only analytics inspection, "
                "and tamper-evident audit trail review."
            ),
        ),
        RoleAccountProfile(
            username="exec.viewer",
            role="VIEWER",
            title="Board / Investor Observer",
            clients=("desktop", "web"),
            responsibilities=(
                "Strictly read-only visibility across dashboards, forecasts, proposals, "
                "verified simulated value, and production reports."
            ),
        ),
        RoleAccountProfile(
            username="platform.super",
            role="SUPER_ADMIN",
            title="Platform Recovery Administrator",
            clients=("desktop",),
            responsibilities=(
                "Reserved platform-level administrative recovery role; separated from "
                "routine shift operations."
            ),
        ),
    ),
    field_report_text=(
        "SIMULATED floor inspection: glycol chiller header at 4.2 C, cold-room door seals "
        "intact, and UHT pasteurizer + aseptic filler confirmed excluded from peak curtailment."
    ),
)

PROFILES: dict[str, SimulationProfile] = {
    DEFAULT_PROFILE.key: DEFAULT_PROFILE,
    FMCG_STARTUP_PROFILE.key: FMCG_STARTUP_PROFILE,
}


def get_profile(name: str | None = None) -> SimulationProfile:
    selected = (name or os.environ.get("GRIDFORGE_SIMULATION_PROFILE") or "default").strip()
    if selected not in PROFILES:
        valid = ", ".join(sorted(PROFILES))
        raise ValueError(f"Unknown simulation profile '{selected}'. Expected one of: {valid}")
    return PROFILES[selected]
