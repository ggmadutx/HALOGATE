# Infrastructure Vulnerability Scanning Procedures

**Document ID:** SECURITY-SOP-007
**Version:** 1.0
**Last Updated:** February 5, 2026
**Owner:** Engineering Lead / Security Lead
**Review Frequency:** Quarterly
**SOC 2 Criteria:** CC7.1, CC7.2

---

## Purpose

This document establishes procedures for automated infrastructure vulnerability scanning to identify security weaknesses in Halogate's cloud infrastructure, applications, and dependencies before they can be exploited.

---

## Scope

### In Scope

- Cloud infrastructure (Replit, AWS services)
- Application dependencies (npm packages)
- Container images (if applicable)
- API endpoints
- Database configurations
- SSL/TLS certificates
- DNS configurations

### Out of Scope

- Penetration testing (separate annual engagement)
- Physical security (N/A - cloud-native)
- Third-party vendor infrastructure (covered by vendor assessments)

---

## Scanning Types and Frequency

| Scan Type                     | Frequency                | Tool                         | Owner         |
| ----------------------------- | ------------------------ | ---------------------------- | ------------- |
| Dependency vulnerability scan | Every commit (CI/CD)     | npm audit, Snyk              | Engineering   |
| SAST (Static Analysis)        | Every commit (CI/CD)     | ESLint security rules        | Engineering   |
| SSL/TLS configuration         | Weekly (automated)       | SSL Labs API / testssl.sh    | Engineering   |
| Cloud configuration review    | Monthly                  | AWS Config, manual checklist | Engineering   |
| Container image scan          | On build (if applicable) | Trivy, Snyk                  | Engineering   |
| External attack surface       | Monthly                  | Nuclei, nmap (limited)       | Security Lead |

---

## Dependency Vulnerability Scanning

### Automated CI/CD Integration

**Trigger:** Every pull request and merge to main branch

**Process:**

1. `npm audit` runs automatically in CI pipeline
2. Critical/High vulnerabilities block merge
3. Medium/Low vulnerabilities generate warnings
4. Weekly scheduled full audit of all dependencies

**GitHub Actions / CI Configuration:**

```yaml
# Example CI step for dependency scanning
- name: Security Audit
  run: |
    npm audit --audit-level=high
    npm audit --json > audit-results.json
  continue-on-error: false
```

### Remediation SLAs

| Severity | CVSS Score | Remediation SLA | Escalation       |
| -------- | ---------- | --------------- | ---------------- |
| Critical | 9.0-10.0   | 24 hours        | CEO immediately  |
| High     | 7.0-8.9    | 7 days          | Engineering Lead |
| Medium   | 4.0-6.9    | 30 days         | Sprint backlog   |
| Low      | 0.1-3.9    | 90 days         | Backlog          |

### Weekly Audit Report

**Schedule:** Every Monday at 9:00 AM UTC (automated)

**Report Contents:**

- New vulnerabilities discovered
- Vulnerabilities remediated
- Outstanding vulnerabilities by severity
- Dependency update recommendations
- Aging vulnerabilities (approaching SLA)

**Distribution:** Engineering team, Security Lead

---

## Static Application Security Testing (SAST)

### ESLint Security Rules

**Active Rules:**

- `no-eval` - Prevent eval() usage
- `no-implied-eval` - Prevent implied eval
- `security/detect-object-injection` - Detect object injection
- `security/detect-non-literal-fs-filename` - Detect path traversal
- `security/detect-non-literal-require` - Detect dynamic requires
- `security/detect-possible-timing-attacks` - Timing attack detection
- `security/detect-child-process` - Child process security
- `security/detect-unsafe-regex` - ReDoS prevention

**Enforcement:** Errors block PR merge

### Code Review Security Checklist

In addition to automated scanning, code reviewers verify:

- [ ] No hardcoded secrets or API keys
- [ ] Input validation on all user inputs
- [ ] Output encoding for XSS prevention
- [ ] SQL parameterization (no string concatenation)
- [ ] Authentication/authorization on all endpoints
- [ ] Appropriate error handling (no stack traces to users)
- [ ] Logging without PII exposure

---

## SSL/TLS Configuration Scanning

### Weekly Automated Check

**Schedule:** Every Sunday at 2:00 AM UTC

**Checks Performed:**

1. Certificate expiration (alert if <30 days)
2. Protocol versions (TLS 1.2+ only)
3. Cipher suite strength
4. HSTS header presence
5. Certificate chain validity

**Target Grade:** A+ on SSL Labs

**Alert Thresholds:**
| Condition | Alert Level | Action |
|-----------|-------------|--------|
| Certificate expires in <30 days | Warning | Plan renewal |
| Certificate expires in <7 days | Critical | Immediate renewal |
| Grade drops below A | Warning | Investigate and remediate |
| TLS 1.0/1.1 detected | Critical | Immediate disable |

### Manual Quarterly Review

**Quarterly SSL/TLS Checklist:**

- [ ] Verify all endpoints use TLS 1.2+
- [ ] Confirm HSTS headers with appropriate max-age
- [ ] Review cipher suites for deprecated algorithms
- [ ] Verify certificate chain is complete
- [ ] Check for certificate transparency logging
- [ ] Validate CAA DNS records

---

## Cloud Configuration Review

### Monthly AWS Security Checklist

**IAM Security:**

- [ ] No root account usage (last 30 days)
- [ ] MFA enabled on all IAM users
- [ ] Access keys rotated within policy period
- [ ] Unused IAM users/roles identified and removed
- [ ] IAM policies follow least privilege

**Data Protection:**

- [ ] S3 buckets not publicly accessible (unless intended)
- [ ] S3 bucket encryption enabled
- [ ] RDS encryption at rest enabled
- [ ] KMS keys reviewed and rotated on schedule
- [ ] Secrets Manager secrets rotated

**Network Security:**

- [ ] Security groups follow least privilege
- [ ] No 0.0.0.0/0 ingress on sensitive ports
- [ ] VPC flow logs enabled
- [ ] CloudTrail enabled and logging

**Monitoring:**

- [ ] CloudWatch alarms configured
- [ ] GuardDuty enabled and findings reviewed
- [ ] Security Hub findings addressed

### AWS Config Rules (Automated)

**Active Rules:**

- `s3-bucket-public-read-prohibited`
- `s3-bucket-ssl-requests-only`
- `iam-root-access-key-check`
- `iam-user-mfa-enabled`
- `rds-storage-encrypted`
- `encrypted-volumes`
- `cloudtrail-enabled`

---

## External Attack Surface Scanning

### Monthly External Scan

**Schedule:** First Sunday of each month at 3:00 AM UTC

**Scope:**

- Primary domain (halogate.io)
- Application endpoints (app.halogate.io)
- API endpoints
- Any public-facing services

**Scan Types:**

1. Port scanning (limited, authorized)
2. Service enumeration
3. Common vulnerability checks (Nuclei templates)
4. HTTP security headers check
5. DNS configuration review

**Safe Harbor:**

- Scans performed from authorized IP addresses only
- Rate-limited to prevent service impact
- No exploitation attempts
- Findings documented and remediated

### Security Headers Check

**Required Headers:**
| Header | Required Value | Purpose |
|--------|----------------|---------|
| Strict-Transport-Security | max-age=31536000; includeSubDomains | HSTS |
| X-Content-Type-Options | nosniff | MIME sniffing prevention |
| X-Frame-Options | DENY or SAMEORIGIN | Clickjacking prevention |
| Content-Security-Policy | Appropriate policy | XSS prevention |
| X-XSS-Protection | 0 (CSP preferred) | Legacy XSS protection |
| Referrer-Policy | strict-origin-when-cross-origin | Referrer control |
| Permissions-Policy | Appropriate policy | Feature control |

---

## Vulnerability Management Workflow

### Discovery to Remediation

```
┌─────────────────────────────────────────────────────────────────┐
│                    VULNERABILITY LIFECYCLE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐  │
│  │ DISCOVER │───▶│ CLASSIFY │───▶│PRIORITIZE│───▶│REMEDIATE │  │
│  │          │    │          │    │          │    │          │  │
│  │ • Scan   │    │ • CVSS   │    │ • SLA    │    │ • Fix    │  │
│  │ • Audit  │    │ • Impact │    │ • Risk   │    │ • Test   │  │
│  │ • Review │    │ • Exploit│    │ • Assets │    │ • Deploy │  │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘  │
│        │                                               │        │
│        │         ┌──────────┐    ┌──────────┐         │        │
│        └────────▶│  VERIFY  │───▶│  CLOSE   │◀────────┘        │
│                  │          │    │          │                   │
│                  │ • Rescan │    │ • Document│                  │
│                  │ • Confirm│    │ • Report │                   │
│                  └──────────┘    └──────────┘                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Vulnerability Ticket Template

```markdown
## Vulnerability Report

**ID:** VULN-2026-XXX
**Discovered:** [Date]
**Source:** [Scan type/tool]
**Severity:** [Critical/High/Medium/Low]
**CVSS Score:** [0.0-10.0]
**SLA Deadline:** [Date based on severity]

### Affected Component

- Component: [Package/Service/Configuration]
- Version: [Current version]
- Location: [File path/Service name]

### Description

[Detailed description of vulnerability]

### Impact

[Potential impact if exploited]

### Remediation

- [ ] [Step 1]
- [ ] [Step 2]
- [ ] [Step 3]

### Verification

- [ ] Remediation applied
- [ ] Rescan confirms fix
- [ ] No regression introduced

### References

- CVE: [CVE-XXXX-XXXXX]
- Advisory: [Link]
- Fix documentation: [Link]
```

---

## Reporting and Metrics

### Weekly Vulnerability Report

**Generated:** Every Monday
**Recipients:** Engineering team, CEO

**Contents:**

1. Executive Summary
   - New vulnerabilities this week
   - Vulnerabilities remediated
   - Outstanding by severity
   - SLA compliance percentage

2. Detailed Findings
   - New Critical/High (immediate attention)
   - Aging vulnerabilities (SLA risk)
   - Trend analysis (improving/declining)

3. Recommendations
   - Priority remediation items
   - Process improvements

### Monthly Security Metrics Dashboard

| Metric                            | Target | Current | Trend |
| --------------------------------- | ------ | ------- | ----- |
| Critical vulns open >24h          | 0      | -       | -     |
| High vulns open >7d               | 0      | -       | -     |
| Medium vulns open >30d            | <5     | -       | -     |
| Mean time to remediate (Critical) | <24h   | -       | -     |
| Mean time to remediate (High)     | <5d    | -       | -     |
| Dependency scan coverage          | 100%   | -       | -     |
| SSL grade                         | A+     | -       | -     |

---

## Evidence for SOC 2 Audits

### Documentation to Provide

1. Scanning tool configurations
2. Scan schedules and execution logs
3. Vulnerability reports (weekly/monthly)
4. Remediation records with timestamps
5. SLA compliance metrics
6. Exception approvals (if any)
7. Trend analysis over audit period

### Sample Evidence Package

```
/evidence/vulnerability-scanning/
├── configurations/
│   ├── ci-cd-security-config.yaml
│   ├── eslint-security-rules.json
│   └── aws-config-rules.json
├── scan-results/
│   ├── 2026-01-dependency-audit.json
│   ├── 2026-01-ssl-scan.pdf
│   ├── 2026-01-cloud-review.pdf
│   └── 2026-01-external-scan.pdf
├── remediation/
│   ├── vuln-tickets-closed.csv
│   ├── sla-compliance-report.pdf
│   └── exception-approvals/
├── metrics/
│   ├── monthly-dashboard-jan.pdf
│   ├── monthly-dashboard-feb.pdf
│   └── trend-analysis-q1.pdf
└── process-docs/
    └── vulnerability-management-sop.pdf
```

---

## Exception Process

### When Exceptions Are Allowed

- False positive confirmed by analysis
- Compensating control in place
- Fix causes breaking change requiring delay
- Vendor patch not yet available

### Exception Request Template

```markdown
## Vulnerability Exception Request

**Vulnerability ID:** VULN-2026-XXX
**Requested By:** [Name]
**Date:** [Date]
**Requested Duration:** [Days/Until patch available]

### Justification

[Detailed reason why remediation cannot occur within SLA]

### Compensating Controls

[Controls in place to reduce risk]

### Risk Acceptance

[Residual risk after compensating controls]

### Approval

- [ ] Security Lead approval
- [ ] CEO approval (for Critical/High)

**Approved By:** ********\_********
**Approval Date:** ********\_********
**Review Date:** ********\_********
```

---

## Document Control

| Version | Date             | Author            | Changes         |
| ------- | ---------------- | ----------------- | --------------- |
| 1.0     | February 5, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review:** May 2026
