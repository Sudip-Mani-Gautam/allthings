/**
 * Category Hub Controller (category.html?c=sports)
 */
import "../core/ui.js";
import { escapeHtml, renderPostCard } from "../core/ui.js";
import { initMonetization } from "../core/monetization.js";
import { getCategoryBySlug } from "../../../data/categories.js";
import { getPostsByCategory, searchPosts } from "../../../data/posts/index.js";
import { US_SEARCH_CSV } from "../../../data/us-search-csv.js";

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("c") || "sports";
  let activeQuery = params.get("q") || "";
  const cat = getCategoryBySlug(slug);

  const headerEl = document.querySelector("at-header");
  if (headerEl) headerEl.setAttribute("active-category", slug);

  const heroEl = document.getElementById("category-hero");
  const gridEl = document.getElementById("category-posts-grid");
  const queriesEl = document.getElementById("category-queries");

  if (cat) {
    document.title = `${cat.name} Trends in the US — AllThings`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", cat.description);
    const canon = document.querySelector('link[rel="canonical"]');
    const catUrl = `https://allthings.pages.dev/category.html?c=${encodeURIComponent(slug)}`;
    if (canon) canon.setAttribute("href", catUrl);

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "url": catUrl,
          "name": `${cat.name} Trends in the US — AllThings`,
          "description": cat.description,
          "inLanguage": "en-US"
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://allthings.pages.dev/" },
            { "@type": "ListItem", "position": 2, "name": cat.name, "item": catUrl }
          ]
        }
      ]
    });
    document.head.appendChild(ld);
    if (heroEl) {
      heroEl.innerHTML = `
        <div>
          <span class="cat-badge">${cat.icon} US Category Hub</span>
          <h1 class="serif-title" style="margin:10px 0 6px;">${escapeHtml(cat.name)}</h1>
          <p style="margin:0;color:var(--text-muted);">${escapeHtml(cat.description)}</p>
        </div>
        <a href="index.html" class="btn-outline">← All US Trends</a>
      `;
    }
  }

  const renderCategoryPosts = () => {
    if (!gridEl) return;
    const filtered = activeQuery ? searchPosts(activeQuery, slug) : getPostsByCategory(slug);
    const posts = filtered.length ? filtered : getPostsByCategory(slug);
    gridEl.innerHTML = posts.length
      ? posts.map(renderPostCard).join("")
      : `<div class="sidebar-card" style="grid-column:1/-1;"><p>No posts in this category yet. Check back soon.</p></div>`;
  };

  renderCategoryPosts();

  const queries = US_SEARCH_CSV.filter((q) => q.category === slug);
  if (queriesEl) {
    queriesEl.innerHTML = queries.length
      ? queries
          .map(
            (q) => `
          <button type="button" class="rising-row cat-query-btn" data-query="${escapeHtml(q.query)}" style="width:100%;background:none;border:none;border-bottom:1px solid var(--border);padding:8px 0;cursor:pointer;text-align:left;color:inherit;font-family:inherit;">
            <span class="rising-name">${escapeHtml(q.query)}</span>
            <span class="rising-vol">${escapeHtml(q.delta)} (${q.interest}/100)</span>
          </button>`
          )
          .join("")
      : `<p style="color:var(--text-muted);font-size:0.86rem;">Tracking live queries for this vertical.</p>`;

    queriesEl.querySelectorAll(".cat-query-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeQuery = btn.getAttribute("data-query") || "";
        renderCategoryPosts();
      });
    });
  }

  initMonetization();
});
