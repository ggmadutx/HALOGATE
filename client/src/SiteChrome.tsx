import { useState } from "react";

const PRIMARY = [
  { href: "/#demo", label: "Product" },
  { href: "/docs", label: "Docs" },
  { href: "/trust", label: "Trust" },
  { href: "/insights", label: "Insights" },
  { href: "/blog", label: "Blog" },
  { href: "/#pricing", label: "Pricing" },
] as const;

export function SiteHeader({ consoleMode = false, planLabel, onSettings }: {
  consoleMode?: boolean;
  planLabel?: string;
  onSettings?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={`${consoleMode ? "console-nav" : "landing-nav"}${menuOpen ? " is-open" : ""}`}>
      <a className={consoleMode ? "console-brand" : "landing-brand"} href="/">
        <img src="/halogate-logo.jpg" alt="" />
        <span>Halogate</span>
      </a>
      {consoleMode ? null : (
        <button
          className="landing-nav-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="landing-primary-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      )}
      <nav id={consoleMode ? undefined : "landing-primary-nav"} aria-label="Primary">
        {consoleMode ? <span>Console</span> : null}
        {PRIMARY.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
        ))}
      </nav>
      {consoleMode ? (
        <div className="console-nav-end">
          <span className="console-plan">{planLabel || "Free"}</span>
          <button type="button" onClick={onSettings}>Settings</button>
        </div>
      ) : (
        <div className="landing-nav-actions">
          <a className="landing-text-link" href="/console">Open console</a>
          <a className="landing-ink" href="/console">Start a workspace</a>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-brand">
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
    </footer>
  );
}
