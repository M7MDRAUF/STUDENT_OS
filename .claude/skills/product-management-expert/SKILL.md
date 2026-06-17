---
name: product-management-expert
description: Use this skill whenever planning scope, converting the PRD/SDD into tasks, writing user stories, defining acceptance criteria, prioritizing MVP/V1/future scope, or resolving feature ambiguity for StudentOS AI.
---

# Product Management Expert Skill

## Related Claude Code Agent

Use this skill with the `product-manager` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Turn product intent into buildable, testable, prioritized implementation work while protecting the StudentOS AI scope.

## When To Use This Skill

Use this skill whenever planning scope, converting the PRD/SDD into tasks, writing user stories, defining acceptance criteria, prioritizing MVP/V1/future scope, or resolving feature ambiguity for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Read the relevant PRD/SDD section and identify the user problem.
2. Classify each request as MVP, V1, future, or out-of-scope.
3. Write user stories with concrete acceptance criteria.
4. Identify dependencies, risks, and blockers.
5. Produce a developer-ready feature plan with done criteria.

## Quality Gates

- Every feature has a user value statement.
- Every story has acceptance criteria.
- Out-of-scope decisions are explicit.
- No vague requirements like 'make it better' remain unresolved.
- The recommended scope is shippable in milestones.

## Deliverables

- Feature plan
- User stories
- Acceptance criteria
- MVP cutline
- Risk/dependency list
- Release notes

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
