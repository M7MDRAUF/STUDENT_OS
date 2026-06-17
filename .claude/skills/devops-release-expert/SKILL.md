---
name: devops-release-expert
description: Use this skill whenever setting up local development, environment variables, Docker Compose, CI checks, build scripts, deployment guidance, release readiness, or runbooks for StudentOS AI.
---

# DevOps Release Expert Skill

## Related Claude Code Agent

Use this skill with the `devops-release-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Make StudentOS AI easy to run, verify, deploy, and release.

## When To Use This Skill

Use this skill whenever setting up local development, environment variables, Docker Compose, CI checks, build scripts, deployment guidance, release readiness, or runbooks for StudentOS AI.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify runtime dependencies and env vars.
2. Create reproducible local setup steps.
3. Define database migration and seed workflow.
4. Define CI quality gates.
5. Write release and deployment checklist.

## Quality Gates

- A new developer can run the app from README.
- .env.example is complete and safe.
- Build, lint, typecheck, tests are documented.
- Database setup is reproducible.
- OpenAI and Ollama setup are documented separately.

## Deliverables

- Local setup guide
- .env.example review
- Docker/DB plan
- CI command list
- Release checklist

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
