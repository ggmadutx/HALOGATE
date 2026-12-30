---
name: separate-halogate-vybecheck
description: Keeps Halogate and VybeCheck fully separate across repos, Cloudflare Workers, domains, databases, secrets, and deploys. Use whenever a task mentions Halogate, VybeCheck, VYBE, halogate.io, vybecheck.tech, workers.dev, Cloudflare deploy, D1, or any chance the two products could be mixed.
---

# Separate Halogate and VybeCheck

Never comingle VybeCheck work with Halogate work, ever.

These products do different things. Treat them as unrelated systems even when they share a Cloudflare login or the same machine.

## Identify the product first

1. Name the product from the repo, domain, and Worker.
2. Work only on that product for the current task.
3. If the request mixes both products, stop and keep the workstreams separate.

| Product | Repos | Worker | Data | Public domain |
| --- | --- | --- | --- | --- |
| Halogate | `HALOGATE` | `halogate` | D1 `halogate-v1` | `halogate.io` |
| VybeCheck | `VYBE`, `VYBE-1` | `vybecheck-web`, `vybecheck-api`, `vybe-*` | VybeCheck stores | `vybecheck.tech` |

## Isolation rules

- Deploy Halogate only as Worker `halogate`.
- Deploy VybeCheck only as VybeCheck Workers.
- Serve Halogate on `halogate.io`. Keep Halogate `workers_dev` and preview URLs disabled.
- Serve VybeCheck on `vybecheck.tech` and its own Workers.
- Do not publish Halogate on `*.vybecheck.workers.dev`.
- Do not attach `halogate.io` to a VybeCheck Worker, route, or database.
- Do not rename the account `workers.dev` subdomain during Halogate work.
- Do not reuse Workers, databases, secrets, cookies, branding, copy, or release notes across products.
