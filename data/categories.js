/**
 * Master Category Taxonomy for AllThings US
 * Add or reorder categories here; navigation, filters, and category.html update automatically.
 */
export const CATEGORIES = [
  {
    slug: "sports",
    name: "Sports",
    icon: "🏈",
    description: "NFL playoff races, Aaron Rodgers, Cowboys, Packers, NBA, and College Football across the US."
  },
  {
    slug: "retail-deals",
    name: "Retail & Deals",
    icon: "🛍️",
    description: "Black Friday & Cyber Week deals, Amazon, Walmart, Target, Costco, Macy's, Best Buy, and Nike."
  },
  {
    slug: "tech-gaming",
    name: "Tech & Gaming",
    icon: "🎮",
    description: "GTA 6, PlayStation 5, Apple, Google, ChatGPT, AI agents, and Roblox trends."
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    icon: "🎬",
    description: "Hunger Games, Netflix streaming charts, YouTube, TikTok, and Wordle."
  },
  {
    slug: "weather-alerts",
    name: "Weather & Travel",
    icon: "🌦️",
    description: "US national weather radar, tomorrow's forecast, Thanksgiving travel, and regional advisories."
  },
  {
    slug: "finance-economy",
    name: "Finance & Economy",
    icon: "📈",
    description: "Federal Reserve rates, Wall Street movers, mortgage trends, and high-yield savings."
  }
];

export function getCategoryBySlug(slug) {
  return CATEGORIES.find((c) => c.slug === slug) || null;
}
