# Pull Request Template: Halogate V1

## Summary

Describe the change and the product behavior it protects or adds.

## Type of change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Security or hardening

## V1 checklist

- [ ] Change stays inside Halogate. VybeCheck Workers, domains, and data are untouched.
- [ ] Guard decisions remain `ALLOW`, `DENY`, `STEP_UP_REQUIRED`, or `LOOP_DETECTED_DENY`.
- [ ] Money tools still extract payload-true USD or deny as `AMOUNT_UNDETERMINED`.
- [ ] Receipts stay hash-chained, signed, and PII-masked at write time.
- [ ] Node + Postgres and Cloudflare + D1 paths stay aligned when persistence changes.
- [ ] Secrets are not committed.

## Verification

- [ ] `npx tsc --noEmit`
- [ ] `npx vitest run -c packages/guard-sdk/vitest.config.ts`
- [ ] `npx tsx scripts/smoke-test-v1.ts`
- [ ] UI changes were exercised in the browser
- [ ] Cloudflare changes were checked on local Wrangler `/api/health`
