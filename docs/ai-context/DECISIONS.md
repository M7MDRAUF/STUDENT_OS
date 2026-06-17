# Decisions — StudentOS AI

## ADR-001: SQLite Over PostgreSQL

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: Project is a portfolio demo requiring zero-infrastructure local setup.
- **Decision**: Use SQLite (`file:./dev.db`) as the primary database.
- **Consequences**: Cannot use `String[]` Prisma types or `@db.Decimal(10,2)` — arrays encoded as JSON strings via `parseTags`/`stringifyTags`, Decimal used without precision specifier. Not suitable for production multi-user deployment without migrating to Postgres.

---

## ADR-002: Auth.js Credentials Only (No OAuth)

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: Portfolio demo must work offline without OAuth callback URLs or provider configuration.
- **Decision**: Use Auth.js v5 Credentials provider with bcryptjs. No Google/GitHub OAuth.
- **Consequences**: Cannot use social login. Users must register with email + password. bcryptjs not edge-compatible (Edge Runtime warning in build — non-fatal).

---

## ADR-003: Unified AI Provider Abstraction

- **Status**: Implemented
- **Date**: 2026-05-29
- **Context**: Need to support OpenAI (cloud) and Ollama (local) without coupling feature code to specific providers.
- **Decision**: `AiProviderClient` interface with `generateText` + `testConnection`. `createAiClientForUser(userId)` returns the correct provider based on `UserSettings.aiProvider`.
- **Consequences**: All AI features work with any provider. Switching providers requires only updating user settings, not code changes.

---

## ADR-004: Server-Side AI Only

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: API keys (OpenAI) must never be exposed to the browser.
- **Decision**: All AI provider calls live in `"use server"` server actions. Client components never import AI providers.
- **Consequences**: AI features have server-round-trip latency. Required for security.

---

## ADR-005: Ownership Via updateMany/deleteMany With {id, userId}

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: Prisma `update({ where: { id } })` doesn't enforce user ownership — any authenticated user could modify another user's data.
- **Decision**: Use `updateMany/deleteMany({ where: { id, userId } })`. Throw `"NOT_FOUND"` if `result.count === 0`.
- **Consequences**: Single DB call enforces both existence and ownership. All mutation server actions must follow this pattern.

---

## ADR-006: JSON String Encoding For Array Fields

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: SQLite does not support native array column types; Prisma requires `@db.Text` workaround.
- **Decision**: Encode arrays (e.g., tags, quiz question options) as JSON strings. Parse on read with `parseTags()` / `JSON.parse()`, serialize on write with `stringifyTags()` / `JSON.stringify()`.
- **Consequences**: Extra parse/stringify overhead. All array fields must be handled consistently.

---

## ADR-007: Sonner Over Radix Toast

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: Radix Toast requires manual positioning and queue management. Sonner is simpler for mutation feedback.
- **Decision**: Use `sonner` for all toast notifications.
- **Consequences**: One extra dependency. Simpler API (`toast.success`, `toast.error`).

---

## ADR-008: Vitest For Testing

- **Status**: Accepted
- **Date**: 2026-05-31
- **Context**: Jest has heavier configuration with Next.js App Router. Vitest integrates cleanly with the build setup.
- **Decision**: Use Vitest in node environment. Tests in `tests/lib/`.
- **Consequences**: Cannot run tests in jsdom environment without config change. Suitable for pure unit tests of lib functions.

---

## ADR-009: Zod As Validation Boundary

- **Status**: Accepted
- **Date**: 2026-05-29
- **Context**: Need consistent validation across server actions and AI JSON parsing.
- **Decision**: All external inputs go through Zod schemas in `lib/validations/index.ts` before reaching Prisma. AI outputs validated against Zod schemas in `lib/ai/schemas.ts`.
- **Consequences**: Validation errors surface as Zod errors — need `try/catch` in actions.

---

## ADR-010: Layered AI Context Memory System

- **Status**: Accepted
- **Date**: 2026-05-31
- **Context**: Full-repository reads at session start are expensive. Project is complex with 30+ source files.
- **Decision**: Maintain `docs/ai-context/` with 7 state files. `CLAUDE.md` and `AGENTS.md` as always-loaded entry points. Scoped rules in `.claude/rules/`, reusable commands in `.claude/commands/`.
- **Consequences**: Requires discipline to keep context files updated at session end. Enables new agent sessions to orient quickly without full repo reads.

---

## ADR-011: Client-Safe Settings DTO (Never Serialize Secrets)

- **Status**: Accepted
- **Date**: 2026-06-17
- **Context**: `getSettingsAction`/`updateSettingsAction` returned the full `UserSettings` row, including `openaiApiKey`, which was passed to the client `SettingsClient` and bound into a password field (ALIGN-MED-1 in `FULLSTACK_ALIGNMENT_REPORT.md`). Even though it is the user's own key, the secret should never cross the server→client boundary.
- **Decision**: Introduce a pure mapper `lib/settings-dto.ts` (`toSettingsDto`) that projects `UserSettings` → a client-safe `SettingsDto`. The DTO omits `openaiApiKey` and exposes only `hasCustomOpenAiKey: boolean`. Both settings actions return the DTO. The key field in the UI is write-only (never pre-filled) with an explicit "Clear" action; saving sends a new value or `null`.
- **Consequences**: The OpenAI key is never serialized to the client (verified live + unit test `tests/lib/settings-dto.test.ts`). The mapper is a pure function, so it is unit-testable without a DB/session. Any future client-exposed settings field must be added to `SettingsDto` deliberately.
