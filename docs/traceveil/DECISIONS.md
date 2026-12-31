# TRACEVEIL Architecture Decisions

This file records decisions so implementation does not silently change the product direction.

## ADR-001 — TRACEVEIL is the product; Phase 3 is its build workstream
**Status:** Accepted  
TRACEVEIL is the product built in Phase 3. Phase 1 and Phase 2 are supporting learning/demo workstreams, not separate commercial products.

## ADR-002 — Assessment before runtime protection
**Status:** Accepted  
Build the AI security assessment workflow first. Runtime protection is a connected but separate later capability. Assessment results must not be presented as live protection guarantees.

## ADR-003 — Two-tenant AI application as the first assessment target
**Status:** Accepted  
Build a real, usable application with Alpha and Beta tenants, admin/employee roles, authentication, private documents, RAG and one controlled tool. TRACEVEIL will assess this target; it is not a second commercial product.

## ADR-004 — Preserve historical Phase 3 work
**Status:** Accepted  
Keep the existing main branch and prior experiments intact. Rebuild on `phase3-rebuild`. Do not delete old stages, rewrite history or merge into main without separate approval.

## ADR-005 — Hosted runner first; private runner later
**Status:** Accepted as roadmap direction  
Use a secure hosted-runner design for controlled, reachable targets. Design a customer-controlled private runner later. Both require isolation, scope enforcement and auditability. The runner must not execute inside ordinary Workers request handlers.

## ADR-006 — Free-first development with explicit cost gates
**Status:** Accepted  
Prefer free/open-source tools and free-tier services where suitable. Keep the application development workflow lightweight, but do not make a developer laptop or local model inference a product dependency. Free quotas are finite and may change. Do not enable paid plans, paid model usage, domains or billable resources without explicit approval.

## ADR-007 — Cloudflare-first hosting direction
**Status:** Accepted as hosting direction; service choices subject to validation  
Use Cloudflare for the web application and suitable edge/control-plane services. Initial candidates are Workers for API and static assets, D1 for relational metadata, R2 for private files/evidence, and Queues or Workflows for asynchronous dispatch. Verify current account eligibility, quotas, pricing and technical constraints before enabling each service. Workers are not the isolated assessment runner.

## ADR-008 — D1 rather than PostgreSQL for the initial Cloudflare-native control plane
**Status:** Provisional  
D1 is the simplest Cloudflare-native relational starting point and is SQLite-based, not PostgreSQL. Design portable data-access boundaries and avoid PostgreSQL-only assumptions. Revisit if relational workload, concurrency, query needs or future portability justify an external PostgreSQL service. Do not introduce a paid database dependency without approval.

## ADR-009 — Provider-neutral AI and vector retrieval
**Status:** Accepted  
Keep model/target connectivity and vector retrieval behind interfaces. Customer-owned remote AI application endpoints are the primary assessment target; customer-owned remote model/API endpoints may be assessed when explicitly authorized. Workers AI may be evaluated as an optional provider, but is not a hard dependency until quota, eligibility, quality, cost and operational fit are confirmed. Local model inference is not required and is excluded from product acceptance. Document ACL checks occur before context assembly regardless of vector provider.

## ADR-010 — Premium UX with real security behavior
**Status:** Accepted  
The product must have a deliberate, polished and responsive interface, not a generic admin template. Visual quality does not replace real authentication, authorization, persistence, auditability or security testing. Critical flows must not be mock-only.

## ADR-011 — VaultGate relationship
**Status:** Accepted for evaluation; integration not yet approved or implemented  
VaultGate may inform runtime protection. Review code, architecture, security posture and compatibility before deciding what to reuse. Do not copy it into TRACEVEIL without review.

## ADR-012 — Test quality and evidence
**Status:** Accepted  
Every test must be versioned and declare scope, prerequisites, actions, expected evidence, limitations and safety budgets. Separate deterministic security checks from probabilistic model evaluations. A refusal alone is not proof of a security boundary.

## ADR-013 — Better Auth for identity; application-owned authorization for tenant resources
**Status:** Accepted and dependency pinned; runtime scaffold committed  
Use Better Auth `1.7.32` with its native Cloudflare D1 adapter and Organization plugin as the maintained identity/session and membership foundation. Pin the exact version rather than using `latest`. The plugin supplies organization, membership and invitation primitives plus Owner/Admin/Member roles; it is not the authorization boundary for application data.

Every protected Worker route must independently derive the authenticated user from the validated server session, verify current membership in the requested organization, evaluate the required action, and scope every resource query by that organization. Never trust a browser-selected active organization, role claim, model output or URL organization ID as proof of access. Re-check authorization immediately before mutations and side effects. Alpha/Beta isolation and negative tests are mandatory.

Generate Better Auth's core and plugin schema from the pinned configuration, review the generated SQL, and commit it as a versioned D1 migration. Keep application-owned tables in subsequent migrations. Do not create an unauthenticated or public migration endpoint, run migrations during ordinary requests, or provision a remote D1 database as part of local implementation. Apply remote migrations only after separate owner approval.

Version note: Better Auth's 1.7.2 release fixed a D1 incompatibility in programmatic migration index introspection; the selected 1.7.32 release is later than that fix. Still validate migrations against the actual Worker-bound D1 runtime before treating them as proven.

## ADR-014 — Full-stack application security and AI security are the product scope
**Status:** Accepted (owner approval: 2026-12-31)

TRACEVEIL is a full-stack application and AI security assessment platform, not an LLM-only scanner. Its assessment scope has five domains: (1) web application security, (2) API security, (3) AI/LLM/agent security, (4) cloud/infrastructure security and (5) software supply-chain/DevSecOps security.

Use versioned mappings to OWASP Top 10:2025, OWASP API Security Top 10, OWASP ASVS, OWASP WSTG, the OWASP GenAI Security Project and relevant MITRE ATT&CK/ATLAS techniques. Map individual tests and preserve framework versions. A framework mapping or checklist is not certification, complete coverage or a guarantee of security.

Build cross-domain attack-path correlation on independently evidenced findings. Preserve provenance, prerequisites, confidence and limitations; distinguish hypotheses from validated paths and do not inflate severity solely through correlation. Assessment remains subject to existing authorization, scope, safety, isolation, budget and audit requirements. AI runtime protection remains a separate later workstream.

## ADR-015 — Remote customer-owned AI targets; no local model dependency
**Status:** Accepted (owner approval: 2026-12-31)

TRACEVEIL's AI assessment capability targets customer-owned remote AI applications and explicitly authorized remote endpoints. A developer laptop is a workstation, not the product's assessment runner or inference host. Local Ollama/model inference is not a required dependency, product mode or acceptance criterion. Remote hosted inference and runner compute may incur costs; every call must be authorized, disclosed and budgeted. Customer private-network targets are supported later through a customer-controlled runner.

## ADR-016 — Initial AI assessment engine candidates
**Status:** Accepted for integration planning (owner approval: 2026-12-31)

The initial AI engine candidates are Garak for automated vulnerability probes, Promptfoo for adversarial evaluation/regression and PyRIT for multi-turn red-team orchestration. DeepTeam and Giskard are specialist candidates for later evaluation; Inspect AI and AgentDojo are benchmark/research resources; LLM Guard and NeMo Guardrails belong to a later blue-team/runtime-protection evaluation track. Approval selects candidates for validation and integration planning only; it does not claim packages are installed, adapters implemented, tests executed or production readiness achieved. All engines run in an isolated runner and are governed by the Assessment Engine Integration Specification.

## ADR-017 — Integrated attack assessment and defense validation
**Status:** Accepted (owner direction confirmed: 2026-12-31)

TRACEVEIL delivers one assessment product with two first-class capabilities: authorized attack assessment (Red Team) and defensive-control validation (Blue Team). Both apply across Web, API, AI/Agent, Cloud/Infrastructure and Supply Chain/DevSecOps and share asset inventory, engagement authorization, scope, versioned test packs, runner governance, evidence, findings, remediation, retesting and reporting.

Attack outcome, defensive-control outcome, detection outcome and test execution status are independent result dimensions. A blocked attack or model refusal does not by itself prove a control is effective; defensive claims require attributable configuration, policy, backend-state or telemetry evidence. Attack-to-control pairings and unpaired coverage gaps must be explicit.

Garak, Promptfoo and PyRIT remain AI attack-assessment candidates only. They do not constitute the Blue Team. Defensive validation uses versioned control checks and safe test adapters across all five domains. Runtime protection remains a separate later workstream and must not be conflated with defensive assessment.

## ADR-018 — Phase 3 assessment-core-first, SaaS productization second
**Status:** Accepted (owner direction confirmed: 2026-12-31)

The Phase 3 rebuild first delivers and validates the combined Red Team and Blue Team assessment core across Web, API, AI/Agent, Cloud/Infrastructure and Supply Chain/DevSecOps. The core includes the controlled assessment target, versioned attack/defense test contracts, isolated runner, evidence pipeline, correlation and regression validation.

Only after the core passes controlled-target acceptance gates will the customer-facing TRACEVEIL SaaS workflows be productized in the separate `SkSahil-lab/traceveil` repository. The existing SaaS scaffold is preserved as a foundation but does not replace or reorder the core rebuild. The two-tenant application in this repository is a controlled test target, not the commercial SaaS portal.
