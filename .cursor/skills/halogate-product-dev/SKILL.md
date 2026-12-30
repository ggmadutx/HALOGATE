---
name: halogate-product-dev
description: Runs the Halogate V1 product-development loop across guard, receipts, MCP, console, billing, and SEO pages. Use when building, fixing, or shipping Halogate features, console UI, SDK, sidecar, or product copy.
---

# Halogate product development

Move one V1 slice at a time: intercept, decide, receipt, show, sell.

## Product map

| Surface | Location |
| --- | --- |
| Guard SDK | `packages/guard-sdk` |
| MCP sidecar | `packages/mcp-sidecar`, `server/routes/mcp.ts` |
| Receipts | `server/routes/receipts.ts` |
| Console API | `server/routes/console.ts`, `server/routes/sidecar.ts` |
| Billing | `server/routes/billing.ts` |
| Console UI | `client/src/App.tsx` |
| Node boot | `server/index.ts`, `server/app.ts` |
| Cloudflare boot | `worker/index.ts`, `wrangler.jsonc` |

Decisions: `ALLOW`, `DENY`, `STEP_UP_REQUIRED`, `LOOP_DETECTED_DENY`.

Plans: Free 10k, Pro $99 / 250k, Scale $399.

## Loop

1. Confirm the task is Halogate-only.
2. Name the surface and the decision or receipt behavior that must stay true.
3. Change the smallest path that owns that behavior.
4. Keep Node and Cloudflare persistence aligned when the change writes data.
5. Verify with typecheck, guard tests, smoke, and a browser pass when UI changed.
6. Stop at the requested slice. Leave later-phase items queued unless asked.

## Later-phase queue

- npm publish `@halogate/guard`
- Design partner onboarding
- Keep `halogate.io` served by Worker `halogate`
