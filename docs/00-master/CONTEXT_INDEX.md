# GridForge Desktop V2 Context Index

## Required reading

1. `../../AGENTS.md`
2. `../01-product/DESKTOP_SRS.md`
3. `../02-architecture/SYSTEM_ARCHITECTURE.md`
4. `../02-architecture/DOMAIN_AND_EVENTS.md`
5. `../03-desktop/DESKTOP_FRONTEND_SPEC.md`
6. `../03-desktop/EDGE_OT_SYNC_SPEC.md`
7. `../04-data-ai/DATABASE_ARCHITECTURE.md`
8. `../04-data-ai/ML_OPTIMIZATION_FINANCE_AI.md`
9. `../05-security/SECURITY_RBAC_SPEC.md`
10. `../06-engineering/SDLC_TESTING_FAILURES.md`
11. `../07-contracts/API_EVENT_CONTRACTS.md`
12. `../08-future-clients/SHARED_PLATFORM_CONTRACT.md`

MUST = mandatory target. SHOULD = expected unless documented otherwise. SIMULATED = prototype only.
FUTURE = intentionally deferred.

## Foundation implementation context

- [Repository audit](REPOSITORY_AUDIT.md)
- [Development](../06-engineering/DEVELOPMENT.md)
- [Configuration and health](../06-engineering/CONFIGURATION_AND_HEALTH.md)
- [ADR 0001](../09-decisions/0001-foundation-and-runtime-boundaries.md)

- [Phase 0 completion report](PHASE_0_COMPLETION_REPORT.md)

## Native runtime implementation context

- [ADR 0002](../09-decisions/0002-local-runtime-lifecycle-and-authentication.md)
- [Phase 1 completion report](PHASE_1_COMPLETION_REPORT.md)

## Durable telemetry implementation context

- [ADR 0003](../09-decisions/0003-durable-simulation-telemetry.md)
- [Phase 2 completion report](PHASE_2_COMPLETION_REPORT.md)

## Registry and adapter implementation context

- [ADR 0004](../09-decisions/0004-scoped-registry-and-simulator-adapter.md)
- [Phase 3 completion report](PHASE_3_COMPLETION_REPORT.md)

## Forecasting and risk implementation context

- [ADR 0005](../09-decisions/0005-baseline-forecast-and-risk.md)
- [Phase 4 completion report](PHASE_4_COMPLETION_REPORT.md)

## Constraints and optimization implementation context

- [ADR 0006](../09-decisions/0006-constrained-simulation-proposals.md)
- [Phase 5 completion report](PHASE_5_COMPLETION_REPORT.md)

## Approval and simulated dispatch implementation context

- [ADR 0007](../09-decisions/0007-human-approved-simulator-dispatch.md)
- [Phase 6 completion report](PHASE_6_COMPLETION_REPORT.md)

## Verification and financial engine implementation context

- [ADR 0008](../09-decisions/0008-quality-gated-simulation-finance.md)
- [Phase 7 completion report](PHASE_7_COMPLETION_REPORT.md)

## Edge/cloud synchronization implementation context

- [ADR 0009](../09-decisions/0009-durable-edge-cloud-sync.md)
- [Phase 8 completion report](PHASE_8_COMPLETION_REPORT.md)

## Advisory AI and knowledge implementation context

- [ADR 0010](../09-decisions/0010-scoped-advisory-copilot.md)
- [Phase 9 completion report](PHASE_9_COMPLETION_REPORT.md)

## Identity and operational hardening implementation context

- [ADR 0011](../09-decisions/0011-local-identity-audit-and-release-hardening.md)
- [Operations and release guide](../06-engineering/OPERATIONS_AND_RELEASE.md)
- [Phase 10 completion report](PHASE_10_COMPLETION_REPORT.md)

## Integrated demonstration and client handoff

- [ADR 0012](../09-decisions/0012-isolated-canonical-rehearsal.md)
- [Phase 11 demonstration guide](../06-engineering/PHASE_11_DEMONSTRATION.md)
- [Corporate operating model](../08-future-clients/CORPORATE_OPERATING_MODEL.md)
- [Phase 11 completion report](PHASE_11_COMPLETION_REPORT.md)

## Desktop completion and multi-client release

- [Release scope and deployment targets](RELEASE_SCOPE.md)
- [Deployment preparation](../06-engineering/DEPLOYMENT_PREPARATION.md)
- [Production reporting](../06-engineering/PRODUCTION_REPORTING.md)
- [Phase 12A completion report](PHASE_12A_COMPLETION_REPORT.md)
- [Desktop prototype release scope](DESKTOP_PROTOTYPE_SCOPE.md)
- [Phase 12B completion report](PHASE_12B_COMPLETION_REPORT.md)
- [Incident workflow](../06-engineering/INCIDENT_WORKFLOW.md)

## Web simulation prototype

- [Web modules, startup, boundaries and browser verification](../06-engineering/WEB_PROTOTYPE.md)

## Mobile simulation companion

- [Mobile scope](../08-future-clients/MOBILE_PROTOTYPE_SCOPE.md)
- [Mobile deployment and verification](../06-engineering/MOBILE_DEPLOYMENT.md)
- [Vercel Services configuration](../06-engineering/VERCEL_DEPLOYMENT.md)

- [Shared live simulation and triangle demo](../06-engineering/TRIANGLE_DEMO.md)
- [FMCG startup manufacturing simulation profile](../06-engineering/FMCG_STARTUP_SIMULATION.md)
