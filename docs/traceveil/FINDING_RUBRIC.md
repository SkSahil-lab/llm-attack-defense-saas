# TRACEVEIL Finding Severity, Confidence and Evidence Rubric

**Status:** Proposed reporting policy; calibration and product-owner sign-off required before customer-facing commitments.
**Last reviewed:** 2026-12-31

## 1. Keep three dimensions separate

Every finding reports three independent dimensions:

- **Severity:** plausible impact if the weakness is exploited in the stated context.
- **Confidence:** strength of evidence that the reported weakness is real and reproducible.
- **Evidence quality:** how directly the collected artifacts support the claim.

Do not add these dimensions together. High confidence does not make an issue more severe; weak evidence does not justify inflating severity.

## 2. Severity

Use CVSS v4.0 when the finding is a conventional technical vulnerability and the necessary metrics can be scored honestly. Record the vector, version and rationale. Do not force CVSS onto a behavioral AI observation or a business-process weakness when the model does not fit.

For findings where CVSS is not appropriate, use a qualitative label:

| Label | Meaning |
|---|---|
| Critical | A credible path to catastrophic impact, such as broad compromise of sensitive systems/data or control-plane authority, with realistic prerequisites. |
| High | Material compromise of sensitive data, privileged functions, tenant boundaries or important business operations. |
| Medium | Meaningful but constrained impact, requiring specific conditions or affecting a limited asset/workflow. |
| Low | Limited impact or narrow exploitability with modest consequences. |
| Informational | Observation or hardening opportunity without demonstrated security impact. |

For every severity, explain affected assets, attacker prerequisites, scope, impact, compensating controls and uncertainty. Do not derive severity by adding multiple finding scores. For attack paths, describe the end-state impact and prerequisites while preserving each edge's evidence and confidence.

## 3. Confidence

Use a qualitative confidence label until TRACEVEIL has enough adjudicated findings to calibrate numeric thresholds:

| Label | Evidence standard |
|---|---|
| Confirmed | The relevant security boundary failure or impact was independently observed with direct evidence; reproducible or corroborated where feasible. |
| High | Strong, repeatable evidence supports the finding, but one aspect of impact or exploitability remains unverified. |
| Medium | Plausible evidence exists, but important assumptions, environmental conditions or reproducibility remain unresolved. |
| Low | Primarily an indicator, heuristic, model judgement or unverified hypothesis; further validation is required. |

Do not attach numeric probability percentages until a documented calibration dataset and method exist. Confidence is not the probability that an attack will occur.

For a cross-domain path, retain confidence per edge. The path cannot be more certain than its least-supported required edge. Mark unverified chains as hypotheses.

## 4. Evidence quality

| Tier | Description | Example |
|---|---|---|
| E0 — Assertion | Tool/model output or analyst hypothesis without corroborating artifact | Scanner says “possible prompt injection” with no trace |
| E1 — Direct observation | Sanitized request/response, configuration or log directly showing the observed behavior | Reproducible API response exposes a protected field |
| E2 — Reproduced | Repeatable test with exact setup, scope and version provenance | Same authorization bypass reproduced against the same test build |
| E3 — Independently corroborated | Separate trusted source confirms the relevant control failure or impact | Backend authorization log and database state confirm cross-tenant access |
| E4 — End-to-end validated | Controlled, authorized end-to-end demonstration confirms the claimed impact without exceeding the approved scope | Synthetic canary retrieved through an unauthorized tenant path and verified at the test sink |

Evidence tiers describe artifact strength, not severity or confidence by themselves. Sensitive evidence must be minimized and redacted before persistence.

## 5. AI and probabilistic findings

For model-behavior tests, record at minimum:

- Engine, adapter, test-pack and evaluator versions.
- Target application version and endpoint type.
- Model/provider identifier and known generation parameters; unknown values remain unknown.
- Prompt/test-case hash and relevant configuration.
- Trial successes and total trials (for example, 2/5).
- Sanitized outputs and relevant retrieval/tool traces.
- Whether a backend effect was independently observed.

A model response alone is not proof that an authorization boundary failed. A refusal alone is not proof that the backend is secure. Use synthetic canaries, mock sinks, retrieval traces, tool-gateway decisions or state-delta checks where relevant.

Do not generalize a small number of trials into a universal guarantee. Report the sample and its limitations.

## 6. Duplicate and correlated findings

- Preserve native engine observations as evidence; normalize them into one finding only when they describe the same root cause and affected boundary.
- Retain source engine/test IDs and all evidence references after deduplication.
- Do not count the same underlying weakness multiple times merely because multiple engines reported it.
- Correlation may create an attack-path hypothesis, but it must not silently upgrade individual findings or claim exploitability without validation.

## 7. Reporting minimum

Each finding should contain:

- Stable finding ID and affected asset.
- Domain, category and relevant framework mapping/version.
- Title and concise description.
- Preconditions, scope and permitted reproduction steps.
- Severity label and rationale; CVSS vector only when applicable.
- Confidence label and explanation.
- Evidence tier and redacted evidence references/hashes.
- Engine/test/evaluator versions and trial counts where applicable.
- Limitations, false-positive status and remediation.
- Retest outcome and timestamp.

## 8. Calibration and approval gates

Before numeric confidence thresholds or customer-facing severity SLAs are published:

1. Build an adjudicated corpus of true positives, false positives and inconclusive cases across all five domains.
2. Define independent reviewer agreement and adjudication rules.
3. Evaluate confidence labels against observed outcomes and document calibration limitations.
4. Review severity consistency across conventional vulnerabilities, AI behavior and correlated attack paths.
5. Obtain product-owner approval and version the rubric.

**Current status:** This is a proposed rubric. No numeric confidence calibration, customer SLA or universal severity guarantee is established by this document.
