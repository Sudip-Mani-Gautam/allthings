/**
 * Real US Top Searches & Breakout Velocity Dataset
 * Imported from US Search Trends (Nov 23 – Nov 30, 2026)
 */
export const US_SEARCH_CSV = [
  { query: "weather", interest: 100, delta: "+6%", category: "weather-alerts" },
  { query: "gta 6", interest: 90, delta: "-10%", category: "tech-gaming" },
  { query: "nfl", interest: 75, delta: "+80%", category: "sports" },
  { query: "amazon", interest: 58, delta: "+5%", category: "retail-deals" },
  { query: "google", interest: 57, delta: "-30%", category: "tech-gaming" },
  { query: "youtube", interest: 50, delta: "-10%", category: "entertainment" },
  { query: "walmart", interest: 49, delta: "+50%", category: "retail-deals" },
  { query: "apple", interest: 37, delta: "+10%", category: "tech-gaming" },
  { query: "news", interest: 30, delta: "-10%", category: "weather-alerts" },
  { query: "reddit", interest: 29, delta: "0%", category: "tech-gaming" },
  { query: "thanksgiving 2026", interest: 28, delta: "+750%", category: "weather-alerts" },
  { query: "target", interest: 28, delta: "+40%", category: "retail-deals" },
  { query: "facebook", interest: 24, delta: "-3%", category: "entertainment" },
  { query: "costco", interest: 23, delta: "+20%", category: "retail-deals" },
  { query: "black friday deals", interest: 19, delta: "+180%", category: "retail-deals" },
  { query: "nba", interest: 19, delta: "-3%", category: "sports" },
  { query: "gmail", interest: 18, delta: "-20%", category: "tech-gaming" },
  { query: "hunger games", interest: 18, delta: "+10%", category: "entertainment" },
  { query: "weather tomorrow", interest: 18, delta: "+10%", category: "weather-alerts" },
  { query: "cowboys", interest: 18, delta: "+130%", category: "sports" },
  { query: "chatgpt", interest: 17, delta: "-20%", category: "tech-gaming" },
  { query: "ps5", interest: 17, delta: "-20%", category: "tech-gaming" },
  { query: "coach", interest: 17, delta: "+50%", category: "retail-deals" },
  { query: "home depot", interest: 15, delta: "+20%", category: "retail-deals" },
  { query: "bills", interest: 15, delta: "+120%", category: "sports" },
  { query: "best buy", interest: 15, delta: "+50%", category: "retail-deals" },
  { query: "steelers", interest: 15, delta: "+110%", category: "sports" },
  { query: "nike", interest: 15, delta: "+40%", category: "retail-deals" },
  { query: "translate", interest: 15, delta: "-20%", category: "tech-gaming" },
  { query: "wordle", interest: 15, delta: "-20%", category: "entertainment" },
  { query: "netflix", interest: 14, delta: "+8%", category: "entertainment" },
  { query: "macys", interest: 14, delta: "+200%", category: "retail-deals" },
  { query: "eagles", interest: 14, delta: "+110%", category: "sports" },
  { query: "lowes", interest: 14, delta: "+50%", category: "retail-deals" },
  { query: "college football", interest: 14, delta: "+30%", category: "sports" },
  { query: "instagram", interest: 14, delta: "-4%", category: "entertainment" },
  { query: "nfl games", interest: 12, delta: "+130%", category: "sports" },
  { query: "chiefs", interest: 12, delta: "+100%", category: "sports" },
  { query: "49ers", interest: 11, delta: "+30%", category: "sports" },
  { query: "tiktok", interest: 11, delta: "-1%", category: "entertainment" },
  { query: "yahoo", interest: 10, delta: "-10%", category: "tech-gaming" },
  { query: "roblox", interest: 10, delta: "+6%", category: "tech-gaming" },
  { query: "calculator", interest: 10, delta: "-40%", category: "tech-gaming" },
  { query: "packers", interest: 10, delta: "+300%", category: "sports" },
  { query: "aaron rodgers", interest: 10, delta: "+1,850%", category: "sports" },
  { query: "cvs", interest: 9, delta: "0%", category: "retail-deals" },
  { query: "starbucks", interest: 9, delta: "-7%", category: "retail-deals" },
  { query: "bengals", interest: 9, delta: "+190%", category: "sports" },
  { query: "food near me", interest: 9, delta: "+6%", category: "weather-alerts" },
  { query: "krillion", interest: 9, delta: "-7%", category: "entertainment" }
];

/**
 * Top 10 US Breakout Queries (Fastest-Rising % Surge)
 */
export const US_BREAKOUT_QUERIES = [
  { rank: 1, query: "bronson reed", delta: "+3,050%", category: "sports" },
  { rank: 2, query: "broncos vs steelers", delta: "+2,950%", category: "sports" },
  { rank: 3, query: "eagles vs cowboys", delta: "+2,800%", category: "sports" },
  { rank: 4, query: "chiefs vs bills", delta: "+2,700%", category: "sports" },
  { rank: 5, query: "seahawks vs 49ers", delta: "+2,550%", category: "sports" },
  { rank: 6, query: "bills vs chiefs", delta: "+2,550%", category: "sports" },
  { rank: 7, query: "packers vs rams", delta: "+2,500%", category: "sports" },
  { rank: 8, query: "bears vs lions", delta: "+2,100%", category: "sports" },
  { rank: 9, query: "aaron rodgers", delta: "+1,850%", category: "sports" },
  { rank: 10, query: "raiders vs browns", delta: "+1,650%", category: "sports" }
];

export const US_AFFILIATE_PICKS = [
  {
    title: "PlayStation 5 Slim & Holiday Bundles",
    price: "Trending US Pick",
    desc: "Top searched gaming console across Best Buy, Walmart, and Amazon.",
    url: "https://www.amazon.com/s?k=playstation+5"
  },
  {
    title: "Apple AirPods & MacBook Cyber Deals",
    price: "Up to 25% Off",
    desc: "High-demand Apple hardware deals tracked across US retailers.",
    url: "https://www.amazon.com/s?k=apple+deals"
  },
  {
    title: "Cloudflare Pages & Edge Hosting",
    price: "Free Tier+",
    desc: "Deploy fast static US websites globally with zero server maintenance.",
    url: "https://pages.cloudflare.com/"
  }
];
