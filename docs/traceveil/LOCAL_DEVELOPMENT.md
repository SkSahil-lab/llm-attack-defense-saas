# Local Development — TRACEVEIL Target Application

## Toolchain

- Node.js 26 LTS (the repository's `.nvmrc` selects major version 26).
- npm 12.2.3, pinned in the root `package.json`.
- Windows PowerShell, macOS or Linux terminal.
- Git.

The project uses an npm workspace. Run all commands from the repository root.

## First run

1. Install Node.js 26 LTS from the official Node.js download page.
2. Confirm `node --version` reports `v26.x` and `npm --version` reports `12.2.3`. If npm is older, update it with `npm install --global npm@12.2.3`.
3. Clone the repository and switch to `phase3-rebuild`.
4. Run `npm install`.
5. Run `npm run dev` and open the local URL printed by Vite.

## Validation

- `npm run typecheck` — TypeScript validation.
- `npm run build` — production build.
- `npm run check` — typecheck followed by production build.
- `npm run format:check` — formatting check.

## Cloudflare

The app is configured for the Cloudflare Workers Vite integration, but the foundation does not require Cloudflare login or production secrets to work on the UI. Do not run a deploy command as part of local setup. Account inspection, resource creation and deployment are separate approval-gated steps.

## Secrets

- Copy `.env.example` only if local environment variables are later introduced.
- Never commit `.env`, `.dev.vars`, API keys, session secrets or Cloudflare credentials.
- Authenticate to Cloudflare directly in the local browser/terminal when explicitly requested; never paste credentials into chat.

## Current limits

This is the initial application shell and health endpoint only. Authentication, database schema, tenant isolation, document storage, AI retrieval and tool actions are not implemented yet. The visible page is a foundation screen, not a claim that those capabilities exist.
