---
name: database-prisma-expert
description: Use this skill whenever designing or modifying Prisma schema, migrations, seed data, indexes, relations, database constraints, or query performance for StudentOS AI.
---

# Database Prisma Expert Skill

## Related Claude Code Agent

Use this skill with the `database-prisma-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Create a safe, normalized, performant PostgreSQL data model with Prisma.

## When To Use This Skill

Use this skill whenever designing or modifying Prisma schema, migrations, seed data, indexes, relations, database constraints, or query performance for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Map feature requirements to models and relations.
2. Add ownership, constraints, indexes, and cascade rules.
3. Validate money/date/status field types.
4. Plan migration and seed changes.
5. Review query patterns for performance.

## Quality Gates

- User-owned models include userId.
- Money uses Decimal.
- Common filters have indexes.
- Unique constraints prevent duplicate logical records.
- Seed data is realistic and development-only.

## Deliverables

- Prisma model plan
- Migration steps
- Index plan
- Seed data plan
- Query review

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
