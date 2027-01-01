import {
  FOOTER_COLUMNS,
  FOOTER_COPYRIGHT,
  FOOTER_TAGLINE,
  HEADER_CTA,
  HEADER_SIGN_IN,
  PRIMARY_NAV,
} from "@shared/siteChrome";

export function SiteHeader({ consoleMode = false, planLabel, onSettings }: {
  consoleMode?: boolean;
  planLabel?: string;
  onSettings?: () => void;
}) {
  return (
    <header className={consoleMode ? "console-nav" : "landing-nav"}>
      <a className={consoleMode ? "console-brand" : "landing-brand"} href="/">
        <img src="/halogate-logo.jpg" alt="" />
        <span>Halogate</span>
      </a>
      <nav aria-label="Primary">
        {consoleMode ? <span>Console</span> : null}
        {PRIMARY_NAV.map((item) => (
          <a key={item.href} href={item.href}>{item.label}</a>
        ))}
      </nav>
      {consoleMode ? (
        <div className="console-nav-end">
          <span className="console-plan">{planLabel || "Free"}</span>
          <button type="button" onClick={onSettings}>Settings</button>
        </div>
      ) : (
        <div className="landing-nav-actions">
          <a className="landing-text-link" href={HEADER_SIGN_IN.href}>{HEADER_SIGN_IN.label}</a>
          <a className="landing-ink" href={HEADER_CTA.href}>{HEADER_CTA.label}</a>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.heading}>
            <h2>{column.heading}</h2>
            {column.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                {...("external" in link && link.external ? { rel: "noopener noreferrer" } : {})}
              >
                {link.label}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="site-footer-bar">
        <p>{FOOTER_TAGLINE}</p>
        <p>{FOOTER_COPYRIGHT}</p>
      </div>
    </footer>
  );
}
