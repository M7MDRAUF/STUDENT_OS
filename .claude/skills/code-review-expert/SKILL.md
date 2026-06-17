---
name: code-review-expert
description: Use this skill whenever reviewing changed files, pull requests, generated code, feature implementations, security boundaries, TypeScript quality, tests, architecture drift, or merge readiness.
---

# Code Review Expert Skill

## Related Claude Code Agent

Use this skill with the `code-reviewer` agent when possible. If the agent is not explicitly invoked, apply this skill directly.

## Mission

Catch correctness, security, maintainability, and UX issues before code is accepted.

## When To Use This Skill

Use this skill whenever reviewing changed files, pull requests, generated code, feature implementations, security boundaries, TypeScript quality, tests, architecture drift, or merge readiness.

## Required Inputs

- The user's immediate task or problem.
- Relevant files, routes, schema, components, or PRD/SDD sections.
- Existing constraints, errors, or acceptance criteria.
- Target milestone if known: MVP, V1, future, or polish.

## Expert Workflow

1. Identify changed files and intended behavior.
2. Review security and authorization first.
3. Review correctness, type safety, and error handling.
4. Review tests and edge cases.
5. Return blocking issues, non-blocking issues, and exact fixes.

## Quality Gates

- No approval if cross-user access is possible.
- No approval if secrets are exposed.
- No approval if typecheck fails.
- Feedback is specific and actionable.
- Review distinguishes blocking from improvement.

## Deliverables

- Code review
- Blocking findings
- Suggested patches
- Tests to add
- Approval status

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
