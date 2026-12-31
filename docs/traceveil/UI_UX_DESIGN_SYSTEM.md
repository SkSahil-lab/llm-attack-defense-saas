# TRACEVEIL and M1 Target — UI/UX Design System

**Status:** Design direction for M1 and the later TRACEVEIL customer portal.
**Purpose:** Establish a recognizable, premium product experience before implementation. This document defines interaction and visual standards; it does not claim that screens have been built.

## 1. Product design principles

1. **Confident, not flashy:** a calm, precise security-product identity. Avoid neon cyber clichés, excessive gradients, decorative terminal noise and generic AI-dashboard patterns.
2. **Spacious and legible:** generous page margins, consistent vertical rhythm, readable line lengths and clear grouping.
3. **Progressive disclosure:** show the next useful action first; move advanced configuration into clearly named detail views.
4. **Evidence before decoration:** status, risk and findings must be understandable and traceable to real data.
5. **One design language:** the M1 target application and TRACEVEIL portal may have distinct brand expressions, but share accessible components, spacing rules and interaction behavior.
6. **Responsive by design:** core workflows must work on laptop and mobile, not merely shrink desktop tables.
7. **Honest states:** never display fabricated scan results, fake activity, invented security scores or placeholder success states as real product data.

## 2. Visual direction

- Use a deep ink/navy foundation with warm neutral surfaces and a restrained electric-blue or cyan accent for interactive focus. Reserve red, amber and green for meaningful security states only.
- Use a clear sans-serif typography system with strong distinction between page title, section heading, body, metadata and code/evidence.
- Prefer subtle borders, controlled shadows and consistent corner radii over heavy cards everywhere.
- Use charts only when they answer a concrete operational question; avoid decorative gauges and vanity scores.
- Use icons consistently and pair unfamiliar security actions with text labels.
- Avoid cramped multi-column dashboards and dense tables as the default landing view.

## 3. Layout and navigation

### M1 two-tenant AI SaaS target
Primary workspace navigation:
- Overview
- AI Assistant
- Documents
- Team & Roles
- Activity
- Settings

Organization switcher and user menu remain consistently accessible. On mobile, use a compact navigation pattern that preserves access to the same capabilities.

### TRACEVEIL portal (SaaS productization after Phase 3 core validation)
Primary navigation:
- Overview
- Projects
- Targets
- Assessments
- Control Validation
- Attack Paths
- Findings
- Remediation & Retests
- Reports
- Team & Access
- Usage & Settings

A project context header should make the active organization/project/target obvious. Assessment status and approval state must never be hidden in an ambiguous badge alone.

## 4. Core screens and required behavior

### M1 target application
1. **Public entry and sign-in:** clear product value, concise explanation, accessible forms, validation and recovery paths.
2. **Onboarding:** create or join an organization, invite members, select role, and explain what data is private.
3. **Overview:** meaningful workspace summary, recent activity and a single clear next action. Empty state guides first setup.
4. **Documents:** upload progress, file type/size validation, processing state, access scope, document detail and deletion confirmation.
5. **AI Assistant:** clear source/context visibility, loading and error states, safe handling of untrusted document content, and a visible explanation of which documents the user can access.
6. **Tool action confirmation:** show the requested action, affected resource and permission context before side effects; require confirmation for consequential actions.
7. **Team & Roles:** member status, role changes, invitation lifecycle and clear explanation of Owner/Admin/Member permissions.
8. **Activity:** searchable/filterable audit history with actor, action, resource and timestamp; users cannot edit audit events.
9. **Settings:** organization profile, security/session settings and data controls.

### TRACEVEIL portal
1. **Overview:** active projects, assessment status, unresolved findings and usage budget; no fabricated security score.
2. **Projects and targets:** clear ownership, environment, target type, scope and authorization status.
3. **Assessment setup:** guided scope selection, allowed tests, exclusions, rate limits, time window and explicit approval.
4. **Assessment detail:** lifecycle timeline with distinct attack, defense and detection results; current phase, resource usage, cancellation and evidence links.
5. **Control validation:** named controls, expected policy, evidence source, effective/ineffective/not-verified state and linked attack tests.
6. **Attack paths:** source findings, prerequisites, confidence, evidence provenance and confirmed-versus-hypothesized status.
7. **Findings and remediation:** severity, confidence, affected asset, reproducible evidence, impact, limitations, remediation owner and retest status.
8. **Reports:** separate attack, defense-control and detection coverage; test versions, limitations and export controls.
9. **Team & access:** least-privilege roles and organization membership.
10. **Usage & settings:** quotas, thresholds, audit log, retention and deletion controls.

## 5. Interaction and state requirements

Every important screen must define:
- Initial loading and skeleton behavior.
- First-use and no-data empty state with a useful next step.
- Inline validation and actionable error messages.
- Permission-denied and out-of-scope states.
- Success confirmation that reflects a real server response.
- Pending, retryable and terminal job states where relevant.
- Destructive-action confirmation and recovery guidance.
- Keyboard focus, hover, pressed and disabled states.
- Accessible labels, contrast, semantic headings and keyboard navigation.

Do not rely on color alone to communicate severity, status or permissions.

## 6. Component standards

Build reusable components for:
- App shell, navigation, breadcrumbs and context switcher.
- Buttons with primary, secondary, tertiary and destructive variants.
- Form fields, helper text, validation and confirmation dialogs.
- Status labels with text and icon, not color alone.
- Data tables with responsive alternatives and clear empty states.
- Finding severity and confidence presentation.
- Evidence viewer with redaction and copy/download controls governed by authorization.
- Activity timeline, filters and pagination.
- Toast/inline notifications and accessible dialogs.

## 7. Data integrity and security UX

- UI visibility is never authorization; API authorization remains authoritative.
- Never expose another tenant's names, documents, IDs or counts in empty/error states.
- Do not place secrets, tokens or sensitive evidence in URLs, analytics events or browser logs.
- Do not render untrusted model output as executable HTML.
- Sanitize filenames and safely preview uploaded content.
- Confirm consequential tool actions and record their outcome.
- Show the scope and approval state before any assessment starts.
- Make cancellation, pause and stop conditions understandable.

## 8. Quality review before M1 acceptance

Review at minimum:
- Desktop wide, laptop, tablet and narrow mobile widths.
- Keyboard-only navigation and visible focus.
- Form validation, loading, empty, error, denied and success states.
- Alpha/Beta tenant switching and forbidden cross-tenant access.
- Employee/admin differences.
- Long filenames, large result sets, no documents and failed model calls.
- Zoom and text wrapping.
- Performance on a modest laptop and slower network.

M1 is not accepted because screenshots look polished. It must pass functional, accessibility, responsive and security acceptance tests.
