# Ancher AI Prompt Library

Ancher is an English-first, source-attributed Prompt Library for AI video, product imagery, landing pages, 3D and creator-commerce workflows. It combines verified search intent, current source evidence, reviewed Prompt provenance, multilingual editorial management and an open public release contract.

This working directory contains:

- a Luxury Serif public prototype and deterministic SEO preview pages;
- Payload CMS 3.88 + PostgreSQL with localization, review, versions and audit state;
- an official X API v2 ingestion core and private Payload/PostgreSQL integration;
- a deterministic public projection schema/exporter;
- GitHub governance, CI and Cloudflare Workers Static Assets configuration.

The public repository is [ziyetsui/ancher-prompt-library](https://github.com/ziyetsui/ancher-prompt-library). Protected `main` requires the repository validation workflow, linear history and resolved review conversations; force-push and branch deletion are disabled. No official `X_BEARER_TOKEN` is configured. The user-authorized Twitter241 credential was used only for a redacted capability preflight, which returned the provider's monthly-quota HTTP 429 and triggered no collection run.

The safe fixture frontend is live at [ancher.us](https://ancher.us) on Worker release `3455e1bf6f34ff85360f722eb0fd3d221a355b75`. It displays ten source-linked public X posts through the official widget without copying their media into Git or Ancher storage. Because the reviewed public projection is still empty, the fixture and generated preview pages deliberately remain `noindex,follow`.

## Architecture

```text
SEMrush intent + X API discovery
              │
              ▼
private Payload / PostgreSQL
evidence · rights · translation · review · versions
              │ approved public projection only
              ▼
data-only Git pull request → protected main SHA
              │
              ▼
existing Cloudflare Worker `ancher-us-site`
Static Assets · ancher.us · www → root canonical
```

Git never contains bearer tokens, raw API responses, private rights/review evidence or unapproved third-party media. Computer Use/browser HTML is not a production ingestion fallback.

## Run the public prototype

```bash
pnpm build:web
python3 -m http.server 4174 --directory prototype
```

Open:

- `http://localhost:4174/` — interactive home and Gallery fixture.
- `http://localhost:4174/prompts/ai-video-prompts/` — SEO intent-page preview.
- `http://localhost:4174/prompts/product-photography-prompts/`.
- `http://localhost:4174/prompts/landing-page-prompts/`.
- `http://localhost:4174/outcomes/tiktok-shop-ugc/`.

Generated collection/model/detail pages remain `noindex` while their reviewed inventory and public-data gates are incomplete. `pnpm build:web` validates the public projection, regenerates fixture previews when safe and only materializes indexable `/library` and `/p/*` pages for a released manifest.

## Run Payload and PostgreSQL

```bash
cp .env.example .env
docker compose up -d postgres
pnpm install
pnpm --filter @ancher/cms migrate
pnpm --filter @ancher/cms dev
```

Use a unique `PAYLOAD_SECRET` and local database password. `X_BEARER_TOKEN` is optional and server-only; leaving it empty keeps live ingestion fail-closed. See [apps/cms/README.md](apps/cms/README.md) for the CMS workflow and migration contract.

## Verify

```bash
pnpm build:web
pnpm typecheck
pnpm test
pnpm validate:open-source
```

The PostgreSQL integration suite is separately gated and must not be reported as passed when its environment flag/database is absent.

## Repository map

- `prototype/` — public static home, generated SEO previews and Worker assets.
- `apps/cms/` — private Payload/Next/PostgreSQL editorial system and X jobs.
- `packages/content-schema/` — allowed public projection contract.
- `packages/content-exporter/` — deterministic data-only exporter.
- `data/public/` — approved public projection only; empty until an authorized export.
- `architecture/` — Prompt Library site map, page families and governed URL registry.
- `docs/semrush-x/` — keyword-to-X collection playbook and point-in-time results.
- `docs/research/` — X API, models/taxonomy, Payload, GitHub and SEO architecture evidence.
- `specs/` — product, ingestion/CMS and quantitative acceptance sources of truth.
- `.github/`, `wrangler.jsonc`, `workers/` — future public-repo governance and existing Worker deployment contract.

## External release gates

The remaining public actions require Cloudflare GitHub App access to connect this repository to the existing Worker, a private Node host and managed PostgreSQL, and the actual X API entitlement/credential. Rights/takedown ownership and a real Ancher generator contract remain production gates; they are not replaced by fixture behavior.
