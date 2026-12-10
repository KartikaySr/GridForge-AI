# FMCG startup manufacturing simulation profile

> **Simulation boundary:** `fmcg-startup` is a deterministic **SIMULATION** fixture representing a fictional growth-stage packaged food and beverage startup (**BrightCrate FMCG Labs (SIMULATION)**). All machine loads, telemetry streams, tariffs, financial outcomes, SOPs, production reports and field inspections are synthetic. No physical OT equipment is connected, no real utility settlement is performed, and no real tenant identifiers or secrets are embedded.

## Facility overview

| Field                         | Value                                                                   |
| ----------------------------- | ----------------------------------------------------------------------- |
| Profile key                   | `fmcg-startup`                                                          |
| Organization                  | `BrightCrate FMCG Labs (SIMULATION)`                                    |
| Facility                      | `Plant 01 — Beverage & Dry-Pack Facility (SIMULATION)`                  |
| Facility timezone             | `Asia/Kolkata` (UTC at rest; facility timezone for presentation)        |
| Simulator device              | `fmcg-plant-simulator-v1` (`protocol=SIMULATOR`, `writable=False`)      |
| Production lines              | 3 (`line-cold-utility`, `line-thermal-proc`, `line-highspeed-pack`)     |
| Monitored machines            | 8 assets (`1,800 kW` total rated load)                                  |
| Configured demand threshold   | `2,160 kW` (`1.2x` rated load)                                          |
| Eligible curtailment headroom | `540 kW` across 5 continuous-trim machines (policy cap `600 kW`)        |
| Synthetic tariff              | `Synthetic Industrial HT-ToU Peak Tariff (SIMULATION)` — `9.50 INR/kWh` |

## Production lines and machine inventory

All eight assets are validated by `services.registry.contracts.Asset` and emit deterministic 1 Hz active-power telemetry (`input_unit=W`, `scale=0.001` → canonical `kW`) through `SimulatorAdapter`.

| Asset ID      | Machine                          | Line                  | Rated (kW) | Min / Max (kW) | Criticality | Flexible | Max Reduction (kW) | Penalty | Min Run / Off (s) | Optimization Gate Behavior                                |
| ------------- | -------------------------------- | --------------------- | ---------: | -------------: | ----------- | -------- | -----------------: | ------: | ----------------: | --------------------------------------------------------- |
| `FMCG-CLD-01` | Cold Room Evaporators #1         | `line-cold-utility`   |        210 |       60 / 420 | `NORMAL`    | Yes      |                115 |      10 |             0 / 0 | Eligible — curtailed 1st (thermal inertia)                |
| `FMCG-CHL-01` | Glycol Process Chiller #1        | `line-cold-utility`   |        270 |       90 / 540 | `NORMAL`    | Yes      |                135 |      12 |             0 / 0 | Eligible — curtailed 2nd (VFD trim)                       |
| `FMCG-CMP-01` | Oil-Free Air Compressor #1       | `line-cold-utility`   |        190 |       55 / 380 | `NORMAL`    | Yes      |                100 |      14 |             0 / 0 | Eligible — curtailed 3rd (receiver buffer)                |
| `FMCG-MIX-01` | High-Shear Batch Homogenizer     | `line-thermal-proc`   |        220 |       50 / 440 | `NORMAL`    | Yes      |                115 |      20 |             0 / 0 | Eligible — curtailed 4th                                  |
| `FMCG-PCK-01` | High-Speed Flow-Wrap & Cartoner  | `line-highspeed-pack` |        150 |       40 / 300 | `NORMAL`    | Yes      |                 75 |      28 |             0 / 0 | Eligible — curtailed 5th                                  |
| `FMCG-OVN-01` | Continuous Snack Baking Oven     | `line-thermal-proc`   |        310 |      140 / 620 | `NORMAL`    | Yes      |                110 |      40 |         900 / 600 | **Blocked** (`RUNTIME_DOWNTIME_EVIDENCE`)                 |
| `FMCG-PAS-01` | UHT Flash Pasteurizer & CIP Skid | `line-thermal-proc`   |        285 |      180 / 570 | `CRITICAL`  | No       |                  0 |     100 |             0 / 0 | **Hard-excluded** (`NONCRITICAL`, `SIMULATED_CAPABILITY`) |
| `FMCG-FIL-01` | Aseptic Rotary Bottling Filler   | `line-highspeed-pack` |        165 |       95 / 330 | `CRITICAL`  | No       |                  0 |     100 |             0 / 0 | **Hard-excluded** (`NONCRITICAL`, `SIMULATED_CAPABILITY`) |

### Why three machines are blocked during peak curtailment

This profile intentionally demonstrates GridForge's deterministic hard-constraint boundaries rather than treating every factory load as curtailable:

1. **Food-safety critical exclusions (`FMCG-PAS-01`, `FMCG-FIL-01`):** UHT pasteurization and aseptic rotary bottling are marked `CRITICAL` with `capabilities=["telemetry"]` and `flexible=False`. They fail the `NONCRITICAL` and `SIMULATED_CAPABILITY` hard gates in `services/optimization/engine.py` and can never be included in a proposal or simulated dispatch command.
2. **Operating-state runtime/downtime guard (`FMCG-OVN-01`):** The multi-zone snack baking oven declares `min_run_seconds=900` and `min_off_seconds=600`. Because verified operating-state history is a deferred post-prototype feature, GridForge's `RUNTIME_DOWNTIME_EVIDENCE` hard gate blocks it automatically instead of silently ignoring its thermal cycling limits.
3. **Priority-ordered curtailment:** When a simulated demand peak (`~2,520 kW`) exceeds the `2,160 kW` threshold by `~360–450 kW`, the remaining five eligible assets (`540 kW` combined headroom) cover the reduction strictly in ascending soft-penalty order: Cold Room (`10`) → Glycol Chiller (`12`) → Air Compressor (`14`) → Batch Homogenizer (`20`) → Cartoner (`28`).

## Documented knowledge corpus (AI Copilot)

During the `explain` step of the rehearsal (or whenever ingested via `AIService.ingest`), the profile publishes five revisioned, SIMULATION-labeled plain-text documents so operators can ask grounded questions with exact citations:

| Document key              | Title                                                                          | Source                                                        |
| ------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `fmcg-plant-charter`      | BrightCrate FMCG Startup Plant Charter & Machine Inventory (SIMULATION)        | Simulated Engineering Charter v1 (SIMULATION)                 |
| `fmcg-curtailment-sop`    | FMCG Peak-Demand Curtailment & Food-Safety Interlock SOP (SIMULATION)          | Simulated Plant Operations SOP-ENG-04 (SIMULATION)            |
| `fmcg-tariff-methodology` | Synthetic Industrial HT-ToU Tariff & Verification Basis (SIMULATION)           | Simulated Energy Finance Policy FIN-SIM-02 (SIMULATION)       |
| `fmcg-batch-sec-guide`    | FMCG Batch Energy Intensity (SEC) & Quality-Gated Reporting Guide (SIMULATION) | Simulated Production Engineering Guide QA-SEC-01 (SIMULATION) |
| `fmcg-roles-rbac-matrix`  | BrightCrate FMCG Startup Roles, RBAC & Separation of Duties (SIMULATION)       | Simulated Governance Policy SEC-RBAC-01 (SIMULATION)          |

Sample questions for the local extractive Copilot:

- _"Why are the UHT Flash Pasteurizer and Aseptic Rotary Bottling Filler excluded from peak curtailment?"_
- _"Why is the Continuous Snack Baking Oven blocked by RUNTIME_DOWNTIME_EVIDENCE?"_
- _"What is the curtailment priority order for BrightCrate FMCG Labs?"_
- _"Explain how SEC and PRODUCTION_REGRESSION work for Cold-Pressed Oat Beverage batches."_
- _"Which FMCG startup roles can approve dispatch and why cannot shift.operator self-approve?"_

## Roles, personas and cross-client access matrix

BrightCrate FMCG Labs defines all eight server-enforced GridForge roles from `services/security/policy.py`. When running `npm run demo:triangle:fmcg`, every role account is provisioned with an independent random password stored exclusively in the private `0600` `.local/triangle-<UUID>/login.json` file (never committed or hardcoded).

| Username         | Role               | Startup Persona                 | Clients              | Desktop Authority (`services/security/policy.py`)                                                                                                          | Cloud / Web / Mobile Scope                                           |
| ---------------- | ------------------ | ------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `founder.admin`  | `ORG_ADMIN`        | Co-Founder / Plant Director     | Desktop, Web, Mobile | All permissions (`ALL`), including `user.manage`, `system.configure`, `dispatch.approve`                                                                   | Read-only Web portfolio + Mobile field reports                       |
| `plant.manager`  | `FACILITY_MANAGER` | Plant Operations Manager        | Desktop, Web, Mobile | `ALL - {user.manage}`: full facility/asset/dispatch/report/incident/AI control                                                                             | Read-only Web portfolio + Mobile field reports                       |
| `energy.lead`    | `ENERGY_MANAGER`   | Energy & Sustainability Lead    | Desktop, Web, Mobile | `READ` + `optimization.*`, `dispatch.request/approve/cancel`, `tariff.update`, `finance.verify`, `report.create`, `alert.manage`, `ai.*`, `audit.read`     | Read-only Web portfolio + Mobile field reports                       |
| `shift.operator` | `OPERATOR`         | Shift Floor Operator            | Desktop, Mobile      | `READ` + `dispatch.request`, `dispatch.cancel`, `alert.manage`, `ai.use` (**cannot** `dispatch.approve`)                                                   | Mobile facility/risk monitoring + owner-isolated offline field notes |
| `controls.eng`   | `OT_ENGINEER`      | Controls & Automation Engineer  | Desktop, Mobile      | `READ` + `asset.update`, `device.configure`, `telemetry.ingest`, `simulator.control`, `system.diagnostics`, `ai.use`, `ai.ingest` (**cannot** approve/pay) | Mobile asset/risk checks + owner-isolated offline field notes        |
| `ops.analyst`    | `ANALYST`          | Operations & Finance Analyst    | Desktop, Web         | `READ` + `ai.use`, `ai.inspect`, `audit.read` (no operational mutations)                                                                                   | Read-only Web portfolio & synchronized evidence                      |
| `exec.viewer`    | `VIEWER`           | Board / Investor Observer       | Desktop, Web         | Strictly `READ` (`registry`, `telemetry`, `forecast`, `optimization`, `dispatch`, `finance`, `tariff`, `sync`, `system`, `report`, `alert`)                | Read-only Web portfolio                                              |
| `platform.super` | `SUPER_ADMIN`      | Platform Recovery Administrator | Desktop              | All permissions (`ALL`); reserved for bootstrap and emergency recovery                                                                                     | Desktop-only recovery role                                           |

### Separation-of-duties guarantees

- **No self-approval by shift operators:** `shift.operator` (`OPERATOR`) can request or cancel a simulated dispatch and acknowledge/close incidents, but `dispatch.approve` is denied server-side (`PERMISSION_DENIED_OR_SESSION_EXPIRED`). Approval requires `ENERGY_MANAGER`, `FACILITY_MANAGER`, `ORG_ADMIN`, or `SUPER_ADMIN`.
- **OT engineering separated from commercial/dispatch authority:** `controls.eng` (`OT_ENGINEER`) can maintain machine bounds, device mappings, simulator scenarios, and SOP documents, but cannot approve dispatch commands or edit tariff versions.
- **No remote dispatch from Web or Mobile:** Portal sessions (`gridforge_portal_reader` / `gridforge_mobile_writer`) use PostgreSQL Row-Level Security and never carry edge transport tokens or dispatch approval permissions. Mobile accounts can only read authorized synchronized evidence and submit owner-isolated field observations.

## Production reports and field observations

When run through the shared triangle demo (`npm run demo:triangle:fmcg`), the profile creates:

- **Two `LOCAL_ONLY` production reports** for the same SKU (`Cold-Pressed Oat Beverage 250ml`) across all eight machines:
  - Batch A (baseline): `2.400` good tonnes, `0.036` rejected tonnes
  - Batch B (comparison): `2.450` good tonnes, `0.032` rejected tonnes
  - Both require complete one-second telemetry coverage (`COMPLETE`) and allow like-for-like SEC comparison (`ReportingService.compare`) without converting production reports into financial savings claims.
- **One mobile/web synchronized field report** confirming pre-rehearsal cold-chain inspection and critical-asset exclusion.

## How to run the FMCG startup profile

All standard commands retain the `default` five-asset factory unless `--profile fmcg-startup` or `GRIDFORGE_SIMULATION_PROFILE=fmcg-startup` is specified.

```sh
# 1. Isolated end-to-end acceptance rehearsal (PostgreSQL + HTTP sync receiver)
npm run demo:fmcg

# 2. Local web portal simulation backed by temporary PostgreSQL
npm run portal:demo:fmcg
# In a second terminal:
npm run web

# 3. Full Desktop + Web + Mobile shared live simulation (triangle demo)
npm run demo:triangle:fmcg

# 4. Run a fresh standalone desktop database bootstrapped with the FMCG profile
GRIDFORGE_SIMULATION_PROFILE=fmcg-startup npm run desktop:native
```

Note: `GRIDFORGE_SIMULATION_PROFILE` only governs initial registry bootstrap on a **new/empty** SQLite database. Opening an existing database preserves its stored registry records and identity.

## Explicit prototype limits

- Synthetic telemetry follows the deterministic sine + noise + spike generator in `edge/connectors/simulator.py`, not thermodynamic models of pasteurizers, chillers, or ovens.
- The `9.50 INR/kWh` rate is a placeholder user-declared simulation tariff; demand-charge savings remain `INCOMPLETE` and no real utility settlement is claimed.
- `FMCG-OVN-01` remains blocked from curtailment until verified operating-state history is implemented.
- Production reports (`LOCAL_ONLY`) and demand-risk incidents remain local to desktop storage; the seven core domain streams synchronize to central PostgreSQL.
