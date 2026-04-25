# MiCA Authorization: What CASPs Need to Know (2026 Complete Guide)

**Publication Date:** January 2026
**Reading Time:** 12 minutes
**Category:** Regulatory Compliance, MiCA
**Keywords:** MiCA authorization, CASP license, crypto service provider EU, MiCA compliance 2026

---

## TL;DR

- **MiCA authorization is mandatory** for all crypto-asset service providers (CASPs) operating in the EU starting December 30, 2024
- **Application timeline:** 6-12 months from submission to approval
- **Key requirements:** €50K-€125K capital, compliance officer, governance framework, ICT security controls
- **Passporting benefit:** Single authorization grants access to all 27 EU member states
- **Deadline:** Existing VASPs must apply by July 1, 2026 to continue operating

---

## What is MiCA Authorization?

The **Markets in Crypto-Assets Regulation (MiCA)** requires all crypto-asset service providers (CASPs) operating in the EU to obtain authorization from their national competent authority (NCA).

### Who Needs Authorization?

You need MiCA authorization if you offer **any** of these services to EU customers:

1. **Custody and administration** of crypto-assets on behalf of clients
2. **Operation of a trading platform** for crypto-assets
3. **Exchange of crypto-assets** for funds or other crypto-assets
4. **Execution of orders** for crypto-assets on behalf of clients
5. **Placing of crypto-assets**
6. **Reception and transmission** of orders for crypto-assets on behalf of clients
7. **Providing advice** on crypto-assets
8. **Portfolio management** of crypto-assets
9. **Providing transfer services** for crypto-assets on behalf of clients

**Exception:** DeFi protocols with **no intermediary** are not CASPs, but custody wallets and centralized exchanges definitely are.

---

## Authorization Requirements Breakdown

### 1. Organizational Requirements

#### **Compliance Officer (Mandatory)**

- Dedicated person responsible for MiCA compliance
- Cannot be outsourced
- Must have direct reporting line to management body
- Responsible for AML/CTF, insider trading prevention, conflicts of interest

#### **Management Body**

- At least 2 members with sufficient expertise
- Collective responsibility for compliance
- Must dedicate adequate time to role (MiCA Article 64)

#### **Segregation of Duties**

- Separate departments for compliance, risk, operations
- Clear escalation procedures
- Conflicts of interest policy documented

---

### 2. Capital Requirements

| CASP Type                      | Initial Capital Requirement |
| ------------------------------ | --------------------------- |
| **Custody services only**      | €125,000                    |
| **Trading platform operation** | €150,000                    |
| **Multiple services**          | €150,000                    |
| **All 9 services**             | €150,000                    |

**Additional buffer:** NCAs may require higher capital based on risk assessment.

**Capital form:** Must be paid-up capital (not just authorized capital on paper).

---

### 3. Technical and ICT Security Controls

#### **Cybersecurity Measures (MiCA Article 68)**

- Incident response plan tested annually
- Penetration testing at least annually
- Vulnerability management program
- Third-party risk management for cloud/SaaS providers

#### **Wallet Security**

- Hot wallet: Max 2% of customer assets
- Cold storage: Multi-sig, geographically distributed
- Key management policy with hardware security modules (HSMs)

#### **Business Continuity**

- Recovery time objective (RTO): <4 hours for critical systems
- Recovery point objective (RPO): <1 hour
- Annual DR test with documented results

#### **Audit Trail**

- Immutable logs retained for 5 years minimum
- All customer transactions, admin actions, system access logged
- SIEM integration for real-time monitoring

---

### 4. Operational Procedures

#### **Complaint Handling (MiCA Article 73)**

- Public complaint submission process
- Response within 15 business days
- Escalation to alternative dispute resolution (ADR) mechanism
- Annual complaint metrics reported to NCA

#### **Outsourcing (MiCA Article 69)**

- Written contracts with SLAs
- Right to audit third-party providers
- NCA notification for critical outsourcing
- Exit strategy documented

#### **Conflicts of Interest Policy**

- Personal trading restrictions for employees
- Chinese walls between trading desk and custody
- Disclosure of material conflicts to clients

---

### 5. Client Asset Protection (MiCA Article 70)

**Segregation Requirements:**

- Client crypto-assets held separately from firm's own assets
- Daily reconciliation between custody records and blockchain balances
- Client funds in segregated bank accounts

**Insolvency Protection:**

- Client assets excluded from insolvency estate
- Custodian must have recovery plan if crypto-assets are lost/stolen
- Professional indemnity insurance: Min €1M coverage

---

## Application Process Timeline

### **Month 1-2: Pre-Application Preparation**

**Tasks:**

- Incorporate legal entity in EU member state
- Appoint compliance officer and management body
- Draft policies: AML, conflicts of interest, complaints, outsourcing, ICT security
- Open corporate bank account and deposit initial capital
- Contract with external auditor for financial statements

**Estimated Cost:** €50K-80K (legal, consulting, audit)

---

### **Month 3: Submit Application to NCA**

**Required Documentation:**

1. **Application form** (varies by NCA, typically 30-50 pages)
2. **Business plan** with 3-year financial projections
3. **Compliance manual** (200-300 pages covering all MiCA requirements)
4. **Organizational chart** with names, CVs, criminal record checks
5. **Proof of initial capital** (bank statement, auditor confirmation)
6. **AML risk assessment** and program documentation
7. **ICT security policy** and penetration test report
8. **Complaint handling procedures**
9. **Outsourcing contracts** (if applicable)
10. **Professional indemnity insurance** certificate

**Application Fee:** €10K-50K depending on member state

**NCA Acknowledgment:** Within 5 business days

---

### **Month 4-6: NCA Review and Questions**

**What to Expect:**

- NCA assigns case officer to review application
- Typically 2-4 rounds of questions/clarifications
- On-site inspection of offices and IT systems (if applicable)
- Interview with compliance officer and management body

**Common Deficiencies Flagged:**

- Insufficient detail in ICT security controls
- Vague description of AML transaction monitoring
- Unclear segregation of client assets
- Inadequate business continuity plan

**Pro Tip:** Respond to NCA questions within 48 hours to avoid delays

---

### **Month 7-12: Authorization Decision**

**Timeline:**

- **Standard:** 6-9 months from complete application
- **Complex cases:** 12+ months (e.g., novel business model, multiple outsourcers)

**Outcomes:**

1. **Authorized** → Receive authorization letter, added to NCA public register
2. **Authorized with conditions** → Must implement specific measures within 3-6 months
3. **Rejected** → Can appeal decision or re-apply after fixing deficiencies

**Post-Authorization:**

- Submit annual compliance report to NCA
- Notify NCA of material changes (e.g., new services, ownership change)
- Renew professional indemnity insurance annually

---

## Passporting: The Key Benefit

Once authorized in **one** EU member state, you can:

✅ **Passport services** to all 27 EU countries
✅ **No additional capital requirements** in host states
✅ **Notify host NCA** 30 days before launch (simple notification, not new authorization)
✅ **Use local language** for marketing and customer contracts

**Example:**

- Authorized in France (ACPR)
- Can offer custody services in Germany, Italy, Spain, etc. without German BaFin approval
- Must comply with host state AML rules but not re-authorize for MiCA

---

## Transition Period for Existing VASPs

### **Key Dates**

| Date                            | Requirement                                                 |
| ------------------------------- | ----------------------------------------------------------- |
| **Dec 30, 2024**                | MiCA fully in force                                         |
| **Dec 30, 2024 - July 1, 2026** | Transition period for existing VASPs                        |
| **July 1, 2026**                | All VASPs must have applied for authorization               |
| **Immediately**                 | Must comply with conduct of business rules (Articles 76-87) |

**Critical:** You can continue operating during transition **only if** you:

1. Were legally operating pre-MiCA under national law
2. Submit MiCA authorization application **before July 1, 2026**
3. Comply with all MiCA conduct rules immediately

**Risk:** If you miss July 1, 2026 deadline → Must cease operations until authorized

---

## Cost Breakdown: Total Cost of Authorization

| Category                                           | Estimated Cost |
| -------------------------------------------------- | -------------- |
| **Legal fees** (application prep)                  | €30K-50K       |
| **Compliance consulting** (policies, gap analysis) | €20K-40K       |
| **External audit** (financial statements)          | €10K-15K       |
| **IT security** (pentesting, SIEM setup)           | €15K-30K       |
| **Application fee** (varies by NCA)                | €10K-50K       |
| **Initial capital deposit**                        | €125K-150K     |
| **Professional indemnity insurance**               | €5K-10K/year   |
| **Compliance officer salary**                      | €80K-120K/year |
| **Total Year 1**                                   | **€295K-465K** |
| **Ongoing annual**                                 | **€100K-150K** |

**Pro Tip:** Many CASPs underestimate ongoing compliance costs. Budget €100K-150K/year for compliance officer, annual audit, insurance renewals, and NCA supervision fees.

---

## Common Mistakes to Avoid

### ❌ **Mistake 1: Applying in wrong member state**

- **Wrong:** Applying in Malta because "it's crypto-friendly"
- **Right:** Apply where you have **genuine business substance** (office, employees, management)
- NCAs scrutinize letterbox companies heavily post-FTX

### ❌ **Mistake 2: Copying someone else's compliance manual**

- **Wrong:** Using generic template without customization
- **Right:** Tailor to your specific business model, tech stack, and risk profile
- NCAs ask detailed questions; generic answers get flagged

### ❌ **Mistake 3: Underestimating ICT security requirements**

- **Wrong:** "We use AWS so we're secure"
- **Right:** Documented penetration tests, incident response drills, vendor risk assessments
- NCAs request proof, not just policy statements

### ❌ **Mistake 4: No compliance officer until after authorization**

- **Wrong:** "We'll hire someone once approved"
- **Right:** Compliance officer must be in place **during application** and interviewed by NCA
- Shows commitment to compliance culture

### ❌ **Mistake 5: Ignoring host state AML rules**

- **Wrong:** "We're authorized in France, so French AML applies everywhere"
- **Right:** MiCA passporting covers authorization, but host state AML rules still apply
- Must register with AML authority in each country you operate

---

## NCA Contacts by Member State

| Country         | Competent Authority     | Website               |
| --------------- | ----------------------- | --------------------- |
| **France**      | ACPR (Banque de France) | acpr.banque-france.fr |
| **Germany**     | BaFin                   | bafin.de              |
| **Netherlands** | AFM                     | afm.nl                |
| **Ireland**     | Central Bank of Ireland | centralbank.ie        |
| **Italy**       | Banca d'Italia          | bancaditalia.it       |
| **Spain**       | CNMV                    | cnmv.es               |
| **Poland**      | KNF                     | knf.gov.pl            |
| **Lithuania**   | Bank of Lithuania       | lb.lt                 |

**Pro Tip:** Contact NCA early for pre-application meeting. Most NCAs offer informal guidance on application completeness.

---

## MiCA vs. Previous National Regimes

### **Key Differences**

| Aspect                      | Pre-MiCA (e.g., 5AMLD VASP) | MiCA CASP                           |
| --------------------------- | --------------------------- | ----------------------------------- |
| **Geographic scope**        | Single country              | EU-wide passporting                 |
| **Capital requirement**     | €0-50K (varied by country)  | €125K-150K                          |
| **Compliance officer**      | Often outsourced            | Must be in-house employee           |
| **ICT security**            | Basic AML IT requirements   | Detailed DORA-aligned controls      |
| **Client asset protection** | Varied by country           | Harmonized segregation rules        |
| **Complaint handling**      | No specific rules           | 15-day response SLA                 |
| **Ongoing supervision**     | Limited                     | Annual reports, on-site inspections |

**Implication:** If you were a VASP under 5AMLD, **you must apply for MiCA authorization.** The old license does not automatically convert.

---

## How Halogate Helps with MiCA Authorization

### **Automated Evidence Collection**

- 300+ control templates mapped to MiCA Articles 64-87
- Compliance manual auto-generated from your responses
- Real-time gap analysis showing application readiness

### **NCA Question Management**

- Track all NCA requests with due dates
- Version control on policy updates
- Audit trail showing compliance with NCA conditions

### **Ongoing Compliance**

- Annual compliance report auto-drafted
- Change management workflow for material changes
- Incident reporting templates for NCA notifications

**Result:** Clients go from application to authorization in **6-8 months** (vs. 12+ months manual)

[**Book a Demo →**](https://halogate.io/demo)

---

## FAQs

**Q: Can I operate without authorization during transition period?**
A: Yes, **if** you were legally operating pre-MiCA and submit application before July 1, 2026. But you must comply with MiCA conduct rules immediately.

**Q: What if I only serve non-EU customers?**
A: If you have no EU customers or active marketing to EU, you don't need authorization. But passporting benefits (EU market access) won't apply.

**Q: Can I passport AML registration?**
A: No. MiCA passports the authorization, but you must still register with AML authority in each host state.

**Q: What if my application is rejected?**
A: You can appeal to NCA or administrative court. Alternatively, fix deficiencies and re-apply. Rejection reasons are provided in writing.

**Q: Do stablecoin issuers need CASP authorization?**
A: Stablecoin issuers need separate authorization as Asset-Referenced Token (ART) or E-Money Token (EMT) issuer under MiCA Title III/IV, not CASP authorization. But if you also offer trading/custody, you need both.

**Q: Can I outsource compliance officer role?**
A: No. MiCA Article 64 requires compliance officer to be an **employee** with direct access to management body. External consultants can support but not replace.

---

## Next Steps

### **Week 1-2: Gap Analysis**

- Review current operations against MiCA requirements
- Identify missing policies (ICT, complaints, outsourcing)
- Estimate capital shortfall (if any)

### **Week 3-4: Choose Member State**

- Assess where you have genuine business substance
- Compare NCA timelines and application fees
- Schedule pre-application meeting with NCA

### **Month 2-3: Build Compliance Framework**

- Draft compliance manual
- Hire compliance officer (if not already in place)
- Contract with external auditor
- Run penetration test on IT systems

### **Month 4: Submit Application**

- Compile all required documentation
- Pay application fee
- Appoint local legal counsel to liaise with NCA

**Need help getting started?** Halogate's MiCA Readiness Assessment takes 15 minutes and provides a custom gap analysis report.

[**Start Free Assessment →**](https://halogate.io/mica-assessment)

---

## Additional Resources

- **MiCA Full Text:** [EUR-Lex Regulation 2023/1114](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114)
- **ESMA Guidelines:** [ESMA80-187-1640](https://www.esma.europa.eu/document/guidelines-mica)
- **NCA Application Portals:** See individual NCA websites above
- **Halogate MiCA Resource Hub:** [halogate.io/resources/mica](https://halogate.io/resources/mica)

---

**Published by Halogate**
_Compliance automation for crypto companies_
[Website](https://halogate.io) | [Book Demo](https://halogate.io/demo) | [LinkedIn](https://linkedin.com/company/halogate)

**Disclaimer:** This guide is for informational purposes only and does not constitute legal advice. Consult with qualified legal counsel for your specific situation.
