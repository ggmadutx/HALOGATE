export const PRIMARY_NAV = [
  { href: "/docs", label: "Docs" },
  { href: "/trust", label: "Trust" },
  { href: "/blog", label: "Blog" },
  { href: "/status", label: "Status" },
] as const;

export const HEADER_SIGN_IN = { href: "/console", label: "Sign in" } as const;

export const HEADER_CTA = {
  href: "/docs/partner",
  label: "Run the ALLOW/DENY check",
} as const;

export const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: [
      { href: "/docs/partner", label: "ALLOW/DENY check" },
      { href: "/docs/mcp-quickstart", label: "MCP quickstart" },
      { href: "/docs", label: "Docs" },
      { href: "/status", label: "Status" },
      { href: "/verify", label: "Verify a receipt" },
    ],
  },
  {
    heading: "Trust & Content",
    links: [
      { href: "/trust", label: "Trust & security" },
      { href: "/blog", label: "Blog" },
      { href: "/insights", label: "Insights" },
      { href: "https://github.com/ggmadutx/HALOGATE", label: "GitHub", external: true },
    ],
  },
  {
    heading: "Support",
    links: [
      { href: "mailto:support@halogate.io", label: "support@halogate.io" },
      { href: "mailto:security@halogate.io", label: "security@halogate.io" },
      { href: "/status", label: "Status" },
      { href: "/docs", label: "Docs" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/security", label: "Security" },
      { href: "/cookies", label: "Cookies" },
      { href: "/dpa", label: "DPA" },
      { href: "/subprocessors", label: "Subprocessors" },
    ],
  },
] as const;

export const FOOTER_TAGLINE = "MCP spend caps, idempotency, and signed Ed25519 receipts.";

export const FOOTER_COPYRIGHT = "© 2027 Halogate";
