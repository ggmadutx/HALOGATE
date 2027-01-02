# The Assistant Clicked Yes. The Refund Still Needs a Mandate.

**Published:** 2 January 2027
**Author:** Geoffrey Madu, Founder & CEO, Halogate
**Category:** AI tool integrations
**Keywords:** Cursor MCP, Claude Desktop MCP, AI coding agent tools, MCP sidecar, AI agent spend limit

---

Cursor, Claude Desktop, VS Code, and a growing list of other AI tools can now call outside software. [MCP](https://modelcontextprotocol.io/specification/2026-07-28) is the shared way they do it. The assistant lists the tools, picks one, and sends `tools/call`.

That is useful. It is also the moment a refund, a transfer, or a payout leaves the chat and becomes a money movement.

## Why this matters

[OWASP LLM06:2025](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) names the failure mode: Excessive Agency. An LLM system is given tools, and a bad, ambiguous, or injected output can still cause a real action. One of OWASP's mitigations is complete mediation: check the request against policy in the path to the downstream system, rather than asking the model to decide if the action is allowed.

The [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) says the same thing for this protocol. Require confirmation for financial operations. Run policy checks at execution time, outside the model. Enforce spending limits in the component that makes the payment. A per-payment limit does not cap the total, so the same sheet also asks for a cap over a time window.

The [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) says tools are designed to be model-controlled. For trust and safety, a human SHOULD be able to deny a tool invocation. Many hosts add that approval screen so a person can review the tool and its arguments before the call runs.

A click in the chat is one control. It answers whether this assistant may use this tool right now. The spend mandate still has to be checked on the payload, and the decision still has to be provable later.

The same refund bot can be called from Cursor this morning and from another MCP host this afternoon. The spend rule has to live on the call, not in one product's confirmation dialog.

## How an AI tool talks to Halogate

Halogate sits on the MCP path. The AI tool still chooses the tool. Halogate decides whether that call may spend, then writes a signed receipt.

There are two host shapes.

**Local stdio hosts.** Cursor, Claude Desktop, and other editors that can start a local MCP server launch `@halogate/mcp-sidecar`. The host thinks it is talking to an ordinary MCP server on stdin and stdout. The sidecar forwards that JSON-RPC to `https://halogate.io/mcp`, attaches the workspace API key, and adds an `Idempotency-Key` derived from the request.

Halogate publishes that sidecar config for Cursor (`.cursor/mcp.json`) and Claude Desktop (`claude_desktop_config.json`). The same package works for any host that can run `npx -y @halogate/mcp-sidecar` with `HALOGATE_API_KEY` in the environment. VS Code documents the same stdio pattern: a launch command starts a local MCP server. Halogate does not ship a separate VS Code plugin.

**HTTP MCP clients.** A client that can `POST https://halogate.io/mcp` with `x-api-key` and `Idempotency-Key` can skip the sidecar. Supported methods are `initialize`, `tools/list`, and `tools/call`. A client that cannot send those headers is not a published Halogate integration.

A TypeScript agent that never speaks MCP uses `@halogate/guard` and wraps the tool call in code. After `ALLOW`, the host runs the real tool.

## What happens on one call

1. The host connects. Halogate answers `initialize` and declares tools.
2. The host asks for `tools/list`. If the console Policy field **MCP upstream URL** is set, Halogate forwards the list from that live server, so the assistant sees the refund bot's real tools. If no upstream is set, Halogate lists the published demo tools, including `stripe.refund`.
3. The model chooses a tool and sends `tools/call` with the arguments.
4. The host may still show its own approval UI. Halogate still reads the payload.
5. Halogate takes the USD amount from the arguments, applies the issuer-signed mandate, and writes a receipt: `ALLOW`, `DENY`, `STEP_UP_REQUIRED`, or `LOOP_DETECTED_DENY`.
6. A deny, a missing amount on a money tool, a tripped loop, or an unanswered step-up stops the call and returns the receipt with the error.
7. An allow is forwarded to the upstream MCP server only when that URL is set. Without an upstream, Halogate records the allow and does not execute the refund.

The default mandate is $250 per action and $1,000 in the window. The published check is `stripe.refund` for $25, then $400, with different invoice IDs. That path is a product check. It is not a customer story.

## What each side is for

The AI tool is good at choosing a tool and filling in arguments. The host approval screen is good at asking a person whether the assistant may try. Halogate is the spend check on the payload: the amount, the window, the loop, the kill switch, and the receipt.

Those jobs stay separate. Cursor does not become a payments system. Halogate does not become the refund bot. The live money tool still has to exist, and it still has to sit behind the upstream URL before an allow is a real refund.

## What this does not claim

Halogate does not certify Cursor, Claude Desktop, VS Code, or any other host. It does not publish a ChatGPT plugin. A host that cannot launch the sidecar or send `x-api-key` to `/mcp` is outside the current integration.

The landing playground is an unsigned simulation. Paid checkout is not enabled today. A Free workspace is enough to produce the first receipts. RFC 3161 is the active timestamp. Bitcoin OP_RETURN remains Opt-In Interest / Beta (Queued).

## Start here

Wire the sidecar on [/docs/mcp-quickstart](/docs/mcp-quickstart). The hosted intercept is on [/docs/mcp](/docs/mcp). A TypeScript wrap is on [/docs/sdk](/docs/sdk). Design partners can follow [/docs/partner](/docs/partner).

---

## Sources

| Claim | Source |
| --- | --- |
| MCP connects AI applications to tools; Claude, ChatGPT, VS Code, and Cursor support MCP | [What is MCP](https://modelcontextprotocol.io/clients) |
| Tools are model-controlled; a human should be able to deny invocations | [MCP Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) |
| Claude Desktop loads local MCP servers from a config file | [Connect to local MCP servers](https://modelcontextprotocol.io/docs/2026-07-28/develop/connect-local-servers) |
| VS Code can start a local MCP server from a launch command | [Add and use MCP servers in VS Code](https://code.visualstudio.com/docs/copilot/customization/mcp-servers) |
| Excessive agency; complete mediation on the path to the downstream system | [OWASP LLM06:2025](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/) |
| Confirm financial operations, check policy at execution time, cap spend outside the model | [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) |
| Sidecar for Cursor and Claude Desktop; hosted `/mcp`; upstream URL | [Halogate MCP sidecar quickstart](https://halogate.io/docs/mcp-quickstart) and [MCP intercept](https://halogate.io/docs/mcp) |
| Sidecar forwards JSON-RPC and adds an idempotency key | [@halogate/mcp-sidecar](https://www.npmjs.com/package/@halogate/mcp-sidecar) |
