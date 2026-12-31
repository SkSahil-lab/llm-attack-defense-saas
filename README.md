# TRACEVEIL — Phase 3 Assessment Core

**Enterprise product direction:** build a production-grade application and AI security assessment platform with integrated Red Team attack assessment and Blue Team defensive-control validation.

> **Status disclaimer:** This repository contains an early, controlled assessment-core implementation and its engineering specifications. It is not a production-ready security platform and must not be used to assess customer or third-party systems. Current automated execution is limited to the local synthetic target and its deliberately configured test modes.

## Product vision

TRACEVEIL is intended to help security teams discover and validate weaknesses across five connected domains, verify whether defensive controls work, correlate evidence-backed attack paths, recommend remediation and retest fixes.

| Domain | Assessment scope |
|---|---|
| Web | OWASP Top 10, ASVS and WSTG-aligned application security |
| API | OWASP API Security Top 10, object/function authorization and API abuse |
| AI / agent | OWASP GenAI risks, RAG, prompt injection, tools, agent and MCP security |
| Cloud / infrastructure | IAM, storage exposure, network, secrets, workloads and deployment configuration |
| Supply chain / DevSecOps | Dependencies, provenance, secrets, CI/CD permissions, build integrity, containers and SBOM |

Red Team and Blue Team are not separate products or sequential add-ons. Every supported assessment should connect an attack hypothesis to the expected defensive control, independently evaluate the attack and control outcomes, preserve evidence and define a remediation retest.

AI runtime protection / gateway functionality is a separate future workstream. Prior VaultGate work is not represented as integrated.

## Current implementation snapshot

The `feat/phase3-attack-defense` branch currently contains:

- A dependency-free `@traceveil/assessment-core` package with a five-domain catalogue and typed assessment contracts.
- A synthetic lab target with secure and deliberately vulnerable test modes.
- An Ed25519-signed, tenant-bound job envelope with scope and test allowlists, TTL and in-memory replay nonce handling.
- A local containerized synthetic runner prototype with non-root, read-only and resource-limited execution settings.
- Six deterministic attack/defense scenarios focused on API object access, RAG isolation and agent tool authorization.
- Unit/integration tests and CI checks for the current synthetic workflow.

**Recorded CI evidence:** run [52977703847](https://github.com/SkSahil-lab/llm-attack-defense-saas/actions/runs/52977703847), associated with commit `10b926bc049a4ad3e1c49c2f3326cb84a37b3ee6`, reported 73 tests passing (7 Worker, 52 assessment-core and 14 lab-target), type-check, disposable local D1 migration, production build and four containerized job modes. This is evidence for that specific commit and pipeline only; it is not a production-readiness certification or proof of customer-target security.

## Enterprise architecture principles

The target architecture separates the customer-facing control plane from isolated assessment execution.

1. **Control plane:** identity, organizations, tenant authorization, projects, assets, engagement scopes, approvals, job orchestration, findings, reporting and audit access.
2. **Assessment core:** engine-neutral catalogue, test contracts, independent attack/control/detection assertions, evidence normalization, confidence and severity rules, and remediation retest criteria.
3. **Execution plane:** disposable isolated runners, explicit target allowlists, credential brokering, controlled egress, resource/time/request budgets, cancellation and cleanup.
4. **Evidence plane:** quarantine, validation, secret/PII redaction, hashing, tenant-scoped authorization, durable storage, retention and tamper-evident audit linkage.
5. **Integration plane:** versioned adapters for external engines and target protocols, with strict input/output validation and no implicit network or model-provider access.

The customer-facing SaaS is maintained separately in [SkSahil-lab/traceveil](https://github.com/SkSahil-lab/traceveil). The historical `apps/web/` copy in this repository is not the authoritative product portal; do not copy it over the newer product repository.

## Required assessment result contract

A test must not be considered successful merely because an HTTP request returned an expected status or a model refused a prompt. Each assessment should independently establish:

- **Attack outcome:** whether the prohibited action or access actually occurred.
- **Control outcome:** whether the intended defensive control enforced the expected policy.
- **Positive control:** whether an authorized operation still succeeds.
- **Detection outcome:** whether the expected security event was generated, attributed and detected within the defined window.
- **Evidence:** backend state, resource access, tool side effects, event records and reproducible metadata supporting each conclusion.
- **Retest:** explicit conditions that demonstrate the remediation is effective without breaking legitimate behavior.

Use distinct states such as passed, failed, blocked, inconclusive, skipped and error. Missing evidence, an unavailable endpoint or a broken test target must never be reported as a successful defense. Severity, confidence and evidence strength must remain separate.

## Production-readiness requirements

The following are release gates, not claims that the current branch already satisfies them.

### Assessment and engine safety
- Independent attack, defense, positive-control and detection assertions.
- Deterministic test fixtures, differential secure/vulnerable tests and negative tests.
- Versioned engine adapters with protocol validation, output normalization and explicit capability declarations.
- No model refusal treated as proof of security; verify backend effects and protected state.
- Safe defaults, bounded retries, timeouts, concurrency, request budgets and immediate cancellation.
- Engine licenses, transitive dependencies, SBOM and update provenance reviewed before adoption.

### Runner and target protection
- Disposable, non-root isolation with tested filesystem, process, network and resource boundaries.
- Explicitly authorized targets and test methods, signed short-lived job envelopes, replay-resistant nonce storage and key rotation.
- DNS-pinned egress enforcement, private/link-local/metadata address blocking, redirect revalidation and protection against DNS rebinding and SSRF.
- Credential broker with least privilege, short-lived scoped credentials and no secrets in logs or evidence.
- Atomic budgets and hard kill switches enforced server-side.
- No arbitrary code execution, shell access or unrestricted outbound network from customer-triggered jobs.

### Identity, tenant and application security
- Server-side authorization on every tenant-owned resource and operation; never trust client-supplied tenant, role or ownership claims.
- Verified owner/admin/member permissions, cross-tenant negative tests and multi-organization session handling.
- Secure session/cookie, CSRF/origin, rate-limit, account recovery and abuse controls.
- Private object storage and document access checks before retrieval or RAG context assembly.
- Audit trails for authentication, scope approvals, job lifecycle, evidence access, exports and administrative actions.
- Secure configuration, secret management, dependency scanning and protected CI/CD permissions.

### Evidence, privacy and operations
- Evidence quarantine, schema and size validation, malware/content handling where applicable, redaction before durable storage, cryptographic hashes and tenant-scoped access.
- Durable replay state and evidence storage; retention, deletion, export and legal-hold policies defined.
- Tamper-evident audit records and traceable chain from job to test, target, evidence, finding, remediation and retest.
- Encryption in transit and at rest, backup/restore tests, disaster recovery objectives, monitoring, alerting and incident response.
- Documented data classification, privacy boundaries, customer consent and rules of engagement.
- Independent security review and release evidence before production use.

## Development and release gates

1. **Core correctness:** fix independent attack/defense assertions, actor/tenant consistency, positive controls and inconclusive handling.
2. **Detection and evidence:** validate detection independently; implement durable evidence and replay protections.
3. **Runner security:** complete isolation, egress, credentials, budgets, cancellation and cleanup controls.
4. **Five-domain depth:** add real, read-only assessment adapters and domain-specific defensive validation, with explicit authorization.
5. **AI security depth:** add direct/indirect prompt injection, sensitive-data exposure, unsafe output, excessive agency, MCP and multimodal coverage.
6. **Engine integrations:** evaluate and integrate Garak, Promptfoo and PyRIT only behind isolated, versioned and policy-enforced adapters.
7. **SaaS foundation:** complete tenant authorization, persistence, auditability and secure product workflows in the separate TRACEVEIL repository.
8. **Integration:** connect control plane and execution plane through authenticated, signed, versioned contracts.
9. **Release readiness:** complete threat modelling, independent security testing, operational readiness, backup/restore, observability and documented acceptance evidence.

No stage is complete solely because documentation exists. Each gate requires implementation evidence and passing tests.

## Repository boundaries

- **This repository:** Phase 3 assessment-core research, contracts, synthetic target, runner prototype and validation specifications.
- **[SkSahil-lab/traceveil](https://github.com/SkSahil-lab/traceveil):** authoritative customer-facing SaaS, authentication, tenant management and product UI.
- **Historical material:** `stage01-*` through `stage04-*` remain research/methodology references and are not production assessment engines.
- **Canonical documentation:** Phase 3 specifications currently live under `docs/traceveil/` in this repository. Any later migration must be a deliberate, reviewed change with links and history preserved.

Do not overwrite the product repository's newer `apps/web/` with the historical copy in this repository. Do not delete, move or consolidate repositories without a separate reviewed plan.

## Local development

Requires Node.js 26.13.x and npm 12.2.3 as specified by the current workspace.

```powershell
npm ci
npm run check
```

Use only disposable local synthetic targets and test credentials. Review the runner and target documentation before running containerized scenarios. Never place real customer data, production credentials or unrestricted targets in the synthetic lab.

## Governance and authorization

All non-synthetic assessments require documented authorization, explicit asset ownership or permission, approved scope, permitted methods, time windows, rate limits, emergency contacts and stop conditions. Scope must be enforced by the control plane and runner, not merely displayed in the UI. No third-party or production testing is permitted without explicit written authorization.

## Documentation index

- [Product charter](docs/traceveil/PRODUCT_CHARTER.md)
- [Architecture](docs/traceveil/ARCHITECTURE.md)
- [Security requirements](docs/traceveil/SECURITY_REQUIREMENTS.md)
- [Requirement traceability](docs/traceveil/REQUIREMENT_TRACEABILITY.md)
- [Finding severity, confidence and evidence rubric](docs/traceveil/FINDING_RUBRIC.md)
- [Rules of engagement and governance](docs/traceveil/GOVERNANCE_AND_ROE.md)
- [Roadmap](docs/traceveil/ROADMAP.md)
- [Architecture decisions](docs/traceveil/DECISIONS.md)
- [Assessment framework](docs/traceveil/ASSESSMENT_FRAMEWORK.md)
- [Engine integration specification](docs/traceveil/ASSESSMENT_ENGINE_INTEGRATION_SPEC.md)
- [Attack/defense validation specification](docs/traceveil/ATTACK_DEFENSE_VALIDATION_SPEC.md)
- [Runner protocol](docs/traceveil/RUNNER_PROTOCOL_SPEC.md)
- [Reconciliation register](docs/traceveil/RECONCILIATION_REGISTER.md)
- [Assessment core](packages/assessment-core/README.md)
- [Synthetic target](apps/lab-target/README.md)
- [Runner prototype](apps/runner/README.md)

**Last reviewed:** 2026-12-31. Branch: `feat/phase3-attack-defense`. Status: controlled synthetic development; not production-ready.
