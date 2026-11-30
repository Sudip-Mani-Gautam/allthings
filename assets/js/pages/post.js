/**
 * Semantic Blog / Article Reader Controller (post.html?slug=...)
 * Dynamically injects NewsArticle JSON-LD for Google SEO.
 */
import "../core/ui.js";
import { escapeHtml, formatRelativeTime, renderPostCard } from "../core/ui.js";
import { initMonetization } from "../core/monetization.js";
import { getPostBySlug, getRelatedPosts, ALL_POSTS } from "../../../data/posts/index.js";
import { getCategoryBySlug } from "../../../data/categories.js";

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const post = (slug && getPostBySlug(slug)) || ALL_POSTS[0];
  const cat = getCategoryBySlug(post.category);

  document.title = `${post.title} — AllThings US`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", post.excerpt);
  const canon = document.querySelector('link[rel="canonical"]');
  if (canon) canon.setAttribute("href", `https://allthings.pages.dev/post.html?slug=${encodeURIComponent(post.slug)}`);

  const allKeywords = [
    ...(post.focusKeyword ? [post.focusKeyword] : []),
    ...(post.secondaryKeywords || []),
    ...(post.tags || [])
  ];
  if (allKeywords.length) {
    const kwMeta = document.createElement("meta");
    kwMeta.name = "keywords";
    kwMeta.content = [...new Set(allKeywords)].join(", ");
    document.head.appendChild(kwMeta);
  }

  const headerEl = document.querySelector("at-header");
  if (headerEl) headerEl.setAttribute("active-category", post.category);

  // Inject BlogPosting + BreadcrumbList + WebPage JSON-LD matching visible content
  const canonicalUrl = `https://allthings.pages.dev/post.html?slug=${encodeURIComponent(post.slug)}`;
  const catUrl = `https://allthings.pages.dev/category.html?c=${encodeURIComponent(post.category)}`;
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": canonicalUrl,
        "url": canonicalUrl,
        "name": `${post.title} — AllThings US`,
        "inLanguage": "en-US"
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://allthings.pages.dev/" },
          { "@type": "ListItem", "position": 2, "name": cat ? cat.name : post.category, "item": catUrl },
          { "@type": "ListItem", "position": 3, "name": post.title, "item": canonicalUrl }
        ]
      },
      {
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "datePublished": post.publishedAt,
        "mainEntityOfPage": canonicalUrl,
        "inLanguage": "en-US",
        ...(allKeywords.length ? { "keywords": [...new Set(allKeywords)].join(", ") } : {}),
        "author": { "@type": "Organization", "name": post.author },
        "publisher": { "@type": "Organization", "name": "AllThings US", "url": "https://allthings.pages.dev/" }
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": `Why is ${post.focusKeyword || post.title} trending in the US?`,
            "acceptedAnswer": { "@type": "Answer", "text": post.excerpt }
          },
          {
            "@type": "Question",
            "name": "Where is search interest highest?",
            "acceptedAnswer": { "@type": "Answer", "text": `${post.region} (${post.searchVolume}).` }
          }
        ]
      }
    ]
  });
  document.head.appendChild(ld);

  const articleEl = document.getElementById("article-container");
  if (articleEl) {
    articleEl.innerHTML = `
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="index.html">Home</a> <span>›</span>
        <a href="category.html?c=${encodeURIComponent(post.category)}">${cat ? escapeHtml(cat.name) : escapeHtml(post.category)}</a>
        <span>›</span>
        <span>Briefing</span>
      </nav>

      <div class="card-top">
        <span class="cat-badge ${post.sponsored ? "sponsored-badge" : ""}">
          ${post.sponsored ? "Sponsored" : cat ? `${cat.icon} ${escapeHtml(cat.name)}` : escapeHtml(post.category)}
        </span>
        <span class="heat-pill">Heat ${post.heatScore}/100</span>
      </div>

      <h1 class="article-title">${escapeHtml(post.title)}</h1>

      <div class="article-meta">
        <span>By <strong>${escapeHtml(post.author)}</strong></span>
        <span>${escapeHtml(post.region)}</span>
        <span>${formatRelativeTime(post.publishedAt)}</span>
        <span>${escapeHtml(post.readTime)}</span>
        <span>${escapeHtml(post.searchVolume)}</span>
      </div>

      <div class="article-body">
        <p class="lead" style="font-size:1.12rem;font-weight:500;">${escapeHtml(post.excerpt)}</p>

        <div class="article-takeaways">
          <h2 style="margin-top:0;font-size:1rem;">Key Takeaways</h2>
          <ul style="margin-bottom:0;">
            ${(post.takeaways || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
          </ul>
        </div>

        ${(post.bodyParagraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}

        <section class="article-takeaways" aria-label="Quick Questions and Answers">
          <h2 style="margin-top:0;font-size:1.05rem;">Quick Questions &amp; Direct Answers</h2>
          <p style="margin:8px 0;"><strong>Why is this trending in the US?</strong><br />${escapeHtml(post.excerpt)}</p>
          <p style="margin:8px 0 0;"><strong>Where is search interest highest?</strong><br />${escapeHtml(post.region)} (${escapeHtml(post.searchVolume)}).</p>
        </section>

        <!-- Uncomment when adding manual In-Article AdSense slot ID in config.js
        <div class="ad-slot ad-infeed-banner" data-ad-slot="articleInline">
          <span class="ad-label">Advertisement</span>
          <div class="ad-placeholder">
            <span>In-Article Responsive Ad Unit</span>
            <small>High-RPM placement inside article body</small>
          </div>
        </div>
        -->

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:24px;align-items:center;">
          <a href="${escapeHtml(post.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">
            Explore Primary Source ↗
          </a>
          <a href="category.html?c=${encodeURIComponent(post.category)}" class="btn-outline">More in ${cat ? escapeHtml(cat.name) : "Category"}</a>
        </div>

        <div style="margin-top:18px;padding:14px 16px;background:var(--surface-2);border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <span style="font-size:0.8rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-right:4px;">Share:</span>
          <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">X / Twitter</a>
          <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">Facebook</a>
          <a href="https://www.reddit.com/submit?url=${encodeURIComponent(canonicalUrl)}&title=${encodeURIComponent(post.title)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">Reddit</a>
          <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">LinkedIn</a>
          <a href="https://api.whatsapp.com/send?text=${encodeURIComponent(post.title + ' ' + canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">WhatsApp</a>
          <button id="share-post-btn" type="button" class="btn-outline" style="padding:6px 11px;font-size:0.8rem;">Copy Link</button>
          <button id="native-share-btn" type="button" class="btn-primary" style="padding:6px 11px;font-size:0.8rem;display:none;">Share...</button>
        </div>

        ${
          post.tags?.length
            ? `<div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border);">
                <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px;">Related Topics &amp; Tags</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  ${post.tags
                    .map(
                      (tag) =>
                        `<a href="index.html?q=${encodeURIComponent(tag)}" class="cat-pill" style="font-size:0.76rem;padding:4px 10px;">#${escapeHtml(tag)}</a>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }
      </div>
    `;

    document.getElementById("share-post-btn")?.addEventListener("click", (e) => {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      e.target.textContent = "Link Copied!";
    });

    const nativeBtn = document.getElementById("native-share-btn");
    if (nativeBtn && navigator.share) {
      nativeBtn.style.display = "inline-flex";
      nativeBtn.addEventListener("click", () => {
        navigator.share({ title: post.title, text: post.excerpt, url: window.location.href }).catch(() => {});
      });
    }
  }

  const relatedEl = document.getElementById("related-posts-grid");
  if (relatedEl) {
    const related = getRelatedPosts(post, 2);
    relatedEl.innerHTML = related.length ? related.map(renderPostCard).join("") : "";
  }

  initMonetization();
});
