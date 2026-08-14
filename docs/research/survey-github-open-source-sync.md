# Survey: GitHub-first open-source sync for Ancher

Status: Updated · Owner: Ancher product research · Date: 2026-08-15 · Scope: public-source implementation patterns, GitHub-native operating model and Cloudflare delivery boundary

## Question

How should Ancher become an open-source, continuously updated prompt library while retaining a private, rights-aware ingestion and editorial workflow in Payload? The design must support GitHub review/contribution, 6-hour/daily/three-day automation, and a state change that eventually updates the public frontend without creating CMS ↔ GitHub feedback loops.

**Decision: use a public monorepo whose code, schemas, contributor contract, and approved publication snapshots are Git-first; use Payload/PostgreSQL as the private operational/editorial source of truth.** A reviewed publication exporter creates a data-only pull request. The merged commit is the public release ledger and is the only event that deploys/revalidates the frontend. GitHub never stores raw source data in the repository or receives source/admin credentials; a Git merge must not re-enter the ingestion/review state machine.

## Evidence and source scope

This is a web/repository survey; no upstream code is vendored because this workspace is not yet a Git repository. Sources were checked on 2026-08-15:

- [YouMind OpenLab organization](https://github.com/YouMind-OpenLab) — public portfolio and update activity.
- [YouMind `awesome-nano-banana-pro-prompts`](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts) — representative public library; [tree](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts/tree/main), [sync workflow](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts/blob/main/.github/workflows/sync-approved-to-cms.yml), [README regeneration workflow](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts/blob/main/.github/workflows/update-readme.yml), [contribution guide](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts/blob/main/docs/CONTRIBUTING.md), and [license](https://github.com/YouMind-OpenLab/awesome-nano-banana-pro-prompts/blob/main/LICENSE).
- [GitHub Actions scheduled events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) — schedules are UTC by default, execute only on default branch, minimum five-minute interval, may be delayed/dropped under load, and public-repo schedules disable after 60 inactive days.
- [GitHub Actions security reference](https://docs.github.com/en/actions/reference/security), [secrets reference](https://docs.github.com/en/actions/reference/security/secrets), [OIDC deployment authentication](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers), [deployment environments](https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments), [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [Git LFS](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage), and [supply-chain security](https://docs.github.com/en/code-security/concepts/supply-chain-security/supply-chain-security).
- [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), [Workers GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/), [Workers static assets](https://developers.cloudflare.com/workers/static-assets/binding/), [static-asset HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/), and [Next.js on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) — current deployment choices for the public web surface.

## What the YouMind-OpenLab reference demonstrates

The organization currently exposes 22 public repositories. Its public prompt-library family is model-specific rather than a single global catalogue: `awesome-nano-banana-pro-prompts`, `awesome-gpt-image-2`, `awesome-seedance-2-prompts`, `awesome-grok-imagine-prompts`, `awesome-gemini-3-prompts`, and related skills/search repositories. The organization page reports the flagship Nano Banana repository as a multilingual, image-preview prompt library with 10,000+ prompts; the organization and multiple relevant repositories showed activity on the survey date.

The flagship repo’s public structure is a useful pattern:

```text
README.md + README_<locale>.md          generated public catalogue / SEO surface
LICENSE                                 CC BY 4.0 text in the repository
.github/ISSUE_TEMPLATE/submit-prompt.yml structured community submission
.github/workflows/sync-approved-to-cms.yml issue label → CMS sync
.github/workflows/update-readme.yml      4-hour CMS → generated README commit
scripts/                                 typed parser, CMS client, README generator
public/images/                           lightweight repository assets
docs/CONTRIBUTING.md                     quality, attribution and licence agreement
```

Its `sync-approved-to-cms` workflow runs when an issue receives both `prompt-submission` and `approved`, parses the Issue form, uploads supplied image URLs, and creates/updates CMS content by GitHub Issue number. Its README workflow runs every four hours and commits generated `README*.md` from CMS data. The contributor guide states a 48-hour review target, 16 language variants, original-source attribution, content standards, and CC BY 4.0 contribution agreement. This is evidence for the overall community funnel, not a dependency or a license grant for Ancher’s implementation/data.

### What to adopt and what to strengthen

Adopt: structured Issue forms, visible source attribution, review labels, an explicit contribution agreement, generated public artefacts, and a scheduled fresh catalogue. Strengthen: a real idempotent state machine, data schema validation, data-only PRs rather than bot pushes to `main`, restricted secret-bearing workflows, private raw data, immutable public snapshots, takedown propagation, and one-directional release flow. GitHub’s API reports `NOASSERTION` for several organization repositories even where a repository contains a license text; Ancher must declare its own SPDX-identifiable software license and a separately explicit data/content license rather than infer one from this reference.

## Authority boundaries: GitHub-first without putting private source data in Git

“GitHub-first” means public source code and public, approved data releases are reviewable/reproducible through Git; it does **not** mean Git is the operational database or that every collected post becomes public.

| Domain | Authoritative system | Public? | Synchronization rule |
| --- | --- | --- | --- |
| Application source, schema types, data validators, documentation, Actions | GitHub `main` | yes | PR + branch protection; deployed from merge SHA |
| Raw X/API responses, credentials, cursors, hidden metrics, acquisition errors | private PostgreSQL/object storage | no | never commit; retention/takedown policy applies |
| Editorial draft, rights, safety and reverse-prompt review state | Payload/PostgreSQL | no | Payload is authoritative until publish transition |
| Media originals/provenance/license evidence | private object storage + Payload | no by default | public only if legal/publication decision says link/derivative may be exposed |
| Approved public prompt projection | versioned `data/public/` in GitHub | yes | exporter creates data-only PR; merge SHA is release ID |
| Live public frontend/cache | CDN/hosting deployment of Git SHA | yes | `main` data merge triggers build/revalidation; never back-writes content state |
| User submissions | GitHub Issues/Discussions and Payload intake | public/private depending on form | intake creates a candidate only; it cannot self-publish |

```text
                         PRIVATE CONTROL PLANE
┌────────────────────────────────────────────────────────────────────────────┐
│ X / permitted sources → source adapter → PostgreSQL + Payload               │
│                                   │                                          │
│                    dedupe / translate / reconstruct jobs                     │
│                                   ▼                                          │
│                         human review + rights gate                           │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ only `approved_for_export` revision
                                    │ deterministic projection + manifest
                                    ▼
                         PUBLIC RELEASE PLANE
┌────────────────────────────────────────────────────────────────────────────┐
│ bot branch `data/release-<run>` → validation → data-only pull request       │
│                                            │ protected approval + merge       │
│                                            ▼                                  │
│ GitHub `main`: public JSON/MD snapshots + generated docs + Git SHA manifest │
│                                            │ `push` path filter               │
│                                            ▼                                  │
│ existing `ancher-us-site` Worker build → Static Assets → Gallery/detail/generate │
└────────────────────────────────────────────────────────────────────────────┘
                                    │ release acknowledgement: SHA only
                                    └───────────────────────────────► Payload `exportedAt/exportSHA`

Forbidden reverse arrows:
  public Git file → automatic Payload publish; frontend analytics → editorial score; fork PR → secret-bearing task.
```

The narrow acknowledgement arrow is allowed only to record that a particular approved revision made it into a particular public Git commit. It is an audit fact and must not change `reviewStatus`, queue new enrichment, or invoke the exporter.

## Recommended public monorepo

Use `pnpm` workspaces/Turborepo only if build time requires it; the structure below works with plain pnpm workspaces and keeps public data distinct from application code.

```text
ancher/
├── apps/
│   ├── web/                         Next.js gallery, detail, generator routes
│   └── cms/                         Payload config, admin components, API jobs
├── packages/
│   ├── content-schema/              Zod/JSON Schema; public projection types
│   ├── content-exporter/            deterministic Payload → public snapshot
│   ├── source-adapters/             interfaces/tests only; implementations private if needed
│   ├── ui/                          shared components
│   └── config/                      lint, TypeScript, test configuration
├── data/
│   ├── public/
│   │   ├── manifest.json            schema version, SHA, item count, hashes
│   │   ├── prompts/<slug>.json      approved English-first projections
│   │   ├── indexes/                 model/category/trend paging indexes
│   │   └── locales/<locale>/        only reviewed public localization projections
│   └── fixtures/                    invented/non-copyrighted test data only
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATA-POLICY.md               source, rights, takedown, retention
│   └── CONTRIBUTING.md
├── .github/
│   ├── ISSUE_TEMPLATE/              submission, correction, takedown, bug
│   ├── workflows/                   validation, export, static generation, security
│   ├── CODEOWNERS
│   ├── dependabot.yml
│   └── pull_request_template.md
├── LICENSE                           code license, e.g. Apache-2.0
├── DATA-LICENSE.md                   public prompt projection licence + attribution terms
├── SECURITY.md
├── CODE_OF_CONDUCT.md
└── CONTRIBUTING.md
```

`data/public/` contains **projections**, never raw records: canonical ID/slug, approved English/locale copy, attribution display fields, source permalink, source date, model/taxonomy IDs, review-safe media derivative URLs or embed references, `authorPromptPresent`, clearly labelled reconstructed prompt fields, and content/release schema versions. No source API payload, user email, hidden engagement metric, storage key, credential, moderation score, rights documents, prompt-provider request, or imported full-resolution asset belongs in it.

Do not use Git or Git LFS for a continuously ingested image corpus. GitHub documents that LFS stores pointer files while content is stored separately, has plan-dependent quotas, and cannot be used with GitHub Pages. Keep public derivative media in a CDN/object store; put only stable media IDs/URLs and checksums in data snapshots. This keeps clones and PR diffs reviewable and lets takedown invalidate media centrally.

## Deployment topology and open-source release boundary

GitHub is the public source/release ledger; it is not the production database, secret manager, media bucket or CMS host. The initial deployment is deliberately split so the public site can remain fast and inspectable while the editorial system stays private.

```text
protected GitHub `main` (code + `data/public` release SHA)
              │
              ├─ Cloudflare Workers Builds, production branch = `main`
              │    └─ existing `ancher-us-site` Worker + static assets
              │         └─ ancher.us; www.ancher.us redirects to canonical root
              │
              ├─ preview deployment for an owned PR branch
              │    └─ schema/build/release-manifest validation before merge
              │
              └─ release acknowledgement, SHA only
                     │
                     ▼
Cloudflare DNS/proxy ── cms.ancher.us → private Node runtime for Payload/Next → managed PostgreSQL
                              │
                              └─ private object storage; public derivatives on CDN/R2
```

**Public web.** The live zone already binds `ancher.us` and `www.ancher.us` as custom domains of the production Worker `ancher-us-site`; replacing that path with a Pages custom domain would create an avoidable routing conflict. Reuse this Worker and publish the current prototype (then the initial `apps/web` static export) with Workers Static Assets. Connect the existing Worker to the future GitHub repository through Workers Builds, set protected `main` as production, and use `wrangler versions upload` previews for owned PR branches. Cloudflare documents that an existing Worker can be connected to GitHub, that its Worker name must match the Wrangler configuration, and that non-production branches can receive preview versions. Configure one canonical HTML style and make `www` redirect permanently to `https://ancher.us`. If the public web later needs SSR, ISR or protected route handlers, add an explicit Workers/OpenNext compatibility pass; `workerd` is not identical to a general Node runtime.

**Private CMS and jobs.** `apps/cms` currently uses Payload v3, Next and the PostgreSQL adapter. Deploy it as a private Node-compatible service connected to managed PostgreSQL, behind Cloudflare DNS/proxy and application/edge access controls. It is not to be bundled into the public static-assets Worker. A future Workers migration is an explicit compatibility project, not a launch assumption. X credentials, `DATABASE_URI`, Payload secrets, raw source records, private media and editorial APIs remain in the CMS/runtime secret store; the public web receives only the reviewed Git projection.

**Media.** Store source originals and provenance evidence privately. Store only rights-cleared, transformed public derivatives in an object/CDN layer (Cloudflare R2 is the preferred Cloudflare-native choice), referenced by stable URL and checksum from the projection manifest. A single-item takedown must be able to remove or deny the derivative without rewriting Git history.

**Deployment credentials and provenance.** Prefer GitHub OIDC plus a protected GitHub `production` environment where the provider supports federation; GitHub documents that OIDC issues short-lived cloud tokens and that environments can restrict branches, approvals and secret access. If Workers Builds Git integration is used, protected `main` is the production gate and Cloudflare's build/deployment status is a required check; Cloudflare holds the scoped build token rather than exposing it to fork validation jobs. Any unavoidable external deployment token is environment-scoped, least-privilege, never printed, never present in `.env.example`, and unavailable to fork/Issue/PR validation workflows. `X_BEARER_TOKEN` and any source credential are **not** GitHub secrets for public release workflows: they belong only to the private CMS ingestion runtime.

### Definition of “deployed”

The project is not considered deployed merely because a local prototype is running or a Cloudflare project exists. Production delivery is complete only when all of these checks are recorded against a protected `main` merge SHA:

1. The repository exists under the approved owner, has the public monorepo structure, SPDX-identifiable code licence, separate data/content policy, `SECURITY.md`, contribution/takedown forms and no tracked secrets or raw source corpus.
2. `main` requires pull requests, passing CI, restricted force-push/delete rights and `CODEOWNERS` review for workflows, CMS/security paths and `data/public/**`; the data-release PR has one data steward approval and two approvals when rights/media policy requires it.
3. All third-party Actions are pinned by full commit SHA, job permissions are least-privilege, secret scan/dependency review/schema/build checks pass, and a forked-PR test proves no deployment or ingestion secret is exposed.
4. `ancher.us` and `www.ancher.us` resolve over valid TLS to the intended production project; the release probe returns the merged Git SHA, and the manifest hash, item count and index hashes all match that same SHA.
5. An owned release PR has a working preview URL; a production merge reaches the expected public release in ≤10 minutes p95; rollback to the previous known-good Git SHA works within ≤10 minutes and changes neither Payload review state nor private source records.
6. The private CMS health check, database migration state and backup/restore rehearsal pass independently. Its admin/API is not anonymously accessible from the public site, and no public response exposes a credential, raw X response, private storage URL or unpublished content.

## State machine and idempotent release protocol

```text
External source / contributor
         │
         ▼
[DISCOVERED] → [CAPTURED] → [ENRICHING] → [REVIEW_REQUIRED]
     │             │                 │               │
     │             └──[DUPLICATE]    │               ├──[REJECTED]
     │                               │               └──[RIGHTS_HOLD]
     │                               ▼
     │                         [APPROVED_FOR_EXPORT]
     │                                       │ (revision hash H)
     │                                       ▼
     │                           [EXPORT_PENDING(H)]
     │                                       │ create/update one PR keyed H
     │                            ┌──────────┴──────────┐
     │                            ▼                     ▼
     │                  [EXPORTED(Git SHA)]       [EXPORT_FAILED]
     │                            │                     │ retry/backoff/manual
     │                            ▼                     │
     │                      [PUBLIC_LIVE] ◄─────────────┘
     │                            │
     └── source withdrawn ───────►[WITHDRAWN] → removal PR → [UNPUBLISHED]
```

The state is stored in Payload; each transition is appended to `workflowEvents` with `itemID`, previous/new state, actor, `revisionHash`, `runID`, timestamp and reason. The export action uses `idempotencyKey = publicItemID + ':' + revisionHash + ':' + projectionSchemaVersion`. Database uniqueness on that key makes repeated Action calls or job retries harmless. The public filename uses a stable slug plus canonical ID; its body contains `contentHash`. A regenerated projection that hashes identically produces no PR.

**No circular sync rule.** The exporter reads only `APPROVED_FOR_EXPORT` revisions, writes only a bot branch and never `main`, and changes Payload only after an observed merged commit. The importer is prohibited from interpreting `data/public/` commits as a new candidate or publish command. A maintainer correction starts in Payload or a GitHub Issue; after review it creates a new revision hash and a new data PR. A rollback is a Git revert plus a Payload acknowledgement reconciler, not a forward re-import.

## Actions and the three requested schedules

GitHub schedules are suitable as **triggers**, not a durability guarantee: GitHub notes that high-load schedules (especially the hour boundary) can delay or drop jobs. Offset all cron entries, retain `nextDueAt` in PostgreSQL, and let each task catch up deterministically. The CI job acquires a durable DB advisory lock; Action `concurrency` only prevents overlap inside GitHub and GitHub allows at most one running/pending execution by default in a group.

| Workflow | Default cadence (UTC) | Purpose | Trigger / lock | Result |
| --- | --- | --- | --- | --- |
| `discover-hot.yml` | `17 */6 * * *` (every 6 h) | Fresh model/topic queries, source hydration, queue candidates | `schedule`, manual dispatch; concurrency `ingest-hot`; DB lock `source-window` | private runs/candidates only; never a direct public commit |
| `daily-curation.yml` | `41 2 * * *` (daily) | re-score, dedupe, enrich media metadata, review queue digest, check failed source windows | concurrency `curation-daily`; DB lock `daily-curation:<UTC-date>` | private review work + observability artefact |
| `three-day-integrity.yml` | `23 5 */3 * *` (every third day) | public source revalidation, rights/takedown scan, drift check, data projection reconciliation | concurrency `integrity-3d`; DB lock `integrity:<period>` | withdrawal/repair review cases; exporter invoked only for approved deltas |
| `export-public-data.yml` | event/repository dispatch after approval; manual recovery | obtain projection, validate, open/update data PR | concurrency `export-public-data`, **do not** cancel running | one branch/PR per run or batched window |
| `publish-web.yml` | `push` to `main` with `data/public/**`, `apps/web/**`, schema paths | build/deploy or tag Next cache | concurrency `deploy-production`; use normal release policy | immutable deploy tagged by Git SHA |

The default product cadence is **6-hour discovery + daily curation + three-day integrity sweep**. It is preferable to a 2-hour default until source/API quotas, rights review capacity, and error budgets are proven. If a two-hour “breaking model” lane is later justified, create a separate capped dispatch path—do not simply change all source queries to two hours.

**Secret-bearing source execution stays private.** GitHub may provide a scheduled wake-up, run health checks and create the approved public projection PR, but the direct X/Twitter API adapter executes inside the private CMS/job runtime. The runner obtains the bearer credential from that runtime's secret store and writes raw responses only to private storage. A scheduled Action therefore dispatches a bounded logical window to the authenticated private job endpoint (prefer GitHub OIDC verification; use a narrowly scoped environment secret only where federation is unavailable); it does not receive the X bearer token, `DATABASE_URI`, or Payload admin secret. This preserves the API-first collection requirement without turning a public GitHub workflow into a source-credential host.

Cron `*/3` in the day-of-month field resets at month boundaries and does not mean “every 72 hours” universally. The workflow must calculate durable `nextDueAt` from the last completed integrity run; its cron is merely an eligibility wake-up. The scheduler can be late without missing a logical window. All schedules live on the default branch and have a monthly synthetic/manual health check because GitHub can disable scheduled workflows in inactive public repositories after 60 days.

### Workflow skeleton (illustrative policy)

```yaml
name: Wake private hot-discovery window
on:
  schedule: [{ cron: '17 */6 * * *' }]
  workflow_dispatch:
permissions:
  id-token: write
concurrency:
  group: ingest-hot-production
  cancel-in-progress: false
jobs:
  run:
    environment: production-ingestion
    runs-on: ubuntu-latest
    steps:
      - name: Dispatch one durable logical window
        run: POST an OIDC-authenticated request to the private CMS job dispatcher
```

Pin third-party Actions by full commit SHA in the actual workflow, keep `permissions` minimal per workflow, and prefer cloud OIDC with environment protection over permanent cloud secrets. Do not place a CMS superuser, source bearer token or broad X token in a workflow that runs on Issue, `pull_request`, or fork events. GitHub’s docs state that secrets other than `GITHUB_TOKEN` are not passed to fork-triggered workflows, but that is not a substitute for safe trigger design.

## Data PR and frontend release flow

```text
Payload approved revision(s)
  │ 1. exporter queries stable cursor and computes projection/content hashes
  ▼
Bot branch: data/release-<UTC-window>-<hash>
  │ 2. writes only `data/public/**` + generated manifest
  ▼
CI: schema validation, referential integrity, attribution/takedown rules,
    no forbidden fields, deterministic regeneration, diff-size/media URL checks
  │ 3. creates / updates PR, CODEOWNERS require data steward approval
  ▼
Protected merge to `main`
  │ 4. Git SHA becomes `releaseID`; GitHub deployment/host build starts
  ▼
CDN manifest version + Next tag/path revalidation
  │ 5. health probe reads current release and expected item count
  ▼
Payload receives `exportedGitSHA` acknowledgement only
```

Do **not** automatically merge an exporter PR when it adds content sourced from external platforms. Require one data steward/reviewer for normal content and a second rights reviewer for external media/unclear attribution. Automated no-op/revalidation-only changes can be allowed to merge only after an explicit policy and signed bot identity are in place.

The web application should read `manifest.json` first, cache public index shards under `s-maxage=300, stale-while-revalidate=86400`, then load prompt detail by slug/content hash. Build a search index from the same Git snapshot (or index it with the release ID). Attach `X-Ancher-Release: <Git SHA>` to frontend/API responses so any gallery card is traceable to the reviewed public snapshot. Cache bust uses content-hashed URLs or the manifest release ID; never “purge everything” as the normal workflow.

## Public contribution and governance

- **Issue forms:** `submit-prompt`, `suggest-correction`, `request-takedown`, `new-model`, and security redirect. Require source permalink, author attribution, rights/permission declaration, media ownership/link decision, source language, model/use case, and a confirmation that submission does not grant rights the contributor lacks. Do not accept API keys or private media URLs.
- **Review path:** Issue is an intake record only. A maintainer turns it into a private candidate with `githubIssueURL`; published public data lists attribution, never submitter email. For substantive catalogue changes from trusted maintainers, permit schema-validated `data/drafts` PRs that importer converts to `REVIEW_REQUIRED`, never direct public merge.
- **Branch protection:** `main` requires PRs, passing schema/tests/security checks, CODEOWNERS review for `/data/public`, `/apps/cms`, and workflows, and no force pushes. Use `CODEOWNERS` to separate data stewardship from deployment/security approvals.
- **Documents:** `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `DATA-POLICY.md`, a machine-readable `LICENSE`, and a distinct `DATA-LICENSE.md`. Community content cannot automatically inherit an open data license absent an affirmative contributor agreement and valid rights.
- **Licensing recommendation:** Apache-2.0 for code (patent grant + broad reuse); CC BY 4.0 only for original Ancher-authored documentation/curated prompt prose where contributors explicitly agree; third-party source text/media remains attributed/link-only unless rights permit copying. Obtain legal confirmation before publishing a blanket data licence.

## Security, rate-limit and failure controls

| Risk | Required control |
| --- | --- |
| Untrusted PR/Issue executes code | no secrets or write tokens on `pull_request` from forks; use read-only validation against fixture data; never use `pull_request_target` to check out/run fork code |
| Secret exposure | environment-scoped secrets, OIDC short-lived cloud auth, masking, least-privilege GitHub token, secret scanning/push protection; rotate external API tokens |
| Action dependency compromise | full-SHA pin Actions, lockfile + `--frozen-lockfile`, Dependabot, dependency review, SBOM/artifact attestations for releases. GitHub lists dependency graph/review, Dependabot and artifact attestations as supply-chain controls. |
| Source/API quota or 429 | token-bucket per source/query, cursor checkpoints, `Retry-After` honor, exponential jittered backoff, cap pages and candidates per run, circuit-break on repeated 401/403/429 |
| Duplicate/late schedules | Action concurrency + durable DB locks + idempotency key + high-water mark/cursor; execution window ledger, not wall-clock assumptions |
| Bot pushes or corrupted projection | data-only branch, schema and deterministic-export check, signed/identifiable bot, protected merge, Git SHA acknowledgement; `main` is never directly written by ingestion |
| Excessive/deleted media | CDN/object-store derivatives, original external URL/provenance hash, daily revalidation, removal PR and cache tag purge for one item; no raw images in Git |
| Incomplete public release | release manifest written last, atomic PR merge, health check verifies manifest hash/index count/CDN readiness; frontend retains previous manifest on failed validation |

## Quantified SLOs and acceptance checks

These are recommended measurable launch targets, not guarantees of GitHub Actions or a source platform.

| Area | Target | Acceptance check |
| --- | --- | --- |
| 6-hour trigger | ≥95% logical discovery windows complete within 45 min of `nextDueAt`; 100% missed windows detected | 30-day scheduler ledger; synthetic delay/drop test creates catch-up run |
| Daily / 3-day health | 100% daily and integrity periods have exactly one terminal result (success, blocked, or explicit failure) | durable period keys and monthly reconciliation report |
| Overlap safety | 0 concurrent mutations for same source/window; 0 duplicate source record created during 10 replay tests | DB lock metrics + unique-key integration test |
| Data PR correctness | 100% changed public files validate against schema; 100% public items have ID, attribution, source URL, revision/content hash, and rights-safe media decision | CI rules + sample 1,000 records |
| Publish latency | approved export enters a PR within 15 min p95; after approved merge, new Git SHA reaches CDN/frontend in ≤10 min p95 | exporter/deploy timestamps and release health probe |
| Frontend consistency | ≥99.9% responses report a release SHA that exists in Git; zero mixed manifest/index release pairs | synthetic requests after 30 test releases |
| Takedown | valid takedown creates hold within 4 h and a public removal/retraction within 24 h | quarterly simulation with CDN verification |
| Security | 0 long-lived production cloud credentials in repo/Action logs; 100% workflow Actions SHA-pinned; `main` protected | repository policy scan each merge |
| Repository hygiene | public repository clone ≤250 MB at launch; generated data PR <2,000 files and <20 MB unless reviewed exception | CI budget checks; media remains off-Git |
| Rate-limit behavior | 100% 429s record `Retry-After`/backoff state; no source has more than configured request budget | adapter integration test and source dashboard |

## Implementation order

1. Establish the monorepo, public/private data contract, code/data licences, data policy, Issue forms, `CODEOWNERS`, branch protection, and secret/OIDC environments.
2. Implement content projection schema and deterministic exporter against the Payload design in [survey-payload-multilingual-prompt-cms.md](survey-payload-multilingual-prompt-cms.md); begin with fixtures and 100 deliberately reviewed items.
3. Add data-only PR/release manifest + frontend Git-SHA deployment path and test rollback/takedown before enabling any automated source discovery.
4. Add the 6-hour discovery lane with one authorized source, then daily curation and three-day integrity jobs once retries, quotas, and error dashboards meet the SLOs.
5. Open public submissions after the full attribution/rights/takedown workflow has been rehearsed; contributor intake may grow, but it must never bypass review or publication export.

## Recommended conclusion

Adopt the YouMind-OpenLab community and generated-catalogue pattern, but make Ancher’s public release a **reviewed Git data PR** rather than a bot commit from CMS. GitHub is the public, versioned contract that deploys the frontend; Payload/PostgreSQL remains the private source of truth for ingestion, rights, multilingual editorial work, and state. This combination delivers an open repository users can audit/contribute to without exposing raw collection data, secrets, or unreviewed third-party media.
