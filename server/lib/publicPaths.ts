const EXACT_SSR_PATHS = new Set([
  "/trust",
  "/privacy",
  "/security",
  "/cookies",
  "/terms",
  "/dpa",
  "/subprocessors",
  "/status",
  "/verify",
  "/sitemap.xml",
  "/robots.txt",
  "/.well-known/security.txt",
]);

export function slashlessPath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function trailingSlashSsrRedirect(pathname: string): string | null {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const trimmed = pathname.slice(0, -1);
    if (EXACT_SSR_PATHS.has(trimmed) && !trimmed.includes(".")) return trimmed;
  }
  return null;
}

export function isConsolePath(pathname: string): boolean {
  return pathname === "/console" || pathname.startsWith("/console/");
}

export function isServerRenderedPath(pathname: string): boolean {
  const path = slashlessPath(pathname);
  return (
    path === "/api" ||
    path.startsWith("/api/") ||
    path === "/mcp" ||
    path.startsWith("/mcp/") ||
    path === "/blog" ||
    path.startsWith("/blog/") ||
    path === "/insights" ||
    path.startsWith("/insights/") ||
    path === "/docs" ||
    path.startsWith("/docs/") ||
    EXACT_SSR_PATHS.has(path)
  );
}

export const WORKER_FIRST_PATHS = [
  "/",
  "/api",
  "/api/*",
  "/mcp",
  "/mcp/*",
  "/blog",
  "/blog/*",
  "/insights",
  "/insights/*",
  "/docs",
  "/docs/*",
  "/trust",
  "/trust/",
  "/privacy",
  "/privacy/",
  "/security",
  "/security/",
  "/cookies",
  "/cookies/",
  "/terms",
  "/terms/",
  "/dpa",
  "/dpa/",
  "/subprocessors",
  "/subprocessors/",
  "/status",
  "/status/",
  "/verify",
  "/verify/",
  "/console",
  "/console/*",
  "/sitemap.xml",
  "/robots.txt",
  "/.well-known/security.txt",
];
