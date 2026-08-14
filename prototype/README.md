# Ancher Prompt Library — Public Prototype and SEO Preview

This is the local, data-driven M1 prototype defined by the three specifications in [`../specs/`](../specs/). It demonstrates the editorial experience and public data contract; it does not run a live crawler, Payload CMS, translation provider or generation backend.

## Run locally

From the project root:

```bash
pnpm build:web
python3 -m http.server 4174 --directory prototype
```

Then open [http://localhost:4174](http://localhost:4174). SEO previews include `/prompts/ai-video-prompts/`, `/prompts/product-photography-prompts/`, `/prompts/landing-page-prompts/` and `/outcomes/tiktok-shop-ugc/`.

## Included

- Outcome-first home and Opportunity Plays.
- Search, Model + Outcome + Medium filters, sort, clear and URL persistence.
- Source-attributed prompt detail with captured metrics and explicit provenance.
- Reviewed English working prompts and clearly labelled reconstructions.
- Copy and a non-destructive generation hand-off demonstration.
- Luxury Serif contour fields, measured horizontal rail and four redrawn process modes.
- Responsive and reduced-motion document flows.
- Server-rendered/static keyword collections, model hubs and Prompt details with canonical metadata and JSON-LD.
- `noindex` inventory gates for incomplete fixture collections and a deterministic `seo-manifest.json`.

## Fixture limitations

- The ten prompt records are editorial fixtures, not a claim of exhaustive or live X coverage.
- Captured metrics are snapshots and unavailable values remain null.
- Drawn previews stand in for third-party source media and link back to the original evidence.
- `Seedance 2.5` and `K3` appear only as unverified claims; they are not canonical model records.
- The local release identifier is `fixture-2026.08.14-r1`. Production releases will use an immutable merged Git SHA.
