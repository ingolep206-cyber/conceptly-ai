# Conceptly AI

A responsive AI concept explainer built with Next.js, TypeScript, Tailwind CSS, Zod, and the Gemini API.

## Features

- Topic input with beginner, intermediate, and advanced levels
- Optional subject context and example topic chips
- Structured explanations and interactive quizzes
- Loading, validation, retry, and provider error states
- Copy, explain-more-simply, and another-example actions
- Server-only AI API key handling
- Mock explanations when no API key is configured

## Local setup

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Without `AI_PROVIDER_API_KEY`, the app uses a local mock explanation so the MVP can be reviewed immediately. Add a Gemini key and optionally set `AI_MODEL` to use the live provider.

## Environment variables

- `AI_PROVIDER_API_KEY`: Server-only Gemini API key
- `AI_MODEL`: Optional model name, defaults to `gemini-2.5-flash`

Never use `NEXT_PUBLIC_` for the provider key.

## Commands

```bash
npm run dev
npm run lint
npm run build
npm start
```

## Deployment

Push to GitHub and import the repository into Vercel. Set `AI_PROVIDER_API_KEY` and `AI_MODEL` in Vercel environment settings, then build and test the production endpoint.

## Current limitations

- Accounts and saved history are not enabled in the MVP.
- AI output can be incorrect or incomplete and should be checked against trusted course material.
