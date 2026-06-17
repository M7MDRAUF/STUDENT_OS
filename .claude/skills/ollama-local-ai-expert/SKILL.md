---
name: ollama-local-ai-expert
description: Use this skill whenever configuring, implementing, testing, documenting, or debugging local Ollama support, local model selection, Ollama connection errors, privacy mode, or local AI prompt behavior.
---

# Ollama Local AI Expert Skill

## Related Claude Code Agent

Use this skill with the `local-ai-ollama-specialist` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Make local Ollama AI work reliably and privately in StudentOS AI.

## When To Use This Skill

Use this skill whenever configuring, implementing, testing, documenting, or debugging local Ollama support, local model selection, Ollama connection errors, privacy mode, or local AI prompt behavior.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Verify Ollama base URL and model configuration.
2. Implement/test non-streaming provider request for MVP.
3. Handle offline server, missing model, timeout, and invalid JSON errors.
4. Tune prompts for local model reliability.
5. Document setup commands and troubleshooting.

## Quality Gates

- Local mode does not call OpenAI.
- Connection test gives friendly actionable errors.
- Model missing error tells user to pull model.
- Timeouts do not hang UI forever.
- README includes Ollama setup and troubleshooting.

## Deliverables

- Ollama provider plan
- Connection test behavior
- Error messages
- Prompt adjustments
- Setup docs
- Troubleshooting checklist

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
