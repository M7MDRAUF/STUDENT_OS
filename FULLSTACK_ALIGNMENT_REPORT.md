# Full-Stack Alignment Report — StudentOS AI

> **Scope note / prompt retargeting.** The originating audit prompt was written for **"AgileForge"** (an agile project-management tool with Projects/Sprints/Boards/Backlog/Teams/Users/Admin/MFA/API-Tokens/Audit-Log and a multi-role RBAC model). The repository actually audited is **`studentos-ai`** — a single-user, AI-powered student dashboard. With the user's explicit confirmation, the same evidence-driven methodology was applied to StudentOS, with these adaptations:
> - **RBAC-by-role → `userId`-ownership / IDOR verification** (StudentOS has no roles; the session carries only `user.id`).
> - **AgileForge-only modules → N/A** (not defects). See §4 and §24.
> - **Live browser QA** was performed (user-approved). AI-generation paths could not be executed (no AI provider reachable) and are explicitly marked `Needs Verification`.

---

## 0. Remediation Status (updated 2026-06-17)

A remediation pass addressed the findings below. Original report sections are
left intact for traceability; this banner records the current status.

| Finding | Severity | Status | Notes |
| --- | --- | --- | --- |
| **ALIGN-MED-1** — `openaiApiKey` serialized to client | Security | ✅ **Fixed** | New `lib/settings-dto.ts` (`toSettingsDto`) returns a client-safe `SettingsDto` (`hasCustomOpenAiKey`); both settings actions return it; key field is write-only with Clear. Verified live (secret absent from server-rendered HTML after reload) + unit test. |
| **ALIGN-MED-2** — no contract-layer tests | Test Gap | ⚠️ **Partial** | Added `tests/lib/settings-dto.test.ts` (5) + `tests/lib/validations.test.ts` (12). Ownership/IDOR integration + Playwright E2E remain deferred per `.claude/rules/testing.md`. |
| **ALIGN-LOW-2** — report markdown section drift | Contract | ✅ **Fixed** | Action returns canonical server-built markdown (6 sections); client renders it directly. |
| **ALIGN-LOW-3** — note `course` not editable | UX Gap | ✅ **Fixed** | Course field added to the note editor; persists across reload (verified live). |
| **ALIGN-LOW-4** — stale productivity-score comment | Doc | ✅ **Fixed** | Comment now matches the 20/20/25/20/15 weights incl. finance. |
| **ALIGN-LOW-5** — orphan `createFlashcardAction` | Cleanup | ✅ **Documented** | Retained as a ready, ownership-safe endpoint for a planned manual-create UI (marker comment added). |
| **ALIGN-LOW-6/7** — `completedAt` vs `status` | Contract | ✅ **Fixed** | `completedAt` synced on create/update (stamp on transition to DONE, preserve if already DONE, clear otherwise). |
| **AI generation (5 features)** | Needs Verification | ⏳ **Still Needs Verification** | No provider reachable here (Ollama offline, no OpenAI key). Graceful-failure UI verified live. |

**Gates after remediation:** lint ✅ · typecheck ✅ · tests ✅ **63** · build ✅ 18 routes · audit ⚠️ (pre-existing `next@14` chain, deferred) · format ⚠️ (pre-existing issues in untouched files).

---

## 1. Executive Summary

StudentOS AI is a **cleanly and consistently aligned** full-stack application. Across 12 functional modules, 13 server-action files, 16 Prisma models, and 12 client components, the frontend↔backend contracts match: request payloads match Zod schemas, response shapes match consumers, and every authenticated server action enforces `requireUserId()` + `userId`-scoped data access. All four quality gates pass (lint, typecheck, 46 tests, production build of 18 routes). Live browser QA of the non-AI golden paths passed end-to-end with **zero console errors**, including a verified data mutation (task toggle persisted across reload) and exact server-computed finance figures.

No **Confirmed Bugs** that break a user workflow were found. The open items are: one **Security Risk** (the user's own stored OpenAI key is serialized to the client), a few low-severity **UX Gaps / Contract Mismatches** (stale score comment, report markdown section drift, non-editable note `course`), a **Test Gap** (the entire contract layer has no automated coverage; E2E is deferred-but-unbuilt), and the **AI generation paths** which are environmentally `Needs Verification` (no Ollama/OpenAI available in this environment — the graceful failure UI for them *was* verified).

**Verdict: ⚠️ ALIGNED WITH CONDITIONS** (see §24). The non-AI stack is fully verified and aligned; the conditions are AI-path verification with a live provider, masking the client-exposed API key, and adding contract-layer tests.

---

## 2. Files Read

**Context / rules:** `CLAUDE.md`, `.claude/CLAUDE.md`, `AGENTS.md`, `.claude/rules/{frontend,backend,database,ai,security,testing,docs-context}.md`, `docs/ai-context/{CURRENT_STATE,NEXT_ACTIONS,REPO_MAP}.md`, `.env.example`, `package.json`.

**Backend / shared libs:** `lib/auth.ts`, `lib/db.ts`, `lib/utils.ts`, `lib/analytics.ts`, `lib/rate-limit.ts`, `lib/validations/index.ts`, `lib/ai/{types,factory,json,schemas,prompts}.ts`, `lib/ai/providers/{openai,ollama,disabled}.ts`, `middleware.ts`, `prisma/schema.prisma`, `prisma/seed.ts`.

**Server actions (13):** `app/(auth)/actions.ts`; `app/(dashboard)/{dashboard,tasks,notes,notes/ai-actions,habits,finance,flashcards,quizzes,planner,reports,analytics,settings}/actions.ts`.

**Client + pages (all 12 modules):** every `page.tsx` server wrapper, every `*-client.tsx`, `dashboard/habit-toggle-row.tsx`, `app/(dashboard)/layout.tsx`, `app/(auth)/{sign-in,sign-up}/page.tsx`.

**Components:** `components/layout/{sidebar,mobile-nav,topbar,page-header}.tsx`, `components/ui/error-boundary.tsx`.

**Tests:** `tests/lib/{utils,analytics}.test.ts`, `tests/lib/ai/{json,schemas}.test.ts`. **Route:** `app/api/auth/[...nextauth]/route.ts` (exists).

---

## 3. Methodology

1. Read the entire contract surface (shared libs → actions → schemas → AI layer → clients → pages).
2. Traced every frontend→action call: payload sent vs. Zod accepted; response returned vs. consumed; auth guard; `userId` scope; `revalidatePath`; UI states.
3. Layer-by-layer audit (backend ownership, frontend forms/states, AI layer, DB schema, IDOR).
4. Ran all quality gates and captured exact output (§18).
5. Live browser QA via the Claude Preview MCP against the seeded dev DB (§19); AI paths gated on provider availability.
6. Each finding uses the §16 template and one of the categories: **Confirmed Bug | Contract Mismatch | Security Risk | UX Gap | Test Gap | Needs Verification | N/A**.

**Evidence-first / no false confidence:** anything not actually executed is marked `Needs Verification`, never "passed".

---

## 4. Full-Stack Contract Inventory

| Layer | Inventory |
| --- | --- |
| **Frontend routes** | `/` (landing), `/sign-in`, `/sign-up`, `/dashboard`, `/tasks`, `/planner`, `/notes`, `/notes/new`, `/notes/[id]`, `/flashcards`, `/quizzes`, `/quizzes/[id]`, `/habits`, `/finance`, `/analytics`, `/reports`, `/settings` (18 build routes incl. `/api/auth/[...nextauth]`). |
| **Client components** | 12 `*-client.tsx` + `habit-toggle-row.tsx`. |
| **Forms** | Task create/edit, Note create, Note edit, Habit create, Transaction create, Budget upsert, Planner settings, Settings (AI + preferences), Sign-in, Sign-up. |
| **Server actions** | 13 files; ~38 exported actions. |
| **Validation schemas** | `lib/validations/index.ts` (Task/Note/Habit/Transaction/Budget/Settings/Planner/auth + enums); AI output schemas in `lib/ai/schemas.ts`; inline schemas in flashcards/quizzes actions. |
| **Auth / scope** | `lib/auth.ts` (`requireUserId()` → throws `UNAUTHORIZED`), `middleware.ts` (public: `/`, `/sign-in`, `/sign-up`). Single-user `userId` ownership. |
| **Database models (16)** | User, Account, Session, VerificationToken, UserSettings, Task, StudyNote, Flashcard, Quiz, QuizQuestion, QuizAttempt, Habit, HabitLog, Transaction, Budget, AiPlan, AiReport, AiUsageLog. |
| **Shared types/enums** | TaskStatus, TaskPriority, EnergyLevel, TransactionType, AiProvider; quiz question types; plan block types. |
| **Tests** | 4 files / 46 tests (pure libs only). |
| **Docs claiming behavior** | `CURRENT_STATE.md`, `REPO_MAP.md`, `AGENTS.md`, `.claude/rules/*`, `.env.example`. |
| **N/A (AgileForge-only, absent here)** | Sprints, Boards, Backlog, My Work, Teams, Users, Admin, Notifications, Search, Export, API Tokens, MFA, Audit Log, Health/Readiness, role-based RBAC. |

---

## 5. Frontend ↔ Backend Contract Matrix

Columns: **FE caller** · **BE action** · **Input schema** · **Response shape** · **Auth/userId guard** · **DB/userId scope** · **Cache/revalidate** · **UI states** · **Tests** · **Status** · **Evidence**.

### Module: Auth
| FE caller | BE action | Input | Response | Auth guard | DB scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `sign-in/page.tsx` (useFormState) | `signInAction` | `SignInSchema` (FormData) | `{error}` or redirect | rate-limit by IP; `signIn` credentials | `user.findUnique({email})` | redirect `/dashboard` | loading (useFormStatus), error `role=alert` | none | **Verified** |
| `sign-up/page.tsx` | `signUpAction` | `SignUpSchema` | `{error}` or redirect | rate-limit by IP; dup-email check | `user.create` + settings | redirect | loading, error | none | **Verified** |
| `middleware.ts` | `auth()` | — | redirect | protects all non-public | — | — | — | none | **Verified (live: `/dashboard`→redirect)** |

Evidence: `app/(auth)/actions.ts:9-81`, `app/(auth)/sign-in/page.tsx:20-69`, `middleware.ts:7-28`, `lib/auth.ts:32-61`.

### Module: Dashboard
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `dashboard/page.tsx` (SSR) | `loadDashboardAction`→`getDashboardData` | none | `DashboardData` | `requireUserId()` | all reads `where:{userId}` | n/a (read) | empty per-card | `analytics.test` covers score | **Verified (live: exact figures)** |
| `habit-toggle-row.tsx` | `toggleHabitLogAction` | habitId, Date | `{streak}` | `requireUserId()` + `findFirst{id,userId}` | scoped | `/habits`,`/dashboard` | optimistic + revert toast | none | **Verified** |

Evidence: `lib/analytics.ts:123-239`, `dashboard/page.tsx`, `dashboard/habit-toggle-row.tsx`.

### Module: Tasks
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `tasks-client` form | `createTaskAction` | `TaskCreateSchema` | `id` | `requireUserId()` | `create{userId}` | `/tasks`,`/dashboard` | submitting, toast | none | **Verified** |
| `tasks-client` edit | `updateTaskAction` | `IdSchema`+`TaskUpdateSchema` | void | `requireUserId()` | `updateMany{id,userId}`+count | `/tasks`,`/dashboard` | submitting, toast | none | **Verified** |
| checkbox | `toggleTaskCompleteAction` | id, bool | void | `requireUserId()` | `updateMany{id,userId}` | `/tasks`,`/dashboard` | optimistic + revert | none | **Verified (live: persisted across reload)** |
| delete btn | `deleteTaskAction` | id | void | `requireUserId()` | `deleteMany{id,userId}` | `/tasks`,`/dashboard` | confirm(), toast | none | **Verified (static; confirm() blocks headless)** |
| `tasks/page.tsx` | `listTasksAction` | filters | rows (tags parsed) | `requireUserId()` | `where:{userId,...}` take 200 | n/a | empty state | none | **Verified (live: 8 tasks)** |

Field mapping FE→schema verified: `title/description/status/priority/energyLevel/course/dueDate/estimatedMinutes/tags` all match `TaskCreateSchema`. Evidence: `tasks/actions.ts:8-97`, `tasks-client.tsx:260-296`, `lib/validations/index.ts:35-49`.

### Module: Notes (+ Notes AI actions)
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `new-client` | `createNoteAction` | `NoteCreateSchema` | `id` | `requireUserId()` | `create{userId}` | `/notes`,`/dashboard` | submitting, toast | none | **Verified** |
| `note-editor-client` save | `updateNoteAction` | `IdSchema`+`NoteUpdateSchema` (title, content, tags) | void | `requireUserId()` | `updateMany{id,userId}` | `/notes`,`/notes/[id]` | saving, toast | none | **Verified** (⚠ `course` not sent — see ALIGN-LOW-3) |
| editor delete | `deleteNoteAction` | id | void | `requireUserId()` | `deleteMany{id,userId}` | `/notes`,`/dashboard` | confirm, toast, redirect | none | **Verified (static)** |
| `notes/[id]/page.tsx` | `getNoteAction` | id | note (tags parsed) | `requireUserId()`+`findFirst{id,userId}`, `notFound()` | scoped | n/a | 404 on not-owned | none | **Verified (IDOR-safe)** |
| editor AI toolbar | `summarizeNoteAction` / `generateFlashcardsFromNoteAction` / `generateQuizFromNoteAction` | noteId(+opts) | `{ok,data}`/`{ok:false,error}` | `requireUserId()` + per-user rate-limit + `loadOwnedNote` | scoped writes | `/notes/[id]`,`/flashcards`,`/quizzes` | per-button loader, `friendlyAiError` | schema tests | **Needs Verification (no AI provider); error UI verified** |

Markdown preview sanitized via `marked`→`DOMPurify` — **Verified live** (H1 + code blocks rendered). Evidence: `notes/actions.ts`, `notes/ai-actions.ts`, `note-editor-client.tsx:58-144,279-288`.

### Module: Flashcards
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `flashcards/page.tsx` | `listDecksAction` / `listFlashcardsAction` | noteId? | decks / cards (sorted by due) | `requireUserId()` | `where:{userId}` | n/a | empty, loading skeleton | none | **Verified (live: deck/empty render)** |
| review rating btns | `reviewFlashcardAction` | id, `{quality 0-5}` | `{interval,ease,nextReviewAt}` | `requireUserId()`+`findFirst{id,userId}` | `updateMany{id,userId}` | `/flashcards` | reveal→rate flow | none | **Verified (static; SM-2 logic sound)** |
| — (no FE caller) | `createFlashcardAction` | inline schema | id | `requireUserId()` | create | `/flashcards` | — | none | **Contract observation — orphan (ALIGN-LOW-5)** |

Evidence: `flashcards/actions.ts:19-146`, `flashcards-client.tsx`.

### Module: Quizzes
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `quizzes/page.tsx` | `listQuizzesAction` | none | quizzes + `_count` | `requireUserId()` | `where:{userId}` | n/a | empty state | none | **Verified (live: empty state)** |
| `quizzes/[id]/page.tsx` | `getQuizAction` | id | quiz+questions (options parsed) | `requireUserId()`+`findFirst{id,userId}`, `notFound()` | scoped | n/a | 404 on not-owned | none | **Verified (IDOR-safe)** |
| `quiz-client` submit | `submitQuizAttemptAction` | quizId, `{answers:{qid:text}}` (`SubmitSchema`) | `{score,correct,total,details}` | `requireUserId()`+`findFirst{id,userId}` | `attempt.create{userId}` | `/quizzes`,`/quizzes/[id]` | submitting, result view | none | **Needs Verification (no seeded quiz; AI unavailable). FE payload matches `SubmitSchema`; grading logic verified static** |

Evidence: `quizzes/actions.ts:36-139`, `quiz-client.tsx:40-50,119-143`.

### Module: Habits
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `habits/page.tsx` | `listHabitsAction` | none | habits + 14d logs | `requireUserId()` | `where:{userId}` | n/a | empty state | none | **Verified (live: 4 habits on dashboard)** |
| new habit dialog | `createHabitAction` | `HabitCreateSchema` | id | `requireUserId()` | create | `/habits`,`/dashboard` | submitting, toast | none | **Verified** (FE caps `targetCount` 1–7 vs schema 1–50; FE stricter, OK) |
| 14-day grid | `toggleHabitLogAction` | habitId, Date | `{streak}` | `requireUserId()`+`findFirst{id,userId}` | `updateMany{id,userId}` / create | `/habits`,`/dashboard` | optimistic + revert | none | **Verified** |
| delete | `deleteHabitAction` | id | void | `requireUserId()` | `deleteMany{id,userId}` (cascades logs) | `/habits`,`/dashboard` | confirm, toast | none | **Verified (static)** |

Evidence: `habits/actions.ts:8-154`, `habits-client.tsx`.

### Module: Finance
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `finance/page.tsx` | `listTransactionsAction`/`listBudgetsAction`/`getFinanceSummaryAction` | filters | rows + summary + budgetProgress | `requireUserId()` | `where:{userId}` | n/a | empty per-tab | none | **Verified (live: exact figures, chart, budget bars)** |
| tx dialog | `createTransactionAction` | `TransactionCreateSchema` | id | `requireUserId()` | create | `/finance`,`/dashboard` | submitting, toast | none | **Verified** |
| budget dialog | `upsertBudgetAction` | `BudgetCreateSchema` | id | `requireUserId()` | `upsert{userId_category}` | `/finance`,`/dashboard` | submitting, toast | none | **Verified** |
| delete tx/budget | `deleteTransactionAction`/`deleteBudgetAction` | id | void | `requireUserId()` | `deleteMany{id,userId}` | `/finance`,`/dashboard` | confirm, toast | none | **Verified (static)** |

Budget amber/red alert UI — **Verified live** (Rent 90% & Coffee 85% → amber "Warning"+"Approaching limit"). Red ≥100% path not triggered by seed (no over-budget category) → code present, **not exercised**. Evidence: `finance/actions.ts:13-157`, `finance-client.tsx:243-313`.

### Module: Planner (AI)
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `planner-client` | `generatePlanAction` | `GeneratePlanInputSchema` (date YYYY-MM-DD, focusBlocks, includeHabits, userInstruction) | `{ok,{planId,plan}}`/`{ok:false,error}` | `requireUserId()` + per-user rate-limit | reads `where:{userId}`; `aiPlan.create{userId}` | `/planner` | loading skeleton, error card + tips, empty | schema test | **Needs Verification (Ollama offline). Error UI Verified live (OLLAMA_OFFLINE + pull tip)** |

Evidence: `planner/actions.ts:20-140`, `planner-client.tsx:22-107`, `lib/validations/index.ts:141-148`.

### Module: Reports (AI)
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `reports/page.tsx` | `prisma.aiReport.findMany` (in page) | — | reports (`markdown ?? ""`) | `requireUserId()` | `where:{userId}` | n/a | empty state, ErrorBoundary | none | **Verified (live: empty state)** |
| `reports-client` | `generateWeeklyReportAction` | weekStart? | `{ok,{report,weekStart,weekEnd}}`/error | `requireUserId()`+rate-limit | reads scoped; `aiReport.create{userId}` | `/reports` | loading, error card | schema test | **Needs Verification (no AI). See ALIGN-LOW-2 markdown drift** |

Evidence: `reports/actions.ts:20-194`, `reports-client.tsx:20-43`.

### Module: Analytics
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `analytics/page.tsx` | `loadAnalyticsAction` | none | `{ok,data:AnalyticsData}`/`{ok:false,error}` | `requireUserId()` (try/catch) | all reads `where:{userId}` | n/a | per-section empty states; page renders EmptyState on `ok:false` | `analytics.test` (score) | **Verified (live: 3 charts, correct metrics)** |

Evidence: `analytics/actions.ts:36-266`, `analytics/page.tsx:9-24`, `analytics-client.tsx`.

### Module: Settings
| FE | BE | Input | Response | Guard | Scope | Revalidate | UI states | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| `settings/page.tsx` | `getSettingsAction` | none | **full UserSettings incl. `openaiApiKey`** | `requireUserId()` | `upsert{userId}` | n/a | tabs | none | **Mismatch/Security (ALIGN-MED-1)** |
| `settings-client` | `updateSettingsAction` | partial → merged → `SettingsUpdateSchema` | full settings | `requireUserId()` | `update{userId}` | `/settings` | saving toast | none | **Verified (partial-save merge correct)** |
| test btn | `testAiConnectionAction` | none | `{ok,message}` | `requireUserId()` | factory(userId) | n/a | result badge | none | **Verified live (graceful "Ollama not reachable")** |

Evidence: `settings/actions.ts:8-59`, `settings/page.tsx:8-26`, `settings-client.tsx:26-64`.

---

## 6. Verified Contracts

All non-AI contracts in §5 are **Verified** (static trace + live where exercised). Highlights confirmed **live in-browser** against the seeded DB:
- Auth: login as `demo@studentos.ai` → `/dashboard`; unauthenticated `/dashboard` redirects to sign-in.
- Dashboard: productivity **51**, Income **$1,400** / Expense **$781** / Net **$619** (exact seed math), overdue task, 4 habits, 3 notes.
- Tasks: 8 tasks render; **toggle complete persisted across reload** (full mutation round-trip).
- Finance: summary + Recharts chart + transactions; **budget amber alerts** at 85%/90%.
- Analytics: 3 charts + correct computed metrics (7d=52, 30d=39, completion 29%, streaks).
- Notes: list + editor + **DOMPurify-sanitized markdown preview** (H1 + code).
- Settings: provider selector; **Test connection fails gracefully**.
- Responsive (375px mobile bottom-nav, sidebar hidden) + **dark mode** (`html.dark`, bg `rgb(9,9,11)`).
- **Zero console errors** across the whole session.

Backend invariants verified by static trace across all 13 action files:
- `requireUserId()` is the auth boundary on every authenticated action.
- Mutations use `updateMany/deleteMany({where:{id,userId}})` + `count===0 → NOT_FOUND`; reads use `findFirst/findMany({where:{...userId}})`; budget uses `upsert({userId_category})`.
- `revalidatePath()` after every mutation; AI actions wrapped in try/catch returning `{ok}|{ok:false,error}` + `logAiUsage` on both paths + per-user rate-limit.
- No `passwordHash` returned anywhere; AI provider code is server-only; factory enforces provider isolation.

---

## 7. Mismatched Contracts

No workflow-breaking mismatches. Minor/representational mismatches are tracked as findings: **ALIGN-MED-1** (settings response over-exposes `openaiApiKey`), **ALIGN-LOW-2** (reports markdown section drift), **ALIGN-LOW-3** (note `course` not editable), **ALIGN-LOW-4** (analytics score comment), **ALIGN-LOW-5** (orphan `createFlashcardAction`). See §21.

---

## 8. Needs Verification

| Path | Reason | Mitigation observed |
|---|---|---|
| Planner generate, Note summarize, Flashcard gen, Quiz gen, Weekly report | **No AI provider reachable**: Ollama at `http://localhost:11434` timed out (3s); `OPENAI_API_KEY` unset; demo `aiProvider=OLLAMA`. | Graceful error UI **verified** (Settings Test connection + Planner both show `OLLAMA_OFFLINE` messaging + pull tip). |
| Quiz-taking (`submitQuizAttemptAction`) live | No quiz in seed (quizzes are AI-generated) and AI unavailable, so no quiz to attempt in-browser. | FE payload `{answers:{qid:text}}` matches `SubmitSchema`; grading + `normalizeAnswer` verified by static trace. |
| Task/Note/Habit/Budget delete live | Native `confirm()` blocks headless eval; not auto-confirmed to avoid masking behavior. | Action + ownership + revalidate verified static; create/toggle mutations verified live. |
| Red ≥100% budget alert | Seed has no over-budget category. | Amber path verified live; red branch is the same conditional in `finance-client.tsx`. |

**To verify the AI paths:** set `aiProvider=OLLAMA` with a running `ollama serve` + `ollama pull llama3.1`, **or** set `OPENAI_API_KEY` and switch the provider to `OPENAI` in Settings, then exercise Planner/Summarize/Flashcards/Quiz/Report.

---

## 9. Frontend Issues
- **ALIGN-LOW-3** Note `course` not editable post-creation (editor omits the field although `updateNoteAction` supports it).
- **ALIGN-LOW-2** Reports client rebuilds markdown omitting `patterns` + `nextWeekFocus` (server-stored markdown includes them) → just-generated view differs from reloaded view.
- Forms otherwise map 1:1 to schemas; all components handle loading/empty/error states; icon buttons carry `aria-label`; markdown sanitized.

## 10. Backend Issues
- **ALIGN-MED-1** `getSettingsAction`/`updateSettingsAction` return the full `UserSettings` row including `openaiApiKey`.
- **ALIGN-LOW-4** `computeProductivityScore` header comment is stale (says 40%/15%, no finance) vs. actual 20/20/25/20/15.
- **ALIGN-LOW-5** `createFlashcardAction` has no frontend caller (orphan).
- Otherwise: ownership, validation, revalidation, and error-envelope patterns are uniformly correct.

## 11. Auth / Ownership (IDOR) Issues
**None.** Single-user `userId`-ownership is enforced everywhere: every authenticated action derives `userId` server-side via `requireUserId()` (never trusts client input); reads filter by `userId`; mutations use `*Many({id,userId})` + count check; `[id]` pages call `notFound()` when `findFirst({id,userId})` misses (verified IDOR-safe for notes & quizzes). Middleware protects all non-public routes (verified live). The session JWT carries only `user.id`. No role/permission system exists (N/A — see §24).

## 12. Database Issues
- Schema is internally consistent with code: JSON-encoded array fields (`tags`, `options`) round-trip via `parseTags`/`stringifyTags`/`safeJson`; `Decimal` read via `toNum`/`Number`; FK indexes present (`@@index([userId,...])`); `@@unique([habitId,date])`, `@@unique([userId,category])`.
- **ALIGN-LOW-6** `prisma/seed.ts` uses `deleteMany`+`create` (not `upsert`) and `Promise.all`/loop writes — minor deviation from `database.md` idempotency/serial-write guidance; ran clean in QA.
- **ALIGN-LOW-7** A task created directly with `status=DONE` via the form never sets `completedAt` (only the toggle does), so it is excluded from `completedAt`-windowed analytics. Edge case.

## 13. Cache / State Issues
None. Mutations pair `revalidatePath()` (server) with `router.refresh()`/optimistic state (client). Task-toggle persistence verified live across reload. Optimistic update + error-revert pattern present in tasks/habits.

## 14. Validation Issues
None functional. All external inputs are Zod-parsed before Prisma. Enum option lists in FE selects match backend enums (Task status/priority/energy, transaction type, AI provider, quiz types). Minor: FE `targetCount` capped 1–7 vs schema 1–50 (FE stricter — safe).

## 15. Null / Undefined Issues
None found. Util functions (`relativeDay`, `isOverdue`, `parseTags`, `safeJson`, `toNum`) defensively handle null/undefined (covered by `utils.test.ts`). `reports/page.tsx` coalesces `markdown ?? ""`; `analytics/page.tsx` handles `{ok:false}`; FE date fields accept `string|Date` (RSC-serialized dates handled).

## 16. Route / Endpoint Issues
None. 11 nav items map to 11 real routes; `app/api/auth/[...nextauth]/route.ts` present; `[id]` routes guard ownership with `notFound()`. Build emitted all 18 routes.

---

## 17. Test Coverage Gaps  → **ALIGN-MED-2 (Test Gap)**
**Covered (46 tests, 4 files):** `extractJson` variants; AI output schema defaults/rejections; `lib/utils` (parseTags/stringifyTags/isOverdue/relativeDay/clamp/safeJson); `computeProductivityScore` (mocked Prisma).
**Not covered (no automated tests):** every server action; `requireUserId()`/ownership enforcement; `lib/validations` schemas (Task/Note/Habit/Transaction/Budget/Settings/Planner); AI actions + repair flow; `lib/rate-limit`; flashcard SM-2; quiz grading/`normalizeAnswer`; all UI/route guards. `testing.md` defers actions/E2E to Playwright, but `tests/e2e/` is **not built** ("Not Started" in CURRENT_STATE) — so the FE↔BE contract layer currently has **zero regression protection**.

---

## 18. Quality Gate Results

| Gate | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (`tsc --noEmit`) | ✅ **Clean** (no output) |
| Lint | `npm run lint` (`next lint`) | ✅ **"No ESLint warnings or errors"** |
| Tests | `npm run test` (`vitest run`) | ✅ **46 passed / 4 files** (json 11, analytics 4, utils 21, schemas 10) |
| Build | `npm run build` (`prisma generate && next build`) | ✅ **Compiled successfully; 18 routes**; Prisma client generated |

Notes: The build did **not** emit the `bcryptjs` Edge-runtime warning documented as Known Issue #1 in `CURRENT_STATE.md` — not reproduced in this run. `test:e2e`/`gates`/`coverage` scripts do not exist (N/A).

---

## 19. Browser QA Results

Environment: dev server on `localhost:3000` (Claude Preview MCP), DB reseeded (`npm run db:seed`), logged in as `demo@studentos.ai`. **A transient `.claude/launch.json` was created solely to run the preview server and was removed afterward** (the only file created/left is this report).

| Area | Result |
|---|---|
| Middleware redirect | ✅ unauthenticated `/dashboard` → redirect (`opaqueredirect`) |
| Sign-in | ✅ demo login → `/dashboard` |
| Dashboard | ✅ score 51, Income $1,400 / Exp $781 / Net $619 (exact), overdue + habits + notes |
| Tasks | ✅ 8 render; **toggle complete persisted across reload** |
| Finance | ✅ summary + chart + transactions; **amber budget alerts** (Rent 90%, Coffee 85%) |
| Analytics | ✅ 3 charts; metrics correct (7d 52, 30d 39, 29% completion, streaks) |
| Notes | ✅ list + editor + sanitized markdown preview (H1 + code) |
| Quizzes | ✅ empty state |
| Settings | ✅ provider selector; **Test connection** → graceful "Ollama not reachable" |
| Planner (AI) | ⚠️ generate → graceful "Ollama is not reachable… `ollama pull llama3.1`" (generation itself `Needs Verification`) |
| Responsive | ✅ 375px mobile bottom-nav (5 items), sidebar hidden |
| Dark mode | ✅ `html.dark`, body `rgb(9,9,11)` |
| Console | ✅ **zero errors** throughout |

---

## 20. Direct Endpoint Test Results
- `GET /dashboard` (unauthenticated, `redirect:manual`) → `opaqueredirect` (middleware redirect confirmed).
- `GET http://localhost:11434/api/tags` → timeout (Ollama not running) — establishes the `Needs Verification` reason for AI paths.
- Authenticated SSR routes were exercised via the in-browser session rather than raw cURL (NextAuth CSRF/cookie flow); see §19.

---

## 21. Root Cause Analysis (per-finding)

### ALIGN-MED-1: User's stored OpenAI key is serialized to the client
**Severity:** Medium · **Type:** Security Risk · **Status:** Open · **Layer:** Backend→Frontend boundary · **Confidence:** Confirmed.
- **BE evidence:** `settings/actions.ts:8-15` `getSettingsAction` returns the whole `UserSettings` row (incl. `openaiApiKey`); `settings/page.tsx:17` passes `openaiApiKey: settings.openaiApiKey` to the client; `settings-client.tsx:115` binds it as a password-field `defaultValue`.
- **Why a problem:** the secret is embedded in the RSC/HTML payload and client memory. It is the *user's own* key scoped to their session (not a cross-user/IDOR leak), so severity is Medium not High — but it violates the spirit of "secrets stay server-side."
- **Root cause:** the action returns the model row verbatim instead of a sanitized DTO.
- **Fix:** return `{ ...settings, openaiApiKey: undefined, hasCustomKey: Boolean(settings.openaiApiKey) }`; render a "key set" indicator (the page already computes `hasOpenAiKey` for the env key — extend that pattern); only write `openaiApiKey` when the field changes.
- **Regression test:** unit test asserting `getSettingsAction` result has no `openaiApiKey`; component test that the field shows masked state when a key exists.

### ALIGN-MED-2: Contract layer has no automated tests
**Severity:** Medium · **Type:** Test Gap · **Status:** Open · **Confidence:** Confirmed. (Detail in §17.)
- **Fix/Regression plan:** see §23.

### ALIGN-LOW-2: Reports just-generated markdown omits sections
**Type:** UX Gap / Contract Mismatch · **Confidence:** Confirmed (static).
- `reports-client.tsx:26-31` builds markdown without `patterns`/`nextWeekFocus`; `reports/actions.ts:137-144` stores full markdown. **Fix:** return the server `markdown` in the action result and render that (single source of truth).

### ALIGN-LOW-3: Note `course` not editable
**Type:** UX Gap · `note-editor-client.tsx:66-73` omits `course` from `updateNoteAction`. **Fix:** add a course input bound into the save payload.

### ALIGN-LOW-4: Stale productivity-score comment
**Type:** Contract Mismatch (doc/code) · `lib/analytics.ts:13-20`. **Fix:** update the comment to 20/20/25/20/15 incl. finance.

### ALIGN-LOW-5: Orphaned `createFlashcardAction`
**Type:** Contract observation · `flashcards/actions.ts:59-83` has no FE caller. **Fix:** either add a "New card" UI or remove the action.

### ALIGN-LOW-6 / LOW-7: Seed write pattern; DONE-on-create `completedAt`
**Type:** Database / edge case (see §12). Low priority.

### Doc drift (informational, not modified per scope)
`REPO_MAP.md` omits `lib/rate-limit.ts` and `components/ui/error-boundary.tsx`, and states "3 files / 40 tests" (actual 4 / 46).

---

## 22. Recommended Fix Order
1. **ALIGN-MED-1** — stop returning `openaiApiKey` to the client (security; small, isolated change).
2. **ALIGN-MED-2** — add Playwright smoke (auth + task CRUD) and a focused ownership/IDOR integration test.
3. **Verify AI paths** with a live provider (clears the largest `Needs Verification` block).
4. **ALIGN-LOW-2** — single-source the report markdown.
5. **ALIGN-LOW-3** — make note `course` editable.
6. **ALIGN-LOW-4 / LOW-5 / doc drift** — comment fix, orphan decision, REPO_MAP refresh.

## 23. Regression Test Plan
- **Unit:** `lib/validations` schema accept/reject per module; `normalizeAnswer` + quiz scoring; flashcard SM-2 interval/ease transitions; `getSettingsAction` excludes secret.
- **Integration (mocked session + test DB):** ownership — user A cannot read/update/delete user B's task/note/quiz/habit/budget (expect `NOT_FOUND`); `updateSettingsAction` partial-merge.
- **AI (mocked `AiProviderClient`):** `generateValidatedJson` success, single repair, and `AiUnavailableError` mapping to `{ok:false,error}`; each AI action returns the envelope and logs usage.
- **E2E (Playwright):** sign-in (demo), task create→toggle→delete, dashboard data render, unauthorized redirect, AI provider-offline error UI.

## 24. Final Alignment Verdict

### ⚠️ ALIGNED WITH CONDITIONS

**Rationale (per the §17 verdict rules):** No Critical and no High mismatches exist; the entire non-AI full-stack — auth, ownership/IDOR, all CRUD contracts, analytics, caching, validation, UI states — is verified, and all four quality gates pass. However, ✅ FULLY ALIGNED is withheld because a **major feature area (AI generation across Planner/Notes/Flashcards/Quizzes/Reports) could not be executed** in this environment (no AI provider) and remains `Needs Verification`, and the contract layer has **no automated test coverage**.

**Conditions to reach FULLY ALIGNED:**
1. Verify the AI generation paths against a live Ollama or OpenAI provider.
2. Resolve **ALIGN-MED-1** (do not serialize `openaiApiKey` to the client).
3. Add contract-layer tests (**ALIGN-MED-2**) — at minimum Playwright smoke + ownership integration tests.

**N/A (AgileForge-only modules, correctly absent — not defects):** Sprints, Boards, Backlog, My Work, Teams, Users, Admin, Notifications, Search, Export, API Tokens, MFA, Audit Log, Health/Readiness, and role-based RBAC.
