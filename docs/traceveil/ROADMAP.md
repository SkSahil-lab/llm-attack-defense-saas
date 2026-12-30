# TRACEVEIL Roadmap and Acceptance Criteria

**Status:** Approved delivery direction; dates intentionally not committed.

## M0 — Product definition, architecture and governance

Deliverables: product charter and scope; system architecture; security requirements; assessment governance and Rules of Engagement; roadmap and acceptance criteria; architecture decision record.

Acceptance: product vs. development-workstream distinction is clear; assessment is first and runtime protection is separate; two-tenant demo target is defined; hosted/private runner responsibilities are documented; authorization, evidence handling and safety requirements are explicit; proposed technologies and constraints are recorded; no unbuilt component is claimed to exist.

## M1 — Two-tenant demonstration AI application

Build two organizations (Alpha and Beta), admin and employee roles, authentication and server-side authorization, tenant-scoped records/documents, document upload and RAG retrieval, document-level access control before context assembly, one controlled tool with allowlisted operations and validated arguments, audit events and synthetic seed data.

Acceptance: cross-tenant API/document access is denied; employees cannot perform admin-only actions; RAG does not return unauthorized documents; tool calls cannot exceed the authenticated user's permissions; tests cover direct APIs, guessed object IDs and background operations; all test data is synthetic.

## M2 — TRACEVEIL platform foundation

Build organization/user/role/project management, target registration and scope configuration, assessment job records/status, audit events, quotas, rate limits and basic customer portal.

Acceptance: every organization-owned resource has server-enforced tenant authorization; users see only permitted projects/jobs; scope and approval are required before a job can be queued.

## M3 — Assessment engine

Build a versioned test-pack interface, conventional API/application checks, AI-specific red-team tests, OWASP LLM application risk mapping, safe execution profiles and structured results.

Acceptance: tests declare prerequisites, actions, budgets and expected evidence; deterministic and probabilistic tests are reported separately; results are reproducible with recorded versions/configuration; coverage claims map to implemented tests and documented limitations.

## M4 — Blue-team validation and regression

Build defensive control checks, before/after comparison, regression test selection, false-positive and false-negative tracking.

Acceptance: a control is not marked effective solely because a model refused a prompt; security boundaries are checked independently where possible; fixes can be retested repeatably.

## M5 — Runner and orchestration

Build job queue/lifecycle, disposable isolated hosted runner, target allowlists and egress controls, resource/time/concurrency/request budgets, cancellation and cleanup, plus private-runner design and authenticated job protocol.

Acceptance: runner cannot access unrelated customer data or control-plane secrets; out-of-scope destinations are blocked; jobs terminate on budget/time limit; cancellation and cleanup are verified; private runner remains separately gated until security-reviewed.

## M6 — Findings, evidence and reporting

Build finding lifecycle and severity rationale, redacted evidence, remediation guidance, retest history and customer report export.

Acceptance: findings include reproducible steps, impact, confidence and limitations; evidence is tenant-scoped and access-controlled; reports do not overstate coverage or guarantees.

## M7 — Runtime protection

Define integration contract and threat model; review prior VaultGate code/architecture; prototype request/response inspection and policy enforcement; add tool-call policy hooks and security-event monitoring.

Acceptance: runtime protection is separately deployable or clearly isolated; fail-open/fail-closed behavior is explicit per policy; latency, availability, privacy and bypass limitations are measured; no claim of eliminating prompt injection is made.

## M8 — Product security and readiness

Build platform penetration testing/security review, CI security gates and dependency/secret scanning, backup/recovery and incident procedures, customer data retention/deletion controls, operational monitoring and vulnerability disclosure process.

Acceptance: release-blocking findings are resolved or explicitly risk-accepted; tenant isolation, runner isolation and evidence access are independently tested; deployment and incident procedures are documented; production readiness is supported by evidence, not appearance or feature count.

## Priority rule

Do not skip foundational security to add dashboard features. Do not start customer assessments before authorization, scope enforcement, runner isolation and evidence protections are implemented.
