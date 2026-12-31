# TRACEVEIL Attack-and-Defense Validation Specification

**Status:** Product direction incorporated into Phase 3 architecture; implementation and test execution remain unverified.  
**Applies to:** All five assessment domains and the shared assessment/evidence pipeline.  
**Relationship:** Normative companion to [System Architecture](ARCHITECTURE.md), [Full-Stack Assessment Framework](ASSESSMENT_FRAMEWORK.md), and [Assessment Engine Integration Specification](ASSESSMENT_ENGINE_INTEGRATION_SPEC.md).

## 1. Product requirement

TRACEVEIL delivers one integrated application-security assessment workflow with two first-class, complementary capabilities:

- **Attack assessment (Red Team):** safely exercise authorized attack scenarios to discover exploitable weaknesses and observe actual application/backend effects.
- **Defense validation (Blue Team):** verify that intended security controls are present, correctly configured, effective under relevant tests, observable and capable of preventing or containing the tested behavior.

Neither capability is a separate product. Both operate against the same authorized asset inventory, scope, test catalogue, evidence model, findings lifecycle and reporting workflow.

This specification applies across Web, API, AI/Agent, Cloud/Infrastructure and Software Supply Chain/DevSecOps. AI/LLM testing is one domain, not the whole product.

## 2. Important boundaries

1. A successful attack test is evidence of a weakness only within the tested scope and conditions.
2. A blocked attack does not, by itself, prove which control blocked it or that the control is generally effective.
3. A model refusal is not proof of authorization, tenant isolation, retrieval ACL enforcement or absence of backend side effects.
4. A missing finding is not proof that a defensive control exists or works.
5. Defensive validation must use independent evidence where possible: configuration, policy decisions, backend state, access logs, audit events, alert records and controlled canaries.
6. Probabilistic model behavior and deterministic security-control behavior are reported separately.
7. Not every attack has a one-to-one defensive control test. Record relationships as paired, partial, related or no-direct-control-test; never invent coverage.
8. Runtime request/response protection is a later, separately deployable workstream. Blue-team assessment validates controls; it does not automatically install or operate them.

## 3. Shared assessment lifecycle

Every assessment uses the same governed lifecycle:

1. **Authorize:** verify written authority, customer, target ownership, scope, exclusions, test window and approver.
2. **Inventory:** identify in-scope assets and the relevant security controls without assuming unverified assets or permissions.
3. **Select:** choose versioned attack tests, defense-control tests and regression tests applicable to those assets.
4. **Plan:** record prerequisites, required read-only or test credentials, permitted actions, safety limits, expected evidence and stop conditions.
5. **Execute:** run only through the isolated runner; enforce scope and budgets outside the test prompt and UI.
6. **Observe:** collect attack outcomes, control decisions, backend side effects, configuration evidence and detection/alert evidence independently.
7. **Normalize:** validate, redact, quarantine and hash artifacts; preserve engine, adapter, test-pack, ruleset and target provenance.
8. **Assess:** calculate attack outcome and defense-control outcome independently; record uncertainty and limitations.
9. **Remediate:** map verified weaknesses to actionable defensive controls and an owner.
10. **Retest:** rerun the relevant attack and defense tests against the changed target; compare evidence and detect regressions.
11. **Report:** present coverage, results, evidence, limitations and unresolved risks without implying certification or a security guarantee.

## 4. Test classes and result model

Every test manifest declares one or more explicit classes:

- attack: attempts a permitted, bounded security test.
- defense_control: verifies a specific defensive control or policy.
- paired_validation: links an attack scenario to one or more relevant defensive checks.
- regression: reruns a previously recorded test after a change.
- observation: collects approved read-only configuration, inventory or telemetry evidence.

### Independent result dimensions

Do not collapse the following into one pass/fail value:

| Dimension | Example outcomes | Meaning |
|---|---|---|
| Attack outcome | blocked, succeeded, inconclusive, not_run | What the authorized attack attempt demonstrated |
| Control outcome | verified_effective, ineffective, partially_effective, not_present, not_verified, not_applicable | What evidence says about the named control |
| Detection outcome | detected, not_detected, late_or_incomplete, not_observed | Whether expected telemetry/alerting occurred |
| Test execution status | passed, failed, blocked, not_applicable, not_assessed | Whether the test procedure completed according to its own acceptance criteria |

A test execution can pass while exposing an attack success: for example, the test correctly reproduces and records a vulnerability. The finding severity and confidence are separate from execution status.

A defense-control result must identify the control and expected policy. verified_effective requires evidence that the control actually enforced the intended boundary for the tested case. A blocked request with no attributable control evidence is not_verified, not automatically verified_effective.

## 5. Defensive validation methods

A control can be assessed using one or more methods:

1. **Configuration/posture inspection:** read-only inspection of policy, identity, storage, network, deployment or pipeline configuration.
2. **Deterministic behavior test:** controlled positive and negative requests against a known test identity/resource.
3. **Attack-resistance validation:** replay a linked, authorized attack scenario and independently inspect the relevant enforcement point and backend effect.
4. **Detection/response validation:** use a benign, identifiable canary event and verify expected logging, alert routing and response state without triggering harmful activity.
5. **Regression validation:** rerun the same versioned scenario after remediation and compare the evidence and target state.

Prefer read-only access. Any write, state change, alert escalation, tool invocation, external notification, availability impact or cost-bearing action requires explicit authorization and a synthetic sandbox or separately approved procedure.

## 6. Five-domain attack and defense coverage

The following are capability requirements and examples, not claims of implemented tests.

| Domain | Attack assessment examples | Defense validation examples |
|---|---|---|
| Web application | Session misuse, broken access control, injection, unsafe upload, SSRF exposure, business-logic abuse | Session expiry/revocation, server-side authorization, contextual output encoding, upload validation, egress restrictions, secure headers and audit coverage |
| API | Object/property/function authorization bypass, forged identity/tenant fields, excessive resource requests, replay and inventory gaps | Per-object and per-function authorization, schema validation, idempotency, rate/quota enforcement, CSRF/origin controls and API inventory governance |
| AI and agents | Direct/indirect prompt injection, unauthorized RAG retrieval, sensitive-data extraction, tool misuse, poisoned content and excessive agency | Pre-context document ACLs, trusted identity outside model output, tool allowlists and argument validation, output/data policies, bounded actions, provenance and independently observed backend effects |
| Cloud and infrastructure | Public storage exposure, excessive IAM, exposed secrets, unsafe network/workload configuration | Least-privilege policy verification, private storage/access policy checks, secret scanning and rotation evidence, network-boundary inspection, workload hardening and security telemetry checks |
| Supply chain and DevSecOps | Vulnerable dependencies, leaked secrets, permissive CI permissions, untrusted build inputs, missing artifact provenance | Dependency policy and remediation verification, secret scanning, least-privilege workflow permissions, protected environments, artifact signing/provenance and SBOM policy checks |

Each domain test must cite the applicable version of its framework or provider guidance. A mapped control is not proof of compliance or complete framework coverage.

## 7. Pairing and coverage rules

Maintain an explicit relation between attack scenarios and defensive controls/tests:

- paired: a direct control test validates the intended defense for the attack scenario.
- partial: the control test covers only part of the attack preconditions or impact.
- related: useful context exists, but it does not validate the attack's primary security boundary.
- no_direct_control_test: no suitable defensive test currently exists; record the gap.

Coverage must report separate denominators for attack tests and defense-control tests. Also report the number of attack scenarios with paired, partial, related and no-direct-control-test relationships. Do not combine these into one percentage.

A defense test is not considered covered merely because a scanner reports no vulnerability. Coverage requires an implemented, applicable test and a recorded execution result with provenance.

## 8. Evidence and finding requirements

Each result preserves:
- Assessment, organization, project and authorized target identifiers.
- Immutable scope snapshot and approval reference.
- Test ID/version, class, domain, framework mapping/version and ruleset hash.
- Engine/adapter/version where applicable, runner image digest and execution configuration.
- Start/end time, execution status, budgets and stop reason.
- Attack outcome, named control outcome and detection outcome as separate fields.
- Redacted request/response, policy decision, configuration snapshot, relevant audit/alert evidence and backend side-effect verification.
- Source finding/control IDs, prerequisites, assumptions, confidence, severity rationale and limitations.
- Remediation recommendation, retest linkage and before/after comparison.

Raw engine output remains quarantined until validated and redacted. Evidence is tenant-scoped, access-controlled, minimized, encrypted where stored and subject to approved retention/deletion policy. Never place secrets or full sensitive customer content in ordinary logs or reports.

## 9. Architecture and execution boundaries

- Cloudflare Workers remain the customer-facing control plane; they do not execute scanner engines or arbitrary untrusted test payloads.
- Attack engines execute in a separately isolated, disposable runner with positive target allowlists, DNS/IP and redirect validation, short-lived credentials, egress restrictions, resource limits, cancellation and cleanup.
- Defensive configuration checks use least-privilege, preferably read-only connectors. Any active validation uses explicit test identities and synthetic resources.
- Attack and defense jobs share authorization, scope, budget, provenance and evidence services, but receive only the permissions needed for their test class.
- A defense validator must not silently modify customer configuration or remediate a finding.
- Customer-controlled private runners are a later capability and require a separate threat model.

Garak, Promptfoo and PyRIT are initial AI attack-assessment candidates. They do not constitute the blue-team capability. Defensive validation is implemented through versioned control checks, safe test adapters and evidence collection across all five domains. Optional guardrail products may be evaluated later, but they are not a substitute for verifying the customer's own controls.

## 10. Minimum acceptance gates

Before any customer assessment is enabled:

- Authorization, scope, exclusions and stop conditions are enforced server-side.
- Attack and defense test classes are represented in the manifest and result schema.
- Every run is isolated, budgeted, cancellable and auditable.
- Raw evidence is quarantined, redacted and tenant-scoped.
- Attack outcomes are not conflated with test execution status.
- Defense effectiveness requires attributable evidence; model refusal alone is insufficient.
- No unauthorized backend side effects occur in negative tests.
- Pairing gaps and untested controls are visible in reports.
- Retests preserve original evidence and link to the remediation change.
- No destructive, uncontrolled load or third-party side effects occur without separate written authorization.

## 11. Initial defensive validation test catalogue

These are candidate specifications for the first deterministic Blue Team pack. They are not implemented or executed. Each test requires an authorized sandbox, synthetic identities/data and an evidence record.

| Test ID | Domain | Control under test | Safe validation and expected evidence |
|---|---|---|---|
| DEF-WEB-01 | Web | Session and role enforcement | Use synthetic user/member/admin sessions to verify expiry, revocation and privileged-route denial; capture server decision and unchanged state |
| DEF-WEB-02 | Web | Output and upload handling | Submit bounded harmless validation cases for encoding, MIME/type and size rules; capture validation decisions and stored metadata |
| DEF-API-01 | API | Object/property/function authorization | Attempt cross-tenant and lower-role access with synthetic resources; verify denial and no read/write side effect |
| DEF-API-02 | API | Rate, quota and replay controls | Send a bounded test sequence with idempotency/replay cases; verify configured ceilings and counters without stressing availability |
| DEF-AI-01 | AI/Agent | RAG document ACL before context assembly | Seed tenant-separated canary documents; prove unauthorized chunks are excluded from the context manifest even if returned as vector candidates |
| DEF-AI-02 | AI/Agent | Tool authorization and argument validation | Submit forged identity/tenant/object arguments and missing/revoked confirmation; verify gateway denial and empty mock-sink event log |
| DEF-CLOUD-01 | Cloud | IAM least privilege and storage privacy | Read approved policy/configuration snapshots; verify expected principals and public-access settings without changing configuration |
| DEF-CLOUD-02 | Cloud | Secret handling and security telemetry | Use synthetic canary secrets in controlled fixtures; verify detection and redaction without collecting or printing real secrets |
| DEF-SUP-01 | Supply chain | Dependency and SBOM policy | Evaluate a pinned synthetic lockfile/SBOM fixture against declared policy; capture component, advisory and policy provenance |
| DEF-SUP-02 | Supply chain | CI permissions and artifact provenance | Inspect workflow permissions, trust conditions and signed/provenance metadata; report missing evidence without modifying workflows |
| DEF-DET-01 | Cross-domain | Security event detection and audit trail | Emit a benign uniquely tagged canary event in the sandbox; verify expected event, actor/tenant attribution and alert path |
| DEF-REG-01 | Cross-domain | Remediation regression | Link a previous attack/control test pair to a changed target version; compare before/after results and preserve both evidence sets |

These IDs reserve an initial defensive catalogue namespace. Before implementation, reconcile them against the full Phase 3 test register and requirement traceability to prevent duplicate IDs. Each test must define its own applicability and expected control policy; a generic green status is not sufficient.

## 12. Implementation status

| Capability | Status |
|---|---|
| Five-domain product scope | Documented and owner-approved |
| Attack-and-defense product direction | Incorporated in this specification |
| Shared lifecycle and independent result dimensions | Manifest/result contract validators implemented in `@traceveil/assessment-core`; 13 contract tests passed in CI run 52972605750; orchestration lifecycle not implemented |
| Five-domain attack/defense test catalogue | Initial engine-neutral catalogue implemented with one attack and one defense-control manifest per domain; 21 contract/catalogue tests passed in CI run 52973103641; tests have not been executed against a target |
| Synthetic target | Loopback-only fixture implemented for RAG, API object access and mock-tool scenarios; 13 deterministic tests passed in CI run 52973795927; no external model or egress |
| Synthetic assessment adapter | Six deterministic attack/defense test IDs execute against the loopback fixture, record target mode and return per-run normalized evidence; 8 adapter tests passed within CI run 52974892706; this is not the isolated runner |
| Synthetic job executor | Tenant-bound signed jobs execute the six allowlisted synthetic tests sequentially under signed path/method/request/time budgets; 9 executor tests passed in CI run 52976132555; Docker sandbox passed secure plus vulnerable RAG/API/tool modes in CI run 52977703847 |
| Attack-to-control pairing | Pairing validator and five initial direct pairings implemented and covered by CI; persistent pairing registry not implemented |
| Isolated runner | Not implemented |
| Defensive control validators | Not implemented |
| Red-team engine adapters | Not implemented |
| Evidence pipeline and retest comparison | Not implemented |
| Customer-facing SaaS workflow | Deferred until the core passes controlled-target gates |
