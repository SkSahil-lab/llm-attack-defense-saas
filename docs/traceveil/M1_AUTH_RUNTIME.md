# Better Auth Runtime Foundation

**Package:** `better-auth@1.7.32` (exactly pinned)  
**Worker route:** `/api/auth/*`  
**Database binding name:** `DB` (D1)  
**Status:** Runtime handler scaffolded; schema and real authentication are not yet enabled.

## Implemented

- Better Auth server configuration with the native D1 adapter.
- Organization plugin registration with self-service organization creation explicitly disabled; Alpha/Beta workspaces will be provisioned through controlled local seed/setup operations.
- Email/password sign-in configuration with public sign-up disabled.
- 12-character minimum password length and 128-character maximum.
- Static `BETTER_AUTH_URL` base URL and trusted origin; do not derive auth origin from an untrusted Host header.
- Cloudflare's `CF-Connecting-IP` header configured for client IP extraction/rate limiting.
- Better Auth telemetry explicitly disabled.
- React auth client scaffold with the Organization client plugin.
- Worker returns a no-store HTTP 503 response until D1, secret and base URL are all present.

## Deliberately not implemented

- No D1 binding or database resource has been created.
- No auth schema SQL has been generated or applied.
- No public sign-up, user seeding, invitations or organization creation flow.
- No auth UI calls are wired into the sign-in preview.
- No protected application API or tenant authorization helper exists yet.
- No migration endpoint or startup migration exists.
- No Cloudflare account access, deployment or billing action has occurred.

## Schema generation research

The exact Better Auth CLI source at tag `v1.7.32` confirms that `generate` accepts an explicit schema-generator adapter and SQLite dialect. With `--adapter drizzle --dialect sqlite`, the CLI creates a mock Drizzle adapter and does not need to connect to D1. The official CLI documentation also states that Drizzle schema generation can run without a database connection and still includes plugin schema definitions.

The safer proposed workflow is therefore:

1. Add a schema-only config that exports Better Auth options with the same Organization plugin settings as the runtime config. Keep it separate from the Worker-bound runtime factory so the CLI never needs Cloudflare bindings or secrets.
2. Run the pinned CLI version with `generate --adapter drizzle --dialect sqlite` against that config.
3. Review the generated core and Organization tables against the pinned package schema, including indexes, references, nullability and date representation.
4. Use a pinned Drizzle Kit development-only toolchain to produce a reviewed SQLite SQL migration from that generated schema. Drizzle is a schema-generation tool only; the application runtime continues using Better Auth's native D1 adapter.
5. Apply the migration only to a local D1 database and verify it through Worker-bound tests. Do not use a remote D1 database or a migration endpoint.

This avoids asking the Kysely generator to introspect D1. The Kysely CLI path generates SQL directly but introspects the configured database; that is not the selected path for this project.

**Not yet executed:** The schema-only config, CLI invocation, Drizz­le Kit output, migration SQL and local D1 tests still need to be implemented and verified. No SQL has been guessed or committed.

## Migration safety note

Better Auth documents `getMigrations` for serverless environments, but D1 migration introspection had a reported SQLite pragma authorization failure in issue #10551. The issue was marked resolved through PR #10875 in August 2026. Regardless, TRACEVEIL will generate schema from the exact pinned auth configuration, inspect it, commit a versioned migration, and validate it through a Worker-bound local D1 test. It will not expose a migration endpoint or run migrations at startup.

## Next implementation gate

1. Add and load a schema-only config using the same auth/plugin options.
2. Generate the Drizzle SQLite schema with the pinned Better Auth CLI.
3. Generate and review SQL using a pinned development-only migration toolchain.
4. Add local D1 binding/migrations only after a reproducible local workflow is documented.
5. Test auth lifecycle and session invalidation against local D1 before wiring the UI.
