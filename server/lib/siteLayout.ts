import {
  FOOTER_COLUMNS,
  FOOTER_COPYRIGHT,
  FOOTER_TAGLINE,
  HEADER_CTA,
  HEADER_SIGN_IN,
  PRIMARY_NAV,
} from "../../shared/siteChrome";
import { jsonLdScript } from "./jsonLd";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function siteHeader(): string {
  const nav = PRIMARY_NAV.map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`).join("\n        ");
  return `<header class="site-header">
      <a class="brand" href="/"><img src="/halogate-logo.jpg" alt="" />Halogate</a>
      <nav aria-label="Primary">
        ${nav}
      </nav>
      <div class="site-header-actions">
        <a class="site-console" href="${HEADER_SIGN_IN.href}">${escapeHtml(HEADER_SIGN_IN.label)}</a>
        <a class="site-cta" href="${HEADER_CTA.href}">${escapeHtml(HEADER_CTA.label)}</a>
      </div>
    </header>`;
}

export function siteFooter(): string {
  const columns = FOOTER_COLUMNS.map((column) => {
    const links = column.links
      .map((link) => {
        const extra = "external" in link && link.external ? ` rel="noopener noreferrer"` : "";
        return `<a href="${link.href}"${extra}>${escapeHtml(link.label)}</a>`;
      })
      .join("\n        ");
    return `<div>
        <h2>${escapeHtml(column.heading)}</h2>
        ${links}
      </div>`;
  }).join("\n      ");
  return `<footer class="site-footer">
      <div class="site-footer-grid">
      ${columns}
      </div>
      <div class="site-footer-bar">
        <p>${escapeHtml(FOOTER_TAGLINE)}</p>
        <p>${escapeHtml(FOOTER_COPYRIGHT)}</p>
      </div>
    </footer>`;
}

const SITE_ORIGIN = "https://halogate.io";
const OG_IMAGE = `${SITE_ORIGIN}/halogate-logo.jpg`;

export const MCP_QUICKSTART_CTA =
  `<p class="page-cta"><a href="/docs/mcp-quickstart">Run the MCP sidecar quickstart and verify one ALLOW receipt and one DENY receipt</a></p>`;

function documentTitle(title: string): string {
  return title.includes("Halogate") ? title : `${title} | Halogate`;
}

export function pageLayout(
  title: string,
  description: string,
  body: string,
  canonicalPath: string,
  options: { docs?: boolean; jsonLd?: unknown } = {},
): string {
  const mainClass = options.docs ? "site-main site-main-docs" : "site-main";
  const pageTitle = documentTitle(title);
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const jsonLd = options.jsonLd ? `\n    ${jsonLdScript(options.jsonLd)}` : "";
  return `<!DOCTYPE html>
<html lang="en" class="paper">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Halogate" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />${jsonLd}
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
