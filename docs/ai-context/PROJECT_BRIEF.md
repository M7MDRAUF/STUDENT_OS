# Project Brief — StudentOS AI

## One-Sentence Summary

An AI-powered student life dashboard that helps students manage tasks, track habits, study with flashcards/quizzes, monitor finances, and generate AI study plans — all in one web app.

---

## Product Goal

Replace the fragmented collection of student tools (Notion, spreadsheets, Anki, budgeting apps) with a single unified platform that uses local or cloud AI to generate personalized daily plans, summarize notes, create flashcards, and produce weekly progress reports.

---

## Target Users

- University and college students managing coursework, deadlines, and budgets
- Students who want AI-assisted study tools but value privacy (Ollama local mode)
- Developers using this as a portfolio project demonstrating full-stack AI integration

---

## Core Modules (12)

| Module     | Description                                               |
| ---------- | --------------------------------------------------------- |
| Auth       | Sign-up/sign-in with Credentials + bcrypt                 |
| Dashboard  | Overview: productivity score, today's tasks/habits, spend |
| Tasks      | CRUD tasks with priority, status, due dates, course tags  |
| Planner    | AI-generated daily time-block schedule                    |
| Notes      | Markdown notes with AI summarization                      |
| Flashcards | Spaced-repetition review (SM-2 approximation)             |
| Quizzes    | AI-generated quizzes from notes, graded attempts          |
| Habits     | Daily habit tracking with streak and 14-day grid          |
| Finance    | Transaction ledger + budget progress                      |
| Reports    | AI weekly progress report                                 |
| Analytics  | Productivity score charts and trends                      |
| Settings   | AI provider config (OpenAI/Ollama/Disabled), preferences  |

---

## AI Provider Strategy

Three selectable providers per user (stored in `UserSettings`):

- **OpenAI** — cloud, requires `OPENAI_API_KEY` env var
- **Ollama** — local, privacy-preserving, default model `llama3.1`
- **Disabled** — all AI features show graceful "not configured" messages

Provider selection is user-configurable in Settings. The unified factory (`lib/ai/factory.ts`) returns the correct client.

---

## Privacy And Security Position

- AI calls are server-side only — API keys never reach the browser
- All DB queries are scoped by `userId` — no cross-user data leakage
- Ollama mode never contacts OpenAI
- Passwords hashed with bcryptjs, never returned in API responses
- SQLite database is local — no cloud DB required for development

---

## Non-Goals

- Native mobile app (web-only, responsive)
- Multi-tenant SaaS billing
- Real-time collaboration
- LMS/calendar integration (planned, not implemented)
- Production deployment automation (documented but not scripted)

---

## Success Criteria

- All 12 modules functional with CRUD and AI features
- AI features degrade gracefully when provider is disabled or offline
- Lint clean, typecheck clean, tests pass, build passes
- Demo user can be seeded with one command
- New developer can start locally in under 5 minutes
