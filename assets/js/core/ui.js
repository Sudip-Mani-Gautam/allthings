/**
 * Shared Web Components & UI Helpers
 * Defines <at-header> and <at-footer> once for every page on AllThings.
 */
import { CATEGORIES, getCategoryBySlug } from "../../../data/categories.js";

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatRelativeTime(isoString) {
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return "Today";
  const diffMs = Date.now() - ts;
  if (diffMs < 60000) return "Just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(ts);
}

export function renderPostCard(post) {
  const cat = getCategoryBySlug(post.category);
  const catLabel = cat ? cat.name : post.category;
  const url = `post.html?slug=${encodeURIComponent(post.slug)}`;

  return `
    <article class="post-card ${post.sponsored ? "sponsored-card" : ""}">
      <div>
        <div class="card-top">
          <a href="category.html?c=${encodeURIComponent(post.category)}" class="cat-badge ${post.sponsored ? "sponsored-badge" : ""}">
            ${post.sponsored ? "Sponsored" : escapeHtml(catLabel)}
          </a>
          <span class="heat-pill">${post.sponsored ? "Partner" : `Index ${post.heatScore}`}</span>
        </div>
        <h3 class="post-card-title">
          <a href="${url}">${escapeHtml(post.title)}</a>
        </h3>
        <p class="post-card-excerpt">${escapeHtml(post.excerpt)}</p>
      </div>
      <div class="card-footer">
        <span>${escapeHtml(post.searchVolume)}</span>
        <span>${escapeHtml(post.readTime)} · ${formatRelativeTime(post.publishedAt)}</span>
      </div>
    </article>
  `;
}

class AtHeader extends HTMLElement {
  connectedCallback() {
    const activeCat = this.getAttribute("active-category") || "all";
    const showSearch = this.getAttribute("show-search") !== "false";

    this.innerHTML = `
      <a class="skip-link" href="#main-content">Skip to content</a>
      <div class="utility-bar">
        <div class="container utility-inner">
          <div class="utility-left">
            <span class="us-badge"><span class="live-dot"></span> US EDITION</span>
            <span id="us-clock" class="utility-clock">Loading ET...</span>
          </div>
          <div class="utility-right">
            <a href="index.html">Home</a>
            <a href="about.html">About</a>
            <a href="contact.html">Contact</a>
            <a href="privacy.html">Privacy Policy</a>
            <a href="terms.html">Terms</a>
            <button id="theme-toggle" class="theme-btn" type="button" aria-label="Toggle dark mode">
              <span class="theme-icon">☾</span> <span class="theme-label">Dark</span>
            </button>
          </div>
        </div>
      </div>

      <header class="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand">
            <span class="brand-mark">AT</span>
            <div class="brand-text">
              <span class="brand-name">AllThings</span>
              <span class="brand-sub">US Trending Pulse</span>
            </div>
          </a>

          ${
            showSearch
              ? `<div class="search-wrap">
                  <input type="search" id="global-search-input" class="search-input" placeholder="Search US trends, NFL, Black Friday, GTA 6..." aria-label="Search trending topics" />
                  <span class="search-kbd">/</span>
                </div>`
              : ""
          }

          <div class="header-actions">
            <a href="index.html#matrix-section" class="btn-outline">US Search Matrix</a>
            <a href="index.html#newsletter-box" class="btn-primary">Daily Brief</a>
          </div>
        </div>
      </header>

      <nav class="category-nav" aria-label="Category Hubs">
        <div class="container category-inner">
          <a href="index.html" class="cat-pill ${activeCat === "all" ? "active" : ""}">🔥 All US Trends</a>
          ${CATEGORIES.map(
            (c) => `
            <a href="category.html?c=${encodeURIComponent(c.slug)}" class="cat-pill ${activeCat === c.slug ? "active" : ""}">
              ${c.icon} ${escapeHtml(c.name)}
            </a>`
          ).join("")}
        </div>
      </nav>
    `;

    this.initTheme();
    this.initClock();
    this.initGlobalSearch();
  }

  initGlobalSearch() {
    const input = this.querySelector("#global-search-input");
    if (!input) return;

    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q && !input.value) input.value = q;

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const isHome = !!document.getElementById("posts-grid");
        if (!isHome && input.value.trim()) {
          window.location.href = `index.html?q=${encodeURIComponent(input.value.trim())}`;
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== input && !e.ctrlKey && !e.metaKey) {
        const tag = document.activeElement?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          input.focus();
        }
      }
    });
  }

  initTheme() {
    const saved = localStorage.getItem("allthings_theme") || "light";
    const apply = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("allthings_theme", theme);
      const icon = this.querySelector(".theme-icon");
      const label = this.querySelector(".theme-label");
      if (icon && label) {
        icon.textContent = theme === "dark" ? "☀" : "☾";
        label.textContent = theme === "dark" ? "Light" : "Dark";
      }
    };
    apply(saved);
    this.querySelector("#theme-toggle")?.addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme");
      apply(curr === "dark" ? "light" : "dark");
    });
  }

  initClock() {
    const el = this.querySelector("#us-clock");
    if (!el) return;
    const update = () => {
      try {
        el.textContent = new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short"
        }).format(new Date());
      } catch {
        el.textContent = new Date().toLocaleTimeString();
      }
    };
    update();
    setInterval(update, 30000);
  }
}

class AtFooter extends HTMLElement {
  connectedCallback() {
    const year = new Date().getFullYear();
    this.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <div class="brand">
              <span class="brand-mark">AT</span>
              <span class="brand-name">AllThings</span>
            </div>
            <p>Independent US trending topics, search insights, and category coverage across America.</p>
          </div>
          <div class="footer-links">
            <h4>Category Hubs</h4>
            ${CATEGORIES.slice(0, 4)
              .map((c) => `<a href="category.html?c=${encodeURIComponent(c.slug)}">${c.icon} ${escapeHtml(c.name)}</a>`)
              .join("")}
          </div>
          <div class="footer-links">
            <h4>More Verticals</h4>
            ${CATEGORIES.slice(4)
              .map((c) => `<a href="category.html?c=${encodeURIComponent(c.slug)}">${c.icon} ${escapeHtml(c.name)}</a>`)
              .join("")}
            <a href="index.html#matrix-section">US Search Matrix</a>
          </div>
          <div class="footer-links">
            <h4>Company &amp; Trust</h4>
            <a href="about.html">About Us</a>
            <a href="contact.html">Contact &amp; Advertise</a>
            <a href="privacy.html">Privacy Policy</a>
            <a href="terms.html">Terms &amp; FTC Disclosure</a>
            <a href="disclaimer.html">Disclaimer</a>
            <a href="dmca.html">DMCA Policy</a>
            <button type="button" id="open-cookie-settings" class="cookie-link-btn">Cookie Settings</button>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© ${year} AllThings US. All rights reserved.</span>
          <span>allthings.pages.dev</span>
        </div>
      </footer>
      <at-cookie-banner></at-cookie-banner>
    `;

    this.querySelector("#open-cookie-settings")?.addEventListener("click", () => {
      document.querySelector("at-cookie-banner")?.showBanner();
    });
  }
}

class AtCookieBanner extends HTMLElement {
  connectedCallback() {
    const saved = localStorage.getItem("allthings_cookie_consent");
    window.ALLTHINGS_COOKIE_CONSENT = saved || null;

    this.innerHTML = `
      <div class="cookie-banner" role="dialog" aria-label="Cookie Consent" ${saved ? "hidden" : ""}>
        <p class="cookie-text">
          <strong>Cookies &amp; Privacy:</strong> AllThings uses essential cookies for site preferences and Google AdSense / analytics cookies to keep this US trends platform free.
          <a href="privacy.html">Privacy Policy</a>
        </p>
        <div class="cookie-actions">
          <button type="button" class="btn-outline" data-consent="essential">Essential Only</button>
          <button type="button" class="btn-primary" data-consent="all">Accept All</button>
        </div>
      </div>
    `;

    this.querySelectorAll("[data-consent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.getAttribute("data-consent");
        localStorage.setItem("allthings_cookie_consent", choice);
        window.ALLTHINGS_COOKIE_CONSENT = choice;
        window.dispatchEvent(new CustomEvent("allthings:consent", { detail: choice }));
        this.hideBanner();
      });
    });
  }

  showBanner() {
    const el = this.querySelector(".cookie-banner");
    if (el) el.hidden = false;
  }

  hideBanner() {
    const el = this.querySelector(".cookie-banner");
    if (el) el.hidden = true;
  }
}

customElements.define("at-header", AtHeader);
customElements.define("at-footer", AtFooter);
customElements.define("at-cookie-banner", AtCookieBanner);
