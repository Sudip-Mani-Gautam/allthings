# AllThings US (`allthings.pages.dev`)

US Trending Topics, Search Velocity Matrix, and Category Briefings — built with pure static HTML, CSS, and ES Modules for zero-build deployment on Cloudflare Pages.

## Project Structure
- `index.html`, `category.html`, `post.html` — Main hub, category pages, and article reader
- `about.html`, `contact.html`, `privacy.html`, `terms.html`, `404.html`, `thanks.html` — Trust & utility pages
- `data/` — Category taxonomy, US search CSV datasets, and category-wise post modules
- `assets/` — Modular CSS design tokens, shared Web Components (`<at-header>`, `<at-footer>`, `<at-cookie-banner>`), and page controllers
- `config.js`, `ads.txt`, `robots.txt`, `sitemap.xml`, `llms.txt`, `_headers`, `_redirects` — Monetization, SEO, AEO, and Cloudflare Pages configuration
