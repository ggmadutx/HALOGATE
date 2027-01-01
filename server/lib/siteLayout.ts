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
        <a href="/docs/mcp-quickstart">MCP sidecar</a>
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
        <a href="/cookies">Cookies</a>
        <a href="/terms">Terms</a>
        <a href="/dpa">DPA</a>
        <a href="/subprocessors">Subprocessors</a>
        <a href="/status">Status</a>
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
    <link rel="preload" href="/fonts/ibm-plex-sans-400.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="/fonts.css" />
    <link rel="stylesheet" href="/site.css" />
  </head>
  <body>
    ${siteHeader()}
    <main class="${mainClass}">${body}</main>
    ${siteFooter()}
  </body>
</html>`;
}

export { escapeHtml };
