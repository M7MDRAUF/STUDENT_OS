---
name: analytics-data-expert
description: Use this skill whenever implementing productivity score, habit streaks, finance summaries, task metrics, study activity metrics, chart datasets, analytics services, or aggregation logic.
---

# Analytics Data Expert Skill

## Related Claude Code Agent

Use this skill with the `analytics-data-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Convert StudentOS AI user activity into accurate, explainable, chart-ready analytics.

## When To Use This Skill

Use this skill whenever implementing productivity score, habit streaks, finance summaries, task metrics, study activity metrics, chart datasets, analytics services, or aggregation logic.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Define metric purpose and source records.
2. Specify formula and date range.
3. Handle empty data and edge cases.
4. Implement server-side aggregation where practical.
5. Create chart-ready data and tests.

## Quality Gates

- Scores are clamped 0–100.
- No division by zero.
- Empty states are explicit.
- Date ranges are consistent.
- Chart data is stable and typed.

## Deliverables

- Metric specification
- Formula definitions
- Aggregation service plan
- Chart data shapes
- Unit tests

## Execution Rules

- Start by identifying the exact scope of the request.
- Check existing project files before proposing large changes.
- Prefer incremental implementation steps.
- Make assumptions explicit.
- Keep outputs actionable for Claude Code.
- If coding is required, include exact files and verification commands.
- If reviewing, separate blocking issues from improvements.

## StudentOS AI Global Constraints

- Always align with `StudentOS_AI_PRD_SDD.md` when it exists.
- Prefer production-grade simplicity over unnecessary architecture.
- Do not hardcode secrets.
- Do not expose server-only code to the browser.
- Preserve OpenAI and Ollama as interchangeable AI providers.
- Enforce user data isolation.
- Add or update tests when behavior changes.

## Standard Response Template

```md
# Result

## What I Did / Recommend

## Files To Create Or Change

## Implementation Steps

## Acceptance Criteria

## Risks / Edge Cases

## Tests / Verification

## Next Action
```

## Stop Conditions

Stop and ask for clarification only when:

- Required product behavior conflicts with the PRD/SDD.
- A destructive operation could delete user data or secrets.
- A security decision requires explicit owner approval.
  Otherwise, make the best production-grade assumption and document it.
