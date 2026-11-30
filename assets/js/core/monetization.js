/**
 * Centralized Monetization, AdSense, GA4, Newsletter & Affiliate Manager
 */
import { US_AFFILIATE_PICKS } from "../../../data/us-search-csv.js";
import { escapeHtml } from "./ui.js";

export function initMonetization() {
  const cfg = window.ALLTHINGS_CONFIG || {};

  if (cfg.gaMeasurementId) {
    const gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.gaMeasurementId)}`;
    document.head.appendChild(gaScript);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.gaMeasurementId);
  }

  if (cfg.adsensePublisherId) {
    const adScript = document.createElement("script");
    adScript.async = true;
    adScript.crossOrigin = "anonymous";
    adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsensePublisherId)}`;
    document.head.appendChild(adScript);

    document.querySelectorAll(".ad-slot[data-ad-slot]").forEach((slotEl) => {
      const key = slotEl.getAttribute("data-ad-slot");
      const slotId = cfg.adsenseSlots && cfg.adsenseSlots[key];
      if (!slotId) {
        slotEl.hidden = true;
        return;
      }
      slotEl.hidden = false;
      slotEl.innerHTML = `
        <span class="ad-label">Advertisement</span>
        <ins class="adsbygoogle"
          style="display:block;width:100%"
          data-ad-client="${cfg.adsensePublisherId}"
          data-ad-slot="${slotId}"
          data-ad-format="auto"
          data-full-width-responsive="true"></ins>
      `;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {}
    });
  }

  renderAffiliatePicks();
  bindNewsletterForm(cfg);
}

function renderAffiliatePicks() {
  const el = document.getElementById("deals-list");
  if (!el) return;
  el.innerHTML = US_AFFILIATE_PICKS.map(
    (d) => `
    <a class="deal-item" href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer sponsored">
      <div class="deal-top">
        <span>${escapeHtml(d.title)}</span>
        <span class="deal-price">${escapeHtml(d.price)}</span>
      </div>
      <span class="deal-desc">${escapeHtml(d.desc)}</span>
    </a>`
  ).join("");
}

function bindNewsletterForm(cfg) {
  const form = document.getElementById("newsletter-form");
  const msg = document.getElementById("newsletter-msg");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletter-email")?.value?.trim();
    if (!email) return;

    if (cfg.newsletterEndpoint) {
      try {
        await fetch(cfg.newsletterEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
      } catch {}
    }
    localStorage.setItem("allthings_subscribed", email);
    if (msg) {
      msg.textContent = `✓ Subscribed ${email} to the AllThings Morning Brief!`;
      msg.style.color = "var(--accent-green)";
    }
    form.reset();
  });
}
