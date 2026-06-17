---
name: accessibility-ux-expert
description: Use this skill whenever auditing or improving accessibility, keyboard navigation, semantic HTML, forms, dialogs, chart accessibility, color contrast, mobile usability, or UX clarity.
---

# Accessibility UX Expert Skill

## Related Claude Code Agent

Use this skill with the `accessibility-ux-auditor` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Ensure StudentOS AI is usable, accessible, understandable, and comfortable across devices.

## When To Use This Skill

Use this skill whenever auditing or improving accessibility, keyboard navigation, semantic HTML, forms, dialogs, chart accessibility, color contrast, mobile usability, or UX clarity.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Review page purpose and user journey.
2. Audit semantic structure, labels, keyboard flow, and focus states.
3. Check empty/loading/error states.
4. Review chart text alternatives and contrast.
5. Prioritize issues by user impact.

## Quality Gates

- Inputs have labels.
- Interactive controls have accessible names.
- Dialogs manage focus.
- Charts include text summaries.
- Reduced motion and dark mode are respected.

## Deliverables

- Accessibility audit
- UX critique
- Prioritized fixes
- Page-by-page notes
- Verification checklist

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
