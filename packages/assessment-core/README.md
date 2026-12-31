# TRACEVEIL Assessment Core Contracts

This package is the first engine-neutral implementation slice of the Phase 3 rebuild.

## Current scope

- Defines five assessment domains and the test classes attack, defense_control, paired_validation, regression and observation.
- Validates versioned test manifests and their safety budgets.
- Validates explicit attack-to-control pairing relationships, including unpaired gaps.
- Validates normalized result records with separate attack, control, detection and execution outcomes.
- Requires attributable control evidence before a result can claim verified_effective.
- Requires detection evidence before a result can claim detected.
- Includes an initial five-domain catalogue with explicit attack-to-defense relationships.
- Executes twelve deterministic synthetic test IDs across web, API, AI/agent, cloud-policy and supply-chain-policy fixtures, with six explicit attack/defense pairings.
- Signs and verifies tenant-bound Ed25519 job envelopes, scope hashes, target/test allowlists, TTL, budgets and replay nonces.
- Executes signed synthetic jobs sequentially within signed path/method/request/time limits and returns normalized results plus evidence digests.
- Restricts the synthetic adapter to http://127.0.0.1 ports 8787-8799 and returns normalized results plus evidence objects.
- Includes dependency-free Node.js contract, catalogue and synthetic-adapter tests.

## Run tests

From the repository root:

```powershell
npm run test:core
```

The root test command runs the existing Worker tests, this package's tests and the synthetic lab-target tests.

## Explicit limitations

The synthetic adapter and job executor are deterministic local test harnesses, not the production customer runner. The job-envelope module validates signed instructions; the synthetic job executor applies limited in-process budgets, but neither provides process/container isolation or durable replay protection. The in-memory nonce store is for tests only. It does not execute Promptfoo, Garak or PyRIT; call a real model; connect to customer targets; enforce container/network isolation; authorize real engagements; persist evidence; orchestrate jobs; or prove production control effectiveness. It runs only the named synthetic routes against the loopback fixture. Those production capabilities require separate implementation and security testing.

No scanner engine or third-party runtime dependency is included.
