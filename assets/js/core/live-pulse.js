/**
 * Real-Time Public US Web Pulse (Wikipedia Most Read + Hacker News)
 */
import { escapeHtml } from "./ui.js";

export function initLivePulse() {
  const listEl = document.getElementById("live-pulse-list");
  const statusEl = document.getElementById("live-status");
  if (!listEl) return;

  let activeTab = "wiki";
  let wikiData = [];
  let hnData = [];

  const render = () => {
    const items = activeTab === "wiki" ? wikiData : hnData;
    if (!items.length) {
      listEl.innerHTML = `<div class="pulse-row"><div class="pulse-info"><strong>Syncing live US feeds...</strong><span>Public Wikipedia &amp; Hacker News feeds load automatically when online.</span></div></div>`;
      return;
    }
    listEl.innerHTML = items
      .map(
        (item, idx) => `
      <a class="pulse-row" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
        <span class="pulse-rank">#${idx + 1}</span>
        <div class="pulse-info">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.desc)}</span>
        </div>
        <span class="pulse-metric">${escapeHtml(item.metric)}</span>
      </a>`
      )
      .join("");
  };

  const fetchFeeds = async () => {
    if (statusEl) {
      statusEl.textContent = "Syncing...";
      statusEl.classList.remove("connected");
    }

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const yyyy = yesterday.getUTCFullYear();
    const mm = String(yesterday.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(yesterday.getUTCDate()).padStart(2, "0");

    const wikiPromise = fetch(
      `https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.mostread?.articles) return [];
        return data.mostread.articles
          .filter((a) => a.title && !a.title.startsWith("Main_Page") && !a.title.startsWith("Special:"))
          .slice(0, 8)
          .map((a) => ({
            title: a.normalizedtitle || a.title.replace(/_/g, " "),
            desc: a.description || "Trending English Wikipedia topic",
            metric: `${Number(a.views || 0).toLocaleString("en-US")} views`,
            url: a.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(a.title)}`
          }));
      })
      .catch(() => []);

    const hnPromise = fetch("https://hacker-news.firebaseio.com/v0/topstories.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((ids) =>
        Promise.all(
          ids.slice(0, 8).map((id) =>
            fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then((r) => r.json())
          )
        )
      )
      .then((items) =>
        items
          .filter((it) => it?.title)
          .map((it) => ({
            title: it.title,
            desc: `by ${it.by || "community"} · ${it.descendants || 0} comments`,
            metric: `${it.score || 0} pts`,
            url: it.url || `https://news.ycombinator.com/item?id=${it.id}`
          }))
      )
      .catch(() => []);

    [wikiData, hnData] = await Promise.all([wikiPromise, hnPromise]);
    if (statusEl) {
      if (wikiData.length || hnData.length) {
        statusEl.textContent = "● Live US Feeds Active";
        statusEl.classList.add("connected");
      } else {
        statusEl.textContent = "Offline / Cached";
      }
    }
    render();
  };

  document.querySelectorAll(".pulse-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".pulse-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeTab = tab.getAttribute("data-pulse");
      render();
    });
  });

  document.getElementById("refresh-live-btn")?.addEventListener("click", fetchFeeds);
  fetchFeeds();
}
