import { createHash } from "node:crypto";

export const SOFTWARE_APPLICATION = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Halogate",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  url: "https://halogate.io/",
  description:
    "Stop duplicate refunds and $1,000/day overruns. Halogate's MCP sidecar enforces USD spend caps and writes a signed ALLOW or DENY receipt before money leaves your API.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
} as const;

export const MCP_QUICKSTART_HOWTO = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "MCP sidecar ALLOW and DENY receipts",
  description:
    "Wire the Halogate stdio sidecar into Cursor or Claude Desktop, then produce one ALLOW receipt and one DENY receipt.",
  url: "https://halogate.io/docs/mcp-quickstart",
  totalTime: "PT5M",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Open a workspace",
      text: "Open the Halogate console and copy the workspace API key.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Install the sidecar",
      text: "Run the hosted sidecar tarball with npx. No repo clone is required.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Add the client config",
      text: "Paste the Cursor or Claude Desktop mcpServers snippet with the hosted sidecar command, API key, and https://halogate.io/mcp.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Run the two-call check",
      text: "Send a $25 stripe.refund for an ALLOW receipt and a $400 stripe.refund for a DENY receipt.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Verify the signatures",
      text: "Save the signed receipts and workspace public key, then run the Halogate verify command.",
    },
  ],
} as const;

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function jsonLdScript(data: unknown): string {
  return `<script type="application/ld+json">${serializeJsonLd(data)}</script>`;
}

function cspSha256(content: string): string {
  return `'sha256-${createHash("sha256").update(content, "utf8").digest("base64")}'`;
}

export function jsonLdCspSources(): string[] {
  return [cspSha256(serializeJsonLd(SOFTWARE_APPLICATION)), cspSha256(serializeJsonLd(MCP_QUICKSTART_HOWTO))];
}
