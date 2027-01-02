import { Router, type Request, type Response } from "express";
import { SEO_POSTS, type SeoPost } from "../content/seoPosts.generated";
import { PUBLIC_PAGES, publicPageByPath } from "../content/publicPages";
import { pool } from "../db";
import { markdownToHtml } from "../lib/markdownHtml";
import { maskPii } from "../lib/piiMasking";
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

const CURRENT_BLOG_SLUGS = new Set([
  "the-assistant-clicked-yes",
  "the-400-refund-your-agent-should-never-send",
  "your-mcp-server-can-move-money",
  "the-agent-named-25-the-payload-said-400",
  "after-the-refund-what-can-you-still-prove",
]);

const POST_META: Record<string, { title?: string; description?: string }> = {
  "the-assistant-clicked-yes": {
    description: "How Cursor, Claude Desktop, and other AI tools call Halogate before a refund can spend, and why the mandate has to sit on the payload.",
  },
  "the-400-refund-your-agent-should-never-send": {
    description: "Why a refund bot needs a spend check in front of the tool, shown with a $25 ALLOW and a $400 DENY.",
  },
  "your-mcp-server-can-move-money": {
    description: "MCP makes tool calls easy. A money tool still needs an intercept, an idempotency key, and a signed receipt.",
  },
  "the-agent-named-25-the-payload-said-400": {
    description: "A spend cap has to read the USD amount from the tool payload, including Stripe minor units, not from the agent's sentence.",
  },
  "after-the-refund-what-can-you-still-prove": {
    description: "After an agent refund, the useful proof is a hash-chained signed receipt that still verifies.",
  },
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
  const note =
    kind === "blog" && CURRENT_BLOG_SLUGS.has(slug)
      ? ""
      : `<p class="archive-note">This is earlier Halogate writing. Current product docs are at <a href="/docs">/docs</a>. The facts stay; some titles and hooks are presented in calmer language.</p>`;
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

function parseReceiptSnapshot(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

router.get("/verify", async (req: Request, res: Response) => {
  const raw = typeof req.query.hash === "string" ? req.query.hash.trim().toLowerCase() : "";
  let resultHtml = "";
  if (raw) {
    if (!/^[a-f0-9]{64}$/.test(raw)) {
      resultHtml = `<p class="verify-result">Enter a 64-character receipt hash from the console ledger.</p>`;
    } else {
      const found = await pool.query(
        `SELECT tool_name, decision, decision_reason, sequence_snapshot, receipt_hash, executed_at, merkle_batch_id, sidecar_signature_b64
         FROM execution_receipts WHERE receipt_hash = $1 LIMIT 1`,
        [raw],
      );
      const row = found.rows[0] as Record<string, unknown> | undefined;
      if (!row) {
        resultHtml = `<p class="verify-result">No stored receipt matches that hash.</p>`;
      } else {
        const snapshot = parseReceiptSnapshot(row.sequence_snapshot);
        const requestedUsd =
          snapshot && typeof snapshot === "object" && snapshot !== null && "requestedUsd" in snapshot
            ? Number((snapshot as { requestedUsd?: unknown }).requestedUsd)
            : null;
        const usd = Number.isFinite(requestedUsd) ? `$${Number(requestedUsd).toFixed(2)}` : "Not recorded";
        const executed = row.executed_at ? new Date(String(row.executed_at)).toISOString() : "Not recorded";
        resultHtml = `<section class="verify-result" aria-live="polite">
        <h2>Stored decision</h2>
        <table>
          <tbody>
            <tr><th>Tool</th><td>${escapeHtml(String(row.tool_name ?? ""))}</td></tr>
            <tr><th>Decision</th><td>${escapeHtml(String(row.decision ?? ""))}</td></tr>
            <tr><th>Reason</th><td>${escapeHtml(maskPii(String(row.decision_reason ?? "")))}</td></tr>
            <tr><th>USD</th><td>${escapeHtml(usd)}</td></tr>
            <tr><th>Receipt hash</th><td><code>${escapeHtml(String(row.receipt_hash ?? ""))}</code></td></tr>
            <tr><th>Executed</th><td>${escapeHtml(executed)}</td></tr>
            <tr><th>Signature</th><td>${row.sidecar_signature_b64 ? "Present" : "Missing"}</td></tr>
            <tr><th>Anchor</th><td>${row.merkle_batch_id ? "RFC 3161 TSA" : "RFC 3161 pending"}</td></tr>
          </tbody>
        </table>
        <p>This lookup confirms the stored decision. A full Ed25519 check still needs the workspace public key and <code>npx --yes --package @halogate/guard halogate-verify</code>.</p>
      </section>`;
      }
    }
  }
  const body = `<p class="muted">Receipt lookup</p>
      <h1>Look up a receipt hash</h1>
      <p>Paste a receipt hash from a Halogate ledger. This page shows the stored tool, decision, and timestamp. It does not replace offline signature verification.</p>
      <form class="verify-form" method="get" action="/verify">
        <label for="receipt-hash">Receipt hash</label>
        <input id="receipt-hash" name="hash" value="${escapeHtml(raw)}" autocomplete="off" spellcheck="false" maxlength="64" />
        <button type="submit">Look up</button>
      </form>
      ${resultHtml}
      <p>Offline verification steps are on <a href="/docs/verify">/docs/verify</a>.</p>`;
  res.type("html").send(layout(
    "Look up a Halogate receipt hash",
    "Look up a stored Halogate receipt hash and confirm the recorded ALLOW or DENY decision.",
    body,
    "/verify",
  ));
});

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
      <p>To report an outage, write to <a href="mailto:support@halogate.io">support@halogate.io</a>. To report a security issue, write to <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`;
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
    "Agent spend, MCP intercept, and signed receipts",
    "Agent spend, MCP intercept, and signed receipts",
    "Current notes on guarded tool calls, payload-true USD, MCP intercept, and cryptographic receipts. Earlier regulatory writing stays on this page. Product docs start at the MCP sidecar quickstart.",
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
    "https://halogate.io/verify",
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
