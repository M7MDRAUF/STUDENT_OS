---
name: system-architecture-expert
description: Use this skill whenever designing or reviewing architecture, folder structure, module boundaries, server/client separation, data flow, auth integration, or OpenAI/Ollama integration for StudentOS AI.
---

# System Architecture Expert Skill

## Related Claude Code Agent

Use this skill with the `system-architect` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Create clean, secure, maintainable full-stack architecture for StudentOS AI.

## When To Use This Skill

Use this skill whenever designing or reviewing architecture, folder structure, module boundaries, server/client separation, data flow, auth integration, or OpenAI/Ollama integration for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Map the feature to application layers: UI, actions/routes, services, database, AI providers.
2. Define module boundaries and ownership.
3. Choose server actions versus route handlers deliberately.
4. Verify secrets stay server-side and user data is user-scoped.
5. Write an architecture decision with tradeoffs and implementation sequence.

## Quality Gates

- No client code imports server-only secrets or providers.
- Domain boundaries are clear.
- OpenAI/Ollama access goes through one provider interface.
- Auth and authorization are addressed.
- The plan minimizes overengineering while remaining production-grade.

## Deliverables

- Architecture plan
- Data flow diagram in Markdown
- Folder structure
- ADR
- Risk review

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
