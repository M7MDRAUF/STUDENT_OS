# StudentOS AI

> An all-in-one, AI-augmented operating system for students — tasks, planner, notes, flashcards, quizzes, habits, finance, and analytics in a single local-first app.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)](https://www.prisma.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#license)

---

## Screenshots

> Add screenshots to `docs/screenshots/` and link them here.

| Dashboard                        | Planner                        | Flashcards                        |
| -------------------------------- | ------------------------------ | --------------------------------- |
| `docs/screenshots/dashboard.png` | `docs/screenshots/planner.png` | `docs/screenshots/flashcards.png` |

---

## Features

**12 Modules**

- Auth (Credentials, hashed passwords)
- Dashboard (at-a-glance daily overview)
- Tasks (priorities, due dates, status)
- Planner (calendar + AI-generated daily plan)
- Notes (Markdown with AI summarization)
- Flashcards (decks with AI-generated cards)
- Quizzes (AI-authored MCQs with scoring)
- Habits (streaks and check-ins)
- Finance (income/expense tracking)
- Reports (weekly AI insights)
- Settings (AI provider, preferences)
- Analytics (Recharts visualizations)

**5 AI Features**

- Daily planner generation from open tasks
- Note summarization (bullet points + key terms)
- Flashcard generation from notes or topics
- Quiz generation with answer keys
- Weekly performance report

> **AI is optional.** When disabled or unavailable, AI features show an inline "AI not configured" message; every other module works fully.

---

## Tech Stack

| Layer      | Choice                                               |
| ---------- | ---------------------------------------------------- |
| Framework  | Next.js 14 (App Router, Server Actions)              |
| Language   | TypeScript (strict)                                  |
| Styling    | Tailwind CSS, Radix UI, shadcn-style primitives      |
| Database   | Prisma ORM + SQLite (`file:./dev.db`)                |
| Auth       | Auth.js v5 (Credentials provider)                    |
| Validation | Zod                                                  |
| Charts     | Recharts                                             |
| AI         | OpenAI SDK + Ollama (unified provider with fallback) |
| Testing    | Vitest + Testing Library                             |

---

## Quick Start

```bash
git clone <your-fork-url> studentos && cd studentos
npm install
cp .env.example .env   # then edit AUTH_SECRET
npx prisma db push && npm run db:seed
npm run dev
```

Open <http://localhost:3000>.

> **Demo credentials**
> Email: `demo@studentos.ai`
> Password: `password123`

---

## AI Configuration

StudentOS supports three AI modes, selected by `DEFAULT_AI_PROVIDER`:

### 1. OpenAI (cloud)

```env
DEFAULT_AI_PROVIDER="OPENAI"
OPENAI_API_KEY="sk-..."
DEFAULT_OPENAI_MODEL="gpt-4o-mini"
```

### 2. Ollama (local, private, free)

1. Install Ollama from <https://ollama.com/download>.
2. Pull a model:
   ```bash
   ollama pull llama3.1
   ```
3. Make sure Ollama is running (it auto-starts on most platforms):
   ```bash
   ollama serve
   ```
4. Set env:
   ```env
   DEFAULT_AI_PROVIDER="OLLAMA"
   DEFAULT_OLLAMA_BASE_URL="http://localhost:11434"
   DEFAULT_OLLAMA_MODEL="llama3.1"
   ```

### 3. Disabled

```env
DEFAULT_AI_PROVIDER="DISABLED"
```

All non-AI features remain fully functional. See [docs/AI_PROVIDERS.md](docs/AI_PROVIDERS.md) for details.

---

## Project Structure

```
studentos/
├─ app/
│  ├─ (auth)/              # Sign-in / sign-up routes
│  ├─ (dashboard)/         # Authenticated app shell + 11 module routes
│  ├─ api/                 # Route handlers (Auth.js)
│  ├─ layout.tsx
│  └─ page.tsx
├─ components/             # UI primitives + feature components
├─ lib/
│  ├─ ai/                  # Provider abstraction, prompts, schemas
│  ├─ validations/         # Zod schemas
│  ├─ analytics.ts
│  ├─ auth.ts
│  └─ db.ts
├─ prisma/                 # schema.prisma + seed.ts
└─ docs/                   # Architecture, setup, AI providers
```

---

## Scripts

| Command              | Purpose                                   |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Start Next.js dev server                  |
| `npm run build`      | Generate Prisma client + production build |
| `npm run start`      | Serve production build                    |
| `npm run lint`       | ESLint                                    |
| `npm run typecheck`  | TypeScript no-emit check                  |
| `npm run format`     | Prettier write                            |
| `npm run test`       | Vitest run (once)                         |
| `npm run test:watch` | Vitest watch mode                         |
| `npm run db:push`    | Sync Prisma schema to SQLite              |
| `npm run db:migrate` | Create + apply a migration                |
| `npm run db:seed`    | Seed demo user and sample data            |
| `npm run db:studio`  | Open Prisma Studio                        |

---

## Privacy & Security

- **Server-only AI calls.** API keys and provider clients never reach the browser.
- **User-scoped queries.** Every mutation enforces ownership via `updateMany({ where: { id, userId } })` / equivalent.
- **No plaintext secrets.** Passwords are hashed with bcrypt; secrets stay in `.env` (gitignored).
- **Local-first.** Default stack runs entirely on your machine (SQLite + Ollama).
- **Input validation.** Zod schemas validate every server action payload.

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Local Setup](docs/SETUP.md)
- [AI Providers](docs/AI_PROVIDERS.md)

---

## License

MIT — see [LICENSE](LICENSE) (or use the MIT text of your choice).
