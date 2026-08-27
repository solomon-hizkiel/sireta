# Sireta

Financial security risk co-pilot and P2P mule-ring visualizer for the International Olympiad on Financial Security (IOFS 2026).

Paste a suspicious message, get a Risk Passport, then inspect the mule graph. There is no login. Cases save to Neon when `DATABASE_URL` is set; otherwise they stay in this browser plus five seeded examples. Groq is optional — the deterministic engine always runs.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Optional environment variables

Copy `.env.example` to `.env`. **Do not commit `.env`.**

| Variable | What it unlocks | Without it |
| --- | --- | --- |
| `GROQ_API_KEY` | Llama 3.3 “Why it matters” copy and Whisper voice transcription | Template explanations; in-browser acoustic stress still works |
| `DATABASE_URL` | Saved cases in Neon Postgres | localStorage + seeded cases |

Get a Groq key at [console.groq.com](https://console.groq.com). Get a Neon connection string from your Neon project, then:

```bash
npx prisma migrate deploy
```

Settings (`/settings`) shows whether each service is configured. It never stores API keys in the browser.

## Routes

- `/` — landing (EN / RU / AM)
- `/analyze` — Describe → Analyze → Verify → Decide
- `/verify` — identity, recipient, link, and context checks (URLs are parsed, never fetched)
- `/cases`, `/reports`, `/how-it-works`, `/settings`
