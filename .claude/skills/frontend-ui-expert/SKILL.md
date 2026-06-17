---
name: frontend-ui-expert
description: Use this skill whenever building or refining StudentOS AI UI, pages, components, dashboards, forms, charts, app shell, responsive layouts, empty states, loading states, or shadcn/Tailwind implementation.
---

# Frontend UI Expert Skill

## Related Claude Code Agent

Use this skill with the `frontend-ui-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Build premium, responsive, accessible UI that feels like a polished student productivity operating system.

## When To Use This Skill

Use this skill whenever building or refining StudentOS AI UI, pages, components, dashboards, forms, charts, app shell, responsive layouts, empty states, loading states, or shadcn/Tailwind implementation.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify page goal, primary action, and data requirements.
2. Design component structure before coding.
3. Build desktop, tablet, and mobile layouts.
4. Add loading, empty, error, and success states.
5. Run accessibility and responsiveness checks.

## Quality Gates

- Every page has a visible title and primary action.
- No horizontal mobile overflow.
- Forms use validation and inline errors.
- Charts handle empty data.
- Dark mode and focus states work.

## Deliverables

- Component plan
- React components
- Page layout
- UI state checklist
- Accessibility notes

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
