# Survey: AI-model, X-prompt, and production taxonomy for Ancher

Status: Done · Owner: Product research · Date: 2026-08-14 · Updated: 2026-08-15 · Sources checked: 2026-08-15

## Research question

What should Ancher collect first from X and first-party model sources so that the
site can be a fresh, English-first prompt library for creators—not merely a list
of image/video prompts—and what taxonomy, evidence, and ranking rules make the
result useful for *making money* as well as exploring models?

This survey turns the project brief and `references/ziye的视频会议.md` into a
collection plan. It deliberately expands beyond the supplied terms (K3,
Seedance 2.5, e-commerce, landing pages and 3D) into the work users actually
hire, sell, publish, or use to acquire customers for.

## Decision summary

1. Launch with **three non-exclusive browse axes**: Model, Production Category,
   and Outcome (Money / job-to-be-done), plus Trending as a ranked feed. Do not
   make Media the primary IA: a strong TikTok product-ad prompt is simultaneously
   video, e-commerce, paid acquisition, and creator-content.
2. Store original X evidence immutably, but display an English normalized title,
   summary, prompt, and a separately labelled **reverse-engineered prompt**. The
   latter is editorial inference, never an author quotation.
3. Use model-specific collection recipes. Multimodal video posts and web-design
   posts require radically different prompt fields; one generic `prompt` text
   loses the valuable evidence.
4. Start with the eight model / model-family lanes below. **Seedance 2.5 is not
   verified**; use `Seedance 2.0` as the canonical lane and retain `seedance 2.5`
   as a monitored alias. **K3 is ambiguous**; treat it as a discovery alias,
   probably `Kling 3.0`, pending a source URL or handle from the requester.
5. Rank on engagement *rate and absolute evidence*, not likes alone. X counters
   are volatile and often inaccessible to non-logged-in collection, so retain a
   timestamped snapshot and degrade gracefully when any counter is missing.

## Source and collection map

```text
                     official model releases / prompt guides
                                      │
                         model names + capabilities
                                      ▼
X original posts ──► ingest candidate ──► provenance + media archive
   (URL / media /                   │                 │
    counters / thread)              │                 ├── original text & language
                                    ▼                 └── source URL + capture time
                           editorial enrichment
                       ┌────────────┼─────────────┐
                       ▼            ▼             ▼
                English normalizer  taxonomy   reverse prompt
                       │            │             │
                       └────────────┴──────┬──────┘
                                            ▼
                        Model / Category / Outcome galleries
                           Trending · Prompt detail · Generate CTA
```

The item is not published merely because a model name appears in its text.
Publication requires a public source URL, an actual prompt or enough visible
output to create an explicitly labelled reconstruction, a rights-safe media
strategy, and a category confidence score.

## 1. Current model watchlist

“Hot” here means a recent production-ready release/capability that supports a
distinct, collectable prompt workflow; it is **not** an unverified claim that one
model is globally best. Names, dates, and capabilities below are grounded in the
linked vendor materials.

| Priority | Canonical lane | What to collect | Primary source / verification | Search aliases |
| --- | --- | --- | --- | --- |
| P0 | Seedance 2.0 | Multimodal video: reference-led ads, music clips, transitions, camera studies, product films | ByteDance launched it on 2026-02-12. It supports text, image, audio and video inputs; up to 9 images, 3 videos, and 3 audio clips are claimed on the launch page; 15-second multi-shot audiovisual output is a key format. [Official launch](https://seed.bytedance.com/blog/seedance-2-0-official-launch) · [model page](https://seed.bytedance.com/en/seedance2_0) | `Seedance 2`, `Seedance 2.0`, `Seedance2`, `字节 Seedance`, `即梦 Seedance`, `CapCut Seedance` |
| P0 | Kling 3.0 / Kling Image 3.0 / Omni | Cinematic video, product/video ads, character consistency, reference-led editing | An official vendor news release states the 3.0 series (Video 3.0, Video 3.0 Omni, Image 3.0, Image 3.0 Omni) went global on 2026-02-05. [Vendor release](https://prtimes.jp/main/html/rd/p/000000004.000164176.html) | `Kling 3`, `Kling 3.0`, `Kling Omni`, `可灵 3.0`, `可灵`, `Kling AI` |
| P0 | Veo 3.1 | Audio-native video, ingredient/reference workflows, first/last-frame transitions, outpainting, object insertions | Google’s model page documents 3.1, native audio, reference images, first/last frame, outpainting and object insertion. [Google DeepMind Veo](https://deepmind.google/models/veo/) | `Veo 3.1`, `Veo 3`, `Google Flow`, `ingredients to video`, `first and last frame` |
| P0 | GPT-Image-1.5 / ChatGPT Images | Image generation and editing, typography-heavy assets, product/e-commerce imagery, UI/marketing concepts | OpenAI’s 2025 announcement identifies `GPT-Image-1.5` in the API and its stronger instruction following and editing. [OpenAI announcement](https://openai.com/index/new-chatgpt-images-is-here/) | `GPT Image 1.5`, `ChatGPT Images`, `gpt-image-1.5`, `4o image`, `ChatGPT image prompt` |
| P1 | ChatGPT Images 2.0 | Posters, editorial graphics, text-on-image, detailed visual control | OpenAI introduced ChatGPT Images 2.0 on 2026-04-21. Treat the product name separately from API availability until the current API documentation confirms an API model ID. [OpenAI announcement](https://openai.com/index/introducing-chatgpt-images-2-0/) | `ChatGPT Images 2.0`, `ChatGPT image`, `OpenAI image prompt` |
| P1 | Runway Gen-4.5 | Cinema, fashion, film previsualization, branded motion, precise motion/camera prompts | Runway announced Gen-4.5 on 2025-12-01, emphasizing motion, prompt adherence and visual fidelity. [Runway research release](https://runwayml.com/research/introducing-runway-gen-4.5?id=RunwayGen-4.5) | `Runway Gen-4.5`, `Gen 4.5`, `Runway prompt`, `Runway video` |
| P1 | Seedream 5.0 Lite | Image-design, visual search/reasoning-assisted image work, localized China-market prompts | ByteDance’s current model index lists Seedream 5.0 Lite as a unified multimodal image-generation model with thinking and online search. [Seed models](https://seed.bytedance.com/en/models) | `Seedream 5`, `Seedream 5.0 Lite`, `豆包 Seedream`, `即梦`, `Doubao image` |
| P1 | Seed3D 2.0 | E-commerce product assets, game/AR assets, 3D concepts, image-to-3D workflows | ByteDance’s 2026-04-23 release positions Seed3D 2.0 around geometry and material quality for production use. [Official release](https://seed.bytedance.com/en/blog/seed3d-2-0-released-higher-precision-and-greater-usability) | `Seed3D 2.0`, `Seed3D`, `image to 3D`, `AI 3D model`, `3D asset prompt` |

### Names explicitly checked

- **“Seedance 2.5”**: as of the survey date, ByteDance’s official model index and
  official launch material identify `Seedance 2.0`, not `2.5`. Do not create a
  canonical `Seedance 2.5` landing page or present posts using that string as
  verified model content. Keep it in a raw-alias monitor and route it to manual
  review.
- **“K3”**: this is too ambiguous to normalize automatically. Search results show
  public discussion frequently shortens **Kling 3.0** to “Kling 3”, but `K3` also
  has unrelated meanings. The site must record `claimed_model_text: "K3"`, set
  `canonical_model: null`, and require an editor to assign Kling 3.0 only after
  inspecting the original post/media. Never map `K3` with a blanket synonym rule.
- **Sora 2**: it is historically relevant for existing prompts but not a priority
  generator destination: OpenAI says the Sora web/app experience ended
  2026-04-26 and the API ends 2026-09-24. Import legacy examples only with an
  “availability ending” warning. [OpenAI help article](https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation?video=suv-in-the-dust)

## 2. Taxonomy: browse by production value, without losing media or model

Each Prompt item receives multiple tags. `primaryOutcome` is mandatory; no more
than one primary tag per facet prevents filter spam. A user can enter from the
homepage by money outcome, then narrow by model and media.

| Facet | Required top-level values | Useful examples / query vocabulary |
| --- | --- | --- |
| **Outcome (primary browse)** | Audience growth; Lead generation; E-commerce conversion; Affiliate / UGC income; Client services; Product launch; Content operations; Internal productivity; Learning / portfolio | `TikTok Shop`, `TikTok affiliate`, `UGC ad`, `creator ad`, `DTC`, `Shopify`, `Amazon listing`, `Etsy`, `UGC portfolio`, `freelance`, `agency`, `newsletter growth`, `lead magnet`, `viral hook`, `faceless channel` |
| **Production category** | Brand & marketing; E-commerce & retail; Social creator; Website & front-end; 3D / spatial / product; Video & film; Editorial & publishing; Sales & customer success; Education; Operations / automation | `product hero`, `performance creative`, `landing page`, `SaaS`, `web app`, `UI concept`, `Framer`, `Webflow`, `3D configurator`, `digital twin`, `storyboard`, `short-form`, `pitch deck`, `workflow` |
| **Medium / capability** | Image; Video; Web / code; 3D; Audio / music / voice; Text / agent; Multi-modal | `text-to-image`, `image edit`, `image-to-video`, `reference video`, `first-last-frame`, `text-to-3D`, `image-to-3D`, `vibe coding`, `web clone`, `voiceover` |
| **Prompt task** | Generate; Edit; Recreate / reverse prompt; Style transfer; Reference / consistency; Motion / camera; Script / hook; Structured output; Automation | `prompt breakdown`, `JSON prompt`, `shot list`, `camera movement`, `product consistency`, `before after`, `remix`, `clone this`, `system prompt` |
| **Audience / vertical** | Creator; solopreneur; marketer; designer; developer; store owner; agency; educator; real estate; food/beauty/fashion/fitness/travel/gaming | `beauty UGC`, `restaurant reel`, `fashion campaign`, `real estate listing`, `Amazon product`, `mobile game asset` |
| **Style / subject (secondary facets)** | Product, people/character, typography, UI, food, fashion, architecture, cinematic, editorial, anime, 3D render | `packshot`, `flat lay`, `isometric`, `brutalist`, `luxury`, `stop motion`, `ASMR`, `unboxing`, `before/after` |

### Recommended outcome-first homepage clusters

1. **Sell a product** — product photos, virtual try-on, product films, TikTok Shop,
   listing assets, storefront/landing page, 3D configurator.
2. **Grow an audience** — short-form hooks, AI UGC, viral trends, faceless
   channels, series formats, thumbnail/carousel assets.
3. **Win clients** — spec ads, portfolio sites, pitch/strategy visuals, fast
   prototypes, brand concepts, case-study assets.
4. **Launch a site or tool** — landing pages, SaaS UI, e-commerce storefronts,
   design systems, front-end components, interactive 3D.
5. **Ship creative faster** — storyboards, campaign kits, repurposing, localized
   creatives, batch generation, video editing/extension.

This respects the meeting’s desired “hot + money” framing while preserving
`Model`, `Media`, `Use case`, and `Style` as powerful filters rather than
competing top-level architectures.

## 3. Query library and collection recipes

Search each lane in English first, then repeat high-performing recipes in
Chinese, Japanese, Korean, Spanish, Portuguese, and French. The canonical site
copy remains English; `originalLanguage` and original post text remain preserved.

### Query construction

```text
(model alias OR capability) + (production job) + (prompt-signal)
                                      │
             ┌────────────────────────┼───────────────────────────┐
             ▼                        ▼                           ▼
       model terms              production terms             prompt signals
  "Seedance 2.0"          "TikTok Shop" OR "product ad"  prompt OR workflow
  "Veo 3.1"               "landing page" OR "Shopify"    "prompt below"
  "Kling 3.0"             "3D configurator"              "exact prompt"
  "GPT Image 1.5"         "UGC" OR "affiliate"          "JSON" OR "thread"
```

### High-yield X web-research query combinations

| Lane | Browser-research starting point; compile to the API registry before scheduled collection |
| --- | --- |
| Seedance | `("Seedance 2.0" OR Seedance2) (prompt OR "prompt below" OR workflow) min_faves:20 -filter:replies`; add `("product ad" OR UGC OR "TikTok Shop" OR transition OR "camera movement")` |
| Kling | `("Kling 3" OR "Kling 3.0" OR "Kling Omni") (prompt OR "exact prompt") min_faves:20`; add `commercial OR "product film" OR "character consistency" OR "AI UGC"` |
| Veo / Flow | `("Veo 3.1" OR "Google Flow" OR "ingredients to video") (prompt OR workflow) min_faves:20`; add `"first and last frame" OR outpainting OR "object insertion"` |
| OpenAI image | `("GPT Image 1.5" OR "ChatGPT Images" OR "ChatGPT Images 2.0") (prompt OR "prompt breakdown") min_faves:20`; add `ecommerce OR "product photography" OR poster OR "landing page"` |
| Web / frontend | `(prompt OR "vibe coding" OR "recreate this") ("landing page" OR "e-commerce" OR Shopify OR Framer OR Webflow OR "3D website" OR "UI component") min_faves:20` |
| Money / creator | `(prompt OR workflow) ("TikTok Shop" OR affiliate OR UGC OR "faceless channel" OR "creator ad" OR DTC OR "Amazon listing") min_faves:20` |
| 3D | `(prompt OR workflow) ("image to 3D" OR "AI 3D" OR "3D configurator" OR "3D product") min_faves:10` |
| Multilingual | Translate only the production and prompt signals: Chinese `提示词/工作流/同款/教程`, Japanese `プロンプト/作り方`, Korean `프롬프트/워크플로`, Spanish `prompt/flujo de trabajo`, Portuguese `prompt/tutorial`, French `prompt/tutoriel`. Pair with the canonical model names and local model aliases. |

**Use `min_faves` only in the browser-research notation shown above**, then
compile to the API's `min_likes` before collection and score with actual
captured counters. It will miss new posts with fast-rising views, so a separate
recency query has no minimum threshold and samples the last 24 hours.

### Search coverage cadence and quantitative targets

| Crawl | Scope | Acceptance target |
| --- | --- | --- |
| Every 2 hours | P0 model aliases + high-velocity money/creator and web queries; past 72h | 100% of P0 query set run; dedupe by X status ID; candidate freshness p90 <= 3h |
| Daily | P1 models, each production category and all six language query families | at least 1 query per model × category pair in rotating schedule; 90% query success rate |
| Weekly | Synonym discovery; new official releases; low-coverage audit | at least 10 new terms reviewed; no P0 model has < 20 eligible candidates/week after week 2 unless source scarcity is recorded |
| Editorial publish | scored candidates | 95% have original URL, capture timestamp and English title; 100% display an original-vs-inferred prompt label; 0 published items use an unverified model alias as canonical model |

### Ranking: heat is a transparent, time-decayed score

At capture time store `views`, `likes`, `replies`, `reposts`, `bookmarks` where
publicly available, not a single opaque “viral” number. Calculate, with missing
metrics treated as **unknown**, not zero:

```text
engagement = likes + 2*reposts + 2*replies + 3*bookmarks
rate       = engagement / max(views, 1)
velocity   = log1p(views) / max(age_hours, 1)^0.35
heat       = 0.45*percentile(log1p(engagement))
           + 0.35*percentile(rate, minimum_views=1,000)
           + 0.20*percentile(velocity)
```

Gate “Hot” at `views >= 5,000 AND engagement >= 50`, or an editor-approved
high-rate exception (`views >= 1,000`, `rate >= 3%`, `engagement >= 30`). Display
the captured time beside metrics and re-capture after 24h/7d. Posts with unknown
views can be “Featured” after review but must not receive a numerical heat rank.

## 4. Verifiable X examples and what to store

The table has deliberately few samples: it proves that the schema works and
demonstrates retrieval quality; it is not represented as a complete crawl. Values
are snippets visible to the search crawler on the survey date and may change on
X. Click the original URL before publishing, especially for thread prompts and
media licensing.

| X source | Lane / use case | Visible evidence at capture | Why it qualifies / editorial handling |
| --- | --- | --- | --- |
| [@chatcutapp: Seedance 2.0 guide](https://x.com/chatcutapp/status/2041763561333264865) | Seedance 2.0 · multi-reference product/brand video | 5,169 views; 3 replies; 10 reposts; 98 likes; 178 bookmarks. Includes an explicit time-coded prompt and asset-role formula. | High-signal prompt article. Preserve the authored prompt as `authorProvided`; do not call it reverse engineered. The accessible post says limits may vary by surface, so never hard-code them as universal specs. |
| [@Dheepanratnam: 15-shot Seedance sequence](https://x.com/Dheepanratnam/status/2042910477320114293) | Seedance 2.0 · cinematic action / camera direction | 1,714 views; 16 replies; 4 reposts; 48 likes; 19 bookmarks. Post says exact mega-prompt is in comments. | Thread-aware collector must capture root + replies, and mark `promptCompleteness: thread_required` until the comment is retrievable. It passes the high-rate editorial exception, not the absolute-hot gate. |
| [@harboriis: GPT Image 1.5 storyboard](https://x.com/harboriis/status/2020087133285892368) | GPT-Image-1.5 · character consistency / storyboard | 9,959 views; 20 replies visible; full long-form prompt in the post. | Good image-card example: source media gallery + quoted author prompt + sequence/camera tags. Engagement fields missing in the public result must stay null, not inferred. |
| [@Naiknelofar788: GPT Image 1.5 fantasy poster](https://x.com/Naiknelofar788/status/2025972876554510482/photo/1) | GPT Image 1.5 · poster / style | 3,494 views; 28 replies; 14 reposts; 110 likes; 56 bookmarks; long original prompt visible. | Demonstrates an explicit author prompt in a non-English-facing X UI. Normalize to English only if source text itself is not English; retain verbatim original. |
| [@FutureStacked: Kling 3.0](https://x.com/FutureStacked/status/2023716668527231206) | Kling 3.0 · branded/cinematic video discovery | 183,000 views; 1 reply; 19 reposts; 72 likes; 76 bookmarks. | Strong reach but no prompt shown. It is a *model trend source*, not publishable as a prompt card unless its media supports a clearly marked editor reconstruction. |
| [@SarahAnnabels: Seedance on CapCut](https://x.com/SarahAnnabels/status/2036856673776615507) | Seedance 2.0 · platform availability | 23,700 views; 9 replies; 19 reposts; 28 likes; 1 bookmark. | Keep as product/routing intelligence, not a prompt. It is evidence that product availability may vary by CapCut web, desktop, and app surfaces. |

Example derivation: the ChatCut sample has a captured engagement total of
`3 + 2*10 + 2*3 + 3*178 = 563` and a visible engagement rate of about `10.9%`.
That is good for **saves/intention**, but this formula is a triage signal—not a
claim of organic reach quality. Counter authenticity and media provenance still
require manual review.

### Minimal source-to-card field contract

```text
source
  x_status_id, x_url, author_handle, author_display_name, posted_at,
  captured_at, original_text, original_language, thread_root_id,
  counters { views?, likes?, replies?, reposts?, bookmarks? }, source_hash

media
  x_media_keys[], original_media_url?, local_asset_id?, media_type,
  alt_text?, transcript?, rights_status, attribution_required

editorial
  english_title, english_summary, canonical_model?, claimed_model_text,
  facets[], primary_outcome, prompt_source { authorProvided | threadProvided |
  editorReconstruction | none }, author_prompt?, reverse_prompt?,
  reconstruction_basis[], confidence { model, taxonomy, reconstruction },
  reviewed_by, reviewed_at

experience
  slug, gallery_order, heat_snapshot, featured_reason, generate_target_url?,
  source_return_url
```

**Prompt provenance UI requirement**: render one of the following labels above
the copy button: `Original prompt from author`, `Prompt in source thread`,
`Editor reconstruction from visible output`, or `No prompt available`. A
reconstruction must cite its observable basis (composition, subject, camera,
lighting, typography, motion/audio constraints) and must never imply that its
words were authored by the X poster.

## 5. Reverse-prompt editorial protocol

Use a human/editor-in-the-loop template; automated vision inference can draft,
but never self-publish a reconstruction.

1. **Extract visible facts**: medium, aspect ratio, number of frames/shots,
   subject/product, setting, style, palette, composition, camera/motion, text,
   transitions, audio, and constraints.
2. **Check source first**: original post, all visible reply branches, linked
   article/video caption, and official model guide. Copy the source prompt only
   when it is actually present.
3. **Build a model-appropriate recipe**: for image include subject/composition/
   lighting/material/text/ratio; for video include asset roles, timeline,
   camera, action, sound, continuity, and negatives/constraints; for web include
   audience, information architecture, visual system, components, interaction,
   responsive/accessibility requirements.
4. **Label and score**: `reconstruction_basis`, `confidence` (low/medium/high),
   `reviewer`, and `model_assumption`. Medium or low confidence cannot be called
   “exact,” “original,” or “copy this prompt.”
5. **Rights/safety check**: do not provide identity imitation, copyrighted
   character/style claims, deceptive advertising, or infringing image downloads.
   Link to the original rather than rehosting where permission is not clear.

## 6. Payload CMS feasibility for English-first multilingual content

This is technically feasible. Payload localization is field-level rather than
document-level, lets projects define unlimited locales, requires a default locale
and supports per-locale fallback. [Payload localization documentation](https://payloadcms.com/docs/configuration/localization)

Recommended model:

- Non-localized provenance: X IDs/URLs, original text, original language,
  engagement snapshots, media metadata, model canonical IDs, prompt provenance,
  capture time, reviewer audit trail.
- Localized editorial fields: `title`, `summary`, `howToUse`, `authorPrompt`
  (only when translating a source prompt, retain original beside it),
  `reversePrompt`, warnings, SEO fields, and taxonomy display labels.
- Default locale: `en`; use English normalized copy as the required publication
  baseline. Add `zh-CN`, `ja`, `ko`, `es`, `pt-BR`, and `fr` only when their
  translation review queue is staffed. Payload supports locale-specific fallback;
  do **not** pretend untranslated material is localized.
- Editorial status must be locale-aware if launching translated pages
  independently. Payload documents localized draft status behind an experimental
  `localizeStatus` flag; verify its production readiness at implementation time.
  [Payload drafts](https://payloadcms.com/docs/versions/drafts)

## 7. Risks and recommendations

| Risk | Consequence | Control |
| --- | --- | --- |
| X search is partial, login-sensitive, rate-limited, and counters change | “All posts” is unachievable and heat scores drift | Describe coverage as query-based; retain source URL/timestamp/raw response; use approved API or compliant provider; never claim exhaustive platform coverage. |
| X media URLs are ephemeral and author rights vary | Broken galleries or unauthorized rehosting | Store media references and rights state; only persist/rehost with policy/permission; fallback to linked source/thumbnail. |
| Model aliases are noisy (especially K3 / Seedance 2.5) | Wrong model landing pages and misleading prompts | Two-stage canonicalization: raw claim first, editor-assigned model second; no auto mapping for ambiguous aliases. |
| Engagement can be gamed and absolute numbers favor old/large accounts | Low-value “viral” feed | Use minimum evidence, rate, velocity, recency decay, saves, and editorial quality; periodically audit false positives. |
| Reverse prompts look authoritative | Attribution and user-trust failure | Immutable `prompt_source` labels, visible methodology, reviewer/audit fields, and no wording that claims author provenance. |
| Translation flattens culturally specific creator tactics | Search and conversion loss | Preserve original plus English; allow local-language query aliases; have native review for featured regional content. |
| Deep links to generators change | Dead “Generate” CTAs | Store target URL as versioned integration config; test weekly; show a model/tool availability notice when no active destination exists. |

## Recommended next artifact

The implementation/spec phase should turn this survey into a concrete
`PromptItems` / `SourcePosts` / `MediaAssets` / `TaxonomyTerms` Payload schema,
an X-compliant ingestion adapter, and Gallery/Detail/Generate page contracts.
Use this document’s field contract and heat thresholds as the acceptance baseline
rather than beginning with page mockups alone.

## 8. API-first collection correction and indexable route mapping (2026-08-15)

The earlier query recipes express discovery intent. Production ingestion must
use the official X API, not Computer Use or browser HTML collection. The
adapter, request profile, capability probe, pagination and withdrawal contract
are specified in the companion [X API-first ingestion survey](./survey-x-api-ingestion.md).

One implementation correction is binding: retain `min_faves` / `min_retweets`
only as **web-search research notation**. API registry entries must compile them
to `min_likes` / `min_reposts`; X explicitly documents that the web spellings
are rejected by the API. [X Search Operators](https://docs.x.com/x-api/posts/search/integrate/operators)

The SEO/indexing surface is selected from *Semrush intent plus approved content
inventory*, not from raw X queries:

| Intent / evidence | Canonical template | Index decision |
| --- | --- | --- |
| `model + prompt` | `/models/:model` | Index when the verified model has at least 10 reviewed items; otherwise retain a noindex bootstrap page. |
| `scenario/outcome + medium` | `/scenarios/:scenario/:medium` | Index at 10+ deduplicated, reviewed and reproducible items. |
| Recurring creative workflow / campaign | `/plays/:slug` | Index at 3+ ordered items with an editorial thesis and update date. |
| One reusable, attributed result | `/prompts/:slug` | Index only after source, English, rights and prompt-provenance review pass. |
| `model × scenario` long tail | `/models/:model/:scenario` | Generate only with sufficient approved inventory; otherwise redirect to a filtered collection rather than publish a thin page. |
| Tool/result demand | `/tools/:tool` | Index only if Ancher has a working generator destination or a plainly labelled alternative path. |

This keeps the requested “full and hot” collection strategy broad while making
the public IA useful: **models** and **scenarios** are evergreen discovery
routes; **PromptItems** are provenance-rich canonical pages; and
**Opportunity Plays** are curated, time-sensitive entry points.

## Direct source register

- [ByteDance: Seedance 2.0 official launch](https://seed.bytedance.com/blog/seedance-2-0-official-launch)
- [ByteDance: Seedance 2.0 model page](https://seed.bytedance.com/en/seedance2_0)
- [ByteDance: current Seed model index](https://seed.bytedance.com/en/models)
- [ByteDance: Seed3D 2.0 official release](https://seed.bytedance.com/en/blog/seed3d-2-0-released-higher-precision-and-greater-usability)
- [Kling AI vendor release for the 3.0 series](https://prtimes.jp/main/html/rd/p/000000004.000164176.html)
- [Google DeepMind: Veo model page](https://deepmind.google/models/veo/)
- [OpenAI: GPT-Image-1.5 / new ChatGPT Images](https://openai.com/index/new-chatgpt-images-is-here/)
- [OpenAI: ChatGPT Images 2.0](https://openai.com/index/introducing-chatgpt-images-2-0/)
- [Runway: Gen-4.5 release](https://runwayml.com/research/introducing-runway-gen-4.5?id=RunwayGen-4.5)
- [OpenAI: Sora discontinuation notice](https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation?video=suv-in-the-dust)
- [Payload: localization](https://payloadcms.com/docs/configuration/localization)
- [Payload: drafts and versions](https://payloadcms.com/docs/versions/drafts)
- [X original: ChatCut Seedance guide](https://x.com/chatcutapp/status/2041763561333264865)
- [X original: Dheepan Ratnam Seedance sequence](https://x.com/Dheepanratnam/status/2042910477320114293)
- [X original: Harboris GPT Image storyboard](https://x.com/harboriis/status/2020087133285892368)
- [X original: Naiknelofar788 GPT Image fantasy poster](https://x.com/Naiknelofar788/status/2025972876554510482/photo/1)
- [X original: FutureStacked Kling 3.0](https://x.com/FutureStacked/status/2023716668527231206)
- [X original: Sarah Annabels Seedance/CapCut](https://x.com/SarahAnnabels/status/2036856673776615507)
