# External Legal Review Checklist for Halogate Legal Documentation

**Version 1.0 | Created: January 7, 2026**

## Purpose

This checklist guides external legal counsel review of Halogate's legal documentation to ensure maximum defensibility, regulatory compliance, and commercial reasonableness. Recommended review frequency: Annually or upon material business changes.

---

## I. REVIEWER QUALIFICATIONS

External counsel should have expertise in:

- [ ] SaaS/Cloud services agreements
- [ ] Data privacy law (GDPR, CCPA, state privacy laws)
- [ ] Blockchain/cryptocurrency regulations (MiCA, Travel Rule, FinCEN)
- [ ] B2B commercial contracts
- [ ] Texas business law and contract enforcement

**Recommended Firms/Specialists:**

- SaaS commercial counsel with technology transaction experience
- Privacy counsel with GDPR/CCPA implementation experience
- Blockchain regulatory specialist (for crypto-specific provisions)

---

## II. MASTER SERVICES AGREEMENT (MSA) REVIEW

### A. Liability and Risk Allocation

- [ ] **Liability caps reasonable for industry and tier** (Compare to market: SaaS standard is 12-24 months fees; we use tiered 12-36 months)
- [ ] **Carve-outs appropriately defined** (data breach, IP infringement, confidentiality, gross negligence)
- [ ] **Insurance disclosure accurate** ($5M cyber liability - verify with insurance provider)
- [ ] **Consequential damages exclusion enforceable** in Texas and key customer jurisdictions
- [ ] **No language suggesting operational inadequacy** ("lean team" language removed per assessment)

**Red Flags to Check:**

- [ ] Unlimited liability for any category
- [ ] Liability caps lower than comparable SaaS providers
- [ ] Missing insurance disclosure (creates perception of inadequate coverage)
- [ ] Overly broad exclusions that courts might find unconscionable

---

### B. Warranties and Disclaimers

- [ ] **Limited warranties appropriately scoped** (conform to Documentation, industry standards, commercially reasonable security)
- [ ] **Compliance disclaimer clear and prominent** (Service facilitates compliance, doesn't guarantee it)
- [ ] **No blanket "AS IS" disclaimer** that conflicts with marketed compliance purpose
- [ ] **Remedy for warranty breach specified** (service correction or pro-rated refund)

**Red Flags to Check:**

- [ ] Promises of "guaranteed compliance" or "audit success"
- [ ] Warranties that can't be fulfilled (100% uptime, error-free)
- [ ] Conflicting warranties in marketing vs. contract

---

### C. Force Majeure

- [ ] **Pandemic/epidemic language sufficiently specific** (government lockdowns, shelter-in-place, business restrictions)
- [ ] **Blockchain-specific provisions** (network failures, hard forks, consensus issues)
- [ ] **Mitigation obligations documented** (not just notice requirement)
- [ ] **Termination rights if prolonged** (60+ days for substantial performance failure)

**Review Questions:**

- Would this clause have protected us during COVID-19 lockdowns?
- Are cryptocurrency infrastructure failures adequately covered?
- Do we have obligation to maintain backup systems/staff?

---

### D. Data Protection and Privacy

- [ ] **AI/ML data usage provisions clear** (differential privacy, opt-out rights, no unauthorized training)
- [ ] **Third-party AI sub-processor restrictions** (OpenAI cannot train on customer data)
- [ ] **Customer data ownership clearly stated** (customer owns, we license to process)
- [ ] **Aggregated/anonymized data usage permitted** (for benchmarking, product improvement)

**Compliance Check:**

- [ ] Provisions comply with GDPR Article 6 (lawful basis)
- [ ] Consistent with AI Transparency Statement (to be published)
- [ ] Opt-out doesn't break core functionality

---

## III. DATA PROCESSING AGREEMENT (DPA) REVIEW

### A. GDPR Article 28 Compliance

- [ ] **All Article 28(3) requirements addressed:**
  - [ ] Process only on documented instructions
  - [ ] Confidentiality obligations on personnel
  - [ ] Appropriate security measures
  - [ ] Sub-processor engagement restrictions
  - [ ] Assistance with data subject rights
  - [ ] Assistance with security obligations
  - [ ] Deletion or return of data post-termination
  - [ ] Audit rights

**Verification:**

- [ ] Security measures specified in Annex II (AES-256, TLS 1.3, MFA, etc.)
- [ ] Processing details in Annex I (purpose, data categories, subjects)
- [ ] Sub-processor list publicly accessible (halogate.io/legal/subprocessors)

---

### B. International Data Transfers

- [ ] **Standard Contractual Clauses (SCCs) incorporated** by reference
- [ ] **Transfer Impact Assessment (TIA) completed** and available on request
- [ ] **Disaster recovery temporary transfer provisions** (72-hour emergency, 30-day extended)
- [ ] **CDN/edge caching provisions** (non-personal data only without safeguards)
- [ ] **Permanent relocation requires consent** (30-day notice)

**Regulatory Risk Assessment:**

- [ ] SCCs are current version (EU Commission 2021 SCCs)
- [ ] TIA addresses Schrems II requirements
- [ ] Disaster recovery provisions won't violate data localization laws

---

### C. CCPA/CPRA Compliance

- [ ] **Service Provider certification** (Section 8)
- [ ] **No selling or sharing of personal information**
- [ ] **No retention/use beyond direct business relationship**
- [ ] **No combining data from other sources** (without permission)
- [ ] **Notice to customer if unable to comply**

---

## IV. SERVICE LEVEL AGREEMENT (SLA) REVIEW

### A. Uptime Commitments

- [ ] **99.9% uptime target achievable** with current infrastructure
- [ ] **Exclusions properly defined** (scheduled maintenance, force majeure, customer-caused)
- [ ] **Service credits reasonable** (10-100% based on severity)
- [ ] **Measurement methodology transparent** (third-party monitoring, 5-min intervals)

**Operational Verification:**

- [ ] Historical uptime data supports 99.9% commitment
- [ ] Monitoring infrastructure adequate
- [ ] Service credit process documented and automated

---

### B. Support Response Times

- [ ] **P1/P2/P3/P4 definitions clear and objective**
- [ ] **Response times achievable** with current staffing (P1: 2 hours 24/7)
- [ ] **Escalation procedures documented**
- [ ] **Priority reclassification rights balanced** (provider can reclassify with justification)

---

## V. ENCRYPTION KEY MANAGEMENT POLICY REVIEW

### A. Crypto-Shredding Provisions

- [ ] **Mandatory pre-deletion checklist implemented** (spoliation risk mitigation)
- [ ] **Legal counsel attestation required**
- [ ] **Litigation hold verification**
- [ ] **Financial record retention check**
- [ ] **Downstream processor consent verification**
- [ ] **Penalty of perjury attestation**

**Litigation Risk Assessment:**

- [ ] Checklist provides adequate protection against spoliation claims
- [ ] Customer bears responsibility for legal consequences
- [ ] Emergency deletion has accelerated checklist (4-hour legal review)

---

### B. Post-Quantum Cryptography

- [ ] **NIST PQC monitoring commitment**
- [ ] **24-month implementation timeline** from NIST final standards
- [ ] **Hybrid cryptography approach** during transition
- [ ] **Cryptographic agility architecture** described
- [ ] **Customer communication: 12-month advance notice**

**Technical Feasibility:**

- [ ] KMS provider roadmap aligns with commitment
- [ ] Implementation timeline realistic
- [ ] Backward compatibility addressed

---

### C. Backup Recovery Testing

- [ ] **Quarterly testing mandate**
- [ ] **Full end-to-end recovery simulation**
- [ ] **Documentation requirements** (date, participants, results, issues)
- [ ] **Failed test remediation** (re-test within 10 days)
- [ ] **Security Officer review**

---

## VI. RESELLER AND PARTNER AGREEMENTS REVIEW

### A. Reseller MSA

- [ ] **Level 1/Level 2 support responsibilities clear**
- [ ] **User counting methodology** defined (active user = auth'd once/month)
- [ ] **Wholesale pricing vs. end-user pricing** (reseller can markup but not below 80% of list)
- [ ] **White-label terms** (Platinum tier only, "Powered by Halogate" attribution required)

### B. Commission Schedule

- [ ] **Tiered commission structure reasonable** (20-35% bounty, 3-6% residual)
- [ ] **Clawback provisions enforceable** (90-day period, sliding scale)
- [ ] **Quarterly accelerators motivating** (bonus for exceeding targets)
- [ ] **Performance bonuses competitive** ($5K-$30K for milestones)

### C. Audit Disclaimer (End User)

- [ ] **NO AUDIT GUARANTEE prominently placed**
- [ ] **NOT LEGAL ADVICE disclosure**
- [ ] **Professional services disclaimer** (not CPA, attorney, auditor)
- [ ] **Management accountability clause**
- [ ] **Mandatory acknowledgment signature**

**Key Protection:**

- [ ] Can be used as exhibit in litigation to prove no guarantee
- [ ] Resellers must present to end users before onboarding
- [ ] Annual re-acknowledgment for Enterprise tiers

---

## VII. CONSUMER-FACING DOCUMENTS REVIEW

### A. Terms of Service (Terms.tsx)

- [ ] **Version control and change tracking** implemented
- [ ] **Change notification mechanism** (email 30 days before material changes)
- [ ] **Post-termination data retention** specified (90 days, then delete unless required)
- [ ] **99.9% uptime target consistent** with SLA
- [ ] **Limitation of liability reasonable** for consumer services

**Accessibility Check:**

- [ ] WCAG 2.1 AA compliant
- [ ] Plain language (8th-10th grade reading level)
- [ ] Visual hierarchy clear

---

### B. Privacy Notices

- [ ] **Third-Party Data Sharing Notice published** (was draft - now published)
- [ ] **Sub-processor list publicly accessible** (created: server/subprocessor-registry.ts)
- [ ] **GPC signal handling** (342 detected, 340 honored - rejection criteria documented)
- [ ] **Blockchain-specific notice** (wallet analytics, Travel Rule, MiCA)
- [ ] **All notices have effective dates** and next review dates

---

## VIII. INTELLECTUAL PROPERTY REVIEW

### A. Ownership and Licensing

- [ ] **Customer data ownership explicit** (customer owns, provider licenses)
- [ ] **Provider IP protection** (service, software, trademarks)
- [ ] **Feedback incorporation** (allowed without compensation, but not disclosing confidential info)
- [ ] **AI model ownership** (provider owns models, customer owns their data)

### B. Third-Party IP

- [ ] **Open source dependencies identified** (if applicable)
- [ ] **Third-party licenses compliant** (OpenAI, AWS, Stripe, etc.)
- [ ] **Trademark usage rights** (white-label "Powered by Halogate")

---

## IX. JURISDICTIONAL AND ENFORCEABILITY REVIEW

### A. Texas Law Compliance

- [ ] **Governing law clause** (Texas law applicable)
- [ ] **Exclusive jurisdiction** (Dallas County, Texas)
- [ ] **Arbitration provisions enforceable** (AAA Commercial Rules, Dallas venue)
- [ ] **Liquidated damages** (non-solicitation: 50% first-year comp - reasonable for Texas)

### B. Multi-Jurisdictional Issues

- [ ] **GDPR jurisdiction carve-out** (EU law for GDPR provisions)
- [ ] **Non-compete enforceability** (Texas: reasonable if protecting legitimate interest; California: generally unenforceable)
- [ ] **Consumer protection law compliance** (if serving consumers in EU, UK, CA)

**Enforceability Assessment:**

- [ ] Would a Texas court enforce these provisions?
- [ ] Would an EU court enforce for EU customers?
- [ ] Are there conflicts with customer's local law?

---

## X. CROSS-DOCUMENT CONSISTENCY CHECK

### A. Defined Terms

- [ ] **Consistent capitalization** ("Service" vs. "service")
- [ ] **Same terms defined identically** across documents
- [ ] **No conflicting definitions**

### B. Cross-References

- [ ] **Section references accurate** (check all "Section X.Y" references)
- [ ] **External links functional** (halogate.io URLs, regulatory websites)
- [ ] **Incorporated documents available** (SCCs, sub-processor list, TIA)

### C. Liability Limits

- [ ] **Consistent across MSA, DPA, SLA**
- [ ] **Tiered structure applied consistently**
- [ ] **Insurance disclosure matches actual coverage**

---

## XI. REGULATORY COMPLIANCE REVIEW

### A. Privacy Regulations

- [ ] **GDPR**: DPA, SCCs, TIA, data subject rights, breach notification
- [ ] **CCPA/CPRA**: Service Provider certification, no selling, consumer rights
- [ ] **LGPD** (Brazil): Data protection provisions adequate
- [ ] **DPDPA** (India): Compliance considerations (if serving Indian customers)

### B. Blockchain/Crypto Regulations

- [ ] **MiCA** (EU Markets in Crypto-Assets): Transaction monitoring, reporting
- [ ] **Travel Rule** (FATF R.16): Transaction data sharing (if applicable)
- [ ] **FinCEN** (US): AML monitoring provisions (if applicable)
- [ ] **DORA** (Digital Operational Resilience Act): Operational resilience for financial entities

### C. Industry Certifications

- [ ] **SOC 2 Type II**: Documentation supports audit
- [ ] **ISO 27001**: Information security controls documented
- [ ] **PCI DSS**: Payment processing (Stripe handles, we don't touch cards)

---

## XII. COMMERCIAL REASONABLENESS REVIEW

### A. Market Comparison

- [ ] **Pricing competitive** for industry
- [ ] **Terms comparable** to competitors (Vanta, Drata, etc.)
- [ ] **Liability caps within market norms**
- [ ] **Support SLAs achievable** and competitive

### B. Operational Feasibility

- [ ] **Can we actually deliver** what we promise?
- [ ] **Staffing adequate** for support commitments?
- [ ] **Technology infrastructure** supports uptime targets?
- [ ] **Budget allocated** for insurance, security, compliance?

---

## XIII. SPECIAL RISK AREAS

### A. High-Risk Provisions (Extra Scrutiny Required)

- [ ] **Crypto-shredding** (spoliation risk)
- [ ] **Audit disclaimer** (fraud in inducement risk)
- [ ] **AI data usage** (training data litigation risk)
- [ ] **Blockchain infrastructure force majeure** (novel/untested)
- [ ] **Post-quantum crypto commitment** (technical feasibility risk)

### B. Customer Objection Points (Likely Negotiation Areas)

- [ ] **Liability caps** (enterprise customers will push back)
- [ ] **Audit rights** (frequency, scope, cost)
- [ ] **Data residency** (some customers need specific regions)
- [ ] **Sub-processor objection rights** (14-day window adequate?)
- [ ] **Termination notice** (60 days may not be enough for enterprise)

---

## XIV. RECOMMENDED NEXT STEPS

Based on external counsel review, prioritize:

### Immediate (0-30 Days)

- [ ] Fix any identified legal deficiencies
- [ ] Update insurance certificates to match disclosure
- [ ] Verify sub-processor DPAs are current
- [ ] Test backup recovery to verify EKM Policy compliance

### Short-Term (30-90 Days)

- [ ] Conduct internal training on new provisions
- [ ] Update customer-facing website with transparency statements
- [ ] Implement version control and acceptance tracking
- [ ] Create customer communication templates for changes

### Long-Term (6-12 Months)

- [ ] Annual legal review (repeat this checklist)
- [ ] Market comparison study (are our terms still competitive?)
- [ ] Regulatory monitoring (NIST PQC, new privacy laws)
- [ ] Customer satisfaction survey (are terms clear and fair?)

---

## XV. SIGN-OFF

**External Counsel Review:**

- Firm Name: ******************\_\_\_******************
- Reviewing Attorney: **************\_\_\_**************
- Bar Admission(s): ****************\_****************
- Review Date: ******************\_******************
- Areas of Concern Identified: **********\_\_**********
- Overall Assessment: ☐ Approved ☐ Approved with Conditions ☐ Significant Issues Identified

**Halogate Internal Review:**

- Reviewed By: ******************\_******************
- Title: ********************\_\_\_********************
- Date: ********************\_\_\_\_********************
- Action Items Assigned: ************\_\_\_\_************

---

## DOCUMENT REVISION HISTORY

| Version | Date       | Reviewer          | Key Changes                |
| ------- | ---------- | ----------------- | -------------------------- |
| 1.0     | 2026-01-07 | Internal Creation | Initial checklist creation |

---

## APPENDIX: EXTERNAL COUNSEL ENGAGEMENT LETTER TEMPLATE

When engaging external counsel for legal review, provide:

1. **This checklist** as review framework
2. **All legal documents** in current versions (legalDocuments.ts, Terms.tsx, privacy notices)
3. **Business context**:
   - Current customer count and tiers
   - Revenue and growth projections
   - Key customer profiles
   - Competitive landscape
   - Regulatory audit history
4. **Specific concerns** or litigation risks known
5. **Timeline** for review completion
6. **Budget** authorization

**Estimated Review Time:** 20-40 attorney hours depending on scope

**Recommended Billing:** Fixed fee or hourly with cap

---

For questions or to initiate external legal review, contact: **legal@halogate.io**
