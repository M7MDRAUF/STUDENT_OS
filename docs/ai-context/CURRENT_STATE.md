# Current State — StudentOS AI

## Last Updated

2026-06-17

## Current Milestone

**M10** — Full-stack alignment remediation. Fixed the client-side OpenAI key
exposure, added contract-layer regression tests, and resolved low-priority
contract/UX findings from `FULLSTACK_ALIGNMENT_REPORT.md`. All static gates green.

---

## Implementation Status

| Category                                          | Status                        |
| ------------------------------------------------- | ----------------------------- |
| Auth (sign-in, sign-up, middleware)               | ✅ Implemented                |
| Dashboard (overview cards, habit toggles)         | ✅ Implemented                |
| Tasks (CRUD, filters, optimistic toggle)          | ✅ Implemented                |
| Planner (AI daily schedule generation)            | ✅ Implemented                |
| Notes (CRUD, Markdown editor, AI toolbar)         | ✅ Implemented                |
| Flashcards (deck list, SM-2 review mode)          | ✅ Implemented                |
| Quizzes (AI-generated, graded attempts)           | ✅ Implemented                |
| Habits (14-day grid, streak, toggles)             | ✅ Implemented                |
| Finance (transactions, budgets, charts)           | ✅ Implemented                |
| Reports (AI weekly report)                        | ✅ Implemented                |
| Analytics (productivity charts)                   | ✅ Implemented                |
| Settings (AI provider, preferences)               | ✅ Implemented                |
| AI Provider Layer (OpenAI/Ollama/Disabled)        | ✅ Implemented                |
| Unified JSON extraction + repair retry            | ✅ Implemented                |
| Unit tests (63 passing)                           | ✅ Implemented                |
| README + docs (SETUP, ARCHITECTURE, AI_PROVIDERS) | ✅ Implemented                |
| AI context memory system                          | ✅ Implemented (this session) |

---

## Completed

- Full Next.js 14 App Router setup with route groups `(auth)` and `(dashboard)`
- Prisma+SQLite schema with 15+ models, seed script, demo data
- Auth.js v5 Credentials provider with bcryptjs, JWT strategy, route middleware
- All 12 module server actions with Zod validation and ownership enforcement
- All 12 module UI pages with client components, filters, dialogs, optimistic updates
- 5 AI features: planner, note summarizer, flashcard generator, quiz generator, weekly report
- Unified AI provider factory with OpenAI, Ollama, and Disabled providers
- JSON extraction with repair retry and Zod validation
- Analytics: productivity score, dashboard data aggregation
- 40 Vitest unit tests across json, schemas, utils
- lint clean, typecheck clean, build passing (17 routes)
- README, SETUP.md, ARCHITECTURE.md, AI_PROVIDERS.md documentation
- AI context memory system (CLAUDE.md, AGENTS.md, docs/ai-context/, .claude/rules/, .claude/commands/)

---

## In Progress

None.

## Not Started

- Playwright E2E tests
- CI/CD pipeline (GitHub Actions)
- Production deployment (Vercel / Docker)
- Accessibility audit
- Manual browser QA of all golden paths
- PWA support

---

## Known Issues

1. **bcryptjs Edge Runtime warning** — `npm run build` shows non-fatal warning about `bcryptjs` using Node.js APIs in Edge runtime. bcrypt runs in the Node `authorize()` callback, not middleware — non-fatal at runtime.

2. **npm audit vulnerabilities** — 13 advisories, all in the `next@14.2.21` chain (incl. transitive `postcss`). The only fix is `npm audit fix --force` → `next@16.2.9`, a two-major breaking upgrade — deferred (framework migration out of scope).

3. **next-auth v5 beta stability** — Using `5.0.0-beta.31` (upgraded from `beta.25`). Stable v5 may have breaking changes.

---

## Known Risks

- `next-auth` v5 beta could have breaking changes when stable version releases
- SQLite not suitable for production multi-user deployment (no row-level locking)
- AI features depend on external services (Ollama must be running, or OPENAI_API_KEY must be set)

---

## Important Files

| File                         | Description                                          |
| ---------------------------- | ---------------------------------------------------- |
| `prisma/schema.prisma`       | Database schema — all models                         |
| `lib/auth.ts`                | NextAuth config + `requireUserId()`                  |
| `lib/ai/factory.ts`          | AI provider factory                                  |
| `lib/ai/json.ts`             | `generateValidatedJson` + JSON extraction            |
| `lib/validations/index.ts`   | All Zod schemas                                      |
| `lib/settings-dto.ts`        | Client-safe settings projection (omits `openaiApiKey`) |
| `lib/utils.ts`               | `parseTags`, `stringifyTags`, `formatCurrency`, etc. |
| `middleware.ts`              | Route protection                                     |
| `app/(dashboard)/layout.tsx` | Auth-gated shell                                     |
| `.env.example`               | All required environment variables                   |
| `prisma/seed.ts`             | Demo user + sample data                              |

---

## Recent Changes

### 2026-06-17 — Alignment remediation (FULLSTACK_ALIGNMENT_REPORT.md)

- **ALIGN-MED-1 (Security, FIXED):** `getSettingsAction`/`updateSettingsAction` no
  longer serialize `openaiApiKey`. New pure mapper `lib/settings-dto.ts` projects
  `UserSettings` → client-safe `SettingsDto` (`hasCustomOpenAiKey: boolean`). The
  Settings key field is now write-only with a "Clear" action. Verified live: the
  secret is absent from server-rendered HTML after reload.
- **ALIGN-MED-2 (Test Gap, PARTIAL):** added `tests/lib/settings-dto.test.ts` (5)
  and `tests/lib/validations.test.ts` (12). Ownership/IDOR integration + Playwright
  E2E remain deferred per `.claude/rules/testing.md` (DB+session/browser harness).
- **ALIGN-LOW-2 (FIXED):** weekly report action now returns the canonical
  server-built markdown (all 6 sections); client renders it directly (no rebuild drift).
- **ALIGN-LOW-3 (FIXED):** note `course` is now editable in the note editor.
- **ALIGN-LOW-4 (FIXED):** corrected the stale productivity-score weights comment.
- **ALIGN-LOW-5 (DOCUMENTED):** `createFlashcardAction` retained as a ready, ownership-safe endpoint for a planned manual-create UI.
- **ALIGN-LOW-6/7 (FIXED):** `completedAt` now stays consistent with task `status`
  on create and update (DONE-on-create tasks are counted by windowed analytics).
- Test suite 46 → 63 passing; lint/typecheck/build green.

### Earlier (2026-06-02)

- Successfully resolved all 13 findings from `BUGS.md` (5 High blockers, 6 Medium, 2 Low).
- Added `openaiApiKey` to `UserSettings` database model, validation schema, server actions, settings UI form, and AI provider client initialization.
- Added database indexes on foreign keys of all core models (`Task`, `Quiz`, `QuizQuestion`, `QuizAttempt`, `Habit`, and `Flashcard`).
- Fixed productivity score and on-time calculations to treated past due/unfinished tasks as late/failed, and added a category budget spending ratio `financeHealthScore`. Re-aligned weights to match PRD spec.
- Hardened the `extractJson` parser to iterate through candidate opening brackets/braces, ignoring invalid matches inside preceding prose text.
- Added budget alerts (badges, amber styling for >=80%, red styling and text warnings for >=100%) to Category Budget progress cards in the Finance client page.
- Added habit local state sync via `useEffect` in the Habit checkbox toggle component.
- Wrote new unit tests inside `tests/lib/analytics.test.ts` to cover analytics calculations, verifying them with `npm run test` (all 46 unit tests passing).
- Upgraded `next-auth` to `5.0.0-beta.31` resolving a moderate vulnerability. All gates pass cleanly (lint clean, typecheck clean, tests passing, build compiles 18 routes successfully).

---

## Notes For Next Agent

1. All 13 bugs in `BUGS.md` are resolved. The database model, backend logic, and frontend components have been updated and are fully synchronized.
2. All lint, typecheck, unit tests, and production build checks are fully green and compile successfully. Keep the code clean and verified on any subsequent changes.
