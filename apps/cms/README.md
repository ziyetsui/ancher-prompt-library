# Ancher CMS

Private editorial backend for the Ancher prompt library. It uses Payload 3.88.0,
Next.js 15.4.11, React 19.1.0, and PostgreSQL 16.

## Local run

1. From the repository root, copy `.env.example` to `.env` and replace the example
   `PAYLOAD_SECRET` and local database password.
2. Start PostgreSQL: `docker compose up -d postgres`.
3. Install dependencies: `pnpm install`.
4. Apply committed migrations: `pnpm --filter @ancher/cms migrate`.
5. Start the CMS: `pnpm dev`.
6. Open `http://localhost:3000/admin`. On an empty database, the first account is
   forced to the `admin` role; subsequent account creation is admin-only.

Liveness is available at `/api/health/live` and only confirms that the process can
respond. Readiness at `/api/health/ready` also initializes Payload and issues a
database query; it returns `503` until PostgreSQL and the CMS schema are available.

## Configuration

`DATABASE_URI`, `PAYLOAD_SECRET`, and `SERVER_URL` are required before Payload can
initialize. The application validates them at startup. `PAYLOAD_SECRET` must be at
least 32 characters. Do not place a database credential, Payload secret, or optional
translation-provider credential in browser-exposed `NEXT_PUBLIC_*` variables.

The application itself connects using `@payloadcms/db-postgres`; PostgreSQL MCP is
optional operational tooling for inspecting a hosted database and is not required to
run, migrate, or deploy this application.

## X API ingestion

X acquisition is API-only: production does not use browser automation, Computer Use,
logged-in sessions, or HTML parsing. Set `X_BEARER_TOKEN` only in local/server secret
storage. When it is absent or the account has no entitled X endpoint, a scheduled lane
records `blocked_capability` without sending a source request. The capability probe
persists only non-secret endpoint/rate-limit facts.

Private admin collections provide the query registry, logical schedule state, run/page
ledger, capability probes, leases, and removal events. The three scheduled Payload wake
up tasks use UTC `17 */6 * * *`, `41 2 * * *`, and `23 5 */3 * *` semantics (Payload's
six-field cron representation adds a leading `0`). Their PostgreSQL `nextDueAt` state,
not cron delivery, determines the logical six-hour, daily, and true 72-hour windows.
Run a continuously available Payload job worker in production; Cloudflare may trigger
the worker but is not an X API or PostgreSQL replacement.

Source posts are deduplicated by `(source, externalPostID)`; pages by `(run, ordinal)`;
runs by an immutable query/window idempotency key. The database-backed lease prevents
overlap and a retry resumes the saved cursor. Raw API responses, bearer values, cursor
values, and media URLs stay out of Git and public projections. Metrics are stored as
private, deduplicated point-in-time snapshots only.

## Public and administrative API boundaries

- `GET /api/public/prompts/:id?locale=ja` returns only published, eligible content,
  rights-safe source attribution, and explicit locale/fallback metadata.
- Generic Payload `promptItems` REST reads are staff-only so they cannot silently
  apply native locale fallback to anonymous clients.
- `POST /api/admin/prompts/:id/restore` is admin-only and requires JSON containing
  `sourceVersionId` and `reason`. It restores into a new draft, reopens the affected
  reviews, and records a single restore audit event.
- `/api/health/live` confirms process liveness. `/api/health/ready` also executes a
  PostgreSQL-backed Payload query.

## Content locale contract

English is the default and fallback locale. The configured secondary locales are
`zh-CN`, `ja`, `ko`, `es`, `fr`, `de`, `pt-BR`, and `ar`. Native Payload field
localization handles stored localized fields. The domain layer owns `translationStatus`
and revision readiness, rather than treating a fallback field as a reviewed translation.

A locale can become `ready` only when its source hash matches current English and a
locale-specific translation review supplies an independent reviewer, timestamp, and
QA score. English changes stale derived locales. The translation task is provider-neutral
and fails closed until a server-side provider implementation is explicitly configured.

## Production topology

The existing Cloudflare site can remain the public frontend. Payload requires a Node.js
runtime and should be deployed separately (for example at `cms.ancher.us`) with managed
PostgreSQL. Production needs only a provider-issued `DATABASE_URI`, a unique
`PAYLOAD_SECRET`, and `SERVER_URL` stored in the deployment secret manager. Do not send
those values in chat or commit them to Git.
