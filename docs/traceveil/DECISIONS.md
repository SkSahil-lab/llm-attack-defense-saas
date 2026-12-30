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
Build a controlled demo with Alpha and Beta tenants, admin/employee roles, authentication, private documents, RAG and one controlled tool. TRACEVEIL will assess this target; it is not a second product.

## ADR-004 — Preserve historical Phase 3 work
**Status:** Accepted  
Keep the existing main branch and prior experiments intact. Rebuild on `phase3-rebuild`. Do not delete old stages, rewrite history or merge into main without separate approval.

## ADR-005 — Hosted runner first; private runner later
**Status:** Accepted as roadmap direction  
Start with a secure hosted-runner design for controlled, reachable targets. Design a customer-controlled private runner later for private networks. Both require isolation, scope enforcement and auditability.

## ADR-006 — Free-first, local-first development
**Status:** Accepted  
Prefer free/open-source tools and local development. Keep early components compatible with a CPU-only 8 GB RAM environment. Revisit paid infrastructure only when there is a concrete need and explicit approval.

## ADR-007 — Proposed implementation stack
**Status:** Provisional  
React + TypeScript, FastAPI, PostgreSQL and pgvector for demo retrieval, Ollama for local model experiments, pytest/HTTPX for tests, Docker Compose for local orchestration and GitHub Actions for CI. Reassess before M1 implementation.

## ADR-008 — VaultGate relationship
**Status:** Accepted for evaluation; integration not yet approved or implemented  
VaultGate may inform runtime protection. Review code, architecture, security posture and compatibility before deciding what to reuse. Do not copy it into TRACEVEIL without review.

## ADR-009 — Test quality and evidence
**Status:** Accepted  
Every test must be versioned and declare scope, prerequisites, actions, expected evidence, limitations and safety budgets. Separate deterministic security checks from probabilistic model evaluations. A refusal alone is not proof of a security boundary.
