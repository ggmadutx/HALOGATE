import { Router, type Request, type Response } from "express";
import { SEO_POSTS, type SeoPost } from "../content/seoPosts.generated";
import { markdownToHtml } from "../lib/markdownHtml";

const router = Router();

function postsOf(kind: SeoPost["kind"]): SeoPost[] {
  return SEO_POSTS.filter((post) => post.kind === kind);
}

function layout(title: string, description: string, body: string, canonicalPath: string): string {
  return `<!DOCTYPE html>
<html lang="en" class="paper">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)} — Halogate</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="https://halogate.io${canonicalPath}" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/halogate-logo.jpg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
    <style>
      :root {
        color-scheme: light;
        --paper: #f3efe6;
        --ink: #1c1915;
        --ink-soft: #5c564c;
        --rule: #cfc6b6;
        --raised: #faf7f0;
        --font: "IBM Plex Sans", sans-serif;
        --mono: "IBM Plex Mono", monospace;
      }
      body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--font); }
      a { color: var(--ink); }
      header, main, footer { max-width: 820px; margin: 0 auto; padding: 24px; }
      header { display: flex; justify-content: space-between; align-items: center; gap: 16px; border-bottom: 1px solid var(--rule); }
      .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); }
      .brand img { width: 28px; height: 28px; object-fit: cover; }
      nav { display: flex; gap: 16px; }
      nav a { color: var(--ink-soft); text-decoration: none; }
      h1, h2, h3 { font-weight: 500; }
      p, li { line-height: 1.65; color: #3f3a33; }
      code, pre { font-family: var(--mono); }
      pre { overflow: auto; background: var(--raised); border: 1px solid var(--rule); padding: 16px; }
      table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
      th, td { border-top: 1px solid var(--rule); padding: 8px 8px 8px 0; text-align: left; vertical-align: top; }
      .card { display: block; padding: 16px 0; border-bottom: 1px solid var(--rule); text-decoration: none; }
      .muted { color: var(--ink-soft); font-size: 14px; }
    </style>
  </head>
  <body>
    <header>
      <a class="brand" href="/"><img src="/halogate-logo.jpg" alt="" />Halogate</a>
      <nav>
        <a href="/blog">Blog</a>
        <a href="/insights">Insights</a>
        <a href="/console">Console</a>
      </nav>
    </header>
    <main>${body}</main>
    <footer class="muted">Halogate runtime circuit breaker and cryptographic receipts.</footer>
  </body>
</html>`;
}

function pointConsoleCtas(html: string): string {
  return html.replace(
    /Open the console:(?:<\/strong>)?\s*<a href="(?:https?:\/\/halogate\.io\/?|\/)">/g,
    (match) => match.replace(/href="[^"]+"/, 'href="/console"'),
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function indexPage(kind: SeoPost["kind"], heading: string, description: string, path: string): string {
  const cards = postsOf(kind)
    .map(
      (post) => `<a class="card" href="${path}/${post.slug}"><strong>${escapeHtml(post.title)}</strong><div class="muted">${escapeHtml(post.description)}</div></a>`,
    )
    .join("\n");
  return layout(heading, description, `<h1>${heading}</h1><p class="muted">${description}</p>${cards}`, path);
}

function articlePage(kind: SeoPost["kind"], slug: string, basePath: string): string | null {
  const post = SEO_POSTS.find((item) => item.kind === kind && item.slug === slug);
  if (!post) return null;
  return layout(post.title, post.description, pointConsoleCtas(markdownToHtml(post.markdown)), `${basePath}/${post.slug}`);
}

router.get("/blog", (_req: Request, res: Response) => {
  res.type("html").send(indexPage("blog", "Halogate blog", "Published notes on agent spend control, receipts, and operational evidence.", "/blog"));
});

router.get("/blog/:slug", (req: Request, res: Response) => {
  const html = articlePage("blog", req.params.slug, "/blog");
  if (!html) return res.status(404).type("html").send(layout("Not found", "This post is not published.", "<h1>Not found</h1>", "/blog"));
  return res.type("html").send(html);
});

router.get("/insights", (_req: Request, res: Response) => {
  res.type("html").send(indexPage("insight", "Halogate insights", "Whitepapers and articles on cryptographic proof, executive liability, and cross-border controls.", "/insights"));
});

router.get("/insights/:slug", (req: Request, res: Response) => {
  const html = articlePage("insight", req.params.slug, "/insights");
  if (!html) return res.status(404).type("html").send(layout("Not found", "This paper is not published.", "<h1>Not found</h1>", "/insights"));
  return res.type("html").send(html);
});

router.get("/sitemap.xml", (_req: Request, res: Response) => {
  const urls = [
    "https://halogate.io/",
    "https://halogate.io/console",
    "https://halogate.io/blog",
    "https://halogate.io/insights",
    ...SEO_POSTS.map((post) => `https://halogate.io/${post.kind === "blog" ? "blog" : "insights"}/${post.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
});

router.get("/robots.txt", (_req: Request, res: Response) => {
  res.type("text/plain").send("User-agent: *\nAllow: /\nSitemap: https://halogate.io/sitemap.xml\n");
});

export default router;
