---
name: auth-security-expert
description: Use this skill whenever implementing or reviewing authentication, authorization, protected routes, user ownership checks, secrets, rate limiting, input validation, or Markdown security.
---

# Auth Security Expert Skill

## Related Claude Code Agent

Use this skill with the `auth-security-engineer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Protect StudentOS AI from data leaks, cross-user access, secret exposure, XSS, and abusive AI calls.

## When To Use This Skill

Use this skill whenever implementing or reviewing authentication, authorization, protected routes, user ownership checks, secrets, rate limiting, input validation, or Markdown security.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify protected assets and trust boundaries.
2. Verify auth/session handling server-side.
3. Check every DB operation for ownership enforcement.
4. Review validation, sanitization, and rate limiting.
5. Produce blocking fixes before non-blocking hardening.

## Quality Gates

- No record access by id alone.
- No secrets in client bundles or logs.
- Markdown rendering is sanitized.
- AI endpoints are authenticated and rate-conscious.
- Errors do not leak stack traces in production.

## Deliverables

- Security review
- Threat model
- Blocking findings
- Hardening checklist
- Verification steps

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
