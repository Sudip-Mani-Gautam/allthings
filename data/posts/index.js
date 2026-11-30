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

export function searchPosts(query = "", catSlug = "all") {
  const base = getPostsByCategory(catSlug);
  const q = String(query || "").trim().toLowerCase();
  if (!q) return base;

  return base.filter((p) => {
    const inTitle = p.title.toLowerCase().includes(q);
    const inExcerpt = p.excerpt.toLowerCase().includes(q);
    const inCat = p.category.toLowerCase().includes(q);
    const inFocus = p.focusKeyword && p.focusKeyword.toLowerCase().includes(q);
    const inSecondary = p.secondaryKeywords && p.secondaryKeywords.some((k) => k.toLowerCase().includes(q));
    const inTags = p.tags && p.tags.some((t) => t.toLowerCase().includes(q));
    return inTitle || inExcerpt || inCat || inFocus || inSecondary || inTags;
  });
}
