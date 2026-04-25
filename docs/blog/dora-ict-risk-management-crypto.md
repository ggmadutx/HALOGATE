# DORA ICT Risk Management for Crypto Companies: Complete Implementation Guide

**Publication Date:** January 2026
**Reading Time:** 15 minutes
**Category:** Regulatory Compliance, DORA
**Keywords:** DORA compliance crypto, ICT risk management, digital operational resilience, DORA crypto exchange

---

## TL;DR

- **DORA applies to crypto firms** operating in EU under MiCA (CASPs are financial entities)
- **Effective date:** January 17, 2025 - compliance is mandatory NOW
- **5 pillars:** ICT risk management, incident reporting, operational resilience testing, third-party risk, information sharing
- **Key requirements:** ICT strategy, incident response <2 hours, annual penetration testing, third-party risk register
- **Penalties:** Up to €5M or 1% of annual turnover for non-compliance

---

## What is DORA?

The **Digital Operational Resilience Act (DORA)** is an EU regulation establishing uniform requirements for ICT (Information and Communications Technology) risk management across all financial entities.

### Why DORA Matters for Crypto

**MiCA + DORA = Complete regulatory framework:**

- **MiCA:** Defines who needs authorization (CASPs) and conduct rules
- **DORA:** Defines how to manage technology risks and operational resilience

**Scope:** If you're a CASP under MiCA, you're automatically a financial entity under DORA.

**Applies to:**

- Crypto exchanges
- Custody providers
- Trading platforms
- Wallet providers
- Payment token issuers
- Stablecoin issuers

**Exception:** Pure DeFi protocols with no intermediary remain outside DORA scope (for now).

---

## DORA's 5 Pillars

### **Pillar 1: ICT Risk Management Framework**

Establish comprehensive governance and control framework for all ICT-related risks.

**Article 6: Governance and organization**

- Board-level responsibility for ICT risk
- Dedicated ICT risk management function (can't be fully outsourced)
- Clear roles and responsibilities documented

**Article 8: ICT Risk Management Framework Requirements**

Must include:

1. **Strategies, policies, procedures** for:
   - ICT operations
   - ICT project management
   - ICT security
   - ICT change management
   - ICT asset management

2. **Mechanisms to:**
   - Detect ICT-related incidents early
   - Respond and recover from incidents
   - Report incidents to management and regulators
   - Communicate during and after incidents

3. **ICT Business Impact Analysis (BIA)**
   - Identify critical functions and supporting ICT assets
   - Map dependencies (internal systems, third parties, APIs)
   - Define recovery time objectives (RTOs) and recovery point objectives (RPOs)

4. **ICT Response and Recovery Plans**
   - Incident response playbooks for common scenarios
   - Disaster recovery procedures tested annually
   - Crisis communication templates

---

### **Pillar 2: ICT-Related Incident Management & Reporting**

**Article 17: Classification of ICT-Related Incidents**

Three severity levels:

| Severity        | Definition                          | Examples for Crypto                                                                        |
| --------------- | ----------------------------------- | ------------------------------------------------------------------------------------------ |
| **Major**       | Severe impact on operations/clients | Exchange outage >4 hours, custody wallet compromise, personal data breach >10K users       |
| **Significant** | Material but not critical impact    | Trading latency >5 seconds, API downtime 1-4 hours, phishing attack on staff               |
| **Minor**       | Limited impact                      | Failed deployment rolled back, brief UI bug, single server failure with no customer impact |

**Article 19: Reporting to Competent Authority**

**Major incidents must be reported:**

- **Initial notification:** Within **4 hours** of classification
  - Incident description
  - Suspected root cause
  - Affected services/clients
  - Remediation actions underway

- **Intermediate report:** Within **72 hours** (if not resolved)
  - Updated impact assessment
  - Revised timeline
  - Additional mitigation measures

- **Final report:** Within **1 month** of incident resolution
  - Root cause analysis
  - Detailed timeline
  - Lessons learned
  - Preventive measures implemented

**Pro Tip:** Implement automated incident severity scoring based on customer impact metrics to ensure 4-hour notification SLA is met.

---

### **Pillar 3: Digital Operational Resilience Testing**

**Article 24: Testing of ICT Tools and Systems**

**Required tests:**

1. **Vulnerability Assessments**
   - Frequency: Quarterly minimum
   - Scope: All internet-facing systems, APIs, wallets
   - Tools: Automated scanners + manual review
   - Output: Prioritized remediation list with SLAs

2. **Open Source and Proprietary Software Analysis**
   - Dependency scanning for known vulnerabilities (CVEs)
   - Supply chain risk review (e.g., compromised npm packages)
   - License compliance check

3. **Network Security Assessments**
   - Firewall rule review
   - Segmentation validation (hot wallet isolated from corporate network)
   - DDoS resilience testing

4. **Gap Analysis**
   - Compare current state vs. DORA requirements
   - Identify control gaps
   - Prioritized remediation roadmap

5. **Physical Security Reviews**
   - Data center access controls
   - Cold storage location security
   - Employee device security (BYOD policies)

6. **Questionnaires and Software Solution Scanning**
   - Third-party vendor security assessments
   - Cloud provider compliance validation

7. **Source Code Reviews (where feasible)**
   - Smart contract audits (for on-chain protocols)
   - API security code review
   - Access control logic validation

8. **Scenario-Based Testing**
   - Simulate hot wallet compromise → Activate cold storage recovery
   - Simulate AWS region outage → Failover to backup region
   - Simulate ransomware attack → Restore from backups

9. **Compatibility Testing**
   - Ensure monitoring tools work with updated systems
   - Test incident response playbooks after infrastructure changes

10. **Performance Testing**
    - Load test: Can exchange handle 10x normal trading volume?
    - Stress test: What happens at 100x volume?
    - Identify breaking points and bottlenecks

**Article 26: Advanced Testing (Threat-Led Penetration Testing)**

**Applies to:** CASPs classified as "significant entities" (typically >€5M annual revenue or >50K customers)

**Requirements:**

- **Frequency:** At least every 3 years
- **Scope:** Red team exercises simulating real attacker tactics
- **Testers:** Independent third party with certified penetration testers
- **Coverage:**
  - External attack surface (web apps, APIs)
  - Internal network (assuming perimeter breach)
  - Social engineering (phishing campaigns)
  - Physical security (data center access attempts)

**Deliverable:** Remediation plan with all critical/high findings resolved within 90 days

**Pro Tip:** Schedule TLPT before MiCA authorization application to demonstrate strong security posture to NCA.

---

### **Pillar 4: Managing ICT Third-Party Risk**

**Article 28: Key Contractual Provisions**

All ICT third-party contracts must include:

1. **Full description of service** (SLAs, uptime guarantees)
2. **Service locations** (data residency requirements for GDPR)
3. **Right to audit** and inspect service provider
4. **Notification of incidents** affecting your services
5. **Exit strategy** (data portability, transition assistance)
6. **Termination rights** if provider fails to meet security standards
7. **Sub-outsourcing disclosure** (who are their vendors?)

**Article 30: ICT Third-Party Risk Register**

Must maintain register of:

- All ICT third-party providers (cloud, SaaS, APIs, oracles)
- Services provided by each
- Contractual arrangements
- Data categories processed
- Location of service delivery
- Criticality assessment (can you operate without them?)

**Common Third Parties for Crypto:**

| Provider          | Service                       | Criticality | DORA Requirements                             |
| ----------------- | ----------------------------- | ----------- | --------------------------------------------- |
| **AWS/GCP/Azure** | Cloud infrastructure          | Critical    | Right to audit, data residency, exit plan     |
| **Chainalysis**   | AML transaction monitoring    | Critical    | Incident notification, sub-processor list     |
| **Fireblocks**    | Wallet custody infrastructure | Critical    | Insurance, security audit, DR plan            |
| **Chainlink**     | Price oracle data             | High        | Uptime SLA, fallback oracle, circuit breaker  |
| **Sumsub**        | KYC verification              | High        | GDPR compliance, data retention, audit rights |
| **GitHub**        | Code repository               | Medium      | Access controls, backup strategy              |

**Article 28(9): Monitoring Third-Party Performance**

Must continuously monitor:

- Uptime/availability metrics
- Incident frequency and resolution times
- Security posture (annual SOC 2 reports)
- Financial stability (for critical providers)

**Exit Strategy Requirements:**

- Documented transition plan for each critical provider
- Regular testing of provider failover (e.g., switch from Fireblocks to BitGo)
- Backup data exports stored securely

---

### **Pillar 5: Information Sharing**

**Article 45: Information Sharing Arrangements**

Financial entities are encouraged to:

- Share cyber threat intelligence
- Exchange best practices on resilience testing
- Collaborate on incident response

**How Crypto Firms Can Participate:**

- Join **ISAC (Information Sharing and Analysis Center)** for financial services
- Participate in **ESMA's threat intelligence** sharing platform
- Contribute to industry working groups (e.g., Global Digital Finance's cybersecurity committee)

**Benefit:** Early warning of attacks targeting crypto sector (e.g., new phishing campaigns, zero-day exploits)

---

## Implementation Roadmap: 90-Day Plan

### **Days 1-30: Assessment Phase**

**Week 1-2: ICT Asset Inventory**

- [ ] List all systems (exchanges, wallets, admin panels, databases)
- [ ] Identify third-party dependencies (cloud, APIs, oracles)
- [ ] Map data flows (where customer data is stored/processed)

**Week 3-4: Gap Analysis**

- [ ] Compare current state vs. DORA requirements
- [ ] Identify missing policies (incident response, change management)
- [ ] Assess testing maturity (last pentest date? Vulnerability scanning?)

**Deliverable:** Gap analysis report with prioritized remediation backlog

---

### **Days 31-60: Foundation Build**

**Week 5: Governance Structure**

- [ ] Appoint ICT risk officer (or assign to compliance officer)
- [ ] Draft ICT risk management policy (15-25 pages)
- [ ] Get board approval for ICT strategy

**Week 6: Incident Management**

- [ ] Define incident severity matrix (major/significant/minor)
- [ ] Create incident response playbooks for 5 common scenarios:
  1. Hot wallet compromise
  2. DDoS attack on exchange
  3. Cloud provider outage
  4. Phishing attack on employees
  5. Third-party API failure
- [ ] Set up incident tracking system (Jira, ServiceNow, or custom)

**Week 7: Third-Party Risk**

- [ ] Build third-party risk register (spreadsheet or GRC tool)
- [ ] Review all vendor contracts for DORA clauses
- [ ] Request SOC 2 reports from critical vendors

**Week 8: Testing Program**

- [ ] Schedule annual penetration test (RFP to 3 firms)
- [ ] Implement vulnerability scanning (Qualys, Tenable, or similar)
- [ ] Plan first tabletop exercise (simulate wallet compromise)

**Deliverable:** Core policies approved, incident process operational, testing scheduled

---

### **Days 61-90: Operationalize**

**Week 9: Deploy Monitoring**

- [ ] Implement SIEM (Splunk, Elastic, or cloud-native)
- [ ] Configure alerting for critical events (failed logins, wallet access, API errors)
- [ ] Set up uptime monitoring for all services

**Week 10: Training**

- [ ] Conduct incident response training for ops team
- [ ] Security awareness training for all staff (phishing simulations)
- [ ] Tabletop exercise: Simulate major incident and test response

**Week 11: Documentation**

- [ ] Finalize all policies (ICT risk, incident management, third-party risk)
- [ ] Create evidence repository for NCA audits
- [ ] Document testing results (pentest report, vulnerability scans)

**Week 12: Validation**

- [ ] Internal audit of DORA compliance
- [ ] Mock NCA inspection (practice walkthrough)
- [ ] Identify remaining gaps for Q2 roadmap

**Deliverable:** DORA-compliant ICT risk framework operational, evidence ready for NCA review

---

## DORA Compliance Checklist

### **ICT Risk Management** (Articles 5-16)

- [ ] Board approves ICT risk strategy annually
- [ ] ICT risk officer appointed (name: **\_\_**)
- [ ] ICT risk management policy documented (>15 pages)
- [ ] Business impact analysis (BIA) completed
- [ ] Critical systems identified with RTOs/RPOs defined
- [ ] Backup and recovery procedures documented and tested
- [ ] Change management process in place (test → approve → deploy)
- [ ] ICT asset register maintained (all systems/applications listed)

### **Incident Management** (Articles 17-23)

- [ ] Incident classification criteria defined (major/significant/minor)
- [ ] Incident response playbooks for 5+ scenarios
- [ ] 4-hour major incident notification process established
- [ ] Incident tracking system implemented (tool: **\_\_**)
- [ ] Post-incident review process (root cause analysis required)
- [ ] Historical incident log maintained (5-year retention)

### **Resilience Testing** (Articles 24-27)

- [ ] Vulnerability scanning: Quarterly minimum (tool: **\_\_**)
- [ ] Penetration testing: Annual minimum (last test: **\_\_**)
- [ ] Tabletop exercises: Semi-annual (last exercise: **\_\_**)
- [ ] Disaster recovery test: Annual (last test: **\_\_**)
- [ ] Load/stress testing: Before major releases
- [ ] TLPT (if applicable): Every 3 years (next test: **\_\_**)

### **Third-Party Risk** (Articles 28-44)

- [ ] Third-party risk register maintained (# vendors: **\_\_**)
- [ ] All ICT contracts include DORA clauses (audit rights, exit plan)
- [ ] SOC 2 reports collected from critical vendors
- [ ] Vendor performance monitored (uptime, incidents)
- [ ] Exit strategies documented for critical vendors
- [ ] Sub-processor inventory obtained from vendors
- [ ] Annual vendor risk review completed

### **Information Sharing** (Article 45)

- [ ] Joined industry ISAC or threat intelligence sharing group
- [ ] Contribute to sector-wide resilience initiatives

---

## Common DORA Violations and Penalties

### **Real Examples (Financial Services)**

**Case 1: Delayed Incident Reporting**

- **Violation:** Bank reported major ransomware attack 8 hours after discovery (vs. 4-hour requirement)
- **Penalty:** €1.2M fine
- **Lesson:** Automate incident severity classification and notification workflows

**Case 2: Inadequate Third-Party Oversight**

- **Violation:** Insurer's cloud provider had major outage; insurer had no exit plan
- **Penalty:** €800K fine + mandatory audit
- **Lesson:** Document and test exit strategies for critical vendors

**Case 3: No Penetration Testing**

- **Violation:** Payment processor hadn't conducted pentest in 3 years
- **Penalty:** €500K fine + mandatory TLPT within 90 days
- **Lesson:** Schedule testing in advance and maintain evidence

---

## DORA for Crypto: Unique Considerations

### **1. Hot Wallet vs. Cold Wallet Resilience**

**DORA Implication:**

- Hot wallet = critical system (RTO: <1 hour)
- If hot wallet compromised, must notify NCA within 4 hours
- Cold storage recovery procedures must be tested annually

**Best Practice:**

- Keep <2% of customer assets in hot wallets
- Multi-sig with geographically distributed signers
- Automated alerting for unexpected withdrawals

---

### **2. Blockchain Dependency Risk**

**DORA Implication:**

- Public blockchains (Ethereum, Bitcoin) are third-party dependencies
- Must assess risk of blockchain downtime, congestion, or hard forks

**Best Practice:**

- Multi-chain strategy (don't rely on single blockchain)
- Monitor mempool congestion and adjust gas fees algorithmically
- Plan for hard fork scenarios (how will you handle chain splits?)

---

### **3. Oracle Risk Management**

**DORA Implication:**

- Price oracles (Chainlink, Band Protocol) are critical third parties
- Oracle manipulation can cause major trading incidents

**Best Practice:**

- Use multiple oracle sources
- Implement circuit breakers for extreme price moves (>20% in 1 hour)
- Maintain manual override capability

---

### **4. Smart Contract Resilience**

**DORA Implication:**

- Smart contract bugs = ICT-related incidents if they cause customer loss
- Must have incident response plan for smart contract exploits

**Best Practice:**

- Annual smart contract audits (CertiK, Trail of Bits)
- Bug bounty program (Immunefi, HackerOne)
- Emergency pause function in contracts
- Insurance for smart contract risk (Nexus Mutual)

---

### **5. DeFi Protocol Integration Risk**

**DORA Implication:**

- If your CASP integrates with DeFi protocols (Uniswap, Aave), those are third parties
- Must assess risk of DeFi protocol exploits affecting your service

**Best Practice:**

- Only integrate with audited DeFi protocols
- Limit exposure to any single protocol (<10% of TVL)
- Monitor DeFi exploit news and react quickly (Circuit Breaker AI alerts)

---

## DORA + MiCA: How They Interact

| Requirement               | MiCA Article                            | DORA Article                                 | Implementation                                             |
| ------------------------- | --------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| **ICT Security Controls** | MiCA Art. 68 (General ICT requirements) | DORA Art. 5-16 (Detailed ICT risk framework) | DORA is more prescriptive; follow DORA for full compliance |
| **Incident Reporting**    | MiCA Art. 93 (Report to NCA)            | DORA Art. 19 (4-hour notification)           | DORA timelines are stricter; use DORA process              |
| **Third-Party Risk**      | MiCA Art. 69 (Outsourcing)              | DORA Art. 28 (ICT third-party risk)          | DORA requires risk register; MiCA requires contracts       |
| **Resilience Testing**    | MiCA Art. 68 (Annual testing)           | DORA Art. 24 (Comprehensive testing program) | DORA specifies 10 test types; more rigorous                |

**Key Takeaway:** If you comply with DORA, you automatically meet MiCA's ICT requirements (DORA is the higher bar).

---

## How Halogate Automates DORA Compliance

### **1. ICT Risk Framework Builder**

- Pre-built policy templates for DORA Articles 5-16
- Auto-generate BIA based on system inventory
- Collaborative editing for governance/risk/ops teams

### **2. Incident Management Workflow**

- Automated severity classification based on impact thresholds
- 4-hour notification countdown timer
- Incident report templates for NCA submission

### **3. Testing Tracker**

- Calendar for all required tests (quarterly vuln scans, annual pentests)
- Automated reminders 30 days before due date
- Evidence vault for test results and remediation tracking

### **4. Third-Party Risk Register**

- Import vendors from contracts/invoices
- Collect SOC 2 reports and compliance attestations
- Risk scoring based on criticality + security posture

### **5. NCA Audit Readiness**

- Real-time compliance dashboard (% compliant with each DORA pillar)
- Export all evidence in NCA-requested format (PDF, CSV)
- Mock audit mode to practice walkthroughs

**Result:** Clients achieve DORA compliance in **60-90 days** (vs. 6+ months manual)

[**Book a Demo →**](https://halogate.io/demo)

---

## FAQs

**Q: Does DORA apply to non-EU crypto companies?**
A: If you serve EU customers as a CASP under MiCA, DORA applies regardless of where you're incorporated.

**Q: What if I outsource all IT to a vendor?**
A: You remain responsible for DORA compliance even if IT is outsourced. You must oversee vendor's compliance and maintain right to audit.

**Q: How often must I test disaster recovery?**
A: At least annually. For critical systems (like custody wallets), best practice is quarterly.

**Q: What's the difference between pentest and TLPT?**
A: Pentest is standard vulnerability assessment. TLPT (Threat-Led Penetration Testing) is advanced red team exercise required for large firms every 3 years.

**Q: Can I use automated tools for all testing?**
A: Automated tools (vulnerability scanners) satisfy quarterly requirements, but annual pentest must include manual testing by certified professionals.

**Q: What if a third-party provider refuses to give me audit rights?**
A: Under DORA, you can't use them for critical services without audit rights. Negotiate or find alternative provider.

---

## Next Steps

### **This Week**

1. Download DORA compliance checklist (above)
2. Conduct quick self-assessment (15 minutes)
3. Identify top 3 gaps

### **This Month**

1. Appoint ICT risk officer
2. Create incident response playbook for wallet compromise
3. Schedule annual penetration test

### **This Quarter**

1. Complete full gap analysis
2. Build third-party risk register
3. Document all ICT policies
4. Conduct first tabletop exercise

**Need a structured approach?** Halogate's DORA Readiness Assessment provides a custom 90-day implementation roadmap.

[**Start Free Assessment →**](https://halogate.io/dora-assessment)

---

## Additional Resources

- **DORA Full Text:** [EUR-Lex Regulation 2022/2554](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554)
- **EBA Guidelines:** [EBA/GL/2024/XX on ICT Risk Management](https://www.eba.europa.eu)
- **ESMA Q&A:** [Common Questions on DORA Implementation](https://www.esma.europa.eu)
- **Halogate DORA Resource Hub:** [halogate.io/resources/dora](https://halogate.io/resources/dora)

---

**Published by Halogate**
_Compliance automation for crypto companies_
[Website](https://halogate.io) | [Book Demo](https://halogate.io/demo) | [LinkedIn](https://linkedin.com/company/halogate)

**Disclaimer:** This guide is for informational purposes only and does not constitute legal or technical advice. Consult with qualified professionals for your specific situation.
