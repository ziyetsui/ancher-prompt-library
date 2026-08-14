# Ancher Prompt Library — Active Site Map

This file is the current public information architecture. It supersedes the earlier knowledge-management/podcast page tree. `imports/` remains historical reference only.

```text
/                                      English library home / x-default
├── /prompts/{intent-slug}             governed SEO Prompt collection
├── /discover                          search + filters; parameter states noindex
├── /p/{slug}-{stable-id}              canonical Prompt detail
├── /plays/{play-slug}                 ordered Opportunity Play
├── /outcomes/{outcome-slug}           task/outcome hub
├── /models/{model-slug}               verified model hub
├── /categories/{term-slug}            governed production category
├── /media/{medium-slug}               governed medium hub
├── /trending/{period}                 snapshot-ranked collection
├── /guides/{guide-slug}               original how-to/editorial guide
├── /contribute                        GitHub contribution paths
├── /source-policy                     attribution, rights and takedown
└── /about                             library method and maintainers

/{ready-locale}/...                    non-English entity routes for ready translations
```

## Search-intent flow

```text
Google/X/referral
      │
      ▼
governed keyword collection
      ├── canonical Prompt detail ──► copy / verified generation hand-off
      ├── related outcome/model/play
      └── Discover with preselected filters (noindex interaction state)
```

## Index gate

Only a route with an approved URL-registry decision, differentiated content, current public projection and completed SEO/product/editorial QA may render `index,follow`.

- Prompt collections require at least 10 approved deduplicated items, or at least 5 plus a substantial original workflow, tested example, tool or comparison.
- Model pages require a verified canonical Model and at least 5 approved compatible items.
- Outcome, category and medium hubs require a clear user task and at least 8 approved items.
- Prompt details require public workflow eligibility, source attribution, rights-safe media handling and reviewed English.
- Discover query parameters, internal search, sort permutations, empty filters, stale/fallback-only locales and previews remain `noindex` and stay out of sitemaps.

## Internal-link rules

- Every leaf links to its canonical parent hub, one related Prompt/collection, the exact source and one truthful next action.
- A PromptItem has one `/p/` URL even when it appears in multiple collections, models, outcomes or plays.
- Breadcrumb, canonical, hreflang, Open Graph URL, public manifest and sitemap must resolve to the URL registry identity.
- A new keyword variant starts as `UPDATE`, `MERGE`, `HOLD` or `REJECT` analysis; it does not automatically create a page.
