# Sireta

Financial security risk co-pilot and P2P mule-ring visualizer for the International Olympiad on Financial Security (IOFS 2026).

Paste a suspicious message, get a Risk Passport, then inspect the mule graph. There is no login. Cases save to Neon when `DATABASE_URL` is set; otherwise they stay in this browser plus five seeded examples. Groq is optional — the deterministic engine always runs.

## Layout

This repo is one Next.js app split into four workspace packages:

```
sireta/
  frontend/     # Next.js UI (pages, components, styles, public, thin API route wrappers)
  backend/      # Analyze / verify / cases business logic used by those routes
  database/     # Prisma schema, migrations, and the Prisma client helper
  ai/           # Groq, Whisper, scoring-engine, AML guardrail, P2P parser, acoustic, templates, samples
```

`npm run dev` still starts the same app from the repo root.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Keep `.env` at the **repo root** (not inside `frontend/`). Next.js and Prisma both load it from there. **Do not commit `.env`.**

## Optional environment variables

Copy `.env.example` to `.env`. **Do not commit `.env`.**

| Variable | What it unlocks | Without it |
| --- | --- | --- |
| `GROQ_API_KEY` | Llama 3.3 “Why it matters” copy and Whisper voice transcription | Template explanations; in-browser acoustic stress still works |
| `DATABASE_URL` | Saved cases in Neon Postgres | localStorage + seeded cases |

Get a Groq key at [console.groq.com](https://console.groq.com). Get a Neon connection string from your Neon project, then:

```bash
npm run db:migrate
```

Settings (`/settings`) shows whether each service is configured. It never stores API keys in the browser.

## Workspace scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server (`frontend`) |
| `npm run build` | Production build (`frontend`) |
| `npm run db:generate` | Generate the Prisma client (`database`) |
| `npm run db:migrate` | Apply Prisma migrations (`database`) |

## Routes

- `/` — landing (EN / RU / AM)
- `/analyze` — Describe → Analyze → Verify → Decide
- `/verify` — identity, recipient, link, and context checks (URLs are parsed, never fetched)
- `/cases`, `/reports`, `/how-it-works`, `/settings`
