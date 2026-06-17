# QA Status — StudentOS AI

## Last Updated

2026-06-17

## QA Summary

Remediation pass for the findings in `FULLSTACK_ALIGNMENT_REPORT.md`. The
client-side OpenAI key exposure (ALIGN-MED-1) is fixed and verified live;
contract-layer regression tests were added (ALIGN-MED-2, partial); and several
low-priority contract/UX issues were resolved. Static gates (lint, typecheck,
tests, build) are green. AI-generation paths remain unverifiable in this
environment (no provider reachable) and are marked **Needs Verification**.

---

## Commands Run (2026-06-17)

### Lint

```
Command: npx next lint
Status: ✅ PASSED
Output: "✔ No ESLint warnings or errors"
```

### Typecheck

```
Command: npx tsc --noEmit
Status: ✅ PASSED  (exit 0, no output)
```

### Tests

```
Command: npx vitest run
Status: ✅ PASSED — 6 files, 63 tests (was 46; +17 added this pass)
Test files:
  - tests/lib/ai/json.test.ts       (11)
  - tests/lib/ai/schemas.test.ts    (10)
  - tests/lib/utils.test.ts         (21)
  - tests/lib/analytics.test.ts     (4)
  - tests/lib/settings-dto.test.ts  (5  — NEW: proves openaiApiKey never serialized)
  - tests/lib/validations.test.ts   (12 — NEW: enum/default/refine/IDOR-id contracts)
```

### Build

```
Command: npm run build
Status: ✅ PASSED — "✓ Compiled successfully", 18 routes
Note: no bcryptjs Edge warning emitted on this run.
```

### Format Check

```
Command: npx prettier --check .
Status: ⚠️ PARTIAL — files touched in this pass are formatted clean.
Pre-existing style issues remain in UNTOUCHED files (e.g. finance-client.tsx,
lib/ai/json.ts, lib/ai/providers/openai.ts, lib/validations/index.ts,
tests/lib/analytics.test.ts, FULLSTACK_ALIGNMENT_REPORT.md). format:check is not
in the enforced gate list; pre-existing issues left out of scope to avoid churn.
```

### npm audit

```
Command: npm audit
Status: ⚠️ 13 advisories (1 low, 4 moderate, 6 high, 2 critical)
All originate from next@14.2.21 and its transitive postcss. The only fix is
`npm audit fix --force` → next@16.2.9 (a two-major breaking upgrade).
Decision: DEFERRED — a framework migration is out of scope for a remediation pass.
```

### Browser QA (live, demo@studentos.ai, zero console errors)

```
Status: ✅ Non-AI paths verified live; AI generation = Needs Verification (no provider).
- Auth guard: unauthenticated /dashboard redirected away.
- Dashboard: seeded data renders (productivity 50, Net $619.00).
- Settings (ALIGN-MED-1): key field is write-only; dummy key saved then ABSENT
  from server-rendered HTML after full reload; save→"key saved"→Clear cycle works.
- Settings: "Test connection" fails gracefully ("Ollama not reachable ...").
- Notes (ALIGN-LOW-3): Course field renders, edits, persists across reload.
- Tasks + Reports (empty state) render without errors.
- Reports 6-section markdown render: Needs Verification (AI offline).
```

---

## Known Failures & Warnings (Non-Fatal)

- `npm audit` — 13 advisories in the next@14 chain (deferred; breaking-major fix only).
- `prettier --check` — pre-existing style issues in untouched files (out of scope).
- bcryptjs Edge Runtime warning may appear in some build runs (non-fatal).

## Needs Verification (requires a live AI provider)

- Planner generation, Note summarization, Flashcard generation, Quiz generation,
  Weekly report generation — none executable here (Ollama offline, no OpenAI key).
  Their graceful-failure UI was verified live.
