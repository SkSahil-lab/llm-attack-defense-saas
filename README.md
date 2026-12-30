# TRACEVEIL — Phase 3 Development

**TRACEVEIL is the product. Phase 3 is the development workstream that builds it.**

This repository is being rebuilt on the `phase3-rebuild` branch. Earlier Phase 3 experiments remain in the repository history and on the original branch; this rebuild does not delete or rewrite them.

## Product goal

Build a customer-facing AI application security platform with two connected capabilities:

1. **AI security assessment** — assess authorized AI applications, collect reproducible evidence, report findings, recommend fixes and verify remediation.
2. **AI runtime protection** — inspect AI traffic and enforce configured safeguards while applications are running. This is a later, separate workstream. Prior VaultGate work may inform its design, but integration is not assumed to be complete.

The assessment product is the first delivery priority.

## How the three-part sprint connects

| Workstream | Purpose | How it contributes |
|---|---|---|
| Phase 1 — Red Team | Learn and catalogue AI attack techniques | Supplies candidate attack scenarios and test ideas |
| Phase 2 — Blue Team | Learn and demonstrate defensive controls | Supplies candidate controls and validation ideas |
| Phase 3 — TRACEVEIL | Build the actual security SaaS product | Turns selected, verified techniques into a governed assessment workflow |

Phase 1 and Phase 2 are learning/demo repositories. Their presence is not proof of production-grade security or independently verified effectiveness. See the Phase 2 scorecard for the distinction between module coverage and verified results.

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

1. M0 — product charter, architecture, governance and security requirements (**documentation baseline complete**)
2. M1 — premium two-tenant demonstration AI application
3. M2 — TRACEVEIL platform foundation and customer/project workflows
4. M3 — assessment engine and red-team test packs
5. M4 — blue-team validation and regression
6. M5 — isolated runner and job orchestration
7. M6 — findings, evidence and reporting
8. M7 — runtime protection exploration and VaultGate integration assessment
9. M8 — security validation and readiness review

## Documentation

- [Product charter](docs/traceveil/PRODUCT_CHARTER.md)
- [System architecture](docs/traceveil/ARCHITECTURE.md)
- [Security requirements](docs/traceveil/SECURITY_REQUIREMENTS.md)
- [Rules of engagement and governance](docs/traceveil/GOVERNANCE_AND_ROE.md)
- [Roadmap and acceptance criteria](docs/traceveil/ROADMAP.md)
- [Architecture decisions](docs/traceveil/DECISIONS.md)
- [UI/UX design system](docs/traceveil/UI_UX_DESIGN_SYSTEM.md)
- [M1 implementation specification](docs/traceveil/M1_IMPLEMENTATION_SPEC.md)
- [M1 security test matrix](docs/traceveil/M1_SECURITY_TEST_MATRIX.md)

## Safety and status

All assessments require explicit authorization, defined targets, permitted test methods, rate limits and stop conditions. No testing of third-party or production systems is permitted without documented authorization.

**Current status:** M0 documentation baseline complete. M1.0 foundation and the M1.1 responsive interface preview are present on `phase3-rebuild`: workspace navigation, Alpha/Beta visual switcher, onboarding and sign-in previews, assistant, documents, team/roles, activity and settings screens. Reusable UI primitives are in place. The initial Worker unit tests and CI validation workflow are committed; the latest run is pending, so no passing test or build is claimed. Real authentication, tenant isolation, D1 schema, private document storage, AI retrieval, controlled tool actions, TRACEVEIL portal, assessment runner and production deployment are not yet implemented.
