# ScreenCraft — Screenshot Editor

A drag-and-drop App Store screenshot editor that uses AI to analyze app screenshots and generate polished marketing slide decks with headlines, themes, and multi-locale translation.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/screenshot-editor run dev` — run the frontend (port 21706)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — provisioned via Replit AI Integrations (OpenAI)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Framer Motion, html-to-image, JSZip, react-rnd, dnd-kit
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)
- Payments: Stripe + stripe-replit-sync
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/screenshot-editor/` — React/Vite frontend (screenshot editor UI)
- `artifacts/api-server/` — Express API server (AI analyze, suggest, translate, upload, project save, Stripe)
- `lib/integrations-openai-ai-server/` — OpenAI SDK wrapper (server-side)
- `lib/db/src/schema/index.ts` — DB schema (sessions table for Stripe)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `artifacts/api-server/data/` — project.json persistence + uploads directory

## Architecture decisions

- AI endpoints (analyze, suggest, translate) call OpenAI via Replit AI Integrations proxy — no user API key needed.
- Screenshots are stored as content-addressed files (SHA-256 hash of image bytes) under `data/uploads/`.
- Project state is persisted server-side to `data/project.json` (single-user; extend with DB for multi-user).
- Stripe webhook handler is registered BEFORE `express.json()` to preserve raw body for signature verification.
- The `stripe-replit-sync` package syncs Stripe subscription data into a Postgres `stripe` schema for plan checks.

## Product

- Upload app screenshots and get an AI-generated 5-slide App Store screenshot deck plan (layout, headlines, theme).
- Edit slides: drag/resize device frames, add callouts, stickers, text overlays, gradient backgrounds, patterns.
- Translate all slide text into any language with one click.
- Export as ZIP of individual slide images.
- Pro plan via Stripe for advanced themes and features.

## User preferences

- Extracted from GitHub repo: https://github.com/indusairavoto-afk/Screen-Creatorjhjg87.git

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change.
- Stripe routes depend on `DATABASE_URL` and Stripe integration being connected.
- `AI_INTEGRATIONS_OPENAI_BASE_URL` / `AI_INTEGRATIONS_OPENAI_API_KEY` are auto-set by `setupReplitAIIntegrations` — do not set manually.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
