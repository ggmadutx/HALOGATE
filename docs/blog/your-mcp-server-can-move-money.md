# Your MCP Server Can Move Money. Who Stops the Call?

**Published:** 2 January 2027
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Category:** MCP intercept
**Keywords:** MCP security, MCP tool call, AI agent payments, MCP spend limit

---

MCP made tools easy to attach. A model can list them, choose one, and call it. That is the point of the protocol. It is also the moment a bad or repeated call becomes an action.

If one of those tools can refund, pay, or transfer, the question is no longer "did the model answer well?" The question is "who decided this call was allowed to spend?"

## The hook

The [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) says tools are designed to be model-controlled. The same page says that for trust and safety there SHOULD always be a human in the loop with the ability to deny tool invocations.

The [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) is more direct about money. It tells teams to require confirmation for financial operations, to run policy checks at execution time, and to enforce spending limits outside the model's context. A per-payment limit does not limit the total, so the same sheet also says to cap spending per time period.

Those are public recommendations. They are not a claim that every MCP host already does this.

## Where a refund bot usually sits

A developer points Cursor or Claude Desktop at an MCP server. The model sees `stripe.refund`. Someone asks for a refund. The tool runs.

Logs may show that a call happened. They do not, by themselves, prove the amount was inside a mandate, or that a duplicate retry returned the first result instead of refunding twice.

The MCP spec also notes that if a `tools/call` response is lost, the tool may already have run, and calling it again can repeat its effects. That is why a money intercept needs an idempotency key, not only a hopeful retry.

## What Halogate puts in front of the call

Hosted intercept is `POST https://halogate.io/mcp` with the header `x-api-key`. Send `Idempotency-Key` on `tools/call`. A reused key with the same body returns the first receipt. A reused key with a different body returns 409.

The stdio sidecar for Cursor or Claude Desktop is `@halogate/mcp-sidecar`. It forwards the same JSON-RPC and adds an `Idempotency-Key` for that request.

Halogate evaluates the call against the issued mandate and writes a receipt. It forwards the call only when an MCP upstream URL is set. Without an upstream, an allowed call is recorded and is not executed. Save the live refund-bot URL in the console Policy field before a $25 `ALLOW` should be treated as a live refund.

This is a circuit breaker in front of the tool. It is not a replacement for the MCP server, and it is not a claim that Halogate scans every tool description for poisoning.

## The two-call check

This is the published proof path, not a customer story.

Send `stripe.refund` for $25, then `stripe.refund` for $400, with different invoice IDs and different idempotency keys. The first response should include `_halogate.decision` of `ALLOW`. The second should be a JSON-RPC error whose data includes `DENY` and `PER_ACTION_MAX_USD_EXCEEDED`.

Refresh the console ledger. Keep both receipts.

## What this does not do

Halogate does not approve a bank, certify an MCP server, or execute Stripe on its own. Bitcoin OP_RETURN stays queued. RFC 3161 is the active timestamp. Paid checkout is not enabled today.

If the first live intercept should record the would-be decision without blocking the tool, observe mode is available. The kill switch still enforces.

## Start here

Wire the sidecar and run the two calls on [/docs/mcp-quickstart](/docs/mcp-quickstart). The hosted intercept details are on [/docs/mcp](/docs/mcp). Design partners can follow [/docs/partner](/docs/partner).

---

## Sources

| Claim | Source |
| --- | --- |
| MCP tools are model-controlled; a human should be able to deny invocations | [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) |
| A lost `tools/call` response can make a retry repeat effects | [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) |
| Confirm financial operations, check policy at execution time, cap spend outside the model | [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) |
| Halogate MCP URL, idempotency, upstream, and two-call check | [Halogate MCP docs](https://halogate.io/docs/mcp) and [MCP sidecar quickstart](https://halogate.io/docs/mcp-quickstart) |
