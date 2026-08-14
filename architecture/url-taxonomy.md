# Ancher Prompt Library — URL Taxonomy and Canonical Policy

| Page family | URL pattern | Example | Canonical/index rule |
| --- | --- | --- | --- |
| home | `/` | `/` | English self-canonical and x-default |
| Prompt collection | `/prompts/{intent-slug}` | `/prompts/ai-video-prompts` | self only after intent/inventory gate |
| Prompt detail | `/p/{slug}-{stable-id}` | `/p/product-turntable-film-prm_001` | immutable stable ID; published slug redirect on change |
| Opportunity Play | `/plays/{play-slug}` | `/plays/tiktok-shop-ugc` | self; editorial object, not a saved query |
| Outcome hub | `/outcomes/{outcome-slug}` | `/outcomes/tiktok-shop-ugc` | self after task/inventory gate |
| Model hub | `/models/{model-slug}` | `/models/seedance-2` | self only for verified canonical model |
| Category/medium | `/categories/{slug}`, `/media/{slug}` | `/media/video` | finite governed terms only |
| Trending | `/trending/{24h|7d|30d}` | `/trending/7d` | snapshot/capture date visible; no arbitrary periods |
| Discover | `/discover?…` | `/discover?medium=video` | base may index; parameter states `noindex`, excluded from sitemap |
| Guide | `/guides/{slug}` | `/guides/how-to-write-ai-video-prompts` | self after original-value QA |

Rules:

- lower-case kebab-case, no file extensions, one normalized trailing-slash policy enforced by the Worker;
- English uses unprefixed routes and `x-default`; ready secondary locales add a locale prefix and participate in reciprocal hreflang sets;
- title/H1/canonical/breadcrumb/hreflang/sitemap/Open Graph/internal links use the same registry URL;
- parameter order is stable for shareable Discover state but never creates an index target;
- empty/invalid governed routes return 404, approved replacements use 301, deliberate removals may use 410;
- the URL registry owns `CREATE`, `UPDATE`, `MERGE`, `HOLD`, `REJECT`; keyword discovery never writes a public route directly.
