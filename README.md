# Halogate

**Stop your AI agent from issuing duplicate refunds or blowing past $1,000/day.** Halogate is a drop-in MCP sidecar that enforces hard USD spend caps, durable spend-window locks, MCP `Idempotency-Key` replay protection, and Ed25519-signed receipts before money leaves your API.

## Install

```bash
npm install @halogate/guard
```

## 5-line quickstart

```ts
import { HalogateGuard } from "@halogate/guard";
const guard = await HalogateGuard.quickStart({ apiKey: process.env.HALOGATE_API_KEY!, ingestEndpointUrl: process.env.HALOGATE_INGEST_URL, limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_allow_25", amountUsd: 25 } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_deny_400", amountUsd: 400 } });
console.log(guard.getSidecarPublicKeyPem());
```

`quickStart()` loads the workspace sidecar keypair and the issuer-signed `HumanMandateToken` from `GET /api/v1/sidecar/bootstrap` when an ingest URL is present. Money-tool USD is extracted from the payload (`amountUsd`, Stripe integer cents, or `amount`). A money tool with no amount is denied as `AMOUNT_UNDETERMINED`. If the Halogate API is unreachable, the host agent keeps running and receipts fall back to a local queue.

## Design partner path

A refund-bot partner starts on Free at [`/docs/partner`](https://halogate.io/docs/partner): open a workspace, issue a mandate, put Halogate in front of the bot with the SDK or MCP, then keep the receipts.

## MCP sidecar

Wire the stdio sidecar into Cursor or Claude Desktop, then run the two-call ALLOW/DENY check at [`/docs/mcp-quickstart`](https://halogate.io/docs/mcp-quickstart).

Point an MCP client at `POST /mcp` with `x-api-key`:

```bash
curl -sS https://halogate.io/mcp \
  -H "content-type: application/json" \
  -H "x-api-key: $HALOGATE_API_KEY" \
  -H "idempotency-key: allow-25" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_allow_25","amountUsd":25}}}'

curl -sS https://halogate.io/mcp \
  -H "content-type: application/json" \
  -H "x-api-key: $HALOGATE_API_KEY" \
  -H "idempotency-key: deny-400" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"stripe.refund","arguments":{"invoiceId":"inv_deny_400","amountUsd":400}}}'
```

`tools/call` is intercepted, guarded, and receipted before a demo tool or SSRF-checked upstream MCP URL executes.

## MCP sidecar without cloning

```bash
HALOGATE_API_KEY=hg_live_replace_me npx -y @halogate/mcp-sidecar
```

If you cannot reach the npm registry:

```bash
HALOGATE_API_KEY=hg_live_replace_me npx -y https://halogate.io/sdk/halogate-mcp-sidecar-1.0.2.tgz
```

The sidecar defaults to `https://halogate.io/mcp`. Cursor and Claude Desktop config is on [`/docs/mcp-quickstart`](https://halogate.io/docs/mcp-quickstart).

## Offline verification

```bash
npx --yes --package @halogate/guard halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem
```

Hosted fallback:

```bash
npx --yes --package https://halogate.io/sdk/halogate-guard-1.1.0.tgz halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem
```

## Architecture

```text
Agent tool call or MCP tools/call
    -> MCP sidecar intercept (/mcp or stdio proxy)
    -> @halogate/guard
        1. issuer-signed mandate + payload-true USD
        2. fail-closed money tools + duplicate money calls
        3. identical-call loop killer
        4. cumulative spend + velocity
    -> signed hash-chained receipt (write-time PII mask)
    -> POST /api/v1/receipts
    -> RFC 3161 TSA + Merkle inclusion proof (Bitcoin OP_RETURN queued opt-in on Scale)
    -> HMAC step-up webhook with retry
    -> Developer Console + Scale audit bundle (receipts, mandate, RFC 3161 anchors)
```

## Plans

- **Free** — 10,000 guarded calls / month. Refund intercept with the mandate, USD caps, loop stop, and signed receipts.
- **Pro $99** — Everything in Free, plus 250,000 guarded calls / month and a step-up webhook. A held call waits until a person answers.
- **Scale $399** — Everything in Pro, plus audit-bundle export. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).

Local development can simulate Pro and Scale upgrades when `STRIPE_SECRET_KEY` is unset. Production on `halogate.io` refuses simulated paid upgrades. Live checkout needs Halogate Stripe secrets on Worker `halogate`: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, and `STRIPE_PRICE_SCALE`. The webhook URL is `https://halogate.io/api/v1/billing/webhook`.

## Cloudflare runtime

Console, API, MCP, cron, and D1 run on Cloudflare Workers. Local Node + Postgres remains available for development.

```bash
npm install
npx wrangler d1 migrations apply DB --local
npm run cf:dev
```

Set `SESSION_SECRET` in `.dev.vars` for local Wrangler and as a Worker secret for deploy. Local Wrangler can also set `HALOGATE_ALLOW_SIMULATED_BILLING=true` so console upgrades still work before Halogate Stripe keys exist. Do not put that flag on the production Worker.

```bash
npx wrangler secret put SESSION_SECRET
npm run cf:deploy
```

Do not publish Halogate on the account `workers.dev` subdomain. Serve it from `halogate.io`.

## Local development

```bash
npm install
npm run dev
npx tsc --noEmit
npx vitest run -c packages/guard-sdk/vitest.config.ts
npx tsx scripts/smoke-test-v1.ts
```
