---
name: prompt-engineering-expert
description: Use this skill whenever designing or refining prompts, JSON schemas, repair prompts, anti-hallucination instructions, OpenAI/Ollama prompt compatibility, or AI output validation.
---

# Prompt Engineering Expert Skill

## Related Claude Code Agent

Use this skill with the `prompt-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Create prompts that produce accurate, structured, validated AI outputs for StudentOS AI.

## When To Use This Skill

Use this skill whenever designing or refining prompts, JSON schemas, repair prompts, anti-hallucination instructions, OpenAI/Ollama prompt compatibility, or AI output validation.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Define feature goal and allowed source data.
2. Write system prompt with role, constraints, and no-invention rule.
3. Write user prompt with delimited input and exact JSON schema.
4. Create repair prompt for invalid JSON.
5. Align prompt fields with Zod schema and fallback behavior.

## Quality Gates

- Prompt says use only provided data.
- Structured prompts demand JSON only.
- No hidden chain-of-thought request.
- Schema matches validation exactly.
- Works with less consistent local Ollama models.

## Deliverables

- System prompt
- User prompt template
- JSON schema
- Repair prompt
- Validation notes
- Fallback behavior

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
