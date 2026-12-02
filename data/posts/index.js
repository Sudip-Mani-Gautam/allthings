/**
 * Unified Post Registry
 * Aggregates all category-wise post modules into a single queryable API.
 * To scale to 1,000+ posts, simply add new category files and import them here.
 */
import { SPORTS_POSTS } from "./sports.js";
import { RETAIL_DEALS_POSTS } from "./retail-deals.js";
import { TECH_GAMING_POSTS } from "./tech-gaming.js";
import {
  ENTERTAINMENT_POSTS,
  WEATHER_VIRAL_POSTS,
  FINANCE_POSTS
} from "./entertainment-and-more.js";
import { AUTO_TRENDS_POSTS } from "./auto-trends.js";

export const ALL_POSTS = [
  ...AUTO_TRENDS_POSTS,
  ...SPORTS_POSTS,
  ...RETAIL_DEALS_POSTS,
  ...TECH_GAMING_POSTS,
  ...ENTERTAINMENT_POSTS,
  ...WEATHER_VIRAL_POSTS,
  ...FINANCE_POSTS
];

export function getPostBySlug(slug) {
  return ALL_POSTS.find((p) => p.slug === slug) || null;
}

export function getPostsByCategory(catSlug) {
  if (!catSlug || catSlug === "all") return ALL_POSTS;
  return ALL_POSTS.filter((p) => p.category === catSlug);
}

export function getRelatedPosts(post, limit = 3) {
  return ALL_POSTS.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, limit);
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function searchPosts(query = "", catSlug = "all") {
  const base = getPostsByCategory(catSlug);
  const q = String(query || "").trim().toLowerCase();
  if (!q) return base;

  const tokens = q.split(/\s+/).filter((w) => w.length >= 2);

  return base
    .map((p) => {
      const haystack = [
        p.title,
        p.excerpt,
        p.category,
        p.focusKeyword || "",
        ...(p.secondaryKeywords || []),
        ...(p.tags || [])
      ]
        .join(" ")
        .toLowerCase();

      // Exact phrase match gets highest score
      if (haystack.includes(q)) return { post: p, score: 100 };

      // Token + fuzzy typo-tolerant matching for extra words or misspellings
      const hayWords = haystack.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
      let hits = 0;
      for (const tok of tokens) {
        if (haystack.includes(tok)) {
          hits += 2;
        } else if (tok.length >= 4 && hayWords.some((hw) => editDistance(tok, hw) <= (tok.length >= 7 ? 2 : 1))) {
          hits += 1;
        }
      }
      return { post: p, score: hits };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.post);
}
