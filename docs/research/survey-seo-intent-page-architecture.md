# Survey: SEO intent landing pages for the Ancher Prompt Library

Status: Done · Owner: Codex research · Date: 2026-08-15 · Scope: keyword-to-page decisions, index control, localization, and internal discovery

## Question

How should Ancher turn verified SEMrush demand and current X prompt evidence into useful, indexable collection pages without creating thin programmatic pages, duplicate filter URLs, or unverified product claims?

## Decision

Use a two-layer public architecture:

1. **Editorial keyword landing pages** are the only indexable collection pages. Each page owns one search intent, adds original editorial value, contains a sufficiently strong reviewed Prompt collection, and links to canonical Prompt details.
2. **Discover/filter URLs** serve interactive exploration. Their query combinations are not separate index targets. When a filter combination proves durable demand and has enough differentiated content, an editor promotes it into a governed landing-page record with its own canonical route.

SEMrush decides whether stable search demand exists. X API discovery supplies current examples and creator vocabulary. Neither signal alone creates a page.

```text
SEMrush cluster + SERP intent
            │
            ├── no differentiated inventory ───────────────► hold / noindex
            │
            ▼
X API candidates → dedupe → rights/review → approved Prompts
            │
            ▼
KeywordLanding editorial review
            │
            ├── fewer than publication gate ───────────────► preview / noindex
            │
            ▼
canonical landing page → Prompt detail pages → generation hand-off
            │
            └── related outcome/model/category internal links
```

## Evidence

### Local demand and reference evidence

- The verified SEMrush batch identifies `ai knowledge management software`, `second brain app`, and `research brief template` as the first Ancher product opportunities, while the Prompt Library brief prioritizes prompt collections such as `ai video prompts`, `virtual try on`, `ai comic generator`, and production scenarios. These belong to different product surfaces and must not be mixed without a clear product decision.
- The local Semrush-to-X playbook explicitly requires a page decision based on both demand and source evidence: a single post remains a detail candidate, 3–5 items can form a small curated collection, and 10 or more deduplicated reproducible items can support a theme hub.
- YouMind demonstrates a useful loop—visual result, source and metrics, Prompt, generation, and related discovery—but Ancher should lead with search intent and production outcome rather than copy YouMind's media-first hierarchy.

### Search-engine guidance

- Google recommends people-first pages with original information, substantial value, clear sourcing, and a satisfying answer. It warns against producing many automated pages merely to attract search traffic.
- Google's spam policy describes scaled content abuse as producing many low-value or unoriginal pages for ranking, including scraped or automatically transformed pages that add little value. Therefore, an imported X feed is not sufficient page content.
- Google warns that faceted navigation can create near-infinite URLs and waste crawl resources. Ancher should keep arbitrary filter combinations out of the index and create a finite editorial route only when a combination earns a page.
- Google recommends simple descriptive URLs, self-consistent canonical signals, canonical-only sitemap entries, and reciprocal `hreflang` annotations for localized variants.

## Keyword-to-page decision model

Every candidate cluster receives one of five decisions in `architecture/url-registry.csv`:

| Decision | Meaning | Index behavior |
| --- | --- | --- |
| `CREATE` | A new, differentiated intent page is justified | eligible after all gates pass |
| `UPDATE` | An existing page already owns the intent | keep existing canonical |
| `MERGE` | Several variants share the same SERP/user task | consolidate signals into one canonical |
| `HOLD` | Demand or reviewed inventory is insufficient | accessible preview only if useful; `noindex` |
| `REJECT` | Off-product, unsafe, misleading, or duplicate | do not publish |

The decision score uses the local playbook's opportunity logic, but page publication is a gate rather than a score threshold. A high score cannot override missing rights, provenance, product truth, or editorial value.

## Indexable page families

| Family | Route | Search intent | Required unique value |
| --- | --- | --- | --- |
| Prompt collection | `/prompts/{intent-slug}` | `ai video prompts`, `product photography prompts` | reviewed prompt gallery, selection method, usage guidance, source freshness |
| Outcome collection | `/outcomes/{outcome-slug}` | sell/grow/launch tasks | task framing, workflow sequence, compatible prompt groups |
| Model hub | `/models/{model-slug}` | model + prompts/examples | verified model facts, availability date, compatible reviewed prompts |
| Opportunity Play | `/plays/{play-slug}` | curated production workflow | editorial thesis, ordered steps, contributor/source evidence |
| Canonical detail | `/p/{prompt-slug}-{stable-id}` | a specific result or Prompt | original media/source, author prompt, English and reconstructed states |
| Evergreen guide | `/guides/{guide-slug}` | how-to/question intent | original explanation, examples, limitations, related prompts |

The implementation must avoid an ambiguous collision between collection and detail routes. Either use stable detail IDs as shown above or reserve a distinct detail namespace in the router.

## Keyword landing page contract

Every indexable landing page must render the following in the initial HTML response:

- a unique, descriptive English title and one clear H1 matching the user task rather than repeating keyword variants;
- a concise original explanation of the task, who it is for, and what can be produced;
- at least 10 approved, deduplicated PromptItems, **or** at least 5 approved PromptItems plus a substantial original workflow, tool, comparison, or tested example that makes the page complete;
- source-backed gallery cards with media rights state, canonical detail links, model, creator, source language, capture time, and prompt provenance;
- an editorial selection method and `last reviewed` / `data refreshed` timestamps with distinct meanings;
- practical steps, constraints, and model compatibility based on verified facts;
- related outcome, model, category, and guide links chosen for the next user task;
- a real copy/generation path only when the capability exists; otherwise an honest `Copy prompt` path;
- self canonical, index state, Open Graph metadata, `BreadcrumbList`, and truthful page-visible structured data;
- locale alternates only for translations whose business status is `ready`; English remains `x-default` until another default is intentionally chosen.

No minimum word count is required. Completeness, evidence, differentiation, and utility are the gates.

## Index and crawl controls

- Arbitrary `/discover?...` combinations, on-site search results, empty filters, sorting permutations, pagination duplicates, and preview pages are `noindex` and excluded from XML sitemaps.
- An approved landing route is self-canonical. Internal links, breadcrumbs, hreflang, sitemap, Open Graph URL, and public data manifest must use the same URL.
- Empty or invalid governed routes return `404`; removed pages with a genuine replacement use a permanent redirect, otherwise `410` when appropriate.
- Sitemaps contain only canonical, eligible pages. `lastmod` changes only after a meaningful content, structured-data, or internal-link update.
- Each locale has its own URL. Hreflang sets are reciprocal and include the current page; a locale that is stale or fallback-only is not advertised as an independent translated page.

## Initial route recommendations

The prompt-library surface should start with clusters that match the requested AIGC creator scope and already have a collection concept:

| Priority | Candidate route | Intent | Release condition |
| --- | --- | --- | --- |
| P0 | `/prompts/ai-video-prompts` | find reusable AI video prompts | 10 reviewed examples across at least 2 verified model lanes |
| P0 | `/prompts/product-photography-prompts` | create commerce-ready product images | 10 reviewed examples with rights-safe media/source links |
| P0 | `/prompts/landing-page-prompts` | create landing pages/front-end concepts | 5 reviewed examples plus tested prompt anatomy and web workflow |
| P0 | `/outcomes/tiktok-shop-ugc` | produce UGC for selling | one complete Opportunity Play and 8 reviewed PromptItems |
| P1 | `/prompts/virtual-try-on-prompts` | generate or edit fashion try-on results | model/product capability and IP/likeness policy verified |
| P1 | `/prompts/ai-comic-prompts` | create comic/manga assets | SERP confirms a shared intent; split only if evidence differs |
| P1 | `/prompts/3d-design-prompts` | create 3D/spatial/product concepts | enough reproducible source examples, not only inspirational media |

The separate Ancher knowledge-management keywords in the supplied SEMrush result (`ai knowledge management software`, `second brain app`, `research brief template`) should remain product-site candidates unless the Prompt Library contains genuine workflows that answer those tasks. They must not be inserted into the AIGC gallery merely because they have volume.

## Frontend implications

- Home should lead with a search-intent promise, then expose featured collections, current prompts, production outcomes, models, and the complete discovery surface.
- Every collection card links to a governed landing URL, never a raw filter query.
- The collection template uses the same canonical PromptItem cards and detail URLs as Discover; content is not copied into page-specific records.
- Server-rendered or statically generated HTML must contain the main copy and links. Client JavaScript may enhance filters but cannot be the only source of indexable content.
- Promoted collections should be generated from Payload's approved public projection and deployed from the protected Git release SHA.

## Adopted patterns

- YouMind's result-first gallery, provenance beside Prompt, model hubs, curated packs, and related discovery loop.
- SEMrush demand plus SERP type for stable intent; X creator vocabulary and engagement for recency and examples.
- One canonical entity with multiple editorial discovery paths.
- Finite, reviewed intent pages rather than indexed combinatorial filters.

## Avoided patterns

- Publishing a page for every keyword or filter permutation.
- Copying source posts, machine translations, or AI reconstructions into thin pages without editorial value.
- Using `generator` in titles or routes when Ancher cannot actually perform the generation task.
- Hard-coding corpus counts, engagement, or `updated daily` claims.
- Changing dates merely to imply freshness.

## Sources

- [Local Semrush → X search method](../semrush-x/semrush-to-x-search-method.md)
- [Local Semrush and X search results](../semrush-x/semrush-x-search-results-2026-08-14.md)
- [Local YouMind Prompt Library survey](../semrush-x/survey-youmind-prompt-library.md)
- [Google: Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google: Spam policies for web search](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google: Managing crawling of faceted navigation URLs](https://developers.google.com/crawling/docs/faceted-navigation)
- [Google: URL structure best practices](https://developers.google.com/search/docs/crawling-indexing/url-structure)
- [Google: Canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Localized versions and hreflang](https://developers.google.com/search/docs/advanced/crawling/localized-versions)
- [Google: Breadcrumb structured data](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
