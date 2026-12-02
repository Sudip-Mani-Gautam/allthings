/**
 * Home Page Controller (index.html)
 */
import "../core/ui.js";
import { escapeHtml, formatRelativeTime, renderPostCard } from "../core/ui.js";
import { initMonetization } from "../core/monetization.js";
import { initLivePulse } from "../core/live-pulse.js";
import { ALL_POSTS, searchPosts } from "../../../data/posts/index.js";
import { getCategoryBySlug } from "../../../data/categories.js";
import { US_SEARCH_CSV, US_BREAKOUT_QUERIES } from "../../../data/us-search-csv.js";

const state = {
  search: "",
  sort: "newest"
};

function renderTicker() {
  const el = document.getElementById("ticker-track");
  if (!el) return;
  const items = ALL_POSTS.filter((p) => !p.sponsored)
    .slice(0, 6)
    .map((p) => `<a href="post.html?slug=${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}</a>`)
    .join(" &nbsp;•&nbsp; ");
  el.innerHTML = `${items} &nbsp;•&nbsp; ${items}`;
}

function renderHero() {
  const heroEl = document.getElementById("hero-section");
  if (!heroEl) return;
  const organic = [...ALL_POSTS]
    .filter((p) => !p.sponsored)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt) || b.heatScore - a.heatScore);
  const lead = organic[0];
  const side = organic.slice(1, 5);
  const leadCat = getCategoryBySlug(lead.category);

  heroEl.innerHTML = `
    <article class="hero-lead">
      <div>
        <div class="hero-kicker">
          <span>#1 TRENDING IN THE US</span>
          <span>•</span>
          <a href="category.html?c=${encodeURIComponent(lead.category)}" style="color:inherit;">
            ${leadCat ? `${leadCat.icon} ${escapeHtml(leadCat.name)}` : escapeHtml(lead.category)}
          </a>
        </div>
        <h1 class="hero-title">
          <a href="trends/${encodeURIComponent(lead.slug)}.html">${escapeHtml(lead.title)}</a>
        </h1>
        <p class="hero-summary">${escapeHtml(lead.excerpt)}</p>
        <ul style="margin:0 0 18px;padding-left:18px;color:var(--text-muted);font-size:0.92rem;display:flex;flex-direction:column;gap:6px;">
          ${(lead.takeaways || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
        <a href="trends/${encodeURIComponent(lead.slug)}.html" class="btn-primary" style="align-self:flex-start;margin-bottom:14px;">
          Read Full Briefing →
        </a>
      </div>
      <div class="hero-meta">
        <span class="heat-pill">Heat ${lead.heatScore}/100</span>
        <span>${escapeHtml(lead.searchVolume)}</span>
        <span>${escapeHtml(lead.region)}</span>
        <span>${formatRelativeTime(lead.publishedAt)}</span>
      </div>
    </article>

    <div class="hero-side">
      <h2 class="hero-side-title">Fastest Rising Stories</h2>
      ${side
        .map((p) => {
          const c = getCategoryBySlug(p.category);
          return `
          <a class="hero-mini-item" href="trends/${encodeURIComponent(p.slug)}.html">
            <div class="hero-mini-cat">${c ? `${c.icon} ${escapeHtml(c.name)}` : escapeHtml(p.category)}</div>
            <h4>${escapeHtml(p.title)}</h4>
            <div class="hero-mini-meta">${escapeHtml(p.searchVolume)} · ${p.readTime}</div>
          </a>`;
        })
        .join("")}
    </div>
  `;
}

let showAllMatrix = false;

function renderSearchMatrix() {
  const grid = document.getElementById("matrix-grid");
  if (!grid) return;
  const rows = showAllMatrix ? US_SEARCH_CSV : US_SEARCH_CSV.slice(0, 18);
  grid.innerHTML = rows
    .map((row) => {
      const isUp = row.delta.startsWith("+");
      return `
      <a href="category.html?c=${encodeURIComponent(row.category)}" class="matrix-tile" style="color:inherit;text-decoration:none;">
        <div class="matrix-tile-top">
          <span>${escapeHtml(row.query)}</span>
          <span class="${isUp ? "delta-up" : "delta-down"}">${escapeHtml(row.delta)}</span>
        </div>
        <div class="matrix-bar-bg">
          <div class="matrix-bar-fill" style="width:${Math.min(100, row.interest)}%"></div>
        </div>
        <div class="matrix-meta">
          <span>Interest: ${row.interest}/100</span>
          <span>US</span>
        </div>
      </a>`;
    })
    .join("");

  const toggleBtn = document.getElementById("toggle-matrix-btn");
  if (toggleBtn) {
    toggleBtn.textContent = showAllMatrix ? "Show Top 18 ↑" : `Show All ${US_SEARCH_CSV.length} ↓`;
  }
}

function renderRisingBreakouts() {
  const el = document.getElementById("rising-index-list");
  if (!el) return;

  el.innerHTML = US_BREAKOUT_QUERIES
    .map(
      (b) => `
    <li class="rising-item">
      <a href="category.html?c=${encodeURIComponent(b.category)}" class="rising-row" style="color:inherit;text-decoration:none;">
        <span class="rising-name">${escapeHtml(b.query)}</span>
        <span class="rising-vol">${escapeHtml(b.delta)}</span>
      </a>
    </li>`
    )
    .join("");
}

function renderPostsFeed() {
  const grid = document.getElementById("posts-grid");
  const countEl = document.getElementById("feed-count");
  if (!grid) return;

  const q = state.search.trim();
  let list = searchPosts(q, "all");

  if (state.sort === "heat") list.sort((a, b) => b.heatScore - a.heatScore);
  else if (state.sort === "newest") list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  else if (state.sort === "searches") list.sort((a, b) => b.searchNumeric - a.searchNumeric);

  if (countEl) {
    countEl.textContent = `Showing ${list.length} editorial briefings${q ? ` matching "${state.search}"` : ""}`;
  }

  grid.innerHTML = list.length
    ? list.map(renderPostCard).join("")
    : `<div class="sidebar-card" style="grid-column:1/-1;text-align:center;padding:32px;">
        <h3>No matching US posts found</h3>
        <p style="color:var(--text-muted);">Try searching for NFL, Black Friday, GTA 6, or Weather.</p>
        <button id="reset-search-btn" class="btn-primary" type="button">Reset Search</button>
      </div>`;

  document.getElementById("reset-search-btn")?.addEventListener("click", () => {
    state.search = "";
    const input = document.getElementById("global-search-input");
    if (input) input.value = "";
    renderPostsFeed();
  });
}

function renderLiveFAQ() {
  const faqGrid = document.getElementById("faq-grid");
  const faqUpdated = document.getElementById("faq-updated");
  if (!faqGrid) return;

  const topBreakout = US_BREAKOUT_QUERIES[0];
  const topSearch = US_SEARCH_CSV[0];
  const topPost = [...ALL_POSTS].filter((p) => !p.sponsored).sort((a, b) => b.heatScore - a.heatScore)[0];

  const faqs = [
    {
      q: "What is trending #1 in the US right now?",
      a: `${topPost.title}. ${topPost.excerpt}`
    },
    {
      q: "What is the fastest-growing search query in the US?",
      a: `"${topBreakout.query}" leads all US breakout queries with a ${topBreakout.delta} 7-day surge, alongside top NFL matchups like ${US_BREAKOUT_QUERIES[1].query} (${US_BREAKOUT_QUERIES[1].delta}) and ${US_BREAKOUT_QUERIES[2].query} (${US_BREAKOUT_QUERIES[2].delta}).`
    },
    {
      q: "What is the highest-volume search topic in America?",
      a: `"${topSearch.query}" holds the #1 overall US search interest score at ${topSearch.interest}/100 (${topSearch.delta}), followed by "${US_SEARCH_CSV[1].query}" (${US_SEARCH_CSV[1].interest}/100) and "${US_SEARCH_CSV[2].query}" (${US_SEARCH_CSV[2].interest}/100).`
    },
    {
      q: "How are US breakout percentages calculated?",
      a: "Breakout percentages measure the 7-day growth velocity of a search query compared to its previous baseline across the United States, highlighting sudden spikes in sports, retail deals, tech, and weather."
    }
  ];

  faqGrid.innerHTML = faqs
    .map(
      (f) => `
    <div>
      <h3 style="margin:0 0 6px;font-size:1.02rem;">${escapeHtml(f.q)}</h3>
      <p style="margin:0;color:var(--text-muted);font-size:0.94rem;">${escapeHtml(f.a)}</p>
    </div>`
    )
    .join("");

  if (faqUpdated) {
    faqUpdated.textContent = `Updated ${formatRelativeTime(topPost.publishedAt)}`;
  }

  // Inject FAQPage JSON-LD matching visible FAQ content for search & AI answer engines
  const existing = document.getElementById("home-faq-ld");
  if (existing) existing.remove();
  const ld = document.createElement("script");
  ld.id = "home-faq-ld";
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  });
  document.head.appendChild(ld);
}

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const initialQ = params.get("q");
  if (initialQ) state.search = initialQ;

  initMonetization();
  renderTicker();
  renderHero();
  renderSearchMatrix();
  renderRisingBreakouts();
  renderPostsFeed();
  renderLiveFAQ();
  initLivePulse();

  const searchInput = document.getElementById("global-search-input");
  if (searchInput && initialQ) searchInput.value = initialQ;
  searchInput?.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderPostsFeed();
  });

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderPostsFeed();
  });

  document.getElementById("toggle-matrix-btn")?.addEventListener("click", () => {
    showAllMatrix = !showAllMatrix;
    renderSearchMatrix();
  });
});
