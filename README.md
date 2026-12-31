# TRACEVEIL — Phase 3 Development

**TRACEVEIL is the product. Phase 3 rebuilds its integrated attack-and-defense assessment core before SaaS productization.**

This repository contains the Phase 3 technical rebuild: combine the Red Team and Blue Team capabilities into one validated, engine-neutral assessment core. Earlier experiments remain in repository history and on the original branch; this rebuild does not delete or rewrite them. The customer-facing TRACEVEIL SaaS is maintained separately in [SkSahil-lab/traceveil](https://github.com/SkSahil-lab/traceveil) and is productized after the assessment core passes its controlled-target gates.

## Product goal

Build a customer-facing **full-stack application and AI security assessment platform**. TRACEVEIL assesses authorized applications across five connected domains: web application, API, AI/agent, cloud/infrastructure and software supply chain. Attack assessment (Red Team) and defense validation (Blue Team) are first-class capabilities across all five domains. The product correlates evidence-backed weaknesses and control results into understandable risk paths, captures reproducible evidence, recommends remediation and verifies fixes.

**AI runtime protection** remains a later, separate workstream. Prior VaultGate work may inform its design, but integration is not assumed to be complete.

The Phase 3 rebuild is not limited to LLM testing. It establishes both attack assessment and defensive-control validation across all five domains. The SaaS portal is a later integration layer, not a substitute for proving the assessment core.

## How the three-part sprint connects

| Workstream | Purpose | How it contributes |
|---|---|---|
| Phase 1 — Red Team | Learn and catalogue AI attack techniques | Supplies candidate attack scenarios and test ideas |
| Phase 2 — Blue Team | Learn and demonstrate defensive controls | Supplies candidate controls and validation ideas |
| Phase 3 — Rebuild | Combine and validate Red Team + Blue Team assessment capabilities | Produces reusable test packs, isolated execution, defensive validation and evidence-backed results |
| TRACEVEIL SaaS productization | Build the customer-facing SaaS in the separate `traceveil` repository | Connects the validated assessment core to organizations, projects, scopes, jobs, findings and reports |

Phase 1 and Phase 2 are learning/demo workstreams. Their presence is not proof of production-grade security or independently verified effectiveness. Phase 3 must independently verify selected attack techniques and defensive controls against controlled targets before they are exposed through the SaaS.

## First realistic assessment target

Build a real, usable two-tenant AI application:
- Company Alpha and Company Beta, with separate administrators and employees.
- Authentication and server-side role-based and tenant authorization.
- Tenant-separated records and private documents.
- RAG retrieval with document-level authorization before context assembly.
- One allowlisted, controlled AI tool.
- Real API endpoints, persistent data and audit events.

TRACEVEIL will assess this target. It is a test environment, not a second commercial product. Its critical security flows must be real, not UI-only simulations.

## Hosting direction

Cloudflare-first for the customer-facing application and suitable control-plane services:
- Workers for the API and potentially static frontend assets.
- D1 for initial relational metadata.
- R2 for private uploads and evidence artifacts.
- Queues or Workflows for asynchronous dispatch after quota/behavior validation.
- Workers AI and Vectorize are optional candidates, not assumed dependencies.

Cloudflare Free has finite quotas and service eligibility can vary. Verify current account limits before enabling components. The isolated assessment runner is a separate workload; heavy scanners and untrusted test execution do not run inside ordinary Worker requests. No paid resources, domain purchase or public deployment will be enabled without explicit approval.

## Product experience

The application will use a cohesive premium design system, responsive layouts, clear information hierarchy, accessible interaction states and polished onboarding. Visual quality is a requirement alongside real authentication, authorization, persistence, auditability and testability.

## Development priorities

1. M0 — product definition, architecture, governance and security requirements (**documentation baseline complete**)
2. M1 — controlled two-tenant assessment target
3. M2 — unified attack-and-defense test model and five-domain catalogue
4. M3 — isolated runner and evidence boundary
5. M4 — Red Team attack assessment across all five domains
6. M5 — Blue Team defense validation across all five domains
7. M6 — integrated validation, correlation, remediation and reporting
8. M7 — TRACEVEIL SaaS productization in the separate product repository
9. M8 — product security and release readiness
10. M9 — separate runtime-protection exploration and VaultGate integration assessment

## Documentation

- [Product charter](docs/traceveil/PRODUCT_CHARTER.md)
- [System architecture](docs/traceveil/ARCHITECTURE.md)
- [Security requirements](docs/traceveil/SECURITY_REQUIREMENTS.md)
- [Requirement traceability](docs/traceveil/REQUIREMENT_TRACEABILITY.md)
- [Severity, confidence and evidence rubric](docs/traceveil/FINDING_RUBRIC.md)
- [Rules of engagement and governance](docs/traceveil/GOVERNANCE_AND_ROE.md)
- [Roadmap and acceptance criteria](docs/traceveil/ROADMAP.md)
- [Architecture decisions](docs/traceveil/DECISIONS.md)
- [UI/UX design system](docs/traceveil/UI_UX_DESIGN_SYSTEM.md)
- [M1 implementation specification](docs/traceveil/M1_IMPLEMENTATION_SPEC.md)
- [M1 security test matrix](docs/traceveil/M1_SECURITY_TEST_MATRIX.md)
- [Full-stack assessment framework](docs/traceveil/ASSESSMENT_FRAMEWORK.md)
- [Assessment engine integration specification](docs/traceveil/ASSESSMENT_ENGINE_INTEGRATION_SPEC.md)
- [Attack-and-defense validation specification](docs/traceveil/ATTACK_DEFENSE_VALIDATION_SPEC.md)
- [Assessment core contract package](packages/assessment-core/README.md)
- [Synthetic assessment target](apps/lab-target/README.md)
- [Synthetic runner sandbox](apps/runner/README.md)
- [Runner job protocol specification](docs/traceveil/RUNNER_PROTOCOL_SPEC.md)
- [Documentation reconciliation register](docs/traceveil/RECONCILIATION_REGISTER.md)

## Safety and status

All assessments require explicit authorization, defined targets, permitted test methods, rate limits and stop conditions. No testing of third-party or production systems is permitted without documented authorization.

****Current status (2026-12-31):** The local Phase 3 development preview has been confirmed to start in the owner's environment, but it remains a basic scaffold and is not evidence of completed product workflows. The Phase 3 rebuild now specifies an integrated attack-and-defense core across five domains and sequences it before TRACEVEIL SaaS productization. The `feat/phase3-attack-defense` branch contains the integrated attack/defense specification, a dependency-free `@traceveil/assessment-core` package, a five-domain catalogue, a loopback-only synthetic target, an Ed25519-signed tenant-bound job protocol and a containerized synthetic runner prototype. The current synthetic adapter executes six deterministic tests for RAG isolation, API object access and agent tool authorization; the container job runs these against the secure target and three intentionally vulnerable modes. CI run 52977703847 passed on commit `10b926bc049a4ad3e1c49c2f3326cb84a37b3ee6`: 7 Worker tests, 52 assessment-core tests, 14 lab-target tests (73 total), type-check, disposable local D1 migration, production build and four containerized job modes. The runner container is non-root, read-only, capability-dropped, resource-limited and shares a loopback-only network namespace with the synthetic target; it verifies there are no non-loopback interfaces. The signed job protocol verifies Ed25519 signatures, scope hashes, target/test allowlists, TTL, replay nonces and zero-spend defaults. The synthetic executor enforces signed path/method/request/time limits and returns evidence digests. This is a controlled synthetic sandbox, not a customer-ready runner. It has no durable replay store, credential broker, remote-target egress proxy, persistent evidence store or third-party engine adapters. The separate `traceveil` SaaS repository has an incomplete auth/tenancy feature branch; it is preserved for later productization and remains unmerged. No deployment has occurred.
