import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(scriptDir, '..')
const prototypeDir = path.join(projectRoot, 'prototype')
const source = fs.readFileSync(path.join(prototypeDir, 'data.js'), 'utf8')
const sandbox = { window: {} }
vm.runInNewContext(source, sandbox, { filename: 'prototype/data.js' })
const data = sandbox.window.ANCHER_DATA

if (!data?.meta?.release || !Array.isArray(data.prompts)) {
  throw new Error('prototype/data.js does not expose a valid ANCHER_DATA fixture')
}

const modelById = new Map(data.models.map((model) => [model.id, model]))
const approvedPrompts = data.prompts.filter((prompt) => prompt.review === 'approved')
const generatedRoots = ['prompts', 'outcomes', 'p', 'models', 'contribute', 'source-policy', 'about']

for (const root of generatedRoots) {
  const target = path.join(prototypeDir, root)
  if (!target.startsWith(`${prototypeDir}${path.sep}`)) throw new Error(`Unsafe generated path: ${target}`)
  fs.rmSync(target, { recursive: true, force: true })
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function jsonLd(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

function routeToFile(route) {
  const normalized = route.replace(/^\/+|\/+$/g, '')
  const directory = path.join(prototypeDir, normalized)
  if (!directory.startsWith(`${prototypeDir}${path.sep}`)) throw new Error(`Unsafe route: ${route}`)
  fs.mkdirSync(directory, { recursive: true })
  return path.join(directory, 'index.html')
}

function writeRoute(route, html) {
  const normalized = html.trim().replace(/[ \t]+$/gm, '')
  fs.writeFileSync(routeToFile(route), `${normalized}\n`, 'utf8')
}

function absolute(route) {
  return new URL(route, 'https://ancher.us').href
}

function formatDate(value) {
  if (!value) return 'Unavailable'
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
}

function navigation() {
  return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="page-nav">
      <div class="shell nav-inner">
        <a class="brand" href="/">ANCHER / PROMPT LIBRARY</a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a href="/#intent-pages">Collections</a>
          <a href="/#models">Models</a>
          <a href="/about">Method</a>
          <a href="/contribute">GitHub</a>
          <a class="primary" href="/#discover">Find prompts</a>
        </nav>
      </div>
    </header>`
}

function footer() {
  return `
    <footer class="page-footer">
      <div class="shell footer-grid">
        <p class="brand">ANCHER / OPEN PROMPT INTELLIGENCE</p>
        <p>Fixture release ${escapeHtml(data.meta.release)}<br>Captured evidence, not live metrics.</p>
        <p><a href="/source-policy">Source and data policy</a><br><a href="/contribute">Contribute or report an issue</a></p>
      </div>
    </footer>`
}

function documentShell({ title, description, route, robots, schema, body }) {
  const canonical = absolute(route)
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="robots" content="${escapeHtml(robots)}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="https://ancher.us/og-card.svg">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="canonical" href="${canonical}">
    <link rel="alternate" hreflang="en" href="${canonical}">
    <link rel="alternate" hreflang="x-default" href="${canonical}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/seo-pages.css">
    <title>${escapeHtml(title)}</title>
    <script type="application/ld+json">${jsonLd(schema)}</script>
  </head>
  <body>
    ${navigation()}
    ${body}
    ${footer()}
  </body>
</html>`
}

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.route),
    })),
  }
}

function promptRoute(prompt) {
  return `/p/${prompt.slug}-${prompt.id}`
}

function renderPromptTile(prompt, index) {
  const model = modelById.get(prompt.model)
  const angle = ((index * 17) % 31) - 15
  const line = ((index * 23) % 42) - 21
  return `<a class="prompt-tile" href="${promptRoute(prompt)}">
    <div class="result-art" data-medium="${escapeHtml(prompt.medium)}" style="--art-angle:${angle}deg;--art-line:${line}deg">
      <span class="result-label"><span>${escapeHtml(prompt.art?.label || 'Source-linked preview')}</span><span>${escapeHtml(prompt.medium)}</span></span>
    </div>
    <p class="tile-meta"><span>${escapeHtml(model?.name || prompt.claimedModel || 'Model unknown')}</span><span>Heat ${escapeHtml(prompt.heat)}</span></p>
    <h3>${escapeHtml(prompt.title)}</h3>
    <p>${escapeHtml(prompt.summary)}</p>
    <span class="tile-source"><span>${escapeHtml(prompt.source.handle)}</span><span>${escapeHtml(prompt.provenance)}</span></span>
  </a>`
}

const collections = [
  {
    route: '/prompts/ai-video-prompts',
    title: 'AI Video Prompts with Sources and Examples | Ancher',
    eyebrow: 'AI video prompt collection',
    headline: 'AI Video <em>Prompts</em>',
    description: 'Source-attributed AI video prompts for camera motion, multi-shot consistency, product films and creator formats.',
    editorial: [
      'A useful AI video prompt is more than a visual adjective list. It gives the model a subject, scene rule, camera path, timing, continuity constraints and a resolved final frame.',
      'This collection keeps each social result connected to the creator, claimed model, capture time and prompt provenance. Author-provided text, editorial English and reconstructed prompts remain separate.',
      'The current page is an editorial fixture preview. It will become indexable only after the reviewed inventory reaches the published collection gate across verified model lanes.',
    ],
    selection: 'Approved fixture items with Video medium. Unreviewed aliases and incomplete reconstructions are excluded.',
    minItems: 10,
    extraValue: false,
    prompts: approvedPrompts.filter((prompt) => prompt.medium === 'Video'),
  },
  {
    route: '/prompts/product-photography-prompts',
    title: 'Product Photography Prompts for E-commerce | Ancher',
    eyebrow: 'E-commerce prompt collection',
    headline: 'Product Photography <em>Prompts</em>',
    description: 'Reviewed prompt workflows for product hero images, listing systems, material detail and commerce-ready campaign assets.',
    editorial: [
      'Product-image prompting starts with a truth sheet: geometry, materials, packaging copy, dimensions and the visual job each frame must perform.',
      'The strongest workflows create a system rather than one hero shot. They preserve product facts across scale, detail, comparison, use-context and campaign frames.',
      'Every source-linked preview remains subject to its rights decision. Ancher does not treat an imported image as permission to republish it.',
    ],
    selection: 'Approved items tagged E-commerce, Product film, Product twin, Amazon or Shopify.',
    minItems: 10,
    extraValue: false,
    prompts: approvedPrompts.filter((prompt) => prompt.categories.some((term) => ['E-commerce', 'Product film', 'Product twin', 'Amazon', 'Shopify'].includes(term))),
  },
  {
    route: '/prompts/landing-page-prompts',
    title: 'Landing Page Prompts for Front-end Design | Ancher',
    eyebrow: 'Web and front-end prompt collection',
    headline: 'Landing Page <em>Prompts</em>',
    description: 'Source-backed landing page prompts for positioning, conversion hierarchy, interaction, responsive behavior and visual systems.',
    editorial: [
      'A landing-page prompt should describe the product truth, intended reader, conversion event and evidence hierarchy before it describes a style.',
      'The reusable anatomy covers information architecture, sections, content constraints, design tokens, interaction, responsive behavior, accessibility and acceptance checks.',
      'This preview intentionally avoids pretending that one design reference is a complete collection. The index gate requires more reviewed examples plus a tested web-prompt workflow.',
    ],
    selection: 'Approved Web items or records governed by Landing page and Web/front-end categories.',
    minItems: 5,
    extraValue: true,
    prompts: approvedPrompts.filter((prompt) => prompt.medium === 'Web' || prompt.categories.some((term) => ['Landing page', 'Web/front-end'].includes(term))),
  },
  {
    route: '/outcomes/tiktok-shop-ugc',
    title: 'TikTok Shop UGC Prompts and Creator Workflows | Ancher',
    eyebrow: 'Sell a product / Opportunity Play',
    headline: 'TikTok Shop <em>UGC</em>',
    description: 'Source-attributed creator-commerce prompts for product reveals, native hooks, proof frames and short-form selling workflows.',
    editorial: [
      'A creator-commerce workflow must feel native to the feed while preserving product truth. The first beat names a problem, the middle demonstrates one practical gesture, and the final beat resolves to proof.',
      'This outcome page connects video and image prompts that support selling. It does not claim that engagement guarantees conversion or that a social model version is verified without an official source.',
      'The page remains a noindex editorial preview until one complete Opportunity Play and the minimum reviewed inventory are available.',
    ],
    selection: 'Approved PromptItems whose governed outcome includes Sell a product.',
    minItems: 8,
    extraValue: false,
    prompts: approvedPrompts.filter((prompt) => prompt.outcomes.includes('sell')),
  },
]

const collectionManifest = []

function renderCollection(collection) {
  const eligible = collection.prompts.length >= collection.minItems && (collection.extraValue || collection.prompts.length >= 10)
  const robots = eligible ? 'index,follow' : 'noindex,follow'
  const status = eligible ? 'Index gate passed' : `Editorial preview · ${collection.prompts.length}/${collection.minItems} reviewed items`
  const schema = [
    breadcrumb([{ name: 'Ancher Prompt Library', route: '/' }, { name: collection.eyebrow, route: collection.route }]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: collection.headline.replace(/<[^>]+>/g, ''),
      url: absolute(collection.route),
      description: collection.description,
      isPartOf: { '@type': 'WebSite', name: 'Ancher AI Prompt Library', url: 'https://ancher.us/' },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: collection.prompts.length,
        itemListElement: collection.prompts.map((prompt, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absolute(promptRoute(prompt)),
          name: prompt.title,
        })),
      },
    },
  ]

  const body = `<main id="main">
    <section class="collection-hero">
      <div class="shell">
        <ol class="breadcrumb"><li><a href="/">Library</a></li><li>${escapeHtml(collection.eyebrow)}</li></ol>
        <div class="hero-grid">
          <div><p class="strap">${escapeHtml(collection.eyebrow)}</p><h1>${collection.headline}</h1></div>
          <div>
            <p class="hero-lede">${escapeHtml(collection.description)}</p>
            <div class="hero-ledger"><dl>
              <dt>Reviewed items</dt><dd>${collection.prompts.length}</dd>
              <dt>Evidence snapshot</dt><dd>${formatDate(data.meta.capturedAt)}</dd>
              <dt>Release</dt><dd>${escapeHtml(data.meta.release)}</dd>
            </dl></div>
            <p class="gate-note">${escapeHtml(status)}. ${escapeHtml(collection.selection)}</p>
          </div>
        </div>
      </div>
    </section>
    <section class="editorial"><div class="shell editorial-grid">
      <div><p class="strap">01 / What belongs here</p><h2>Search intent, with evidence.</h2></div>
      <div class="editorial-copy">${collection.editorial.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}</div>
    </div></section>
    <section class="gallery"><div class="shell">
      <div class="gallery-head"><div><p class="strap">02 / Reviewed working set</p><h2>See the result before the syntax.</h2></div><p class="gallery-count">${collection.prompts.length} source-linked fixtures<br>Metrics captured ${formatDate(data.meta.capturedAt)}</p></div>
      <div class="prompt-list">${collection.prompts.length ? collection.prompts.map(renderPromptTile).join('') : '<p>No reviewed items meet this collection yet.</p>'}</div>
    </div></section>
    <section class="method"><div class="shell method-grid">
      <div><p class="strap">03 / Library method</p><h2>From signal to reusable prompt.</h2></div>
      <ol><li><div><h3>Collect through the official source adapter</h3><p>Semrush establishes stable demand; X API queries discover current creator language and evidence.</p></div></li><li><div><h3>Preserve provenance</h3><p>Original post, language, creator, media order and captured metrics remain distinct from editorial copy.</p></div></li><li><div><h3>Review the reusable method</h3><p>Author text, English normalization and Ancher reconstruction never collapse into one unlabeled field.</p></div></li><li><div><h3>Publish one canonical item</h3><p>Collections, models and outcomes all link to the same reviewed Prompt detail and source.</p></div></li></ol>
    </div></section>
    <section class="related"><div class="shell"><p class="strap">04 / Continue by task</p><h2>One item, many useful paths.</h2><div class="related-grid">
      <a href="/prompts/ai-video-prompts"><span class="strap">Video</span><strong>AI Video Prompts</strong></a>
      <a href="/prompts/product-photography-prompts"><span class="strap">Commerce</span><strong>Product Photography</strong></a>
      <a href="/prompts/landing-page-prompts"><span class="strap">Web</span><strong>Landing Page Prompts</strong></a>
    </div></div></section>
  </main>`

  writeRoute(collection.route, documentShell({ title: collection.title, description: collection.description, route: collection.route, robots, schema, body }))
  collectionManifest.push({ route: collection.route, type: 'collection', indexEligible: eligible, reviewedItems: collection.prompts.length, requiredItems: collection.minItems })
}

for (const collection of collections) renderCollection(collection)

function renderDetail(prompt) {
  const route = promptRoute(prompt)
  const model = modelById.get(prompt.model)
  const reusablePrompt = prompt.originalPrompt || prompt.englishPrompt || prompt.reversePrompt
  const promptLabel = prompt.originalPrompt ? 'Original prompt' : prompt.englishPrompt ? 'Reviewed English prompt' : 'Reconstructed Prompt'
  const description = `${prompt.summary} Source: ${prompt.source.creator}. ${prompt.provenance === 'reconstructed' ? 'Includes a labelled Ancher reconstruction.' : 'Includes a source-attributed working prompt.'}`
  const schema = [
    breadcrumb([{ name: 'Ancher Prompt Library', route: '/' }, { name: prompt.title, route }]),
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: prompt.title,
      url: absolute(route),
      description: prompt.summary,
      datePublished: prompt.publishedAt,
      inLanguage: prompt.source.language,
      author: { '@type': 'Person', name: prompt.source.creator, url: prompt.source.url },
      isBasedOn: prompt.source.url,
    },
  ]
  const body = `<main id="main">
    <section class="detail-hero"><div class="shell"><ol class="breadcrumb"><li><a href="/">Library</a></li><li><a href="/models/${escapeHtml(model?.id || 'unknown')}">${escapeHtml(model?.name || 'Model unknown')}</a></li><li>Prompt detail</li></ol><p class="strap">${escapeHtml(prompt.medium)} / ${escapeHtml(prompt.provenance)}</p><h1 class="detail-title">${escapeHtml(prompt.title)}</h1></div></section>
    <div class="shell detail-grid">
      <aside class="detail-evidence">
        <div class="result-art" data-medium="${escapeHtml(prompt.medium)}"><span class="result-label"><span>${escapeHtml(prompt.art?.label || 'Source-linked preview')}</span><span>Fixture art</span></span></div>
        <dl class="source-box"><dt>Creator</dt><dd>${escapeHtml(prompt.source.creator)} · ${escapeHtml(prompt.source.handle)}</dd><dt>Source language</dt><dd>${escapeHtml(prompt.source.language)}</dd><dt>Model</dt><dd>${escapeHtml(model?.name || prompt.claimedModel || 'Unverified')}</dd><dt>Captured</dt><dd>${formatDate(prompt.capturedAt)}</dd><dt>Prompt provenance</dt><dd>${escapeHtml(prompt.provenance)} · ${escapeHtml(prompt.confidence)} confidence</dd></dl>
        <a class="source-action" href="${escapeHtml(prompt.source.url)}" target="_blank" rel="noreferrer">View original source ↗</a>
      </aside>
      <article>
        <section class="prompt-block"><p class="strap">01 / Editorial summary</p><h2>What this workflow does</h2><p>${escapeHtml(prompt.summary)}</p><p>${escapeHtml(prompt.originalNote)}</p></section>
        <section class="prompt-block"><p class="strap">02 / ${escapeHtml(promptLabel)}</p><h2>${escapeHtml(promptLabel)}</h2>${reusablePrompt ? `<div class="prompt-text">${escapeHtml(reusablePrompt)}</div>` : '<p>No complete reusable prompt is available.</p>'}</section>
        <section class="prompt-block"><p class="strap">03 / Evidence basis</p><h2>Why Ancher labels it this way</h2><p>${escapeHtml(prompt.basis)}</p><p>This page is generated from a local fixture and remains <strong>noindex</strong> until the public CMS review, rights and release gates pass.</p></section>
      </article>
    </div>
  </main>`
  writeRoute(route, documentShell({ title: `${prompt.title} — AI Prompt | Ancher`, description, route, robots: 'noindex,follow', schema, body }))
  collectionManifest.push({ route, type: 'prompt-detail', indexEligible: false, fixture: true })
}

for (const prompt of approvedPrompts) renderDetail(prompt)

for (const model of data.models.filter((entry) => entry.status === 'verified')) {
  const prompts = approvedPrompts.filter((prompt) => prompt.model === model.id)
  renderCollection({
    route: `/models/${model.id}`,
    title: `${model.name} Prompts and Source-backed Examples | Ancher`,
    eyebrow: `${model.vendor} / verified model hub`,
    headline: `${escapeHtml(model.name)} <em>Prompts</em>`,
    description: `Source-attributed ${model.name} prompts and examples for ${model.medium.toLowerCase()} production workflows.`,
    editorial: [
      `${model.name} is a governed model record verified on ${formatDate(model.verifiedAt)}. The public model hub does not absorb ambiguous aliases automatically.`,
      'Every example retains the source claim, capture time, prompt provenance and review status. Missing social metrics remain unavailable rather than synthetic zero.',
      'This fixture hub remains noindex until it has at least five approved compatible items and its model facts are reverified for production.',
    ],
    selection: `Approved fixtures whose canonical model relation is ${model.name}.`,
    minItems: 5,
    extraValue: false,
    prompts,
  })
}

function renderTrustPage(route, title, eyebrow, paragraphs, links = []) {
  const description = paragraphs[0]
  const schema = breadcrumb([{ name: 'Ancher Prompt Library', route: '/' }, { name: title, route }])
  const body = `<main id="main"><section class="collection-hero"><div class="shell"><ol class="breadcrumb"><li><a href="/">Library</a></li><li>${escapeHtml(title)}</li></ol><div class="hero-grid"><div><p class="strap">${escapeHtml(eyebrow)}</p><h1>${escapeHtml(title)}</h1></div><p class="hero-lede">${escapeHtml(description)}</p></div></div></section><section class="editorial"><div class="shell editorial-grid"><div><p class="strap">Project contract</p><h2>Open, reviewable, source-aware.</h2></div><div class="editorial-copy">${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}${links.map((link) => `<p><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)} →</a></p>`).join('')}</div></div></section></main>`
  writeRoute(route, documentShell({ title: `${title} | Ancher Prompt Library`, description, route, robots: 'noindex,follow', schema, body }))
  collectionManifest.push({ route, type: 'governance', indexEligible: false, fixture: true })
}

renderTrustPage('/contribute', 'Contribute', 'GitHub / Community', [
  'Ancher is preparing a public repository for source suggestions, model corrections, translation improvements, reconstructed-prompt review and takedown reports.',
  'A public submission never publishes itself. It becomes a private candidate, passes attribution, rights, English and provenance review, then enters a data-only release pull request.',
  'The remote repository link will be enabled after the approved owner creates the repository and protection rules pass the M2a-OS gate.',
], [{ href: '/source-policy', label: 'Read the source and data policy' }])

renderTrustPage('/source-policy', 'Source & Data Policy', 'Trust / Provenance', [
  'Original source identity, creator, language and permalink remain attached to every PromptItem. Author-provided, translated and reconstructed text are physically and visibly separate.',
  'Third-party media is not automatically licensed by being public on X. Private evidence and rights-cleared public derivatives use separate storage and takedown paths.',
  'Valid corrections, protection changes, deletions and takedowns move affected items to hold and create a targeted removal release without rewriting private editorial history.',
], [{ href: '/contribute', label: 'Report a source or rights problem' }])

renderTrustPage('/about', 'About the Library', 'Method / Product', [
  'Ancher maps stable search demand to current source evidence, then turns reviewed Prompts into useful collections organized by what a creator wants to make, grow, launch or sell.',
  'Semrush answers what people search for. The official X API answers what creators are currently demonstrating. Payload and PostgreSQL preserve review, translation, rights and version state. Git contains only the approved public projection.',
  'The initial pages are honest fixture previews. They become indexable only after their content, provenance, rights, locale and release gates pass.',
], [{ href: '/', label: 'Explore the working prototype' }])

const manifest = {
  schemaVersion: 'seo-pages.v1',
  release: data.meta.release,
  generatedFromCapturedAt: data.meta.capturedAt,
  defaultLocale: data.meta.defaultLocale,
  pages: collectionManifest.sort((a, b) => a.route.localeCompare(b.route)),
}

fs.writeFileSync(path.join(prototypeDir, 'seo-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

const generatedFiles = manifest.pages.map((page) => routeToFile(page.route))
for (const file of generatedFiles) {
  const html = fs.readFileSync(file, 'utf8')
  for (const required of ['<title>', 'rel="canonical"', 'application/ld+json', 'name="robots"', 'href="/seo-pages.css"']) {
    if (!html.includes(required)) throw new Error(`${path.relative(projectRoot, file)} missing ${required}`)
  }
}

console.log(`Generated ${manifest.pages.length} deterministic SEO preview pages for ${data.meta.release}.`)
