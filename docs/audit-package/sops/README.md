# Operational SOPs - Implementation Guide

This directory contains the complete set of operational Standard Operating Procedures (SOPs) designed to address the critical gaps identified in "Project Glass & Vault" privacy compliance program.

## Purpose

These SOPs transform privacy policies from "paper shields" into operational reality by providing detailed procedures, automation scripts, and training materials for day-to-day privacy operations.

## Document Overview

### Core SOPs

| Document                                                                             | ID                 | Purpose                                                                                        | Owner        |
| ------------------------------------------------------------------------------------ | ------------------ | ---------------------------------------------------------------------------------------------- | ------------ |
| **[01_DSR_Verification_SOP.md](./01_DSR_Verification_SOP.md)**                       | DSR-SOP-001        | Three-tier verification process for Data Subject Access Requests to prevent social engineering | DPO          |
| **[02_Crypto_Shredding_Execution_SOP.md](./02_Crypto_Shredding_Execution_SOP.md)**   | DSR-SOP-002        | Technical procedures for cryptographic data erasure, including manual overrides                | DevOps + DPO |
| **[03_Privacy_Training_Culture_Manual.md](./03_Privacy_Training_Culture_Manual.md)** | PRIVACY-SOP-003    | Comprehensive training program with quarterly testing and phishing simulations                 | DPO + HR     |
| **[04_Privacy_Council_Charter.md](./04_Privacy_Council_Charter.md)**                 | GOV-CHARTER-001    | Cross-functional governance structure to prevent privacy silos                                 | DPO (Chair)  |
| **[05_Regulatory_Horizon_Scanning.md](./05_Regulatory_Horizon_Scanning.md)**         | COMPLIANCE-SOP-005 | Proactive monitoring of regulatory changes across jurisdictions                                | DPO + Legal  |

### Supporting Code

Located in `/server/operational-sops/`:

- **`crypto-shredding.ts`** - Automated crypto-shredding implementation with KMS integration
- **`dsar-verification.ts`** - Three-tier verification system implementation
- **`regulatory-scanner.ts`** - Automated RSS feed monitoring and alert system

## The Five Operational Gaps (Now Addressed)

### Gap 1: DSR Verification Without Social Engineering Risk

**Problem:** DSAR form existed, but no internal verification "truth table"
**Solution:** DSR-SOP-001 with three verification tiers based on request sensitivity
**Key Innovation:** "No-Wallet-Link" rule prevents linking wallet addresses to PII without cryptographic proof

### Gap 2: Crypto-Shredding Manual Overrides

**Problem:** Policy existed, but DevOps lacked instructions when automation failed
**Solution:** DSR-SOP-002 with four manual override scenarios
**Key Innovation:** Multi-region key deletion procedures and HSM failure protocols

### Gap 3: Privacy Training & Compliance Culture

**Problem:** No documented training = "paper shield" policies
**Solution:** PRIVACY-SOP-003 with three-tier training model and quarterly testing
**Key Innovation:** Phishing simulation tests to validate real-world preparedness

### Gap 4: Cross-Functional Privacy Council

**Problem:** DPO isolated from CTO - no formal communication structure
**Solution:** GOV-CHARTER-001 establishing monthly council with decision-making authority
**Key Innovation:** DPO veto power on high-risk features

### Gap 5: Regulatory Horizon Scanning

**Problem:** No process to stay current with monthly law changes
**Solution:** COMPLIANCE-SOP-005 with automated monitoring across 12 jurisdictions
**Key Innovation:** Three-layer system (automated alerts → expert analysis → council review)

## Implementation Checklist

### Phase 1: Foundation (Week 1-2)

- [ ] Read and approve all SOPs at executive level
- [ ] Appoint SOP owners (DPO, Legal, HR, DevOps leads)
- [ ] Set up Privacy Council calendar (first meeting within 2 weeks)
- [ ] Create `#privacy-council` Slack channel
- [ ] Purchase required tools (OneTrust or Vanta, LMS platform)

### Phase 2: Technical Setup (Week 3-4)

- [ ] Deploy crypto-shredding automation (`server/operational-sops/crypto-shredding.ts`)
- [ ] Set up KMS key structure for per-user encryption
- [ ] Configure DSAR verification system (`dsar-verification.ts`)
- [ ] Deploy regulatory scanner (`regulatory-scanner.ts`)
- [ ] Set up RSS feed aggregation (cron job: daily at 9am)

### Phase 3: Training Launch (Week 5-6)

- [ ] Create e-learning modules (Tier 1, Tier 2, Tier 3)
- [ ] Film "DPO Welcome" video
- [ ] Design quiz questions (20 questions per tier)
- [ ] Set up training certificates in `/AUDIT-EVD/training-certificates/`
- [ ] Schedule Privacy Awareness Month (January)

### Phase 4: Council Operations (Week 7-8)

- [ ] Hold first Privacy Council meeting
- [ ] Review first regulatory scan digest
- [ ] Establish action item tracking (Jira board)
- [ ] Create PIA review queue
- [ ] Set up Privacy Council dashboard (KPIs)

### Phase 5: Full Operations (Week 9+)

- [ ] Process first DSAR through new verification system
- [ ] Execute first crypto-shredding operation
- [ ] Launch quarterly phishing test
- [ ] Generate first enforcement trends report
- [ ] Conduct training completion audit

## Key Performance Indicators (KPIs)

### Verification & DSARs

- DSAR response time: <30 days (Target: 100%)
- Verification success rate by tier: >95%
- Failed verification (suspected fraud): Document all

### Crypto-Shredding

- Shredding operations completed on time: 100%
- Manual overrides required: <10% of operations
- Verification success rate: 100%

### Training

- Training completion rate: 100%
- Average quiz score: >90%
- Phishing test pass rate: >85%

### Governance

- Privacy Council meeting attendance: >90%
- PIA review time: <5 business days
- Action items completed on time: >85%

### Regulatory Compliance

- Regulatory changes detected: >95%
- Policy updates completed before effective date: 100%
- Zero late implementations

## Integration with Existing Systems

These SOPs integrate with:

### Policies (Already Implemented)

- Policy 01: Core Privacy Governance
- Policy 02: Data Minimization & Storage
- Policy 03: Cryptographic Key Management
- Policy 04: Smart Contract Privacy Engineering
- Policy 05: IAM and Access Control
- Policy 06: Geographic Data Residency

### Infrastructure

- AWS KMS / CloudHSM for key management
- Multi-region database architecture
- Privacy linter (pre-commit hooks)
- DSAR web form
- Certificate of Destruction generator

### Monitoring & Observability

- CloudWatch alarms for failed key deletions
- Stuck shredding detection (daily cron)
- Privacy linter failure tracking
- Regulatory alert aggregation

## Training Requirements

All staff must complete training based on role:

| Role              | Required SOPs                    | Frequency           |
| ----------------- | -------------------------------- | ------------------- |
| **All Employees** | SOP-003 Tier 1                   | Annual + Onboarding |
| **Engineers**     | SOP-001, SOP-002, SOP-003 Tier 2 | Bi-annual           |
| **DevOps**        | SOP-002 (full), SOP-003 Tier 2   | Bi-annual           |
| **Product**       | SOP-001, SOP-003 Tier 2, SOP-004 | Bi-annual           |
| **Privacy Team**  | All SOPs                         | Quarterly workshops |
| **Executive**     | SOP-004, SOP-005                 | Annual + as needed  |

## Audit Evidence Collection

For SOC 2 Type II and ISO 27701 certification, maintain:

### Documentation

- [ ] All SOP versions with change history
- [ ] Privacy Council meeting minutes (7-year retention)
- [ ] PIA approvals with DPO signatures
- [ ] Training certificates for all employees
- [ ] Phishing test results (anonymized)

### Technical Evidence

- [ ] Crypto-shredding logs with verification timestamps
- [ ] DSAR response time metrics
- [ ] Privacy linter failure reports
- [ ] Regulatory scan summaries (monthly)

### Operational Evidence

- [ ] Near-miss incident reports
- [ ] Enforcement trend analyses (quarterly)
- [ ] Vendor privacy assessments
- [ ] Policy update changelog

## Emergency Contacts

### Internal

- **DPO:** dpo@company.com
- **Privacy Council:** privacy-council@company.com
- **Security Team:** security@company.com
- **Legal:** legal@company.com

### External

- **Privacy Law Firm:** [Contact details in SOP-005]
- **KYC Vendor Support:** [For liveness verification issues]
- **AWS Support:** [For HSM/KMS emergencies]

### Regulatory Authorities

- **Ireland DPC:** +353 (0)761 104 800 (EU lead supervisory authority)
- **California AG:** (916) 210-6276 (CCPA)
- **FTC:** cryptoassets@ftc.gov (US federal)

## Continuous Improvement

These SOPs should be treated as living documents:

- **Quarterly Reviews:** Privacy Council reviews SOP effectiveness
- **Annual Updates:** Full revision cycle with staff feedback
- **Incident-Driven Updates:** Update immediately after near-misses
- **Regulatory Updates:** Revise when new laws require changes

## Questions?

Contact the Data Protection Office:

- Email: dpo@company.com
- Office Hours: Fridays 3-4pm
- Slack: #privacy-council

---

**Document Version:** 1.0
**Last Updated:** 2026-01-07
**Next Review:** 2026-04-07 (Quarterly)
**Classification:** Internal - Confidential
