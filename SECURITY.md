# Security Policy

## Reporting a Vulnerability

Halogate is a compliance OS for digital-asset service providers and treats
security reports with high priority. If you believe you have found a
vulnerability, please report it privately. **Do not open a public GitHub
issue or pull request describing the vulnerability.**

### How to report

- **Email:** security@halogate.io (PGP key on request)
- **Subject line:** `[SECURITY] <one-line summary>`

Please include, where possible:

1. A description of the issue and its potential impact.
2. Affected component(s), URL(s), or code path(s).
3. Steps to reproduce, or a minimal proof-of-concept.
4. Your name and contact for follow-up (or anonymous, if preferred).
5. Whether you intend to disclose publicly, and on what timeline.

### What to expect

| Stage                                    | Target                             |
| ---------------------------------------- | ---------------------------------- |
| Acknowledgement of receipt               | within 2 business days             |
| Initial triage and severity assessment   | within 5 business days             |
| Status update cadence during remediation | weekly                             |
| Fix deployment for **Critical** issues   | within 7 days of triage            |
| Fix deployment for **High** issues       | within 30 days                     |
| Public disclosure                        | coordinated, after fix is deployed |

We follow a coordinated-disclosure model. We will credit reporters in the
release notes unless anonymity is requested.

## Scope

In scope:

- Production deployment at `*.replit.app` and any Halogate-controlled
  custom domains.
- The application code in this repository (`server/`, `client/`, `shared/`).
- Cross-tenant data isolation, authentication, session handling, secret
  management, and the Griot AI provider routing layer.

Out of scope:

- Findings against third-party services (Replit hosting, Postgres provider,
  Anthropic / OpenAI APIs, Resend) — please report those directly to the
  vendor.
- Self-XSS, social engineering, physical attacks, denial-of-service that
  requires sustained traffic.
- Reports from automated scanners without a working proof-of-concept.

## Safe-harbour

We will not pursue legal action against researchers who:

- Make a good-faith effort to follow this policy.
- Avoid privacy violations, destruction of data, and service disruption.
- Give us a reasonable window to remediate before public disclosure.
- Do not exploit the vulnerability beyond what is necessary to demonstrate it.

## Known security controls

For context, Halogate enforces the following controls (see
`docs/audit-package/findings/` for the audit trail):

- Per-tenant `org_profile_id` scoping on all enterprise data routes; the
  `loadOwnedRecord` helper returns 404 (not 403) on cross-tenant access to
  avoid existence leaks via id enumeration.
- `SESSION_SECRET`, `RIP_SECRET`, and `FILE_ENCRYPTION_KEY` are required at
  boot, must be ≥32 chars, and are checked against a known-fallback denylist.
- `DEV_AUTH_BYPASS=true` causes startup failure unless `NODE_ENV=development`.
- All evidence chain entries are anchored to Bitcoin via the
  AutoAnchoring service for tamper-evident audit trails.

## Hall of fame

Researchers who responsibly disclose vulnerabilities will be listed here
(with permission) after the fix ships.

_(Empty — be the first.)_
