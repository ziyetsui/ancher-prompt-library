# Workers Builds hand-off

This repository is prepared for the existing production Worker named `ancher-us-site`. It does **not** create a Pages project, a new Worker, a Cloudflare account binding, a GitHub remote, or a deployment by itself.

## One-time owner setup

1. Create or approve the repository under the selected GitHub owner and configure protected `main` (PRs, CI, restricted force-push/delete, and the Code Owner teams named in `.github/CODEOWNERS`).
2. In Cloudflare, open the existing **`ancher-us-site`** Worker and connect only this repository with the **Cloudflare Workers and Pages** GitHub App. Limit the App to this repository.
3. Set `main` as the production branch. Enable non-production branch builds for owned pull requests.
4. Configure the Workers Builds **build command** as:

   ```bash
   node scripts/open-source/write-release-id.mjs
   ```

   Leave the production deploy command as the Workers Builds default (`npx wrangler deploy`) and the preview command as its default (`npx wrangler versions upload`). The committed Wrangler file is already bound to Worker name `ancher-us-site` and serves `prototype/` through Workers Static Assets.
5. Keep Cloudflare's scoped build credential inside Workers Builds. Do not copy it into GitHub Actions, a fork PR, `.env.example`, or the public Worker. `WORKERS_CI_COMMIT_SHA` is supplied by Workers Builds to the build command and becomes the immutable `X-Ancher-Release` response header.
6. Keep `ancher.us` on this Worker. Configure `www.ancher.us` to reach the same Worker; the edge module permanently redirects it to `https://ancher.us` while preserving path and query.
7. After an owned PR preview and a protected `main` merge, verify TLS/canonical redirect, `X-Ancher-Release`, and the matching public projection manifest. Roll back using the prior Worker/Git release SHA; do not reverse-sync Git into Payload.

## Runtime boundary

The Worker may read only the `ASSETS` binding. Payload, PostgreSQL, raw X/API responses, CMS admin endpoints, and all secrets remain on the private Node-compatible CMS/job runtime. The production implementation must enforce access controls independently for `cms.ancher.us`.

## Future web build migration

When `apps/web` owns a static build output, update `wrangler.jsonc` and `scripts/open-source/validate-worker-config.mjs` in the same reviewed pull request. Do not silently point the public Worker at a Node-only or SSR output; an OpenNext/Workers compatibility review is required first.
