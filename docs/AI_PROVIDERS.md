# AI Providers

StudentOS AI is built on a unified provider abstraction (`lib/ai/factory.ts`). You can switch providers at any time without code changes — either by editing `.env` defaults or by updating per-user preferences in **Settings**.

## Provider Matrix

| Provider     | Cost          | Privacy    | Setup                | Best for                   |
| ------------ | ------------- | ---------- | -------------------- | -------------------------- |
| **OpenAI**   | Pay-per-token | Cloud      | API key              | Highest quality, fastest   |
| **Ollama**   | Free          | 100% local | Install + pull model | Privacy, offline use       |
| **Disabled** | Free          | N/A        | None                 | Demos, AI-free deployments |

## Switching Providers

### Global default (new users + fallback)

Edit `.env`:

```env
DEFAULT_AI_PROVIDER="OLLAMA"   # OPENAI | OLLAMA | DISABLED
```

Restart `npm run dev`.

### Per user

Sign in → **Settings → AI Provider**. Choose provider, model, and (for Ollama) base URL. Saved values override the defaults for that user.

## OpenAI

**Requires**

- `OPENAI_API_KEY` in `.env`
- A model name (default `gpt-4o-mini`)

**Behavior**

- Calls `chat.completions.create` with `response_format: { type: 'json_object' }` for structured features (flashcards, quizzes, planner, weekly report).
- All calls are made server-side from Server Actions; the key never reaches the browser bundle.

**Get a key:** <https://platform.openai.com/api-keys>

## Ollama

**Requires**

- Local Ollama install (<https://ollama.com>)
- A pulled model: `ollama pull llama3.1`
- `DEFAULT_OLLAMA_BASE_URL` (default `http://localhost:11434`)
- `DEFAULT_OLLAMA_MODEL` (default `llama3.1`)

**Behavior**

- Posts to `${baseUrl}/api/chat` with `format: 'json'`.
- Output passes through `lib/ai/json.ts` (fence stripping + balanced-bracket extraction + one repair retry) before Zod validation.
- Larger models (`llama3.1:70b`, `qwen2.5:14b`) yield better quizzes if your hardware allows.

**Verify Ollama is reachable:**

```bash
curl http://localhost:11434/api/tags
```

## Disabled Mode

Set:

```env
DEFAULT_AI_PROVIDER="DISABLED"
```

Or pick **Disabled** in Settings.

### Graceful Degradation

When AI is disabled, the provider factory returns a `DisabledClient` whose methods throw a typed `AiDisabledError`. Each AI-powered surface catches that error and renders an inline notice instead of crashing:

| Feature                       | Disabled UX                                                                  |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Planner — Generate Daily Plan | Button shows "AI not configured" tooltip; manual planning still works.       |
| Notes — Summarize             | Banner: _"Enable an AI provider in Settings to summarize notes."_            |
| Flashcards — Generate         | Generation form hidden; manual card creation unaffected.                     |
| Quizzes — Generate            | Generation form hidden; manually authored quizzes remain.                    |
| Reports — Weekly Insights     | Statistics still compute; the AI commentary block shows the disabled notice. |

Every non-AI module (Tasks, Habits, Finance, Analytics, etc.) is **fully functional** in Disabled mode.

## Choosing a Model

| Use case       | Suggested OpenAI | Suggested Ollama              |
| -------------- | ---------------- | ----------------------------- |
| Cheap + fast   | `gpt-4o-mini`    | `llama3.1` (8B)               |
| Higher quality | `gpt-4o`         | `llama3.1:70b`, `qwen2.5:14b` |
| Smallest local | —                | `phi3:mini`                   |

## Troubleshooting

- **"AI not configured" everywhere despite a key set** — confirm `DEFAULT_AI_PROVIDER` matches the provider you configured, and that per-user Settings haven't overridden it.
- **Ollama timeouts** — first call on a cold model can take 10–30s while it loads into RAM. Subsequent calls are fast.
- **Malformed JSON errors** — switch to a stronger model, or shorten the source input (e.g. summarize fewer notes at once).
