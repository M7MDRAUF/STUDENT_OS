---
name: backend-api-expert
description: Use this skill whenever implementing server actions, API routes, domain services, validation schemas, mutation logic, authorization checks, or backend business logic for StudentOS AI.
---

# Backend API Expert Skill

## Related Claude Code Agent

Use this skill with the `backend-api-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Implement secure, typed, validated backend operations for all StudentOS AI domains.

## When To Use This Skill

Use this skill whenever implementing server actions, API routes, domain services, validation schemas, mutation logic, authorization checks, or backend business logic for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Define input/output types and Zod schemas.
2. Verify authentication and derive userId server-side.
3. Implement domain service with user-scoped Prisma queries.
4. Add error mapping and friendly messages.
5. Add tests for success, validation failure, and unauthorized access.

## Quality Gates

- Never trust client-provided userId.
- Every mutation validates input.
- Every user-owned query includes userId.
- Multi-record writes use transactions.
- Server-only logic stays out of client components.

## Deliverables

- Server action/API plan
- Zod schemas
- Service functions
- Error handling map
- Test checklist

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
