# Architecture Map — StudentOS AI

## High-Level Architecture

```
Browser / React (Client Components)
  │
  ├── Next.js Server Components (RSC)
  │     └── fetch data via server actions or direct Prisma calls
  │
  ├── Server Actions ("use server")
  │     ├── requireUserId() — auth boundary
  │     ├── Zod validation — input boundary
  │     ├── Prisma Client — data access (scoped by userId)
  │     └── revalidatePath() — cache invalidation
  │
  └── AI Features
        ├── createAiClientForUser(userId) → AiProviderClient
        ├── OpenAI Provider  │
        ├── Ollama Provider  ├── unified generateText() interface
        └── Disabled         │
              └── generateValidatedJson<T>(client, schema, args)
                    └── extractJson → Zod.parse → repair retry
```

## Runtime Data Flow

```
User Action → Client Component
  → Server Action (useTransition / form submit)
  → requireUserId() [throws 401 if unauthenticated]
  → Zod.parse(input) [throws on invalid]
  → prisma.model.updateMany({ where: { id, userId } })
  → revalidatePath("/route")
  → return result to client
  → sonner.toast feedback
```

## Folder Architecture

```
app/
  layout.tsx                    — root layout (ThemeProvider, Toaster)
  page.tsx                      — landing page
  (auth)/
    layout.tsx                  — centered card layout
    sign-in/page.tsx
    sign-up/page.tsx
    actions.ts                  — signUpAction, signInAction
  (dashboard)/
    layout.tsx                  — auth-gated shell (sidebar + topbar)
    dashboard/page.tsx + actions.ts
    tasks/page.tsx + tasks-client.tsx + actions.ts
    notes/page.tsx + notes-client.tsx + [id]/ + new/ + ai-actions.ts
    habits/page.tsx + habits-client.tsx + actions.ts
    finance/page.tsx + finance-client.tsx + actions.ts
    flashcards/page.tsx + flashcards-client.tsx + actions.ts
    quizzes/page.tsx + [id]/ + actions.ts
    planner/page.tsx + planner-client.tsx + actions.ts
    reports/page.tsx + reports-client.tsx + actions.ts
    analytics/page.tsx + analytics-client.tsx
    settings/page.tsx + settings-client.tsx + actions.ts

components/
  layout/                       — sidebar, topbar, mobile-nav, page-header, theme-toggle
  theme-provider.tsx
  ui/                           — button, input, textarea, label, card, badge,
                                   checkbox, dialog, select, tabs, progress, toaster

lib/
  auth.ts                       — NextAuth v5 config, requireUserId()
  db.ts                         — Prisma singleton
  utils.ts                      — cn, parseTags, stringifyTags, formatCurrency, isOverdue, relativeDay
  analytics.ts                  — computeProductivityScore, getDashboardData
  validations/index.ts          — all Zod schemas
  ai/
    types.ts                    — AiProviderClient interface, AiUnavailableError
    factory.ts                  — createAiClientForUser, logAiUsage
    json.ts                     — extractJson, generateValidatedJson<T>
    prompts.ts                  — system+user prompt builders (5 AI features)
    schemas.ts                  — PlanOutputSchema, NoteSummaryOutputSchema, etc.
    providers/
      openai.ts                 — OpenAI SDK wrapper
      ollama.ts                 — Fetch-based Ollama client
      disabled.ts               — Throws AiUnavailableError(DISABLED)

prisma/
  schema.prisma                 — SQLite schema (all models)
  seed.ts                       — Demo user + sample data
  dev.db                        — SQLite database (gitignored)
```

---

## Frontend Layer

**Status: Implemented**

- Server Components for data loading (page.tsx files)
- Client Components for interactivity (`*-client.tsx` files, `"use client"`)
- `useRouter().refresh()` for data refetch after mutations
- Sonner toasts for all mutation feedback
- `EmptyState` + `PageHeader` shared in `components/layout/page-header.tsx`
- Dark mode via `next-themes` + CSS variables

---

## Backend / Server Layer

**Status: Implemented**

- Server actions with `"use server"` directive
- Pattern: `requireUserId` → Zod parse → Prisma → revalidatePath → return
- Ownership: `updateMany/deleteMany({ where: { id, userId } })` — throws `"NOT_FOUND"` if `count === 0`
- AI actions return `{ok:true, data}` or `{ok:false, error:{code,message}}`

---

## Database Layer

**Status: Implemented**

- Prisma 5 + SQLite (`file:./dev.db`)
- SQLite adaptations: arrays encoded as JSON strings (no `String[]`), plain `Decimal` (no `@db.Decimal`)
- Key models: User, UserSettings, Task, StudyNote, Habit, HabitLog, Flashcard, Quiz, QuizQuestion, QuizAttempt, Transaction, Budget, AiPlan, AiReport, AiUsageLog, PomodoroSession
- Indexes: `[userId, status]`, `[userId, dueDate]`, `[userId, date]`, unique `[habitId, date]`, unique `[userId, category]`

---

## Auth Layer

**Status: Implemented**

- Auth.js v5 (`next-auth@5.0.0-beta.25`) with `@auth/prisma-adapter`
- Credentials provider + bcryptjs
- JWT strategy (no database sessions)
- `session.user.id` augmented via TypeScript declaration merge
- `requireUserId()` in `lib/auth.ts` — throws if unauthenticated
- Route protection in `middleware.ts` — public: `/`, `/sign-in`, `/sign-up`

---

## AI Provider Layer

**Status: Implemented**

- `AiProviderClient` interface: `generateText(opts)` + `testConnection()`
- `createAiClientForUser(userId)` loads `UserSettings.aiProvider` and returns the matching provider
- `generateValidatedJson<S>`: calls AI → `extractJson` → `schema.parse` → on failure, repair retry → throws `AiUnavailableError(INVALID_JSON)` if second attempt fails
- `logAiUsage()` records to `AiUsageLog` — never throws
- Error codes: `MISSING_KEY | OLLAMA_OFFLINE | OLLAMA_MODEL_MISSING | DISABLED | TIMEOUT | INVALID_JSON | UNKNOWN`

---

## Analytics Layer

**Status: Implemented**

- `lib/analytics.ts`: `computeProductivityScore(userId, days)` (0–100, weighted), `getDashboardData(userId)`
- Weights: tasks completed 40%, on-time rate 20%, habit completion 25%, study time proxy 15%

---

## Testing Layer

**Status: Implemented**

- Vitest + node environment
- 3 test files, 40 tests, all passing
- `tests/lib/ai/json.test.ts` — extractJson edge cases
- `tests/lib/ai/schemas.test.ts` — Zod schema defaults and validation
- `tests/lib/utils.test.ts` — parseTags, stringifyTags, isOverdue, relativeDay

---

## Server-Only Boundaries

These must NEVER be imported in client components (`"use client"`):

- `lib/auth.ts` (contains bcrypt, NextAuth)
- `lib/db.ts` (Prisma client)
- `lib/ai/providers/*.ts` (API keys, fetch to AI servers)
- `lib/ai/factory.ts`
- Any `actions.ts` file

---

## Planned Architecture

- **Planned**: Playwright E2E tests
- **Planned**: CI/CD pipeline (GitHub Actions)
- **Planned**: Production deployment (Vercel or Docker)
- **Planned**: OpenAI API key stored in UserSettings DB column (currently env-only)
- **Planned**: PWA support

---

## Open Questions

- Should `UserSettings.openaiApiKey` be added (encrypted) to support per-user keys in the UI?
- PostgreSQL migration path for production deployment?
- Rate limiting on AI endpoints for multi-user deployments?
