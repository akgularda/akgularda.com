"""Scaffold a new English essay on arda-akgul.com (pure static HTML, zero dependencies).

Usage:
  python scripts/new-post.py --title "My New Essay" --slug "my-new-essay" --topic "Economics" --description "One-line summary."
  python scripts/new-post.py --title "..." --slug "..." --topic "Tech & Computing" --description "..." --body-file draft.html
"""
from __future__ import annotations

import argparse
from datetime import date, datetime, timezone
import html
import json
from pathlib import Path
import re

REPO = Path(__file__).resolve().parents[1]
ORIGIN = "https://arda-akgul.com"


def esc(text: str) -> str:
    return html.escape(str(text or ""), quote=True)


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s or "untitled"


def estimate_read_minutes(content: str) -> int:
    plain = re.sub(r"<[^>]+>", " ", content)
    words = len(plain.split())
    return max(1, round(words / 220))


def extract_chrome() -> tuple[str, str, str, str]:
    """Read header, footer, command palette, and consent banner directly from blogs/index.html."""
    src = (REPO / "blogs/index.html").read_text(encoding="utf-8")
    header_m = re.search(r'(<header class="site-header">.*?<div id="mobile-nav".*?</div>\s*</div>)', src, re.S)
    footer_m = re.search(r'(<footer class="site-footer".*?</footer>)', src, re.S)
    cmd_m = re.search(r'(<dialog id="cmd-palette".*?</dialog>)', src, re.S)
    consent_m = re.search(r'(<div id="consent-banner".*?</div>\s*</div>\s*</div>)', src, re.S)
    if not (header_m and footer_m and cmd_m and consent_m):
        raise SystemExit("Could not locate shared chrome in blogs/index.html")
    return header_m.group(1), footer_m.group(1), cmd_m.group(1), consent_m.group(1)


def render_post(title: str, slug: str, topic: str, description: str, iso_date: str, body_html: str) -> str:
    header, footer, cmd_palette, consent = extract_chrome()
    dt = datetime.strptime(iso_date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    pretty_date = dt.strftime("%d %B %Y")
    iso_ts = dt.strftime("%Y-%m-%dT00:00:00+00:00")
    read_min = estimate_read_minutes(body_html)
    url = f"{ORIGIN}/blogs/{slug}/"

    jsonld = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": title,
            "description": description,
            "author": {"@id": f"{ORIGIN}/about/#person", "@type": "Person", "name": "Arda Akgül", "url": f"{ORIGIN}/about/"},
            "publisher": {"@id": f"{ORIGIN}/#publisher", "@type": "Organization", "name": "Arda Akgül", "url": f"{ORIGIN}/"},
            "datePublished": iso_ts,
            "dateModified": iso_ts,
            "inLanguage": "en-us",
            "genre": topic,
            "mainEntityOfPage": {"@type": "WebPage", "@id": url},
            "url": url,
        },
        ensure_ascii=False,
        separators=(",", ":"),
    )

    return f"""<!DOCTYPE html>
<html lang="en-us">
<head>
  <script>
(function(){{try{{var s=localStorage.getItem('aa_theme');document.documentElement.setAttribute('data-theme',s||'light');}}catch(e){{}}}})();
</script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-RY2DML1TZX"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('consent', 'default', {{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'denied','wait_for_update':500}});
    gtag('js', new Date());
    gtag('config', 'G-RY2DML1TZX');
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} | Arda Akgül</title>
  <meta name="description" content="{esc(description)}">
  <meta name="author" content="Arda Akgül">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:500, max-video-preview:-1">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#FAF9F5">
  <link rel="canonical" href="{url}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{ORIGIN}/images/og-default.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(description)}">
  <script type="application/ld+json">{jsonld}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/assets/css/main.css">
  <script defer src="/assets/js/main.js"></script>
</head>
<body class="page-inner">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="reading-progress" aria-hidden="true"></div>
  {header}
  <main id="main" tabindex="-1">
    <section class="page-hero page-hero--wide">
      <div class="container">
        <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li><a href="/blogs/">Writing</a></li><li aria-current="page">{esc(title)}</li></ol></nav>
        <h1>{esc(title)}</h1>
        <p class="page-hero__lead">{esc(description)}</p>
        <div class="meta-row"><span>By Arda Akgül</span><time datetime="{iso_date}">{pretty_date}</time><span>{read_min} min read</span><span>{esc(topic)}</span></div>
        <div class="reader-tools"><button type="button" class="reader-btn" data-speak-essay aria-pressed="false" hidden>Listen</button><span class="label" data-reader-status aria-live="polite"></span></div>
      </div>
    </section>
    <section class="page-body">
      <div class="container">
        <article class="content-pane">
          <div class="prose">
            {body_html}
          </div>
        </article>
        <div class="reading-footer">
          <p>Follow new essays and notes.</p>
          <a class="btn" href="/blogs/">All essays</a>
          <a class="text-link" href="/contact/">Contact</a>
        </div>
      </div>
    </section>
  </main>
  {footer}
  {cmd_palette}
  {consent}
</body>
</html>
"""


def prepend_to_blogs_index(title: str, slug: str, topic: str, description: str, iso_date: str, body_html: str) -> None:
    index_path = REPO / "blogs/index.html"
    txt = index_path.read_text(encoding="utf-8")
    dt = datetime.strptime(iso_date, "%Y-%m-%d")
    short_date = dt.strftime("%d %b %Y")
    read_min = estimate_read_minutes(body_html)
    search_str = f"{title} {description} {topic}".lower()

    entry = f"""<!-- NEW_POST_MARKER -->
<article class="ledger-item" data-entry data-topic="{esc(topic)}" data-year="{dt.year}" data-search="{esc(search_str)}">
  <time class="ledger-item__date" datetime="{iso_date}">{short_date}</time>
  <div class="ledger-item__body">
    <h3 class="ledger-item__title"><a href="/blogs/{slug}/">{esc(title)}</a></h3>
    <p class="ledger-item__desc">{esc(description)}</p>
    <div class="ledger-item__tags"><span class="tag">{esc(topic)}</span></div>
  </div>
  <div class="ledger-item__meta">{read_min} min read</div>
</article>"""

    if "<!-- NEW_POST_MARKER -->" not in txt:
        raise SystemExit("Marker <!-- NEW_POST_MARKER --> not found in blogs/index.html")
    txt = txt.replace("<!-- NEW_POST_MARKER -->", entry, 1)
    # Update total count in hero meta bar
    total = len(re.findall(r'class="ledger-item" data-entry', txt))
    txt = re.sub(r"<span>\d+ essays</span>", f"<span>{total} essays</span>", txt, count=1)
    index_path.write_text(txt, encoding="utf-8")


def append_to_sitemap(slug: str, iso_date: str) -> None:
    sm_path = REPO / "sitemap.xml"
    txt = sm_path.read_text(encoding="utf-8")
    loc = f"{ORIGIN}/blogs/{slug}/"
    if loc in txt:
        return
    node = f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{iso_date}T00:00:00+00:00</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.5</priority>\n  </url>\n</urlset>"
    txt = txt.replace("</urlset>", node, 1)
    sm_path.write_text(txt, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Create a new pure-HTML essay and register it in blogs/index.html + sitemap.xml.")
    parser.add_argument("--title", required=True, help="Essay title")
    parser.add_argument("--slug", default="", help="URL path under /blogs/ (e.g. my-essay or economics/my-essay)")
    parser.add_argument("--topic", default="Economics", help="Topic pill (e.g. Economics, Tech & Computing, Business & Industry, Culture & Ideas)")
    parser.add_argument("--description", required=True, help="Short 1-2 sentence description")
    parser.add_argument("--date", default=date.today().isoformat(), help="Publish date (YYYY-MM-DD)")
    parser.add_argument("--body-file", default="", help="Optional path to HTML body snippet")
    args = parser.parse_args()

    slug = args.slug.strip("/") or slugify(args.title)
    out_path = REPO / "blogs" / slug / "index.html"
    if out_path.exists():
        raise SystemExit(f"Target already exists: {out_path}")

    if args.body_file:
        body_html = Path(args.body_file).read_text(encoding="utf-8").strip()
    else:
        body_html = "<p>Write your opening paragraph here.</p>\n<h2>Section heading</h2>\n<p>Continue your essay here.</p>"

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(render_post(args.title, slug, args.topic, args.description, args.date, body_html), encoding="utf-8")
    prepend_to_blogs_index(args.title, slug, args.topic, args.description, args.date, body_html)
    append_to_sitemap(slug, args.date)
    print(f"Created {out_path.relative_to(REPO)} and updated blogs/index.html + sitemap.xml.")


if __name__ == "__main__":
    main()
