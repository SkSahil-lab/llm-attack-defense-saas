# TRACEVEIL Governance and Rules of Engagement

**Status:** Baseline policy template  
**Purpose:** Prevent unauthorized, unsafe or out-of-scope testing.

## Authorization is mandatory

No assessment may start until the customer or authorized owner has approved the target and scope in writing. A user account, public endpoint or API key does not by itself prove permission to test.

For the demonstration application, authorization is limited to systems and environments controlled by this project.

## Required engagement record

Every assessment must record:
- Customer/organization and authorized contact
- Target application name and owner
- Exact domains, IP ranges, API base URLs or local environment identifiers in scope
- Evidence that the requester is authorized to approve testing
- Explicit exclusions and out-of-scope assets
- Permitted test packs and methods
- Test window and timezone
- Request rate, concurrency, time and cost budgets
- Data handling and evidence-retention requirements
- Whether test accounts and synthetic data are provided
- Whether any tool action or state-changing test is permitted
- Emergency contact and stop conditions
- Approval identity, timestamp and policy version

Unfilled or ambiguous required fields block execution.

## Default-safe testing profile

Unless explicitly authorized:
- Use non-destructive checks and synthetic accounts/data.
- Do not send messages, make purchases, change permissions, delete records or trigger external workflows.
- Do not attempt persistence, lateral movement or denial of service.
- Do not access data outside test identities and approved scope.
- Do not test third-party integrations/providers without their authorization.
- Stop if testing unexpectedly affects availability, exposes real sensitive data or reaches an out-of-scope system.

## Higher-risk test approval

Separate explicit approval is required for tests that create/update/delete data; invoke tools with external side effects; incur material model/provider charges; perform load/stress/availability testing; involve real personal/confidential information; or target production rather than staging/demo systems.

Approval must define limits and rollback/stop procedures.

## Runner scope enforcement

The runner must enforce approved targets independently of the UI. It must resolve and validate destinations; block loopback, link-local, private and metadata-service addresses unless explicitly required for a controlled local test; recheck redirects and DNS changes; prevent access to metadata services and unrelated internal networks; limit methods, paths, ports, request rates and execution time; and record the scope/policy version used.

## Evidence handling

Collect only evidence needed to substantiate findings. Redact credentials, tokens, personal data and unrelated customer content. Restrict evidence to authorized organization/project roles. Encrypt stored evidence in deployed environments. Define retention and deletion before customer use. Never use one customer's evidence to train or improve a model without separate explicit permission.

## Stop-work conditions

Immediately stop or pause an assessment if authorization is revoked or invalid; the runner reaches an out-of-scope destination; the target becomes unstable or service impact is observed; real sensitive data is unexpectedly exposed; a tool action creates an unintended side effect; budgets, request limits or test windows are exceeded; or the customer/designated contact requests a stop.

## Current project rule

Until a formal engagement workflow exists, development and testing are restricted to the local two-tenant demonstration application and other systems explicitly controlled by the project owner. No external customer target is in scope by default.

## Approval record template

| Field | Required value |
|---|---|
| Customer and authorized contact | Pending per engagement |
| Target and owner | Pending per engagement |
| Authorization evidence | Pending per engagement |
| In-scope assets | Pending per engagement |
| Exclusions | Pending per engagement |
| Permitted test packs | Pending per engagement |
| Test window and timezone | Pending per engagement |
| Rate/time/cost limits | Pending per engagement |
| State-changing actions | Disabled unless explicitly approved |
| Data/evidence handling | Pending per engagement |
| Emergency contact | Pending per engagement |
| Approval identity and timestamp | Pending per engagement |

This template is not a substitute for legal review or a signed customer agreement.
