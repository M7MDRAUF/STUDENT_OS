# Local Setup

## Prerequisites

- **Node.js 18+** (20 LTS recommended) — <https://nodejs.org>
- **npm 9+** (ships with Node)
- **Git**
- _(Optional, for local AI)_ **Ollama** — <https://ollama.com/download>

Check versions:

```bash
node -v
npm -v
```

## 1. Clone & Install

```bash
git clone <your-fork-url> studentos
cd studentos
npm install
```

`postinstall` runs `prisma generate` automatically.

## 2. Environment Variables

```bash
cp .env.example .env
```

Open `.env` and set each variable:

| Variable                  | Required        | Notes                                                |
| ------------------------- | --------------- | ---------------------------------------------------- |
| `DATABASE_URL`            | Yes             | Defaults to `file:./dev.db`. SQLite needs no server. |
| `AUTH_SECRET`             | Yes             | Generate with `openssl rand -base64 32`.             |
| `NEXTAUTH_URL`            | Yes             | `http://localhost:3000` for dev.                     |
| `OPENAI_API_KEY`          | If using OpenAI | Server-only; never sent to the browser.              |
| `DEFAULT_AI_PROVIDER`     | Yes             | `OPENAI` / `OLLAMA` / `DISABLED`.                    |
| `DEFAULT_OPENAI_MODEL`    | Optional        | e.g. `gpt-4o-mini`.                                  |
| `DEFAULT_OLLAMA_BASE_URL` | Optional        | `http://localhost:11434`.                            |
| `DEFAULT_OLLAMA_MODEL`    | Optional        | `llama3.1` recommended.                              |

## 3. Database

```bash
npx prisma db push    # create SQLite schema
npm run db:seed       # create demo user + sample data
```

The seed creates:

- Email: `demo@studentos.ai`
- Password: `password123`

Use `npm run db:studio` to inspect tables.

## 4. Run

```bash
npm run dev
```

Visit <http://localhost:3000>, sign in with the demo credentials.

## 5. Install Ollama (per OS)

### macOS

```bash
brew install ollama
ollama pull llama3.1
ollama serve   # usually auto-starts via the menubar app
```

### Windows

1. Download the installer from <https://ollama.com/download/windows>.
2. After install, open a terminal:
   ```powershell
   ollama pull llama3.1
   ```
3. Ollama runs as a background service on `http://localhost:11434`.

### Linux

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama pull llama3.1
ollama serve
```

Verify:

```bash
curl http://localhost:11434/api/tags
```

## Troubleshooting

**Port 3000 already in use**

```bash
PORT=3001 npm run dev
```

**`prisma migrate` vs `db push`**

- Use `npm run db:push` for fast local iteration on SQLite.
- Use `npm run db:migrate -- --name <change>` when you want a versioned migration history (recommended before sharing schema changes).

**Ollama: "model not found"**

```bash
ollama pull llama3.1
ollama list   # confirm it's present
```

Ensure `DEFAULT_OLLAMA_MODEL` matches a model returned by `ollama list`.

**`AUTH_SECRET` missing / decryption errors**

Set a stable secret in `.env` and restart `npm run dev`. Do not rotate it between runs or existing sessions become invalid.

**SQLite locked**

Close any open `prisma studio` window or other process holding `dev.db`.

**Type errors after pulling new code**

```bash
npx prisma generate
npm run typecheck
```
