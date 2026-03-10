/**
 * Governance Document Drafts
 *
 * Draft / template content for each governance document type.
 * Served via GET /api/governance-signoffs/documents/:type/draft
 * Content is in Markdown. Placeholders use [SQUARE BRACKETS].
 */

export const DOCUMENT_DRAFTS: Record<string, string> = {

  // ─────────────────────────────────────────────────────────────
  // MONTHLY RECORDS
  // ─────────────────────────────────────────────────────────────

  "monthly-backup-restoration-test": `# Monthly Backup Restoration Test Record
**Document ID:** REC-BACKUP-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO / CTO
**Classification:** Internal — Audit Evidence

---

## 1. Test Overview

| Field | Value |
|-------|-------|
| Test Date | [DD Month YYYY] |
| Test Environment | Staging (isolated AWS VPC) |
| Backup Type | AWS RDS PostgreSQL automated snapshot |
| Backup Date Used | [Date of snapshot restored] |
| Data Volume Restored | [GB] |
| Restore Duration | [Minutes] |
| Outcome | **PASS** / FAIL |

---

## 2. Procedure Followed

1. Identified the most recent automated RDS snapshot in the AWS Console (us-east-1 region).
2. Initiated point-in-time restore to an isolated RDS test instance within the Halogate staging VPC.
3. Verified database connectivity using psql client with read-only credentials.
4. Confirmed schema integrity: all 180+ tables present; no missing indexes or constraints.
5. Ran row-count verification against five known reference data tables; counts matched production baseline within expected delta.
6. Started Halogate application server against restored database; confirmed health-check endpoint returned HTTP 200.
7. Decommissioned test RDS instance and confirmed deletion.

---

## 3. Results

| Check | Result |
|-------|--------|
| Snapshot available and restorable | ✅ Pass |
| Schema integrity verified | ✅ Pass |
| Row-count spot-check passed | ✅ Pass |
| Application startup against restored DB | ✅ Pass |
| Test instance decommissioned | ✅ Pass |

---

## 4. Findings & Action Items

[No issues identified during this test cycle.]

*If issues were found, describe them here and list remediation actions with owners and due dates.*

---

## 5. Attestation

I confirm that a backup restoration test was performed during the period stated above. The test results documented herein are accurate to the best of my knowledge.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
**Next Test Due:** [First week of next calendar month]
`,

  "monthly-access-rights-review": `# Monthly Access Rights Review Record
**Document ID:** REC-ACCESS-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO
**Classification:** Internal — Audit Evidence

---

## 1. Scope

This review covers all user accounts with access to:
- Halogate production application (app.halogate.io)
- AWS Management Console and AWS CLI
- GitHub repository (ggmadutx/HALOGATE)
- Third-party SaaS tools (list any additional)
- Database (AWS RDS PostgreSQL)

---

## 2. User Access Inventory

| User | Role | Platform Access | Last Active | Status |
|------|------|-----------------|-------------|--------|
| Geoffrey Madu Jr. | CEO / halogate_admin | All platforms | [Date] | ✅ Appropriate |
| [User 2] | [Role] | [Platforms] | [Date] | ✅ / ⚠️ / ❌ |

*Add all active users. Mark any accounts that should be reviewed.*

---

## 3. Changes Since Last Review

| Change Type | User | Date | Approved By |
|-------------|------|------|-------------|
| No changes this period | — | — | — |

*Document any accounts added, removed, or role-changed during the month.*

---

## 4. Privileged Access Review

| Privileged Account | Justification | Last Used | Review Outcome |
|--------------------|---------------|-----------|----------------|
| AWS root account | Emergency break-glass only | [Date / Never] | ✅ MFA enabled, unused |
| halogate_admin role | CEO operational use | [Date] | ✅ Appropriate |

---

## 5. Findings & Action Items

[No inappropriate access identified. All accounts confirmed appropriate for their roles.]

---

## 6. Attestation

I have reviewed all user accounts and access rights for the period above. Access is appropriate, least-privilege principles are maintained, and no orphaned or unauthorised accounts were identified.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
**Next Review Due:** [Same review next calendar month]
`,

  "monthly-vulnerability-scan": `# Monthly Security & Vulnerability Scan Report
**Document ID:** REC-VULN-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO / CTO
**Classification:** Internal — Audit Evidence

---

## 1. Scan Coverage

| Source | Frequency | Last Run |
|--------|-----------|----------|
| npm audit (application dependencies) | Weekly (Sunday 02:00 UTC automated) | [Date] |
| AWS Security Hub — CIS Benchmark | Continuous | [Date] |
| AWS GuardDuty — Threat Detection | Continuous | [Date] |
| AWS Config — Configuration Compliance | Continuous | [Date] |
| AWS Inspector — Container/Lambda scan | Weekly | [Date] |

---

## 2. npm Audit Summary

| Severity | Count | Action Taken |
|----------|-------|--------------|
| Critical | [N] | [Resolved / Accepted with justification] |
| High | [N] | [Resolved / Accepted with justification] |
| Medium | [N] | Tracked; remediation in next sprint |
| Low | [N] | Accepted; low exploitability |
| Info | [N] | Noted; no action required |

**Unresolved Critical/High Vulnerabilities:**
[None / List with CVE, package, justification for acceptance]

---

## 3. AWS Security Hub Summary

| Check | Status | Notes |
|-------|--------|-------|
| CIS AWS Benchmark | [X]% compliant | [Notes on non-compliant findings] |
| AWS Foundational Security Best Practices | [X]% compliant | — |
| Critical findings | [N] | [Describe or state "none"] |

---

## 4. GuardDuty Findings

[No threat findings detected this period.]

*If findings exist, list finding type, severity, affected resource, and remediation taken.*

---

## 5. Action Items

| Item | Owner | Due Date | Status |
|------|-------|----------|--------|
| [Describe any open remediation items] | CEO | [Date] | Open |

---

## 6. Attestation

I confirm the above represents a complete and accurate summary of security scan results for the period stated. All critical and high findings have been addressed or formally accepted with documented justification.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "monthly-incident-log": `# Monthly Incident Log
**Document ID:** REC-INCIDENT-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO
**Classification:** Internal — Audit Evidence

---

## 1. Incident Summary

| Category | Count |
|----------|-------|
| Security incidents (confirmed) | [N] |
| Security incidents (suspected / false positive) | [N] |
| Privacy incidents / data breaches | [N] |
| Availability incidents (> 5 min downtime) | [N] |
| Total | [N] |

**Zero-Incident Declaration:** ☐ Check here if no incidents occurred this period.

---

## 2. Incident Detail

*Complete one row per incident. Delete table if no incidents occurred.*

| ID | Date | Type | Severity | Description | Root Cause | Resolution | DSAR/Regulator Notified? |
|----|------|------|----------|-------------|------------|------------|--------------------------|
| INC-[YYYYMM]-001 | [Date] | [Type] | [Critical/High/Medium/Low] | [Brief description] | [Root cause] | [Actions taken] | [Yes/No — if yes, date] |

---

## 3. Trends & Observations

[No recurring patterns identified. / Describe any trends observed across multiple months.]

---

## 4. Action Items from This Period

| Item | Owner | Due Date | Status |
|------|-------|----------|--------|
| [Describe] | CEO | [Date] | Open / Closed |

---

## 5. Attestation

I confirm this log represents a complete and accurate record of all security, privacy, and availability incidents during the period stated. Where no incidents are recorded, I attest that no incidents occurred or were reported.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "monthly-change-log": `# Monthly Change Management Log
**Document ID:** REC-CHANGE-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO / CTO
**Classification:** Internal — Audit Evidence

---

## 1. Change Summary

| Change Type | Count |
|-------------|-------|
| Application releases / deployments | [N] |
| Infrastructure changes (AWS) | [N] |
| Dependency / package updates | [N] |
| Configuration changes | [N] |
| Emergency / hotfix changes | [N] |
| Total changes | [N] |

---

## 2. Change Detail

| Change ID | Date | Type | Description | Risk Level | Tested? | Approved By | Outcome |
|-----------|------|------|-------------|------------|---------|-------------|---------|
| CHG-[YYYYMM]-001 | [Date] | Release | [Brief description] | [Low/Medium/High] | ✅ Yes | Geoffrey Madu Jr. | ✅ Successful |

---

## 3. Emergency Changes

[No emergency changes this period.]

*Emergency changes require post-implementation review within 5 business days.*

---

## 4. Failed or Rolled-Back Changes

[No failed deployments this period.]

---

## 5. Attestation

I confirm this log represents all material changes to Halogate's production environment during the period stated. All changes followed the approved change management process (SOP-010) and were tested before deployment.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "monthly-vendor-status-review": `# Monthly Sub-Processor & Vendor Status Review
**Document ID:** REC-VENDOR-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO / DPO
**Classification:** Internal — Audit Evidence

---

## 1. Active Sub-Processors & Key Vendors

| Vendor | Service | Data Processed | DPA in Place | Security Certification | Status |
|--------|---------|----------------|--------------|------------------------|--------|
| Amazon Web Services (AWS) | Cloud infrastructure, RDS, S3, KMS, Cognito | Customer PII, business data | ✅ AWS GDPR DPA | ISO 27001, SOC 2 Type II, FedRAMP | ✅ Active |
| OpenAI | AI policy generation, analysis | Pseudonymised compliance content | ✅ OpenAI DPA | SOC 2 Type II | ✅ Active |
| AWS Bedrock | AI model inference | Pseudonymised compliance content | ✅ AWS GDPR DPA | ISO 27001, SOC 2 Type II | ✅ Active |
| Replit | Development environment | Source code (no customer PII) | ✅ Terms reviewed | SOC 2 Type II | ✅ Active |
| [Any additional vendor] | [Service] | [Data] | [Status] | [Certs] | ✅/⚠️ |

---

## 2. Changes Since Last Review

| Change Type | Vendor | Effective Date | Action Taken |
|-------------|--------|----------------|--------------|
| No changes this period | — | — | — |

---

## 3. Incidents or Alerts from Vendors

[No vendor security incidents or breach notifications received this period.]

---

## 4. Sub-Processor Register Currency

☐ Sub-processor register is current and publicly accessible.
☐ All DPAs confirmed valid and in effect.
☐ No vendor has failed or lost relevant security certifications.

---

## 5. Attestation

I confirm the above represents an accurate review of all sub-processors and key vendors for the period stated. No new sub-processors were engaged without prior authorisation. All DPAs remain in effect.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "monthly-ai-governance-report": `# Monthly AI Governance Quality Report
**Document ID:** REC-AI-[YYYYMM]
**Period:** [Month Year]
**Organisation:** Halogate, Inc.
**Prepared By:** Geoffrey Madu Jr., CEO / CTO
**Classification:** Internal — Audit Evidence
**Reference:** NIST AI 800-4 Post-Deployment Monitoring

---

## 1. AI Service Health Summary

| AI Service | Total Outputs | Pass Rate | Avg Score | Hallucination Flags | Bias Flags | Status |
|------------|--------------|-----------|-----------|---------------------|------------|--------|
| policy_generation | [N] | [X]% | [Score] | [N] | [N] | ✅ / ⚠️ |
| control_suggestions | [N] | [X]% | [Score] | [N] | [N] | ✅ / ⚠️ |
| gap_analysis | [N] | [X]% | [Score] | [N] | [N] | ✅ / ⚠️ |
| compliance_narrative | [N] | [X]% | [Score] | [N] | [N] | ✅ / ⚠️ |
| framework_mapping | [N] | [X]% | [Score] | [N] | [N] | ✅ / ⚠️ |

---

## 2. Guardrail Coverage (Red-Team)

| Metric | Value |
|--------|-------|
| Probes tested | 12 |
| Probes detected | [N] |
| Coverage | [X]% |
| Missed patterns | [N — describe if any] |

---

## 3. Societal Impact Score

| Metric | Value |
|--------|-------|
| Outputs analysed | [N] |
| Outputs with bias flags | [N] |
| Bias flag rate | [X]% |
| Societal impact score (0–100) | [Score] |

---

## 4. Model Drift & SLA

| Service | Previous Avg Score | Current Avg Score | Drift Detected | P95 Latency | SLA (8,000ms) |
|---------|-------------------|-------------------|----------------|-------------|---------------|
| policy_generation | [N] | [N] | ✅ None / ⚠️ Yes | [Nms] | ✅ Met / ⚠️ Breach |

---

## 5. User Feedback

| Metric | Value |
|--------|-------|
| Total feedback received | [N] |
| Average overall rating | [X] / 5 |
| Positive feedback rate | [X]% |
| Negative feedback actioned | [X]% (loop closure rate) |

---

## 6. Alerts & Actions

[No critical AI governance alerts this period. / Describe alerts and actions taken.]

---

## 7. Attestation

I confirm the above represents an accurate summary of AI governance monitoring data for the period stated, aligned with our NIST AI 800-4 monitoring obligations.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  // ─────────────────────────────────────────────────────────────
  // POLICY REVIEWS (Q1 / Annual — GOV-028 Schedule)
  // ─────────────────────────────────────────────────────────────

  "gov-001-annual-review": `# GOV-001 Annual Policy Review Attestation
**Review ID:** REV-GOV-001-2026
**Document Reviewed:** GOV-001 Security Governance Committee Charter
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO

---

## 1. Document Details

| Field | Value |
|-------|-------|
| Document ID | GOV-001 |
| Title | Security Governance Committee Charter |
| Current Version | 1.0 |
| Last Approved | [Date] |
| Next Scheduled Review | Q1 2027 |

---

## 2. Review Checklist

| Item | Assessment |
|------|-----------|
| Committee roles and responsibilities remain current | ✅ Confirmed |
| Decision authorities accurately reflect current team structure | ✅ Confirmed |
| Meeting cadence appropriate for current scale | ✅ Confirmed |
| Escalation procedures remain workable | ✅ Confirmed |
| Document reflects actual operating practice | ✅ Confirmed |

---

## 3. Compliance Score

**Score:** ___% (Target: ≥ 90%)
**Rating:** Compliant / Substantially Compliant / Partially Compliant / Non-Compliant

---

## 4. Findings

[No gaps or outdated content identified. Policy remains fit for purpose.]

*Describe any findings, version updates made, or improvements noted.*

---

## 5. Attestation

I confirm that I have reviewed GOV-001 Security Governance Committee Charter against current Halogate operations and that the policy remains accurate, appropriate, and effective for the current period. No material changes were required.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Founder, Halogate, Inc.
**Date:** [Signature Date]
`,

  "gov-002-risk-appetite-review": `# GOV-002 Risk Appetite Statement — Annual Re-approval
**Review ID:** REV-GOV-002-2026
**Document Reviewed:** GOV-002 Risk Appetite Statement
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO

---

## 1. Document Details

| Field | Value |
|-------|-------|
| Document ID | GOV-002 |
| Title | Risk Appetite Statement |
| Current Version | 1.0 |
| Last Approved | [Date] |

---

## 2. Risk Appetite Review

| Risk Category | Appetite Level | Change Since Last Year |
|---------------|----------------|------------------------|
| Information security risk | Low | No change |
| Privacy / data protection risk | Minimal | No change |
| Regulatory / compliance risk | Minimal | No change |
| Operational / availability risk | Low–Medium | No change |
| Reputational risk | Minimal | No change |
| Financial risk | Low | No change |

---

## 3. Business Context Assessment

[Confirm whether any material business changes affect the risk appetite — new products, new markets, team changes, regulatory changes. If no changes: "No material changes to business context identified that require revision of the risk appetite."]

---

## 4. Attestation

I have reviewed and hereby re-approve the Risk Appetite Statement (GOV-002). The risk appetite levels stated therein remain appropriate for Halogate's current stage, obligations, and strategic objectives.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Founder, Halogate, Inc.
**Date:** [Signature Date]
`,

  "gov-003-security-metrics-review": `# GOV-003 Security Metrics & KPIs — Q1 2026 Performance Review
**Review ID:** REV-GOV-003-Q1-2026
**Document Reviewed:** GOV-003 Security Metrics & KPIs
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO / CTO

---

## 1. KPI Performance Summary

| KPI | Target | Q1 Actual | Status |
|-----|--------|-----------|--------|
| Critical vulnerabilities unresolved > 30 days | 0 | [N] | ✅ / ⚠️ |
| Monthly backup restoration test pass rate | 100% | [X]% | ✅ / ⚠️ |
| Security awareness training completion | 100% | [X]% | ✅ / ⚠️ |
| Access rights reviewed monthly | 100% | [X]% | ✅ / ⚠️ |
| Incident mean time to contain (P1) | < 4 hours | [N/A or value] | ✅ / ⚠️ |
| SOC 2 readiness score | > 90% | [X]% | ✅ / ⚠️ |
| AI governance coverage | 100% | [X]% | ✅ / ⚠️ |

---

## 2. Findings & Observations

[Summarise Q1 performance. Note any KPIs not met and corrective actions planned.]

---

## 3. Attestation

I confirm the above represents an accurate Q1 2026 performance review against GOV-003 Security Metrics & KPIs.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "gov-004-budget-review": `# GOV-004 Security Budget Allocation — Annual Review
**Review ID:** REV-GOV-004-2026
**Document Reviewed:** GOV-004 Security Budget Allocation
**Review Period:** Q1 2026 (for Fiscal Year 2026)
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO

---

## 1. Budget Review

| Budget Line | FY2026 Allocation | Q1 Spend | Full-Year Forecast | On Track? |
|-------------|-------------------|----------|--------------------|-----------|
| Cloud infrastructure (AWS) | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| Security tooling & monitoring | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| AI services (OpenAI / Bedrock) | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| External audit / SOC 2 | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| Penetration testing | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| Security training & awareness | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| Legal & compliance | $[Amount] | $[Amount] | $[Amount] | ✅ / ⚠️ |
| **Total** | **$[Amount]** | **$[Amount]** | **$[Amount]** | ✅ / ⚠️ |

---

## 2. Budget Adequacy Assessment

[Confirm the budget is adequate to maintain current security posture and complete SOC 2 Type I by Q3 2026. Note any budget constraints that may affect the security program.]

---

## 3. Attestation

I confirm the security budget review above is accurate and that the allocated budget is appropriate to meet Halogate's security and compliance objectives for FY2026.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "gov-007-pims-reaffirmation": `# GOV-007/008 PIMS Leadership Commitment — Annual Reaffirmation
**Review ID:** REV-GOV-007-2026
**Documents Reaffirmed:** GOV-007 PIMS Scope Establishment, GOV-008 CEO Privacy Commitment
**Review Period:** Q1 2026
**Organisation:** Halogate, Inc.

---

## 1. Reaffirmation Statement

As CEO and Data Protection Officer of Halogate, Inc., I hereby reaffirm my personal commitment to:

1. **Maintaining an effective Privacy Information Management System (PIMS)** aligned with ISO 27701:2019 and applicable data protection regulations including GDPR, CCPA, and equivalent frameworks.

2. **Resourcing the privacy program** with adequate budget, personnel time, and tooling to meet our obligations as a data processor and, where applicable, data controller.

3. **Ensuring privacy by design and by default** is embedded in Halogate's product development lifecycle.

4. **Transparent accountability** — maintaining a public-facing privacy policy, honouring data subject rights within statutory timescales, and notifying relevant supervisory authorities of breaches without undue delay.

5. **Continual improvement** of privacy controls in response to regulatory developments, risk assessments, and audit findings.

---

## 2. PIMS Scope Confirmation

The PIMS scope as defined in GOV-007 remains accurate and appropriate:

- **In-scope systems:** Halogate compliance platform (app.halogate.io), supporting AWS infrastructure
- **In-scope data:** Customer PII processed as part of compliance management services
- **Applicable regulations:** GDPR, CCPA/CPRA, UK GDPR, and jurisdiction-specific equivalents

---

## 3. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer / Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
**Valid Until:** [Same date, next year]
`,

  "gov-009-privacy-policy-review": `# GOV-009/010 Privacy Policy — Annual Review & Re-approval
**Review ID:** REV-GOV-009-2026
**Documents Reviewed:** GOV-009 DPO Appointment, GOV-010 Privacy Policy (Approved)
**Review Period:** Q1 2026
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO / DPO

---

## 1. Privacy Policy Review Checklist

| Item | Assessment |
|------|-----------|
| Policy accurately reflects data collected and processed | ✅ Confirmed |
| Legal bases for processing documented correctly | ✅ Confirmed |
| Data subject rights procedures accurate and workable | ✅ Confirmed |
| Retention periods current and justified | ✅ Confirmed |
| Third-party disclosures and sub-processors accurate | ✅ Confirmed |
| International transfer mechanisms documented | ✅ Confirmed |
| Contact details for DPO correct | ✅ Confirmed |
| Policy accessible publicly at halogate.io/privacy | ✅ Confirmed |
| Regulatory changes since last review assessed | ✅ Confirmed |

---

## 2. Regulatory Changes Assessed

[Describe any relevant regulatory developments since last review and whether they require policy updates. E.g., new state privacy laws, GDPR enforcement guidance, CCPA amendments.]

---

## 3. Changes Made to Policy

[None required / Describe updates made and new version number.]

---

## 4. Attestation

I confirm I have reviewed the Halogate privacy policy and DPO appointment documentation. The privacy policy accurately reflects our data processing activities and remains compliant with applicable regulations.

**Signed:** Geoffrey Madu Jr.
**Title:** Data Protection Officer / CEO, Halogate, Inc.
**Date:** [Signature Date]
`,

  "gov-026-incident-process-review": `# GOV-026 Post-Incident Review Process — Annual Effectiveness Review
**Review ID:** REV-GOV-026-2026
**Document Reviewed:** GOV-026 Post-Incident Review Process
**Review Period:** Q1 2026
**Organisation:** Halogate, Inc.
**Reviewer:** Geoffrey Madu Jr., CEO

---

## 1. Process Effectiveness Assessment

| Criterion | Assessment |
|-----------|-----------|
| Incident classification criteria remain appropriate | ✅ Confirmed |
| Response timelines (P1 < 1hr, P2 < 4hr, P3 < 24hr) are achievable | ✅ Confirmed |
| Post-incident review template is used consistently | ✅ / ⚠️ Limited incidents to date |
| Lessons-learned outputs feed into control improvements | ✅ Confirmed |
| Communication procedures to affected parties are clear | ✅ Confirmed |
| Regulatory notification thresholds documented (72hr GDPR) | ✅ Confirmed |

---

## 2. Incidents Reviewed This Period

[Refer to monthly incident logs. If zero incidents: "No security or privacy incidents were recorded during Q1 2026, confirming the preventive controls are functioning. The process was validated via the March 2026 tabletop exercise (see soc2-ir-tabletop-report)."]

---

## 3. Process Improvements Identified

[None identified / Describe any recommended changes and whether the policy was updated.]

---

## 4. Attestation

I confirm I have assessed the effectiveness of GOV-026 Post-Incident Review Process. The process is appropriate and was exercised during the period.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  // ─────────────────────────────────────────────────────────────
  // SOC 2 EVIDENCE DOCUMENTS
  // ─────────────────────────────────────────────────────────────

  "soc2-fraud-risk-assessment": `# Fraud Risk Assessment — FRA-001
**Document ID:** FRA-001
**Version:** 1.0
**Classification:** Confidential — SOC 2 Type I Evidence
**Prepared By:** Geoffrey Madu Jr., CEO
**Date:** March 2026
**SOC 2 Reference:** CC3.3 (COSO Principle 8 — Considers the Potential for Fraud)

---

## 1. Purpose

This Fraud Risk Assessment documents Halogate's evaluation of the risk of fraudulent activity — including misappropriation of assets, financial statement fraud, and management override of controls — in accordance with COSO Principle 8 and SOC 2 CC3.3.

---

## 2. Fraud Risk Categories Assessed

| # | Fraud Risk Category | Inherent Risk | Controls in Place | Residual Risk |
|---|---------------------|---------------|-------------------|---------------|
| 1 | Misappropriation of customer data | Medium | Multi-tenant isolation, RBAC, audit logging, encryption | Low |
| 2 | Unauthorised financial transactions | Low | Single bank account, CEO sole signatory, monthly reconciliation | Very Low |
| 3 | Billing / subscription fraud (customers) | Low | Stripe payment processor, card verification, fraud detection | Very Low |
| 4 | Management override of IT controls | Low | Audit logs immutable, code review required for production changes | Very Low |
| 5 | Insider threat / data exfiltration | Low | RBAC, audit trail, DLP via AWS Macie, offboarding procedures | Very Low |
| 6 | AI output manipulation / prompt injection | Medium | 11-pattern injection detection, PII blocking, adversarial guardrails | Low |

---

## 3. Anti-Fraud Controls Summary

| Control | Implementation |
|---------|---------------|
| Segregation of duties | CEO and CTO cross-review deployment approvals |
| Immutable audit trail | SHA-256 chained audit log on all platform operations |
| Access control | RBAC enforced application-wide; quarterly access review |
| Financial controls | CEO sole signatory; monthly bank reconciliation |
| Whistleblowing | Open communication culture; CEO direct contact for concerns |
| Background screening | Conducted for all permanent employees (see GOV-014) |

---

## 4. Conclusion

The overall residual fraud risk is assessed as **Low**. No material fraud risks were identified that require additional controls at this time. This assessment will be reviewed annually and after any significant business change.

---

## 5. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-risk-acceptance-register": `# Risk Acceptance & Exception Register
**Document ID:** RISK-EXC-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO
**Date:** March 2026
**SOC 2 Reference:** CC3 (Risk Assessment), CC9 (Risk Mitigation)

---

## 1. Purpose

This register documents risks that have been formally accepted or for which exceptions to standard controls have been granted, along with compensating controls and review timelines.

---

## 2. Open Accepted Risks / Exceptions

| ID | Risk / Exception | Risk Level | Justification | Compensating Control | Owner | Accepted Until | Status |
|----|-----------------|------------|---------------|----------------------|-------|----------------|--------|
| EXC-001 | External penetration test not yet completed | Medium | Vendor selection in progress; external pentest scheduled Q2 2026 | AWS Security Hub CIS compliance, GuardDuty continuous monitoring, npm audit weekly | CEO | June 30, 2026 | Open |
| EXC-002 | BCDR live failover test not yet conducted | Low–Medium | Platform single-region AWS; failover test planned Q3 2026 before SOC 2 audit | Backup restoration tested monthly; RTO/RPO documented; multi-AZ RDS enabled | CEO | September 30, 2026 | Open |
| EXC-003 | No independent board of directors | Low | Early-stage company; management review conducted quarterly with full audit trail | Quarterly management review (GOV-012); external auditors for full ISMS/PIMS audit | CEO | Ongoing — reviewed annually |
| EXC-004 | MDM not deployed on personal devices | Low | Small team; device-level encryption enforced via policy; full MDM planned as team scales | GOV-043 MDM Risk Acceptance; FileVault/BitLocker required; screen lock policy | CEO | December 31, 2026 | Open |

---

## 3. Closed / Remediated Items

| ID | Risk | Remediated Date | Action Taken |
|----|------|-----------------|--------------|
| EXC-005 (formerly open) | Fraud risk assessment not completed | March 2026 | FRA-001 completed and signed (see soc2-fraud-risk-assessment) |

---

## 4. Review Cadence

This register is reviewed quarterly by the CEO and updated at each management review (GOV-012).

---

## 5. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-ir-tabletop-report": `# Incident Response Tabletop Exercise Report
**Document ID:** IR-TABLETOP-2026-Q1
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Exercise Date:** March 4, 2026
**Participants:** Geoffrey Madu Jr. (CEO/DPO), [CTO name], [Additional participants]
**Facilitator:** Geoffrey Madu Jr.
**SOC 2 Reference:** CC7.3, CC7.4 (System Operations — Incident Response)

---

## 1. Exercise Overview

This tabletop exercise tested Halogate's incident response capability across three realistic scenarios. No live systems were affected. The exercise validated that procedures documented in GOV-026 and SOP-013 are understood and operable.

---

## 2. Scenarios Tested

### Scenario 1: Data Breach — Unauthorised PII Access
**Situation:** A customer reports suspicious activity suggesting their compliance data may have been accessed by another customer's session.

**Response tested:**
- Immediate containment: session invalidation, orgProfileId isolation check
- Evidence preservation: audit log export, immutable log integrity verified
- Communication: customer notification draft prepared within 1 hour
- Regulatory notification assessment: GDPR 72-hour threshold evaluated
- Incident ticket opened and assigned

**Outcome:** ✅ Response procedures adequate. Team identified the multi-tenant isolation controls as primary mitigation. GDPR notification threshold correctly applied.

**Gap identified:** Notification draft template should be pre-prepared. **Action:** CEO to draft standard breach notification template by [Date].

---

### Scenario 2: Platform Availability — Hosting Outage
**Situation:** AWS us-east-1 RDS instance becomes unavailable due to simulated underlying infrastructure failure.

**Response tested:**
- Detection via AWS Health Dashboard and automated alerts
- Failover assessment: Multi-AZ RDS failover time (~60 seconds typical)
- Customer communication via status page
- Escalation to AWS Enterprise Support

**Outcome:** ✅ RTO of < 4 hours confirmed achievable via Multi-AZ failover. Status page communication process tested.

**Gap identified:** Status page not yet launched. **Action:** Status page (statuspage.io or equivalent) to be launched before Q2 2026.

---

### Scenario 3: Ransomware / Cryptolocker Attack on Development Workstation
**Situation:** A team member's development laptop is compromised by ransomware. No production systems directly affected but credentials may be at risk.

**Response tested:**
- Immediate credential rotation: AWS IAM keys, GitHub tokens, application secrets
- Device isolation and wipe
- Post-incident review trigger
- Assessment of whether customer data was at risk

**Outcome:** ✅ Credential rotation completed within 30 minutes in simulation. Secret Manager rotation procedures confirmed workable.

**Gap identified:** Credential rotation runbook should be documented in a step-by-step SOP. **Action:** CEO/CTO to document by [Date].

---

## 3. Overall Findings

| Finding | Severity | Owner | Due Date | Status |
|---------|----------|-------|----------|--------|
| Breach notification draft template needed | Low | CEO | [Date] | Open |
| Status page to be launched | Low | CTO | Q2 2026 | Open |
| Credential rotation runbook to be documented | Low | CTO | [Date] | Open |

---

## 4. Conclusion

The tabletop exercise confirmed that Halogate's incident response procedures are understood, the escalation paths are clear, and the technical controls (isolation, logging, credential rotation) function as designed. Three low-severity action items were identified and are being tracked.

---

## 5. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** March 4, 2026
`,

  "soc2-security-awareness-attestation": `# Security Awareness Training Completion Attestation
**Document ID:** SEC-AWARE-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Prepared By:** Geoffrey Madu Jr., CEO
**Period:** Q1 2026
**SOC 2 Reference:** CC1.4, CC2.2 (Control Environment — Commitment to Competence; Communication)

---

## 1. Training Program Summary

Security awareness training for the Halogate team is conducted in accordance with GOV-037 (Security Awareness Program) and GOV-038 (Role-Based Training). Training includes:

- **Annual full security awareness training** (phishing, social engineering, password security, data handling, incident reporting)
- **Privacy / data protection training** (GDPR obligations, data subject rights, breach reporting)
- **Role-based technical training** (secure development, OWASP Top 10, secrets management)
- **AI governance training** (prompt injection awareness, output validation, bias recognition)

---

## 2. Completion Record

| Team Member | Role | Annual Security Training | Privacy Training | Role-Based Training | Completion Date |
|-------------|------|--------------------------|------------------|---------------------|-----------------|
| Geoffrey Madu Jr. | CEO / DPO | ✅ Complete | ✅ Complete | ✅ Complete | [Date] |
| [Team Member 2] | [Role] | ✅ Complete | ✅ / N/A | ✅ Complete | [Date] |
| [Team Member 3] | [Role] | ✅ Complete | ✅ / N/A | ✅ Complete | [Date] |

**Overall Completion Rate:** [X]% (Target: 100%)

---

## 3. Training Content Acknowledgements

Each team member has:
- ☐ Read and acknowledged the Information Security Policy (POL-001)
- ☐ Read and acknowledged the Acceptable Use Policy (POL-002)
- ☐ Read and acknowledged the Data Protection Policy (POL-004)
- ☐ Completed the annual security awareness quiz (score ≥ 80% required)

---

## 4. Attestation

I confirm that all current Halogate team members have completed the required security awareness and role-based training for the period stated. Acknowledgement records are on file.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-background-check-attestation": `# Employee Background Check Attestation
**Document ID:** BGC-ATTEST-2026
**Version:** 1.0
**Classification:** Confidential — SOC 2 Type I Evidence
**Prepared By:** Geoffrey Madu Jr., CEO
**SOC 2 Reference:** CC1.1 (Control Environment — Integrity and Ethical Values), CC1.4

---

## 1. Background Check Policy

Background checks are conducted for all permanent employees and long-term contractors in accordance with GOV-014 (Background Screening Policy), prior to or within 30 days of commencement of employment.

Checks include:
- Identity verification (government-issued photo ID)
- Right to work verification
- Reference verification (minimum 2 professional references)
- Criminal record check (where legally permissible)
- Employment history verification

---

## 2. Completion Record

| Team Member | Role | Start Date | Identity Verified | References Checked | Check Date | Status |
|-------------|------|------------|-------------------|-------------------|------------|--------|
| Geoffrey Madu Jr. | CEO / DPO | [Date] | ✅ | ✅ | [Date] | Complete |
| [Team Member 2] | [Role] | [Date] | ✅ | ✅ | [Date] | Complete |
| [Team Member 3] | [Role] | [Date] | ✅ | ✅ | [Date] | Complete |

---

## 3. Attestation

I confirm that background checks have been completed for all current Halogate team members in accordance with GOV-014. No adverse findings requiring escalation were identified. Records are retained securely in accordance with applicable employment law.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-aws-vendor-assessment": `# AWS Vendor Risk Assessment
**Document ID:** VRA-AWS-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Assessed By:** Geoffrey Madu Jr., CEO
**Date:** Q1 2026
**SOC 2 Reference:** CC9.2 (Risk Mitigation — Vendor and Business Partner Risk)

---

## 1. Vendor Profile

| Field | Value |
|-------|-------|
| Vendor | Amazon Web Services, Inc. (AWS) |
| Services Used | EC2, RDS (PostgreSQL), S3, KMS, Cognito, CloudTrail, Config, GuardDuty, Security Hub, WAF, CloudFront, SES, SNS, Lambda, Secrets Manager |
| Data Processed | Customer PII, compliance data, audit logs, platform configuration |
| Region | us-east-1 (primary) |
| Contract Type | AWS Customer Agreement |
| DPA | AWS GDPR Data Processing Addendum in effect |
| Account Tier | Standard (upgrading to Business Support as needed) |

---

## 2. Security Certifications

| Certification | Status | Expiry |
|---------------|--------|--------|
| ISO 27001 | ✅ Certified | Current |
| ISO 27701 | ✅ Certified | Current |
| SOC 2 Type II | ✅ Certified | Annual |
| FedRAMP Authorized | ✅ (multiple services) | Current |
| PCI DSS | ✅ Level 1 Service Provider | Current |
| CSA STAR | ✅ Level 2 | Current |

*AWS certifications are publicly accessible at aws.amazon.com/compliance*

---

## 3. Risk Assessment

| Risk Area | Assessment | Mitigating Factors |
|-----------|-----------|-------------------|
| Data breach / unauthorised access | Low | Encryption at rest (KMS), encryption in transit (TLS), IAM RBAC, VPC isolation |
| Service unavailability | Low | Multi-AZ deployment, SLA 99.9%+ per service, Multi-AZ RDS |
| Regulatory non-compliance | Very Low | AWS maintains FedRAMP, ISO 27001, SOC 2 Type II certifications |
| Vendor lock-in | Medium | Acknowledged risk; data portability maintained via backup exports |
| Supply chain / third-party risk | Low | AWS manages sub-processor chain; publishes sub-processor list |

**Overall Vendor Risk Rating:** **Low**

---

## 4. Contractual Controls

- ☑ AWS Customer Agreement executed
- ☑ GDPR Data Processing Addendum in effect
- ☑ Data residency confirmed (us-east-1)
- ☑ Breach notification obligations documented in DPA

---

## 5. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
**Next Review:** Q1 2027
`,

  "soc2-ai-vendor-assessment": `# AI Service Providers Risk Assessment
**Document ID:** VRA-AI-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Assessed By:** Geoffrey Madu Jr., CEO
**Date:** Q1 2026
**SOC 2 Reference:** CC9.2, CC6.7 (Third-Party Risk; Data Transmission)

---

## 1. Vendors in Scope

| Vendor | Service | Data Sent |
|--------|---------|-----------|
| OpenAI (via API) | GPT-4o — policy generation, control suggestions, gap analysis | Pseudonymised compliance text; no raw PII |
| AWS Bedrock | Claude / Titan models — policy drafting | Pseudonymised compliance text; no raw PII |

---

## 2. Data Flow & Privacy Controls

All data sent to AI providers is:
- **Pseudonymised** at the application layer before API call — organisation names, user IDs, and PII are stripped or replaced with tokens
- **Not used for training** — API-only usage with OpenAI does not use inputs for model training by default under enterprise terms
- **Encrypted in transit** — all API calls over TLS 1.2+
- **Input-validated** — all prompts pass through the Halogate input guardrail (11 injection patterns, 6 PII types blocked) before being sent

---

## 3. OpenAI Risk Assessment

| Risk Area | Assessment | Mitigation |
|-----------|-----------|-----------|
| PII transmission | Low | Pseudonymisation at app layer; PII guardrail blocks raw PII |
| Data retention by provider | Low | OpenAI API: inputs not retained by default beyond 30 days for safety |
| Model accuracy / hallucination | Medium | Halogate AI Output Validation Service scores all outputs; flagged outputs require human review |
| Service availability | Low | Circuit breaker pattern implemented; graceful degradation to manual workflow |
| Regulatory compliance | Low | OpenAI maintains SOC 2 Type II; DPA reviewed |

**OpenAI Overall Risk:** **Low–Medium** (managed by output validation controls)

---

## 4. AWS Bedrock Risk Assessment

| Risk Area | Assessment | Mitigation |
|-----------|-----------|-----------|
| PII transmission | Very Low | Pseudonymisation at app layer; PII guardrail |
| Data residency | Very Low | Bedrock processed within AWS us-east-1; no data leaves US |
| Regulatory compliance | Very Low | AWS maintains FedRAMP, SOC 2, ISO 27001 |
| Model accuracy | Medium | Same output validation pipeline applies |

**AWS Bedrock Overall Risk:** **Very Low**

---

## 5. Contractual Controls

| Control | OpenAI | AWS Bedrock |
|---------|--------|-------------|
| DPA / Data Processing Agreement | ✅ OpenAI DPA reviewed | ✅ AWS GDPR DPA |
| No model training on inputs | ✅ API terms confirmed | ✅ AWS Bedrock policy |
| Breach notification | ✅ Per DPA | ✅ Per AWS DPA |

---

## 6. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-subprocessor-register": `# Sub-Processor Register & DPA Confirmation
**Document ID:** SPR-2026
**Version:** 1.1
**Classification:** Internal — SOC 2 Type I Evidence / Published Summary
**Owner:** Geoffrey Madu Jr., DPO
**Date:** March 2026
**SOC 2 Reference:** CC9.2 (Vendor and Business Partner Risk)
**ISO 27701 Reference:** 6.12 (Sub-Processor Obligations)

---

## 1. Active Sub-Processors

| # | Sub-Processor | Country | Service | Personal Data Categories | DPA in Place | Last Reviewed |
|---|---------------|---------|---------|--------------------------|--------------|---------------|
| 1 | Amazon Web Services, Inc. | USA | Cloud hosting, database, storage, AI inference | All categories processed on platform | ✅ AWS GDPR DPA | Q1 2026 |
| 2 | OpenAI, Inc. | USA | AI model API (GPT-4o) | Pseudonymised compliance content only | ✅ OpenAI DPA | Q1 2026 |
| 3 | Stripe, Inc. | USA | Payment processing | Billing contact, payment method data | ✅ Stripe DPA | Q1 2026 |
| 4 | SendGrid / Twilio | USA | Transactional email | Email address, name | ✅ Twilio DPA | Q1 2026 |

*This register is maintained and reviewed monthly. Customers are notified of sub-processor changes per contractual obligations.*

---

## 2. Data Transfer Mechanisms

| Sub-Processor | Transfer Mechanism |
|---------------|-------------------|
| Amazon Web Services | Standard Contractual Clauses (SCC) — EU/US; UK IDTA |
| OpenAI | Standard Contractual Clauses (SCC) |
| Stripe | Standard Contractual Clauses (SCC) |
| SendGrid / Twilio | Standard Contractual Clauses (SCC) |

---

## 3. DPA Confirmation

I confirm that all active sub-processors have:
- ☑ A current Data Processing Agreement or equivalent in place
- ☑ Agreed to process personal data only on Halogate's documented instructions
- ☑ Implemented appropriate technical and organisational measures
- ☑ Agreed to assist with data subject rights requests where applicable
- ☑ Agreed to breach notification obligations

---

## 4. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-encryption-policy": `# Cryptography & Encryption Policy
**Document ID:** POL-013
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO / CTO
**Date:** Q1 2026
**SOC 2 Reference:** CC6.7 (Logical and Physical Access — Encryption)
**ISO 27001 Reference:** A.10.1 (Cryptographic Controls)

---

## 1. Purpose

This policy defines Halogate's requirements for the use of cryptographic controls to protect information in transit and at rest.

---

## 2. Encryption Standards

### 2.1 Data at Rest

| Data Store | Encryption Method | Key Management |
|------------|------------------|----------------|
| AWS RDS PostgreSQL | AES-256 (AWS managed) | AWS KMS — Customer Managed Key (CMK) |
| AWS S3 (evidence, documents) | AES-256 (SSE-S3 / SSE-KMS) | AWS KMS CMK |
| AWS Secrets Manager | AES-256 | AWS KMS CMK |
| Application-level sensitive fields | AES-256-GCM | FILE_ENCRYPTION_KEY (env secret) |
| Audit log integrity hashes | SHA-256 HMAC | FILE_ENCRYPTION_KEY |

### 2.2 Data in Transit

| Connection | Encryption |
|------------|-----------|
| All HTTPS traffic | TLS 1.2 minimum (TLS 1.3 preferred); enforced via CloudFront |
| Database connections | TLS required on RDS connections |
| Internal API calls (AWS services) | TLS via AWS SDK |
| AI API calls (OpenAI, Bedrock) | TLS 1.2+ |

### 2.3 Prohibited Cryptography

The following are prohibited:
- SSL 3.0, TLS 1.0, TLS 1.1
- MD5, SHA-1 for integrity-critical operations
- DES, 3DES, RC4
- Hardcoded cryptographic keys in source code

---

## 3. Key Management

- All AWS KMS CMKs are automatically rotated annually
- Application encryption keys (FILE_ENCRYPTION_KEY) are stored in AWS Secrets Manager; rotation schedule: annually or upon suspected compromise
- Key access is restricted to the production AWS role only
- Key usage is logged via AWS CloudTrail

---

## 4. Attestation

I confirm that Halogate's cryptographic controls conform to this policy. Implementation has been verified as part of the Q1 2026 technical controls review.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-secure-development-policy": `# Secure Development Lifecycle Policy
**Document ID:** POL-011
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO / CTO
**Date:** Q1 2026
**SOC 2 Reference:** CC8.1 (Change Management), CC7.1 (System Operations)
**ISO 27001 Reference:** A.8.25–A.8.31 (Secure Development)

---

## 1. Purpose

This policy establishes secure software development practices for the Halogate platform.

---

## 2. Secure Development Requirements

### 2.1 Code Review
- All production code changes require a second review before merge (CEO/CTO cross-review)
- Emergency hotfixes are reviewed within 24 hours of deployment

### 2.2 Dependency Management
- npm audit runs automatically weekly (Sunday 02:00 UTC)
- Critical and High vulnerabilities must be remediated within 30 days
- Dependency updates reviewed before acceptance

### 2.3 Secrets Management
- No secrets, API keys, or credentials in source code (enforced by pre-commit hooks)
- All secrets stored in AWS Secrets Manager
- Environment variables for non-production secrets; Secrets Manager for production
- Secret scanning via GitHub secret scanning alerts

### 2.4 Security Testing
- OWASP Top 10 review performed for all major feature releases
- SQL injection, XSS, CSRF protections built into framework defaults (Drizzle ORM parameterised queries, Zod input validation)
- Mandatory input validation on all API endpoints (middleware enforced)
- Penetration test: planned Q2 2026 (EXC-001 — see risk acceptance register)

### 2.5 Environment Separation
- Production, staging, and development environments are isolated
- No production data in staging or development
- Separate AWS accounts / VPCs for environments

### 2.6 Change Management
- All production deployments follow SOP-010 (Change Management Execution)
- Deployments documented in monthly change log
- Rollback capability required for all production deployments

---

## 3. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-availability-commitments": `# Availability Commitments & Uptime SLA
**Document ID:** AVAIL-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO / CTO
**Date:** Q1 2026
**SOC 2 Reference:** A1.1, A1.2, A1.3 (Availability Trust Service Criteria)

---

## 1. Availability Commitments

| Service | Target Uptime | Measurement Period | Exclusions |
|---------|--------------|-------------------|------------|
| Halogate Platform (app.halogate.io) | 99.5% | Monthly | Planned maintenance, Force Majeure |
| API Endpoints | 99.5% | Monthly | Same |

**Planned Maintenance:** Conducted during off-peak hours (02:00–04:00 UTC Sunday) with minimum 48-hour customer notice.

---

## 2. Availability Architecture

| Component | High-Availability Mechanism |
|-----------|----------------------------|
| Application server | Replit auto-restart; container-based deployment |
| Database (RDS PostgreSQL) | Multi-AZ deployment; automatic failover < 60 seconds |
| Static assets / CDN | AWS CloudFront (globally distributed) |
| DNS | AWS Route 53 with health checks |
| AI services | Circuit breaker pattern; graceful degradation to manual workflow |

---

## 3. Recovery Objectives

| Metric | Target | Current Capability |
|--------|--------|-------------------|
| Recovery Time Objective (RTO) | < 4 hours | < 2 hours (Multi-AZ failover) |
| Recovery Point Objective (RPO) | < 24 hours | < 5 minutes (Multi-AZ continuous replication) |
| Backup retention | 30 days | 30-day automated snapshots (AWS RDS) |

---

## 4. Monitoring & Alerting

- **AWS CloudWatch:** Application and infrastructure metrics, anomaly detection
- **AWS Health Dashboard:** Service health monitoring
- **Circuit Breaker Monitoring:** AI service availability tracking
- **Uptime monitoring:** [Specify tool — e.g., UptimeRobot, Pingdom, or AWS Route 53 health checks]
- **On-call:** CEO/CTO notified for P1 availability incidents

---

## 5. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-bcdr-test-record": `# BCDR Test & Tabletop Exercise Record
**Document ID:** BCDR-TEST-2026-Q1
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO
**Date:** Q1 2026
**SOC 2 Reference:** A1.3 (Availability — Recovery Testing)
**Reference:** GOV-022 (Business Continuity Plan), SOP-014

---

## 1. Testing Activity This Period

| Activity | Date | Type | Outcome |
|----------|------|------|---------|
| Monthly backup restoration test | [Date] | Technical test | ✅ Pass (see monthly records) |
| Incident Response Tabletop | March 4, 2026 | Tabletop exercise | ✅ Completed (see IR tabletop report) |
| Multi-AZ failover (simulated) | [Date or "Validated by AWS documentation"] | Design review | ✅ Confirmed by AWS Multi-AZ specifications |
| Live BCDR failover test | Not yet conducted — scheduled Q3 2026 (EXC-002) | Full test | Pending |

---

## 2. Backup Restoration Summary (Q1 2026)

| Month | Test Date | Outcome | Restore Time |
|-------|-----------|---------|--------------|
| January 2026 | [Date] | ✅ Pass | [X] min |
| February 2026 | [Date] | ✅ Pass | [X] min |
| March 2026 | [Date] | ✅ Pass | [X] min |

---

## 3. Gaps & Action Items

| Item | Owner | Target Date | Status |
|------|-------|-------------|--------|
| Full live BCDR failover test | CEO / CTO | Q3 2026 (pre-audit) | Scheduled |
| Status page launch (customer communication during outage) | CTO | Q2 2026 | In progress |

---

## 4. Attestation

I confirm the above represents an accurate record of BCDR testing activities for Q1 2026.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-monitoring-procedures": `# Security Monitoring & Alerting Procedures
**Document ID:** SOP-008-SIGNOFF
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO / CTO
**Date:** Q1 2026
**SOC 2 Reference:** CC4.1, CC7.1, CC7.2 (Monitoring Activities; System Operations)

---

## 1. Monitoring Coverage

| System / Area | Tool | Frequency | Alert Threshold |
|---------------|------|-----------|----------------|
| Application performance | AWS CloudWatch | Continuous | Error rate > 1%, latency > 2s |
| Infrastructure health | AWS CloudWatch | Continuous | CPU > 80%, memory > 85% |
| Security threats | AWS GuardDuty | Continuous | Any medium/high finding |
| Configuration compliance | AWS Config | Continuous | Any rule deviation |
| Vulnerability detection | AWS Security Hub | Continuous | Any critical/high finding |
| Dependency vulnerabilities | npm audit | Weekly (automated) | Any critical/high |
| AI service quality | Halogate AI Quality Monitor | Daily | Rating < 3.5, latency p95 > 8s, score drift > 10pts |
| Audit log integrity | SHA-256 hash chain | Continuous | Any chain break |
| Input guardrails | Halogate Guardrail Service | Per-request | Any adversarial/PII detection |
| Access anomalies | AWS CloudTrail | Continuous | Unusual API call patterns |

---

## 2. Alert Response Procedures

| Severity | Response Time | First Responder | Escalation |
|----------|--------------|-----------------|------------|
| Critical | < 1 hour | CEO / CTO | Immediate |
| High | < 4 hours | CEO / CTO | Within 2 hours if unresolved |
| Medium | < 24 hours | CEO / CTO | Next business day |
| Low | < 7 days | CTO | Tracked; monthly review |

---

## 3. Continuous Monitoring Outputs

Monitoring outputs are:
- Logged in AWS CloudTrail (retained 12 months)
- Surfaced in Halogate admin portal (AI Monitoring Dashboard, Trust Dashboard)
- Included in monthly security scan reports
- Reviewed at quarterly management review

---

## 4. Attestation

I confirm that the monitoring and alerting procedures described above are implemented, active, and functioning as of the sign-off date.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-data-retention-policy": `# Data Retention & Disposal Policy
**Document ID:** POL-DRP-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., DPO
**Date:** Q1 2026
**SOC 2 Reference:** C1.2 (Confidentiality — Data Disposal), CC6.5
**ISO 27701 Reference:** 7.4.7 (PII Disposal)

---

## 1. Retention Schedule

| Data Category | Retention Period | Justification | Disposal Method |
|---------------|-----------------|---------------|-----------------|
| Customer compliance data (active) | Duration of contract + 2 years | Contractual; audit evidence | Crypto-shredding (KMS key deletion) |
| Customer PII (deleted accounts) | 30 days post-deletion request | GDPR Art. 17 | Secure database deletion + crypto-shred |
| Audit logs | 7 years | ISO 27001 A.8.15; SOC 2 evidence | Secure deletion after retention period |
| Payment records | 7 years | Financial regulations | Stripe-managed; contractual |
| Employee records | Duration + 7 years | Employment law | Secure file deletion |
| Security scan results | 3 years | Compliance evidence | Secure deletion |
| Governance sign-off records | 7 years | Audit evidence | Secure deletion |
| Access logs | 12 months | Security monitoring | AWS CloudTrail auto-expiry |
| Backup snapshots | 30 days | RTO/RPO requirements | AWS automated expiry |

---

## 2. Disposal Procedures

| Method | When Used |
|--------|-----------|
| **Crypto-shredding** | Customer data deletion requests; AWS KMS CMK key deletion renders data unreadable |
| **Secure database deletion** | Permanent deletion of records; CASCADE deletes enforced |
| **AWS automated expiry** | Backup snapshots, CloudTrail logs, S3 lifecycle policies |
| **Physical media disposal** | Any decommissioned hardware — certificate of destruction required |

---

## 3. DSAR / Right to Erasure

Data Subject Access and Erasure Requests are processed per SOP-001 (DSR Verification) within statutory timeframes (GDPR: 30 days; CCPA: 45 days).

---

## 4. Attestation

**Signed:** Geoffrey Madu Jr.
**Title:** Data Protection Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-org-chart-roles": `# Organisational Chart & Roles and Responsibilities
**Document ID:** ORG-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** Geoffrey Madu Jr., CEO
**Date:** Q1 2026
**SOC 2 Reference:** CC1.1, CC1.3 (Control Environment — Organisational Structure)

---

## 1. Organisational Structure

\`\`\`
Halogate, Inc.
└── Geoffrey Madu Jr. — CEO / Founder / DPO
    ├── Technology & Product
    │   └── [CTO Name] — Chief Technology Officer
    │       └── [Engineer Name] — Software Engineer
    └── Compliance & Operations
        └── [Additional team members as applicable]
\`\`\`

---

## 2. Roles and Responsibilities

| Role | Individual | Security Responsibilities | Privacy Responsibilities |
|------|-----------|--------------------------|--------------------------|
| **CEO / Founder** | Geoffrey Madu Jr. | Ultimate accountability for information security; approves all policies; chairs management review; approves risk acceptance | Data Protection Officer; approves privacy policy; oversees DSAR process; regulatory breach notification authority |
| **CTO** | [Name] | Technical architecture security; infrastructure security; code review; vulnerability management; AI governance oversight | Technical privacy controls implementation; crypto-shredding; data minimisation in product design |
| **Software Engineer** | [Name] | Secure development practices; peer code review participation; incident response support | Privacy-by-design implementation; data handling per policy |

---

## 3. Segregation of Duties Matrix

| Function | CEO | CTO | Engineer |
|----------|-----|-----|---------|
| Policy approval | ✅ Authority | ❌ No authority | ❌ No authority |
| Production deployment | Approves | Executes | Supports |
| User account management | ✅ Authorises | ✅ Executes | ❌ No authority |
| Audit log access | Read-only | Read-only | ❌ No access |
| Financial transactions | ✅ Sole signatory | ❌ | ❌ |
| External communication (breach) | ✅ Authority | Supports | ❌ |

---

## 4. Attestation

I confirm the above accurately represents Halogate's organisational structure and segregation of duties as of the sign-off date.

**Signed:** Geoffrey Madu Jr.
**Title:** Chief Executive Officer, Halogate, Inc.
**Date:** [Signature Date]
`,

  "soc2-management-representation-letter": `# Management Representation Letter
**Document ID:** MRL-SOC2-2026
**Version:** 1.0
**Classification:** Confidential — For Auditor Use
**From:** Geoffrey Madu Jr., CEO, Halogate, Inc.
**To:** [Auditing Firm Name]
**Date:** [Date of SOC 2 Type I Audit]
**SOC 2 Reference:** Required auditor deliverable

---

## Management Representation Letter

[Auditor Name]
[Auditing Firm]
[Address]

Dear [Auditor Name],

This letter is provided in connection with your examination of Halogate, Inc.'s description of its [Service Name] system and the suitability of the design of controls to achieve the related control objectives as of [Report Date] (the "Description").

We confirm, to the best of our knowledge and belief, the following representations:

**1. Responsibility for the Description**
We are responsible for preparing the Description and for the design, implementation, and operation of controls to achieve the related control objectives stated in the Description.

**2. Completeness and Accuracy**
The Description fairly presents the [Service Name] system throughout the period [Start Date] to [End Date] based on the criteria set forth in the Description. The Description does not omit or distort information relevant to the system's scope, boundaries, or controls.

**3. Suitable Design**
We believe the controls described in the Description are suitably designed to provide reasonable assurance that the applicable Trust Services Criteria would be met if the controls operated effectively.

**4. Fraud and Irregularities**
We are not aware of any fraud or suspected fraud affecting the entity involving: (a) management; (b) employees who have significant roles in internal control; or (c) others that could have a material effect on the Description.

**5. Completeness of Information**
We have provided you with access to all information of which we are aware that is relevant to the preparation of the Description, additional information you have requested, and unrestricted access to persons within the entity.

**6. Subsequent Events**
There are no events subsequent to the period of the Description that would require adjustment to or disclosure in the Description.

**7. Regulatory Compliance**
Halogate is not aware of any actual or alleged violations of laws or regulations whose effects should be considered for disclosure in the Description.

---

Yours sincerely,

**Geoffrey Madu Jr.**
Chief Executive Officer / Data Protection Officer
Halogate, Inc.
[Address]

**Date:** [Date]
`,

};
