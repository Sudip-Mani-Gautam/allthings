/**
 * Automated Google Trends US RSS Fetcher & Article Generator
 * Fetches https://trends.google.com/trending/rss?geo=US
 * Generates structured posts in data/posts/auto-trends.js (max 15 most recent)
 * Run: node scripts/fetch-rss-trends.mjs && node scripts/build-static.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RSS_URL = "https://trends.google.com/trending/rss?geo=US&hours=4&status=active";
const FALLBACK_RSS_URL = "https://trends.google.com/trending/rss?geo=US";

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function decodeXml(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeXml(m[1]) : "";
}

function extractAllTags(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out = [];
  let m;
  while ((m = re.exec(block)) !== null) {
    out.push(decodeXml(m[1]));
  }
  return out;
}

function inferCategory(text) {
  const t = text.toLowerCase();
  if (/nfl|nba|mlb|nhl|ufc|ncaa|game|score|vs\.?|quarterback|coach|playoff|football|basketball|soccer/.test(t)) return "sports";
  if (/deal|sale|walmart|target|amazon|costco|best buy|cyber monday|black friday|discount|pokemon/.test(t)) return "retail-deals";
  if (/apple|iphone|google|ai|chatgpt|openai|microsoft|ps5|xbox|gta|roblox|tech|software/.test(t)) return "tech-gaming";
  if (/movie|netflix|spotify|trailer|album|actor|actress|singer|concert|tv|show|grammy|oscar/.test(t)) return "entertainment";
  if (/weather|storm|snow|rain|earthquake|flight|airport|hurricane|forecast|tornado/.test(t)) return "weather-alerts";
  if (/stock|fed|rate|bank|crypto|bitcoin|inflation|economy|market|tariff/.test(t)) return "finance-economy";
  return "entertainment";
}

function parseTrafficNumber(trafficStr) {
  const clean = String(trafficStr || "").replace(/[^0-9]/g, "");
  return parseInt(clean, 10) || 50000;
}

async function fetchRssXml(url) {
  console.log(`Fetching ${url}...`);
  const res = await fetch(url, {
    headers: { "User-Agent": "AllThingsUS-Bot/1.0 (+https://allthings.pages.dev)" }
  });
  if (!res.ok) {
    throw new Error(`RSS fetch failed with HTTP ${res.status}`);
  }
  const xml = await res.text();
  return xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
}

async function run() {
  let items = await fetchRssXml(RSS_URL);
  if (!items.length) {
    console.log("No active 4h items; falling back to 24h US RSS...");
    items = await fetchRssXml(FALLBACK_RSS_URL);
  }
  console.log(`Found ${items.length} RSS items.`);

  const generated = [];
  for (const item of items.slice(0, 12)) {
    const keyword = extractTag(item, "title");
    if (!keyword) continue;

    const traffic = extractTag(item, "ht:approx_traffic") || "50K+";
    const pubDateRaw = extractTag(item, "pubDate");
    const publishedAt = pubDateRaw ? new Date(pubDateRaw).toISOString() : new Date().toISOString();

    const newsTitles = extractAllTags(item, "ht:news_item_title");
    const newsUrls = extractAllTags(item, "ht:news_item_url");
    const newsSources = extractAllTags(item, "ht:news_item_source");

    const topHeadline = newsTitles[0] || `Why ${keyword} is trending across the United States today`;
    const sourceUrl = newsUrls[0] || `https://trends.google.com/trends/explore?geo=US&q=${encodeURIComponent(keyword)}`;
    const sourceName = newsSources[0] || "US News";

    const category = inferCategory(`${keyword} ${newsTitles.join(" ")}`);
    const slug = `${slugify(keyword)}-us-trend`;
    const searchNumeric = parseTrafficNumber(traffic);
    const heatScore = Math.min(99, Math.max(82, Math.round(78 + Math.log10(searchNumeric + 10) * 3)));

    const bodyParagraphs = [
      `"${keyword}" surged across United States search engines today, reaching ${traffic} searches as readers followed updates from ${sourceName} and national outlets.`,
      newsTitles.length
        ? `Top reported coverage includes: "${newsTitles.slice(0, 2).join('" and "')}".`
        : `Search activity for "${keyword}" accelerated rapidly across multiple US states over the past 24 hours.`,
      `AllThings monitors live Google Trends US RSS signals to surface what Americans are searching right now along with primary source links.`
    ];

    generated.push({
      slug,
      category,
      focusKeyword: keyword.toLowerCase(),
      secondaryKeywords: [keyword.toLowerCase(), `${keyword.toLowerCase()} news`, `${keyword.toLowerCase()} today`],
      tags: [keyword.toLowerCase(), "us trends", category, sourceName.toLowerCase()].filter(Boolean),
      title: `${keyword}: Why It Is Trending in the US Today (${traffic} Searches)`,
      excerpt: `${topHeadline}. "${keyword}" reached ${traffic} US searches today—here is what is happening and where to follow updates.`,
      bodyParagraphs,
      takeaways: [
        `Search volume: ${traffic} US searches.`,
        `Primary coverage: ${sourceName}.`,
        `Category: ${category}.`
      ],
      heatScore,
      searchVolume: `${traffic} Searches`,
      searchNumeric,
      region: "United States",
      readTime: "2 min read",
      publishedAt,
      author: "AllThings Trends Desk",
      sourceUrl,
      sponsored: false
    });
  }

  if (!generated.length) {
    console.log("No items parsed; keeping existing auto-trends.js.");
    return;
  }

  const outFile = path.join(ROOT, "data", "posts", "auto-trends.js");
  const content = `/**\n * Auto-generated US Trending Posts from Google Trends US RSS\n * Last synced: ${new Date().toISOString()}\n */\nexport const AUTO_TRENDS_POSTS = ${JSON.stringify(generated, null, 2)};\n`;
  fs.writeFileSync(outFile, content, "utf8");
  console.log(`Wrote ${generated.length} auto-generated posts to data/posts/auto-trends.js`);
}

run().catch((err) => {
  console.error("Auto-RSS sync error:", err.message);
  process.exit(1);
});
