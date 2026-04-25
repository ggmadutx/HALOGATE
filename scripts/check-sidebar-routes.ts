/**
 * Dev-time validator: cross-checks that sidebar `href` entries have
 * matching <Route path="..."> registrations in client/src/App.tsx.
 *
 * Usage:   npx tsx scripts/check-sidebar-routes.ts
 *
 * Exit code is always 0 (warnings only) — this is a guidance tool, not a
 * gate. Wire it into CI later if desired.
 *
 * Limitations:
 *   - Only catches literal-string hrefs/paths. Dynamic params (":id") are
 *     normalized to a "/:" prefix match.
 *   - Sidebar files are auto-discovered under client/src/components/**.
 */
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const ROUTE_FILES = [
  "client/src/routes/publicRoutes.ts",
  "client/src/routes/authenticatedRoutes.ts",
  "client/src/routes/partnerRoutes.ts",
  "client/src/routes/adminRoutes.ts",
  "client/src/routes/registry.tsx",
].map((p) => join(ROOT, p));
const COMPONENTS_DIR = join(ROOT, "client/src/components");

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (entry.endsWith(".tsx") && /[Ss]idebar/.test(entry)) out.push(p);
  }
  return out;
}

function extractHrefs(src: string): string[] {
  const re = /href:\s*["'](\/[^"']*)["']/g;
  const found = new Set<string>();
  let m;
  while ((m = re.exec(src))) found.add(m[1]);
  return [...found];
}

function extractRoutes(src: string): string[] {
  const found = new Set<string>();
  // Match `path: "/foo"` from RouteConfig objects AND `<Route path="/foo">` JSX.
  const reObj = /\bpath:\s*["'](\/[^"']*)["']/g;
  const reJsx = /<Route\s+[^>]*path=["'](\/[^"']*)["']/g;
  let m;
  while ((m = reObj.exec(src))) found.add(m[1]);
  while ((m = reJsx.exec(src))) found.add(m[1]);
  return [...found];
}

function normalize(p: string): string {
  // Drop trailing optional segments (":tab?") and dynamic params, so
  // /sovereign/:tab?, /sovereign/governance, /sovereign all collapse to /sovereign.
  return (
    p
      .split("/")
      .filter((seg) => seg && !seg.startsWith(":"))
      .map((seg) => "/" + seg)
      .join("") || "/"
  );
}

function prefixRegistered(href: string, registered: Set<string>): boolean {
  // Sidebar may deep-link into a sub-tab; accept any registered route that
  // is a prefix (e.g., href="/ops/griot" matches registered "/ops").
  const normHref = normalize(href);
  if (registered.has(normHref)) return true;
  for (const r of registered) {
    if (r !== "/" && normHref.startsWith(r)) return true;
  }
  return false;
}

function main() {
  const registered = new Set<string>();
  for (const file of ROUTE_FILES) {
    try {
      const src = readFileSync(file, "utf8");
      for (const r of extractRoutes(src)) registered.add(normalize(r));
    } catch {
      /* missing file is fine */
    }
  }

  const sidebars = walk(COMPONENTS_DIR);
  let warnings = 0;
  for (const file of sidebars) {
    const hrefs = extractHrefs(readFileSync(file, "utf8"));
    for (const h of hrefs) {
      if (h.startsWith("/api/")) continue;
      if (h === "/" || h === "/login" || h === "/logout") continue;
      if (!prefixRegistered(h, registered)) {
        console.warn(
          `[sidebar->route] ${file.replace(ROOT + "/", "")}: href "${h}" has no matching route registration`,
        );
        warnings++;
      }
    }
  }
  console.log(
    `[check-sidebar-routes] ${sidebars.length} sidebar file(s) scanned, ${registered.size} routes registered, ${warnings} warning(s).`,
  );
}

main();
