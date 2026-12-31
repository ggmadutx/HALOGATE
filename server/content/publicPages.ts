export interface PublicPage {
  path: string;
  title: string;
  description: string;
  docs?: boolean;
  current?: string;
  body: string;
}

const DOCS_NAV: Array<{ href: string; label: string }> = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/quickstart", label: "Quickstart" },
  { href: "/docs/partner", label: "Design partner" },
  { href: "/docs/sdk", label: "SDK" },
  { href: "/docs/mcp", label: "MCP intercept" },
  { href: "/docs/mandates", label: "Mandates" },
  { href: "/docs/receipts", label: "Receipts" },
  { href: "/docs/verify", label: "Verify" },
];

function docsShell(current: string, article: string): string {
  const nav = DOCS_NAV.map((item) => {
    const currentAttr = item.href === current ? ' aria-current="page"' : "";
    return `<a href="${item.href}"${currentAttr}>${item.label}</a>`;
  }).join("\n");
  return `<div class="docs-shell"><nav class="docs-nav" aria-label="Docs">${nav}</nav><article>${article}</article></div>`;
}

export const PUBLIC_PAGES: PublicPage[] = [
  {
    path: "/docs",
    title: "Halogate docs",
    description: "Install the guard, intercept MCP tool calls, and keep signed receipts.",
    docs: true,
    current: "/docs",
    body: docsShell(
      "/docs",
      `<p class="muted">Developer documentation</p>
      <h1>Halogate docs</h1>
      <p>Halogate sits in front of money tools. It reads the payload USD, applies your mandate, and writes a signed receipt for allow, deny, step-up, or loop stop.</p>
      <h2>Start here</h2>
      <p><a href="/docs/quickstart">Quickstart</a> opens a workspace, installs <code>@halogate/guard</code>, and runs one guarded refund. A design partner with a refund bot should start at <a href="/docs/partner">/docs/partner</a>.</p>
      <h2>What you can read next</h2>
      <ul>
        <li><a href="/docs/partner">Design partner</a> — put one live refund bot behind Halogate on Free.</li>
        <li><a href="/docs/sdk">SDK</a> — wrap a tool call in TypeScript.</li>
        <li><a href="/docs/mcp">MCP intercept</a> — point a client at <code>https://halogate.io/mcp</code>.</li>
        <li><a href="/docs/mandates">Mandates</a> — cap the action, window, rate, and loop streak.</li>
        <li><a href="/docs/receipts">Receipts</a> — hash chain, Ed25519, RFC 3161, PII masking.</li>
        <li><a href="/docs/verify">Verify</a> — check a receipt bundle offline.</li>
      </ul>
      <p>Plans: Free 10,000 guarded calls a month, Pro $99 for 250,000, Scale $399 with audit export. Bitcoin OP_RETURN stays Opt-In Interest / Beta (Queued). RFC 3161 is the active anchor.</p>`,
    ),
  },
  {
    path: "/docs/quickstart",
    title: "Quickstart",
    description: "Open a workspace, issue a mandate, and guard one money tool call.",
    docs: true,
    body: docsShell(
      "/docs/quickstart",
      `<p class="muted">Docs</p>
      <h1>Quickstart</h1>
      <ol>
        <li>Open the <a href="/console">console</a>. Halogate creates a private workspace and masks the API key until you reveal it.</li>
        <li>Issue a money mandate. Defaults are $250 per action and a $1,000 window.</li>
        <li>Install the SDK: <code>npm install @halogate/guard</code>.</li>
      </ol>
      <pre><code>import { HalogateGuard } from "@halogate/guard";

const guard = await HalogateGuard.quickStart({
  apiKey: process.env.HALOGATE_API_KEY!,
  ingestEndpointUrl: "https://halogate.io/api/v1/receipts",
  limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_1", amountUsd: 25 },
});</code></pre>
      <p>A $25 refund under the cap is <code>ALLOW</code>. A $400 refund is <code>DENY</code>. A money tool with no readable USD is denied as <code>AMOUNT_UNDETERMINED</code>.</p>
      <p>If the agent speaks MCP, follow the <a href="/docs/partner">design partner path</a>.</p>`,
    ),
  },
  {
    path: "/docs/partner",
    title: "Design partner onboarding",
    description: "Put one live refund bot behind Halogate, keep the receipts, and verify them.",
    docs: true,
    body: docsShell(
      "/docs/partner",
      `<p class="muted">Docs</p>
      <h1>Bring one live refund bot</h1>
      <p>This path is for a design partner. Start on Free. Halogate sits in front of the money call, reads the payload USD, applies the mandate, and writes a signed receipt. Paid checkout is not required for this intercept.</p>
      <ol>
        <li>Open the <a href="/console">console</a>. Halogate creates a private Free workspace and masks the API key until you reveal it.</li>
        <li>Issue a money mandate. Defaults are $250 per action and a $1,000 window.</li>
        <li>Put Halogate in front of the refund bot with the SDK or with MCP intercept.</li>
        <li>Run a $25 <code>stripe.refund</code> and a $400 <code>stripe.refund</code>. The ledger should show <code>ALLOW</code> and <code>DENY</code>.</li>
        <li>Keep the receipts. Download the workspace public key and verify later. Scale audit export is not required for this first intercept.</li>
      </ol>
      <h2>SDK path</h2>
      <p>Install <code>@halogate/guard</code> and wrap the refund call. Copy the live snippet from the console.</p>
      <pre><code>npm install @halogate/guard</code></pre>
      <pre><code>import { HalogateGuard } from "@halogate/guard";

const guard = await HalogateGuard.quickStart({
  apiKey: process.env.HALOGATE_API_KEY!,
  ingestEndpointUrl: "https://halogate.io/api/v1/receipts",
  limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_1", amountUsd: 25 },
});</code></pre>
      <h2>MCP path</h2>
      <p>Point the MCP client at <code>POST https://halogate.io/mcp</code> with header <code>x-api-key</code>. Save the refund bot MCP URL in the console Policy field <strong>MCP upstream URL</strong>. Without that upstream, Halogate still decides and receipts the call, and it does not execute the refund.</p>
      <pre><code>curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_1","amountUsd":25}}}'</code></pre>
      <p>A money tool with no readable USD is denied as <code>AMOUNT_UNDETERMINED</code>. Turn on observe mode in the console for the first live intercept if you want the would-be decision receipted without blocking the tool. The kill switch still enforces.</p>
      <h2>What to send back</h2>
      <ul>
        <li>Whether the bot uses the SDK or MCP</li>
        <li>The MCP upstream URL, if the bot is an MCP server</li>
        <li>One allowed refund receipt hash and one denied refund receipt hash from the console ledger</li>
      </ul>
      <p>RFC 3161 is the active timestamp. Bitcoin OP_RETURN stays Opt-In Interest / Beta (Queued).</p>`,
    ),
  },
  {
    path: "/docs/sdk",
    title: "Guard SDK",
    description: "Wrap agent tool calls with @halogate/guard and ingest signed receipts.",
    docs: true,
    body: docsShell(
      "/docs/sdk",
      `<p class="muted">Docs</p>
      <h1>Guard SDK</h1>
      <p><code>@halogate/guard</code> is the TypeScript circuit breaker. <code>quickStart()</code> loads the workspace sidecar keypair and the issuer-signed mandate from <code>GET /api/v1/sidecar/bootstrap</code> when an ingest URL is present. Each guarded call reads <code>GET /api/v1/sidecar/quota</code> and denies with <code>MONTHLY_QUOTA_EXCEEDED</code> when the plan cap is already used, or <code>KILL_SWITCH_ACTIVE</code> when the workspace kill switch is on. Observe mode still writes the would-be decision and receipt, and it does not block the tool. The kill switch still enforces. A <code>STEP_UP_REQUIRED</code> call waits as a human hold. After a person approves it in the console, retry the same call and the receipt is <code>ALLOW</code> with <code>HUMAN_HOLD_APPROVED</code>. A deny answers the hold with <code>HUMAN_HOLD_DENIED</code>.</p>
      <p>Money-tool USD is read from the payload: <code>amountUsd</code>, Stripe integer cents, <code>amount</code>, or a Stripe <code>{ value, currency }</code> minor-unit object. Nested Stripe writes and Treasury tools such as <code>send_money</code> and <code>convert_currency</code> are included.</p>
      <p>If the Halogate API is unreachable, the host agent keeps running and receipts fall back to a local queue. Ingest is awaited when the API is available.</p>
      <p>Package: <a href="https://www.npmjs.com/package/@halogate/guard">@halogate/guard</a>.</p>`,
    ),
  },
  {
    path: "/docs/mcp",
    title: "MCP intercept",
    description: "Point MCP clients at halogate.io/mcp and send the workspace API key.",
    docs: true,
    body: docsShell(
      "/docs/mcp",
      `<p class="muted">Docs</p>
      <h1>MCP intercept</h1>
      <p>Hosted intercept is <code>POST https://halogate.io/mcp</code> with header <code>x-api-key</code>. The same handler is available at <code>/api/v1/mcp</code>.</p>
      <p>Supported methods: <code>initialize</code>, <code>tools/list</code>, <code>tools/call</code>. Halogate evaluates the tool call against the issued mandate and writes a receipt on every call. It forwards the call only when an MCP upstream URL is set. Without an upstream, an allowed call is recorded and is not executed. In observe mode, a would-be deny is receipted and the intercept does not return a policy error. A step-up returns an error until a person answers the hold in the console; retry the same call after approval.</p>
      <p>Save the live MCP server URL in the console Policy field <strong>MCP upstream URL</strong> before a refund bot should execute. Copy the MCP URL and masked key from the console. Reveal the key only when you need to paste it into a client.</p>
      <pre><code>curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_1","amountUsd":25}}}'</code></pre>
      <p>Design partners can follow <a href="/docs/partner">/docs/partner</a>.</p>`,
    ),
  },
  {
    path: "/docs/mandates",
    title: "Money mandates",
    description: "Issuer-signed caps for per-action USD, window, rate, and loop streak.",
    docs: true,
    body: docsShell(
      "/docs/mandates",
      `<p class="muted">Docs</p>
      <h1>Money mandates</h1>
      <p>A mandate is the issuer-signed policy for one workspace. It records:</p>
      <ul>
        <li>Per-action maximum USD</li>
        <li>Cumulative window maximum USD</li>
        <li>Maximum calls per minute</li>
        <li>Maximum identical-call streak</li>
        <li>Optional step-up webhook on Pro and Scale</li>
        <li>Workspace kill switch that denies every guarded call</li>
        <li>Observe mode that receipts the would-be decision without blocking the tool</li>
        <li>Human hold a person can approve or deny in the console</li>
      </ul>
      <p>Decisions are <code>ALLOW</code>, <code>DENY</code>, <code>STEP_UP_REQUIRED</code>, and <code>LOOP_DETECTED_DENY</code>. Halogate reads the payload amount. It does not take the agent's word for a spend figure that is missing from the payload.</p>`,
    ),
  },
  {
    path: "/docs/receipts",
    title: "Receipts",
    description: "Hash-chained Ed25519 receipts with write-time PII masking and RFC 3161 anchors.",
    docs: true,
    body: docsShell(
      "/docs/receipts",
      `<p class="muted">Docs</p>
      <h1>Receipts</h1>
      <p>Every guarded decision writes a receipt. Receipts are hash-chained from a genesis hash and signed with Ed25519. PII is masked at write time.</p>
      <p>RFC 3161 is the active timestamp anchor. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).</p>
      <p>The console ledger lists receipts for the current workspace. Scale plans can download an audit bundle of signed receipts, the hash chain, the sidecar and issuer keys, the issued mandate, and RFC 3161 anchors. Receipts waiting on the 15-minute timestamp cron are marked pending.</p>`,
    ),
  },
  {
    path: "/docs/verify",
    title: "Verify receipts",
    description: "Check a Halogate receipt bundle offline with the public key.",
    docs: true,
    body: docsShell(
      "/docs/verify",
      `<p class="muted">Docs</p>
      <h1>Verify receipts</h1>
      <pre><code>npx halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem</code></pre>
      <p>The console publishes the workspace public key and the issuer public key. Offline verification checks receipt signatures, the hash chain, the issued mandate, and Merkle inclusion for anchored receipts. Pending RFC 3161 anchors are reported and do not fail the check. Verification does not prove that every tool call in your stack passed through Halogate.</p>`,
    ),
  },
  {
    path: "/trust",
    title: "Trust center",
    description: "What Halogate publishes today, including controls that are not certified.",
    body: `<p class="muted">Trust center</p>
      <h1>What we can say today</h1>
      <p>This page lists controls that are true now, and certifications that are not published. Nothing moves up a row until it is true.</p>
      <table>
        <thead><tr><th>Item</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Guarded tool calls and MCP intercept</td><td>Available</td></tr>
          <tr><td>Issuer-signed money mandates</td><td>Available</td></tr>
          <tr><td>Hash-chained Ed25519 receipts</td><td>Available</td></tr>
          <tr><td>Write-time PII masking</td><td>Available</td></tr>
          <tr><td>Browser security headers and CSP</td><td>Set on HTML, API, and static assets</td></tr>
          <tr><td>RFC 3161 timestamp anchor</td><td>Active</td></tr>
          <tr><td>Bitcoin OP_RETURN anchor</td><td>Opt-In Interest / Beta (Queued)</td></tr>
          <tr><td>Production host</td><td>Cloudflare Worker <code>halogate</code> and D1 <code>halogate-v1</code></td></tr>
          <tr><td>Local development</td><td>Node and Postgres</td></tr>
          <tr><td>Vulnerability disclosure</td><td>Published at <a href="/security">/security</a></td></tr>
          <tr><td>SOC 2</td><td>Not certified. No report is published.</td></tr>
          <tr><td>ISO/IEC 27001</td><td>Not certified. No certificate is published.</td></tr>
          <tr><td>External penetration test</td><td>Not published.</td></tr>
          <tr><td>Public status page</td><td>Not published. Health is <a href="/api/health">/api/health</a>.</td></tr>
        </tbody>
      </table>
      <p>Receipt verification is described in <a href="/docs/verify">docs</a>. Privacy and terms are on <a href="/privacy">/privacy</a> and <a href="/terms">/terms</a>.</p>`,
  },
  {
    path: "/security",
    title: "Security",
    description: "How to report a Halogate vulnerability and which controls are in place.",
    body: `<p class="muted">Security</p>
      <h1>Security and disclosure</h1>
      <p>Report a vulnerability privately to <a href="mailto:security@halogate.io">security@halogate.io</a>. Use the subject line <code>[SECURITY]</code> and a one-line summary. Do not open a public issue that describes the finding.</p>
      <h2>What to include</h2>
      <ul>
        <li>A description of the issue and its impact</li>
        <li>Affected URLs or code paths</li>
        <li>Steps to reproduce, or a minimal proof of concept</li>
        <li>Your contact, or a request to stay anonymous</li>
      </ul>
      <h2>Response targets</h2>
      <table>
        <tbody>
          <tr><td>Acknowledgement</td><td>2 business days</td></tr>
          <tr><td>Initial triage</td><td>5 business days</td></tr>
          <tr><td>Critical fix</td><td>7 days after triage</td></tr>
          <tr><td>High fix</td><td>30 days</td></tr>
        </tbody>
      </table>
      <h2>Controls in the product</h2>
      <ul>
        <li>Console sessions use the HMAC cookie <code>halogate_session</code>.</li>
        <li>API and MCP calls require <code>x-api-key</code>.</li>
        <li>Receipts are Ed25519-signed and hash-chained, with write-time PII masking.</li>
        <li>Public HTTP requests redirect to HTTPS. Responses send a first-party Content-Security-Policy, frame denial, HSTS on HTTPS, and related browser security headers.</li>
        <li><code>SESSION_SECRET</code> is required on Cloudflare.</li>
      </ul>
      <p>Machine-readable contact: <a href="/.well-known/security.txt">/.well-known/security.txt</a>.</p>`,
  },
  {
    path: "/privacy",
    title: "Privacy",
    description: "What Halogate stores for a workspace, a console session, and a receipt.",
    body: `<p class="muted">Last updated 30 December 2026</p>
      <h1>Privacy</h1>
      <p>This page describes personal data Halogate processes when you visit halogate.io or run a workspace. It is a product notice, not a certification.</p>
      <h2>What we store</h2>
      <ul>
        <li>A console session cookie, <code>halogate_session</code>, so the browser can reopen the same workspace.</li>
        <li>Workspace records: plan, mandate limits, API key hashes, and public keys.</li>
        <li>Receipts for guarded tool calls. PII in receipt fields is masked at write time.</li>
        <li>Server logs needed to operate and secure the service, which can include IP address and request path.</li>
      </ul>
      <h2>What we do not do</h2>
      <p>Halogate does not sell workspace data. The landing playground runs in the browser and does not write a production receipt.</p>
      <h2>Processors</h2>
      <p>Production runs on Cloudflare. Local development uses Node and Postgres. RFC 3161 timestamps are requested from the configured timestamp authority. Paid plans may use Stripe for billing when checkout is enabled.</p>
      <h2>Retention</h2>
      <p>Workspace records and receipts stay for as long as the workspace is active and as needed to operate the service, including later verification of a receipt chain.</p>
      <h2>Contact</h2>
      <p>Privacy questions: write to <a href="mailto:security@halogate.io">security@halogate.io</a> with <code>[PRIVACY]</code> in the subject.</p>`,
  },
  {
    path: "/terms",
    title: "Terms",
    description: "Terms for using the Halogate console, guard, MCP intercept, and receipts.",
    body: `<p class="muted">Last updated 30 December 2026</p>
      <h1>Terms</h1>
      <p>These terms cover use of halogate.io, the console, <code>@halogate/guard</code>, MCP intercept, and receipt verification.</p>
      <h2>The service</h2>
      <p>Halogate evaluates tool calls against the mandate you issue and writes receipts for those decisions. You are responsible for the mandate, the tools you connect, and the payloads your agents send.</p>
      <h2>Accounts and keys</h2>
      <p>A console visit can create a workspace. Keep API keys private. Rotate a key from the console if it is exposed.</p>
      <h2>Plans</h2>
      <p>Free includes 10,000 guarded calls a month. Pro is $99 for 250,000 calls and step-up webhooks. Scale is $399 with audit export. Paid upgrades go through Stripe Checkout on the Halogate console.</p>
      <h2>No certification claim</h2>
      <p>Use of Halogate is not a SOC 2 report, an ISO certificate, or legal advice. Published insights include earlier writing and should be read with the note on those pages.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
  },
];

export function publicPageByPath(pathname: string): PublicPage | undefined {
  return PUBLIC_PAGES.find((page) => page.path === pathname);
}
