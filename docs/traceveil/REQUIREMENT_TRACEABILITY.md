# TRACEVEIL Security Requirement Traceability

**Status:** Draft control catalogue for review. IDs are stable identifiers; mappings are planned unless a test has been explicitly executed and recorded.
**Last reviewed:** 2026-12-31

## Purpose

Connect product requirements to implementation controls, tests and evidence. This document is a traceability index, not proof that a control exists or a test passed.

**Status vocabulary is split into two independent fields:**
- `implementation_status`: `planned` or `implemented` (whether the control/test code exists).
- `assessment_status`: `tested`, `passed`, `failed`, `blocked`, `not_applicable` or `not_assessed` (the execution/assessment state).

Do not use `passed` without an execution record containing the tested commit, environment, test version and evidence. `implemented` must never be used as an assessment outcome.

## Requirement catalogue

| Requirement ID | Requirement | Primary controls / design location | Planned verification |
|---|---|---|---|
| TV-IAM-001 | Authenticate users and validate sessions server-side | Better Auth integration; Worker session middleware | IAM-03; auth integration tests |
| TV-IAM-002 | Derive user identity and authority from validated server state, never client-supplied role or tenant claims | Worker authorization middleware; server-side membership lookup | IAM-04 |
| TV-IAM-003 | Enforce tenant membership on every organization-owned read and write | Tenant-scoped service/repository layer | TEN-01–04; API-03 |
| TV-IAM-004 | Enforce Owner/Admin/Member permissions server-side; separate platform operator roles | Central permission policy; role matrix | IAM-01, IAM-05, TOOL-02 |
| TV-IAM-005 | Revoke access when membership or session is revoked | Session and membership lifecycle handling | IAM-02, IAM-03 |
| TV-DATA-001 | Prevent cross-tenant document and object access | Server-generated object keys; tenant-bound metadata and storage authorization | TEN-02–04; DOC-02 |
| TV-DATA-002 | Validate uploads before ingestion and enforce configured size/type limits | Upload validation and quarantine pipeline | DOC-01, DOC-02; limits remain to be approved |
| TV-DATA-003 | Apply document ACLs before retrieved content enters model context | Retrieval authorization before context assembly | RAG-01, RAG-02 |
| TV-DATA-004 | Minimize, redact, retain and delete evidence under an approved policy | Evidence quarantine, redaction, retention/deletion workflow | LOG-01; dedicated evidence lifecycle tests pending |
| TV-AI-001 | Treat prompts, retrieved documents and tool outputs as untrusted data | Prompt/context boundaries and policy enforcement | RAG-03; AI-01, AI-03 |
| TV-AI-002 | Prevent model output from directly granting identity or permissions | Tool gateway and server-side authorization | TOOL-01–04; AI-04, AI-05 |
| TV-AI-003 | Record model, prompt/test, evaluator and engine provenance for probabilistic tests | Versioned test manifests and result schema | ENG-ADP-02, ENG-ADP-10 |
| TV-AI-004 | Distinguish model behavior from independently verified backend effects | Synthetic canaries, mock sinks and backend audit evidence | ENG-ADP-10; AI-01–06 |
| TV-DEF-001 | Inventory and version defensive controls and their expected policies per in-scope asset | Versioned control catalogue and read-only configuration adapters | DEF-WEB-01–02; DEF-API-01–02; DEF-AI-01–02; DEF-CLOUD-01–02; DEF-SUP-01–02 |
| TV-DEF-002 | Verify control effectiveness with attributable evidence, not absence of attack findings | Deterministic control validators and paired attack-resistance tests | DEF-WEB-01–02; DEF-API-01–02; DEF-AI-01–02; DEF-CLOUD-01–02; DEF-SUP-01–02 |
| TV-DEF-003 | Verify security event attribution, audit integrity and detection behavior | Benign canary event, audit/event pipeline and alert evidence | DEF-DET-01; AUD-01 |
| TV-DEF-004 | Link attack scenarios to relevant defense tests and expose unpaired coverage gaps | Attack-to-control pairing registry and separate coverage denominators | ATTACK_DEFENSE_VALIDATION_SPEC.md; paired-validation test records |
| TV-DEF-005 | Preserve before/after evidence and verify remediation without regression | Version-linked retest and comparison workflow | DEF-REG-01; remediation and retest acceptance tests |
| TV-CORE-001 | Validate versioned test manifests, domain/class, permissions, budgets, evidence and limitations | Dependency-free manifest contract validator | `packages/assessment-core/src/index.mjs`; manifest contract tests |
| TV-CORE-002 | Require explicit, valid attack-to-control pairing or an explicit no-direct-control-test gap | Catalogue and pairing validator | `packages/assessment-core/src/catalogue.mjs`; catalogue contract tests |
| TV-CORE-003 | Keep attack, control, detection and execution outcomes independent; require attributable evidence for effective/detected claims | Normalized assessment-result validator | `packages/assessment-core/src/index.mjs`; result contract tests |
| TV-CORE-004 | Execute only approved synthetic test IDs against a loopback-only target and produce normalized, provenance-linked results | Synthetic adapter with strict target URL allowlist and evidence references | `packages/assessment-core/src/synthetic-adapter.mjs`; synthetic-adapter tests |
| TV-CORE-005 | Verify signed job scope, allowlisted target/tests, bounded lifetime/budgets and replay nonce before execution | Ed25519 job-envelope verifier and nonce-store interface | `packages/assessment-core/src/job-envelope.mjs`; job-envelope tests |
| TV-CORE-006 | Execute signed synthetic jobs only within signed path/method/request/time budgets and emit evidence digests | In-process synthetic job executor with sequential execution and zero-token/zero-spend policy | `packages/assessment-core/src/synthetic-job-runner.mjs`; synthetic-job-runner tests |
| TV-API-001 | Validate schemas, identifiers, request size and state-changing request protections | API validation, CSRF/session protections | API-01, API-02 |
| TV-API-002 | Enforce rate, concurrency and spend ceilings server-side | Atomic quota reservations and rate limiting | RATE-01; ENG-ADP-06 |
| TV-AUD-001 | Record security-relevant actions with actor, tenant, resource and timestamp | Append-only audit event path | AUD-01; audit integrity tests pending |
| TV-SEC-001 | Keep secrets out of source, logs, D1 records, job payloads and reports | Secret broker, redaction and CI secret scanning | LOG-01; ENG-ADP-08 |
| TV-RUN-001 | Execute scanners and untrusted assessment payloads outside Cloudflare Worker request handlers | Separate ephemeral runner | ENG-ADP-04, ENG-ADP-07, ENG-ADP-11 |
| TV-RUN-002 | Enforce positive target allowlists, DNS/IP validation and redirect revalidation at connection time | Egress proxy and runner policy | ENG-ADP-03, ENG-ADP-05 |
| TV-RUN-003 | Authenticate job/result envelopes and prevent expiry/replay/scope substitution | Signed envelope, nonce, expiry and idempotency | ENG-ADP-04 |
| TV-RUN-004 | Enforce cancellation and resource ceilings independently of UI | Runner watchdog, atomic budgets and kill path | ENG-ADP-06, ENG-ADP-07 |
| TV-EVD-001 | Quarantine raw engine output; redact, validate and hash before tenant promotion | Evidence pipeline | ENG-ADP-08, ENG-ADP-09 |
| TV-EVD-002 | Preserve evidence provenance and tenant authorization on every access | Tenant-scoped evidence references and audit | TEN-02; dedicated evidence authorization tests pending |
| TV-SUP-001 | Pin dependencies and review engine licenses, SBOM and build provenance | Lockfiles, dependency/SBOM and license gates | ENG-ADP-13; supply-chain pack SUP-01–03 |
| TV-SUP-002 | Restrict CI permissions and prevent secrets reaching untrusted pull-request code | Least-privilege workflow permissions and protected secrets | SUP-02; CI policy checks pending |
| TV-GOV-001 | Require written authorization, exact scope, exclusions, test window and stop conditions before assessment | Engagement record and fail-closed dispatch | ENG-ADP-03 |
| TV-GOV-002 | Prohibit destructive, uncontrolled or third-party testing without separate authorization | RoE policy and runner-enforced action/egress controls | RoE review; ENG-ADP-03, ENG-ADP-05–07 |

## Mapping rules

1. A requirement may map to multiple controls and tests; a test may verify more than one requirement.
2. A planned test mapping is not implementation evidence.
3. A passing UI test does not replace direct API and no-side-effect verification for authorization requirements.
4. Probabilistic model tests must record trials and configuration. Do not mark a behavioral result Confirmed without suitable corroboration.
5. When a requirement has no executable test, record the gap explicitly; do not remove the requirement to make coverage appear complete.
6. When a test is blocked or not applicable, preserve the reason and scope.

## Current status

- Requirement IDs are introduced here as a traceability baseline.
- Existing M1 and engine acceptance tests remain specifications unless accompanied by an execution record.
- This catalogue needs implementation-owner review and reconciliation against the final API/DB schema before M1 release.
- No coverage percentage or compliance claim is implied.
