---
title: Ancher M2 Foundation Acceptance Report
status: approved-with-external-gates
date: 2026-08-15
release: 3455e1bf6f34ff85360f722eb0fd3d221a355b75
---

# M2 Foundation Acceptance Report

## Decision

APPROVE the locally executable M2 foundation: Payload/PostgreSQL editorial
authority, multilingual and revision-bound review workflow, X API v2 scheduled
ingestion implementation, deterministic public projection, released-only web
materialization, open-source controls and the Cloudflare fixture release.

This is not approval to index fixture pages or claim live X collection. The
current public projection is intentionally empty, so all fixture and SEO preview
pages remain `noindex,follow` and the sitemap contains no content URLs.

## Evidence

| Surface | Result | Evidence |
| --- | --- | --- |
| Payload/PostgreSQL | PASS | Seven migrations applied to PostgreSQL 17.10; 5 integration files / 7 tests passed, including publication, translation, restore, X rollback and lease takeover |
| CMS type/build | PASS | TypeScript no-error check and Next.js 15.4.11 production build passed |
| Default tests | PASS | 43 CMS tests, 6 open-source gate tests, 3 schema tests and 4 exporter tests passed |
| Public projection | PASS | Empty/pending/released states, manifest-last, canonical JSON, hashes, `managedPaths`, takedown and private-field rejection tested |
| X ingestion implementation | PASS | Official API-only adapter, capability guard, six-hour/daily/72-hour logical schedules, pagination, budget fairness, query snapshots, removals and PostgreSQL token fencing implemented |
| Secret boundary | PASS | Scanner covers code, `prototype/`, generated HTML and public projection; local env/reference/recording assets are Git-ignored |
| GitHub release foundation | PASS | Public repository `ziyetsui/ancher-prompt-library`, protected `main`, required validation check, linear history and force-push/delete prevention verified |
| Worker package | PASS | Wrangler 4.123.0 dry-run read 58 assets; Worker redirect, 404, release and noindex behavior tests passed |
| Live fixture release | PASS | `https://ancher.us` serves release `3455e1bf6f34ff85360f722eb0fd3d221a355b75` (deployment `b2e2d598-90e2-418b-9202-c6c735d7b4dc`); desktop and 390px mobile each load 10/10 official X widgets with zero runtime errors or horizontal overflow; root/keyword/404 carry noindex, trailing slash is 308 and `www` is 301 to root |
| Edge convergence | PASS | Ten independent keyword-page probes returned the same release identifier after propagation |

## Publication state

- `data/public/` contains only `.gitkeep`; no unreviewed item is represented as
  production content.
- A non-empty projection cannot build without a released manifest and matching
  current review targets for canonical content, public source attribution and
  public media checksums.
- Only a `released` projection materializes `/library` and `/p/*` and removes the
  fixture-wide noindex gate.
- Raw X responses, bearer tokens, private media hashes, review evidence and
  rights notes are excluded from the public schema and Git boundary.

## Remaining external gates

| Gate | Why it remains open | Required evidence |
| --- | --- | --- |
| Cloudflare Git deployment | The public repository exists, but the Cloudflare GitHub App is not yet bound to the existing Worker | Workers Builds production/preview run carrying the protected Git SHA |
| Managed CMS/PostgreSQL | No production Node host, managed `DATABASE_URI`, secret manager, object storage or backup target is configured | production migration, health checks, backup/restore and access evidence |
| Live X execution | Project has no `.env`/server secret containing `X_BEARER_TOKEN`; archive entitlement is unknown | redacted capability probe and bounded run report |
| First indexable release | No 100-item independently reviewed public projection exists yet | approved export, data-only PR, released Git SHA, rights audit and indexed-page gates |
| Generator hand-off | Real Ancher generation endpoint/contract is not supplied | authenticated integration and end-to-end creation evidence |

These gates are explicit dependencies, not failed local implementation work.
