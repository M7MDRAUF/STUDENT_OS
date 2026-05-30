# Architecture

StudentOS AI is a single Next.js 14 application using the App Router, Server Actions, and a unified AI provider layer.

## Route Groups

```
app/
├─ (auth)/         # Public sign-in / sign-up
├─ (dashboard)/    # Authenticated shell; middleware-protected
│  ├─ layout.tsx   # Sidebar + session boundary
│  ├─ dashboard/   # Overview
│  ├─ tasks/  planner/  notes/  flashcards/  quizzes/
│  ├─ habits/  finance/  reports/  settings/
└─ api/auth/       # Auth.js v5 handlers
```

`middleware.ts` redirects unauthenticated requests on `(dashboard)` routes back to `/signin`.

## Server Actions Pattern

Each module exposes server actions (no separate REST layer for app data):

1. `'use server'` directive at top of file.
2. Authenticate via `auth()` from `lib/auth.ts` — abort if no session.
3. Parse input with a Zod schema from `lib/validations/`.
4. Mutate via Prisma; **always scoped to `userId`**.
5. `revalidatePath` the affected route.

Example ownership enforcement:

```ts
await db.task.updateMany({
  where: { id, userId: session.user.id },
  data: parsed,
});
```

`updateMany`/`deleteMany` are preferred over `update`/`delete` because they silently no-op on ownership mismatch instead of throwing — preventing user enumeration.

## AI Provider Abstraction

Located in `lib/ai/`.

```
lib/ai/
├─ factory.ts        # createAiClientForUser(userId) -> AiClient
├─ providers/        # openai.ts, ollama.ts, disabled.ts
├─ prompts.ts        # Centralized prompt templates
├─ schemas.ts        # Zod schemas for AI JSON outputs
├─ json.ts           # Robust JSON extraction + repair
└─ types.ts          # AiClient interface
```

- `createAiClientForUser` reads `UserSettings.aiProvider` (falls back to `DEFAULT_AI_PROVIDER`) and returns one of three implementations conforming to a single `AiClient` interface.
- **OpenAI**: uses `openai` SDK with `response_format: { type: 'json_object' }` where supported.
- **Ollama**: hits `${baseUrl}/api/chat` with `format: 'json'`, model from settings.
- **Disabled**: every method throws a typed `AiDisabledError`. Callers catch and surface a friendly "AI not configured" UI state.

### JSON Repair Retry

Local models occasionally emit prose around JSON or trailing commas. `lib/ai/json.ts`:

1. Strips Markdown fences.
2. Extracts the first balanced `{...}` or `[...]` block.
3. Attempts `JSON.parse`.
4. On failure, requests one repair pass from the same provider with a "fix this JSON" prompt.
5. Validates against the route's Zod schema; throws if still invalid.

This keeps flashcard/quiz/plan generation reliable across providers.

## Analytics Computation

`lib/analytics.ts` aggregates per-user metrics (tasks completed, habit streaks, study minutes, spend by category) using Prisma `groupBy` and date-fns windows. The Reports module composes these with the weekly AI summary; the Analytics module renders them via Recharts client components.

## Auth

Auth.js v5 with Credentials provider + Prisma adapter. Sessions are JWT; `lib/auth.ts` exports `auth`, `signIn`, `signOut`, and a typed `getSession()` helper used by server actions.
