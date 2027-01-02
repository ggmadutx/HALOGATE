# @halogate/guard

Agent runtime circuit breaker and cryptographic receipt SDK for Halogate.

Guard a tool call, halt identical-call loops, cap spend from the payload amount, and mint a signed hash-chained receipt.

## Install

```bash
npm install @halogate/guard
```

## Quickstart

```ts
import { HalogateGuard } from "@halogate/guard";

const guard = await HalogateGuard.quickStart({
  apiKey: process.env.HALOGATE_API_KEY!,
  ingestEndpointUrl: process.env.HALOGATE_INGEST_URL,
  limits: { perActionMaxUsd: 250, cumulativeWindowMaxUsd: 1000 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_allow_25", amountUsd: 25 },
});

await guard.guardToolCall({
  toolName: "stripe.refund",
  params: { invoiceId: "inv_deny_400", amountUsd: 400 },
});
```

`quickStart()` loads the workspace sidecar keypair and the issuer-signed mandate from `GET /api/v1/sidecar/bootstrap` when an ingest URL is present. Each guarded call then reads `GET /api/v1/sidecar/quota` and denies with `MONTHLY_QUOTA_EXCEEDED` when the plan cap is already used, or `KILL_SWITCH_ACTIVE` when the workspace kill switch is on. Observe mode still writes the would-be decision and receipt, and it does not block the tool. The kill switch still enforces. A `STEP_UP_REQUIRED` call waits as a human hold. After a person approves it in the console, retry the same call and the receipt is `ALLOW` with `HUMAN_HOLD_APPROVED`. A deny answers the hold with `HUMAN_HOLD_DENIED`.

Money-tool USD is read from the payload (`amountUsd`, Stripe integer cents, `amount`, or a Stripe `{ value, currency }` minor-unit object). Nested Stripe writes and Treasury tools such as `send_money` and `convert_currency` are included. A money tool with no readable USD is denied as `AMOUNT_UNDETERMINED`.

If the Halogate API is unreachable, the host agent keeps running and receipts fall back to a local queue.

## Offline verification

```bash
npx --yes --package @halogate/guard halogate-verify ./halogate-audit-bundle.json ./halogate-public-key.pem
```

The verifier checks receipt signatures and the hash chain. When the file is a Scale audit bundle, it also checks the issuer-signed mandate and Merkle inclusion for anchored receipts. Pending RFC 3161 timestamps are reported and do not fail the check.

## Hosts

- Live console and ingest: `https://halogate.io`
- MCP intercept: `POST /mcp` with `x-api-key`

RFC 3161 is the active receipt anchor. Bitcoin OP_RETURN stays Opt-In Interest / Beta (Queued).
