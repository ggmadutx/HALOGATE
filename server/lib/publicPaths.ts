export function isServerRenderedPath(pathname: string): boolean {
  return (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/mcp" ||
    pathname.startsWith("/mcp/") ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/") ||
    pathname === "/insights" ||
    pathname.startsWith("/insights/") ||
    pathname === "/docs" ||
    pathname.startsWith("/docs/") ||
    pathname === "/trust" ||
    pathname === "/privacy" ||
    pathname === "/security" ||
    pathname === "/cookies" ||
    pathname === "/terms" ||
    pathname === "/dpa" ||
    pathname === "/subprocessors" ||
    pathname === "/status" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/.well-known/security.txt"
  );
}

export const WORKER_FIRST_PATHS = [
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
  "/privacy",
  "/security",
  "/cookies",
  "/terms",
  "/dpa",
  "/subprocessors",
  "/status",
  "/sitemap.xml",
  "/robots.txt",
  "/.well-known/security.txt",
];
