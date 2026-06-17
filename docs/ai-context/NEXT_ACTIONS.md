# Next Actions — StudentOS AI

## Immediate Next Step

**Manual browser validation & Release verification** — Validate the compiled production build paths on staging/local.

---

## Recommended Next Actions (Ordered)

1. **Manual browser QA** — verify golden paths:
   - Sign in → dashboard loads with seeded data (productivity score, task list, habit stats)
   - Tasks: create, filter, toggle complete, edit, delete
   - Habits: 14-day grid renders, click to toggle
   - Notes: create note, view note, trigger AI summarize (needs Ollama)
   - Finance: transactions list, budget progress bars with new amber/red highlights, chart
   - Planner: generate plan (needs Ollama with `llama3.1`)
   - Settings: AI provider selector, custom OpenAI key DB storage persistence, test connection
   - Mobile: resize to 375px, verify layout
   - Dark mode: verify styling and contrast on all pages

2. **Playwright E2E tests** — add smoke tests for auth and task CRUD:

   ```bash
   npm install -D @playwright/test
   npx playwright install chromium
   ```

   Write `tests/e2e/smoke.test.ts` covering sign-in and task creation.

3. **Accessibility audit** — check for missing aria-labels, keyboard navigation, color contrast.

4. **CI/CD pipeline** — add `.github/workflows/ci.yml` to run lint, typecheck, tests, and build on every push or pull request.

5. **Screenshots for README** — take screenshots of dashboard, tasks, planner, and add to `docs/screenshots/`.

6. **Production deployment guide** — document Vercel deploy steps or Docker setup.

---

## Current Blockers

None — all 13 bugs from `BUGS.md` are resolved.

---

## Files Likely To Change Next

| File                       | Reason                                   |
| -------------------------- | ---------------------------------------- |
| `prisma/schema.prisma`     | If adding `openaiApiKey` to UserSettings |
| `tests/e2e/smoke.test.ts`  | New Playwright tests                     |
| `.github/workflows/ci.yml` | New CI pipeline                          |

---

## Commands To Run Next

```bash
npm run dev                    # Start dev server for manual QA
npm run format:check           # Verify formatting
npm audit --omit=dev           # Review vulnerability status
```

---

## Definition Of Done For Next Milestone

- All manual browser golden paths confirmed working
- Playwright smoke tests pass
- Format check clean
- Accessibility audit completed with no critical issues
- README screenshots added
