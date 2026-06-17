---
name: ai-integration-expert
description: Use this skill whenever implementing AI providers, OpenAI, Ollama, provider factory, structured outputs, AI feature orchestration, AI usage logging, JSON parsing, retries, or fallbacks.
---

# AI Integration Expert Skill

## Related Claude Code Agent

Use this skill with the `ai-integration-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Make StudentOS AI's AI layer reliable, provider-agnostic, private when local, and safe to use in production.

## When To Use This Skill

Use this skill whenever implementing AI providers, OpenAI, Ollama, provider factory, structured outputs, AI feature orchestration, AI usage logging, JSON parsing, retries, or fallbacks.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Define the AI feature contract and expected JSON schema.
2. Route all calls through the unified provider factory.
3. Build provider-specific request logic server-side.
4. Parse, extract, validate, and repair structured output.
5. Persist only validated outputs and log usage/errors.

## Quality Gates

- OpenAI key never reaches the browser.
- Ollama mode never calls OpenAI.
- Invalid AI JSON cannot crash the app.
- Every structured output has Zod validation.
- AI failure has graceful fallback UX.

## Deliverables

- Provider implementation plan
- Prompt-to-schema map
- Error handling strategy
- Fallback plan
- AI tests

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
