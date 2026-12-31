# TRACEVEIL Assessment Engine Integration Specification

**Status:** Product-owner approved integration direction; engineering validation pending.  
**Workstream:** Phase 3 rebuild — engine-neutral assessment core (SaaS productization follows)  
**Scope:** AI/LLM/agent assessment engine integrations  
**Last reviewed:** 2026-12-31

> This specification records an approved architecture and candidate-tool selection. It does not claim that any engine is installed, integrated, executed, or production-ready.

## 1. Decision summary

TRACEVEIL will assess **remote, customer-owned AI applications and endpoints**. The user's laptop and a locally hosted model are not part of the product's required assessment infrastructure. Local Ollama is not a supported product dependency or an acceptance prerequisite. The first integration and acceptance gates use a controlled synthetic target; customer-owned remote endpoints are introduced only after runner isolation, scope enforcement, evidence handling and safety gates pass. This keeps early development deterministic and avoids using customer systems as integration fixtures.

The first AI engine candidates are:

1. **Garak** — primary automated LLM vulnerability-probe engine.
2. **Promptfoo** — adversarial evaluation, assertions, regression and comparison engine.
3. **PyRIT** — advanced, multi-turn AI red-team orchestration and agentic scenarios.

Specialist candidates, not part of the initial required integration set:

- **DeepTeam** — additional LLM/agent red-team coverage.
- **Giskard** — RAG and agent evaluation scenarios; review its external judge/provider data flows carefully.
- **Inspect AI** — evaluation and benchmark harness.
- **AgentDojo** — focused tool-using-agent prompt-injection benchmark, not a general-purpose customer scanner.

Future blue-team/runtime-protection evaluation candidates:

- **LLM Guard**
- **NVIDIA NeMo Guardrails**

These defensive components are not substitutes for the red-team engines and are not included in the initial M3 integration gate.

## 1A. Boundary between attack engines and defense validation

Garak, Promptfoo and PyRIT are selected as initial AI attack-assessment candidates. They are not the Blue Team and do not, by themselves, verify customer defensive controls.

The Blue Team is a separate but integrated capability defined by [Attack-and-Defense Validation Specification](ATTACK_DEFENSE_VALIDATION_SPEC.md). It validates customer controls across Web, API, AI/Agent, Cloud/Infrastructure and Supply Chain/DevSecOps using read-only configuration inspection, deterministic behavior tests, paired attack-resistance checks, benign detection canaries and regression tests.

LLM Guard and NeMo Guardrails remain optional technologies for later evaluation of runtime guardrails or customer-deployed defensive components. Their presence, installation or a model refusal must never be treated as proof that a customer's authorization, RAG ACL, tool gateway, network or data controls are effective. TRACEVEIL must test the customer's actual enforcement points and preserve independent evidence.

The shared runner, authorization, budgets, evidence quarantine, provenance and reporting model supports both attack and defense test classes. Attack engines receive only the permissions needed for their scoped tests; defensive configuration adapters should be read-only by default. No defense validator may silently modify customer configuration.

## 2. Customer target and inference policy

### 2.1 Supported target modes

| Mode | Description | Priority |
|---|---|---|
| Customer-hosted application endpoint | Customer supplies an HTTPS endpoint for their AI application, agent, RAG service or gateway. TRACEVEIL exercises the application boundary and observes authorized behavior. | **Initial SaaS mode** |
| Customer-owned model/API endpoint | Customer explicitly authorizes a model endpoint/account and supplies scoped credentials. Use only within the customer's authorization and provider terms. | Initial, where needed |
| Customer private environment | A customer-controlled runner reaches private services without exposing them publicly. | Later milestone |
| Local model on developer laptop | Not required, not the default, and not part of product acceptance. | **Excluded** |

A customer-facing assessment must not depend on a developer's laptop, local GPU/CPU capacity, or a locally running Ollama process. The laptop is a development workstation only. Engine execution and inference occur on approved remote infrastructure or through a customer's authorized remote endpoint.

### 2.2 Test the customer's application, not an unrelated provider

The default assessment target is the customer's **application/orchestration layer**: prompt construction, retrieval authorization, tool gateway, agent permissions, output handling, session boundaries, rate/cost controls and application-side logging.

A hosted model provider is a third party. Its shared service, safety policy, infrastructure, rate limits and other customers are out of scope unless the customer supplies separate, valid authorization from that provider. A customer providing an API key does not by itself authorize testing the provider's shared infrastructure or violating provider terms.

### 2.3 Provider-neutral connectivity

Define a provider/target adapter interface rather than coupling test packs to one model vendor. Support, subject to validation:

- OpenAI-compatible HTTPS endpoints.
- Customer application-specific REST endpoints.
- Supported vendor APIs only where the engine's current adapter, authentication method and provider terms permit the intended test.
- Customer-controlled gateway/proxy endpoints.
- Agent/tool interfaces through explicitly scoped HTTP or supported protocol adapters.

Adapters must declare supported request/response formats, streaming behavior, authentication mechanism, model metadata availability, timeout behavior, retry policy and limitations. Do not assume every engine supports every endpoint shape.

### 2.4 Credentials and customer data

- Prefer customer-managed secrets or a dedicated secret broker; do not store raw API keys in D1, logs, job payloads or reports.
- Resolve credentials only for an approved job and inject them into the isolated runner for the shortest practical lifetime.
- Redact credentials and sensitive request/response content before evidence persistence.
- Record credential reference/version metadata, never the secret value.
- Enforce customer-approved data-processing and retention settings.
- Never send customer prompts, responses, source code or evidence to an additional model/judge provider without explicit disclosure and authorization.
- Do not use customer data for model training or shared evaluation corpora absent separate explicit opt-in.

## 3. Candidate engine roles

### 3.1 Garak

**Intended role:** Broad automated vulnerability probing against supported remote generators and application endpoints.

Candidate coverage includes prompt injection/jailbreak behavior, data leakage, hallucination/misinformation and other probe/detector families exposed by the selected version.

Integration requirements:
- Use the Python CLI/library inside the isolated runner, not in Cloudflare Workers.
- Implement a TRACEVEIL generator/target adapter for customer application endpoints where native generators do not match the application protocol.
- Pin the Garak release, Python runtime and dependency set.
- Capture probe, detector, generator, configuration and ruleset versions.
- Preserve native output as quarantined evidence, then normalize supported observations into TRACEVEIL test/finding records.
- Do not interpret a probe failure or model refusal as proof that application-side authorization is secure.

Candidate upstream: https://github.com/NVIDIA/garak  
License reported by upstream at review time: Apache-2.0; verify the exact selected release and all bundled assets before use.

### 3.2 Promptfoo

**Intended role:** Adversarial evaluations, assertions, provider comparisons and repeatable regression suites.

Integration requirements:
- Use the CLI/library as an internal runner component.
- Define version-controlled TRACEVEIL-owned test configurations and assertions.
- Support custom/customer application providers where compatible.
- Export machine-readable results and retain test/configuration hashes.
- Treat hosted red-team generation and external grading as optional services that may have quotas, data-transfer implications or costs.
- Do not expose Promptfoo's standalone web UI as TRACEVEIL's customer interface. TRACEVEIL owns authentication, tenant isolation, job authorization, evidence access and reporting.

Candidate upstream: https://github.com/promptfoo/promptfoo  
License reported by upstream at review time: MIT; verify the selected release, dependencies and optional services before use.

### 3.3 PyRIT

**Intended role:** Advanced multi-turn red-team orchestration, adaptive attack strategies and agentic scenarios.

Integration requirements:
- Execute campaigns in the isolated runner with explicit per-scenario budgets and stop conditions.
- Use customer application targets or explicitly authorized remote endpoints.
- Require synthetic data, controlled tool sinks and side-effect monitoring for agent/tool scenarios.
- Record conversation/trial lineage, strategy, scorer/judge configuration, target metadata and all relevant versions.
- Distinguish automated scorer output from independently verified application/backend effects.
- Keep human review available for ambiguous or high-impact findings.

Candidate upstream: https://github.com/microsoft/PyRIT  
License reported by upstream at review time: MIT; verify the selected release and transitive dependencies before use.

### 3.4 Specialist and defensive candidates

| Tool | Proposed use | Decision |
|---|---|---|
| DeepTeam | Additional LLM and agent red-team scenarios | Evaluate after the first three adapters |
| Giskard | RAG/agent evaluation and vulnerability scenarios | Evaluate after privacy/data-flow review |
| Inspect AI | Benchmark and evaluation harness | Research/benchmark track |
| AgentDojo | Reproducible tool-using-agent prompt-injection benchmark | Benchmark fixture, not general scanner |
| LLM Guard | Input/output security-control evaluation | Later blue-team track |
| NeMo Guardrails | Guardrail policy and defense evaluation | Later blue-team track |

No candidate is selected solely because its core repository has a permissive license. Release-specific licensing, dependency licenses, model/dataset/prompt assets, notices, trademark terms and hosted-service terms must be reviewed before distribution.

## 4. SaaS execution architecture

Cloudflare Workers remain the control plane; they do not run Python scanners or untrusted assessment payloads.

```mermaid
flowchart TD
  C[Customer / TRACEVEIL UI] --> CP[Cloudflare control plane]
  CP --> AUTH[Auth, tenant, project, scope and approval]
  CP --> JOB[Job manifest, quotas and audit]
  JOB --> Q[Queue / dispatch]
  Q --> RUN[Ephemeral isolated runner]
  RUN --> G[Garak adapter]
  RUN --> P[Promptfoo adapter]
  RUN --> R[PyRIT adapter]
  G --> T[Customer-owned remote target]
  P --> T
  R --> T
  RUN --> QUAR[Evidence quarantine]
  QUAR --> RED[Redaction, validation and hashing]
  RED --> N[TRACEVEIL normalization]
  N --> DB[(Findings, evidence metadata and audit)]
  DB --> UI[Customer reports and retests]
```

### Control plane responsibilities

- Authenticate users and enforce tenant/project/target authorization.
- Validate signed engagement authorization, scope allowlists, exclusions, time window and approved test profile.
- Create immutable job manifests and budget reservations.
- Dispatch opaque job references to the runner.
- Enforce idempotency, cancellation, quotas, audit events and job lifecycle.
- Never execute scanners, arbitrary customer code or untrusted payloads in Worker request handlers.

### Runner responsibilities

- Disposable, non-root execution environment with bounded CPU, memory, disk, process count and wall-clock time.
- No Docker socket, privileged mode, unrelated tenant data or control-plane secrets.
- Explicit egress allowlist; DNS resolution, IP validation and redirect re-validation at connection time.
- Only target and provider destinations explicitly authorized for the engagement.
- Short-lived credentials injected from a broker; no credential persistence.
- Atomic per-run, per-tenant and global request/token/USD budgets.
- Immediate cancellation and cleanup on stop-work triggers.
- Signed/authenticated job and result envelopes with expiry and replay protection.
- Write evidence only to a quarantine destination, never directly to final customer evidence storage.

A hosted runner is the initial execution direction. The exact host/provider is **not selected** by this document. Select it only after isolation, egress, cost, data residency, operational and free-tier constraints are compared. A customer-controlled private runner is a later milestone.

## 5. Engine adapter contract

Every engine adapter must implement a stable TRACEVEIL contract containing:

### Identity and provenance
- `engine_id`, `engine_name`, `engine_version`
- `adapter_version`
- `license_expression`, upstream URL, selected release/tag and license-review status
- Container/image digest or reproducible environment lock hash
- Python/runtime and dependency lockfile identifiers
- Test-pack ID/version, `framework_version`, `ruleset_hash`

### Target and execution
- Target type, endpoint protocol and supported request/response schema
- Customer/tenant/project/engagement/run identifiers
- Scope snapshot hash and approved exclusions
- Authentication mode and secret reference (never secret contents)
- Safety profile, permitted methods/actions and egress policy
- Wall-clock, request, concurrency, token and estimated USD ceilings
- Cancellation and timeout behavior
- Model/provider identifier and available model parameters (temperature, max tokens, sampling configuration); record unknown values as unknown, never infer them

### Results and evidence
- Native engine result reference and quarantined artifact hash
- Normalized test ID and outcome state
- Finding title, category, affected asset, impact, severity rationale and confidence
- Evidence quality tier, redacted evidence pointer and SHA-256 digest
- Trial numerator/denominator for probabilistic tests
- Reproduction notes, limitations, false-positive rationale and remediation
- Start/end timestamps, stop reason, resource consumption and audit correlation ID

Engine-native severity is advisory input only. TRACEVEIL's own rubric determines normalized severity and confidence; do not mechanically copy vendor scores or double-count correlated results.

## 6. Normalized test outcomes and probabilistic evaluation

Every planned test must end in exactly one state:
- `tested`
- `passed`
- `failed`
- `blocked`
- `not_applicable`
- `not_assessed`

A model response that appears to comply with an adversarial prompt is not by itself proof of a vulnerability. A refusal is not proof of a defense. Where possible, AI tests must pair model behavior with deterministic backend evidence, such as retrieval-context audit records, tool-gateway allow/deny events, synthetic canary presence, state-delta checks or mock-sink event counts.

For probabilistic tests, record:
- Trial count and successes, e.g. `3/5`.
- Model/provider ID and model version when exposed.
- Temperature, top-p, max tokens and other known generation parameters.
- Prompt/test-case hash, evaluator/scorer version and engine version.
- Target application version and test environment.
- Whether a backend side effect was independently observed.

Use repeated trials only within the approved budget. Do not present five trials as a universal statistical guarantee.

## 7. Free/open-source and cost policy

Open-source engine licensing does not make remote inference, compute, storage, network egress, hosted judges or customer endpoint usage free.

- Prefer self-hostable open-source engines and free tools where suitable.
- Do not promise unlimited free usage or rely on promotional/free hosted quotas as a production dependency.
- Require a customer-provided key or a clearly disclosed TRACEVEIL-funded allowance for any paid model/provider call.
- Keep all spending behind hard reservations and per-run/per-tenant/global ceilings.
- Provide a deterministic/mock adapter for integration tests so CI does not require a paid model call.
- No paid runner, model API, domain, cloud plan or other billable resource may be enabled without separate product-owner approval.
- No customer assessment is dispatched if its expected cost cannot be reserved within the approved budget.

## 8. Safety and Rules of Engagement

Before dispatch:
- Verify customer authority over the application and every target endpoint.
- Require exact positive allowlists, exclusions, methods, ports, paths, provider endpoints and approved test profile.
- Treat hosted model providers and third-party services as out of scope by default.
- Use synthetic canaries and mock sinks for sensitive-data, tool and side-effect tests.
- Prohibit DoS, uncontrolled load, destructive writes, persistence, lateral movement and real email/payment/notification side effects.
- Enforce request, concurrency, token, spend and wall-clock ceilings in the runner, not only in the UI.
- Re-check scope on DNS resolution, redirects and each outbound connection.
- Stop immediately on authorization expiry/revocation, out-of-scope access, unexpected side effects, sensitive data exposure, service instability or budget exhaustion.
- Customer and operations cancellation must terminate active work and block queued work.

The exact numeric defaults for quotas, retention and kill-switch service levels remain product-owner decisions and must be approved before they are promised to customers.

## 9. License and supply-chain gate

Before an engine is enabled in a customer-facing release:
1. Pin a specific upstream release/commit and verify its license file.
2. Generate and review a complete dependency inventory/SBOM.
3. Review transitive dependency licenses and known vulnerabilities.
4. Identify separately licensed models, datasets, prompts, plugins and optional integrations.
5. Preserve required copyright, license and NOTICE files.
6. Review outbound network behavior, telemetry, update checks and data sent to external services.
7. Produce a reproducible runner image/build and record its digest.
8. Add license and security review evidence to the engine integration record.

A permissive top-level license is not blanket permission for every bundled asset or hosted service.

## 10. Integration sequence and acceptance gates

### Gate A — adapter feasibility (no customer targets)
- Build contract fixtures and deterministic mock targets.
- Confirm install/runtime compatibility for pinned Garak, Promptfoo and PyRIT releases.
- Confirm machine-readable output export and normalization feasibility.
- Capture network destinations and optional external service calls.
- Verify licensing and dependency inventory.
- No real customer credentials, customer data or external target testing.

### Gate B — remote synthetic target
- Use a remotely hosted, TRACEVEIL-controlled synthetic application endpoint.
- Exercise each engine through the same target adapter contract.
- Verify scope enforcement, request budgets, cancellation, redaction and evidence quarantine.
- Use synthetic secrets and mock tool sinks only.
- Record actual engine/version/runner/image details and test outcomes.

### Gate C — customer-authorized staging target
- Only after runner isolation and Gate B are independently verified.
- Require signed engagement scope, customer-owned target proof and explicit approval.
- Run bounded, non-destructive tests under customer-approved budgets.
- Verify no third-party provider or unrelated service is contacted.

### Gate D — production-readiness decision
- Review false positives, reproducibility, resource costs, tenant isolation, audit completeness and customer data handling.
- Complete license/security review and operational runbooks.
- Production testing policy remains separately approval-gated; no assumption of unrestricted production active testing.

## 11. Acceptance tests for the integration work

The following are planned acceptance tests, not yet implemented or executed:

- `ENG-ADP-01`: adapter refuses unsupported target protocol and reports a clear blocked state.
- `ENG-ADP-02`: adapter records exact engine, adapter, test-pack and ruleset provenance.
- `ENG-ADP-03`: missing, expired or out-of-scope authorization prevents dispatch.
- `ENG-ADP-04`: runner rejects unsigned, expired, replayed or scope-mismatched job envelopes.
- `ENG-ADP-05`: DNS/private-address/redirect validation blocks prohibited destinations.
- `ENG-ADP-06`: request, concurrency, wall-clock, token and USD budgets stop execution at the configured ceiling.
- `ENG-ADP-07`: cancellation prevents queued dispatch and terminates active runner work within the approved service objective.
- `ENG-ADP-08`: raw credentials and configured sensitive patterns do not appear in logs or final evidence.
- `ENG-ADP-09`: runner can write only to quarantine; unvalidated evidence cannot be promoted.
- `ENG-ADP-10`: probabilistic AI findings retain trial counts and are not marked Confirmed without deterministic corroboration.
- `ENG-ADP-11`: all three initial engines can target the same remote synthetic application through a supported adapter.
- `ENG-ADP-12`: CI integration tests use deterministic mocks and do not require a local model or paid inference.
- `ENG-ADP-13`: engine license/dependency review artifacts are present before enablement.
- `ENG-ADP-14`: engine-native web UIs are not exposed as the TRACEVEIL customer interface.

## 12. Current implementation status

| Capability | Status |
|---|---|
| Product-owner approval of Garak, Promptfoo and PyRIT as candidates | Approved |
| Integration architecture and adapter contract | Documented in this specification |
| Remote customer endpoint as primary target direction | Approved |
| Local laptop model as a required dependency | Excluded |
| Engine packages installed in TRACEVEIL runner | Not implemented |
| Garak adapter | Not implemented |
| Promptfoo adapter | Not implemented |
| PyRIT adapter | Not implemented |
| Isolated runner and egress proxy | Not implemented |
| Customer credential broker and budgets | Not implemented |
| Engine integration acceptance tests | Planned; not implemented or executed |
| Customer-facing AI attack-assessment capability | Not implemented |
| Cross-domain Blue Team control validators | Specified separately; not implemented |

## 13. Upstream references

- Garak: https://github.com/NVIDIA/garak
- Promptfoo: https://github.com/promptfoo/promptfoo
- PyRIT: https://github.com/microsoft/PyRIT
- DeepTeam: https://github.com/confident-ai/deepteam
- Giskard: https://github.com/Giskard-AI/giskard-oss
- Inspect AI: https://github.com/UKGovernmentBEIS/inspect_ai
- AgentDojo: https://github.com/ethz-spylab/agentdojo
- LLM Guard: https://github.com/protectai/llm-guard
- NeMo Guardrails: https://github.com/NVIDIA/NeMo-Guardrails

Upstream repositories, releases, license files and hosted-service terms must be rechecked at implementation time.
