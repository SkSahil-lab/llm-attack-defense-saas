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

Build a deliberately small two-tenant AI application:

- Company Alpha and Company Beta
- Separate administrators and employees
- Authentication and role-based authorization
- Tenant-separated records and private documents
- RAG retrieval with document-level authorization
- One allowlisted, controlled AI tool
- API endpoints and audit events

TRACEVEIL will assess this target. It is a test environment, not a second commercial product.

## Product capabilities

- Customer organizations, users, projects and AI application inventory
- Authorized assessment planning and scope enforcement
- Red-team test execution and blue-team control validation
- OWASP LLM application risk coverage, plus conventional application/API security
- RAG, vector retrieval, tool, MCP and agent security testing
- Isolated hosted runner first; customer-controlled private runner as a later deployment option
- Findings, evidence, severity, remediation, retesting and reports
- Runtime protection as a separate later capability, with VaultGate considered as an input

## Development priorities

1. M0 — product charter, architecture, governance and security requirements
2. M1 — two-tenant demonstration AI application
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

## Safety and status

All assessments must have explicit authorization, defined targets, permitted test methods, rate limits and stop conditions. No testing of third-party or production systems is permitted without documented authorization.

**Current status:** M0 documentation baseline established. No two-tenant application, assessment runner, runtime protection service or production deployment is claimed to exist yet.
