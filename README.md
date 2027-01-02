# arda-akgul.com

Personal research site and engineering log of **Arda Akgül**, built as pure static **HTML / CSS / JavaScript** with zero build step and deployed directly to **GitHub Pages**.

- Live: https://arda-akgul.com
- Source: `master` branch (previous Hugo version preserved on `hugo-backup`)

## Local preview

```powershell
python -m http.server 4173 --bind 127.0.0.1
# http://127.0.0.1:4173/
```

## Publishing

Pushing to `master` runs `.github/workflows/pages.yaml`, executes the verification suite, and deploys the static files directly to GitHub Pages:

```powershell
git add .
git commit -m "..."
git push origin master
```

Custom domain (`CNAME`) and HTTPS are managed in repository **Settings → Pages**.

## Adding a new essay

You can edit any `.html` file directly by hand, or use the zero-dependency helper to scaffold a new English essay and register it in `blogs/index.html` and `sitemap.xml`:

```powershell
python scripts/new-post.py `
  --title "Your Essay Title" `
  --slug "your-essay-slug" `
  --topic "Economics" `
  --description "Concise one-sentence summary."
```

## Structure & Design

- **Stylesheet**: `assets/css/main.css` — sharp `0–2px` architectural geometry, Light **Paper** default (`#FAF9F5`) with Dark **Ink** (`#141413`) toggle, subtle dot-grain texture, Thinking-Machines-style sticky Table of Contents rail on essays, and print styles for `/cv/`.
- **Interactions**: `assets/js/main.js` — Paper/Ink theme switcher, sticky Table of Contents scrollspy on essays, mobile drawer, reading progress bar, 1-click topic pills & live search on `/blogs/` and `/projects/`, biography copy button, and cookie consent banner.
- **Emerging Web Standards (progressive enhancement):**
  - **Cross-Document View Transitions** (`@view-transition { navigation: auto; }`) with pinned `site-header` and reduced-motion respect
  - **CSS Scroll-Driven Animations** (`animation-timeline: scroll(root block)`) running the reading progress hairline on the GPU compositor
  - **Speculation Rules** (`prefetch` + conservative `prerender` document rules) for near-instant same-origin navigation
  - **Native HTML `<dialog closedby="any">` + `@starting-style` Command Palette** (`⌘K` / `Ctrl+K`) indexing live `/index.json` + quick actions
  - **WebMCP (`navigator.modelContext`)** structured tool registration (`search_writing`, `get_page_markdown`)
  - **Essay Reader Tools**: one-click **Copy Markdown** (`index.md` via Clipboard API) and native **Web Speech Synthesis (`Listen`)** audio reader, plus `interpolate-size: allow-keywords` smooth `<details>` transitions
- **Top navigation**: `Writing`, `Projects`, `Publications`, `Music`, `About`, `CV`, `Contact`, plus `⌘K` search and `Paper / Ink` theme toggle.
- **Blog (`/blogs/`)**: English-only flat chronological feed (20 essays) with 1-click topic pills and live search. Legacy essay URLs and category/tag routes remain intact silently for SEO.
- **Sub-apps (preserved verbatim)**: `econ/`, `app/`, `summit/`, `dashboard/`, `tedu/`, `tedu-app/`, `tedu-dashboard/`, `oauth/`.
- **Machine-readable & SEO outputs**: `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `index.xml`, `index.json`, `*/index.md`, `.well-known/*`.
- **CV PDF**: Edit `data/cv.json` and run `python scripts/build_cv.py` to regenerate `downloads/arda-akgul-cv.pdf`.

## Verification

```powershell
python scripts/verify-search-seo.py
python scripts/verify-machine-content.py
python scripts/verify-geo.py
node scripts/verify-edge.mjs
powershell -ExecutionPolicy Bypass -File scripts/verify-identity-seo.ps1
powershell -ExecutionPolicy Bypass -File scripts/verify-blog-import.ps1
```

## DNS & Edge Worker

DNS is managed via Cloudflare (`akgularda.github.io` for apex and `www`). The `arda-edge` Worker (`infra/arda-edge.mjs`) proxies `/econ/api/` to `econ-origin.arda-akgul.com` and serves Markdown when requested via `Accept: text/markdown`.
