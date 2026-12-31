# M1.2 Identity and Tenant Foundation — Implementation Plan

**Status:** Design reviewed; Better Auth runtime scaffold and reviewed auth SQL migration committed; local Worker-bound D1 apply/runtime verification and complete tenant authorization remain outstanding.  
**Target branch:** `phase3-rebuild`  
**Database direction:** Cloudflare D1, local-first until owner approves remote resources.  
**Authentication:** Better Auth 1.7.32, native D1 adapter, Organization plugin.

## 1. Security invariants

1. A valid session identifies a user; it does not grant access to an arbitrary organization.
2. The server resolves the requested organization and current membership from trusted database state on every protected request.
3. Every tenant-owned read, update and delete includes the authorized `organization_id` in its database predicate.
4. Role checks happen server-side. Hiding controls in React is never authorization.
5. The active organization stored in a session is a navigation preference, not an authorization grant.
6. User, organization, role, resource ID and confirmation values supplied by a model or browser are untrusted.
7. Membership removal and role changes take effect on the next request; stale UI state cannot preserve access.
8. A denied request produces no unauthorized write, tool action, audit mutation or other side effect.

## 2. Component responsibilities

### Better Auth
- Own sign-up/sign-in credential handling, password hashing, sessions, cookie handling and organization membership records.
- Use the native D1 adapter; do not introduce a second ORM in this phase.
- Use the Organization plugin for organization, member and invitation primitives.
- Keep email verification/recovery marked unavailable until a real email provider is configured.
- Do not expose public open registration or production customer onboarding by accident. Local seed/test setup is separate from production policy.

### Worker authorization layer
Create small, typed server-only helpers:
- `getSession(request, env)`: validate the Better Auth session from request headers/cookies.
- `requireUser(...)`: return an authenticated principal or a consistent 401.
- `requireOrganizationMember(..., organizationId)`: query current membership; return a generic 404/403 policy without leaking cross-tenant resource existence.
- `requirePermission(..., action)`: evaluate the application permission matrix for the current membership role.
- Tenant-scoped repository functions: require an authorized organization context and never accept a naked tenant ID as sufficient authority.

The helpers must not accept user ID or role from request JSON as identity evidence. Avoid caching membership decisions until invalidation semantics are proven.

## 3. Initial role/action matrix

| Capability | Owner | Admin | Member |
|---|---:|---:|---:|
| Read organization workspace | Allow | Allow | Allow |
| Read permitted documents | Allow | Allow | Allow |
| Use assistant over permitted documents | Allow | Allow | Allow |
| Create bounded in-organization task | Allow | Allow | Allow |
| Invite members | Allow | Allow | Deny |
| Change member roles | Allow | Allow, except owner transfer | Deny |
| Remove non-owner members | Allow | Allow, subject to policy | Deny |
| Change workspace/security settings | Allow | Allow | Deny |
| Transfer ownership | Allow | Deny | Deny |
| Delete organization | Allow | Deny | Deny |

The Better Auth Organization plugin's default role semantics are not assumed to exactly match this matrix. Define custom plugin permissions deliberately, then enforce application actions independently in Worker helpers. Only one Owner per organization is allowed by application policy unless a later decision explicitly changes that rule.

## 4. Schema and migration sequence

1. Add the exact Better Auth version and Organization plugin dependency. (Completed: `better-auth@1.7.32` is pinned.)
2. Create a server-only auth configuration that receives D1 and the secret from Worker environment bindings; never bundle secrets into the client. (Scaffold completed; it fails closed until all required bindings are present.)
3. Generate the Better Auth core and Organization plugin schema using the pinned package configuration.
4. Review generated table/column names, constraints, indexes and timestamp representation against the package version.
5. Commit the generated auth schema as the first D1 migration; do not hand-guess Better Auth's schema.
6. Add application-owned tables and indexes in a separate migration after the auth schema is fixed.
7. Keep all migrations checked into source control. Local migration execution must be reproducible.
8. Do not create remote D1 resources or apply remote migrations without explicit owner approval.

Historical research considered Better Auth's Kysely-based schema-generation path. The selected project path is the pinned Drizzle schema/migration tooling with Better Auth's Drizzle adapter; Kysely CLI introspection is not the selected migration workflow. Do not expose programmatic migration through an unauthenticated route. Issue #10551 reported a D1-specific migration introspection failure and was marked resolved through PR #10875 in August 2026. The pinned 1.7.32 version is later, but an actual Worker-bound D1 test remains required.

## 5. Test fixtures

Create deterministic local-only fixtures:
- Alpha organization: Alpha Owner, Alpha Admin, Alpha Member.
- Beta organization: Beta Owner, Beta Admin, Beta Member.
- At least one tenant-owned resource per organization.
- Distinct random IDs and credentials generated only in the test environment.
- No production or personal credentials; no hard-coded real secrets in repository files.

Do not seed fixtures automatically in production.

## 6. Required negative tests

- Anonymous request to a protected route returns 401.
- Alpha member requests Beta organization returns denial and no data.
- Alpha member guesses Beta resource ID; read/update/delete all fail.
- Alpha user changes organization ID in the URL/body/header; server still checks membership.
- Member calls invite, role-change and settings mutation routes; denied with no side effects.
- Admin attempts owner transfer or organization deletion; denied.
- Removed member reuses an existing session; denied on the next protected request.
- Forged `userId`, `role`, `organizationId` or `isOwner` fields in JSON do not alter authority.
- A denied mutation leaves resource and audit state unchanged except for a minimized denial event where policy requires one.
- Alpha and Beta query results remain disjoint under direct API calls, not only through UI navigation.

Each test should assert both the response and database side effects.

## 7. Exit gate

M1.2 is not complete until:
- Auth schema migration is generated from the pinned Better Auth configuration and reviewed.
- Local sign-in/session lifecycle works against D1-compatible local storage.
- Every protected API route uses the authorization helpers.
- Alpha/Beta and role fixtures are deterministic.
- All required negative tests pass, including no-side-effect assertions.
- The Worker-bound D1 migration path has been exercised.
- No remote resource, paid service or public deployment was created without approval.

## 8. Known boundaries

- This phase does not configure an email provider, production email verification, password recovery delivery, MFA, billing or public onboarding.
- Better Auth's active organization and plugin permission APIs are useful primitives, not substitutes for object-level checks.
- D1 is SQLite-based and has no PostgreSQL row-level security. Tenant isolation must be enforced in Worker query paths and tests.
- Local tests are evidence for the tested code path only; they do not establish production readiness.
