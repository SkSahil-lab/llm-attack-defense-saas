# TRACEVEIL Assessment Core Contracts

This package is the first engine-neutral implementation slice of the Phase 3 rebuild.

## Current scope

- Defines five assessment domains and the test classes attack, defense_control, paired_validation, regression and observation.
- Validates versioned test manifests and their safety budgets.
- Validates explicit attack-to-control pairing relationships, including unpaired gaps.
- Validates normalized result records with separate attack, control, detection and execution outcomes.
- Requires attributable control evidence before a result can claim verified_effective.
- Requires detection evidence before a result can claim detected.
- Includes dependency-free Node.js contract tests.

## Run tests

From the repository root:

```powershell
npm run test:core
```

The root test command runs both the existing Worker tests and this package's contract tests.

## Explicit limitations

This package does not execute attack tests, call models, run scanners, connect to customer targets, enforce network egress, authorize engagements, store evidence, implement a runner, or prove any control is effective. It validates data contracts only. Those capabilities require separate implementation and security testing.

No scanner engine or third-party runtime dependency is included.
