/**
 * Static Pre-Renderer for AllThings US
 * 1. Injects pre-rendered Hero, Ticker, US Search Matrix, Briefings, Breakouts & FAQ into index.html
 *    so AI crawlers and search bots see full content without executing JavaScript.
 * 2. Generates static /trends/<slug>.html pages in GPT/AEO-friendly format with JSON-LD.
 * 3. Updates sitemap.xml and llms.txt automatically.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ALL_POSTS } from "../data/posts/index.js";
import { CATEGORIES, getCategoryBySlug } from "../data/categories.js";
import { US_SEARCH_CSV, US_BREAKOUT_QUERIES } from "../data/us-search-csv.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateReadable(iso) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York"
  }).format(new Date(iso));
}

function replaceBlock(html, markerName, newInnerHtml) {
  const startTag = `<!-- PRERENDER:${markerName}:START -->`;
  const endTag = `<!-- PRERENDER:${markerName}:END -->`;
  const startIdx = html.indexOf(startTag);
  const endIdx = html.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1) {
    throw new Error(`Missing prerender marker: ${markerName}`);
  }
  return (
    html.slice(0, startIdx + startTag.length) +
    "\n" +
    newInnerHtml +
    "\n" +
    html.slice(endIdx)
  );
}

// 1. Pre-render index.html
function buildIndexHtml() {
  const indexPath = path.join(ROOT, "index.html");
  let html = fs.readFileSync(indexPath, "utf8");

  const organic = [...ALL_POSTS]
    .filter((p) => !p.sponsored)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt) || b.heatScore - a.heatScore);
  const lead = organic[0];
  const side = organic.slice(1, 5);
  const leadCat = getCategoryBySlug(lead.category);

  const tickerItems = organic
    .slice(0, 6)
    .map((p) => `<a href="trends/${encodeURIComponent(p.slug)}.html">${escapeHtml(p.title)}</a>`)
    .join(" &nbsp;•&nbsp; ");
  const tickerHtml = `<div id="ticker-track" class="ticker-track">${tickerItems} &nbsp;•&nbsp; ${tickerItems}</div>`;

  const heroHtml = `<section id="hero-section" class="hero-section" aria-label="Top US Trending Story">
    <article class="hero-lead">
      <div>
        <div class="hero-kicker">
          <span>#1 TRENDING IN THE US</span>
          <span>•</span>
          <a href="category.html?c=${encodeURIComponent(lead.category)}" style="color:inherit;">${leadCat ? escapeHtml(leadCat.name) : escapeHtml(lead.category)}</a>
        </div>
        <h1 class="hero-title"><a href="trends/${encodeURIComponent(lead.slug)}.html">${escapeHtml(lead.title)}</a></h1>
        <p class="hero-summary">${escapeHtml(lead.excerpt)}</p>
        <ul style="margin:0 0 18px;padding-left:18px;color:var(--text-muted);font-size:0.92rem;display:flex;flex-direction:column;gap:6px;">
          ${(lead.takeaways || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
        <a href="trends/${encodeURIComponent(lead.slug)}.html" class="btn-primary" style="align-self:flex-start;margin-bottom:14px;">Read Full Briefing →</a>
      </div>
      <div class="hero-meta">
        <span class="heat-pill">Heat ${lead.heatScore}/100</span>
        <span>${escapeHtml(lead.searchVolume)}</span>
        <span>${escapeHtml(lead.region)}</span>
        <span>${formatDateReadable(lead.publishedAt)}</span>
      </div>
    </article>
    <div class="hero-side">
      <h2 class="hero-side-title">Fastest Rising Stories</h2>
      ${side
        .map((p) => {
          const c = getCategoryBySlug(p.category);
          return `<a class="hero-mini-item" href="trends/${encodeURIComponent(p.slug)}.html">
            <div class="hero-mini-cat">${c ? escapeHtml(c.name) : escapeHtml(p.category)}</div>
            <h4>${escapeHtml(p.title)}</h4>
            <div class="hero-mini-meta">${escapeHtml(p.searchVolume)} · ${escapeHtml(p.readTime)}</div>
          </a>`;
        })
        .join("")}
    </div>
  </section>`;

  const matrixHtml = `<div id="matrix-grid" class="matrix-grid">${US_SEARCH_CSV.slice(0, 18)
    .map((row) => {
      const isUp = row.delta.startsWith("+");
      return `<a href="category.html?c=${encodeURIComponent(row.category)}&q=${encodeURIComponent(row.query)}" class="matrix-tile" style="color:inherit;text-decoration:none;">
        <div class="matrix-tile-top">
          <span>${escapeHtml(row.query)}</span>
          <span class="${isUp ? "delta-up" : "delta-down"}">${escapeHtml(row.delta)}</span>
        </div>
        <div class="matrix-bar-bg"><div class="matrix-bar-fill" style="width:${Math.min(100, row.interest)}%"></div></div>
        <div class="matrix-meta"><span>Interest: ${row.interest}/100</span><span>US</span></div>
      </a>`;
    })
    .join("")}</div>`;

  const postsHtml = `<div id="posts-grid" class="posts-grid">${[...ALL_POSTS]
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt) || b.heatScore - a.heatScore)
    .map((post) => {
      const cat = getCategoryBySlug(post.category);
      const catLabel = cat ? cat.name : post.category;
      return `<article class="post-card ${post.sponsored ? "sponsored-card" : ""}">
        <div>
          <div class="card-top">
            <a href="category.html?c=${encodeURIComponent(post.category)}" class="cat-badge ${post.sponsored ? "sponsored-badge" : ""}">${post.sponsored ? "Sponsored" : escapeHtml(catLabel)}</a>
            <span class="heat-pill">${post.sponsored ? "Partner" : `Index ${post.heatScore}`}</span>
          </div>
          <h3 class="post-card-title"><a href="trends/${encodeURIComponent(post.slug)}.html">${escapeHtml(post.title)}</a></h3>
          <p class="post-card-excerpt">${escapeHtml(post.excerpt)}</p>
        </div>
        <div class="card-footer">
          <span>${escapeHtml(post.searchVolume)}</span>
          <span>${escapeHtml(post.readTime)} · ${formatDateReadable(post.publishedAt)}</span>
        </div>
      </article>`;
    })
    .join("")}</div>`;

  const breakoutsHtml = `<ol id="rising-index-list" class="rising-list">${US_BREAKOUT_QUERIES.map(
    (b) => `<li class="rising-item"><a href="category.html?c=${encodeURIComponent(b.category)}&q=${encodeURIComponent(b.query)}" class="rising-row" style="color:inherit;text-decoration:none;"><span class="rising-name">${escapeHtml(b.query)}</span><span class="rising-vol">${escapeHtml(b.delta)}</span></a></li>`
  ).join("")}</ol>`;

  const sortedForSchema = [...ALL_POSTS].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt) || b.heatScore - a.heatScore
  );
  const itemListLd = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AllThings US Trending Topics & Tiles",
    numberOfItems: sortedForSchema.length,
    itemListElement: sortedForSchema.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://allthings.pages.dev/trends/${encodeURIComponent(p.slug)}.html`,
      name: p.title,
      ...(p.secondaryKeywords?.length ? { alternateName: p.secondaryKeywords } : {})
    }))
  })}</script>`;

  html = replaceBlock(html, "SCHEMA", itemListLd);
  html = replaceBlock(html, "TICKER", tickerHtml);
  html = replaceBlock(html, "HERO", heroHtml);
  html = replaceBlock(html, "MATRIX", matrixHtml);
  html = replaceBlock(html, "POSTS", postsHtml);
  html = replaceBlock(html, "BREAKOUTS", breakoutsHtml);

  fs.writeFileSync(indexPath, html, "utf8");
  console.log("Pre-rendered index.html");
}

// 2. Generate static /trends/<slug>.html pages
function buildTrendPages() {
  const trendsDir = path.join(ROOT, "trends");
  fs.mkdirSync(trendsDir, { recursive: true });

  for (const post of ALL_POSTS) {
    const cat = getCategoryBySlug(post.category);
    const catName = cat ? cat.name : post.category;
    const pageUrl = `https://allthings.pages.dev/trends/${encodeURIComponent(post.slug)}.html`;
    const catUrl = `https://allthings.pages.dev/category.html?c=${encodeURIComponent(post.category)}`;
    const updatedDate = formatDateReadable(post.publishedAt);
    const keywords = [
      ...(post.focusKeyword ? [post.focusKeyword] : []),
      ...(post.secondaryKeywords || []),
      ...(post.tags || [])
    ];
    const uniqueKeywords = [...new Set(keywords)];
    const related = ALL_POSTS.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, 2);

    const ldJson = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": pageUrl,
          url: pageUrl,
          name: `${post.title} — AllThings US`,
          inLanguage: "en-US"
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://allthings.pages.dev/" },
            { "@type": "ListItem", position: 2, name: catName, item: catUrl },
            { "@type": "ListItem", position: 3, name: post.title, item: pageUrl }
          ]
        },
        {
          "@type": "BlogPosting",
          headline: post.title,
          ...(post.secondaryKeywords?.length ? { alternativeHeadline: post.secondaryKeywords[0] } : {}),
          ...(uniqueKeywords.length ? { alternateName: uniqueKeywords.slice(0, 8) } : {}),
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.publishedAt,
          mainEntityOfPage: pageUrl,
          inLanguage: "en-US",
          ...(uniqueKeywords.length ? { keywords: uniqueKeywords.join(", ") } : {}),
          author: { "@type": "Organization", name: post.author },
          publisher: { "@type": "Organization", name: "AllThings US", url: "https://allthings.pages.dev/" }
        },
        {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: `Why is ${post.focusKeyword || post.title} trending in the US today?`,
              acceptedAnswer: { "@type": "Answer", text: post.excerpt }
            },
            {
              "@type": "Question",
              name: "What is happening right now?",
              acceptedAnswer: { "@type": "Answer", text: (post.bodyParagraphs && post.bodyParagraphs[0]) || post.excerpt }
            },
            {
              "@type": "Question",
              name: "Where is search interest highest?",
              acceptedAnswer: { "@type": "Answer", text: `${post.region} (${post.searchVolume}).` }
            }
          ]
        }
      ]
    });

    const pageHtml = `<!DOCTYPE html>
<html lang="en-US" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(post.title)} — AllThings US</title>
  <meta name="description" content="${escapeHtml(post.excerpt)}" />
  ${uniqueKeywords.length ? `<meta name="keywords" content="${escapeHtml(uniqueKeywords.join(", "))}" />` : ""}
  <meta name="robots" content="index, follow" />
  <meta name="geo.region" content="US" />
  <meta name="geo.placename" content="United States" />
  <meta name="google-adsense-account" content="ca-pub-4841042792929065" />
  <link rel="canonical" href="${pageUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${escapeHtml(post.title)}" />
  <meta property="og:description" content="${escapeHtml(post.excerpt)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:image" content="https://allthings.pages.dev/assets/img/og-cover.svg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(post.title)}" />
  <meta name="twitter:description" content="${escapeHtml(post.excerpt)}" />
  <meta name="twitter:image" content="https://allthings.pages.dev/assets/img/og-cover.svg" />
  <link rel="stylesheet" href="../assets/css/tokens.css" />
  <link rel="stylesheet" href="../assets/css/base.css" />
  <link rel="stylesheet" href="../assets/css/layout.css" />
  <link rel="stylesheet" href="../assets/css/components.css" />
  <script>try{var t=localStorage.getItem("allthings_theme");if(t)document.documentElement.setAttribute("data-theme",t);}catch(e){}</script>
  <script type="application/ld+json">${ldJson}</script>
  <script src="../config.js"></script>
</head>
<body>
  <div class="utility-bar">
    <div class="container utility-inner">
      <div class="utility-left">
        <span class="us-badge"><span class="live-dot"></span> US EDITION</span>
        <span class="utility-clock">Updated ${updatedDate}</span>
      </div>
      <div class="utility-right">
        <a href="../index.html">Home</a>
        <a href="../about.html">About</a>
        <a href="../contact.html">Contact</a>
        <a href="../privacy.html">Privacy Policy</a>
        <a href="../terms.html">Terms</a>
      </div>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand">
        <span class="brand-mark">AT</span>
        <div class="brand-text">
          <span class="brand-name">AllThings</span>
          <span class="brand-sub">US Trending Pulse</span>
        </div>
      </a>
      <div class="header-actions">
        <a href="../category.html?c=${encodeURIComponent(post.category)}" class="btn-outline">${escapeHtml(catName)}</a>
        <a href="../index.html" class="btn-primary">All US Trends</a>
      </div>
    </div>
  </header>

  <main id="main-content" class="container article-layout">
    <div>
      <article class="article-shell">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../index.html">Home</a> <span>›</span>
          <a href="../category.html?c=${encodeURIComponent(post.category)}">${escapeHtml(catName)}</a> <span>›</span>
          <span>${escapeHtml(post.focusKeyword || post.title)}</span>
        </nav>

        <div class="card-top">
          <span class="cat-badge ${post.sponsored ? "sponsored-badge" : ""}">${post.sponsored ? "Sponsored" : escapeHtml(catName)}</span>
          <span class="heat-pill">Heat ${post.heatScore}/100</span>
        </div>

        <h1 class="article-title">${escapeHtml(post.title)}</h1>

        <div class="article-meta">
          <span>By <strong>${escapeHtml(post.author)}</strong></span>
          <span>${escapeHtml(post.region)}</span>
          <span>Updated ${updatedDate}</span>
          <span>${escapeHtml(post.readTime)}</span>
        </div>

        <div class="article-body">
          <h2>What Is Happening?</h2>
          <p>${escapeHtml(post.excerpt)}</p>

          <h2>Why Is It Trending in the United States?</h2>
          ${(post.bodyParagraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n          ")}

          <h2>Search Trend Data</h2>
          <ul>
            <li><strong>US search interest score:</strong> ${post.heatScore}/100</li>
            <li><strong>Search volume / growth:</strong> ${escapeHtml(post.searchVolume)}</li>
            <li><strong>Trend status:</strong> ${post.heatScore >= 90 ? "Breakout / High Velocity" : "Rising"}</li>
            <li><strong>Primary region:</strong> ${escapeHtml(post.region)}</li>
            <li><strong>Last updated:</strong> ${updatedDate}</li>
          </ul>

          <div class="article-takeaways">
            <h2 style="margin-top:0;font-size:1.05rem;">What People Want to Know</h2>
            <ul style="margin-bottom:0;">
              ${(post.takeaways || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("\n              ")}
            </ul>
          </div>

          <h2>Sources</h2>
          <p>Primary reference: <a href="${escapeHtml(post.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(post.sourceUrl)}</a></p>

          <div style="margin-top:18px;padding:14px 16px;background:var(--surface-2);border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
            <span style="font-size:0.8rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-right:4px;">Share:</span>
            <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(pageUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">X / Twitter</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">Facebook</a>
            <a href="https://www.reddit.com/submit?url=${encodeURIComponent(pageUrl)}&title=${encodeURIComponent(post.title)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">Reddit</a>
            <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">LinkedIn</a>
          </div>

          ${
            post.tags?.length
              ? `<div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border);">
                  <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px;">Related Topics &amp; Tags</div>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;">
                    ${post.tags.map((tag) => `<a href="../index.html?q=${encodeURIComponent(tag)}" class="cat-pill" style="font-size:0.76rem;padding:4px 10px;">#${escapeHtml(tag)}</a>`).join("")}
                  </div>
                </div>`
              : ""
          }
        </div>
      </article>

      ${
        related.length
          ? `<section style="margin-top:28px;" aria-label="Related Stories">
              <h2 class="section-title" style="margin-bottom:14px;">Related in ${escapeHtml(catName)}</h2>
              <div class="posts-grid">
                ${related
                  .map(
                    (r) => `<article class="post-card">
                      <div>
                        <div class="card-top"><span class="cat-badge">${escapeHtml(catName)}</span><span class="heat-pill">Index ${r.heatScore}</span></div>
                        <h3 class="post-card-title"><a href="${encodeURIComponent(r.slug)}.html">${escapeHtml(r.title)}</a></h3>
                        <p class="post-card-excerpt">${escapeHtml(r.excerpt)}</p>
                      </div>
                      <div class="card-footer"><span>${escapeHtml(r.searchVolume)}</span><span>${escapeHtml(r.readTime)}</span></div>
                    </article>`
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }
    </div>

    <aside class="sidebar-column">
      <div class="sidebar-card">
        <div class="sidebar-card-header"><h3>Data &amp; Methodology</h3></div>
        <p style="font-size:0.85rem;color:var(--text-muted);margin:0;">AllThings tracks US search interest (0–100) and 7-day breakout growth across Google Trends signals, Wikipedia Most Read, and public news feeds. <a href="../about.html">Read methodology</a>.</p>
      </div>
    </aside>
  </main>

  <footer class="site-footer">
    <div class="container footer-bottom">
      <span>© 2026 AllThings US. All rights reserved.</span>
      <div>
        <a href="../index.html">Home</a> ·
        <a href="../about.html">About</a> ·
        <a href="../privacy.html">Privacy</a> ·
        <a href="../terms.html">Terms</a> ·
        <a href="../dmca.html">DMCA</a>
      </div>
    </div>
  </footer>
  <!-- Cloudflare Web Analytics --><script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a1c65021a8d0495bbd60da0bd99b0b37"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>`;

    fs.writeFileSync(path.join(trendsDir, `${post.slug}.html`), pageHtml, "utf8");
  }
  console.log(`Generated ${ALL_POSTS.length} static trend pages in /trends/`);
}

// 3. Update sitemap.xml with static /trends/*.html URLs
function buildSitemap() {
  const urls = [
    { loc: "https://allthings.pages.dev/", freq: "hourly", prio: "1.0" },
    ...CATEGORIES.map((c) => ({
      loc: `https://allthings.pages.dev/category.html?c=${encodeURIComponent(c.slug)}`,
      freq: "hourly",
      prio: "0.9"
    })),
    ...ALL_POSTS.map((p) => ({
      loc: `https://allthings.pages.dev/trends/${encodeURIComponent(p.slug)}.html`,
      freq: "daily",
      prio: "0.8"
    })),
    { loc: "https://allthings.pages.dev/about.html", freq: "monthly", prio: "0.5" },
    { loc: "https://allthings.pages.dev/contact.html", freq: "monthly", prio: "0.5" },
    { loc: "https://allthings.pages.dev/privacy.html", freq: "yearly", prio: "0.4" },
    { loc: "https://allthings.pages.dev/terms.html", freq: "yearly", prio: "0.4" },
    { loc: "https://allthings.pages.dev/disclaimer.html", freq: "yearly", prio: "0.4" },
    { loc: "https://allthings.pages.dev/dmca.html", freq: "yearly", prio: "0.4" }
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u.loc}</loc><changefreq>${u.freq}</changefreq><priority>${u.prio}</priority></url>`)
    .join("\n")}\n</urlset>\n`;

  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");
  console.log(`Updated sitemap.xml with ${urls.length} URLs`);
}

buildIndexHtml();
buildTrendPages();
buildSitemap();
