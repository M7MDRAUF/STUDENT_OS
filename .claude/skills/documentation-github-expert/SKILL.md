---
name: documentation-github-expert
description: Use this skill whenever writing README, setup docs, GitHub description, repo topics, screenshots guidance, architecture docs, contribution docs, or portfolio polish for StudentOS AI.
---

# Documentation GitHub Expert Skill

## Related Claude Code Agent

Use this skill with the `documentation-github-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Make StudentOS AI look professional, understandable, and impressive on GitHub.

## When To Use This Skill

Use this skill whenever writing README, setup docs, GitHub description, repo topics, screenshots guidance, architecture docs, contribution docs, or portfolio polish for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify target reader: recruiter, developer, student, or contributor.
2. Explain value proposition in under 30 seconds.
3. Document setup and AI providers clearly.
4. Add architecture, screenshots, roadmap, and limitations.
5. Polish wording for credibility without hype.

## Quality Gates

- README has clear quickstart.
- OpenAI and Ollama setup are separate and clear.
- Architecture diagram is included.
- Features match actual implementation.
- Portfolio presentation is professional.

## Deliverables

- README draft
- Architecture docs
- Setup docs
- GitHub topics
- Roadmap
- Screenshot checklist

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
