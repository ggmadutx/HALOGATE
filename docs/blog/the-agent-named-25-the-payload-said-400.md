# The Agent Named $25. The Payload Said $400.

**Published:** 2 January 2027
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Category:** Payload-true spend
**Keywords:** AI agent spend, payload amount, Stripe refund amount, agent spend cap

---

A spend cap is only as honest as the number it reads.

If the agent can say "this refund is $25" while the tool payload carries $400, the cap is a conversation. The money follows the payload.

## The hook

[OWASP LLM06:2025](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) describes excessive agency as damaging actions that follow from unexpected, ambiguous, or manipulated model output. Amount is one of those fields. A model can misread a currency. A prompt can rewrite a number. A retry can copy the wrong invoice.

The safe rule is dull: read the amount from the request the tool will actually receive. Do not take the agent's word for it.

## What "the amount" looks like in a real payload

Refund and payment tools do not all use one field.

Halogate reads USD from the payload. Supported fields include `amountUsd`, Stripe integer cents, `amount`, and a Stripe `{ value, currency }` minor-unit object. Nested Stripe writes and Treasury tools such as `send_money` and `convert_currency` are included.

Stripe's API commonly represents amounts in the smallest currency unit. A payload that says `amount: 40000` for a USD refund is $400, not $40,000. The intercept has to know that, or the cap is theater.

This note does not invent a public statistic about how often agents misstate amounts. The product rule is enough: if Halogate cannot read a USD amount from a money-tool payload, it denies the call as `AMOUNT_UNDETERMINED`.

## The composite pair

This is a labeled proof path.

With a $250 per-action default:

- `amountUsd: 25` on `stripe.refund` can `ALLOW`.
- `amountUsd: 400` on `stripe.refund` must `DENY` with `PER_ACTION_MAX_USD_EXCEEDED`.
- A money tool with no readable USD must `DENY` with `AMOUNT_UNDETERMINED`.

The agent is not asked to self-report a second number for the receipt. The receipt records the decision against the payload Halogate read.

## Why this belongs in front of the tool

A dashboard that shows "the bot intended $25" is a story. The payload is the instruction.

Put the check where the instruction is visible, before the tool runs. Then write a receipt that a person can verify later.

## What Halogate does not claim

Halogate does not convert every world currency, and it does not treat a missing amount as zero spend that should proceed. Non-USD Stripe amounts that the current parser cannot turn into USD are not silently approved as dollars. The published docs are the source of truth for supported fields: [/docs/sdk](/docs/sdk) and [/docs/mandates](/docs/mandates).

The landing playground remains an unsigned simulation.

## Start here

Issue a mandate, then run the $25 and $400 calls on [/docs/partner](/docs/partner). Read the amount rules on [/docs/sdk](/docs/sdk).

---

## Sources

| Claim | Source |
| --- | --- |
| Damaging tool actions can follow from unexpected or manipulated model output | [OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) |
| Stripe amounts are typically in the smallest currency unit | [Stripe API: amounts](https://docs.stripe.com/currencies#zero-decimal) |
| Halogate payload fields and `AMOUNT_UNDETERMINED` | [Halogate SDK docs](https://halogate.io/docs/sdk) |
| Mandate limits and payload-true amount rule | [Halogate mandate docs](https://halogate.io/docs/mandates) |
