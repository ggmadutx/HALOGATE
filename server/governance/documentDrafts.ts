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
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
**Next Test Due:** [First week of next calendar month]
`,

  "monthly-access-rights-review": `# Monthly Access Rights Review Record
**Document ID:** REC-ACCESS-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO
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
| [SIGNER_NAME] | CEO / halogate_admin | All platforms | [Date] | ✅ Appropriate |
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
**Next Review Due:** [Same review next calendar month]
`,

  "monthly-vulnerability-scan": `# Monthly Security & Vulnerability Scan Report
**Document ID:** REC-VULN-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "monthly-incident-log": `# Monthly Incident Log
**Document ID:** REC-INCIDENT-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "monthly-change-log": `# Monthly Change Management Log
**Document ID:** REC-CHANGE-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO / CTO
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
| CHG-[YYYYMM]-001 | [Date] | Release | [Brief description] | [Low/Medium/High] | ✅ Yes | [SIGNER_NAME] | ✅ Successful |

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "monthly-vendor-status-review": `# Monthly Sub-Processor & Vendor Status Review
**Document ID:** REC-VENDOR-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO / DPO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "monthly-ai-governance-report": `# Monthly AI Governance Quality Report
**Document ID:** REC-AI-[YYYYMM]
**Period:** [Month Year]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  // ─────────────────────────────────────────────────────────────
  // POLICY REVIEWS (Q1 / Annual — GOV-028 Schedule)
  // ─────────────────────────────────────────────────────────────

  "gov-001-annual-review": `# GOV-001 Annual Policy Review Attestation
**Review ID:** REV-GOV-001-2026
**Document Reviewed:** GOV-001 Security Governance Committee Charter
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "gov-002-risk-appetite-review": `# GOV-002 Risk Appetite Statement — Annual Re-approval
**Review ID:** REV-GOV-002-2026
**Document Reviewed:** GOV-002 Risk Appetite Statement
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "gov-003-security-metrics-review": `# GOV-003 Security Metrics & KPIs — Q1 2026 Performance Review
**Review ID:** REV-GOV-003-Q1-2026
**Document Reviewed:** GOV-003 Security Metrics & KPIs
**Review Period:** Q1 2026 (January – March 2026)
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO / CTO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "gov-004-budget-review": `# GOV-004 Security Budget Allocation — Annual Review
**Review ID:** REV-GOV-004-2026
**Document Reviewed:** GOV-004 Security Budget Allocation
**Review Period:** Q1 2026 (for Fiscal Year 2026)
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "gov-007-pims-reaffirmation": `# GOV-007/008 PIMS Leadership Commitment — Annual Reaffirmation
**Review ID:** REV-GOV-007-2026
**Documents Reaffirmed:** GOV-007 PIMS Scope Establishment, GOV-008 CEO Privacy Commitment
**Review Period:** Q1 2026
**Organisation:** [ORG_NAME]

---

## 1. Reaffirmation Statement

As CEO and Data Protection Officer of [ORG_NAME], I hereby reaffirm my personal commitment to:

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
**Valid Until:** [Same date, next year]
`,

  "gov-009-privacy-policy-review": `# GOV-009/010 Privacy Policy — Annual Review & Re-approval
**Review ID:** REV-GOV-009-2026
**Documents Reviewed:** GOV-009 DPO Appointment, GOV-010 Privacy Policy (Approved)
**Review Period:** Q1 2026
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO / DPO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "gov-026-incident-process-review": `# GOV-026 Post-Incident Review Process — Annual Effectiveness Review
**Review ID:** REV-GOV-026-2026
**Document Reviewed:** GOV-026 Post-Incident Review Process
**Review Period:** Q1 2026
**Organisation:** [ORG_NAME]
**Reviewer:** [SIGNER_NAME], CEO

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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  // ─────────────────────────────────────────────────────────────
  // SOC 2 EVIDENCE DOCUMENTS
  // ─────────────────────────────────────────────────────────────

  "soc2-fraud-risk-assessment": `# Fraud Risk Assessment — FRA-001
**Document ID:** FRA-001
**Version:** 1.0
**Classification:** Confidential — SOC 2 Type I Evidence
**Prepared By:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-risk-acceptance-register": `# Risk Acceptance & Exception Register
**Document ID:** RISK-EXC-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-ir-tabletop-report": `# Incident Response Tabletop Exercise Report
**Document ID:** IR-TABLETOP-2026-Q1
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Exercise Date:** March 4, 2026
**Participants:** [SIGNER_NAME] (CEO/DPO), [CTO name], [Additional participants]
**Facilitator:** [SIGNER_NAME]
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** March 4, 2026
`,

  "soc2-security-awareness-attestation": `# Security Awareness Training Completion Attestation
**Document ID:** SEC-AWARE-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Prepared By:** [SIGNER_NAME], CEO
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
| [SIGNER_NAME] | CEO / DPO | ✅ Complete | ✅ Complete | ✅ Complete | [Date] |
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-background-check-attestation": `# Employee Background Check Attestation
**Document ID:** BGC-ATTEST-2026
**Version:** 1.0
**Classification:** Confidential — SOC 2 Type I Evidence
**Prepared By:** [SIGNER_NAME], CEO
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
| [SIGNER_NAME] | CEO / DPO | [Date] | ✅ | ✅ | [Date] | Complete |
| [Team Member 2] | [Role] | [Date] | ✅ | ✅ | [Date] | Complete |
| [Team Member 3] | [Role] | [Date] | ✅ | ✅ | [Date] | Complete |

---

## 3. Attestation

I confirm that background checks have been completed for all current Halogate team members in accordance with GOV-014. No adverse findings requiring escalation were identified. Records are retained securely in accordance with applicable employment law.

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-aws-vendor-assessment": `# AWS Vendor Risk Assessment
**Document ID:** VRA-AWS-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Assessed By:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
**Next Review:** Q1 2027
`,

  "soc2-ai-vendor-assessment": `# AI Service Providers Risk Assessment
**Document ID:** VRA-AI-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Assessed By:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-subprocessor-register": `# Sub-Processor Register & DPA Confirmation
**Document ID:** SPR-2026
**Version:** 1.1
**Classification:** Internal — SOC 2 Type I Evidence / Published Summary
**Owner:** [SIGNER_NAME], DPO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-encryption-policy": `# Cryptography & Encryption Policy
**Document ID:** POL-013
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-secure-development-policy": `# Secure Development Lifecycle Policy
**Document ID:** POL-011
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-availability-commitments": `# Availability Commitments & Uptime SLA
**Document ID:** AVAIL-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-bcdr-test-record": `# BCDR Test & Tabletop Exercise Record
**Document ID:** BCDR-TEST-2026-Q1
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-monitoring-procedures": `# Security Monitoring & Alerting Procedures
**Document ID:** SOP-008-SIGNOFF
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO / CTO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-data-retention-policy": `# Data Retention & Disposal Policy
**Document ID:** POL-DRP-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], DPO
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-org-chart-roles": `# Organisational Chart & Roles and Responsibilities
**Document ID:** ORG-2026
**Version:** 1.0
**Classification:** Internal — SOC 2 Type I Evidence
**Owner:** [SIGNER_NAME], CEO
**Date:** Q1 2026
**SOC 2 Reference:** CC1.1, CC1.3 (Control Environment — Organisational Structure)

---

## 1. Organisational Structure

\`\`\`
[ORG_NAME]
└── [SIGNER_NAME] — CEO / Founder / DPO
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
| **CEO / Founder** | [SIGNER_NAME] | Ultimate accountability for information security; approves all policies; chairs management review; approves risk acceptance | Data Protection Officer; approves privacy policy; oversees DSAR process; regulatory breach notification authority |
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

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [Signature Date]
`,

  "soc2-management-representation-letter": `# Management Representation Letter
**Document ID:** MRL-SOC2-2026
**Version:** 1.0
**Classification:** Confidential — For Auditor Use
**From:** [SIGNER_NAME], CEO, [ORG_NAME]
**To:** [Auditing Firm Name]
**Date:** [Date of SOC 2 Type I Audit]
**SOC 2 Reference:** Required auditor deliverable

---

## Management Representation Letter

[Auditor Name]
[Auditing Firm]
[Address]

Dear [Auditor Name],

This letter is provided in connection with your examination of [ORG_NAME]'s description of its [Service Name] system and the suitability of the design of controls to achieve the related control objectives as of [Report Date] (the "Description").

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

**[SIGNER_NAME]**
Chief Executive Officer / Data Protection Officer
[ORG_NAME]
[Address]

**Date:** [Date]
`,

  // ─────────────────────────────────────────────────────────────
  // SOC 2 CORE POLICIES & EVIDENCE
  // ─────────────────────────────────────────────────────────────

  "soc2-system-description": `# System Description
**Document ID:** SOC2-SD-001
**Version:** 2.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], CEO
**Classification:** Confidential — Auditor Use
**Supersedes:** SOC2-SD-001 v1.0 (February 21, 2026)

---

## 1. Overview of Halogate

[ORG_NAME] ("Halogate") is a Software-as-a-Service company providing an AI-powered compliance management platform that enables organisations to manage, evidence, and demonstrate adherence to information security frameworks including SOC 2, ISO 27001, ISO 27701, GDPR, HIPAA, PCI DSS, NIST CSF, and others.

The platform automates evidence collection, generates policy documentation, tracks compliance posture, manages risk registers, and facilitates governance sign-off workflows — reducing the time and cost for organisations pursuing security certifications.

---

## 2. Principal Service Commitments and System Requirements

Halogate commits to the following service principles to its customers:

| Commitment | Description |
|------------|-------------|
| **Confidentiality** | Customer compliance data, policy documents, and audit evidence are processed and stored with access restricted to authorised personnel only |
| **Integrity** | Data entered into or generated by the system is protected against unauthorised modification; governance sign-offs are cryptographically signed using HMAC-SHA256 |
| **Availability** | The platform is designed to be available 99.5% of the time, excluding scheduled maintenance |
| **Security** | Access to the platform requires authenticated identity; all data in transit is encrypted using TLS 1.2+; all data at rest is encrypted using AES-256 |
| **Privacy** | Personal data of end users and their customers is handled in accordance with applicable data protection laws (GDPR, UK GDPR) and Halogate's Privacy Policy |

---

## 3. System Boundaries

### 3.1 In-Scope Components

**Infrastructure:**
- AWS cloud hosting (us-east-1 region) via Replit deployment pipeline
- AWS RDS PostgreSQL (primary database)
- AWS S3 (document and evidence storage)
- AWS Cognito (identity and access management)
- CloudFront CDN (static asset delivery)

**Application:**
- Halogate SaaS web application (React/TypeScript frontend)
- Node.js/Express REST API (TypeScript backend)
- AI inference layer (OpenAI GPT-4o, AWS Bedrock Claude models)
- Drizzle ORM (database access layer)

**People:**
- [SIGNER_NAME] — sole employee; holds roles of CEO, CISO, DPO, and Compliance Officer
- Third-party AI subprocessors operating under data processing agreements

**Processes:**
- Change management (code review, deployment pipeline)
- Incident response (documented procedure SOP-013)
- Access management (AWS Cognito-enforced; reviewed monthly)
- Backup and recovery (automated RDS snapshots; tested monthly)
- Vendor management (annual assessment cycle)

### 3.2 Out of Scope

- Customer's own internal IT systems, networks, and devices
- Third-party services accessed by customers through integrations not managed by Halogate
- Physical office facilities (Halogate is fully remote; no physical infrastructure)

---

## 4. Types of Users

| User Type | Access Level | Authentication |
|-----------|-------------|----------------|
| **End Users (Customers)** | Organisation-scoped — can view, create, and manage their own compliance data | Email/password + MFA via AWS Cognito |
| **Organisation Admins** | Full access to their organisation's workspace | Email/password + MFA; admin role assignment |
| **Compliance Officers** | Access to governance, audit, and reporting features | Role-based within organisation |
| **Halogate Admin** | Platform-level administration | Restricted internal role; MFA required |

---

## 5. System Architecture

The platform follows a three-tier architecture:

1. **Presentation Layer**: React + TypeScript SPA, served via CloudFront; communicates with backend over HTTPS
2. **Application Layer**: Express.js REST API on Node.js; stateless; JWT tokens validated on every request
3. **Data Layer**: AWS RDS PostgreSQL; encrypted at rest; accessed only by the application layer via environment-variable-managed credentials

All inter-service communication is encrypted. The application enforces organisation-level data isolation via orgProfileId on all database queries.

---

## 6. Data Flows

| Flow | Description |
|------|-------------|
| **User → App** | HTTPS (TLS 1.2+); JWT in Authorization header |
| **App → Database** | TLS-encrypted connection to RDS; credentials in environment variables, never in code |
| **App → OpenAI** | HTTPS; API key in environment variable; no persistent customer PII transmitted |
| **App → AWS Bedrock** | HTTPS; IAM role-based authentication; data processed within AWS region |
| **App → AWS Cognito** | HTTPS; OAuth 2.0 / OIDC token exchange |
| **App → S3** | HTTPS; IAM policy-scoped access; server-side encryption enabled |

---

## 7. Applicable Trust Service Criteria

This SOC 2 Type 1 examination covers the following Trust Service Criteria:

- **CC1 — Control Environment**
- **CC2 — Communication and Information**
- **CC3 — Risk Assessment**
- **CC4 — Monitoring Activities**
- **CC5 — Control Activities**
- **CC6 — Logical and Physical Access Controls**
- **CC7 — System Operations**
- **CC8 — Change Management**
- **CC9 — Risk Mitigation**
- **A1 — Availability** (additional criteria)
- **C1 — Confidentiality** (additional criteria)

---

## 8. Complementary User Entity Controls

Customers of Halogate are responsible for:

1. Managing their own user accounts, including timely deprovisioning of departed personnel
2. Protecting their login credentials and enabling MFA
3. Reviewing and acting on compliance findings and risk register items generated by the platform
4. Ensuring their use of the platform complies with applicable laws and regulations in their jurisdiction

---

## 9. Transparency and External Accountability

Halogate maintains a **public-facing security posture page** at **https://www.halogate.io/security-posture**, which discloses Halogate's security certifications, compliance status, infrastructure controls, and ongoing monitoring posture. This page is accessible to customers, prospects, auditors, and any other stakeholder at any time without authentication.

This public disclosure supports CC2 (Communication and Information) by providing an independently verifiable, always-available reference for Halogate's security commitments and current compliance posture.

---

## 10. Known Limitations and Risk Disclosures

### Segregation of Duties
Halogate is currently operated by a single individual ([SIGNER_NAME]) who holds all executive and operational roles. This creates inherent segregation of duties limitations. These are formally accepted in **SOC2-SoD-001** and mitigated by the following compensating controls:

- **Cryptographic audit trail**: Governance documents are signed with HMAC-SHA256; all evidence entries are hash-chained and blockchain-anchored, preventing retroactive modification
- **Version-controlled change management**: Every production change is committed via a pull request, providing a timestamped, independently verifiable record of all system changes
- **Automated monitoring**: AWS CloudTrail logs all infrastructure-level privileged actions; application-level audit logs capture all user and system activity
- **External security oversight**: Gilliam Security LLC provides independent security advisory services; recurring security posture communications are maintained with formal quarterly reviews planned from Q2 2026
- **Public security posture page**: Halogate's security commitments are publicly disclosed at https://www.halogate.io/security-posture, providing external accountability independent of internal controls

These compensating controls are documented in full in **SOC2-SoD-001 (SoD Risk Acceptance and Compensating Controls)**, formally accepted by management.

---

*Document prepared by: [SIGNER_NAME], CEO*
*Date: March 10, 2026*
`,

  "soc2-management-assertion": `# Management Assertion
**Document ID:** SOC2-MA-001
**Version:** 2.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Prepared and Asserted By:** [SIGNER_NAME], Chief Executive Officer
**Classification:** Confidential — Auditor Use
**Supersedes:** SOC2-MA-001 v1.0 (February 21, 2026)

---

## Assertion of Management

I, [SIGNER_NAME], in my capacity as Chief Executive Officer of [ORG_NAME], make the following assertions regarding the Halogate compliance management platform (the "System") for the purposes of a SOC 2 Type 1 examination.

---

## 1. Scope of Assertion

This assertion covers the Halogate SaaS platform as described in the accompanying System Description (Document ID: SOC2-SD-001), for the point-in-time period ending **March 10, 2026**.

---

## 2. Management's Assertion

Based on my knowledge and reasonable assessment of the System, I assert the following:

### 2.1 Fairness of Presentation
The accompanying System Description fairly presents the Halogate system as it was designed and operated as of the assertion date, including the system's principal service commitments, system requirements, components, and boundaries.

### 2.2 Suitability of Control Design
The controls described in the System Description and supporting control documentation were suitably designed as of March 10, 2026 to provide reasonable assurance that Halogate's service commitments and system requirements would be achieved, based on the applicable Trust Service Criteria established by the AICPA.

### 2.3 Specific Control Design Assertions

| Trust Service Criteria | Design Assertion |
|------------------------|-----------------|
| **CC1 — Control Environment** | The organisational structure, values, and accountability mechanisms are defined and documented. Role definitions, responsibilities, and the code of conduct are in place. Management acknowledges the single-operator structure and has implemented compensating controls documented in SOC2-SoD-001. |
| **CC2 — Communication** | Policies and procedures are documented and accessible. The system description is maintained. Communication channels with customers exist via the platform and support. External security posture reporting to Gilliam Security LLC is conducted on a recurring basis. |
| **CC3 — Risk Assessment** | A formal risk assessment has been conducted. Risks are recorded in the Risk Register with owners, scores, and treatment decisions. The SoD risk is formally documented and accepted (SOC2-SoD-001). |
| **CC4 — Monitoring** | Automated monitoring is in place via the AI Quality Monitor, audit log integrity verification, and AWS CloudWatch. Anomalies are reviewed. All evidence chain entries are cryptographically hashed and blockchain-anchored. |
| **CC5 — Control Activities** | Policies governing access, change management, incident response, data classification, and vendor management are designed and documented. |
| **CC6 — Logical Access** | Access to the system requires authentication via AWS Cognito with MFA support. Role-based access controls restrict privileges to what is needed. Access is reviewed monthly. |
| **CC7 — System Operations** | Operational procedures are documented. Incident management, backup, and recovery procedures are defined and tested. Monthly backup restoration tests are conducted and attested. |
| **CC8 — Change Management** | A change management policy and procedure are in place. All production changes are tracked via version-controlled pull requests prior to deployment, providing an independent audit trail of changes even in the absence of a separate approver. |
| **CC9 — Risk Mitigation** | Identified risks are assigned owners and treatment plans. Residual risks including SoD limitations are accepted with documented rationale referenced in SOC2-SoD-001. |
| **A1 — Availability** | Availability commitments are documented. Infrastructure is designed for high availability on AWS. Backup and recovery capabilities are tested and results attested. |
| **C1 — Confidentiality** | Customer data is logically isolated by organisation. Encryption in transit and at rest is in place. Access is restricted to authorised users. |

---

## 3. Disclosed Exceptions and Risk Acceptances

Management discloses the following known limitations as of the assertion date:

### 3.1 Segregation of Duties
[ORG_NAME] is currently operated by a single individual. Full segregation of duties across all control activities is not feasible at this organisational scale. Management has formally accepted this risk and implemented the following compensating controls, documented in full in **SOC2-SoD-001 (SoD Risk Acceptance and Compensating Controls)**:

- **Cryptographic audit trail**: All system actions are captured in hash-chained, blockchain-anchored evidence entries that cannot be altered without detection
- **Automated monitoring and alerting**: AWS CloudTrail and application-level monitoring log all privileged actions; alerts are configured for anomalous activity
- **Version-controlled change management**: All production changes are committed through pull requests, providing a timestamped, independently verifiable record of every change
- **External security oversight**: Gilliam Security LLC provides independent security advisory services. Recurring security posture communications are maintained, with formal quarterly review engagements planned from Q2 2026
- **Public security posture transparency**: Halogate publishes a real-time security posture page at **https://www.halogate.io/security-posture**, providing public accountability and enabling any stakeholder to independently verify Halogate's security commitments at any time
- **Immutable governance sign-offs**: All policy approvals, attestations, and management assertions are cryptographically signed with HMAC-SHA256 and stored with tamper-evident signatures

Management's assessment is that these compensating controls are suitably designed to mitigate the risks arising from the SoD limitation and do not prevent the System from meeting the applicable Trust Service Criteria.

---

## 4. Signature

By signing below, I assert that the statements in this document are accurate and complete to the best of my knowledge.

---

**Signature:** _______________________________

**Name:** [SIGNER_NAME]

**Title:** [SIGNER_TITLE], [ORG_NAME]

**Date:** ___________________________

---

*This assertion is provided in connection with a SOC 2 Type 1 examination performed by an independent service auditor. Version 2.0 supersedes Version 1.0 dated February 21, 2026, to include formal SoD risk acceptance language and reference to SOC2-SoD-001.*
`,

  "soc2-risk-assessment": `# Risk Assessment Report
**Document ID:** SOC2-RA-001
**Version:** 1.1
**Assessment Date:** March 10, 2026
**Next Review:** March 10, 2027
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Confidential — Internal

---

## 1. Purpose and Scope

This Risk Assessment identifies, analyses, and evaluates information security risks to Halogate's systems, data, and operations. It supports compliance with SOC 2 Trust Service Criteria CC3 (Risk Assessment) and ISO 27001 Clause 6.1.

**Scope:** All components of the Halogate SaaS platform including infrastructure, application, data, and third-party dependencies.

---

## 2. Risk Assessment Methodology

**Likelihood Scale:**
| Level | Score | Description |
|-------|-------|-------------|
| Rare | 1 | Unlikely to occur in the next 12 months |
| Unlikely | 2 | Could occur but not expected |
| Possible | 3 | Might occur once or twice per year |
| Likely | 4 | Expected to occur at least once per year |
| Almost Certain | 5 | Expected to occur multiple times per year |

**Impact Scale:**
| Level | Score | Description |
|-------|-------|-------------|
| Negligible | 1 | No material effect on operations or customers |
| Minor | 2 | Limited impact, recoverable without significant effort |
| Moderate | 3 | Noticeable impact; requires effort to remediate |
| Major | 4 | Significant disruption or data exposure |
| Critical | 5 | Severe customer data breach or system compromise |

**Risk Score = Likelihood × Impact**
| Score Range | Risk Level |
|------------|------------|
| 1–4 | Low |
| 5–9 | Medium |
| 10–14 | High |
| 15–25 | Critical |

---

## 3. Risk Register

| Risk ID | Risk Description | Category | Likelihood | Impact | Inherent Score | Controls | Residual Score | Treatment | Owner |
|---------|-----------------|----------|-----------|--------|----------------|----------|----------------|-----------|-------|
| RSK-001 | Unauthorised access to customer data | Access Control | 2 | 5 | 10 (High) | AWS Cognito MFA, RBAC, JWT validation, org-level data isolation | 4 (Low) | Mitigate | CEO |
| RSK-002 | SQL injection / application vulnerability | Application Security | 2 | 5 | 10 (High) | Parameterised queries (Drizzle ORM), input validation, dependency scanning | 4 (Low) | Mitigate | CEO |
| RSK-003 | Segregation of duties failure | Governance | 4 | 3 | 12 (High) | HMAC-SHA256 signed audit trail, hash-chained logs, automated monitoring | 8 (Medium) | Accept + Compensate | CEO |
| RSK-004 | Third-party AI service data exposure | Vendor Risk | 2 | 4 | 8 (Medium) | DPAs in place, no PII in AI prompts by design, prompt content review | 4 (Low) | Mitigate | CEO |
| RSK-005 | AWS infrastructure outage | Availability | 2 | 3 | 6 (Medium) | AWS managed HA, RDS multi-AZ option, documented BCDR plan | 4 (Low) | Mitigate | CEO |
| RSK-006 | Credential compromise (API keys, DB passwords) | Secrets Management | 2 | 5 | 10 (High) | Environment variables in Replit Secrets, no secrets in code, key rotation procedure | 4 (Low) | Mitigate | CEO |
| RSK-007 | No penetration test completed | Security Assurance | 3 | 3 | 9 (Medium) | Automated vulnerability scanning, AWS security tooling, code review | 6 (Medium) | Accept — scheduled | CEO |
| RSK-008 | Regulatory non-compliance (GDPR) | Legal / Privacy | 2 | 4 | 8 (Medium) | Privacy policy, DPAs with subprocessors, ISO 27701 programme | 4 (Low) | Mitigate | CEO |
| RSK-009 | Data loss / corruption | Data Integrity | 1 | 5 | 5 (Medium) | Automated RDS daily snapshots, point-in-time recovery, monthly restore tests | 2 (Low) | Mitigate | CEO |
| RSK-010 | Malicious insider | Personnel | 2 | 4 | 8 (Medium) | N/A — sole operator; audit log reviewed periodically | 4 (Low) | Accept | CEO |
| RSK-011 | Denial of service attack | Availability | 2 | 3 | 6 (Medium) | CloudFront rate limiting, AWS WAF (planned), horizontal scaling | 4 (Low) | Mitigate | CEO |
| RSK-012 | Phishing / social engineering | Human Factor | 3 | 3 | 9 (Medium) | MFA enforced, security awareness self-training, phishing awareness | 4 (Low) | Mitigate | CEO |

---

## 4. Summary

| Risk Level | Count |
|-----------|-------|
| Critical | 0 |
| High (residual) | 0 |
| Medium (residual) | 2 (RSK-003, RSK-007) |
| Low (residual) | 10 |

All high and critical inherent risks have been reduced to medium or low through implemented controls. The two residual medium risks (SoD and pen test) are formally accepted and documented.

---

## 5. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO / CISO
**Date:** March 10, 2026
`,

  "soc2-control-environment": `# Control Environment Documentation
**Document ID:** SOC2-CE-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO
**Classification:** Confidential — Internal

---

## 1. Purpose

This document describes Halogate's control environment — the foundation upon which all other controls operate. It addresses SOC 2 Trust Service Criteria CC1 (Control Environment) and CC2 (Communication and Information).

---

## 2. Organisational Structure

[ORG_NAME] is a single-person operated technology company. [SIGNER_NAME] serves as:

| Role | Responsibilities |
|------|----------------|
| **Chief Executive Officer** | Overall strategy, legal obligations, customer commitments, document sign-off |
| **Chief Information Security Officer** | Security policy, risk oversight, incident command, vendor security assessment |
| **Data Protection Officer** | Privacy programme, GDPR compliance, data subject requests |
| **Compliance Officer** | Framework adherence, audit preparation, evidence management |
| **Lead Engineer** | System architecture, code development, deployment, infrastructure management |

This structure is acknowledged to create segregation of duties limitations, which are mitigated by compensating controls documented in the Risk Acceptance Register.

---

## 3. Integrity and Ethical Values

Halogate's code of conduct establishes the following commitments:

- **Honesty**: All representations to customers, auditors, and regulators are truthful and accurate
- **Transparency**: Known limitations, risks, and exceptions are disclosed proactively
- **Accountability**: All governance actions are logged with tamper-evident signatures
- **Privacy**: Customer and end-user data is treated with discretion and used only for stated purposes
- **Security-first**: Security is a design consideration, not an afterthought

---

## 4. Board Oversight

As a private startup, Halogate does not have a formal board of directors. Executive oversight is exercised by the CEO. The following compensating controls substitute for board-level oversight:

- Annual management review (ISO 27001 Clause 9.3)
- Documented risk acceptance register with rationale
- External audit engagement (SOC 2) providing independent assessment
- Cryptographically signed governance documents creating non-repudiation

---

## 5. Commitment to Competence

The sole operator maintains competence through:

- Ongoing study of applicable frameworks (SOC 2, ISO 27001, ISO 27701, GDPR)
- Active participation in security communities
- Completion of relevant training and certifications
- Engagement with legal and compliance advisors as needed

---

## 6. Control Objectives and Assignment

| Control Objective | Responsible Party | Mechanism |
|------------------|------------------|-----------|
| Prevent unauthorised access | CEO/CISO | AWS Cognito + RBAC + JWT |
| Maintain data integrity | CEO/Engineer | Encrypted RDS, signed audit trail |
| Ensure availability | CEO/Engineer | AWS HA architecture + BCDR plan |
| Evidence compliance | Compliance Officer | Governance sign-off portal |
| Manage risk | CEO/CISO | Risk register + treatment plans |
| Protect privacy | DPO | Privacy policy + DPAs + ISO 27701 |

---

## 7. Communication of Policies

All information security policies are:

1. Documented in the Halogate governance sign-off portal
2. Available for review at any time
3. Versioned with change history
4. Formally signed off by management on an annual basis

---

## 8. Monitoring of Controls

Controls are monitored through:

- **Automated**: AI quality monitor, audit log integrity checks, CloudWatch metrics
- **Monthly**: Access rights review, backup restoration test, vulnerability scan
- **Annual**: Management review, policy review cycle, vendor assessments
- **Continuous**: Application-level audit logging, SOC 2 readiness dashboard

---

*Approved By: [SIGNER_NAME], CEO — March 10, 2026*
`,

  "soc2-infosec-policy": `# Information Security Policy
**Document ID:** GOV-001 / SOC2-ISP-001
**Version:** 2.0
**Effective Date:** March 1, 2026
**Review Date:** March 1, 2027
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Internal

---

## 1. Purpose

This policy establishes management's commitment to information security and defines the principles that govern how Halogate protects its information assets and those of its customers.

---

## 2. Scope

This policy applies to:
- All information systems owned or operated by Halogate
- All data processed, stored, or transmitted by the Halogate platform
- All personnel, contractors, and service providers with access to Halogate systems

---

## 3. Information Security Objectives

Halogate is committed to:

1. **Protecting confidentiality** of customer data and proprietary information
2. **Maintaining integrity** of all data processed by the platform
3. **Ensuring availability** of the platform in accordance with service commitments
4. **Complying** with applicable laws, regulations, and contractual obligations
5. **Continuously improving** the information security management system

---

## 4. Security Principles

### 4.1 Least Privilege
Users and systems are granted only the minimum access required to perform their functions. Access is reviewed and adjusted regularly.

### 4.2 Defence in Depth
Multiple layers of security controls are applied: network, application, data, and process.

### 4.3 Encryption
All data in transit is encrypted using TLS 1.2 or higher. All data at rest is encrypted using AES-256. Cryptographic keys are managed through AWS KMS.

### 4.4 Authentication and Access Control
All access to the Halogate platform requires authenticated identity via AWS Cognito. Multi-factor authentication is supported and encouraged for all users.

### 4.5 Audit and Accountability
All significant system events are logged with tamper-evident audit trails. Governance documents are cryptographically signed.

### 4.6 Risk Management
Risks to information security are identified, assessed, and treated in accordance with the Risk Management Policy (GOV-007).

---

## 5. Responsibilities

| Role | Responsibility |
|------|---------------|
| CEO | Ultimate accountability for information security; policy approval |
| CISO | Day-to-day security management; incident command; risk oversight |
| DPO | Privacy compliance; data protection impact assessments |
| All personnel | Adherence to this policy; reporting of incidents and concerns |

---

## 6. Policy Violations

Violations of this policy will be investigated and may result in disciplinary action, termination, or legal proceedings depending on severity.

---

## 7. Review

This policy is reviewed annually or following significant changes to the threat landscape, business model, or regulatory environment.

---

*Approved By: [SIGNER_NAME], CEO — March 1, 2026*
`,

  "soc2-incident-response": `# Incident Response Plan
**Document ID:** GOV-026 / SOC2-IRP-001
**Version:** 1.2
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Confidential — Internal

---

## 1. Purpose

This plan defines the procedures for detecting, responding to, and recovering from information security incidents affecting the Halogate platform and customer data.

---

## 2. Incident Classification

| Severity | Definition | Examples | Response Time |
|----------|-----------|---------|---------------|
| **P1 — Critical** | Active breach, data exfiltration, or complete service outage | Database compromise, credential theft | 1 hour |
| **P2 — High** | Partial service disruption, suspected breach under investigation | Elevated error rates, suspicious access patterns | 4 hours |
| **P3 — Medium** | Single function impairment, minor security event | Failed authentication spike, single endpoint down | 24 hours |
| **P4 — Low** | No immediate impact; informational | Policy violation by customer, minor misconfig | 72 hours |

---

## 3. Incident Response Phases

### Phase 1: Identification
- Monitor CloudWatch alerts, audit log anomalies, and AI monitoring dashboard
- Receive reports from customers, third parties, or internal detection
- Assess whether the event constitutes a security incident
- Log the incident with timestamp, description, initial severity

### Phase 2: Containment
- **Short-term containment**: Isolate affected system, revoke compromised credentials, block malicious IP
- **Evidence preservation**: Capture logs, snapshots, and system state before remediation
- **Communication**: For P1/P2, prepare customer notification within 24 hours of confirmation

### Phase 3: Eradication
- Identify and remove root cause (malware, vulnerability, misconfiguration)
- Patch affected system or code
- Rotate all potentially compromised credentials

### Phase 4: Recovery
- Restore from clean backup if required
- Validate system integrity before returning to production
- Monitor for recurrence for 72 hours post-recovery

### Phase 5: Post-Incident Review
- Complete incident report within 5 business days
- Conduct root cause analysis
- Update controls, policies, or procedures as appropriate
- Record lessons learned
- File in evidence repository

---

## 4. GDPR / Regulatory Notification

If the incident involves personal data and meets the GDPR Article 33 threshold:

- **Supervisory authority**: Notify within 72 hours of becoming aware (where feasible)
- **Data subjects**: Notify without undue delay if high risk to rights and freedoms (Article 34)
- **Documentation**: Record all decisions and rationale, even where notification is not required

---

## 5. Contact and Escalation

**Incident Commander:** [SIGNER_NAME] (all incidents)

For incidents requiring legal or regulatory expertise:
- Legal counsel: [To be retained]
- Cyber insurance provider: [To be arranged]
- GDPR supervisory authority: ICO (UK) / relevant EU DPA

---

## 6. Incident Log

All incidents are logged in the Halogate platform's incident register with:
- Incident ID, date, time, classification
- Description, affected systems, affected data
- Actions taken at each phase
- Resolution date and outcome
- Lessons learned

---

*Approved By: [SIGNER_NAME], CEO / CISO — February 1, 2026*
`,

  "soc2-change-management": `# Change Management Policy
**Document ID:** GOV-020 / SOC2-CMP-001
**Version:** 1.1
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Internal

---

## 1. Purpose

This policy ensures that changes to the Halogate platform are planned, reviewed, tested, and documented to minimise the risk of unintended disruption or security degradation.

---

## 2. Scope

Applies to all changes to production systems including:
- Application code deployments
- Infrastructure configuration changes
- Database schema changes
- Third-party dependency updates
- Security configuration changes

---

## 3. Change Types

| Type | Definition | Process |
|------|-----------|---------|
| **Standard** | Pre-approved, low-risk, routine change | Follow procedure; log in change log |
| **Normal** | Planned, non-emergency change | Review, test, approve, deploy |
| **Emergency** | Urgent fix required to restore service | Deploy, then retrospectively document |

---

## 4. Change Process

### Step 1: Request and Planning
- Document the change: what, why, affected components, rollback plan
- Assess security impact
- Determine testing requirements

### Step 2: Review
- Self-review against security checklist (no secrets in code, input validation, dependency scan)
- For schema changes: verify migration reversibility
- For dependency updates: check for known CVEs

### Step 3: Testing
- Test in development/staging environment
- Verify functionality and regression
- Confirm no new security findings in automated scan

### Step 4: Deployment
- Deploy during low-traffic window where possible
- Monitor error rates and latency for 30 minutes post-deployment
- Maintain rollback capability for 24 hours

### Step 5: Documentation
- Record in monthly change log (REC-CHANGE-[YYYYMM])
- Note: change ID, date, description, reviewer, outcome

---

## 5. Emergency Change Procedure

1. Implement the minimum required fix
2. Notify any affected customers if service impacted
3. Document within 24 hours in the change log
4. Review at next scheduled management review

---

## 6. Prohibited Changes

- Committing secrets, API keys, or credentials to source control
- Deploying untested changes directly to production
- Bypassing deployment pipeline checks (--no-verify)
- Making direct database modifications without a documented migration

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "soc2-vendor-management": `# Vendor Management Policy
**Document ID:** GOV-022 / SOC2-VMP-001
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Internal

---

## 1. Purpose

This policy governs the selection, assessment, and ongoing monitoring of third-party vendors and subprocessors that have access to Halogate systems or customer data.

---

## 2. Vendor Categories

| Category | Examples | Risk Level |
|----------|---------|-----------|
| **Critical** — access to customer data | AWS, OpenAI, Replit | High |
| **Important** — access to internal systems | GitHub, monitoring tools | Medium |
| **Standard** — no data access | Business tools (email, comms) | Low |

---

## 3. Vendor Selection Criteria

Before onboarding a critical or important vendor, assess:

- Does the vendor hold relevant security certifications (SOC 2, ISO 27001)?
- Is a Data Processing Agreement (DPA) available and signed?
- What data does the vendor access, and how is it protected?
- What is the vendor's incident response and notification process?
- Is the vendor's availability and reliability acceptable?

---

## 4. Current Critical Vendors

| Vendor | Service | Certification | DPA |
|--------|---------|--------------|-----|
| **AWS** | Cloud infrastructure, RDS, S3, Cognito | SOC 2 Type II, ISO 27001 | AWS Customer Agreement includes DPA |
| **OpenAI** | AI inference (GPT-4o) | SOC 2 Type II | Enterprise DPA in place |
| **AWS Bedrock** | AI inference (Claude) | Covered by AWS certifications | AWS DPA |
| **Replit** | Deployment platform | SOC 2 in progress | Replit Terms + DPA |
| **Stripe** | Payment processing (future) | SOC 2 Type II, PCI DSS | Standard DPA |

---

## 5. Ongoing Vendor Monitoring

| Activity | Frequency |
|---------|-----------|
| Review vendor SOC 2 report | Annual |
| Check for vendor security incidents | Monthly |
| Review sub-processor register | Quarterly |
| Vendor risk re-assessment | Annual |

---

## 6. Sub-Processor Disclosure

Halogate maintains a Sub-Processor Register (Document: SOC2-SPR-001) listing all third parties that process customer personal data. Changes to the sub-processor list are communicated to customers with reasonable notice.

---

## 7. Vendor Termination

Upon terminating a vendor relationship:
- Revoke all access credentials
- Request and confirm data deletion where applicable
- Update the sub-processor register
- Document the change in the vendor management log

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "soc2-data-classification": `# Data Classification Policy
**Document ID:** GOV-004 / SOC2-DCP-001
**Version:** 1.1
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Internal

---

## 1. Purpose

This policy defines how Halogate classifies, handles, and protects data based on its sensitivity and regulatory requirements.

---

## 2. Classification Levels

### 2.1 Restricted
**Definition:** Highly sensitive data whose unauthorised disclosure would cause serious harm.

**Examples:**
- Customer authentication credentials
- Encryption keys and API secrets
- Personal health information (if processed)
- Financial account details

**Handling:**
- Encrypted at rest (AES-256) and in transit (TLS 1.2+)
- Access restricted to specific authorised functions
- Never logged in plaintext
- Deleted per retention schedule

### 2.2 Confidential
**Definition:** Sensitive business or customer data whose disclosure could harm Halogate or its customers.

**Examples:**
- Customer compliance documentation and audit evidence
- Internal risk registers and security findings
- Business strategy and financial projections
- Personal data subject to GDPR

**Handling:**
- Encrypted in transit and at rest
- Access restricted by role (RBAC)
- Shared only with authorised parties under NDA/DPA
- Retained and disposed of per data retention policy

### 2.3 Internal
**Definition:** Information for internal use that is not intended for public release.

**Examples:**
- Internal policies and procedures
- Architecture documentation
- Governance sign-off records

**Handling:**
- Access restricted to authenticated personnel
- Not shared publicly without authorisation

### 2.4 Public
**Definition:** Information intentionally made available to the public.

**Examples:**
- Marketing website content
- Privacy policy
- Terms of service

**Handling:**
- No access restriction required
- Accuracy review before publication

---

## 3. Data Handling Requirements

| Classification | Encryption in Transit | Encryption at Rest | Access Control | Retention |
|---------------|----------------------|-------------------|----------------|-----------|
| Restricted | Required | Required | Need-to-know | Minimum required |
| Confidential | Required | Required | Role-based | Per schedule |
| Internal | Required | Recommended | Authenticated | Per schedule |
| Public | Recommended | Optional | None required | Indefinite |

---

## 4. Personal Data (GDPR)

All personal data is treated as Confidential at minimum, regardless of content type. The DPO is responsible for ensuring personal data is:
- Collected only for stated, lawful purposes
- Retained only as long as necessary
- Processed in accordance with applicable data protection law

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "soc2-bcdr-plan": `# Business Continuity and Disaster Recovery Plan
**Document ID:** GOV-009 / SOC2-BCDR-001
**Version:** 1.1
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Classification:** Confidential — Internal

---

## 1. Purpose

This plan defines how Halogate will maintain and restore operations following a disruptive event, protecting customer data and service availability.

---

## 2. Recovery Objectives

| Metric | Target |
|--------|--------|
| **Recovery Time Objective (RTO)** | 4 hours for full service restoration |
| **Recovery Point Objective (RPO)** | 24 hours (daily automated snapshot) |
| **Minimum Business Continuity** | Read-only access to most recent backup within 1 hour |

---

## 3. Threat Scenarios

| Scenario | Likelihood | Impact | Primary Response |
|---------|-----------|--------|-----------------|
| AWS Region outage (us-east-1) | Low | High | Failover to backup region (us-west-2) |
| Database corruption or accidental deletion | Low | High | RDS point-in-time recovery |
| Application deployment failure | Medium | Medium | Rollback to prior version |
| Credential compromise | Low | High | Revoke and rotate; restore from clean state |
| Ransomware / data destruction | Very Low | Critical | Restore from offsite backup |

---

## 4. Backup Strategy

| Component | Method | Frequency | Retention |
|-----------|--------|-----------|-----------|
| PostgreSQL (RDS) | Automated AWS RDS snapshots | Daily | 30 days |
| Application code | Git repository (GitHub) | Continuous | Indefinite |
| Environment configuration | Documented procedure | On change | Version controlled |
| S3 document storage | S3 versioning enabled | Continuous | 90 days |

---

## 5. Recovery Procedures

### 5.1 Database Recovery
1. Log in to AWS Console → RDS → Snapshots
2. Select most recent clean snapshot prior to the incident
3. Restore to new RDS instance
4. Update application DATABASE_URL to point to restored instance
5. Verify data integrity with test queries
6. Update DNS / connection string in Replit Secrets
7. Confirm application functionality

### 5.2 Application Recovery
1. Identify last known good deployment in GitHub
2. Revert to that commit via git revert or tag rollback
3. Redeploy via Replit deployment pipeline
4. Monitor for 30 minutes

### 5.3 Full Environment Recovery
1. Provision new AWS RDS instance from snapshot
2. Provision new S3 bucket with restored objects
3. Reconfigure AWS Cognito (configuration documented separately)
4. Redeploy application
5. Update all DNS records
6. Notify customers of outage and estimated resolution time

---

## 6. Communication Plan

| Stakeholder | Contact Method | Timing |
|------------|---------------|--------|
| Customers | In-app notification + email | Within 1 hour of confirmed outage |
| Regulators (if data loss) | DPO to notify DPA within 72 hours | Per GDPR Article 33 |

---

## 7. Testing

The BCDR plan is tested at minimum annually via tabletop exercise. Backup restoration is tested monthly (see REC-BACKUP-[YYYYMM]).

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "soc2-logical-access": `# Logical Access Policy
**Document ID:** GOV-003 / SOC2-LAP-001
**Version:** 1.1
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Internal

---

## 1. Purpose

This policy governs how access to Halogate systems and customer data is granted, managed, and revoked.

---

## 2. Authentication Requirements

| System | Requirement |
|--------|------------|
| Halogate platform (customer) | Email/password via AWS Cognito; MFA available and encouraged |
| Halogate platform (admin) | Email/password; MFA enforced |
| AWS Console | IAM user with MFA; least-privilege IAM policies |
| GitHub | Personal access token + 2FA |
| Replit deployment | Email/password + 2FA |

---

## 3. Authorisation and Role-Based Access Control

Access within the Halogate platform is controlled by roles assigned at the organisation level:

| Role | Capabilities |
|------|-------------|
| **Admin** | Full organisation access; user management; all features |
| **Compliance Officer** | Governance, audit, evidence, risk management |
| **Member** | Read access to assigned frameworks; limited write |
| **halogate_admin** | Platform-level administration; cross-org visibility |

Roles are assigned during user provisioning and reviewed monthly.

---

## 4. Access Provisioning

**New user access:**
1. User registers via Halogate platform
2. Organisation admin assigns appropriate role
3. Access is scoped to the organisation's data only
4. For admin/compliance officer roles: explicit assignment required

**Principle of Least Privilege:**
- Each role is granted only permissions necessary for its function
- Database queries enforce orgProfileId filtering to prevent cross-tenant data access
- API routes enforce role checks for sensitive operations

---

## 5. Access Review

Access rights are reviewed monthly as part of the Monthly Access Rights Review (REC-ACCESS-[YYYYMM]):
- Confirm all active accounts have valid business justification
- Identify and revoke access for departed users
- Confirm no privilege escalation has occurred
- Document findings and exceptions

---

## 6. Access Revocation

Access must be revoked:
- Immediately upon termination of employment or contractor engagement
- Within 24 hours of role change requiring reduced access
- Immediately upon suspected compromise

Revocation process:
1. Disable account in AWS Cognito
2. Revoke active sessions (force re-authentication)
3. Document in access review log
4. Rotate any shared credentials if applicable

---

## 7. Privileged Access

- Direct database access is restricted to the application service account
- AWS IAM roles follow least-privilege; no wildcard permissions in production
- All privileged actions are logged in the application audit trail
- No shared admin accounts; individual accountability maintained

---

*Approved By: [SIGNER_NAME], CEO / CISO — February 1, 2026*
`,

  // ─────────────────────────────────────────────────────────────
  // ISO 27001 CORE DOCUMENTS
  // ─────────────────────────────────────────────────────────────

  "iso27001-soa": `# Statement of Applicability (SoA)
**Document ID:** ISO27001-SOA-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022
**Classification:** Confidential — Internal

---

## 1. Introduction

This Statement of Applicability (SoA) documents which ISO/IEC 27001:2022 Annex A controls are applicable to Halogate, and for those that are not applicable, provides a justified exclusion.

---

## 2. Applicability Assessment

### Annex A.5 — Organisational Controls

| Control | Title | Applicable | Justification / Implementation |
|---------|-------|-----------|-------------------------------|
| 5.1 | Policies for information security | ✅ | Information Security Policy (GOV-001) in place |
| 5.2 | Information security roles and responsibilities | ✅ | Roles defined in Control Environment documentation |
| 5.3 | Segregation of duties | ⚠️ Partial | Single operator — compensating controls in place (documented exception) |
| 5.4 | Management responsibilities | ✅ | CEO holds all management responsibility |
| 5.5 | Contact with authorities | ✅ | GDPR authority contacts documented |
| 5.6 | Contact with special interest groups | ✅ | Security community engagement |
| 5.7 | Threat intelligence | ✅ | CVE monitoring, AWS Security bulletins |
| 5.8 | Information security in project management | ✅ | Security considered in all feature development |
| 5.9 | Inventory of information and other assets | ✅ | Asset register maintained |
| 5.10 | Acceptable use of information and assets | ✅ | Acceptable Use Policy (GOV-002) |
| 5.11 | Return of assets | N/A | No physical assets issued to third parties |
| 5.12 | Classification of information | ✅ | Data Classification Policy (GOV-004) |
| 5.13 | Labelling of information | ✅ | Classification labels applied in documentation |
| 5.14 | Information transfer | ✅ | TLS-encrypted; DPAs with vendors |
| 5.15 | Access control | ✅ | Logical Access Policy (GOV-003); AWS Cognito |
| 5.16 | Identity management | ✅ | AWS Cognito user management |
| 5.17 | Authentication information | ✅ | Password policy; MFA support |
| 5.18 | Access rights | ✅ | RBAC; monthly access reviews |
| 5.19 | Information security in supplier relationships | ✅ | Vendor Management Policy; DPAs |
| 5.20 | Addressing security in supplier agreements | ✅ | DPAs and service agreements |
| 5.21 | Managing ICT supply chain | ✅ | Sub-processor register maintained |
| 5.22 | Monitoring and review of supplier services | ✅ | Annual vendor assessments |
| 5.23 | Information security for cloud services | ✅ | AWS shared responsibility model documented |
| 5.24 | Information security incident management planning | ✅ | Incident Response Plan (GOV-026) |
| 5.25 | Assessment and decision on information security events | ✅ | Incident classification matrix defined |
| 5.26 | Response to information security incidents | ✅ | IRP phases defined and exercised |
| 5.27 | Learning from information security incidents | ✅ | Post-incident review procedure |
| 5.28 | Collection of evidence | ✅ | Evidence Hub; hash-chained audit logs |
| 5.29 | Information security during disruption | ✅ | BCDR Plan (GOV-009) |
| 5.30 | ICT readiness for business continuity | ✅ | BCDR tested monthly |
| 5.31 | Legal, statutory, regulatory, contractual requirements | ✅ | Legal register maintained |
| 5.32 | Intellectual property rights | ✅ | OSS licence review; no unlicensed use |
| 5.33 | Protection of records | ✅ | Retention policy; encrypted storage |
| 5.34 | Privacy and protection of PII | ✅ | ISO 27701 programme; GDPR compliance |
| 5.35 | Independent review of information security | ✅ | SOC 2 Type 1 audit; annual review |
| 5.36 | Compliance with security policies | ✅ | Annual policy review; governance sign-off |
| 5.37 | Documented operating procedures | ✅ | SOPs 009–015 |

### Annex A.6 — People Controls

| Control | Title | Applicable | Implementation |
|---------|-------|-----------|----------------|
| 6.1 | Screening | ✅ | Background check policy; applies to future hires |
| 6.2 | Terms and conditions of employment | ✅ | Security responsibilities in founder commitments |
| 6.3 | Information security awareness, education and training | ✅ | Annual self-training; security awareness attestation |
| 6.4 | Disciplinary process | N/A — sole operator | Applies to future employees |
| 6.5 | Responsibilities after termination | N/A — sole operator | Policy defined for future employees |
| 6.6 | Confidentiality or NDA | ✅ | Vendor NDAs; customer data confidentiality |
| 6.7 | Remote working | ✅ | All work is remote; documented controls |
| 6.8 | Information security event reporting | ✅ | Incident reporting procedure in IRP |

### Annex A.7 — Physical Controls

| Control | Title | Applicable | Implementation |
|---------|-------|-----------|----------------|
| 7.1–7.13 | Physical security controls | N/A | Halogate is fully cloud-hosted; no physical premises |

*Note: Physical security is delegated to AWS under the shared responsibility model. AWS SOC 2 and ISO 27001 certifications provide assurance over physical controls.*

### Annex A.8 — Technological Controls

| Control | Title | Applicable | Implementation |
|---------|-------|-----------|----------------|
| 8.1 | User end point devices | ✅ | Device security policy; encrypted storage |
| 8.2 | Privileged access rights | ✅ | IAM least-privilege; MFA on all admin accounts |
| 8.3 | Information access restriction | ✅ | RBAC; org-level data isolation |
| 8.4 | Access to source code | ✅ | GitHub with 2FA; private repository |
| 8.5 | Secure authentication | ✅ | AWS Cognito; MFA; JWT |
| 8.6 | Capacity management | ✅ | AWS auto-scaling; monitoring |
| 8.7 | Protection against malware | ✅ | Dependency scanning; no executable uploads |
| 8.8 | Management of technical vulnerabilities | ✅ | Monthly vulnerability scans; dependency updates |
| 8.9 | Configuration management | ✅ | IaC approach; environment variables; no secrets in code |
| 8.10 | Information deletion | ✅ | Data retention and deletion policy |
| 8.11 | Data masking | ✅ | PII masking in logs |
| 8.12 | Data leakage prevention | ✅ | Org-scoped queries; no cross-tenant data access |
| 8.13 | Information backup | ✅ | Daily RDS snapshots; tested monthly |
| 8.14 | Redundancy | ✅ | AWS multi-AZ capable; CloudFront CDN |
| 8.15 | Logging | ✅ | Application audit log; CloudWatch; hash-chained entries |
| 8.16 | Monitoring activities | ✅ | AI quality monitor; compliance freshness alerts |
| 8.17 | Clock synchronisation | ✅ | AWS NTP; all timestamps UTC |
| 8.18 | Use of privileged utility programs | ✅ | Restricted; logged |
| 8.19 | Installation of software on operational systems | ✅ | Only via approved deployment pipeline |
| 8.20 | Networks security | ✅ | AWS VPC; TLS; security groups |
| 8.21 | Security of network services | ✅ | AWS managed; WAF planned |
| 8.22 | Segregation of networks | ✅ | Separate VPCs for prod/staging |
| 8.23 | Web filtering | ✅ | Input validation; parameterised queries |
| 8.24 | Use of cryptography | ✅ | TLS 1.2+; AES-256; HMAC-SHA256 |
| 8.25 | Secure development lifecycle | ✅ | SDL Policy; code review; dependency scanning |
| 8.26 | Application security requirements | ✅ | OWASP Top 10 awareness; input validation |
| 8.27 | Secure system architecture | ✅ | Three-tier architecture; least-privilege design |
| 8.28 | Secure coding | ✅ | Parameterised queries; no eval(); TypeScript strict mode |
| 8.29 | Security testing in development and acceptance | ✅ | Test suite; staging environment |
| 8.30 | Outsourced development | N/A | No outsourced development currently |
| 8.31 | Separation of development, test and production | ✅ | Separate staging and production environments |
| 8.32 | Change management | ✅ | Change Management Policy (GOV-020) |
| 8.33 | Test information | ✅ | Synthetic test data; no production data in testing |
| 8.34 | Protection of information systems during audit testing | ✅ | Audit tools restricted; no prod access during testing |

---

## 3. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO
**Date:** March 10, 2026
`,

  "iso27001-risk-treatment": `# Risk Treatment Plan
**Document ID:** ISO27001-RTP-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO / CISO
**Classification:** Confidential — Internal

---

## 1. Purpose

This Risk Treatment Plan documents the selected treatment options for each identified risk, assigns ownership, and tracks implementation status.

---

## 2. Treatment Options

- **Mitigate**: Implement controls to reduce likelihood or impact
- **Accept**: Accept the risk as within tolerance; document rationale
- **Transfer**: Transfer risk to third party (insurance, contract)
- **Avoid**: Eliminate the activity that creates the risk

---

## 3. Treatment Actions

| Risk ID | Risk | Treatment | Control(s) | Owner | Target Date | Status |
|---------|------|-----------|-----------|-------|------------|--------|
| RSK-001 | Unauthorised access | Mitigate | AWS Cognito MFA, RBAC, JWT validation, org isolation | CEO | Implemented | ✅ Complete |
| RSK-002 | SQL injection | Mitigate | Drizzle ORM parameterised queries, input validation, npm audit | CEO | Implemented | ✅ Complete |
| RSK-003 | Segregation of duties | Accept + Compensate | HMAC audit trail, hash-chained logs, automated monitoring | CEO | Implemented | ✅ Complete |
| RSK-004 | AI data exposure | Mitigate | DPAs, no PII in prompts by design, prompt review | CEO | Implemented | ✅ Complete |
| RSK-005 | AWS outage | Mitigate | AWS HA architecture, BCDR plan, backup restoration | CEO | Implemented | ✅ Complete |
| RSK-006 | Credential compromise | Mitigate | Env vars in Replit Secrets, rotation procedure | CEO | Implemented | ✅ Complete |
| RSK-007 | No pen test | Accept | Risk acceptance register; schedule pen test Q3 2026 | CEO | Q3 2026 | 🔄 Scheduled |
| RSK-008 | GDPR non-compliance | Mitigate | Privacy policy, DPAs, ISO 27701 programme, retention policy | DPO | Implemented | ✅ Complete |
| RSK-009 | Data loss | Mitigate | Daily RDS snapshots, PITR, monthly restore tests | CEO | Implemented | ✅ Complete |
| RSK-010 | Malicious insider | Accept | Sole operator; periodic audit log review | CEO | Ongoing | ✅ Accepted |
| RSK-011 | Denial of service | Mitigate | CloudFront, rate limiting, WAF planned | CEO | Q2 2026 | 🔄 In progress |
| RSK-012 | Phishing | Mitigate | MFA, annual security awareness, phishing awareness training | CEO | Implemented | ✅ Complete |

---

## 4. Residual Risk Acceptance

All residual risks have been reviewed and accepted by management as within the organisation's risk tolerance. Residual medium risks (RSK-003, RSK-007) are documented in the Risk Acceptance Register and will be reviewed at the next management review.

---

## 5. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO / CISO
**Date:** March 10, 2026
`,

  "iso27001-isms-policy": `# Information Security Management System Policy
**Document ID:** ISO27001-ISMS-001
**Version:** 1.0
**Effective Date:** March 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022 — Clause 5.2
**Classification:** Internal

---

## 1. Management Commitment

I, [SIGNER_NAME], as CEO of [ORG_NAME], commit to establishing, implementing, maintaining, and continually improving an Information Security Management System (ISMS) in accordance with ISO/IEC 27001:2022.

---

## 2. ISMS Scope

The ISMS covers all aspects of the Halogate SaaS compliance management platform, including:

- Cloud infrastructure hosted on Amazon Web Services (AWS)
- The Halogate application software and APIs
- All data processed on behalf of customers
- All personnel and contractors with access to the above
- All third-party service providers with access to the above

Physical infrastructure operated by AWS is covered under the AWS shared responsibility model.

---

## 3. ISMS Objectives

The ISMS is designed to:

1. Protect the confidentiality, integrity, and availability of customer and business information
2. Identify and manage information security risks to an acceptable level
3. Comply with applicable legal, regulatory, and contractual obligations
4. Maintain customer trust and protect Halogate's commercial reputation
5. Continuously improve the organisation's security posture

---

## 4. Policy Statement

Halogate will:

- Conduct regular risk assessments and implement appropriate controls
- Maintain documented policies and procedures for all critical security processes
- Ensure all personnel understand their security responsibilities
- Monitor, measure, and review the effectiveness of the ISMS
- Subject the ISMS to independent audit at least annually
- Report on ISMS performance as part of the annual management review

---

## 5. Resources

Halogate commits to providing the resources necessary for the ISMS, including time, tooling, and where appropriate, external expertise.

---

## 6. Continual Improvement

The ISMS is reviewed at minimum annually. Findings from audits, incidents, and risk assessments are used to drive improvement. All improvement actions are tracked in the CAPA register.

---

**Signature:** _______________________________

**Name:** [SIGNER_NAME]

**Title:** [SIGNER_TITLE], [ORG_NAME]

**Date:** March 1, 2026
`,

  "iso27001-security-objectives": `# Information Security Objectives
**Document ID:** ISO27001-ISO-001
**Version:** 1.0
**Period:** 2026 (Annual)
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022 — Clause 6.2
**Classification:** Internal

---

## 1. Overview

Information security objectives are set annually and tracked as part of the ISMS management review. Objectives are SMART: Specific, Measurable, Achievable, Relevant, Time-bound.

---

## 2. 2026 Security Objectives

| # | Objective | Measure | Target | Due | Owner | Status |
|---|-----------|---------|--------|-----|-------|--------|
| SO-01 | Maintain SOC 2 Type 1 certification | Audit report issued | Q2 2026 | June 30, 2026 | CEO | 🔄 In progress |
| SO-02 | Complete all governance document sign-offs | 100% signed in portal | 59/59 | March 31, 2026 | CEO | 🔄 In progress |
| SO-03 | Zero critical or high residual risks in register | 0 high/critical residual | 0 | March 31, 2026 | CISO | ✅ Achieved |
| SO-04 | Monthly evidence records completed each month | 12/12 monthly records signed | 12/12 | December 2026 | CISO | 🔄 Ongoing |
| SO-05 | All critical vendors have signed DPAs | 100% DPA coverage | 5/5 | June 30, 2026 | DPO | ✅ Achieved |
| SO-06 | MFA enabled for all admin accounts | 100% MFA adoption | 100% | Implemented | CISO | ✅ Achieved |
| SO-07 | Security awareness training completed | Annual attestation signed | 1/1 | June 30, 2026 | CEO | 🔄 Pending |
| SO-08 | Penetration test completed | Test report received | 1 test | December 31, 2026 | CISO | 🔄 Scheduled |
| SO-09 | Zero data breaches requiring GDPR notification | Incident log reviewed | 0 | December 2026 | DPO | ✅ On track |
| SO-10 | 99.5% platform availability | Uptime monitoring | ≥99.5% | December 2026 | CEO | 🔄 Monitoring |

---

## 3. Tracking and Reporting

Security objectives are reviewed at each monthly management check-in and formally at the annual management review. Progress is updated in this document quarterly.

---

## 4. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO
**Date:** March 10, 2026
`,

  "iso27001-internal-audit-program": `# Internal Audit Program Approval
**Document ID:** GOV-044 / ISO27001-IAP-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Approved By:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022 — Clause 9.2
**Classification:** Internal

---

## 1. Purpose

This document approves the internal audit program for the Halogate ISMS for the period 2026.

---

## 2. Audit Programme Overview

In accordance with ISO 27001:2022 Clause 9.2, Halogate will conduct internal audits to determine whether the ISMS:

a) Conforms to the organisation's own requirements for its ISMS
b) Conforms to the requirements of ISO/IEC 27001:2022
c) Is effectively implemented and maintained

---

## 3. 2026 Audit Schedule

| Audit ID | Scope | Criteria | Planned Date | Auditor |
|---------|-------|---------|-------------|---------|
| AUD-2026-01 | ISMS Clause 4–10 conformance | ISO 27001:2022 | March/April 2026 | External (SOC 2 audit) |
| AUD-2026-02 | Annex A controls effectiveness | ISO 27001:2022 Annex A | Q2 2026 | Self-audit |
| AUD-2026-03 | Monthly evidence completeness | Internal evidence standards | Monthly | Self-audit |
| AUD-2026-04 | Risk register currency | Risk Management Policy | Q3 2026 | Self-audit |
| AUD-2026-05 | Vendor management cycle | Vendor Management Policy | Q4 2026 | Self-audit |

---

## 4. Audit Methodology

- **Document review**: Review policies, procedures, and evidence against requirements
- **Observation**: Observe actual practices against documented procedures
- **Testing**: Sample evidence records for completeness and accuracy
- **Interviews**: Self-interview / walkthrough of controls

---

## 5. Auditor Independence

As a sole-operator company, complete auditor independence is not achievable for internal audits. This is mitigated by:

- Using structured audit checklists to reduce bias
- Engaging an external SOC 2 auditor for independent assurance
- Maintaining an immutable audit log that cannot be retrospectively altered

---

## 6. Audit Outputs

Each internal audit will produce:
- Audit report with findings, observations, and non-conformities
- CAPA register entries for any non-conformities
- Input to the annual management review

---

## 7. Approval

The above audit program is approved for implementation.

**Name:** [SIGNER_NAME]
**Role:** CEO
**Date:** March 10, 2026
`,

  "iso27001-management-review": `# Management Review Minutes
**Document ID:** ISO27001-MRM-001
**Review Period:** Q1 2026 (January 1 — March 10, 2026)
**Review Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Chair:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022 — Clause 9.3
**Classification:** Confidential — Internal

---

## 1. Attendees

| Name | Role |
|------|------|
| [SIGNER_NAME] | CEO / CISO / DPO / Compliance Officer |

---

## 2. Review Inputs

### 2.1 Changes in External and Internal Issues
- SOC 2 Type 1 audit engagement initiated March 2026
- ISO 27001:2022 transition requirements reviewed
- No significant changes to threat landscape or regulatory requirements in Q1

### 2.2 Information Security Incidents
- **Q1 Incidents:** Zero confirmed security incidents
- Three low-severity events (failed authentication spikes) detected via audit log; all investigated and attributed to user error; no evidence of malicious activity

### 2.3 Risk Assessment Results
- Current risk register reviewed: 12 risks documented
- Zero critical or high residual risks
- Two medium residual risks (SoD, pen test) — accepted and documented
- Risk register is current and complete

### 2.4 Audit Findings
- SOC 2 Type 1 audit preparation in progress
- Internal document review: 30 of 59 governance documents have drafted content; sign-off in progress
- No prior audit non-conformities outstanding

### 2.5 Monitoring and Measurement Results
- Platform availability: approximately 99.8% (CloudWatch metrics, Q1)
- AI quality monitor: average validation score 82/100; no drift alerts triggered
- Backup restoration tests: completed January and February 2026; both passed
- Access review: completed February 2026; no orphaned accounts detected

### 2.6 Status of Objectives
- See Information Security Objectives (ISO27001-ISO-001) for current status
- 6 of 10 objectives on track; 4 in progress

### 2.7 Feedback from Customers
- Zero complaints related to security or privacy in Q1
- Customer satisfaction: [To be populated from in-app feedback data]

### 2.8 Status of Supplier and Partners
- AWS: SOC 2 Type II confirmed; no security notices
- OpenAI: SOC 2 Type II confirmed; DPA in place
- All critical vendors: compliant, no security incidents reported

---

## 3. Decisions and Actions

| Decision / Action | Owner | Due Date |
|------------------|-------|----------|
| Complete all 59 governance document sign-offs | CEO | March 31, 2026 |
| Engage SOC 2 auditor | CEO | April 2026 |
| Begin monthly records for March 2026 | CISO | March 31, 2026 |
| Schedule penetration test for Q3 2026 | CISO | Q3 2026 |
| Implement AWS WAF | CEO | Q2 2026 |

---

## 4. ISMS Continual Improvement

The management review concludes that the ISMS is operating effectively. The following improvements are identified:

1. Complete governance document sign-offs to achieve 100% coverage
2. Engage external pen test provider for independent vulnerability assessment
3. Implement AWS WAF to further reduce DoS risk

---

## 5. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO
**Date:** March 10, 2026
`,

  "iso27001-bcdr-policy": `# Business Continuity and Disaster Recovery Policy
**Document ID:** GOV-009 / ISO27001-BCDR-POL-001
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Standard:** ISO/IEC 27001:2022 — A.5.29, A.5.30
**Classification:** Internal

---

## 1. Purpose

This policy establishes Halogate's commitment to maintaining business continuity and defining disaster recovery requirements to protect service availability and customer data.

---

## 2. Scope

Applies to all Halogate systems, services, and data including the SaaS platform and all supporting infrastructure.

---

## 3. Policy Statements

### 3.1 Business Continuity Commitment
Halogate is committed to maintaining service availability of at least 99.5% and to recovering from disruptions within defined RTO and RPO targets (documented in BCDR Plan SOC2-BCDR-001).

### 3.2 Risk-Based Approach
Business continuity planning is based on a risk assessment of threat scenarios likely to affect service availability. The BCDR Plan documents prioritised scenarios and response procedures.

### 3.3 Backup Requirements
Critical data must be backed up at a frequency consistent with the RPO target (24 hours). Backups must be:
- Stored in a separate location from primary data
- Encrypted at rest
- Tested for restorability at least monthly

### 3.4 Recovery Procedures
Documented recovery procedures must exist for each critical system component and must be tested at least annually.

### 3.5 Communication During Incidents
In the event of a service disruption, customers must be notified within one hour of confirmed impact. Communication templates are maintained in the IRP (GOV-026).

---

## 4. Responsibilities

| Role | Responsibility |
|------|---------------|
| CEO | Policy approval; executive decision during major incidents |
| CISO | Operational response; technical recovery; communication |

---

## 5. Testing

The BCDR Plan is tested at minimum annually. Test results are documented in the BCDR Test Record (SOC2-BCDR-TEST). Monthly backup restoration tests provide ongoing assurance of backup recoverability.

---

## 6. Review

This policy is reviewed annually or following any significant incident, system change, or change in business operations.

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "gov-044-internal-audit-charter": `# Internal Audit Program Charter
**Document ID:** GOV-044
**Version:** 1.0
**Effective Date:** March 1, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], CEO
**Classification:** Internal

---

## 1. Purpose

This charter establishes the authority, scope, objectives, and operating standards for the Halogate internal audit programme.

---

## 2. Authority and Independence

The internal audit function operates under authority delegated by the CEO. Given Halogate's size (single operator), complete functional independence is not achievable. Compensating controls:
- Structured audit checklists reduce subjective bias
- All audit findings are logged in the immutable audit trail
- External independent assurance provided by SOC 2 auditor annually

---

## 3. Scope

The internal audit programme covers:
- ISMS conformance with ISO/IEC 27001:2022
- Governance document completeness and currency
- Monthly evidence record quality and timeliness
- Risk register currency and control effectiveness
- Vendor management cycle compliance
- SOC 2 Trust Service Criteria control design and operation

---

## 4. Objectives

1. Provide assurance that the ISMS is effectively implemented and maintained
2. Identify non-conformities and opportunities for improvement
3. Verify that corrective actions are implemented and effective
4. Support the annual management review with objective data
5. Prepare the organisation for external audit engagements

---

## 5. Standards and Methodology

Audits are conducted in accordance with:
- ISO/IEC 27001:2022 Clause 9.2 requirements
- AICPA Trust Service Criteria for SOC 2
- This charter

Audit methodology: document review, evidence sampling, walkthrough, and self-interview.

---

## 6. Audit Outputs

Each audit produces:
- Findings report (conforming, non-conforming, observations)
- CAPA entries for non-conformities
- Input to quarterly and annual management review

---

## 7. Approved By

**Name:** [SIGNER_NAME]
**Role:** CEO
**Date:** March 1, 2026
`,

  "sop-009-internal-audit": `# SOP-009 Internal Audit Execution
**Document ID:** SOP-009
**Version:** 1.0
**Effective Date:** March 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Classification:** Internal

---

## Purpose

This SOP defines the step-by-step procedure for executing an internal audit of the Halogate ISMS.

---

## Scope

Applies to all internal audits within the Halogate ISMS audit programme.

---

## Procedure

### Step 1: Audit Planning (1 week before)
1. Review the audit programme (GOV-044) to confirm scope
2. Prepare audit checklist aligned to applicable criteria (ISO 27001, SOC 2 TSC)
3. Gather prior audit reports and CAPA status
4. Schedule time block (allow 4–8 hours for full ISMS audit)

### Step 2: Document Review
1. Review all policies and procedures against requirements
2. Check version currency and approval dates
3. Verify that all required documents have been signed in governance portal
4. Note any documents that are expired, pending renewal, or missing

### Step 3: Evidence Review
1. Access the Evidence Hub in the Halogate portal
2. Sample monthly records for the audit period (minimum 2 months)
3. Verify: backup tests completed, access reviews done, vulnerability scans run
4. Check AI governance reports for quality issues or alerts
5. Review risk register for currency and unresolved items

### Step 4: Control Testing
1. Test logical access: attempt to access another org's data (should be blocked)
2. Test authentication: verify MFA is configured on admin account
3. Test audit log: verify hash integrity of recent entries
4. Test backup: spot-check most recent backup exists in AWS Console
5. Test governance sign-off: verify HMAC signature on a recent sign-off

### Step 5: Document Findings
1. Classify each finding:
   - **Conforming**: Evidence supports compliance
   - **Non-conforming (Major)**: Absence of control; significant gap
   - **Non-conforming (Minor)**: Control in place but documentation incomplete
   - **Observation**: Improvement opportunity, not a finding
2. Record findings in audit report template

### Step 6: Corrective Actions
1. For each non-conformity, create CAPA entry in portal
2. Assign owner (CEO), root cause, and target resolution date
3. Verify corrective actions are appropriate and proportionate

### Step 7: Management Review Input
1. Summarise findings in management review minutes
2. Update security objectives tracker
3. Archive audit report in Evidence Hub

---

## Records

- Completed audit checklist
- Audit findings report (AUD-[YYYY]-[NN])
- CAPA entries

---

*Approved By: [SIGNER_NAME], CEO — March 1, 2026*
`,

  // ─────────────────────────────────────────────────────────────
  // ISO 27701 — PRIVACY INFORMATION MANAGEMENT
  // ─────────────────────────────────────────────────────────────

  "iso27701-pims-policy": `# Privacy Information Management System (PIMS) Policy
**Document ID:** ISO27701-PIMS-001
**Version:** 1.0
**Effective Date:** March 1, 2026
**Owner:** [SIGNER_NAME], Data Protection Officer
**Standard:** ISO/IEC 27701:2019
**Classification:** Internal

---

## 1. Management Commitment

[ORG_NAME] is committed to establishing, implementing, maintaining, and continually improving a Privacy Information Management System (PIMS) in accordance with ISO/IEC 27701:2019, as an extension of our ISMS (ISO/IEC 27001:2022).

---

## 2. Purpose

This policy establishes Halogate's commitment to the protection of personal data and privacy as a core organisational value and legal obligation.

---

## 3. Scope

The PIMS covers:
- All personal data processed by Halogate as a data controller (our own users and customers)
- All personal data processed by Halogate as a data processor (personal data within customer accounts)
- All systems, processes, and third parties involved in personal data processing

---

## 4. Halogate's Role as Data Controller

Halogate acts as a data controller for:
- User account data (name, email, role)
- Authentication and session data
- Usage analytics and logs (pseudonymised)
- Billing and commercial contact data

---

## 5. Halogate's Role as Data Processor

Halogate acts as a data processor for personal data customers upload or generate within their accounts (e.g., staff names in access reviews, personnel roles, contact information in documents).

---

## 6. Privacy Principles

Halogate commits to:

1. **Lawfulness, fairness, and transparency**: Processing has a legal basis; privacy notices are provided
2. **Purpose limitation**: Data is collected for specified, explicit, legitimate purposes only
3. **Data minimisation**: Only data necessary for the stated purpose is collected
4. **Accuracy**: Reasonable steps are taken to maintain data accuracy
5. **Storage limitation**: Data is retained only as long as necessary; deletion policy enforced
6. **Integrity and confidentiality**: Technical and organisational measures protect personal data
7. **Accountability**: Halogate can demonstrate compliance with these principles

---

## 7. Legal Basis

Halogate processes personal data under the following lawful bases:
- **Contract**: Processing necessary to provide the SaaS service
- **Legal obligation**: Processing required by applicable law
- **Legitimate interests**: Processing for security monitoring, fraud prevention, product improvement

---

## 8. Data Subject Rights

Halogate supports data subjects' rights including access, rectification, erasure, restriction, portability, and objection. Requests are handled within 30 days per applicable law.

---

## 9. Data Breach Response

Privacy-related incidents are handled per the Incident Response Plan (GOV-026) with additional GDPR notification obligations as documented therein.

---

*Approved By: [SIGNER_NAME], DPO — March 1, 2026*
`,

  "iso27701-pii-processing-register": `# PII Processing Purposes Register
**Document ID:** ISO27701-PPR-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], DPO
**Standard:** ISO/IEC 27701:2019; GDPR Article 30 (Records of Processing Activities)
**Classification:** Confidential — Internal

---

## 1. Purpose

This register documents all purposes for which Halogate processes personal identifiable information (PII), as required by ISO/IEC 27701 and GDPR Article 30.

---

## 2. Halogate as Data Controller

| Processing Purpose | Data Categories | Data Subjects | Lawful Basis | Retention | Third Parties |
|-------------------|----------------|---------------|-------------|-----------|---------------|
| User account management | Name, email, role | Platform users | Contract | Duration of account + 6 months | AWS Cognito |
| Authentication | Email, hashed credentials, session tokens | Platform users | Contract | Session duration; logs 90 days | AWS Cognito |
| Platform usage analytics | Pseudonymised usage events, IP address | Platform users | Legitimate interests | 12 months | CloudWatch |
| Customer billing | Contact name, email, payment method (tokenised) | Customer contacts | Contract | Duration + 7 years (legal) | Stripe (future) |
| Security monitoring | IP address, user agent, access logs | Platform users | Legitimate interests | 90 days | AWS CloudWatch |
| Support communications | Name, email, issue description | Customers | Contract | 3 years | Email provider |
| Marketing communications | Name, email | Prospects (consent) | Consent | Until withdrawal | [Email tool] |

---

## 3. Halogate as Data Processor

| Customer Use Case | Data Categories | Data Controller | Lawful Basis (Controller's) | Retention |
|------------------|----------------|-----------------|----------------------------|-----------|
| Staff in access review records | Staff names, roles | Customer (our client) | Customer's legal basis | Per customer's instruction / DPA |
| Personnel names in IR records | Names, roles | Customer | Customer's legal basis | Per DPA |
| Contact details in vendor records | Contact name, email | Customer | Customer's legal basis | Per DPA |
| Any personal data in uploaded evidence | Variable | Customer | Customer's legal basis | Per DPA |

---

## 4. Sub-Processors

| Sub-Processor | Processing Activity | Country | Safeguard |
|--------------|--------------------|---------|-|
| AWS (Amazon Web Services) | Infrastructure hosting, database, storage, authentication | USA | SCCs / AWS DPA |
| OpenAI | AI inference for policy generation, compliance analysis | USA | OpenAI DPA; Enterprise agreement |
| AWS Bedrock | AI inference (Claude models) | USA | AWS DPA |
| Replit | Deployment platform | USA | Replit DPA |

---

## 5. International Transfers

Personal data is transferred to the United States for processing by AWS, OpenAI, and Replit. Transfers are protected by Standard Contractual Clauses (SCCs) incorporated in the relevant data processing agreements.

---

## 6. Review

This register is reviewed and updated whenever processing activities change and at minimum annually.

---

*Approved By: [SIGNER_NAME], DPO — March 10, 2026*
`,

  "iso27701-dpia-program": `# Data Protection Impact Assessment Programme
**Document ID:** ISO27701-DPIA-001
**Version:** 1.0
**Date:** March 10, 2026
**Organisation:** [ORG_NAME]
**Owner:** [SIGNER_NAME], DPO
**Standard:** ISO/IEC 27701:2019; GDPR Article 35
**Classification:** Confidential — Internal

---

## 1. Purpose

This document establishes Halogate's programme for conducting Data Protection Impact Assessments (DPIAs) in accordance with GDPR Article 35 and ISO/IEC 27701.

---

## 2. When a DPIA is Required

A DPIA is required before commencing processing that is likely to result in high risk to individuals, including:

- Systematic and extensive profiling or automated decision-making with significant effects
- Large-scale processing of special categories of data
- Systematic monitoring of publicly accessible areas
- Novel uses of AI or machine learning where outcomes significantly affect individuals
- Processing of children's data at scale

---

## 3. DPIA Trigger Assessment

For each new processing activity or significant change, the DPO assesses whether a DPIA is required using the checklist:

| Question | If Yes → |
|----------|----------|
| Does the processing involve systematic profiling? | DPIA required |
| Does the processing involve special category data? | DPIA likely required |
| Is AI used to make decisions about individuals? | DPIA required |
| Does the processing affect vulnerable individuals? | DPIA required |
| Is this processing new, novel, or untested? | Consult DPO |

---

## 4. DPIA Process

### Step 1: Describe the Processing
- Purpose and nature of processing
- Scope and context
- Data categories involved

### Step 2: Assess Necessity and Proportionality
- Is the processing necessary for the stated purpose?
- Could the purpose be achieved with less intrusive means?
- Does a lawful basis exist?

### Step 3: Identify and Assess Risks
- Risks to data subjects (not Halogate)
- Likelihood and severity of potential harm
- Existing controls that mitigate risk

### Step 4: Identify Mitigation Measures
- Technical measures (anonymisation, access controls, encryption)
- Organisational measures (training, policies, vendor controls)

### Step 5: Document and Decide
- Record DPIA conclusions
- If residual high risk remains: consult supervisory authority before proceeding
- Obtain DPO sign-off

---

## 5. Completed DPIAs

| DPIA ID | Processing Activity | Date | Outcome | DPO Sign-off |
|---------|--------------------|----|---------|------------|
| DPIA-001 | AI-generated compliance content using customer data | Feb 2026 | Acceptable — no special categories; no automated decisions with legal effects; DPA with OpenAI in place | ✅ GMJ |
| DPIA-002 | Halogate access log analysis for security monitoring | Feb 2026 | Acceptable — pseudonymised; legitimate interests lawful basis; proportionate | ✅ GMJ |

---

## 6. Review

The DPIA programme is reviewed annually or when significant changes occur to the regulatory landscape or processing activities.

---

*Approved By: [SIGNER_NAME], DPO — March 10, 2026*
`,

  // ─────────────────────────────────────────────────────────────
  // STANDARD OPERATING PROCEDURES (SOPs)
  // ─────────────────────────────────────────────────────────────

  "sop-010-change-management": `# SOP-010 Change Management Execution
**Document ID:** SOP-010
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Classification:** Internal

---

## Purpose

Step-by-step procedure for planning, reviewing, testing, deploying, and documenting changes to the Halogate production environment.

---

## Procedure

### Pre-Deployment Checklist (complete for every change)

- [ ] Change description documented
- [ ] Affected components identified
- [ ] Security impact assessed (new attack surface? credential changes? dependency updates?)
- [ ] Test plan defined
- [ ] Rollback plan defined

### For Code Changes
1. Write and commit code to feature branch (never directly to main)
2. Run test suite: npm test — all tests must pass
3. Run security checks: npm audit — no high/critical vulnerabilities
4. Review diff for secrets, hardcoded values, and SQL injection risks
5. Merge to main branch
6. Deploy via Replit deployment pipeline
7. Monitor CloudWatch error rates and latency for 30 minutes
8. If error rate increases > 5% above baseline: rollback immediately

### For Database Schema Changes
1. Write migration using Drizzle schema definition
2. Test migration in staging environment
3. Verify migration is reversible (down migration exists)
4. Run npm run db:migrate in production during low-traffic window
5. Confirm schema change applied correctly
6. Monitor application error rate post-migration

### For Infrastructure Changes
1. Document the change in configuration notes
2. Apply change to staging first
3. Verify no functional regression in staging
4. Apply to production
5. Update infrastructure documentation if required

### Post-Deployment
1. Add entry to monthly change log (REC-CHANGE-[YYYYMM]):
   - Change ID (CHNG-[YYYYMMDD]-[NN])
   - Date and time
   - Description
   - Components affected
   - Test result
   - Deployment outcome
2. Update any relevant documentation

### Emergency Changes
1. Implement minimum viable fix
2. Document action taken within 24 hours
3. Retrospective review within 5 business days
4. Add to change log with EX (emergency) flag

---

## Records
- Monthly Change Log (REC-CHANGE-[YYYYMM])

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "sop-011-access-review": `# SOP-011 Access Review Procedures
**Document ID:** SOP-011
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CISO
**Classification:** Internal

---

## Purpose

This SOP defines the monthly access rights review procedure to ensure all system access remains appropriate and that no unauthorised access exists.

---

## Scope

- Halogate platform user accounts (AWS Cognito)
- AWS IAM accounts and roles
- GitHub repository access
- Replit deployment access
- Any other system with access to production data or code

---

## Procedure

### Step 1: Pull Access Lists (Day 1 of month)

**Halogate Platform:**
1. Log in to AWS Cognito Console → User Pools
2. Export list of all active users
3. Note: user email, role, organisation, last login date

**AWS IAM:**
1. AWS Console → IAM → Users
2. Download credential report: IAM → Credential Report
3. Note: username, last used, MFA status, access key age

**GitHub:**
1. GitHub → Repository → Settings → Collaborators & Teams
2. Note: username, access level, last activity

**Replit:**
1. Review project team members

### Step 2: Review Each Account

For each account, confirm:
- [ ] Account is associated with an active person
- [ ] The access level is appropriate for the person's role
- [ ] No dormant accounts (no login in 90+ days) without justification
- [ ] MFA is enabled on all admin accounts

### Step 3: Take Actions

| Finding | Action |
|---------|--------|
| Dormant account (90+ days) | Disable account; document reason |
| Access level too high | Reduce to appropriate role |
| Unrecognised account | Immediately disable; investigate |
| MFA not enabled (admin) | Mandate MFA or remove admin role |

### Step 4: Document Review

Complete the Monthly Access Rights Review form:
- Review date
- Systems reviewed
- Total accounts reviewed
- Accounts modified or disabled (list with reason)
- Findings: Compliant / Non-compliant
- Reviewer signature

### Step 5: Sign Off in Governance Portal

Sign the Monthly Access Rights Review document (monthly-access-rights-review) in the governance portal.

---

## Records
- Monthly Access Rights Review (REC-ACCESS-[YYYYMM])

---

*Approved By: [SIGNER_NAME], CISO — February 1, 2026*
`,

  "sop-012-vendor-assessment": `# SOP-012 Vendor Assessment Execution
**Document ID:** SOP-012
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CISO
**Classification:** Internal

---

## Purpose

Annual vendor assessment procedure to ensure critical and important vendors continue to meet Halogate's security requirements.

---

## Procedure

### Step 1: Identify Vendors for Assessment
1. Pull current vendor list from Vendor Management Policy (SOC2-VMP-001)
2. Confirm risk classification for each (Critical / Important / Standard)
3. Schedule assessment for all Critical and Important vendors

### Step 2: For Each Critical Vendor

**Certification Check:**
- [ ] Does the vendor hold a current SOC 2 Type II report?
- [ ] Is an ISO 27001 certificate current?
- [ ] Download and review report (check scope covers services used)

**DPA Status:**
- [ ] Is a signed Data Processing Agreement in place?
- [ ] Does the DPA cover all processing activities?
- [ ] Are sub-processor notifications being received?

**Incident History:**
- [ ] Review vendor's public security bulletins / status page
- [ ] Check vendor's disclosed incidents in the past 12 months
- [ ] Confirm any incidents were handled appropriately

**Service Health:**
- [ ] Review vendor's availability/uptime for the past 12 months
- [ ] Confirm SLA was met
- [ ] Identify any operational concerns

**GDPR / Privacy:**
- [ ] Confirm vendor has valid international transfer mechanism (SCCs, adequacy)
- [ ] Confirm vendor's privacy commitments are current

### Step 3: Complete Assessment Form

For each vendor complete:
- Vendor name, assessment date
- Certification status (pass/fail for each check)
- Overall rating: Approved / Approved with conditions / Not approved
- Notes and any required follow-up actions

### Step 4: Sign Off

Sign the relevant vendor assessment document in the governance portal.

### Step 5: Follow Up

- Address any conditions within 30 days
- If vendor is "Not approved": escalate immediately; consider replacement

---

## Records
- AWS Vendor Assessment (soc2-aws-vendor-assessment)
- AI Services Vendor Assessment (soc2-ai-vendor-assessment)

---

*Approved By: [SIGNER_NAME], CISO — February 1, 2026*
`,

  "sop-013-incident-response": `# SOP-013 Incident Response Execution
**Document ID:** SOP-013
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CISO
**Classification:** Confidential — Internal

---

## Purpose

Step-by-step operational procedure for responding to a confirmed or suspected security incident.

---

## Immediate Response (First 60 minutes)

### 1. Detect and Validate
- [ ] Review alert source (CloudWatch / audit log / customer report)
- [ ] Confirm the event is a security incident, not a false positive
- [ ] Assign incident severity (P1–P4) per IRP classification matrix
- [ ] Open incident record in the incident log with timestamp

### 2. Initial Containment
- [ ] **If account compromise suspected**: immediately disable the account in AWS Cognito
- [ ] **If database attack suspected**: restrict database access; check for unusual queries in audit log
- [ ] **If API abuse suspected**: identify offending IP; apply CloudFront block rule
- [ ] Preserve evidence: capture screenshots, export relevant log segments

### 3. Notify (P1/P2 only)
- [ ] Draft customer communication (do not speculate; state facts and next steps)
- [ ] Post to status page if service is affected

---

## Investigation (Hours 1–4)

### 4. Root Cause Analysis
- [ ] Review audit logs for the 24 hours prior to detection
- [ ] Identify attack vector, entry point, and scope of access
- [ ] Determine whether customer data was accessed, modified, or exfiltrated

### 5. Eradication
- [ ] Remove cause of incident (patch, revoke, block)
- [ ] Rotate all potentially compromised credentials
- [ ] Verify no backdoors or persistence mechanisms remain

### 6. Recovery
- [ ] Restore from clean backup if data integrity is in doubt
- [ ] Verify application functionality post-recovery
- [ ] Monitor for recurrence for 72 hours

---

## Post-Incident (Within 5 business days)

### 7. Post-Incident Report
- [ ] Document full timeline of incident
- [ ] Root cause identified and documented
- [ ] Impact assessment: data affected, customers notified, regulatory notifications made
- [ ] Lessons learned
- [ ] Corrective actions raised in CAPA register

### 8. GDPR Assessment
- [ ] Did the incident involve personal data?
- [ ] If yes: did it meet Article 33 notification threshold?
- [ ] If yes: was notification made within 72 hours?
- [ ] Document decision and rationale regardless of outcome

### 9. Sign Off
- [ ] Sign incident report
- [ ] Add to Evidence Hub

---

## Records
- Incident Log (REC-INCIDENT-[YYYYMM])
- Post-Incident Report (INC-[YYYY]-[NN])

---

*Approved By: [SIGNER_NAME], CISO — February 1, 2026*
`,

  "sop-014-bcdr-testing": `# SOP-014 Business Continuity Testing
**Document ID:** SOP-014
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CEO
**Classification:** Internal

---

## Purpose

Annual procedure for testing the BCDR Plan to confirm it is viable and that recovery targets (RTO 4h, RPO 24h) are achievable.

---

## Testing Approach

Halogate conducts a **tabletop exercise** annually as the minimum BCDR test. A **functional restoration test** is conducted whenever infrastructure changes significantly.

---

## Annual Tabletop Exercise Procedure

### Step 1: Preparation (1 week before)
1. Select test scenario from BCDR Plan threat scenarios (rotate annually)
2. Review BCDR Plan — ensure procedures are current
3. Block 2–3 hours for the exercise

### Step 2: Scenario Walkthrough

For the selected scenario, walk through each recovery phase:

**Detection and Declaration:**
- How would this incident be detected?
- At what point would BCDR be invoked?
- Who needs to be notified and when?

**Containment / Failover:**
- What immediate containment steps are taken?
- Is a failover to backup region required?
- Walk through the procedure in the BCDR Plan step by step

**Data Recovery:**
- Which backup would be used (identify specific snapshot)?
- Walk through the RDS restoration procedure
- Estimate actual time to complete each step — does it meet RTO 4h?

**Communication:**
- Draft the customer notification
- Identify regulatory notification requirements

**Return to Normal:**
- What validation is required before returning to production?
- How long does full recovery take end-to-end?

### Step 3: Findings and Improvements
1. Document gaps found during exercise
2. Note steps that would exceed RTO/RPO
3. Create CAPA entries for any gaps
4. Update BCDR Plan if procedures need improving

### Step 4: Sign Off
1. Complete BCDR Test Record (soc2-bcdr-test-record)
2. Sign in governance portal
3. Archive in Evidence Hub

---

## Records
- BCDR Test Record (soc2-bcdr-test-record)
- CAPA entries for any gaps

---

*Approved By: [SIGNER_NAME], CEO — February 1, 2026*
`,

  "sop-015-backup-recovery": `# SOP-015 Data Backup and Recovery
**Document ID:** SOP-015
**Version:** 1.0
**Effective Date:** February 1, 2026
**Owner:** [SIGNER_NAME], CISO
**Classification:** Internal

---

## Purpose

This SOP defines backup and recovery procedures for all Halogate data, ensuring recoverability within the defined RPO (24 hours) and RTO (4 hours).

---

## Backup Assets

| Asset | Method | Frequency | Retention | Location |
|-------|--------|-----------|-----------|----------|
| PostgreSQL (RDS) | AWS automated snapshots | Daily (02:00 UTC) | 30 days | AWS S3 (same region) |
| PostgreSQL (RDS) | Point-in-time recovery | Continuous (transaction log) | 7 days | AWS managed |
| Application code | Git repository | Every commit | Indefinite | GitHub (private) |
| S3 documents | S3 versioning | Every modification | 90 days | AWS S3 |
| Environment configuration | Documented in secure notes | On change | Version controlled | Replit Secrets |

---

## Backup Verification Procedure (Monthly)

Run on the first Monday of each month:

1. **Log in** to AWS Console → RDS → Snapshots
2. **Confirm** most recent automated snapshot exists and is dated within 24 hours
3. **Confirm** snapshot status is "Available" (not "Failed")
4. **Restore** snapshot to a test RDS instance:
   - Select snapshot → Actions → Restore Snapshot
   - Use instance class db.t3.micro in staging VPC
   - Name instance halogate-restore-test-[YYYYMM]
5. **Connect** to restored instance using staging database credentials
6. **Validate** data:
   - SELECT COUNT(*) FROM users; — confirm > 0
   - SELECT COUNT(*) FROM governance_signoffs; — confirm > 0
   - SELECT MAX(created_at) FROM audit_logs; — confirm recent activity
7. **Delete** the test instance immediately after validation
8. **Document** result in backup restoration test record:
   - Snapshot date used, restore duration, validation queries, outcome (PASS/FAIL)
9. **Sign off** in governance portal (monthly-backup-restoration-test)

---

## Emergency Recovery Procedure

If the primary database is unavailable or compromised:

1. Invoke BCDR Plan (SOC2-BCDR-001)
2. Identify most recent clean snapshot (before incident)
3. Restore to new RDS instance (us-east-1 or failover region)
4. Update DATABASE_URL in Replit Secrets to point to new instance
5. Restart application via Replit deployment
6. Validate application health via /api/health endpoint
7. Notify customers via status page

**Target time for Steps 1–7: < 4 hours (RTO)**

---

## Recovery Point

The RPO is 24 hours. In worst case, up to 24 hours of data may be lost in a full database loss scenario. Point-in-time recovery reduces this to near-zero for most scenarios.

---

## Records
- Monthly Backup Restoration Test (REC-BACKUP-[YYYYMM])

---

*Approved By: [SIGNER_NAME], CISO — February 1, 2026*
`,

  // ─────────────────────────────────────────────────────────────
  // SOD RISK ACCEPTANCE
  // ─────────────────────────────────────────────────────────────

  "soc2-sod-risk-acceptance": `# Segregation of Duties Risk Acceptance & Compensating Controls
**Document ID:** SOC2-SoD-001
**Version:** 1.0
**Effective Date:** March 10, 2026
**Classification:** Internal — Audit Evidence
**Owner:** [SIGNER_NAME], CEO / CTO / CISO, [ORG_NAME]
**Review Cycle:** Annual (or upon material change to team structure)

---

## 1. Purpose

This document formally acknowledges the inherent Segregation of Duties (SoD) risk arising from [ORG_NAME]'s single-operator structure and records the compensating controls implemented to mitigate that risk to an acceptable level for purposes of the SOC 2 Type 1 audit assessment.

---

## 2. Risk Description

**Risk ID:** SOC2-SoD-001
**Trust Services Criteria:** CC1.2 (Board Oversight), CC1.3 (Organizational Structure), CC3.2 (Risk Assessment), CC6.1 (Logical & Physical Access)

In a conventional enterprise control environment, segregation of duties is achieved by distributing authority, access, and approval responsibilities across multiple individuals. This prevents any single person from initiating, authorising, and concealing an erroneous or fraudulent transaction.

[ORG_NAME] currently operates with a single full-time employee ([SIGNER_NAME]) who holds the roles of Chief Executive Officer, Chief Technology Officer, and acting Chief Information Security Officer. As a result, the following SoD gaps exist:

| Gap | Description | Relevant Criterion |
|-----|-------------|-------------------|
| SoD-G1 | Same individual initiates and approves production deployments | CC8.1 |
| SoD-G2 | Same individual has unrestricted logical access to all systems and data | CC6.1 |
| SoD-G3 | No independent internal reviewer for access provisioning decisions | CC6.2 |
| SoD-G4 | Financial and operational approvals not independently reviewed | CC1.3 |
| SoD-G5 | Internal audit function performed by the same individual being audited | CC4.1 |

---

## 3. Risk Acceptance Statement

Management formally accepts the residual SoD risk described in Section 2 for the period covered by this document. This acceptance is conditional on the continued operation of all five compensating controls described in Section 4. Should any compensating control become unavailable or ineffective, management commits to promptly reassessing this risk acceptance and implementing remediation actions.

**Accepted by:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date of Acceptance:** March 10, 2026

---

## 4. Compensating Controls

The following five compensating controls collectively provide detective and preventive mitigations across all identified SoD gaps.

### 4.1 Cryptographic Audit Trail (Blockchain-Anchored Evidence Chain)

All significant governance events, system changes, and access decisions are recorded in the \`evidence_chain_entries\` table and anchored to a public blockchain. Each entry carries a cryptographic hash of its content and a reference to the preceding entry, forming an append-only, tamper-evident chain. Any retroactive modification of evidence would break the chain hash and be immediately detectable.

- **Addresses:** SoD-G1, SoD-G2, SoD-G3, SoD-G4, SoD-G5
- **Verification:** Blockchain anchoring percentage monitored continuously; minimum threshold is 50% of entries.

### 4.2 Automated Real-Time Security Monitoring

Halogate deploys automated security monitoring that generates alerts for anomalous access patterns, configuration changes, and policy violations. These alerts are independent of the sole operator and create an objective, time-stamped record of system activity. Monitoring coverage is validated monthly via the Security Monitoring Procedures document (SOC2-SMP-001).

- **Addresses:** SoD-G1, SoD-G2
- **Verification:** DORA resilience program and monitoring procedures reviewed annually; no critical unresolved findings.

### 4.3 Version-Controlled Change Management

All production code changes are submitted, reviewed (self-reviewed with documented rationale), and merged via a Git pull request workflow with mandatory CI/CD pipeline validation. Each change record includes: author, timestamp, diff, test results, and reviewer attestation. This creates an independent, immutable audit trail for every production change that cannot be altered without detection.

- **Addresses:** SoD-G1
- **Verification:** Monthly Change Log (REC-CHANGE-[YYYYMM]) reviewed and signed monthly. SOC2-SoD-001 referenced in Change Management Policy (SOP-010).

### 4.4 External Security Oversight — Gilliam Security LLC

Halogate engages Gilliam Security LLC as an independent external security advisor. Gilliam Security provides:

- Periodic security posture reviews and advisory communications
- Independent assessment of security controls and risk treatments
- External perspective on SoD compensating control adequacy

This external oversight relationship satisfies the spirit of board-level or audit committee oversight for a pre-revenue startup, providing an independent third-party voice on security governance matters.

- **Contact:** Gilliam Security LLC (independent security advisory firm)
- **Engagement Basis:** Ongoing advisory relationship; communications maintained via email and SMS
- **Addresses:** SoD-G4, SoD-G5
- **Verification:** ISO Communication Records maintained; external communication records reviewed quarterly.

### 4.5 Public Security Posture Transparency

Halogate maintains a publicly accessible security posture page at **https://www.halogate.io/security-posture** that discloses:

- Security certifications and audit status
- Data handling and encryption practices
- Incident response commitments
- Third-party security relationships

Public disclosure of security posture creates accountability to customers, regulators, and auditors. It also provides an external check: any material deviation from stated security practices would be observable by the public and could trigger scrutiny from external stakeholders.

- **Addresses:** SoD-G4 (accountability), SoD-G5 (external visibility)
- **Verification:** Page maintained and reviewed at each management review cycle.

---

## 5. Residual Risk Assessment

After application of all five compensating controls, management assesses the residual SoD risk as follows:

| Dimension | Rating | Rationale |
|-----------|--------|-----------|
| Likelihood of undetected fraudulent act | **Low** | Blockchain-anchored audit trail + automated monitoring make concealment impractical |
| Likelihood of undetected error | **Low** | PR-based change management + CI/CD pipeline validation catch errors before production |
| Impact if residual risk materialises | **Medium** | Single-operator company; limited blast radius for any single erroneous transaction |
| Overall Residual Risk | **Low–Medium** | Acceptable for a pre-revenue startup; to be re-evaluated at Series A or when headcount exceeds 3 |

---

## 6. Remediation Roadmap

Management commits to the following milestones to progressively reduce the SoD risk:

| Milestone | Target Date | Description |
|-----------|-------------|-------------|
| Formalise Gilliam Security engagement | Q2 2026 | Execute a written advisory engagement letter with Gilliam Security LLC |
| Hire second technical employee | Post-Series A | Enable peer review for production deployments |
| Appoint independent board member or audit committee | Post-Series A | Establish formal governance oversight function |
| Separate CISO / CTO roles | Post-Series A | Divide security oversight from engineering authority |

---

## 7. Document Control

| Version | Date | Author | Summary of Changes |
|---------|------|--------|-------------------|
| 1.0 | March 10, 2026 | [SIGNER_NAME] | Initial issue |

---

## 8. Attestation

I, the undersigned, confirm that I have read and understood the SoD risk described in this document, that the compensating controls are implemented and operating as described, and that I formally accept the residual risk on behalf of [ORG_NAME]

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** March 10, 2026
**Next Review Due:** March 10, 2027
`,

  "soc2-complaint-management-policy": `# Privacy Complaint Management Policy & Escalation Procedures
**Document ID:** SOC2-CMP-001
**Effective Date:** [DD Month YYYY]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], [SIGNER_TITLE]
**Classification:** Internal — Audit Evidence (SOC 2 P8.1, P8.9, P8.10)

---

## 1. Purpose

This document establishes the formal process for receiving, tracking, investigating, and resolving privacy complaints from data subjects, customers, and regulatory bodies. It satisfies SOC 2 Trust Services Criteria P8.1 (Privacy Complaints), P8.9 (Privacy Complaint Tracking), and P8.10 (Escalation Procedures).

## 2. Scope

This policy applies to all privacy-related complaints received by [ORG_NAME] through any channel including:
- Customer support tickets
- Data subject access request portal
- Direct email to the DPO
- Regulatory authority correspondence

## 3. Complaint Intake

| Field | Description |
|-------|-------------|
| Intake Channels | Support portal, DSAR portal, DPO email, postal mail |
| Acknowledgment SLA | Within 2 business days of receipt |
| Ticket Format | PC-[TIMESTAMP]-[ID] |
| Initial Triage | Severity assessment (Low/Medium/High/Critical) |

## 4. Classification & Severity

| Severity | Definition | Response SLA |
|----------|------------|--------------|
| Critical | Regulatory investigation, data breach related | 24 hours |
| High | Systemic privacy failure, multiple subjects affected | 3 business days |
| Medium | Individual rights violation, processing error | 7 business days |
| Low | General inquiry, minor concern | 14 business days |

## 5. Escalation Procedures

| Trigger | Escalation Path | Timeframe |
|---------|-----------------|-----------|
| SLA breach (>50% elapsed, no resolution) | DPO notification | Automatic |
| Critical severity | CEO + Legal counsel | Immediate |
| Regulatory authority complaint | DPO + External counsel | Within 24 hours |
| Repeat complaint (same issue, 3+ occurrences) | CISO + Process review | Within 48 hours |

## 6. Resolution & Documentation

All complaints must be:
1. Documented with full investigation notes
2. Resolved with written notification to the complainant
3. Linked to any corrective actions or DSAR requests
4. Reviewed for systemic issues during monthly governance review

## 7. Attestation

I, the undersigned, attest that this Privacy Complaint Management Policy has been reviewed, approved, and is actively implemented within [ORG_NAME].

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [DD Month YYYY]
**Next Review Due:** [Next Review Date]
`,

  "soc2-retention-policy-attestation": `# Data Retention Schedule Attestation
**Document ID:** SOC2-RET-001
**Effective Date:** [DD Month YYYY]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], [SIGNER_TITLE]
**Classification:** Internal — Audit Evidence (SOC 2 P5.1, P5.2, P5.3, P5.4)

---

## 1. Purpose

This document attests that [ORG_NAME] maintains documented retention schedules for all personal data categories, conducts periodic reviews, and implements automated enforcement mechanisms as required by SOC 2 Trust Services Criteria P5.1-P5.4.

## 2. Retention Schedule Summary

| Data Category | Retention Period | Legal Basis | Disposal Method | Automated |
|--------------|------------------|-------------|-----------------|-----------|
| Customer PII | 3 years post-contract | Contractual necessity | Crypto-shredding | Yes |
| Transaction records | 7 years | Tax/regulatory obligation | Secure deletion | Yes |
| Audit logs | 5 years | Compliance requirement | Automated purge | Yes |
| Support tickets | 2 years post-resolution | Legitimate interest | Secure deletion | Yes |
| Marketing consent | Until withdrawal + 30 days | Consent | Database purge | Yes |
| Blockchain evidence | Permanent (on-chain) | Legal obligation | N/A (immutable) | N/A |

## 3. Review Process

- **Review Frequency:** Quarterly
- **Reviewer:** Data Protection Officer
- **Last Review Date:** [DD Month YYYY]
- **Methodology:** Cross-reference retention periods against current legal requirements, purpose limitations, and data minimisation principles

## 4. Automated Enforcement

| Mechanism | Status | Description |
|-----------|--------|-------------|
| Scheduled purge jobs | Active | Daily scan for data exceeding retention period |
| Crypto-shredding | Active | Key destruction for blockchain-linked personal data |
| Destruction certificates | Active | Automated generation upon successful disposal |
| Audit trail | Active | Immutable log of all retention actions |

## 5. Attestation

I, the undersigned, attest that the data retention schedules documented above are current, reviewed, and actively enforced within [ORG_NAME].

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [DD Month YYYY]
**Next Review Due:** [Next Review Date]
`,

  "soc2-correction-propagation-attestation": `# Data Correction Propagation Verification
**Document ID:** SOC2-DCP-001
**Effective Date:** [DD Month YYYY]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], [SIGNER_TITLE]
**Classification:** Internal — Audit Evidence (SOC 2 P7.4)

---

## 1. Purpose

This document verifies that [ORG_NAME] implements procedures to propagate data corrections to all third parties who previously received the affected personal data, as required by SOC 2 Trust Services Criteria P7.4 (Data Correction Propagation).

## 2. Process Overview

When a data subject requests correction of their personal data:
1. **Correction Applied** — The correction is made in [ORG_NAME]'s systems
2. **Third-Party Identification** — All recipients of the incorrect data are identified from the data processing register
3. **Notification Sent** — Each third party is notified of the correction with a formal correction notice
4. **Confirmation Tracked** — Acknowledgment of correction is tracked for each recipient
5. **Verification** — DPO verifies all propagations are confirmed before closure

## 3. Third-Party Notification Template

Each correction notice includes:
- Data subject identifier (pseudonymised)
- Description of the incorrect data
- Corrected values
- Date of original disclosure
- Request for confirmation of correction within 14 business days

## 4. Metrics

| Metric | Target | Current Period |
|--------|--------|----------------|
| Notification sent within 5 business days | 100% | [N]% |
| Third-party confirmation rate | >95% | [N]% |
| Average propagation completion time | <14 days | [N] days |
| Corrections requiring escalation | <5% | [N]% |

## 5. Attestation

I, the undersigned, verify that the data correction propagation procedures described above are implemented, actively monitored, and compliant with SOC 2 P7.4 requirements.

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [DD Month YYYY]
**Next Review Due:** [Next Review Date]
`,

  "soc2-subject-rights-policy": `# Data Subject Rights Policy & Procedures
**Document ID:** SOC2-DSR-001
**Effective Date:** [DD Month YYYY]
**Organisation:** [ORG_NAME]
**Prepared By:** [SIGNER_NAME], [SIGNER_TITLE]
**Classification:** Internal — Audit Evidence (SOC 2 P8.2-P8.8)

---

## 1. Purpose

This document establishes the formal policies and procedures for fulfilling data subject rights as required by SOC 2 Trust Services Criteria P8.2 through P8.8, including DSAR automation, right to access, erasure, portability, restriction, objection, and response timeframes.

## 2. Supported Rights

| Right | SOC 2 Control | Implementation | SLA |
|-------|---------------|----------------|-----|
| Access (P8.3) | DSAR portal + automated export | 30 days (GDPR) / 45 days (CCPA) | Active |
| Erasure (P8.4) | Crypto-shredding + secure deletion | 30 days | Active |
| Portability (P8.5) | JSON/CSV export via DSAR portal | 30 days | Active |
| Restriction (P8.6) | Processing flag in user record | 72 hours | Active |
| Objection (P8.7) | Processing halt + review | 30 days | Active |
| Response Timeframes (P8.8) | Automated SLA tracking + alerts | Jurisdiction-specific | Active |

## 3. DSAR Automation (P8.2)

| Capability | Status |
|-----------|--------|
| Online submission portal | Active |
| Automated ticket generation | Active |
| Identity verification | Active |
| SLA countdown tracking | Active |
| Automated escalation at 50% elapsed | Active |
| Data export packaging | Active |
| PII redaction (third-party data) | Active |

## 4. Response Timeframes by Jurisdiction

| Jurisdiction | Standard SLA | Extension Allowed | Extension Period |
|-------------|-------------|-------------------|-----------------|
| GDPR (EU/EEA) | 30 days | Yes | +60 days (complex) |
| CCPA (California) | 45 days | Yes | +45 days |
| POPIA (South Africa) | 30 days | No | N/A |
| NDPR (Nigeria) | 30 days | Yes | +30 days |

## 5. Attestation

I, the undersigned, attest that all data subject rights listed above are implemented, documented, and actively enforced within [ORG_NAME].

**Signed:** [SIGNER_NAME]
**Title:** [SIGNER_TITLE], [ORG_NAME]
**Date:** [DD Month YYYY]
**Next Review Due:** [Next Review Date]
`,

};
