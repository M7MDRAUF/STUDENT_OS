# Next Actions — StudentOS AI

## Immediate Next Step

**Verify the AI generation paths with a live provider.** Start Ollama
(`ollama serve` + `ollama pull llama3.1`) or set a real `OPENAI_API_KEY` and
switch the provider in Settings, then exercise Planner / Note-summarize /
Flashcards / Quiz-gen / Weekly-report end-to-end. These are the only paths still
marked **Needs Verification** in `FULLSTACK_ALIGNMENT_REPORT.md`.

---

## Recommended Next Actions (Ordered)

1. **Verify AI generation paths** (see above) — confirm each AI feature produces
   valid output and that the weekly report renders all 6 markdown sections.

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

None. ALIGN-MED-1 is fixed; remaining items are enhancements/verification.

---

## Files Likely To Change Next

| File                       | Reason                                   |
| -------------------------- | ---------------------------------------- |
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
