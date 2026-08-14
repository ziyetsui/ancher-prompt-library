---
title: Ancher Prompt Library — Product, Information Architecture, and Experience Specification
status: draft-for-validation
owner: ziye
created: 2026-08-14
updated: 2026-08-15
default_locale: en
feature: prompt-library-experience
---

# Ancher Prompt Library — Product, Information Architecture, and Experience Specification

## 1. Product definition

Ancher Prompt Library is an English-first, source-attributed gallery of high-performing AI creation workflows. It helps creators discover what is working now, understand how an output was produced, adapt an original or reconstructed prompt, and continue into an Ancher generation flow.

The product is not a passive prompt dump. It is an actively refreshed decision surface organized around what a creator wants to accomplish: sell a product, grow an audience, win clients, launch a site or tool, or ship creative work faster.

## 2. Evidence informing this specification

This specification is based on:

- [Luxury Serif visual reference](../../references/luxury-serif.md).
- [Meeting transcript](../../references/ziye的视频会议.md) and supplied screen recording.
- Six supplied screenshots under `references/` covering YouMind's hero, prompt packs, prompt details, media, model and category indexes.
- [YouMind reference-site survey](../../docs/semrush-x/survey-youmind-prompt-library.md).
- [AI model and prompt taxonomy survey](../../docs/research/survey-ai-models-prompt-taxonomy.md).
- [Payload multilingual CMS survey](../../docs/research/survey-payload-multilingual-prompt-cms.md).
- [Semrush → X search method](../../docs/semrush-x/semrush-to-x-search-method.md) and [verified keyword results](../../docs/semrush-x/semrush-x-search-results-2026-08-14.md).
- [SEO intent-page architecture survey](../../docs/research/survey-seo-intent-page-architecture.md).

Observed competitor behavior is reference evidence, not a requirement to copy its branding, copy, counts or taxonomy hierarchy.

## 3. Problem statement

Creators can find AI prompt posts on X, but the useful information is fragmented:

- A result image or video is separated from the exact prompt, source thread and model context.
- Model names and versions change quickly, and social posts often use aliases or unverified names.
- Likes alone do not reveal whether an item is current, reusable or commercially useful.
- Non-English posts are hard to compare and reuse across markets.
- Many viral outputs contain no author-provided prompt, so the user cannot reproduce the result.
- Existing prompt libraries often organize by media or visual style before answering the user's practical question: “What can this help me make, grow or sell?”

Ancher must turn scattered evidence into a trustworthy gallery and a path to action without erasing attribution or presenting inference as fact.

## 4. Goals

### 4.1 User goals

1. Discover current, high-signal prompt workflows in less than two minutes.
2. Browse first by production or monetization outcome, then refine by model, medium, craft and recency.
3. Inspect the original media, creator, X post and captured engagement evidence.
4. Distinguish an author-provided prompt from an English translation and an Ancher reconstructed prompt.
5. Copy or adapt a prompt and continue to a compatible Ancher generation surface.
6. Return regularly because the collection visibly changes and its freshness is credible.

### 4.2 Business goals

1. Create an indexable, shareable discovery surface that sends qualified users into Ancher.
2. Establish a reusable prompt data asset and an open-source distribution loop.
3. Learn which models, outcomes and creative workflows create downstream generation intent.
4. Build trust through provenance, transparent metrics and explicit inference labels.

### 4.3 Non-goals for the initial prototype

- Operating a live X crawler or storing protected X API responses.
- Claiming exhaustive coverage of all X posts or all models.
- Authenticating users, persisting likes or creating social-network features.
- Shipping the production Payload CMS, translation providers or generator backend.
- Reproducing YouMind's visual brand, copyrighted copy, static counts or proprietary behavior.
- Treating reconstructed prompts as proof of the original creator's process.

## 5. Target users and jobs

| User | Primary job | Desired evidence | Conversion action |
| --- | --- | --- | --- |
| Creator / affiliate | Find formats that can increase reach or revenue | Recent examples, heat, model, exact workflow | Generate or remix in Ancher |
| E-commerce operator | Produce product images, UGC ads, storefront assets and product-page creative | Source output, model constraints, reusable prompt | Generate product creative |
| Designer / developer | Find prompts for landing pages, UI components, design systems and interactive 3D | Result preview, structured prompt, craft tags | Open site-generation workflow |
| Marketer / agency | Discover campaign ideas and reproducible production systems | Outcome, vertical, engagement evidence, pack context | Save/copy and create client asset |
| AI explorer | Track new models and model-specific techniques | Canonical model identity, release state, freshest examples | Visit model hub or generator |
| Editor / researcher | Curate source-backed items and repair ambiguous metadata | Original post, source language, rights and confidence | Review, approve or hold |

## 6. Product principles

1. **Outcome before medium.** The home page starts with the result the creator wants, while media and model remain strong secondary filters.
2. **Show the result first.** Every discovery unit begins with source media or a clearly marked evidence preview.
3. **Provenance beside utility.** Original creator, post, language, capture time and metrics live next to the reusable prompt.
4. **Inference is visible.** Reconstructed prompts always display their confidence and basis.
5. **Hot is explainable.** Trending status is based on captured, timestamped evidence rather than an unexplained badge.
6. **English by default, original preserved.** English unifies discovery; the source text and language remain accessible.
7. **Edited and exhaustive layers coexist.** Curated Opportunity Plays serve newcomers; full search and facets serve power users.
8. **One canonical item, many discovery paths.** Model, outcome, category, medium and packs point to the same prompt detail rather than creating duplicates.

## 7. Information architecture

```text
Ancher Prompt Library
├── /                                   English home / editorial discovery / x-default
│   ├── Featured specimen
│   ├── Opportunity Plays
│   ├── Trending now
│   ├── Browse by outcome
│   ├── Browse by model
│   ├── Browse by medium and craft
│   └── How the library works
├── /discover                           Search + faceted gallery
├── /prompts/{intent-slug}              Governed, indexable keyword collection
├── /plays/{play-slug}                  Curated, ordered opportunity pack
├── /p/{prompt-slug}-{stable-id}        Canonical prompt detail
├── /models/{model-slug}                Governed model hub
├── /outcomes/{outcome-slug}            Money / job-to-be-done gallery
├── /categories/{category-slug}         Production category gallery
├── /media/{medium-slug}                Image / video / web / 3D / other
├── /trending/{period}                  24h / 7d / 30d ranked gallery
└── /generate/{destination}             Validated internal hand-off
```

English uses the shortest canonical route and is also `x-default`. All non-English public routes use the same canonical entities beneath a locale prefix such as `/ja/...`. The English slug remains stable after publication; localized labels and copy may change without creating a new entity.

The collection and detail namespaces are intentionally distinct. A keyword landing owns one durable search intent; every collection, filter, play and model hub links to the same `/p/` PromptItem rather than creating duplicate detail URLs.

## 8. Discovery taxonomy

### 8.1 Primary home-page outcomes

| Outcome | Promise | Example workflows |
| --- | --- | --- |
| Sell a product | Produce creative that helps merchandise convert | TikTok Shop UGC, Amazon listing, DTC product film, Shopify hero, virtual try-on, 3D configurator |
| Grow an audience | Create repeatable formats for reach and retention | Short-form hooks, creator series, carousels, thumbnails, memes, faceless channels |
| Win clients | Turn skill demonstrations into sellable proof | Spec ads, portfolio pages, pitch visuals, brand concepts, case studies |
| Launch a site or tool | Move from idea to credible web presence | Landing pages, SaaS UI, waitlists, interactive demos, e-commerce storefronts |
| Ship creative faster | Compress a production workflow | Storyboards, campaign kits, localization, batch assets, repurposing, edit workflows |

### 8.2 Secondary facets

- **Model:** governed canonical model relation; aliases never become automatic canonical values.
- **Production category:** brand and marketing, e-commerce, social creator, website and front-end, 3D/spatial, video and film, editorial, sales, education, operations.
- **Medium:** image, video, web/code, 3D, audio/voice/music, text/agent, multimodal.
- **Prompt task:** generate, edit, reconstruct, style transfer, consistency/reference, motion/camera, script/hook, structured output, automation.
- **Craft:** use case, style, subject, output format, industry, audience and channel.
- **Time:** newest, 24 hours, seven days, 30 days and evergreen.

Facets are non-exclusive. One item may be Video + E-commerce + Affiliate/UGC + Product Film + Kling 3.0 while remaining a single canonical prompt item.

## 9. Home-page experience

### 9.1 Fixed navigation

The navigation contains the Ancher wordmark, `Discover`, `Models`, `Outcomes`, `GitHub`, `About`, a compact search trigger and one primary `Start creating` action. It uses `mix-blend-mode: difference` over alternating near-black and paper stages. On unsupported or reduced-transparency contexts, it falls back to an explicit solid paper or near-black treatment with equivalent contrast.

### 9.2 Hero: “Find what works. See how it was made.”

The hero is a 280svh scroll stage with a 100svh sticky inner on near-black. A drawn canvas of 46 contour lines moves behind the copy; every ninth line uses the ice accent. The headline uses a large serif wordmark with one italic ice phrase. A live trust strap shows database-derived item count and last successful refresh rather than hard-coded marketing numbers.

The hero advances on four independent variables:

- vertical position from 0 to -70px;
- scale from 1 to 0.82;
- content alpha from 1 to 0;
- vignette opacity from open to closed.

The featured specimen is a quiet framed object showing a result preview, model, outcome and freshness. Its only card-level action is `Open prompt`.

### 9.3 Opportunity Plays rail

This 340svh pinned stage translates a five-card non-wrapping rail by its measured overflow width. Each play is an editorial object, not a saved query.

Required play fields:

- title and one-sentence thesis;
- primary outcome and channel;
- freshness date;
- number of approved prompts;
- representative media preview;
- editor/curator;
- ordered member preview;
- `Explore play` action.

Initial prototype plays:

1. TikTok Shop UGC Launch.
2. DTC Product Page Conversion.
3. Viral 3D Explainers.
4. Landing Page in a Weekend.
5. Creator Series That Compounds.

### 9.4 Trending now gallery

The home page shows eight prompts from a selected period with a visible `captured at` or `last refreshed` label. Cards prioritize:

1. source media;
2. concise English title;
3. model and medium;
4. primary outcome;
5. creator handle;
6. a compact heat cue with an explanation available on detail.

Cards do not display the full prompt or all six social counters. Selecting a card opens the canonical detail view.

### 9.5 Browse by outcome

Five large editorial index cards introduce the primary outcomes. Each shows an outcome promise, two example production tasks, a current approved item count and one directional action.

### 9.6 Browse by model

Model cards show canonical name, vendor, media/capability, verified availability state, approved prompt count, last verified date and `View prompts`. Unverified aliases such as `Seedance 2.5` and `K3` must never appear as verified model cards. They may appear only in an internal review state or a public editorial note that clearly says the identity is unverified.

### 9.7 Process stage

A 380svh near-black sticky stage explains trust through four cumulative steps:

1. **Collect** — concentric rings represent discovery across source queries.
2. **Verify** — a phyllotaxis point field lights one evidenced source.
3. **Reconstruct** — a five-by-five grid strikes out unsupported guesses, leaving one reviewed candidate.
4. **Publish** — a settled square and centre mark represent a canonical item.

The right-hand canvas is redrawn entirely at each step. The left rows accumulate activation and receive an ice left border. A serif index moves from `01` to `04`.

### 9.8 Category index and closing statement

The category index groups Production, Medium, Prompt Task, Channel and Craft into ruled columns. The final 280svh stage returns to the paper ground with 26 parallax contour lines and the statement: `The useful prompt is not the text alone. It is the evidence, the result, and the path forward.`

The footer exposes GitHub, contribution guide, source policy, takedown, changelog and generator links.

### 9.9 Search-intent landing pages

The site does not index every Discover filter combination. A finite set of editorial landing pages converts verified keyword clusters into useful Prompt collections. Each page must answer one clear task and add value beyond an imported feed.

An indexable landing page contains:

- a unique title, H1 and original task explanation;
- a reviewed Prompt gallery linked to canonical `/p/` details;
- the selection method, source/capture boundary and separate `last reviewed` and `data refreshed` times;
- practical usage steps, verified model compatibility and honest limitations;
- related outcome, model, play and guide links chosen for the next task;
- self canonical, eligible locale alternates, social metadata and breadcrumb markup;
- a real copy or generation path; a generator claim is forbidden until the capability is verified.

Publication requires at least 10 approved, deduplicated PromptItems, or at least 5 approved PromptItems plus a substantial original workflow, tested example, tool or comparison. There is no arbitrary minimum word count. Pages that have demand but do not meet the content gate remain `HOLD` and `noindex`.

Initial Prompt Library candidates are:

| Priority | Route | Search intent | Minimum release proof |
| --- | --- | --- | --- |
| P0 | `/prompts/ai-video-prompts` | reusable AI video prompts | 10 approved items across at least two verified model lanes |
| P0 | `/prompts/product-photography-prompts` | commerce-ready product visuals | 10 rights-safe, source-backed items |
| P0 | `/prompts/landing-page-prompts` | landing page and front-end prompting | 5 reviewed examples plus a tested web-prompt workflow |
| P0 | `/outcomes/tiktok-shop-ugc` | creator/e-commerce selling workflow | one complete play plus 8 approved items |
| P1 | `/prompts/virtual-try-on-prompts` | fashion try-on generation/editing | verified model capability and likeness/IP policy |
| P1 | `/prompts/ai-comic-prompts` | comic and manga creation | shared SERP intent and differentiated reviewed inventory |
| P1 | `/prompts/3d-design-prompts` | 3D/spatial/product concepts | reproducible examples, not inspiration-only posts |

The supplied `ai knowledge management software`, `second brain app` and `research brief template` clusters remain candidates for Ancher's knowledge-product site. They enter this Prompt Library only when the library has real source-backed workflows that satisfy those tasks; search volume alone is not a reason to mix product intent.

## 10. Discover gallery

### 10.1 Controls

The discover surface supports:

- free-text search across English title, summary, prompt, creator and aliases;
- model, outcome, production category, medium, task, language and time filters;
- sort by `Trending`, `Newest`, `Most bookmarked` and `Editorial`;
- removable active-filter tokens;
- stable URL parameters so a filtered gallery can be shared;
- result count and last refresh time;
- clear empty and partial-data states.

Discover parameters are interaction state, not programmatic landing pages. Internal search, sort permutations, empty combinations and arbitrary multi-facet URLs are excluded from sitemaps and render `noindex`. An editor may promote a proven combination to a governed search-intent landing record with its own canonical path.

### 10.2 Gallery behavior

- Desktop uses a three-column masonry-compatible grid without visual reordering that harms keyboard navigation.
- Tablet uses two columns; mobile uses one column.
- Media respects original aspect ratio inside bounded frames and never uses layout-shifting unknown dimensions.
- Video cards show a poster, duration and explicit play control; they do not autoplay with sound.
- A `link_only` public X source may use X's official, privacy-aware embed instead of copying media. It must hydrate lazily with `dnt` enabled, keep a visible original-post action, preserve a local drawn fallback, and never be labelled as an API-ingested or rights-cleared derivative.
- Hand-built X iframe URLs are prohibited: the supported widget/oEmbed path must establish the final embed URL, and a refused/deleted/protected source returns to the drawn/source-link fallback.
- Pagination or `Load more` preserves focus and URL state. Infinite scroll alone is not acceptable.
- Filters can combine facets but never duplicate a PromptItem in one result set.

### 10.3 Empty and error states

- **No results:** explain the active constraints and offer to clear the narrowest filter.
- **Partially refreshed:** show the newest completed snapshot and a non-blocking freshness warning.
- **Source unavailable:** retain the editorial record but remove or replace inaccessible media according to rights policy.
- **Model unverified:** route the record to review; do not show it in the canonical model filter.

## 11. Prompt detail experience

### 11.1 Above the fold

The detail page contains:

- breadcrumb: library → primary outcome → model;
- English title and concise editorial summary;
- ordered source-media gallery;
- model, medium, production scenario and freshness;
- creator card with avatar when permitted, handle and `View original on X`;
- captured social metrics and capture time;
- one primary `Generate in Ancher` action;
- one secondary `Copy prompt` action.

### 11.2 Prompt provenance stack

The page presents three distinct blocks and never silently merges them:

1. **Original prompt** — verbatim author text when available, original language and exact source link.
2. **English version** — reviewed English translation or normalization, with translation state.
3. **Reconstructed prompt** — Ancher's hypothesis when the author did not provide a complete prompt, with `Reconstructed` label, confidence, evidence basis, method version and reviewer.

If the original prompt is missing, its block says `No author-provided prompt was found` rather than disappearing. If the reconstructed prompt has not passed review, copying and generation are disabled.

### 11.3 Structured prompt anatomy

Where relevant, the reusable prompt is decomposed into:

- subject and scene;
- style and visual language;
- composition and framing;
- lighting and mood;
- camera and motion;
- timing/shot sequence for video;
- interaction/layout for web;
- materials/geometry for 3D;
- negative constraints;
- model parameters and required reference assets;
- adaptation notes and expected result.

### 11.4 Metrics and heat explanation

The metrics panel may display views, likes, replies, reposts, bookmarks and quotes only when each value was actually captured. Missing values display as unavailable, never zero. The heat explanation identifies the ranking window and capture time without exposing a misleading “live” claim.

### 11.5 Related discovery

Related prompts prioritize, in order:

1. same outcome and compatible model;
2. same Opportunity Play;
3. same production category and medium;
4. editorially related items.

The page always provides a route back to the parent outcome, model and discover gallery.

## 12. Generation hand-off

`Generate in Ancher` sends only an approved structured prompt and explicitly selected media references. Before navigation, the system validates that the destination supports the item's medium and required inputs.

If an internal generator is unavailable, the UI offers `Copy prompt` and a verified external destination as a secondary option. The destination and last verified time remain visible. The page never sends an inferred prompt to a third party without an explicit user action.

## 13. Open-source experience

The public site links to the project's GitHub repository from the fixed nav and footer. A contribution surface explains how to:

- suggest a new source post;
- correct model or taxonomy metadata;
- improve an English translation;
- propose or test a reconstructed prompt;
- report a rights or attribution problem;
- inspect the public data schema and refresh history.

GitHub is a distribution and collaboration surface, not the authority for secrets, protected raw API responses or media that cannot be redistributed.

## 14. Visual system

### 14.1 Palette

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#F5F5F2` | Default ground |
| Tinted paper 1 | `#E9E8E4` | Alternate band |
| Tinted paper 2 | `#DEDFDB` | Dense index band |
| Near-black | `#090B0C` | Dark stages and primary ink |
| Sage | `#B8C0BC` | Secondary contour marks |
| Clay | `#C9C3B9` | Drawn plates and quiet data blocks |
| Ice blue | `#B9E5F3` | Rare emphasis marks only |
| Hairline | `rgba(9,11,12,.14)` | Rules and frames |
| Muted text | `rgba(9,11,12,.56)` | Metadata |

Ice blue is never a large decorative fill. It is limited to an italic clause, active step border, index numeral, selected point, every ninth contour line and the single primary button state.

### 14.2 Typography

- Instrument Serif 400, roman and italic: hero, section headlines, model names, index numerals and editorial statements.
- DM Sans variable 300: body and descriptions; 400: UI and controls.
- System monospace, 10.5px, uppercase, `letter-spacing: .14em`: straps, timestamps, metrics labels and small furniture.
- Display serif tracking ranges from `-.03em` to `-.05em`; line height ranges from `.9` to `1.0`.

If the preferred fonts cannot load, fallbacks preserve contrast between serif display, sans body and monospace metadata without blocking content.

### 14.3 Layout

- Page width is `91.5vw` with a `1360px` cap; below 900px it becomes `89vw`.
- Radii are zero except native focus rings and media masking required by source assets.
- No decorative gradients, soft card shadows or icon fonts.
- Hairline rules, offset hard shadows and drawn diagrams provide structure.
- Source photographs and videos are allowed only as evidence inside the content gallery; all decorative imagery is drawn. This resolves the Luxury Serif “no photography” direction with the product requirement to show original post media.

### 14.4 Motion

- Global easing: `cubic-bezier(.16,1,.3,1)`.
- Headlines, ledes and statement columns split into per-word spans rising `0.38em` on a 38ms stagger.
- Cards, rows, steps, buttons, nav links and footer lines use independent `data-rev` delays between 40ms and 90ms.
- One requestAnimationFrame-throttled scroll coordinator writes stage progress to CSS custom properties.
- Intersection-based reveals unobserve after entry.
- The full home page targets roughly 120–200 independently moving elements without animating layout properties.

### 14.5 Reduced motion

When `prefers-reduced-motion: reduce` is active:

- pinned stages become normal document sections;
- horizontal rails become wrapped or horizontally scrollable lists with visible controls;
- canvas animation stops on a legible static frame;
- word and item reveals render immediately;
- all content and actions remain available in the same reading order.

## 15. Responsive behavior

| Width | Navigation | Gallery | Detail | Pinned stages |
| --- | --- | --- | --- | --- |
| ≥1200px | Full fixed nav | 3 columns | 2-column media + evidence rail | Full choreography |
| 700–1199px | Compact links + search | 2 columns | stacked evidence after media | Shorter pinned distances |
| <700px | wordmark + menu + primary action | 1 column | single reading column | normal-flow or short sticky stages |

No horizontal page overflow is permitted at 320px. Media, prompt code blocks and long URLs wrap or scroll within their own bounds.

## 16. Accessibility and trust

- All interactive elements are keyboard reachable with a visible focus indicator.
- Semantic headings follow a single logical hierarchy.
- Gallery media has useful alt text; decorative canvases are hidden from assistive technology.
- Color is never the only status signal.
- Text and controls meet WCAG 2.2 AA contrast.
- Prompt tabs or accordions expose state with native semantics and labels.
- Copy actions announce success without moving focus.
- Metric labels include the captured time and never claim live values.
- Original, translated and reconstructed text are distinguishable to screen-reader users, not only by color.

## 17. User scenarios and acceptance examples

### Scenario A — Find a monetizable workflow (P0)

**Given** a creator arrives without a model preference, **when** they choose `Sell a product`, **then** they see approved e-commerce workflows and can narrow them by channel, model and medium without duplicate results.

### Scenario B — Inspect provenance (P0)

**Given** a user opens a prompt, **when** they inspect the evidence panel, **then** they can identify the creator, original post, source language, capture time, available metrics and prompt provenance before copying or generating.

### Scenario C — Use a reconstructed prompt safely (P0)

**Given** the source post contains no complete prompt, **when** the user opens the reusable prompt, **then** it is labelled `Reconstructed Prompt`, displays confidence and evidence basis, and is enabled only after review.

### Scenario D — Explore a current model (P1)

**Given** a user selects a canonical model, **when** they open its hub, **then** they see the verified model status, last verification date and latest compatible prompts. Ambiguous aliases do not silently populate the hub.

### Scenario E — Use the site without motion (P1)

**Given** reduced motion is requested, **when** the home page loads, **then** all sections remain available in logical order with no essential interaction depending on scroll choreography.

### Scenario F — Contribute through GitHub (P1)

**Given** a contributor finds an error, **when** they follow `Contribute`, **then** they can choose a structured correction path and understand which public data can be edited without exposing protected source records.

## 18. Functional requirements

- **UX-FR-001**: The home page must present Opportunity/Outcome before Model and Medium navigation.
- **UX-FR-002**: Every gallery item must link to one canonical prompt detail.
- **UX-FR-003**: Every public prompt detail must expose at least one original source URL and its capture time.
- **UX-FR-004**: Every prompt detail must distinguish original, English and reconstructed prompt states.
- **UX-FR-005**: Missing metrics must remain unknown rather than render as zero.
- **UX-FR-006**: Trending items must expose the ranking period and last computed/captured time.
- **UX-FR-007**: Search and filters must be shareable through stable URL state.
- **UX-FR-008**: Filters must support Model, Outcome, Production Category, Medium, Prompt Task, Language and Time.
- **UX-FR-009**: The detail gallery must preserve media order, type and aspect ratio.
- **UX-FR-010**: The primary detail action must validate generator compatibility before hand-off.
- **UX-FR-011**: An unreviewed reconstructed prompt must not be copyable or generatable.
- **UX-FR-012**: The public UI must default to English while preserving a visible route to the source-language text.
- **UX-FR-013**: Model pages must use a governed canonical identity and visible availability state.
- **UX-FR-014**: Curated Opportunity Plays must store an editorial thesis, order and freshness rather than act as query aliases.
- **UX-FR-015**: All motion-dependent content must have an equivalent reduced-motion presentation.
- **UX-FR-016**: The site must provide a visible GitHub/contribution path and a rights/attribution reporting path.
- **UX-FR-017**: Public counts and freshness claims must be generated from the latest completed data snapshot.
- **UX-FR-018**: The prototype must include functional home discovery, combined filtering, detail opening, prompt provenance switching, copying and a non-destructive generation hand-off demonstration.
- **UX-FR-019**: Every indexable keyword landing must own one documented SEMrush/SERP intent and one canonical route decision (`CREATE`, `UPDATE`, `MERGE`, `HOLD` or `REJECT`).
- **UX-FR-020**: Arbitrary filter, sort, internal-search, empty and preview URLs must not be emitted in XML sitemaps or treated as independent index targets.
- **UX-FR-021**: An indexable landing must meet the reviewed inventory/original-value gate in section 9.9 and expose its selection method and freshness boundary.
- **UX-FR-022**: Page title, H1, canonical, breadcrumb, hreflang, sitemap entry and internal links must resolve to the same governed URL identity.
- **UX-FR-023**: Every search-intent landing must link to canonical PromptItem details and at least one useful next-step hub without duplicating PromptItem content.
- **UX-FR-024**: Only a locale with current `ready` translation status may be advertised as an indexable alternate; fallback-only content must not masquerade as a translated page.

## 19. Success criteria

- In moderated prototype tests, at least 8 of 10 participants can find a relevant prompt for a stated production outcome within 120 seconds.
- At least 9 of 10 participants can correctly identify whether a displayed prompt is author-provided or reconstructed.
- At least 9 of 10 participants can reach the original post and identify when engagement was captured.
- All public prototype items expose required provenance fields; no item uses an unverified model alias as canonical.
- Every primary path—home to outcome, home to model, gallery to detail, detail to copy/generate—can be completed by keyboard and at 320px width.
- No public page hard-codes a corpus count or refresh claim independently from its data snapshot.
- Every indexed collection can demonstrate its keyword decision, reviewed inventory gate, canonical identity and original value; no indexed URL exists solely because a filter permutation was generated.

Detailed quantitative gates and test methods live in [Spec 003](../003-acceptance-quality/spec.md).

## 20. Assumptions and dependencies

### Assumptions

- The working product name is `Ancher Prompt Library`; naming may change without changing the information architecture.
- English is the canonical editorial language.
- The initial prototype uses curated, non-sensitive fixtures rather than live X crawling.
- Source media in the prototype is drawn or displayed through an official public-source embed unless redistribution rights are known. Embedding remains `link_only`, does not grant redistribution rights and does not enter the public API-ingestion projection.
- The first implementation milestone demonstrates one home experience and one canonical detail flow, not every production route. Subsequent SEO milestones promote only reviewed, evidence-backed collection pages from the governed URL registry.

### Dependencies

- Governed Model, Taxonomy, SourcePost and PromptItem contracts from [Spec 002](../002-ingestion-cms/spec.md).
- Rights, takedown and source-availability policy before production media ingestion.
- Approved Ancher generator destination and payload contract before live hand-off.
- Quality, performance and accessibility gates from [Spec 003](../003-acceptance-quality/spec.md).

## 21. Scope boundary for implementation

M1 may implement the specified experiences with static or local structured data, but it must not imply that ingestion, metrics, translations or generation are live when they are fixtures. M2 introduces scheduled ingestion and CMS workflow only after source access, licensing and security decisions are approved.
