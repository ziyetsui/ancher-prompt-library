---
title: Ancher M2a-CMS Acceptance Report
status: approved
date: 2026-08-15
release: local-m2a-cms-2026-08-15
---

# M2a-CMS Acceptance Report

## Decision

APPROVE the bounded M2a-CMS foundation: Payload CMS, PostgreSQL, multilingual
editorial fields, translation readiness, drafts/versions, restore, publication
gates, and audit events. This does not approve M2a-Export, 100 reviewed public
items, Git data PR/release, live source ingestion, or a production translation
provider.

## Runtime evidence

- Payload packages: `3.88.0`; Next.js `15.4.11`; PostgreSQL adapter `3.88.0`.
- Local integration database: `ancher_cms_integration_20260815` on PostgreSQL 17.10.
- Seven committed migrations applied successfully, from
  `20260814_145943_init_cms` through
  `20260815_020000_review_revision_bindings_public_checksum`, including X
  operational tables, locked-document relations, ingestion hardening and
  content/source/media review revision bindings.
- Production build completed with all Admin, REST, health, public-locale, and
  admin-restore routes compiled.
- HTTP smoke: liveness `200`, database readiness `200`, Admin shell `200`,
  unsupported locale `400`, unauthenticated restore `403`, and generic anonymous
  PromptItems REST `403`.

## Gate results

| ID | Result | Evidence |
| --- | --- | --- |
| M2A-CMS-001 | PASS | validated environment, Payload startup, distinct live/ready HTTP checks |
| M2A-CMS-002 | PASS | three explicit migrations applied to the initially empty scoped database; status clean |
| M2A-CMS-003 | PASS | English plus `zh-CN`, `ja`, `ko`, `es`, `fr`, `de`, `pt-BR`, `ar`; generated types and locale tests |
| M2A-CMS-004 | PASS | localized editorial fields are separate from non-localized raw evidence; safe attribution projection test |
| M2A-CMS-005 | PASS | explicit collection/access rules, restricted version history, anonymous native PromptItems REST denied |
| M2A-CMS-006 | PASS | PostgreSQL integration rejects self-approval, translator English write, and unassigned-locale write |
| M2A-CMS-007 | PASS | unit gate matrix plus PostgreSQL workflow test; failed publication leaves state unchanged; relationship population-shape changes do not spuriously reopen current reviews |
| M2A-CMS-008 | PASS | PostgreSQL workflow emits exactly draft→review, review→approved, approved→published events with actor/reason/correlation/revision/policy |
| M2A-CMS-009 | PASS | current-hash and locale-specific approved-review gate; mismatch stales derived locales |
| M2A-CMS-010 | PASS | public locale API explicitly returns requested/content/fallback locale and safe source attribution |
| M2A-CMS-011 | PASS | deterministic stale-task replay preserves a newer reviewed locale |
| M2A-CMS-012 | PASS | PromptItems max 30 versions and 8-second autosave; source/evidence events are append-only rather than versioned |
| M2A-CMS-013 | PASS | real PostgreSQL restore copies selected English version into a new draft, reopens three reviews, and emits one restore event |
| M2A-CMS-014 | PASS | controlled fixture seed is insert-only, repeatable, and requires dual non-test authorization |
| M2A-CMS-015 | PASS | typecheck and production build green; 43 default CMS tests plus 7 real-PostgreSQL integration tests green; final independent Terra review found 0 unresolved P0/P1 |

## Commands executed

```text
pnpm --filter @ancher/cms lint
pnpm --filter @ancher/cms typecheck
pnpm --filter @ancher/cms test:unit
RUN_POSTGRES_INTEGRATION=true pnpm --filter @ancher/cms test:integration
pnpm --filter @ancher/cms exec payload migrate:status
pnpm --filter @ancher/cms build
```

Secrets and the local connection string are intentionally omitted from this report.

## Deferred work

- Choose a managed PostgreSQL provider and Node host, then store `DATABASE_URI`,
  `PAYLOAD_SECRET`, and `SERVER_URL` in that platform's secret manager.
- Configure production media storage and email; local upload/console email are
  development defaults.
- Inject an approved translation provider. Missing configuration currently fails
  closed and cannot claim translated content.
- M2a-Export and M2b ingestion remain separate milestones.
