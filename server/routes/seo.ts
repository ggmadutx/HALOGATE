import { Router, type Request, type Response } from "express";
import { SEO_POSTS, type SeoPost } from "../content/seoPosts.generated";
import { PUBLIC_PAGES, publicPageByPath } from "../content/publicPages";
import { markdownToHtml } from "../lib/markdownHtml";
import { checkServiceHealth, statusLabel } from "../lib/serviceHealth";
import { MCP_QUICKSTART_HOWTO } from "../lib/jsonLd";
import { escapeHtml, MCP_QUICKSTART_CTA, pageLayout } from "../lib/siteLayout";

const router = Router();

function postsOf(kind: SeoPost["kind"]): SeoPost[] {
  return SEO_POSTS.filter((post) => post.kind === kind);
}

function layout(
  title: string,
  description: string,
  body: string,
  canonicalPath: string,
  docs = false,
  jsonLd?: unknown,
): string {
  return pageLayout(title, description, body, canonicalPath, { docs, jsonLd });
}

const POST_META: Record<string, { title?: string; description?: string }> = {
  "dora-ict-risk-management-crypto": {
    description: "DORA ICT risk rules for crypto firms: incident reporting, resilience testing, third-party risk, and a 90-day plan.",
  },
  "mica-authorization-casps-guide": {
    description: "MiCA authorization for CASPs: capital, ICT controls, client-asset segregation, passporting, and the 2026 timeline.",
  },
  "howey-analysis-multi-stakeholder-compliance": {
    description: "Why Howey token classification needs legal, compliance, audit, and technology teams, and the evidence each one creates.",
  },
  "dao-governance-eu-regulation": {
    description: "How DAOs can choose an EU legal wrapper, token classification, and liability limits under MiCA.",
  },
  "travel-rule-implementation-checklist": {
    description: "A Travel Rule checklist for VASPs that must share originator and beneficiary data on crypto transfers.",
  },
  "why-screenshots-are-not-evidence": {
    description: "Why screenshots, CSV exports, and emailed PDFs fail as audit evidence, and what a verifiable control trail looks like.",
  },
  "sullivan-precedent": {
    description: "What a security leader can still show after an incident, drawn from the Sullivan conviction for failing to report a breach.",
  },
  "sullivan-precedent-final": {
    title: "The Sullivan Precedent: Incident evidence after the verdict",
    description: "A later Sullivan Precedent note on the evidence a security leader can still produce after an incident.",
  },
  "layer-5-regulatory-fragmentation": {
    description: "Why a mature US compliance stack does not automatically transfer to EU market entry, and which legal layers stay local.",
  },
  "sullivan-precedent-article": {
    title: "The Sullivan Precedent: What to show after an incident",
    description: "An article version of the Sullivan Precedent on personal reporting duties and post-incident evidence.",
  },
  "merkle-tree-audit-evidence": {
    description: "Why compliance audits assume screenshots are enough, and how Merkle proofs change that evidence.",
  },
  "digital-insider": {
    description: "Why AI agents with broad unchecked access act as digital insiders, and how teams lose visibility into that privilege.",
  },
  "agentic-data-poisoning": {
    description: "How one poisoned document or bad memory can steer an AI agent into compliance failures that take months to detect.",
  },
  "swiss-cheese-defense": {
    description: "Why AI agents need layered runtime controls, and how a single API key plus a rate limiter leaves aligned holes.",
  },
  "ai-hallucinations-grc": {
    description: "How AI compliance tools can hallucinate a safe posture, and why that fails during an audit or breach investigation.",
  },
  "unauditable-agent": {
    description: "Why traditional logs miss AI decision paths, and what auditors need when an agent approves, classifies, or escalates.",
  },
  "autonomous-liability": {
    description: "Who is accountable when an AI agent violates GDPR Article 17, and why coordinated DPA enforcement is asking that now.",
  },
  "identity-sprawl": {
    description: "How AI agents, service accounts, API keys, and bot tokens expand non-human identity risk across a 2026 stack.",
  },
  "poisoned-feedback-loop": {
    description: "How AI agents copy a team's real security habits, and how a poisoned feedback loop forms from day-to-day work.",
  },
  "kill-switches": {
    description: "Why autonomous agents need a hard kill switch, and what a tested runtime stop must do when spend or behavior runs away.",
  },
  "prompt-injection-data-leak": {
    description: "How prompt injection turns an enterprise AI chatbot into a path for leaking internal data and PII.",
  },
};

function postTitle(post: SeoPost): string {
  return POST_META[post.slug]?.title ?? post.title;
}

function postDescription(post: SeoPost): string {
  return POST_META[post.slug]?.description ?? post.description;
}

function pointConsoleCtas(html: string): string {
  return html.replace(
    /Open the console:(?:<\/strong>)?\s*<a href="(?:https?:\/\/halogate\.io\/?|\/)">/g,
    (match) => match.replace(/href="[^"]+"/, 'href="/console"'),
  );
}

function indexPage(
  kind: SeoPost["kind"],
  heading: string,
  title: string,
  description: string,
  path: string,
): string {
  const cards = postsOf(kind)
    .map(
      (post) =>
        `<a class="card" href="${path}/${post.slug}"><strong>${escapeHtml(postTitle(post))}</strong><div class="muted">${escapeHtml(postDescription(post))}</div></a>`,
    )
    .join("\n");
  return layout(
    title,
    description,
    `<h1>${heading}</h1><p class="muted">${description}</p>${MCP_QUICKSTART_CTA}${cards}`,
    path,
  );
}

function articlePage(kind: SeoPost["kind"], slug: string, basePath: string): string | null {
  const post = SEO_POSTS.find((item) => item.kind === kind && item.slug === slug);
  if (!post) return null;
  const note = `<p class="archive-note">This is earlier Halogate writing. Current product docs are at <a href="/docs">/docs</a>. The facts stay; some titles and hooks are presented in calmer language.</p>`;
  return layout(
    postTitle(post),
    postDescription(post),
    `${note}${MCP_QUICKSTART_CTA}${pointConsoleCtas(markdownToHtml(post.markdown))}`,
    `${basePath}/${post.slug}`,
  );
}

for (const page of PUBLIC_PAGES) {
  router.get(page.path, (_req: Request, res: Response) => {
    const jsonLd = page.path === "/docs/mcp-quickstart" ? MCP_QUICKSTART_HOWTO : undefined;
    res.type("html").send(layout(page.title, page.description, page.body, page.path, Boolean(page.docs), jsonLd));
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
    "Live API, database, and timestamp status",
    "Live status of the Halogate public site, API, workspace database, and RFC 3161 timestamp configuration.",
    body,
    "/status",
  ));
});

router.get("/blog", (_req: Request, res: Response) => {
  res.type("html").send(indexPage(
    "blog",
    "Earlier notes on agent evidence and spend",
    "Earlier notes on agent evidence and spend",
    "Published notes, including earlier writing on operational evidence. Current product docs start at the MCP sidecar quickstart.",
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
    "Whitepapers on receipts and agent privilege",
    "Whitepapers on receipts and agent privilege",
    "Whitepapers and articles on receipts, agent privilege, and operational evidence. Current product docs start at the MCP sidecar quickstart.",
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
