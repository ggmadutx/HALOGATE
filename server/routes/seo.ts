import { Router, type Request, type Response } from "express";
import { SEO_POSTS, type SeoPost } from "../content/seoPosts.generated";
import { PUBLIC_PAGES, publicPageByPath } from "../content/publicPages";
import { markdownToHtml } from "../lib/markdownHtml";
import { checkServiceHealth, statusLabel } from "../lib/serviceHealth";
import { escapeHtml, pageLayout } from "../lib/siteLayout";

const router = Router();

function postsOf(kind: SeoPost["kind"]): SeoPost[] {
  return SEO_POSTS.filter((post) => post.kind === kind);
}

function layout(title: string, description: string, body: string, canonicalPath: string, docs = false): string {
  return pageLayout(title, description, body, canonicalPath, { docs });
}

function pointConsoleCtas(html: string): string {
  return html.replace(
    /Open the console:(?:<\/strong>)?\s*<a href="(?:https?:\/\/halogate\.io\/?|\/)">/g,
    (match) => match.replace(/href="[^"]+"/, 'href="/console"'),
  );
}

function indexPage(kind: SeoPost["kind"], heading: string, description: string, path: string): string {
  const cards = postsOf(kind)
    .map(
      (post) => `<a class="card" href="${path}/${post.slug}"><strong>${escapeHtml(post.title)}</strong><div class="muted">${escapeHtml(post.description)}</div></a>`,
    )
    .join("\n");
  return layout(
    heading,
    description,
    `<h1>${heading}</h1><p class="muted">${description}</p>${cards}`,
    path,
  );
}

function articlePage(kind: SeoPost["kind"], slug: string, basePath: string): string | null {
  const post = SEO_POSTS.find((item) => item.kind === kind && item.slug === slug);
  if (!post) return null;
  const note = `<p class="archive-note">This is earlier Halogate writing. Current product docs are at <a href="/docs">/docs</a>. The facts stay; some titles and hooks are presented in calmer language.</p>`;
  return layout(post.title, post.description, `${note}${pointConsoleCtas(markdownToHtml(post.markdown))}`, `${basePath}/${post.slug}`);
}

for (const page of PUBLIC_PAGES) {
  router.get(page.path, (_req: Request, res: Response) => {
    res.type("html").send(layout(page.title, page.description, page.body, page.path, Boolean(page.docs)));
  });
}

router.get("/status", async (_req: Request, res: Response) => {
  const health = await checkServiceHealth();
  const checked = escapeHtml(health.checkedAt);
  const body = `<p class="muted">Checked ${checked}</p>
      <h1>Current service status</h1>
      <p>This page reports whether Halogate is responding now. It is a live check of the running service. It is not a historical uptime report.</p>
      <table>
        <thead><tr><th>Component</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Overall</td><td>${escapeHtml(statusLabel(health.status))}</td></tr>
          <tr><td>Public site and API</td><td>${escapeHtml(statusLabel(health.components.api))}</td></tr>
          <tr><td>Workspace database</td><td>${escapeHtml(statusLabel(health.components.database))}</td></tr>
          <tr><td>RFC 3161 timestamp configuration</td><td>${escapeHtml(statusLabel(health.components.timestamps))}</td></tr>
        </tbody>
      </table>
      <p>The machine-readable check is at <a href="/api/health">/api/health</a>. Reload this page for a new check.</p>
      <p>To report an outage or a security issue, write to <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`;
  res.type("html").send(layout(
    "Service status",
    "Live status of the Halogate public site, API, database, and timestamp configuration.",
    body,
    "/status",
  ));
});

router.get("/blog", (_req: Request, res: Response) => {
  res.type("html").send(indexPage(
    "blog",
    "Halogate blog",
    "Published notes, including earlier writing on operational evidence. Current product docs are at /docs.",
    "/blog",
  ));
});

router.get("/blog/:slug", (req: Request, res: Response) => {
  const html = articlePage("blog", req.params.slug, "/blog");
  if (!html) return res.status(404).type("html").send(layout("Not found", "This post is not published.", "<h1>Not found</h1>", "/blog"));
  return res.type("html").send(html);
});

router.get("/insights", (_req: Request, res: Response) => {
  res.type("html").send(indexPage(
    "insight",
    "Halogate insights",
    "Whitepapers and articles on receipts, agent privilege, and operational evidence. Current product docs are at /docs.",
    "/insights",
  ));
});

router.get("/insights/:slug", (req: Request, res: Response) => {
  const html = articlePage("insight", req.params.slug, "/insights");
  if (!html) return res.status(404).type("html").send(layout("Not found", "This paper is not published.", "<h1>Not found</h1>", "/insights"));
  return res.type("html").send(html);
});

router.get("/sitemap.xml", (_req: Request, res: Response) => {
  const urls = [
    "https://halogate.io/",
    "https://halogate.io/docs",
    "https://halogate.io/trust",
    "https://halogate.io/privacy",
    "https://halogate.io/security",
    "https://halogate.io/cookies",
    "https://halogate.io/terms",
    "https://halogate.io/dpa",
    "https://halogate.io/subprocessors",
    "https://halogate.io/status",
    "https://halogate.io/blog",
    "https://halogate.io/insights",
    ...PUBLIC_PAGES.filter((page) => page.path.startsWith("/docs/")).map((page) => `https://halogate.io${page.path}`),
    ...SEO_POSTS.map((post) => `https://halogate.io/${post.kind === "blog" ? "blog" : "insights"}/${post.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
});

router.get("/robots.txt", (_req: Request, res: Response) => {
  res
    .type("text/plain")
    .send(
      "User-agent: *\nAllow: /\nDisallow: /console\nDisallow: /api/\nDisallow: /mcp\nSitemap: https://halogate.io/sitemap.xml\n",
    );
});

router.get("/.well-known/security.txt", (_req: Request, res: Response) => {
  res.type("text/plain").send(
    "Contact: mailto:security@halogate.io\nExpires: 2027-12-30T00:00:00.000Z\nPreferred-Languages: en\nCanonical: https://halogate.io/.well-known/security.txt\nPolicy: https://halogate.io/security\n",
  );
});

export default router;
export { publicPageByPath };
