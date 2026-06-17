# Repository Map — StudentOS AI

## Top-Level Files

| File                                    | Description                                                       |
| --------------------------------------- | ----------------------------------------------------------------- |
| `CLAUDE.md`                             | Claude Code primary project memory (always read at session start) |
| `AGENTS.md`                             | Cross-agent operational guide                                     |
| `BUGS.md`                               | Current open bugs and specification alignment report              |
| `README.md`                             | Project overview, quick start, AI config                          |
| `StudentOS_AI_PRD_SDD.md`               | Full product requirements + system design doc                     |
| `package.json`                          | Dependencies + npm scripts                                        |
| `tsconfig.json`                         | TypeScript strict config                                          |
| `tailwind.config.ts`                    | Tailwind CSS + dark mode + CSS variables                          |
| `next.config.mjs`                       | Next.js configuration                                             |
| `middleware.ts`                         | Route protection (public: /, /sign-in, /sign-up)                  |
| `vitest.config.ts`                      | Vitest test runner config                                         |
| `.env.example`                          | All required environment variables with comments                  |
| `studentos-claude-agents-manifest.json` | Agent manifest metadata                                           |
| `studentos-claude-skills-manifest.json` | Skills manifest metadata                                          |

---

## AI Context And Claude Files

```
CLAUDE.md                          — primary project memory
AGENTS.md                          — cross-agent operational guide
BUGS.md                            — open bugs and specs alignment report
.claude/
  CLAUDE.md                        — local Claude Code operating notes
  agents/
    01-product-manager.md
    02-system-architect.md
    03-frontend-ui-engineer.md
    04-backend-api-engineer.md
    05-database-prisma-engineer.md
    06-ai-integration-engineer.md
    07-auth-security-engineer.md
    08-analytics-data-engineer.md
    09-qa-test-engineer.md
    10-devops-release-engineer.md
    11-documentation-github-engineer.md
    12-accessibility-ux-auditor.md
    13-performance-engineer.md
    14-prompt-engineer.md
    15-code-reviewer.md
    16-local-ai-ollama-specialist.md
  skills/
    README.md
    [16 skill directories, each with SKILL.md]
  rules/
    frontend.md
    backend.md
    database.md
    ai.md
    security.md
    testing.md
    docs-context.md
  commands/
    start-session.md
    session-handoff.md
    update-ai-context.md
    update-repo-map.md
    qa-gate.md
    context-audit.md
    feature-plan.md
    code-review.md
docs/ai-context/
  PROJECT_BRIEF.md
  ARCHITECTURE_MAP.md
  CURRENT_STATE.md
  DECISIONS.md
  QA_STATUS.md
  REPO_MAP.md              ← this file
  NEXT_ACTIONS.md
.context/
  query-context.md
  sigmap-output.md
  repomix-output.xml
```

---

## App Routes

```
app/
  layout.tsx                       — root layout (Inter, ThemeProvider, Toaster)
  page.tsx                         — landing page (hero, features, demo creds)
  (auth)/
    layout.tsx                     — centered auth card
    actions.ts                     — signUpAction, signInAction
    sign-in/page.tsx
    sign-up/page.tsx
  (dashboard)/
    layout.tsx                     — auth-gated shell (sidebar + topbar + mobile nav)
    dashboard/
      page.tsx                     — overview cards, today's tasks/habits
      habit-toggle-row.tsx         — inline habit toggle component
      actions.ts                   — loadDashboardAction
    tasks/
      page.tsx                     — server component, loads tasks
      tasks-client.tsx             — full CRUD UI with filters and dialog
      actions.ts                   — list/create/update/delete/toggle
    notes/
      page.tsx + notes-client.tsx
      new/page.tsx + new-client.tsx
      [id]/page.tsx + note-editor-client.tsx
      actions.ts                   — list/get/create/update/delete
      ai-actions.ts                — summarize/generateFlashcards/generateQuiz
    habits/
      page.tsx + habits-client.tsx
      actions.ts                   — list/create/update/delete/toggleLog/getStats
    finance/
      page.tsx + finance-client.tsx
      actions.ts                   — transactions, budgets, summary
    flashcards/
      page.tsx + flashcards-client.tsx
      actions.ts                   — list/create/delete/review
    quizzes/
      page.tsx
      [id]/page.tsx + quiz-client.tsx
      actions.ts                   — list/get/create/delete/submitAttempt
    planner/
      page.tsx + planner-client.tsx
      actions.ts                   — generatePlanAction (AI)
    reports/
      page.tsx + reports-client.tsx
      actions.ts                   — generateWeeklyReportAction (AI)
    analytics/
      page.tsx + analytics-client.tsx
    settings/
      page.tsx + settings-client.tsx
      actions.ts                   — getSettings/update/testAiConnection
```

---

## Components

```
components/
  theme-provider.tsx               — next-themes wrapper
  layout/
    sidebar.tsx                    — desktop nav (11 items)
    topbar.tsx                     — AiProviderBadge, sign-out
    mobile-nav.tsx                 — bottom nav (5 items)
    page-header.tsx                — PageHeader + EmptyState shared components
    theme-toggle.tsx               — Sun/Moon toggle
  ui/
    button.tsx                     — cva variants (default/destructive/outline/secondary/ghost/link)
    input.tsx, textarea.tsx        — form inputs
    label.tsx                      — Radix Label wrapper
    card.tsx                       — Card, CardHeader, CardContent, etc.
    badge.tsx                      — includes success/warning/info/violet variants
    dialog.tsx                     — Radix Dialog wrapper
    select.tsx                     — Radix Select wrapper
    tabs.tsx                       — Radix Tabs wrapper
    checkbox.tsx                   — Radix Checkbox wrapper
    progress.tsx                   — Radix Progress wrapper
    toaster.tsx                    — Sonner Toaster with theme
```

---

## Backend / Server

```
lib/
  auth.ts                          — NextAuth v5 config, requireUserId()
  db.ts                            — Prisma singleton
  utils.ts                         — cn, parseTags, stringifyTags, formatCurrency, isOverdue, relativeDay, clamp
  analytics.ts                     — computeProductivityScore, getDashboardData
  settings-dto.ts                  — toSettingsDto: client-safe UserSettings projection (omits openaiApiKey)
  rate-limit.ts                    — in-memory sliding-window limiter (signup/signin/AI)
  validations/
    index.ts                       — all Zod schemas (TaskCreate/Update, Note, Habit, Transaction, Budget, Settings, etc.)
  ai/
    types.ts                       — AiProviderClient, AiUnavailableError
    factory.ts                     — createAiClientForUser, logAiUsage
    json.ts                        — extractJson, generateValidatedJson<S>
    prompts.ts                     — prompt builders for all 5 AI features
    schemas.ts                     — PlanOutputSchema, NoteSummaryOutputSchema, FlashcardOutputSchema, QuizOutputSchema, WeeklyReportOutputSchema
    providers/
      openai.ts                    — OpenAI SDK wrapper
      ollama.ts                    — Ollama fetch-based client
      disabled.ts                  — throws AiUnavailableError(DISABLED)
```

---

## Database / Prisma

```
prisma/
  schema.prisma                    — full SQLite schema (15+ models)
  seed.ts                          — demo user + 8 tasks, 3 notes, 10 flashcards, 4 habits, 14d logs, 12 transactions, 4 budgets
  dev.db                           — SQLite database (gitignored, not committed)
```

---

## Tests

```
tests/
  lib/
    ai/
      json.test.ts                 — 11 tests: extractJson variants
      schemas.test.ts              — 10 tests: Zod schema validation
    utils.test.ts                  — 21 tests: parseTags, isOverdue, relativeDay, etc.
    analytics.test.ts              — 4 tests: productivity score / on-time / finance health
    settings-dto.test.ts           — 5 tests: openaiApiKey never serialized to client
    validations.test.ts            — 12 tests: enum/default/refine + IDOR-id contracts
```

Total: 6 files, 63 tests.

---

## Documentation

```
README.md                          — hero, quick start, demo creds, AI config
docs/
  ARCHITECTURE.md                  — architecture overview (pre-context-system version)
  SETUP.md                         — detailed local setup + Ollama install
  AI_PROVIDERS.md                  — provider switching, graceful degradation
  ai-context/                      — AI memory system (7 files)
```

---

## Generated / Temporary Context

```
.next/                             — Next.js build output (gitignored)
node_modules/                      — npm packages (gitignored)
dev.db                             — SQLite data (gitignored)
.context/                          — temporary AI context artifacts
```

---

## Planned But Missing

- `.github/workflows/` — CI/CD pipeline (GitHub Actions)
- `playwright.config.ts` + `tests/e2e/` — Playwright E2E tests
- `Dockerfile` / `docker-compose.yml` — container deployment
- `.env.local` — user's local environment (from `.env.example`)
- `public/screenshots/` — app screenshots for README
