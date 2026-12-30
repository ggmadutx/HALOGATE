# Halogate — Stop runaway AI agent loops and unauthorized spend in 5 lines of TypeScript.

Halogate is an agent runtime circuit breaker and cryptographic receipt engine. Guard every tool call, halt identical-call loops, cap spend, and mint a verifiable execution receipt.

## Install

```bash
npm install @halogate/guard
```

## 5-line quickstart

```ts
import { HalogateGuard } from "@halogate/guard";
const guard = await HalogateGuard.quickStart({ apiKey: process.env.HALOGATE_API_KEY!, ingestEndpointUrl: process.env.HALOGATE_INGEST_URL, limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 } });
await guard.guardToolCall({ toolName: "stripe.refund", params: { invoiceId: "inv_1", amountUsd: 25 } });
console.log(guard.getSidecarPublicKeyPem());
```

`quickStart()` loads the workspace sidecar keypair and the issuer-signed `HumanMandateToken` from `GET /api/v1/sidecar/bootstrap` when an ingest URL is present. Money-tool USD is extracted from the payload (`amountUsd`, Stripe integer cents, or `amount`). A money tool with no amount is denied as `AMOUNT_UNDETERMINED`. If the Halogate API is unreachable, the host agent keeps running and receipts fall back to a local queue.

## MCP sidecar

Point an MCP client at `POST /mcp` with `x-api-key`:

```bash
curl -sS https://halogate.io/mcp \
  -H "content-type: application/json" \
  -H "x-api-key: $HALOGATE_API_KEY" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"echo","arguments":{"message":"hello"}}}'
```

`tools/call` is intercepted, guarded, and receipted before a demo tool or SSRF-checked upstream MCP URL executes.

## Offline verification

```bash
halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem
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

- **Free** — 10,000 guarded calls / month
- **Pro $99** — 250,000 calls / month + Step-Up webhook alerts
- **Scale $399** — unlimited calls, audit bundle export, Bitcoin OP_RETURN Opt-In Interest / Beta (Queued)

When `STRIPE_SECRET_KEY` is unset, checkout runs in simulation mode and upgrades the workspace immediately.

## Cloudflare runtime

Console, API, MCP, cron, and D1 run on Cloudflare Workers. Local Node + Postgres remains available for development.

```bash
npm install
npx wrangler d1 migrations apply DB --local
npm run cf:dev
```

Set `SESSION_SECRET` in `.dev.vars` for local Wrangler and as a Worker secret for deploy:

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
