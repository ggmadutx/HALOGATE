import { MCP_QUICKSTART_CTA } from "../lib/siteLayout";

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
  { href: "/docs/mcp-quickstart", label: "MCP sidecar" },
  { href: "/docs/mandates", label: "Mandates" },
  { href: "/docs/receipts", label: "Receipts" },
  { href: "/docs/verify", label: "Verify" },
];

function docsShell(current: string, article: string): string {
  const nav = DOCS_NAV.map((item) => {
    const currentAttr = item.href === current ? ' aria-current="page"' : "";
    return `<a href="${item.href}"${currentAttr}>${item.label}</a>`;
  }).join("\n");
  const cta = current === "/docs/partner" || current === "/docs/mcp-quickstart" ? "" : MCP_QUICKSTART_CTA;
  return `<div class="docs-shell"><nav class="docs-nav" aria-label="Docs">${nav}</nav><article>${article}${cta}</article></div>`;
}

export const PUBLIC_PAGES: PublicPage[] = [
  {
    path: "/docs",
    title: "MCP intercept docs and signed receipts",
    description: "Guard MCP tool calls with a signed mandate, payload-true USD, and hash-chained receipts.",
    docs: true,
    current: "/docs",
    body: docsShell(
      "/docs",
      `<p class="muted">Developer documentation</p>
      <h1>MCP intercept docs and signed receipts</h1>
      <p>Halogate sits in front of money-moving tools. It reads the USD amount from the request payload, applies the mandate you issued, and writes a signed receipt for every allow, deny, step-up, or loop-stop decision.</p>
      <h2>Start here</h2>
      <p>Open a Free workspace, issue a mandate, then run a $25 <code>stripe.refund</code> and a $400 <code>stripe.refund</code>. The ledger should show <code>ALLOW</code> and <code>DENY</code>. That first path is <a href="/docs/partner">/docs/partner</a>. The same two calls are on the <a href="/docs/quickstart">SDK quickstart</a> and the <a href="/docs/mcp-quickstart">MCP sidecar</a>.</p>
      <h2>Documentation</h2>
      <ul>
        <li><a href="/docs/partner">Design partner</a>: put one refund bot behind Halogate on the Free plan, then keep the ALLOW and DENY receipts.</li>
        <li><a href="/docs/sdk">SDK</a>: wrap a tool call in TypeScript.</li>
        <li><a href="/docs/mcp">MCP intercept</a>: point a client at <code>https://halogate.io/mcp</code>.</li>
        <li><a href="/docs/mcp-quickstart">MCP sidecar</a>: wire the stdio sidecar, then produce one allow receipt and one deny receipt.</li>
        <li><a href="/docs/mandates">Mandates</a>: set caps for a single action, a spending window, request rate, and repeated identical calls.</li>
        <li><a href="/docs/receipts">Receipts</a>: hash chain, Ed25519 signatures, RFC 3161 timestamps, and PII masking.</li>
        <li><a href="/docs/verify">Verify</a>: check a receipt bundle offline.</li>
      </ul>
      <p>You pay for guarded calls. One guarded call is one tool action Halogate decides and receipts. Free includes 10,000 guarded calls a month, the money mandate, USD caps, loop stop, and signed receipts. Pro is $99 for 250,000 calls and a step-up webhook. Scale is $399 with audit export. Paid checkout is not enabled on the production site today. RFC 3161 is the active timestamp anchor. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).</p>
      <p>Product questions: <a href="mailto:support@halogate.io">support@halogate.io</a>. Vulnerability reports: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
    ),
  },
  {
    path: "/docs/quickstart",
    title: "Guard a $25 ALLOW and a $400 DENY refund",
    description: "Open a Halogate workspace, issue a money mandate, and run the $25 ALLOW and $400 DENY refund check.",
    docs: true,
    body: docsShell(
      "/docs/quickstart",
      `<p class="muted">Docs</p>
      <h1>Guard a $25 ALLOW and a $400 DENY refund</h1>
      <ol>
        <li>Open the <a href="/console">console</a>, start a workspace, and save the API key. The console masks the key until you reveal it. Sessions last 7 days. Recover the same workspace later with that API key.</li>
        <li>Issue a money mandate. Defaults are $250 per action and a $1,000 window.</li>
        <li>Install the SDK: <code>npm install @halogate/guard</code>.</li>
        <li>Refresh the console ledger and confirm one <code>ALLOW</code> receipt and one <code>DENY</code> receipt.</li>
      </ol>
      <pre><code>import { HalogateGuard } from "@halogate/guard";

const guard = await HalogateGuard.quickStart({
  apiKey: process.env.HALOGATE_API_KEY!,
  ingestEndpointUrl: "https://halogate.io/api/v1/receipts",
  limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_allow_25", amountUsd: 25 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_deny_400", amountUsd: 400 },
});</code></pre>
      <p>Use different invoice IDs so the loop killer does not treat the pair as a duplicate streak. A $25 refund under the cap returns <code>ALLOW</code>. A $400 refund returns <code>DENY</code> with <code>PER_ACTION_MAX_USD_EXCEEDED</code>. A money tool with no readable USD amount is denied with <code>AMOUNT_UNDETERMINED</code>. These two calls decide and receipt <code>stripe.refund</code>. They do not call Stripe. Wrap the real refund after <code>ALLOW</code> if the bot should execute.</p>
      <p>If the agent uses MCP, follow the <a href="/docs/mcp-quickstart">MCP sidecar quickstart</a> or the <a href="/docs/partner">design partner path</a>.</p>`,
    ),
  },
  {
    path: "/docs/partner",
    title: "Put one refund bot behind spend limits",
    description: "Put one live refund bot behind Halogate on Free, keep the receipts, and verify them.",
    docs: true,
    body: docsShell(
      "/docs/partner",
      `<p class="muted">Docs</p>
      <h1>Put one refund bot behind spend limits</h1>
      <p>This path is for a design partner. Start on the Free plan. A developer connects one refund bot. Finance or risk keeps the mandate and the receipts. Halogate sits in front of the money call, reads the USD amount from the payload, applies the mandate, and writes a signed receipt. You can complete this intercept without paid checkout.</p>
      <ol>
        <li>Open the <a href="/console">console</a>, start a Free workspace, and save the API key. The console masks the key until you reveal it. Sessions last 7 days. Recover the same workspace later with that API key.</li>
        <li>Issue a money mandate. Defaults are $250 per action and a $1,000 window.</li>
        <li>Put Halogate in front of the refund bot with the SDK or with MCP intercept.</li>
        <li>If the bot is an MCP server, save its URL in the console Policy field <strong>MCP upstream URL</strong> before you call the $25 intercept a live refund. Without that upstream, Halogate decides and receipts the call and does not execute the refund.</li>
        <li>Run a $25 <code>stripe.refund</code> and a $400 <code>stripe.refund</code>. Refresh the console ledger. It should show <code>ALLOW</code> and <code>DENY</code>.</li>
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
  params: { invoiceId: "inv_allow_25", amountUsd: 25 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_deny_400", amountUsd: 400 },
});</code></pre>
      <p>Use different invoice IDs so the loop killer does not treat the pair as a duplicate streak. The first call should return <code>ALLOW</code>. The second call should return <code>DENY</code> with <code>PER_ACTION_MAX_USD_EXCEEDED</code>. The SDK decides and receipts the call. It does not call Stripe. Wrap the real refund after <code>ALLOW</code> if the bot should execute.</p>
      <h2>MCP path</h2>
      <p>Point the MCP client at <code>POST https://halogate.io/mcp</code> with headers <code>x-api-key</code> and <code>Idempotency-Key</code>. Save the refund bot MCP URL in the console Policy field <strong>MCP upstream URL</strong> before you treat the $25 ALLOW as a live refund. Without that upstream, Halogate still decides and receipts the call, and it does not execute the refund.</p>
      <pre><code>curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: allow-25" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: deny-400" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'</code></pre>
      <p>Use different invoice IDs so the loop killer does not treat the pair as a duplicate streak. The first call should return <code>ALLOW</code>. The second call should return <code>DENY</code> with <code>PER_ACTION_MAX_USD_EXCEEDED</code>.</p>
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
    title: "Guard agent tool calls in TypeScript",
    description: "Wrap agent tool calls with @halogate/guard, enforce USD limits, and ingest signed receipts.",
    docs: true,
    body: docsShell(
      "/docs/sdk",
      `<p class="muted">Docs</p>
      <h1>Guard agent tool calls in TypeScript</h1>
      <p><code>@halogate/guard</code> is the TypeScript circuit breaker. When an ingest URL is present, <code>quickStart()</code> loads the workspace sidecar keypair and the issuer-signed mandate from <code>GET /api/v1/sidecar/bootstrap</code>.</p>
      <p>Each guarded call reads <code>GET /api/v1/sidecar/quota</code>. The call is denied with <code>MONTHLY_QUOTA_EXCEEDED</code> when the plan cap is already used, and with <code>KILL_SWITCH_ACTIVE</code> when the workspace kill switch is on. Observe mode writes the would-be decision and receipt and does not block the tool. The kill switch continues to enforce in observe mode.</p>
      <p>A <code>STEP_UP_REQUIRED</code> call waits as a human hold. After a person approves it in the console, retry the same call. The receipt is then <code>ALLOW</code> with <code>HUMAN_HOLD_APPROVED</code>. A deny of the hold is recorded as <code>HUMAN_HOLD_DENIED</code>.</p>
      <p>Halogate reads the USD amount from the payload. Supported fields are <code>amountUsd</code>, Stripe integer cents, <code>amount</code>, and a Stripe <code>{ value, currency }</code> minor-unit object. Nested Stripe writes and Treasury tools such as <code>send_money</code> and <code>convert_currency</code> are included.</p>
      <p>If the Halogate API is unreachable, the host agent keeps running and receipts fall back to a local queue. When the API is available, receipt ingest is awaited.</p>
      <p><code>guardToolCall()</code> decides and receipts the named tool. It does not call Stripe or your API. After <code>ALLOW</code>, the host runs the real tool. MCP <code>Idempotency-Key</code> replay protection is on <code>POST /mcp</code>.</p>
      <p>Package: <a href="https://www.npmjs.com/package/@halogate/guard">@halogate/guard</a>.</p>`,
    ),
  },
  {
    path: "/docs/mcp",
    title: "Intercept MCP tool calls before they spend",
    description: "Point MCP clients at halogate.io/mcp, send the workspace API key, and receipt every tools/call.",
    docs: true,
    body: docsShell(
      "/docs/mcp",
      `<p class="muted">Docs</p>
      <h1>Intercept MCP tool calls before they spend</h1>
      <p>Hosted intercept is <code>POST https://halogate.io/mcp</code> with the header <code>x-api-key</code>. Send <code>Idempotency-Key</code> on <code>tools/call</code>. A reused key with the same body returns the first receipt. A reused key with a different body returns 409. The same handler is available at <code>/api/v1/mcp</code>.</p>
      <p>Supported methods are <code>initialize</code>, <code>tools/list</code>, and <code>tools/call</code>. Halogate evaluates each tool call against the issued mandate and writes a receipt. It forwards the call only when an MCP upstream URL is set. Without an upstream, an allowed call is recorded and is not executed.</p>
      <p>In observe mode, a would-be deny is receipted and the intercept does not return a policy error. A step-up returns an error until a person answers the hold in the console. Retry the same call after approval.</p>
      <p>Save the live MCP server URL in the console Policy field <strong>MCP upstream URL</strong> before a refund bot should execute. Copy the MCP URL and masked key from the console. Reveal the key only when you need to paste it into a client.</p>
      <pre><code>curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: allow-25" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: deny-400" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'</code></pre>
      <p>Use different invoice IDs so the loop killer does not treat the pair as a duplicate streak. Save the live MCP server URL in Policy before a $25 ALLOW should execute. Refresh the console ledger and confirm one <code>ALLOW</code> receipt and one <code>DENY</code> receipt.</p>
      <p>To run the stdio sidecar from Cursor or Claude Desktop, follow <a href="/docs/mcp-quickstart">/docs/mcp-quickstart</a>. Design partners can follow <a href="/docs/partner">/docs/partner</a>.</p>`,
    ),
  },
  {
    path: "/docs/mcp-quickstart",
    title: "MCP sidecar ALLOW and DENY receipts",
    description: "Wire the Halogate stdio sidecar into Cursor or Claude Desktop and verify one ALLOW receipt and one DENY receipt.",
    docs: true,
    body: docsShell(
      "/docs/mcp-quickstart",
      `<p class="muted">Docs</p>
      <h1>MCP sidecar ALLOW and DENY receipts</h1>
      <h2>Cursor / Claude Desktop config</h2>
      <p>Paste this into <code>.cursor/mcp.json</code> or <code>~/Library/Application Support/Claude/claude_desktop_config.json</code>. Replace the API key. The sidecar runs from <code>@halogate/mcp-sidecar</code>. You do not need to clone the repo or set an absolute path. If you cannot reach the npm registry, use <code>https://halogate.io/sdk/halogate-mcp-sidecar-1.0.2.tgz</code> as the <code>npx</code> argument instead.</p>
      <pre><code>{
  "mcpServers": {
    "halogate": {
      "command": "npx",
      "args": ["-y", "@halogate/mcp-sidecar"],
      "env": {
        "HALOGATE_API_KEY": "hg_live_replace_me",
        "HALOGATE_MCP_URL": "https://halogate.io/mcp"
      }
    }
  }
}</code></pre>
      <h2>Two-call check</h2>
      <pre><code>export HALOGATE_API_KEY=hg_live_replace_me

curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: allow-25" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS https://halogate.io/mcp \\
  -H "content-type: application/json" \\
  -H "x-api-key: $HALOGATE_API_KEY" \\
  -H "idempotency-key: deny-400" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'</code></pre>
      <h2>Verify the signatures</h2>
      <pre><code>npx --yes --package @halogate/guard halogate-verify ./receipts.json ./halogate-public-key.pem</code></pre>
      <p>The hosted package also works without a local install: <code>npx --yes --package https://halogate.io/sdk/halogate-guard-1.1.0.tgz halogate-verify ./receipts.json ./halogate-public-key.pem</code>.</p>
      <h2>How this path works</h2>
      <p>This path wires the stdio sidecar into Cursor or Claude Desktop, then runs two MCP calls against <code>https://halogate.io/mcp</code>. The first call is under the cap and writes an <code>ALLOW</code> receipt. The second call is over the per-action cap and writes a <code>DENY</code> receipt. Without an MCP upstream URL, Halogate decides and receipts the call and does not execute a live refund. Paid checkout stays off. A Free workspace is enough.</p>
      <ol>
        <li>Open the <a href="/console">console</a>, start or recover a workspace, and copy the API key.</li>
        <li>Paste the client config above. Replace the API key.</li>
      </ol>
      <p>The sidecar forwards the same JSON-RPC that the two-call commands send and adds an <code>Idempotency-Key</code> for that request. Use different invoice IDs so the loop killer does not treat the pair as a duplicate streak. The first response should include <code>_halogate.decision</code> of <code>ALLOW</code>. The second response should be a JSON-RPC error whose data includes <code>DENY</code> and <code>PER_ACTION_MAX_USD_EXCEEDED</code> for the $400 amount. Refresh the console ledger and confirm one <code>ALLOW</code> receipt and one <code>DENY</code> receipt.</p>
      <p>Stay signed in to the console, download the <a href="/api/v1/console/public-key.pem">workspace public key</a>, and save <a href="/api/v1/receipts">/api/v1/receipts</a> as <code>receipts.json</code>. A passing check prints <code>OK</code> and the number of receipts verified. Pending RFC 3161 anchors are reported and do not fail the check. Scale audit export is optional. RFC 3161 is the active timestamp. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).</p>`,
    ),
  },
  {
    path: "/docs/mandates",
    title: "Issuer-signed agent spend limits",
    description: "Set issuer-signed caps for per-action USD, the spending window, request rate, and loop streak.",
    docs: true,
    body: docsShell(
      "/docs/mandates",
      `<p class="muted">Docs</p>
      <h1>Issuer-signed agent spend limits</h1>
      <p>A mandate is the issuer-signed policy for one workspace. It records the following limits and controls:</p>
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
      <p>Decisions are <code>ALLOW</code>, <code>DENY</code>, <code>STEP_UP_REQUIRED</code>, and <code>LOOP_DETECTED_DENY</code>. Halogate reads the amount from the payload. A spend figure that is missing from the payload is not accepted from the agent.</p>`,
    ),
  },
  {
    path: "/docs/receipts",
    title: "Hash-chained Ed25519 spend receipts",
    description: "Keep hash-chained Ed25519 receipts with write-time PII masking and RFC 3161 anchors.",
    docs: true,
    body: docsShell(
      "/docs/receipts",
      `<p class="muted">Docs</p>
      <h1>Hash-chained Ed25519 spend receipts</h1>
      <p>Every guarded decision writes a receipt. Receipts are hash-chained from a genesis hash and signed with Ed25519. Personal data in receipt fields is masked at write time.</p>
      <p>RFC 3161 is the active timestamp anchor. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).</p>
      <p>The console ledger lists receipts for the current workspace. Scale plans can download an audit bundle that includes signed receipts, the hash chain, the sidecar and issuer keys, the issued mandate, and RFC 3161 anchors. Receipts waiting on the 15-minute timestamp job are marked pending.</p>`,
    ),
  },
  {
    path: "/docs/verify",
    title: "Verify signed receipts offline",
    description: "Check a Halogate receipt bundle offline with the workspace public key.",
    docs: true,
    body: docsShell(
      "/docs/verify",
      `<p class="muted">Docs</p>
      <h1>Verify signed receipts offline</h1>
      <pre><code>npx --yes --package @halogate/guard halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem</code></pre>
      <p>If you cannot reach the npm registry, use the hosted tarball: <code>npx --yes --package https://halogate.io/sdk/halogate-guard-1.1.0.tgz halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem</code>.</p>
      <p>The console publishes the workspace public key and the issuer public key. Offline verification checks receipt signatures, the hash chain, the issued mandate, and Merkle inclusion for anchored receipts. Pending RFC 3161 anchors are reported and do not fail the check. Verification confirms the receipts in the bundle. It does not prove that every tool call in your stack passed through Halogate. A public hash lookup is at <a href="/verify">/verify</a>.</p>`,
    ),
  },
  {
    path: "/trust",
    title: "Signed receipts and production controls",
    description: "See Halogate production controls, named service providers, and the notices that govern the service.",
    body: `<p class="muted">Trust center</p>
      <h1>How Halogate earns and keeps trust</h1>
      <p>This trust center describes the controls that are in production, the providers that help us operate the service, and the notices that govern use of Halogate. Each item below is a current fact about the product.</p>
      <section class="verify-block" id="verify" aria-labelledby="verify-receipt-title">
        <h2 id="verify-receipt-title">Verify a receipt</h2>
        <p>A signed receipt is the proof that a money call was allowed or denied. Check the bundle offline with the workspace public key.</p>
        <div class="verify-grid">
          <pre><code>{
  "tool_name": "stripe.refund",
  "decision": "DENY",
  "decision_reason": "PER_ACTION_MAX_USD_EXCEEDED",
  "receipt_hash": "91be04c7d2aa18…",
  "sidecar_signature_b64": "MEUCIQCx7a…"
}</code></pre>
          <pre><code>npx --yes --package @halogate/guard halogate-verify ./receipts.json ./halogate-public-key.pem</code></pre>
        </div>
        <p>A passing check prints <code>OK</code> and confirms the receipt signatures and hash chain. Look up a stored hash on <a href="/verify">/verify</a>. Full steps are on <a href="/docs/verify">receipt verification</a>.</p>
      </section>
      <h2>Controls in production</h2>
      <table>
        <thead><tr><th>Control</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Guarded tool calls and MCP intercept</td><td>Available</td></tr>
          <tr><td>Issuer-signed money mandates</td><td>Available</td></tr>
          <tr><td>Hash-chained Ed25519 receipts</td><td>Available</td></tr>
          <tr><td>Write-time masking of personal data in receipts</td><td>Available</td></tr>
          <tr><td>HTTPS redirect, HSTS, and a first-party Content-Security-Policy</td><td>Applied to HTML, API, and static assets</td></tr>
          <tr><td>RFC 3161 timestamp anchor</td><td>Active</td></tr>
          <tr><td>Bitcoin OP_RETURN anchor</td><td>Opt-In Interest / Beta (Queued)</td></tr>
          <tr><td>Production hosting</td><td>Cloudflare-hosted production service</td></tr>
          <tr><td>Vulnerability reporting</td><td>Published on the <a href="/security">security</a> page</td></tr>
        </tbody>
      </table>
      <h2>Service providers</h2>
      <p>Cloudflare hosts the production site, database, and mail routing. FreeTSA issues RFC 3161 timestamps for receipt batches. Google stores mail sent to the published Halogate addresses. Stripe will process billing when paid checkout is enabled. The named list is on the <a href="/subprocessors">subprocessor list</a>.</p>
      <h2>Notices</h2>
      <ul>
        <li><a href="/security">Security</a> explains how to report a vulnerability and which product controls are in place.</li>
        <li><a href="/privacy">Privacy</a> explains what we collect, why we collect it, and how long we keep it.</li>
        <li><a href="/cookies">Cookies</a> explains the console session cookie and how to control cookies in your browser.</li>
        <li><a href="/terms">Terms</a> cover use of the site, console, SDK, MCP intercept, and receipts.</li>
        <li><a href="/dpa">Data processing agreement</a> covers how Halogate processes workspace data on a customer's instructions.</li>
        <li><a href="/subprocessors">Subprocessors</a> names the providers that process data for the service.</li>
        <li><a href="/docs/verify">Receipt verification</a> explains how to check a receipt bundle offline.</li>
        <li><a href="/status">Service status</a> reports whether the production service is responding. The machine-readable check is at <a href="/api/health">/api/health</a>.</li>
      </ul>
      <p>Product questions: <a href="mailto:support@halogate.io">support@halogate.io</a>.</p>
      <p>Questions about security or privacy: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
  },
  {
    path: "/security",
    title: "Report a vulnerability and review controls",
    description: "Report a Halogate vulnerability privately and review the controls that protect the service.",
    body: `<p class="muted">Security</p>
      <h1>Security and vulnerability disclosure</h1>
      <p>If you believe you have found a vulnerability in Halogate, please report it privately to <a href="mailto:security@halogate.io">security@halogate.io</a>. Use a subject line that begins with <code>[SECURITY]</code> and a one-line summary. Please do not open a public issue that describes the finding.</p>
      <h2>What to include</h2>
      <ul>
        <li>A description of the issue and its impact</li>
        <li>The affected URLs or code paths</li>
        <li>Steps to reproduce the issue, or a minimal proof of concept</li>
        <li>Your contact information, or a request to remain anonymous</li>
      </ul>
      <h2>Response targets</h2>
      <table>
        <thead><tr><th>Step</th><th>Target</th></tr></thead>
        <tbody>
          <tr><td>Acknowledgement</td><td>2 business days</td></tr>
          <tr><td>Initial triage</td><td>5 business days</td></tr>
          <tr><td>Fix for a critical issue</td><td>7 days after triage</td></tr>
          <tr><td>Fix for a high-severity issue</td><td>30 days after triage</td></tr>
        </tbody>
      </table>
      <h2>Controls in the product</h2>
      <ul>
        <li>Console sessions use an HMAC-signed cookie named <code>halogate_session</code>. The cookie is HttpOnly, uses SameSite=Lax, and is marked Secure on HTTPS.</li>
        <li>API and MCP calls require the workspace API key in the <code>x-api-key</code> header.</li>
        <li>Receipts are signed with Ed25519, linked in a hash chain, and masked for personal data at write time.</li>
        <li>Public HTTP requests redirect to HTTPS. Responses send a first-party Content-Security-Policy, frame denial, HSTS on HTTPS, and related browser security headers.</li>
      </ul>
      <p>A machine-readable contact file is published at <a href="/.well-known/security.txt">/.well-known/security.txt</a>. Cookie details are on the <a href="/cookies">cookie policy</a>.</p>`,
  },
  {
    path: "/privacy",
    title: "Privacy notice for site and workspace data",
    description: "How Halogate collects, uses, shares, and keeps information for the public site and a workspace.",
    body: `<p class="muted">Last updated 2 January 2027</p>
      <h1>Privacy notice</h1>
      <p>This notice explains how Halogate handles information when you visit halogate.io, open the console, or run a workspace. It describes the product as it operates today.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Console session.</strong> When you start or recover a workspace, we set a session cookie named <code>halogate_session</code> so the browser can return to the same workspace for 7 days. Details are in the <a href="/cookies">cookie policy</a>.</li>
        <li><strong>Workspace records.</strong> We store the plan, mandate limits, hashed API keys, and public keys needed to operate the workspace.</li>
        <li><strong>Receipts.</strong> Guarded tool calls write receipts. Personal data in receipt fields is masked at write time.</li>
        <li><strong>Service logs.</strong> We keep logs needed to operate and secure the service. Those logs can include an IP address and the request path.</li>
        <li><strong>Messages you send us.</strong> If you email <a href="mailto:support@halogate.io">support@halogate.io</a> or <a href="mailto:security@halogate.io">security@halogate.io</a>, we keep that correspondence so we can respond.</li>
      </ul>
      <h2>How we use information</h2>
      <p>We use this information to provide the console and guard, keep a workspace available, write and verify receipts, prevent abuse, respond to your messages, and meet legal obligations. The landing playground runs in the browser and does not write a production receipt.</p>
      <h2>How we share information</h2>
      <p>Halogate does not sell workspace data. We share information with service providers only as needed to operate the product. The current named list is on the <a href="/subprocessors">subprocessor list</a>.</p>
      <ul>
        <li>Cloudflare hosts the production site and database, and routes and sends Halogate mail.</li>
        <li>Google stores mail sent to the published Halogate addresses.</li>
        <li>FreeTSA receives the SHA-256 Merkle root required to timestamp a receipt batch.</li>
        <li>Stripe will process billing information when paid checkout is enabled.</li>
      </ul>
      <p>When a workspace sends personal data through the guard or MCP intercept, the <a href="/dpa">data processing agreement</a> covers that processing.</p>
      <p>We may also disclose information when the law requires it, or when needed to protect the service, our users, or others.</p>
      <h2>Retention</h2>
      <p>We keep workspace records and receipts for as long as the workspace is active and as long as needed to operate the service, including later verification of a receipt chain. We keep service logs for as long as needed to operate and secure Halogate.</p>
      <h2>Your choices</h2>
      <p>You can control cookies in your browser, as described in the <a href="/cookies">cookie policy</a>. To ask a question about information associated with your workspace, or to request access, correction, or deletion where the law provides that right, write to <a href="mailto:security@halogate.io">security@halogate.io</a> with <code>[PRIVACY]</code> in the subject. We may need to confirm that the request comes from the workspace holder.</p>
      <h2>Security</h2>
      <p>We use the controls described on the <a href="/security">security</a> page, including encrypted transport, signed receipts, and hashed API keys. No method of transmission or storage is completely secure.</p>
      <h2>Changes</h2>
      <p>If we change this notice, we will update the date at the top of this page.</p>
      <h2>Contact</h2>
      <p>Privacy questions: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
  },
  {
    path: "/cookies",
    title: "Console session cookie policy",
    description: "How Halogate uses the console session cookie on halogate.io and why public pages set no cookie.",
    body: `<p class="muted">Last updated 2 January 2027</p>
      <h1>Cookie policy</h1>
      <p>This policy explains how Halogate uses cookies and similar browser storage on halogate.io. It should be read with the <a href="/privacy">privacy notice</a>.</p>
      <h2>What cookies are</h2>
      <p>Cookies are small text files that a site stores in your browser. They can keep a session open, remember a preference, or help a site understand how it is used. Some cookies last only for the browser session. Others remain until they expire or you delete them.</p>
      <h2>How Halogate uses cookies</h2>
      <p>Halogate uses cookies only where they are needed to operate the console. The public marketing pages, docs, and trust notices do not set a Halogate cookie. We do not use advertising cookies, and we do not use analytics cookies to track visitors across sites.</p>
      <table>
        <thead><tr><th>Name</th><th>Provider</th><th>Purpose</th><th>Duration</th></tr></thead>
        <tbody>
          <tr>
            <td><code>halogate_session</code></td>
            <td>Halogate</td>
            <td>Keeps the console signed in to the same workspace. The cookie is HttpOnly, uses SameSite=Lax, and is marked Secure on HTTPS.</td>
            <td>7 days</td>
          </tr>
        </tbody>
      </table>
      <p>Cloudflare hosts halogate.io and may set strictly necessary cookies to deliver and protect the site. Those cookies, if present, are used for network security and availability.</p>
      <p>Paid checkout is not enabled on the production site today. When checkout is enabled, payment will take place on Stripe. Stripe may then set cookies under the <a href="https://stripe.com/legal/cookies-policy">Stripe cookie policy</a>.</p>
      <h2>Your choices</h2>
      <p>Because the Halogate cookie is strictly necessary for the console, the public site does not show a cookie consent banner. You can still block or delete cookies in your browser. If you block or lose <code>halogate_session</code>, recover the workspace with the sidecar API key. The session lasts 7 days.</p>
      <p>Most browsers let you review and delete cookies in their settings. Common help pages:</p>
      <ul>
        <li><a href="https://support.google.com/chrome/answer/95647">Google Chrome</a></li>
        <li><a href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer">Mozilla Firefox</a></li>
        <li><a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac">Apple Safari</a></li>
        <li><a href="https://support.microsoft.com/en-us/windows/manage-cookies-in-microsoft-edge-view-allow-block-delete-and-use-168dab11-0753-043d-7c16-ede5947fc64d">Microsoft Edge</a></li>
      </ul>
      <h2>Changes</h2>
      <p>If we change the cookies we use, we will update this policy and the date at the top of the page.</p>
      <h2>Contact</h2>
      <p>Questions about cookies: <a href="mailto:support@halogate.io">support@halogate.io</a>.</p>`,
  },
  {
    path: "/terms",
    title: "Terms for the console, guard, and receipts",
    description: "Terms for using the Halogate site, console, TypeScript guard, MCP intercept, and signed receipts.",
    body: `<p class="muted">Last updated 2 January 2027</p>
      <h1>Terms of use</h1>
      <p>These terms govern your use of halogate.io, the Halogate console, <code>@halogate/guard</code>, MCP intercept, and receipt verification. By using the service, you agree to these terms and to the <a href="/privacy">privacy notice</a>, <a href="/cookies">cookie policy</a>, and <a href="/dpa">data processing agreement</a>.</p>
      <h2>The service</h2>
      <p>Halogate evaluates tool calls against the mandate you issue and writes receipts for those decisions. You are responsible for the mandate, the tools you connect, the payloads your agents send, and the actions those tools take.</p>
      <h2>Workspaces and keys</h2>
      <p>Opening the console can create a workspace. Keep API keys private. If a key is exposed, rotate it from the console.</p>
      <h2>Acceptable use</h2>
      <p>Use Halogate only for lawful purposes and only with systems and data you are authorized to control. Do not attempt to disrupt the service, probe it without authorization, or use it to conceal unlawful activity. Report suspected vulnerabilities through the <a href="/security">security</a> page.</p>
      <h2>Plans and billing</h2>
      <p>You pay for guarded calls. One guarded call is one tool action Halogate decides and receipts. Free includes 10,000 guarded calls a month, the money mandate, USD caps, loop stop, and signed receipts. Pro is $99 for 250,000 calls and a step-up webhook. Scale is $399 and includes audit export. Paid checkout is not enabled on the production site today. When checkout is enabled, paid upgrades will be processed by Stripe.</p>
      <h2>Receipts and published writing</h2>
      <p>Receipts record Halogate decisions. They are operational evidence of those decisions. They are not legal advice. Insights and blog posts include earlier writing and should be read with the note on those pages. Current product documentation is at <a href="/docs">/docs</a>.</p>
      <h2>Availability</h2>
      <p>We work to keep the service available. Current status is published at <a href="/status">/status</a>. The machine-readable check is at <a href="/api/health">/api/health</a>.</p>
      <h2>Changes</h2>
      <p>If we change these terms, we will update the date at the top of this page. Continued use of the service after a change means you accept the updated terms.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: <a href="mailto:support@halogate.io">support@halogate.io</a>.</p>`,
  },
  {
    path: "/dpa",
    title: "Workspace data processing agreement",
    description: "How Halogate processes workspace data, receipts, and tool-call payloads on a customer's instructions.",
    body: `<p class="muted">Last updated 2 January 2027</p>
      <h1>Data processing agreement</h1>
      <p>This agreement covers personal data that Halogate processes for a customer through the console, guard, MCP intercept, and receipts. It forms part of the <a href="/terms">terms of use</a>. The <a href="/privacy">privacy notice</a> describes information Halogate handles for its own site and support.</p>
      <h2>Roles</h2>
      <p>The customer decides why and how personal data is sent to Halogate. Halogate processes that data only to provide the service, keep the workspace available, write and verify receipts, and meet a legal obligation.</p>
      <h2>Instructions</h2>
      <p>The customer's use of the console, API, SDK, and MCP intercept is the documented instruction. Halogate will not sell workspace data or use customer personal data for advertising.</p>
      <h2>Personal data</h2>
      <p>Workspace processing can include account and session data, tool-call payloads, receipt fields, IP addresses in service logs, and billing details when paid checkout is enabled. Personal data in receipt fields is masked at write time. The customer is responsible for the payloads its agents send.</p>
      <h2>Security</h2>
      <p>Halogate uses the controls described on the <a href="/security">security</a> page, including HTTPS, hashed API keys, an HMAC-signed console cookie, signed receipts, and write-time masking.</p>
      <h2>Subprocessors</h2>
      <p>Halogate uses the providers named on the <a href="/subprocessors">subprocessor list</a>. We will update that page before a new subprocessor begins processing customer personal data. A customer may object in writing to <a href="mailto:security@halogate.io">security@halogate.io</a> within 30 days of the update. If the objection cannot be resolved, the customer may stop using the affected service.</p>
      <h2>Assistance and incidents</h2>
      <p>Halogate will help a customer respond to a request about personal data in that customer's workspace, where the law provides that right. If Halogate confirms a personal-data incident affecting a workspace, we will notify the workspace contact without undue delay and describe the known facts.</p>
      <h2>Retention and deletion</h2>
      <p>Halogate keeps workspace records and receipts for as long as the workspace is active and as long as needed to operate the service, including later verification of a receipt chain. A customer may ask for deletion of workspace data by writing to <a href="mailto:security@halogate.io">security@halogate.io</a> with <code>[PRIVACY]</code> in the subject. Some records may be kept where the law requires it.</p>
      <h2>International processing</h2>
      <p>Cloudflare hosts the production service on its global network and routes Halogate mail. Google stores correspondence sent to the published Halogate addresses. FreeTSA receives a SHA-256 Merkle root when Halogate timestamps a receipt batch. Stripe will process billing in the United States when paid checkout is enabled.</p>
      <h2>Contact</h2>
      <p>Questions about this agreement: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
  },
  {
    path: "/subprocessors",
    title: "Named subprocessors for hosting, mail, and timestamps",
    description: "Named providers that host Halogate, store support mail, timestamp receipt batches, and will process billing.",
    body: `<p class="muted">Last updated 2 January 2027</p>
      <h1>Subprocessor list</h1>
      <p>This page names the providers that process data for Halogate. It should be read with the <a href="/privacy">privacy notice</a> and the <a href="/dpa">data processing agreement</a>.</p>
      <h2>Current subprocessors</h2>
      <table>
        <thead><tr><th>Name</th><th>Purpose</th><th>Data</th><th>Location</th><th>Status</th></tr></thead>
        <tbody>
          <tr>
            <td>Cloudflare, Inc.</td>
            <td>Hosts halogate.io, the production service, and Halogate mail routing and sending</td>
            <td>Workspace records, receipts, service logs, request data, and mail sent to or from Halogate addresses</td>
            <td>United States, on Cloudflare's global network</td>
            <td>Active</td>
          </tr>
          <tr>
            <td>Google LLC</td>
            <td>Stores mail sent to support@ and security@</td>
            <td>Correspondence and any workspace details a sender includes</td>
            <td>United States</td>
            <td>Active</td>
          </tr>
          <tr>
            <td>FreeTSA</td>
            <td>Issues RFC 3161 timestamps for receipt batches</td>
            <td>SHA-256 Merkle root of receipt hashes</td>
            <td>Not stated on the provider site</td>
            <td>Active</td>
          </tr>
          <tr>
            <td>Stripe</td>
            <td>Processes paid checkout and subscription billing</td>
            <td>Billing contact and payment details</td>
            <td>United States</td>
            <td>When paid checkout is enabled</td>
          </tr>
        </tbody>
      </table>
      <h2>Updates</h2>
      <p>If we add a subprocessor that will process customer personal data, we will update this page and the date at the top. A customer may object as described in the <a href="/dpa">data processing agreement</a>.</p>
      <h2>Contact</h2>
      <p>Questions about subprocessors: <a href="mailto:security@halogate.io">security@halogate.io</a>.</p>`,
  },
];

export function publicPageByPath(pathname: string): PublicPage | undefined {
  return PUBLIC_PAGES.find((page) => page.path === pathname);
}
