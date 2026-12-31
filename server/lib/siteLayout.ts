function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function siteHeader(): string {
  return `<header class="site-header">
      <a class="brand" href="/"><img src="/halogate-logo.jpg" alt="" />Halogate</a>
      <nav aria-label="Primary">
        <a href="/#demo">Product</a>
        <a href="/docs">Docs</a>
        <a href="/trust">Trust</a>
        <a href="/insights">Insights</a>
        <a href="/blog">Blog</a>
        <a href="/#pricing">Pricing</a>
      </nav>
      <a class="site-console" href="/console">Open console</a>
    </header>`;
}

export function siteFooter(): string {
  return `<footer class="site-footer">
      <div class="site-footer-brand">
        <strong>Halogate</strong>
        <p>A circuit breaker for agent spend, with signed receipts.</p>
      </div>
      <div>
        <h2>Product</h2>
        <a href="/#demo">Playground</a>
        <a href="/console">Console</a>
        <a href="/#pricing">Pricing</a>
      </div>
      <div>
        <h2>Docs</h2>
        <a href="/docs">Overview</a>
        <a href="/docs/quickstart">Quickstart</a>
        <a href="/docs/partner">Design partner</a>
        <a href="/docs/sdk">SDK</a>
        <a href="/docs/mcp">MCP intercept</a>
        <a href="/docs/receipts">Receipts</a>
      </div>
      <div>
        <h2>Writing</h2>
        <a href="/blog">Blog</a>
        <a href="/insights">Insights</a>
      </div>
      <div>
        <h2>Trust</h2>
        <a href="/trust">Trust center</a>
        <a href="/security">Security</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </div>
    </footer>`;
}

export function pageLayout(
  title: string,
  description: string,
  body: string,
  canonicalPath: string,
  options: { docs?: boolean } = {},
): string {
  const mainClass = options.docs ? "site-main site-main-docs" : "site-main";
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
        --copper: #9a4a24;
        --raised: #faf7f0;
        --font: "IBM Plex Sans", sans-serif;
        --mono: "IBM Plex Mono", monospace;
      }
      * { box-sizing: border-box; }
      body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--font); }
      a { color: var(--ink); }
      .site-header, .site-main, .site-footer { width: min(1080px, calc(100% - 48px)); margin: 0 auto; }
      .site-header {
        display: flex; justify-content: space-between; align-items: center; gap: 16px;
        padding: 20px 0; border-bottom: 1px solid var(--rule);
      }
      .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--ink); font-weight: 500; }
      .brand img { width: 28px; height: 28px; object-fit: cover; }
      .site-header nav { display: flex; flex-wrap: wrap; gap: 16px 20px; }
      .site-header nav a, .site-console { color: var(--ink-soft); text-decoration: none; font-size: 14px; }
      .site-console { border-bottom: 1px solid var(--ink); color: var(--ink); }
      .site-main { padding: 36px 0 56px; }
      h1, h2, h3 { font-weight: 500; }
      h1 { font-size: 34px; letter-spacing: -0.03em; margin: 0 0 12px; }
      p, li { line-height: 1.65; color: #3f3a33; }
      code, pre { font-family: var(--mono); }
      pre { overflow: auto; background: var(--raised); border: 1px solid var(--rule); padding: 16px; }
      table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; }
      th, td { border-top: 1px solid var(--rule); padding: 8px 8px 8px 0; text-align: left; vertical-align: top; }
      .card { display: block; padding: 16px 0; border-bottom: 1px solid var(--rule); text-decoration: none; }
      .muted, .archive-note { color: var(--ink-soft); font-size: 14px; }
      .archive-note { padding: 12px 0 4px; border-bottom: 1px solid var(--rule); margin-bottom: 20px; }
      .docs-shell { display: grid; grid-template-columns: 200px 1fr; gap: 40px; }
      .docs-nav { display: flex; flex-direction: column; gap: 10px; font-size: 14px; }
      .docs-nav a { color: var(--ink-soft); text-decoration: none; }
      .docs-nav a[aria-current="page"] { color: var(--ink); border-bottom: 1px solid var(--ink); width: fit-content; }
      .site-footer {
        display: grid; grid-template-columns: 1.4fr repeat(4, 1fr); gap: 24px;
        padding: 28px 0 40px; border-top: 1px solid var(--rule); color: var(--ink-soft); font-size: 13px;
      }
      .site-footer h2 { margin: 0 0 10px; font-size: 12px; font-family: var(--mono); color: var(--copper); font-weight: 500; }
      .site-footer a { display: block; color: var(--ink-soft); text-decoration: none; margin: 0 0 8px; }
      .site-footer-brand p { margin: 8px 0 0; }
      @media (max-width: 860px) {
        .site-header, .site-main, .site-footer { width: min(1080px, calc(100% - 32px)); }
        .site-header { flex-wrap: wrap; }
        .site-header nav { order: 3; width: 100%; }
        .docs-shell, .site-footer { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    ${siteHeader()}
    <main class="${mainClass}">${body}</main>
    ${siteFooter()}
  </body>
</html>`;
}

export { escapeHtml };
