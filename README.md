# SigmaGPT
A React and Express chat app using Groq for replies. The public demo keeps
up to 50 conversations in the current tab's session storage.

## Run locally

Use Node 22.14 or newer. Put GROQ_API_KEY in Backend/.env and run from the repository root:

```sh
npm ci --prefix Backend
npm ci --prefix Frontend
npm run build --prefix Frontend
npm run demo --prefix Backend
```

Open http://localhost:8080. For Vite development, run
`npm run dev --prefix Frontend` alongside the backend.

## Deploy

[Deploy on Render](https://render.com/deploy?repo=https://github.com/Arvindkpandit/SigmaGPT-ai)
using render.yaml. Enter GROQ_API_KEY in Render's secret field.
Check /api/health and send a test prompt after deployment.
Request limits apply per server instance. Use a dedicated demo key with a provider quota.

## Optional MongoDB history

Set MONGODB_URI and HISTORY_MODE=mongo and use `npm start --prefix Backend`.
This mode requires a reachable database. History is scoped to a random browser
token stored in local storage. Clearing it loses access to saved conversations.
Older threads without an owner are left untouched and hidden.
