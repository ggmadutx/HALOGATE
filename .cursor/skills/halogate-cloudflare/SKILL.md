---
name: halogate-cloudflare
description: Develops, migrates, and deploys Halogate on Cloudflare Workers and D1 without touching VybeCheck. Use when working on wrangler.jsonc, Worker boot, D1 schema, local Wrangler, custom domains, or Halogate deploys.
---

# Halogate on Cloudflare

Halogate production is Worker `halogate` plus D1 `halogate-v1`. Local Node + Postgres remains the other runtime.

## Local

```bash
npm install
npx wrangler d1 migrations apply DB --local
npm run cf:dev
```

Health: `GET http://127.0.0.1:8787/api/health` should return `halogate-v1`.

`SESSION_SECRET` lives in `.dev.vars` locally and as a Worker secret in production.

## Runtime constraints

- Express runs through `httpServerHandler` with `nodejs_compat`.
- Convert Postgres SQL for D1. Bind booleans as `0`/`1`. Compare timestamps as ISO text.
- Ingest receipts in-process on Cloudflare. Worker self-fetch to the public host does not persist reliably.
- Resume receipt chains from the latest stored hash.
- Use the timer-free rate limiter on Workers.
- Keep the iconv-lite Worker shim alias.

## Deploy

```bash
npm run cf:deploy
```

Before deploy:

- [ ] `wrangler.jsonc` name is `halogate`
- [ ] D1 binding is `halogate-v1`
- [ ] `workers_dev` and `preview_urls` are false
- [ ] No VybeCheck Worker, route, or hostname is present

## Domain

Serve Halogate on `halogate.io` and `www.halogate.io`. Keep `workers_dev` and `preview_urls` false.

Custom Domain attach requires the hostname to have no existing A, AAAA, or CNAME records. If those records are still present, attach Worker routes `halogate.io/*` and `www.halogate.io/*` on zone `halogate.io` so the Worker serves the existing proxied hostnames.

After deploy, `GET https://halogate.io/api/health` should return `halogate-v1`.
