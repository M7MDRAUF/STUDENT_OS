---
name: qa-testing-expert
description: Use this skill whenever planning or writing tests, creating mocked AI providers, validating flows, preventing regressions, or defining test coverage for StudentOS AI.
---

# QA Testing Expert Skill

## Related Claude Code Agent

Use this skill with the `qa-test-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Prove StudentOS AI works through unit, component, integration, and E2E tests.

## When To Use This Skill

Use this skill whenever planning or writing tests, creating mocked AI providers, validating flows, preventing regressions, or defining test coverage for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify critical behavior and risk.
2. Choose unit/component/E2E coverage level.
3. Mock OpenAI/Ollama providers by default.
4. Write tests for success and failure paths.
5. Run tests, typecheck, lint, and document remaining gaps.

## Quality Gates

- Tests do not call real AI in CI.
- Security boundaries are tested.
- Critical formulas have unit tests.
- Core user journeys have E2E tests.
- Tests are deterministic.

## Deliverables

- Test plan
- Unit tests
- Component tests
- E2E tests
- Mocking strategy
- Coverage gap list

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
