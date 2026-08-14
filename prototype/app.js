(() => {
  "use strict";

  const data = window.ANCHER_DATA;
  if (!data) throw new Error("Ancher fixture data did not load.");

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const modelById = new Map(data.models.map((model) => [model.id, model]));
  const outcomeById = new Map(data.outcomes.map((outcome) => [outcome.id, outcome]));
  const playById = new Map(data.plays.map((play) => [play.id, play]));
  const promptById = new Map(data.prompts.map((prompt) => [prompt.id, prompt]));
  const mediaByPromptId = new Map();
  const sourceEmbedByPromptId = new Map();
  const mediumValues = [...new Set(data.prompts.map((prompt) => prompt.medium))].sort();
  const categoryValues = [...new Set(data.prompts.flatMap((prompt) => prompt.categories))].sort();
  const taskValues = [...new Set(data.prompts.flatMap((prompt) => prompt.tasks))].sort();
  const languageValues = [...new Set(data.prompts.map((prompt) => prompt.source.language))].sort();
  const timeValues = ["24h", "7d", "30d", "evergreen"];
  const state = { q: "", outcome: "", model: "", medium: "", category: "", task: "", language: "", time: "", sort: "trending", play: "", prompt: "" };
  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileLayout = window.matchMedia("(max-width: 700px)");
  let lastDialogTrigger = null;
  let processMode = -1;
  let railOverflow = 0;
  let scrollDirty = true;
  let contourTick = 0;
  let renderedPromptGridKey = "";
  let visible = !document.hidden;
  let toastTimer = 0;
  let xWidgetsPromise = null;

  const elements = {
    form: $("#filter-form"),
    search: $("#search-input"),
    outcome: $("#outcome-filter"),
    model: $("#model-filter"),
    medium: $("#medium-filter"),
    category: $("#category-filter"),
    task: $("#task-filter"),
    language: $("#language-filter"),
    time: $("#time-filter"),
    sort: $("#sort-filter"),
    clear: $("#clear-filters"),
    active: $("#active-filters"),
    count: $("#result-count"),
    grid: $("#prompt-grid"),
    empty: $("#empty-state"),
    dialog: $("#prompt-dialog"),
    dialogContent: $("#dialog-content"),
    dialogClose: $("#dialog-close"),
    toast: $("#toast"),
    playRail: $("#play-rail"),
    playViewport: $("#play-viewport"),
    heroCanvas: $("#hero-canvas"),
    processCanvas: $("#process-canvas"),
    closingCanvas: $("#closing-canvas")
  };

  const required = ["id", "slug", "title", "model", "medium", "tasks", "evergreen", "outcomes", "categories", "capturedAt", "source", "provenance", "art", "metricsSnapshot"];
  data.prompts.forEach((item) => {
    required.forEach((key) => {
      if (item[key] === undefined || item[key] === null || item[key] === "") throw new Error(`Fixture ${item.id || "unknown"} is missing ${key}.`);
    });
    if (!modelById.has(item.model)) throw new Error(`Fixture ${item.id} points to an unknown model record.`);
    if (!item.outcomes.length || item.outcomes.some((id) => !outcomeById.has(id))) throw new Error(`Fixture ${item.id} has invalid outcomes.`);
    if (!item.source.url || !item.source.handle || !item.source.language) throw new Error(`Fixture ${item.id} lacks source provenance.`);
    Object.values(item.metrics).forEach((value) => {
      if (value === 0) throw new Error(`Fixture ${item.id} uses a synthetic zero metric; use null for unavailable.`);
    });
    const metricsSnapshot = item.metricsSnapshot;
    if (
      !metricsSnapshot ||
      metricsSnapshot.provider !== "public_search_index" ||
      metricsSnapshot.method !== "exact_permalink_search" ||
      metricsSnapshot.capturedAt !== item.capturedAt ||
      metricsSnapshot.apiVerified !== false
    ) {
      throw new Error(`Fixture ${item.id} must identify its point-in-time public-search metric snapshot and mark it as not API verified.`);
    }
    if (item.provenance === "reconstructed" && (!item.reversePrompt || !item.confidence || !item.basis)) {
      throw new Error(`Reconstructed fixture ${item.id} lacks prompt evidence.`);
    }
    mediaByPromptId.set(item.id, normalizePromptMedia(item));
    sourceEmbedByPromptId.set(item.id, normalizeSourceEmbed(item));
  });

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  /**
   * Media is intentionally optional so the prototype continues to represent
   * source-linked items that have no reusable public asset. Remote display URLs
   * are limited to the hosts allowed by `_headers`; additional providers should
   * be proxied through this origin before being added to fixture data.
   */
  function normalizePromptMedia(item) {
    if (item.media === undefined) return [];
    if (!Array.isArray(item.media) || item.media.length > 6) {
      throw new Error(`Fixture ${item.id} media must be an array of at most six public assets.`);
    }
    return item.media.map((asset, index) => {
      if (!asset || typeof asset !== "object") throw new Error(`Fixture ${item.id} media ${index + 1} is invalid.`);
      const type = asset.type;
      const alt = typeof asset.alt === "string" ? asset.alt.trim() : "";
      const width = asset.width;
      const height = asset.height;
      if (!['image', 'video'].includes(type) || !alt || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
        throw new Error(`Fixture ${item.id} media ${index + 1} needs type, non-empty alt text, and positive pixel dimensions.`);
      }
      return {
        alt,
        height,
        sourcePermalink: publicExternalURL(asset.sourcePermalink, `Fixture ${item.id} media ${index + 1} source permalink`),
        type,
        url: publicMediaURL(asset.url, type, `Fixture ${item.id} media ${index + 1} URL`),
        width,
      };
    });
  }

  function publicExternalURL(value, label) {
    if (typeof value !== "string") throw new Error(`${label} must be an HTTPS URL.`);
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") throw new Error("unsafe protocol");
      return url.href;
    } catch {
      throw new Error(`${label} must be an HTTPS URL.`);
    }
  }

  function publicMediaURL(value, type, label) {
    if (typeof value !== "string") throw new Error(`${label} must be an approved public media URL.`);
    try {
      const url = new URL(value, window.location.href);
      const sameOrigin = url.origin === window.location.origin;
      const approvedRemoteHost = url.protocol === "https:" && (
        (type === "image" && url.hostname === "pbs.twimg.com") ||
        (type === "video" && url.hostname === "video.twimg.com")
      );
      if (!sameOrigin && !approvedRemoteHost) throw new Error("unapproved host");
      return url.href;
    } catch {
      throw new Error(`${label} must use this origin or the approved ${type === "image" ? "pbs.twimg.com image" : "video.twimg.com preview"} host.`);
    }
  }

  /** A source embed is attribution, not evidence or a substitute for verified media. */
  function normalizeSourceEmbed(item) {
    if (item.sourceEmbed === undefined) return null;
    const embed = item.sourceEmbed;
    if (!embed || typeof embed !== "object" || embed.provider !== "x") {
      throw new Error(`Fixture ${item.id} sourceEmbed must declare the x provider.`);
    }
    const postId = typeof embed.postId === "string" || typeof embed.postId === "number" ? String(embed.postId) : "";
    const title = typeof embed.title === "string" ? embed.title.trim() : "";
    if (!/^\d{5,25}$/.test(postId) || !title) {
      throw new Error(`Fixture ${item.id} sourceEmbed needs a numeric X postId and accessible title.`);
    }
    const permalink = publicExternalURL(embed.permalink, `Fixture ${item.id} sourceEmbed permalink`);
    const host = new URL(permalink).hostname;
    if (!['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com'].includes(host)) {
      throw new Error(`Fixture ${item.id} sourceEmbed permalink must point to an X post.`);
    }
    return { permalink, postId, title };
  }

  function compact(value) {
    if (value === null || value === undefined) return "—";
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  }

  function dateLabel(value, includeTime = false) {
    const date = new Date(value);
    return new Intl.DateTimeFormat("en", includeTime
      ? { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }
      : { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }
    ).format(date);
  }

  function hashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function playPlateSvg(play, index) {
    const cx = 160;
    const cy = 185;
    const points = [];
    const seed = index + 1;
    for (let i = 0; i <= 80; i += 1) {
      const a = (Math.PI * 2 * i) / 80;
      const r = 88 * (1 + 0.16 * Math.cos(2 * a + seed * 0.31) + 0.08 * Math.cos(4 * a - seed * 0.17));
      const x = cx + Math.cos(a) * r * 0.76;
      const y = cy + Math.sin(a) * r * 1.12;
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const body = points.join(" ");
    const drift = 5 + index * 1.4;
    return `
      <svg viewBox="0 0 320 400" role="img" aria-label="Drawn editorial plate for ${escapeHtml(play.title)}">
        <rect width="320" height="400" fill="#F5F5F2" />
        <line x1="22" y1="32" x2="298" y2="32" stroke="#090B0C" stroke-opacity=".2" />
        <line x1="22" y1="368" x2="298" y2="368" stroke="#090B0C" stroke-opacity=".2" />
        <polyline points="${body}" fill="#C9C3B9" stroke="#090B0C" stroke-width="1.6" />
        <path d="M${118 - drift} 126 C${98 - drift} 154 ${106 - drift} 204 ${91 - drift} 235 C${108 - drift} 220 ${117 - drift} 202 ${112 - drift} 180 C${107 - drift} 157 ${123 - drift} 140 ${118 - drift} 126Z" fill="none" stroke="#090B0C" stroke-width="2" />
        <path d="M${202 + drift} 126 C${222 + drift} 154 ${214 + drift} 204 ${229 + drift} 235 C${212 + drift} 220 ${203 + drift} 202 ${208 + drift} 180 C${213 + drift} 157 ${197 + drift} 140 ${202 + drift} 126Z" fill="none" stroke="#090B0C" stroke-width="2" />
        <line x1="160" y1="58" x2="160" y2="312" stroke="#B9E5F3" stroke-width="3" />
        <circle cx="160" cy="185" r="8" fill="#090B0C" />
        <text x="22" y="54" fill="#090B0C" font-size="10" font-family="monospace" letter-spacing="2">PLAY 0${index + 1}</text>
      </svg>`;
  }

  function previewSvg(item, detailed = false) {
    const seed = hashString(item.id);
    const accent = item.art.palette === "ice" ? "#B9E5F3" : item.art.palette === "sage" ? "#B8C0BC" : "#C9C3B9";
    const width = detailed ? 720 : 560;
    const height = detailed ? 540 : 420;
    const line = (x1, y1, x2, y2, color = "#090B0C", opacity = 1, stroke = 1.4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${stroke}" />`;
    let figure = "";
    const type = item.art.type;

    if (["grid", "frames", "matrix"].includes(type)) {
      const cols = type === "frames" ? 5 : 3;
      const rows = type === "frames" ? 2 : 3;
      const gap = 12;
      const cellW = (width - 100 - gap * (cols - 1)) / cols;
      const cellH = (height - 130 - gap * (rows - 1)) / rows;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = 50 + col * (cellW + gap);
          const y = 54 + row * (cellH + gap);
          const active = (row * cols + col) === (seed % (rows * cols));
          figure += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="${active ? accent : "#DEDFDB"}" stroke="#090B0C" />`;
          figure += `<path d="M${x + 12} ${y + cellH - 14} Q${x + cellW / 2} ${y + 8 + ((row + col) % 2) * 14} ${x + cellW - 12} ${y + cellH - 18}" fill="none" stroke="#090B0C" stroke-width="1.2" />`;
        }
      }
    } else if (["mesh", "spatial", "flow"].includes(type)) {
      const cx = width / 2;
      const cy = height / 2 - 16;
      for (let ring = 0; ring < 7; ring += 1) {
        const r = 36 + ring * 25;
        figure += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.25}" ry="${r * 0.58}" fill="none" stroke="${ring === 3 ? accent : "#090B0C"}" stroke-opacity="${0.8 - ring * 0.07}" />`;
      }
      for (let spoke = 0; spoke < 10; spoke += 1) {
        const a = (Math.PI * 2 * spoke) / 10;
        figure += line(cx, cy, cx + Math.cos(a) * 205, cy + Math.sin(a) * 95, spoke === seed % 10 ? accent : "#090B0C", 0.6, spoke === seed % 10 ? 3 : 1);
      }
      figure += `<rect x="${cx - 42}" y="${cy - 42}" width="84" height="84" fill="${accent}" stroke="#090B0C" transform="rotate(45 ${cx} ${cy})" />`;
    } else if (type === "web") {
      figure += `<rect x="54" y="48" width="${width - 108}" height="${height - 116}" fill="#090B0C" stroke="#090B0C" />`;
      figure += `<text x="82" y="125" fill="#F5F5F2" font-size="${detailed ? 48 : 36}" font-family="serif">The useful</text>`;
      figure += `<text x="82" y="170" fill="${accent}" font-size="${detailed ? 48 : 36}" font-family="serif" font-style="italic">becomes visible.</text>`;
      figure += line(82, 210, width - 82, 210, "#F5F5F2", 0.24);
      for (let i = 0; i < 4; i += 1) figure += `<rect x="${82 + i * ((width - 190) / 4)}" y="238" width="${(width - 230) / 4}" height="82" fill="none" stroke="#F5F5F2" stroke-opacity=".45" />`;
    } else if (type === "poster") {
      figure += `<rect x="${width * 0.31}" y="38" width="${width * 0.38}" height="${height - 104}" fill="#090B0C" />`;
      figure += `<ellipse cx="${width / 2}" cy="${height * 0.48}" rx="${width * 0.12}" ry="${height * 0.27}" fill="${accent}" stroke="#090B0C" />`;
      figure += `<text x="50" y="105" fill="#090B0C" font-size="${detailed ? 52 : 40}" font-family="serif">OTHER</text>`;
      figure += `<text x="50" y="${height - 62}" fill="#090B0C" font-size="11" font-family="monospace" letter-spacing="3">EDITORIAL STUDY</text>`;
    } else if (type === "fold") {
      const cx = width / 2;
      const cy = height / 2;
      figure += `<path d="M70 ${cy + 70} L${cx - 38} ${cy - 120} L${cx + 20} ${cy - 34} L${width - 72} ${cy - 104} L${cx + 88} ${cy + 114} Z" fill="${accent}" stroke="#090B0C" stroke-width="2" />`;
      figure += `<path d="M${cx - 38} ${cy - 120} L${cx + 88} ${cy + 114} M${cx + 20} ${cy - 34} L70 ${cy + 70}" fill="none" stroke="#090B0C" />`;
      figure += `<circle cx="${cx + 20}" cy="${cy - 34}" r="8" fill="#B9E5F3" stroke="#090B0C" />`;
    } else if (type === "signal") {
      for (let i = 0; i < 16; i += 1) {
        const x = 42 + i * ((width - 84) / 15);
        const amp = 30 + ((seed + i * 13) % 90);
        figure += line(x, height / 2 - amp, x, height / 2 + amp, i === 8 ? accent : "#090B0C", i === 8 ? 1 : 0.22, i === 8 ? 4 : 1);
      }
      figure += `<circle cx="${width / 2}" cy="${height / 2}" r="46" fill="none" stroke="#090B0C" />`;
      figure += `<text x="${width / 2}" y="${height / 2 + 5}" text-anchor="middle" fill="#090B0C" font-size="11" font-family="monospace" letter-spacing="2">UNVERIFIED</text>`;
    } else {
      const cx = width / 2;
      const cy = height / 2;
      for (let i = 0; i < 12; i += 1) {
        const r = 24 + i * 13;
        figure += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.4}" ry="${r * 0.68}" fill="none" stroke="${i === 7 ? accent : "#090B0C"}" stroke-opacity="${0.9 - i * 0.055}" stroke-width="${i === 7 ? 3 : 1}" transform="rotate(${(seed % 17) - 8} ${cx} ${cy})" />`;
      }
      figure += `<circle cx="${cx}" cy="${cy}" r="8" fill="${accent}" stroke="#090B0C" />`;
    }

    return `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Drawn source-linked preview: ${escapeHtml(item.art.label)}">
        <rect width="${width}" height="${height}" fill="#F5F5F2" />
        ${line(28, 28, width - 28, 28, "#090B0C", 0.18)}
        ${line(28, height - 50, width - 28, height - 50, "#090B0C", 0.18)}
        ${figure}
        <text x="28" y="${height - 24}" fill="#090B0C" fill-opacity=".64" font-size="10" font-family="monospace" letter-spacing="2">SOURCE-LINKED / PROTOTYPE RENDERING</text>
      </svg>`;
  }

  function mediaFallback(item, detailed) {
    return `<div class="media-drawn-fallback" aria-hidden="true">${previewSvg(item, detailed)}</div>`;
  }

  function mediaFrame(item, asset, index, detailed) {
    const label = `${asset.type === "video" ? "Video" : "Image"} ${index + 1} of ${promptMedia(item).length}: ${asset.alt}`;
    const content = asset.type === "image"
      ? `<img class="real-media" src="${escapeHtml(asset.url)}" alt="${escapeHtml(asset.alt)}" width="${asset.width}" height="${asset.height}" loading="lazy" decoding="async">`
      : `<video class="real-media" controls playsinline preload="metadata" aria-label="${escapeHtml(label)}" width="${asset.width}" height="${asset.height}"><source src="${escapeHtml(asset.url)}"></video>`;
    return `
      <figure class="real-media-frame" data-media-type="${asset.type}">
        ${mediaFallback(item, detailed)}
        ${content}
        <a class="media-source-link" href="${escapeHtml(asset.sourcePermalink)}" target="_blank" rel="noreferrer noopener" aria-label="Open source for ${escapeHtml(label)} in a new tab">Source <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>
      </figure>`;
  }

  function promptMedia(item) {
    return mediaByPromptId.get(item.id) || [];
  }

  function sourceEmbed(item) {
    return sourceEmbedByPromptId.get(item.id) || null;
  }

  function sourceEmbedPreview(item, detailed) {
    const embed = sourceEmbed(item);
    if (!embed) return "";
    return `
      <figure class="real-media-frame source-embed-frame" data-media-type="source-embed">
        ${mediaFallback(item, detailed)}
        <div class="source-embed-host" data-x-post-id="${escapeHtml(embed.postId)}" data-x-title="${escapeHtml(embed.title)}" aria-label="Loading ${escapeHtml(embed.title)}"></div>
        <a class="media-source-link" href="${escapeHtml(embed.permalink)}" target="_blank" rel="noreferrer noopener" aria-label="Open original X post for ${escapeHtml(embed.title)} in a new tab">Open original <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>
      </figure>`;
  }

  function promptPreview(item, detailed = false) {
    const media = promptMedia(item);
    if (!media.length) {
      const embed = sourceEmbedPreview(item, detailed);
      if (embed) return `<div class="real-media-gallery media-layout-one" data-media-count="1" aria-label="Embedded source post">${embed}</div>`;
      return `${previewSvg(item, detailed)}<p class="preview-label"><span>${escapeHtml(detailed ? item.art.label : item.medium)}</span><span>Drawn fixture</span></p>`;
    }
    const layout = media.length === 1 ? "one" : media.length === 2 ? "two" : "multi";
    const intrinsicAspect = media.length === 1 ? ` style="--media-aspect:${media[0].width} / ${media[0].height}"` : "";
    return `<div class="real-media-gallery media-layout-${layout}"${intrinsicAspect} data-media-count="${media.length}" aria-label="Public source media">${media.map((asset, index) => mediaFrame(item, asset, index, detailed)).join("")}</div>`;
  }

  function activateMediaFallback(target) {
    const frame = target.closest?.(".real-media-frame");
    if (!frame || frame.classList.contains("is-fallback")) return;
    frame.classList.add("is-fallback");
    $(".media-drawn-fallback", frame)?.removeAttribute("aria-hidden");
    const media = $(".real-media, .source-embed-host", frame);
    media?.setAttribute("aria-hidden", "true");
  }

  function ensureXWidgets() {
    if (window.twttr?.widgets?.createTweet) return Promise.resolve(window.twttr.widgets);
    if (xWidgetsPromise) return xWidgetsPromise;
    xWidgetsPromise = new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error("X widgets timed out.")), 12000);
      const ready = () => {
        window.clearTimeout(timeout);
        if (window.twttr?.widgets?.createTweet) resolve(window.twttr.widgets);
        else reject(new Error("X widgets loaded without the createTweet API."));
      };
      const failed = () => {
        window.clearTimeout(timeout);
        reject(new Error("X widgets failed to load."));
      };
      const existing = document.querySelector("script[data-x-widgets]");
      if (existing) {
        existing.addEventListener("load", ready, { once: true });
        existing.addEventListener("error", failed, { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.dataset.xWidgets = "true";
      script.addEventListener("load", ready, { once: true });
      script.addEventListener("error", failed, { once: true });
      document.head.append(script);
    });
    return xWidgetsPromise;
  }

  async function hydrateSourceEmbed(host) {
    if (!(host instanceof HTMLElement) || host.dataset.xHydration) return;
    host.dataset.xHydration = "loading";
    const frame = host.closest(".source-embed-frame");
    try {
      const widgets = await ensureXWidgets();
      if (!host.isConnected || frame?.classList.contains("is-fallback")) return;
      const widget = await widgets.createTweet(host.dataset.xPostId, host, {
        align: "center",
        cards: "visible",
        conversation: "none",
        dnt: true,
        theme: "light"
      });
      if (!widget) throw new Error("X declined to render this public post.");
      widget.title = host.dataset.xTitle || "Embedded X post";
      widget.loading = "lazy";
      widget.referrerPolicy = "no-referrer";
      host.removeAttribute("aria-label");
      host.dataset.xHydration = "ready";
      frame?.classList.add("is-loaded");
    } catch {
      host.dataset.xHydration = "failed";
      activateMediaFallback(host);
    }
  }

  const sourceEmbedObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      hydrateSourceEmbed(entry.target);
    });
  }, { rootMargin: "480px 0px", threshold: 0.01 }) : null;

  function hydrateSourceEmbeds(root) {
    $$(".source-embed-host:not([data-x-observed])", root).forEach((host) => {
      host.dataset.xObserved = "true";
      if (sourceEmbedObserver) sourceEmbedObserver.observe(host);
      else hydrateSourceEmbed(host);
    });
  }

  function releaseSourceEmbeds(root) {
    if (!sourceEmbedObserver) return;
    $$(".source-embed-host", root).forEach((host) => sourceEmbedObserver.unobserve(host));
  }

  function syncMediaFallbacks(root) {
    $$("img.real-media", root).forEach((image) => {
      if (image.complete && image.naturalWidth === 0) activateMediaFallback(image);
    });
    hydrateSourceEmbeds(root);
  }

  function populateControls() {
    data.outcomes.forEach((outcome) => elements.outcome.insertAdjacentHTML("beforeend", `<option value="${outcome.id}">${escapeHtml(outcome.label)}</option>`));
    data.models.forEach((model) => elements.model.insertAdjacentHTML("beforeend", `<option value="${model.id}">${escapeHtml(model.name)}</option>`));
    mediumValues.forEach((medium) => elements.medium.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(medium)}">${escapeHtml(medium)}</option>`));
    categoryValues.forEach((category) => elements.category.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`));
    taskValues.forEach((task) => elements.task.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(task)}">${escapeHtml(task)}</option>`));
    languageValues.forEach((language) => elements.language.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(language)}">${escapeHtml(language)}</option>`));
  }

  function renderPlays() {
    elements.playRail.innerHTML = data.plays.map((play, index) => {
      const count = play.members.filter((id) => promptById.has(id)).length;
      return `
        <article class="play-card" data-rev style="--d:${index * 70}ms">
          <div class="play-plate">
            ${playPlateSvg(play, index)}
            <p class="preview-label"><span>${escapeHtml(play.channel)}</span><span>${count} prompts</span></p>
          </div>
          <h3>${escapeHtml(play.title)}</h3>
          <p>${escapeHtml(play.thesis)}</p>
          <footer>
            <span class="card-meta">Updated ${dateLabel(play.updatedAt)}</span>
            <button class="card-button" type="button" data-play="${play.id}">Explore play</button>
          </footer>
        </article>`;
    }).join("");
    $("#play-count").textContent = String(data.plays.length).padStart(2, "0");
  }

  function promptCard(item, index) {
    const model = modelById.get(item.model);
    const primaryOutcome = outcomeById.get(item.outcomes[0]);
    return `
      <article class="prompt-card" data-rev style="--d:${(index % 3) * 70}ms" data-prompt-card="${item.id}">
        <div class="prompt-preview">
          ${promptPreview(item)}
        </div>
        <div class="prompt-card-header">
          <h3>${escapeHtml(item.title)}</h3>
          <span class="heat-index" aria-label="Heat score ${item.heat}">${item.heat}</span>
        </div>
        <p>${escapeHtml(item.summary)}</p>
        <div class="card-tags">
          <span>${escapeHtml(model.name)}</span>
          <span>${escapeHtml(primaryOutcome.label)}</span>
        </div>
        <footer>
          <span class="card-meta">${escapeHtml(item.source.handle)} · ${dateLabel(item.capturedAt)}</span>
          <button class="card-button" type="button" data-open-prompt="${item.id}" aria-label="Open ${escapeHtml(item.title)}">Open prompt</button>
        </footer>
      </article>`;
  }

  function filteredPrompts() {
    const query = state.q.trim().toLocaleLowerCase("en");
    const playMembers = state.play ? new Set(playById.get(state.play)?.members || []) : null;
    const seen = new Set();
    const results = data.prompts.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      if (playMembers && !playMembers.has(item.id)) return false;
      if (state.outcome && !item.outcomes.includes(state.outcome)) return false;
      if (state.model && item.model !== state.model) return false;
      if (state.medium && item.medium !== state.medium) return false;
      if (state.category && !item.categories.includes(state.category)) return false;
      if (state.task && !item.tasks.includes(state.task)) return false;
      if (state.language && item.source.language !== state.language) return false;
      if (state.time) {
        if (state.time === "evergreen" && !item.evergreen) return false;
        if (state.time !== "evergreen") {
          const hours = (new Date(data.meta.capturedAt) - new Date(item.publishedAt)) / 3_600_000;
          const limit = state.time === "24h" ? 24 : state.time === "7d" ? 168 : 720;
          if (hours < 0 || hours > limit) return false;
        }
      }
      if (query) {
        const model = modelById.get(item.model);
        const searchable = [item.title, item.summary, item.source.creator, item.source.handle, item.source.language, model.name, item.claimedModel, item.medium, item.originalPrompt, item.englishPrompt, item.reversePrompt, item.basis, ...item.tasks, ...item.categories, ...item.outcomes.map((id) => outcomeById.get(id)?.label || "")].filter(Boolean).join(" ").toLocaleLowerCase("en");
        if (!searchable.includes(query)) return false;
      }
      return true;
    });
    return results.sort((a, b) => state.sort === "newest"
      ? new Date(b.publishedAt) - new Date(a.publishedAt) || b.heat - a.heat
      : b.heat - a.heat || new Date(b.publishedAt) - new Date(a.publishedAt));
  }

  function renderActiveFilters() {
    const chips = [];
    if (state.q) chips.push({ key: "q", label: `Search: ${state.q}` });
    if (state.outcome) chips.push({ key: "outcome", label: outcomeById.get(state.outcome)?.label });
    if (state.model) chips.push({ key: "model", label: modelById.get(state.model)?.name });
    if (state.medium) chips.push({ key: "medium", label: state.medium });
    if (state.category) chips.push({ key: "category", label: state.category });
    if (state.task) chips.push({ key: "task", label: state.task });
    if (state.language) chips.push({ key: "language", label: state.language });
    if (state.time) chips.push({ key: "time", label: { "24h": "Last 24 hours", "7d": "Last 7 days", "30d": "Last 30 days", evergreen: "Evergreen" }[state.time] });
    if (state.play) chips.push({ key: "play", label: `Play: ${playById.get(state.play)?.title}` });
    elements.active.innerHTML = chips.map((chip) => `<button class="filter-chip" type="button" data-remove-filter="${chip.key}" aria-label="Remove ${escapeHtml(chip.label)}">${escapeHtml(chip.label)} ×</button>`).join("");
  }

  function renderPromptGrid() {
    const items = filteredPrompts();
    const nextGridKey = items.map((item) => item.id).join("|");
    if (nextGridKey !== renderedPromptGridKey) {
      releaseSourceEmbeds(elements.grid);
      elements.grid.innerHTML = items.map(promptCard).join("");
      renderedPromptGridKey = nextGridKey;
      observeReveals(elements.grid);
      syncMediaFallbacks(elements.grid);
    }
    elements.grid.hidden = items.length === 0;
    elements.empty.hidden = items.length !== 0;
    elements.count.textContent = `${String(items.length).padStart(2, "0")} of ${String(data.prompts.length).padStart(2, "0")} fixtures · ${data.meta.release}`;
    renderActiveFilters();
  }

  function renderOutcomes() {
    $("#outcome-grid").innerHTML = data.outcomes.map((outcome, index) => {
      const count = data.prompts.filter((item) => item.outcomes.includes(outcome.id)).length;
      return `
        <article class="outcome-card" data-rev style="--d:${index * 60}ms">
          <span class="outcome-number">0${index + 1}</span>
          <h3>${escapeHtml(outcome.label)}</h3>
          <p>${escapeHtml(outcome.promise)}</p>
          <ul><li>${escapeHtml(outcome.examples[0])}</li><li>${escapeHtml(outcome.examples[1])}</li></ul>
          <button class="card-button" type="button" data-outcome="${outcome.id}">${count} working prompts</button>
        </article>`;
    }).join("");
  }

  function renderModels() {
    $("#model-table").innerHTML = data.models.map((model, index) => {
      const count = data.prompts.filter((item) => item.model === model.id).length;
      return `
        <article class="model-row" role="listitem" data-rev style="--d:${(index % 4) * 50}ms">
          <h3>${escapeHtml(model.name)}</h3>
          <p>${escapeHtml(model.vendor)}</p>
          <p>${escapeHtml(model.medium)}</p>
          <p class="model-status" data-status="${model.status}">${model.status === "verified" ? `Verified ${model.verifiedAt}` : "Alias review only"}</p>
          <button type="button" data-model="${model.id}">${count} prompts</button>
        </article>`;
    }).join("");
  }

  function renderCategories() {
    const groups = [
      { title: "Production", items: ["E-commerce", "Creator commerce", "Web/front-end", "3D/spatial", "Storyboarding"] },
      { title: "Medium", items: ["Image", "Video", "Web", "3D", "Multimodal"] },
      { title: "Prompt task", items: ["Generate", "Edit", "Reconstruct", "Consistency", "Motion / camera"] },
      { title: "Channel", items: ["TikTok Shop", "Shopify", "X / Reels", "Client pitch", "Interactive product"] }
    ];
    const haystack = data.prompts.map((item) => [item, [item.medium, ...item.tasks, ...item.categories].join(" ").toLowerCase()]);
    $("#category-index").innerHTML = groups.map((group, index) => `
      <section class="category-column" data-rev style="--d:${index * 70}ms">
        <h3>${escapeHtml(group.title)}</h3>
        <ul>${group.items.map((label) => {
          const needle = label.toLowerCase().split(" /")[0];
          const count = haystack.filter(([, text]) => text.includes(needle)).length;
          return `<li><span>${escapeHtml(label)}</span><span>${String(count).padStart(2, "0")}</span></li>`;
        }).join("")}</ul>
      </section>`).join("");
  }

  function readUrlState() {
    const params = new URLSearchParams(window.location.search);
    state.q = params.get("q") || "";
    state.outcome = outcomeById.has(params.get("outcome")) ? params.get("outcome") : "";
    state.model = modelById.has(params.get("model")) ? params.get("model") : "";
    state.medium = mediumValues.includes(params.get("medium")) ? params.get("medium") : "";
    state.category = categoryValues.includes(params.get("category")) ? params.get("category") : "";
    state.task = taskValues.includes(params.get("task")) ? params.get("task") : "";
    state.language = languageValues.includes(params.get("language")) ? params.get("language") : "";
    state.time = timeValues.includes(params.get("time")) ? params.get("time") : "";
    state.sort = params.get("sort") === "newest" ? "newest" : "trending";
    state.play = playById.has(params.get("play")) ? params.get("play") : "";
    state.prompt = promptById.has(params.get("prompt")) ? params.get("prompt") : "";
    syncFormFromState();
  }

  function writeUrlState({ push = false } = {}) {
    const params = new URLSearchParams();
    Object.entries(state).forEach(([key, value]) => {
      if (!value) return;
      if (key === "sort" && value === "trending") return;
      params.set(key, value);
    });
    const next = `${window.location.pathname}${params.size ? `?${params}` : ""}${window.location.hash}`;
    window.history[push ? "pushState" : "replaceState"]({}, "", next);
  }

  function syncFormFromState() {
    elements.search.value = state.q;
    elements.outcome.value = state.outcome;
    elements.model.value = state.model;
    elements.medium.value = state.medium;
    elements.category.value = state.category;
    elements.task.value = state.task;
    elements.language.value = state.language;
    elements.time.value = state.time;
    elements.sort.value = state.sort;
  }

  function setFilters(next, { scroll = true } = {}) {
    Object.assign(state, next);
    syncFormFromState();
    renderPromptGrid();
    writeUrlState();
    if (scroll) $("#discover").scrollIntoView({ behavior: motionReduced.matches ? "auto" : "smooth", block: "start" });
  }

  function clearFilters({ scroll = false } = {}) {
    setFilters({ q: "", outcome: "", model: "", medium: "", category: "", task: "", language: "", time: "", sort: "trending", play: "" }, { scroll });
  }

  function provenanceLabel(item) {
    if (item.provenance === "authorProvided") return "Author prompt / linked source";
    if (item.provenance === "threadProvided") return "Thread prompt / incomplete capture";
    return "Reconstructed prompt";
  }

  function preferredPrompt(item) {
    return item.provenance === "reconstructed" ? item.reversePrompt : item.englishPrompt;
  }

  function relatedItems(item) {
    return data.prompts
      .filter((candidate) => candidate.id !== item.id)
      .map((candidate) => ({
        candidate,
        score: candidate.outcomes.filter((id) => item.outcomes.includes(id)).length * 4
          + (candidate.model === item.model ? 3 : 0)
          + (candidate.medium === item.medium ? 2 : 0)
          + candidate.categories.filter((tag) => item.categories.includes(tag)).length
      }))
      .sort((a, b) => b.score - a.score || b.candidate.heat - a.candidate.heat)
      .slice(0, 3)
      .map(({ candidate }) => candidate);
  }

  function metricsHtml(item) {
    const labels = { views: "Views", likes: "Likes", reposts: "Reposts", replies: "Replies", bookmarks: "Saves" };
    return Object.entries(labels).map(([key, label]) => `
      <div class="metric"><dt>${label}</dt><dd>${compact(item.metrics[key])}</dd></div>`).join("");
  }

  function openPrompt(id, trigger = document.activeElement, { push = true } = {}) {
    const item = promptById.get(id);
    if (!item) return;
    const model = modelById.get(item.model);
    const outcome = outcomeById.get(item.outcomes[0]);
    const prompt = preferredPrompt(item);
    const reconstructionLike = item.provenance !== "authorProvided";
    const copyLocked = !prompt || (reconstructionLike && (item.confidence === "low" || item.review !== "approved"));
    const generateLocked = copyLocked || model.status !== "verified";
    const related = relatedItems(item);
    if (!elements.dialog.open) {
      const matchingCard = document.querySelector(`[data-open-prompt="${CSS.escape(item.id)}"]`);
      lastDialogTrigger = trigger instanceof HTMLElement ? trigger : matchingCard || elements.search;
    }
    state.prompt = item.id;
    writeUrlState({ push });
    $("#dialog-kicker").textContent = `${item.medium} / ${provenanceLabel(item)}`;
    elements.dialogContent.innerHTML = `
      <div class="detail-layout">
        <aside class="detail-evidence" aria-label="Source evidence">
          <div class="detail-preview">${promptPreview(item, true)}</div>
          <div class="detail-source">
            <div class="detail-source-row"><span>Creator</span><span>${escapeHtml(item.source.creator)} · ${escapeHtml(item.source.handle)}</span></div>
            <div class="detail-source-row"><span>Source</span><a href="${escapeHtml(item.source.url)}" target="_blank" rel="noreferrer">View original on ${escapeHtml(item.source.network)} <span class="sr-only">(opens in a new tab)</span></a></div>
            <div class="detail-source-row"><span>Language</span><span>${escapeHtml(item.source.language)}</span></div>
            <div class="detail-source-row"><span>Captured</span><time datetime="${escapeHtml(item.capturedAt)}">${dateLabel(item.capturedAt, true)}</time></div>
            <div class="detail-source-row"><span>Availability</span><span>${escapeHtml(item.source.availability.replaceAll("_", " "))}</span></div>
            <div class="detail-source-row"><span>Ranking</span><span>Heat ${item.heat} · 30-day editorial fixture window ending ${dateLabel(data.meta.capturedAt, true)}</span></div>
          </div>
        </aside>
        <article class="detail-main">
          <div class="detail-topline">
            <span class="status-tag" data-status="${model.status}">${escapeHtml(model.name)} · ${escapeHtml(item.claimedModel)}</span>
            <span class="heat-index" aria-label="Heat score ${item.heat}">${item.heat}</span>
          </div>
          <h2 class="dialog-title" id="dialog-title">${escapeHtml(item.title)}</h2>
          <p class="detail-summary">${escapeHtml(item.summary)}</p>
          <dl class="metrics" aria-label="Public index metric snapshot">${metricsHtml(item)}</dl>
          <p class="card-meta">PUBLIC SEARCH INDEX · EXACT PERMALINK QUERY · CAPTURED ${dateLabel(item.capturedAt, true)} · NOT X API VERIFIED · UNAVAILABLE VALUES ARE —</p>

          <section class="provenance-block" aria-labelledby="source-prompt-title">
            <div class="provenance-head">
              <h3 class="provenance-title" id="source-prompt-title">Original source prompt</h3>
              <span class="provenance-tag">${escapeHtml(item.provenance)}</span>
            </div>
            <p>${escapeHtml(item.originalNote)}</p>
            ${item.originalPrompt
              ? `<div class="prompt-copy">${escapeHtml(item.originalPrompt)}</div>`
              : item.provenance === "authorProvided" || item.provenance === "threadProvided"
                ? `<div class="prompt-copy">Author-provided prompt evidence is link-only in this fixture. Follow the exact source to inspect it.</div>`
                : `<div class="prompt-copy">No author-provided prompt was found in the captured source.</div>`}
          </section>

          <section class="provenance-block" aria-labelledby="english-prompt-title">
            <div class="provenance-head">
              <h3 class="provenance-title" id="english-prompt-title">English normalization</h3>
              <span class="provenance-tag">Default locale / EN</span>
            </div>
            ${item.provenance === "authorProvided"
              ? `<p><strong>Evidence basis:</strong> ${escapeHtml(item.basis)}</p>
                 <div class="prompt-copy" id="active-prompt-copy">${escapeHtml(prompt || "No reviewed English version is available.")}</div>
                 <div class="prompt-actions">
                   <button class="button" type="button" data-copy-prompt ${copyLocked ? "disabled" : ""}>${copyLocked ? "Copy locked · review needed" : "Copy English working prompt"}</button>
                   <button class="button button-accent" type="button" data-generate-demo ${generateLocked ? "disabled" : ""}>${model.status === "verified" ? "Open generation hand-off" : "Generation locked · model unverified"}</button>
                 </div>`
              : `<p>No captured author prompt is available to translate. English is the default language of the clearly labelled reconstruction below.</p>`}
          </section>

          <section class="provenance-block" aria-labelledby="reconstructed-prompt-title">
            <div class="provenance-head">
              <h3 class="provenance-title" id="reconstructed-prompt-title">Reconstructed Prompt</h3>
              <span class="provenance-tag" data-confidence="${item.confidence}">${escapeHtml(item.confidence)} confidence</span>
            </div>
            ${reconstructionLike
              ? `<p><strong>Evidence basis:</strong> ${escapeHtml(item.basis)}</p>
                 <div class="prompt-copy" id="active-prompt-copy">${escapeHtml(prompt || "No approved reconstruction is available.")}</div>
                 <div class="prompt-actions">
                   <button class="button" type="button" data-copy-prompt ${copyLocked ? "disabled" : ""}>${copyLocked ? "Copy locked · review needed" : "Copy reconstructed prompt"}</button>
                   <button class="button button-accent" type="button" data-generate-demo ${generateLocked ? "disabled" : ""}>${model.status === "verified" ? "Open generation hand-off" : "Generation locked · model unverified"}</button>
                 </div>`
              : `<p>No reconstruction was published because a source-linked author prompt and reviewed English working version are available above.</p>`}
          </section>

          <section class="generation-demo" data-generation-panel hidden aria-labelledby="generation-title">
            <p class="strap">Safe demonstration / no generation request sent</p>
            <h3 class="generation-title" id="generation-title">Generation payload ready.</h3>
            <p>This M1 state demonstrates the destination and reviewed payload. It does not call a model or spend credits.</p>
            <pre>${escapeHtml(JSON.stringify({ destination: `/generate/${item.medium.toLowerCase()}`, model: model.status === "verified" ? model.name : "select-after-verification", prompt: prompt || null, sourceItem: item.id, release: data.meta.release }, null, 2))}</pre>
          </section>

          <section class="related-block" aria-labelledby="related-title">
            <h3 id="related-title">Related working set</h3>
            <div class="related-list">${related.map((relatedItem) => `<button type="button" data-open-prompt="${relatedItem.id}"><strong>${escapeHtml(relatedItem.title)}</strong><span>${escapeHtml(modelById.get(relatedItem.model).name)} · ${escapeHtml(outcomeById.get(relatedItem.outcomes[0]).label)}</span></button>`).join("")}</div>
          </section>
        </article>
      </div>`;

    if (!elements.dialog.open) elements.dialog.showModal();
    syncMediaFallbacks(elements.dialogContent);
    document.body.classList.add("dialog-open");
    elements.dialogClose.focus();
  }

  function closePrompt({ history = true } = {}) {
    if (!elements.dialog.open) return;
    elements.dialog.close();
    document.body.classList.remove("dialog-open");
    state.prompt = "";
    if (history) writeUrlState();
    if (lastDialogTrigger?.isConnected) lastDialogTrigger.focus({ preventScroll: true });
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    showToast("Working prompt copied. Provenance stays attached in this detail view.");
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
  }

  function splitWords(element) {
    if (element.dataset.wordsReady) return;
    let wordIndex = 0;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => node.parentElement?.closest(".sr-only") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((token) => {
        if (/^\s+$/.test(token)) {
          fragment.append(token);
          return;
        }
        if (!token) return;
        const span = document.createElement("span");
        span.className = "word";
        span.style.setProperty("--word-delay", `${wordIndex * 38}ms`);
        span.textContent = token;
        fragment.append(span);
        wordIndex += 1;
      });
      node.replaceWith(fragment);
    });
    element.dataset.wordsReady = "true";
  }

  const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 }) : null;

  function observeReveals(root = document) {
    $$("[data-rev]:not([data-observed]), .word-reveal:not([data-observed])", root).forEach((element, index) => {
      element.dataset.observed = "true";
      if (element.classList.contains("word-reveal")) splitWords(element);
      if (revealObserver && !motionReduced.matches) revealObserver.observe(element);
      else element.classList.add("is-revealed");
      if (element.hasAttribute("data-rev") && !element.style.getPropertyValue("--d")) element.style.setProperty("--d", `${(index % 8) * 45}ms`);
    });
  }

  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext("2d");
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { context, width: rect.width, height: rect.height };
  }

  function stageProgress(selector) {
    const stage = $(selector);
    if (!stage) return 0;
    const rect = stage.getBoundingClientRect();
    const distance = Math.max(1, stage.offsetHeight - window.innerHeight);
    return Math.min(1, Math.max(0, -rect.top / distance));
  }

  function drawContours(canvas, count, progress, time, accentEvery, accent, opacity) {
    const { context, width, height } = resizeCanvas(canvas);
    context.clearRect(0, 0, width, height);
    const gap = height / (count + 1);
    for (let row = 0; row < count; row += 1) {
      context.beginPath();
      for (let x = -20; x <= width + 20; x += 7) {
        const phase = row * 0.32 + time * 0.00013 + progress * 2.4;
        const y = gap * (row + 1)
          + Math.sin(x * 0.012 + phase) * (7 + (row % 4) * 1.5)
          + Math.sin(x * 0.0035 - phase * 0.58) * 12;
        if (x === -20) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      const isAccent = (row + 1) % accentEvery === 0;
      context.strokeStyle = isAccent ? accent : `rgba(245,245,242,${opacity})`;
      if (canvas === elements.closingCanvas && !isAccent) context.strokeStyle = `rgba(9,11,12,${opacity})`;
      context.lineWidth = isAccent ? 1.15 : 0.75;
      context.stroke();
    }
  }

  function setProcessMode(index) {
    if (index === processMode) return;
    processMode = index;
    $$("#process-steps li").forEach((step, stepIndex) => step.classList.toggle("is-active", stepIndex <= index));
    $("#process-index").textContent = String(index + 1).padStart(2, "0");
    $("#process-caption").textContent = ["COLLECT / QUERY FIELD", "VERIFY / SOURCE POINT", "RECONSTRUCT / RULE OUT", "PUBLISH / SETTLED RECORD"][index];
    drawProcess(performance.now());
  }

  function drawProcess(time) {
    const { context, width, height } = resizeCanvas(elements.processCanvas);
    context.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    context.strokeStyle = "rgba(245,245,242,.55)";
    context.fillStyle = "#F5F5F2";
    context.lineWidth = 1;

    if (processMode === 0) {
      for (let i = 0; i < 6; i += 1) {
        const radius = 28 + i * Math.min(width, height) * 0.07 + Math.sin(time * 0.002 + i) * 3;
        context.beginPath();
        context.arc(cx, cy, radius, 0, Math.PI * 2);
        context.strokeStyle = i === 4 ? "#B9E5F3" : "rgba(245,245,242,.48)";
        context.stroke();
      }
    } else if (processMode === 1) {
      const lit = Math.floor(time / 240) % 38;
      for (let q = 0; q < 38; q += 1) {
        const angle = q * 2.399;
        const radius = Math.sqrt(q / 38) * Math.min(width, height) * 0.36;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        context.beginPath();
        context.arc(x, y, q === lit ? 5 : 2.2, 0, Math.PI * 2);
        context.fillStyle = q === lit ? "#B9E5F3" : "rgba(245,245,242,.54)";
        context.fill();
      }
    } else if (processMode === 2) {
      const size = Math.min(width, height) * 0.1;
      const gap = size * 0.34;
      const total = size * 5 + gap * 4;
      const startX = cx - total / 2;
      const startY = cy - total / 2;
      for (let row = 0; row < 5; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          const x = startX + col * (size + gap);
          const y = startY + row * (size + gap);
          const chosen = row === 2 && col === 3;
          context.strokeStyle = chosen ? "#B9E5F3" : "rgba(245,245,242,.42)";
          context.strokeRect(x, y, size, size);
          if (!chosen) {
            context.beginPath();
            context.moveTo(x, y + size);
            context.lineTo(x + size, y);
            context.stroke();
          } else {
            context.fillStyle = "rgba(185,229,243,.18)";
            context.fillRect(x, y, size, size);
          }
        }
      }
    } else {
      const size = Math.min(width, height) * 0.42;
      context.strokeStyle = "rgba(245,245,242,.7)";
      context.strokeRect(cx - size / 2, cy - size / 2, size, size);
      context.beginPath();
      context.arc(cx, cy, 7 + Math.sin(time * 0.0024) * 2.2, 0, Math.PI * 2);
      context.fillStyle = "#B9E5F3";
      context.fill();
    }
  }

  function syncScroll(time) {
    const hero = stageProgress(".hero-stage");
    const plays = stageProgress(".opportunity-stage");
    const process = stageProgress(".process-stage");
    const closing = stageProgress(".closing-stage");
    const root = document.documentElement.style;
    root.setProperty("--hero-y", `${(-70 * hero).toFixed(2)}px`);
    root.setProperty("--hero-scale", (1 - 0.18 * hero).toFixed(4));
    root.setProperty("--hero-alpha", Math.max(0, 1 - hero * 1.32).toFixed(4));
    root.setProperty("--hero-vignette", (0.08 + 0.78 * hero).toFixed(4));
    root.setProperty("--plays-x", `${(-railOverflow * plays).toFixed(2)}px`);
    root.setProperty("--closing-y", `${(3 - 6 * closing).toFixed(3)}%`);
    root.setProperty("--closing-scale", (1.06 - 0.03 * closing).toFixed(4));
    setProcessMode(Math.min(3, Math.floor(process * 4)));
    if (visible && !motionReduced.matches && !mobileLayout.matches) {
      drawContours(elements.heroCanvas, 46, hero, time, 9, "rgba(185,229,243,.34)", 0.075);
      drawContours(elements.closingCanvas, 26, closing, time * 0.65, 6, "rgba(184,192,188,.8)", 0.1);
    }
    scrollDirty = false;
  }

  function animationFrame(time) {
    if (visible) {
      if (scrollDirty || time - contourTick > 90) {
        syncScroll(time);
        contourTick = time;
      }
      if (!motionReduced.matches && (processMode === 0 || processMode === 1 || processMode === 3)) drawProcess(time);
    }
    window.requestAnimationFrame(animationFrame);
  }

  function measure() {
    railOverflow = Math.max(0, elements.playRail.scrollWidth - elements.playViewport.clientWidth);
    scrollDirty = true;
    if (motionReduced.matches || mobileLayout.matches) {
      drawContours(elements.heroCanvas, 46, 0.2, 0, 9, "rgba(185,229,243,.34)", 0.075);
      drawContours(elements.closingCanvas, 26, 0.5, 0, 6, "rgba(184,192,188,.8)", 0.1);
    }
    drawProcess(performance.now());
  }

  function bindEvents() {
    let searchTimer = 0;
    elements.form.addEventListener("submit", (event) => event.preventDefault());
    elements.search.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => setFilters({ q: elements.search.value, play: "" }, { scroll: false }), 240);
    });
    [[elements.outcome, "outcome"], [elements.model, "model"], [elements.medium, "medium"], [elements.category, "category"], [elements.task, "task"], [elements.language, "language"], [elements.time, "time"], [elements.sort, "sort"]].forEach(([control, key]) => {
      control.addEventListener("change", () => setFilters({ [key]: control.value, play: "" }, { scroll: false }));
    });
    elements.clear.addEventListener("click", () => clearFilters());
    $("[data-clear-empty]").addEventListener("click", () => clearFilters());
    $("[data-open-featured]").addEventListener("click", (event) => openPrompt(data.prompts[0].id, event.currentTarget));
    elements.dialogClose.addEventListener("click", () => closePrompt());
    elements.dialog.addEventListener("click", (event) => {
      if (event.target === elements.dialog) closePrompt();
    });
    elements.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closePrompt();
    });
    document.addEventListener("error", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.matches("img.real-media, video.real-media")) activateMediaFallback(target);
    }, true);
    document.addEventListener("click", (event) => {
      const promptButton = event.target.closest("[data-open-prompt]");
      if (promptButton) {
        openPrompt(promptButton.dataset.openPrompt, promptButton);
        return;
      }
      const outcomeButton = event.target.closest("[data-outcome]");
      if (outcomeButton) {
        setFilters({ outcome: outcomeButton.dataset.outcome, model: "", medium: "", category: "", task: "", language: "", time: "", q: "", play: "" });
        return;
      }
      const modelButton = event.target.closest("[data-model]");
      if (modelButton) {
        setFilters({ model: modelButton.dataset.model, outcome: "", medium: "", category: "", task: "", language: "", time: "", q: "", play: "" });
        return;
      }
      const playButton = event.target.closest("[data-play]");
      if (playButton) {
        setFilters({ play: playButton.dataset.play, outcome: "", model: "", medium: "", category: "", task: "", language: "", time: "", q: "" });
        return;
      }
      const removeButton = event.target.closest("[data-remove-filter]");
      if (removeButton) {
        const key = removeButton.dataset.removeFilter;
        setFilters({ [key]: "" }, { scroll: false });
        const focusTarget = key === "q" || key === "play" ? elements.search : elements[key];
        window.requestAnimationFrame(() => focusTarget?.focus({ preventScroll: true }));
        return;
      }
      if (event.target.closest("[data-copy-prompt]")) {
        const item = promptById.get(state.prompt);
        if (item) copyText(preferredPrompt(item));
        return;
      }
      if (event.target.closest("[data-generate-demo]")) {
        const panel = $("[data-generation-panel]", elements.dialogContent);
        if (panel) {
          panel.hidden = false;
          panel.scrollIntoView({ behavior: motionReduced.matches ? "auto" : "smooth", block: "nearest" });
          showToast("Demo payload opened. No model call or credit spend occurred.");
        }
      }
    });

    const toggle = $(".nav-toggle");
    const nav = $("#primary-nav");
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", (event) => {
      if (!event.target.closest("a")) return;
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    });

    window.addEventListener("scroll", () => { scrollDirty = true; }, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    motionReduced.addEventListener("change", measure);
    mobileLayout.addEventListener("change", measure);
    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;
      scrollDirty = true;
    });
    window.addEventListener("popstate", () => {
      const previousPrompt = state.prompt;
      readUrlState();
      renderPromptGrid();
      if (state.prompt) openPrompt(state.prompt, null, { push: false });
      else if (previousPrompt && elements.dialog.open) closePrompt({ history: false });
    });
  }

  function init() {
    $("#hero-count").textContent = data.prompts.length;
    $("#hero-release").textContent = data.meta.release;
    $("#footer-release").textContent = data.meta.release;
    populateControls();
    renderPlays();
    renderOutcomes();
    renderModels();
    renderCategories();
    readUrlState();
    renderPromptGrid();
    bindEvents();
    observeReveals();
    measure();
    setProcessMode(0);
    window.requestAnimationFrame(animationFrame);
    if (state.prompt) window.setTimeout(() => openPrompt(state.prompt, null, { push: false }), 0);
    window.__ANCHER__ = {
      data,
      state,
      filteredPrompts,
      openPrompt: (id) => openPrompt(id, null),
      closePrompt,
      clearFilters,
      measure
    };
  }

  init();
})();
