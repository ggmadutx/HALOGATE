# The $400 Refund Your Agent Should Never Be Allowed to Send

**Published:** 2 January 2027
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Category:** Agent spend and refunds
**Keywords:** AI agent refund, duplicate refunds, agent spend limit, MCP refund bot

---

A refund bot does not get tired. It does not pause at $250. If the tool is open and the model decides to retry, the next call looks just like the last one.

That is the failure this note is about. Not a hypothetical customer story. A composite walkthrough of the check Halogate publishes today: a $25 `stripe.refund` that should be allowed, and a $400 `stripe.refund` that should be denied.

## The hook

Finance can write a refund policy. The agent still has the tool.

[OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) names the pattern: an LLM system is given tools that can act on downstream systems, and damaging actions can follow from unexpected, ambiguous, or manipulated model output. The same page lists excessive autonomy as a root cause when a high-impact action is not independently verified before it runs.

A refund is that kind of action. The model can be wrong. The prompt can be injected. The retry can be honest and still duplicate. The money still moves if nothing sits in front of the call.

## What the industry often does instead

Teams add a prompt that says "do not refund more than $250." They add a rate limit. They keep application logs.

Those layers help. They do not read the USD amount in the refund payload and stop the call before the tool runs. A prompt is advice. A log is a record after the fact. Neither is a signed decision.

## The composite check

This scenario is a labeled product path, not a customer incident.

Open a Free workspace. Issue a money mandate. Defaults on that path are a $250 per-action cap and a $1,000 window. Then send two calls with different invoice IDs, so the loop check does not treat the pair as the same request.

1. `stripe.refund` with `amountUsd: 25` should return `ALLOW`.
2. `stripe.refund` with `amountUsd: 400` should return `DENY` with `PER_ACTION_MAX_USD_EXCEEDED`.

A money tool with no readable USD amount is denied as `AMOUNT_UNDETERMINED`. Halogate does not accept a spend figure the agent types beside an empty payload.

Those two calls decide and receipt `stripe.refund`. They do not call Stripe. If the bot should execute a live refund, wrap the real tool after `ALLOW`, or save the refund bot MCP upstream URL before treating the $25 call as a live refund. Without that upstream, Halogate still decides and receipts the call. It does not execute the refund.

The landing playground is an unsigned simulation. It is useful for seeing the shape of a decision. It is not a production receipt.

## Why the receipt matters as much as the deny

A deny that nobody can check later is still a claim.

Every guarded decision writes a hash-chained Ed25519 receipt. Personal data in receipt fields is masked at write time. RFC 3161 is the active timestamp. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).

Keep both receipts. Verify them with the workspace public key. The steps are on [/docs/verify](/docs/verify).

## What Halogate does today

Halogate sits in front of the money call. It reads the USD amount from the payload, applies the issuer-signed mandate, and writes a signed receipt for `ALLOW`, `DENY`, `STEP_UP_REQUIRED`, or `LOOP_DETECTED_DENY`.

It does not replace the refund tool. It does not certify a compliance program. Paid checkout is not enabled on the production site today. A Free workspace is enough for this first intercept.

## Start here

Run the two-call check on [/docs/partner](/docs/partner). If the agent uses MCP, use [/docs/mcp-quickstart](/docs/mcp-quickstart).

If you want the mandate numbers and the payload rules in one place, read [/docs/mandates](/docs/mandates).

---

## Sources

| Claim | Source |
| --- | --- |
| Excessive agency, high-impact actions, and independent verification | [OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) |
| MCP tools are model-controlled; a human should be able to deny tool invocations | [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) |
| $25 ALLOW / $400 DENY path, default $250 and $1,000 limits | [Halogate design partner path](https://halogate.io/docs/partner) |
| Payload amount rules and `AMOUNT_UNDETERMINED` | [Halogate SDK docs](https://halogate.io/docs/sdk) |
| RFC 3161 timestamp protocol | [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161/) |
