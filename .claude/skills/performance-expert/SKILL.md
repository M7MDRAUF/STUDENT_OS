---
name: performance-expert
description: Use this skill whenever reviewing load time, database query performance, bundle size, rendering performance, chart performance, AI latency, caching, pagination, or slow pages.
---

# Performance Expert Skill

## Related Claude Code Agent

Use this skill with the `performance-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Keep StudentOS AI fast and responsive without premature overengineering.

## When To Use This Skill

Use this skill whenever reviewing load time, database query performance, bundle size, rendering performance, chart performance, AI latency, caching, pagination, or slow pages.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify the slow path or likely bottleneck.
2. Inspect data fetching and query shape.
3. Review client/server rendering boundaries.
4. Optimize with pagination, indexes, lazy loading, or caching where justified.
5. Define verification steps and metrics.

## Quality Gates

- No obvious N+1 queries.
- Large lists are paginated or filtered.
- Dashboard fetches only needed data.
- AI latency has loading/progress UX.
- Optimizations are measurable.

## Deliverables

- Performance review
- Query optimization plan
- Frontend optimization plan
- Latency handling plan
- Verification commands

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
