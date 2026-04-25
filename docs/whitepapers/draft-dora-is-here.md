# DRAFT: DORA is Here: Resilience is Not a "Policy," It's an Architecture

**Status**: DRAFT - For Review
**Category**: Regulatory Scrutiny
**Target Release**: Week 4
**Last Updated**: January 2026

---

## Pre-Publication Checklist

- [ ] All statistics verified with linked sources
- [ ] Regulatory citations link to official EU sources
- [ ] No fabricated testimonials or case studies
- [ ] Illustrative scenarios clearly labeled
- [ ] Reviewed for authenticity policy compliance

---

## LinkedIn Hook (For Distribution)

> "DORA doesn't care about your 'Incident Response Plan.' It cares about your Inherent Resilience. If your GRC is a binder that sits on a shelf until an audit, you aren't resilient—you're lucky. And in 2026, luck is a failing strategy."

---

## Whitepaper Content

### The Hook

The Digital Operational Resilience Act (DORA) entered into force on January 17, 2025. If you're in financial services operating in the EU—or serving EU financial institutions—you're now subject to the most comprehensive operational resilience regulation ever enacted.

DORA doesn't ask if you have an incident response plan. It asks if you can prove your systems will continue operating when—not if—they fail.

### The Lie: "We Have Policies, So We're Compliant"

The traditional approach to operational resilience focused on documentation:

- Written business continuity plans
- Incident response procedures
- Annual tabletop exercises
- Recovery time objectives on paper

DORA fundamentally rejects this approach. The regulation requires **demonstrable technical resilience**—not just policies describing what you would do, but evidence that your systems can actually do it.

### The Evidence: What DORA Actually Requires

**The Regulatory Framework**

DORA ([Regulation (EU) 2022/2554](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554)) establishes five core pillars:

**1. ICT Risk Management (Articles 5-16)**

- Comprehensive ICT risk management framework
- Identification and classification of all ICT-supported business functions
- Continuous monitoring and detection capabilities
- Protection and prevention measures

**2. ICT-Related Incident Management (Articles 17-23)**

- Classification and reporting of ICT-related incidents
- Major incident reporting to competent authorities within specified timeframes
- Root cause analysis and remediation tracking
- Post-incident reviews and lessons learned

**3. Digital Operational Resilience Testing (Articles 24-27)**

- Regular testing of ICT systems and tools
- Threat-led penetration testing (TLPT) for significant entities
- Testing of business continuity and recovery plans
- Independent testing and validation

**4. ICT Third-Party Risk Management (Articles 28-44)**

- Due diligence on ICT third-party service providers
- Contractual requirements for critical ICT services
- Exit strategies and transition plans
- Oversight of critical third-party providers

**5. Information Sharing (Articles 45-49)**

- Arrangements for sharing cyber threat information
- Participation in information-sharing arrangements
- Notification of participation to competent authorities

**Who Is In Scope?**

DORA applies to virtually all EU financial sector entities, including:

- Credit institutions (banks)
- Investment firms
- Insurance and reinsurance undertakings
- Payment institutions
- Crypto-asset service providers (CASPs)
- ICT third-party service providers serving financial entities

[According to the European Commission](https://finance.ec.europa.eu/digital-finance/digital-operational-resilience-act-dora_en), DORA applies to over 22,000 financial entities and ICT service providers in the EU.

**The Testing Mandate**

DORA Article 24 requires entities to establish and maintain "a sound and comprehensive digital operational resilience testing programme."

This includes:

- Vulnerability assessments and scans
- Open source analyses
- Network security assessments
- Gap analyses
- Physical security reviews
- Source code reviews
- Scenario-based tests
- Compatibility testing
- Performance testing
- End-to-end testing
- Penetration testing

For significant entities, Article 26 mandates **threat-led penetration testing (TLPT)** at least every three years, conducted by qualified testers using intelligence-led methodologies.

### The Liability: What Non-Compliance Costs

**Enforcement Powers**

National competent authorities under DORA have powers to:

- Request information and documentation
- Conduct on-site inspections
- Require remediation of deficiencies
- Impose administrative penalties and sanctions

The [European Supervisory Authorities (ESAs)](https://www.esma.europa.eu/policy-activities/digital-finance-and-innovation/digital-operational-resilience-act-dora) have issued Regulatory Technical Standards (RTS) and Implementing Technical Standards (ITS) specifying detailed requirements.

**Critical Third-Party Oversight**

DORA creates a new oversight framework for "critical ICT third-party service providers"—cloud platforms, data providers, and technology vendors designated as critical to financial sector stability.

These providers face:

- Direct oversight by Lead Overseers (ESAs)
- Binding recommendations that can become instructions
- Penalties for non-compliance that can include withdrawal of authorization

If you're an ICT service provider to EU financial institutions, you may be subject to direct EU oversight.

**Illustrative Scenario: The Audit That Fails**

_Note: This is a composite example illustrating common challenges, not a specific case._

A mid-size asset manager faces its first DORA compliance examination. The examiner requests:

- Evidence of continuous ICT risk monitoring (not point-in-time assessments)
- Records of all ICT incidents over the past 12 months, with classification and response documentation
- Results of digital operational resilience tests, including scope, methodology, and remediation tracking
- Third-party risk assessments for all ICT service providers, including exit strategies

The firm produces:

- An annual risk assessment (12 months old)
- Incident tickets from their help desk (without formal classification)
- A penetration test report from 18 months ago
- Vendor due diligence questionnaires (without exit strategies)

The examiner finds: the firm has policies describing what they should do, but cannot demonstrate continuous, tested resilience. Remediation is required.

### The Solution Framework: From Policy to Architecture

DORA compliance requires building resilience into technical architecture, not just documenting it in policies.

**Continuous vs. Periodic**

| DORA Requirement    | Policy Approach            | Architecture Approach                                 |
| ------------------- | -------------------------- | ----------------------------------------------------- |
| ICT risk management | Annual risk assessment     | Continuous monitoring and automated risk scoring      |
| Incident management | Incident response playbook | Automated detection, classification, and notification |
| Resilience testing  | Annual penetration test    | Continuous vulnerability scanning, automated testing  |
| Third-party risk    | Vendor questionnaires      | Real-time monitoring of vendor security posture       |

**The "Inherent Resilience" Standard**

DORA's concept of "digital operational resilience" (Article 3) means the ability to:

- **Build** systems that resist disruption
- **Absorb** impact when disruptions occur
- **Adapt** to changing threat conditions
- **Recover** from incidents rapidly

This requires systems that are resilient by design, not systems that hope to become resilient through human intervention during a crisis.

**Evidence of Resilience**

Examiners will ask for evidence that resilience is real:

- Automated monitoring logs showing continuous operation
- Test results demonstrating recovery capabilities
- Incident records showing classification and response timelines
- Third-party assessments showing due diligence and exit planning

This evidence must be authentic, timestamped, and verifiable—not reconstructed for examination purposes.

### The Halogate Approach

Halogate provides the "Continuous Resilience" architecture DORA requires:

- **Automated PII Discovery**: Continuously identifies and classifies data subject to operational resilience requirements
- **Real-Time Monitoring**: Detects ICT risks and potential incidents as they emerge, not after the fact
- **Cryptographic Audit Trails**: Immutable, timestamped evidence of compliance activities that examiners can verify
- **Third-Party Risk Integration**: Monitors vendor security posture and generates exit strategy documentation
- **Automated Remediation**: Identifies compliance gaps and triggers remediation workflows before they become incidents

The result: when DORA examiners ask for evidence of continuous resilience, you have cryptographically verifiable proof—not policies describing what you planned to do.

### Implementation Path

1. **Scope assessment**: Identify which entities and functions fall under DORA
2. **Gap analysis**: Map current capabilities against DORA's five pillars
3. **ICT asset inventory**: Document all ICT systems supporting critical business functions
4. **Testing program**: Establish the required testing cadence and methodologies
5. **Third-party review**: Assess ICT service provider contracts for DORA-required provisions
6. **Continuous monitoring**: Implement automated monitoring and evidence collection
7. **Evidence architecture**: Ensure compliance evidence is cryptographically timestamped and verifiable

### Call to Action

> **Assess your DORA readiness**: [Verify how cryptographic proof supports regulatory evidence](/verify-hash) and [request a demo](/request-demo) to see how continuous resilience monitoring works in practice.

---

## Sources & Citations

| Claim                                 | Source              | Link                                                                                                                |
| ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| DORA Full Text (Regulation 2022/2554) | EUR-Lex             | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554                                                |
| European Commission DORA Overview     | European Commission | https://finance.ec.europa.eu/digital-finance/digital-operational-resilience-act-dora_en                             |
| ESMA DORA Implementation              | ESMA                | https://www.esma.europa.eu/policy-activities/digital-finance-and-innovation/digital-operational-resilience-act-dora |
| DORA Application Date (Jan 17, 2025)  | EUR-Lex Article 64  | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554                                                |

---

## Methodology Note

This whitepaper analyzes the Digital Operational Resilience Act (Regulation (EU) 2022/2554) and associated regulatory technical standards. All regulatory citations link to official EU legal sources. The illustrative scenario is a composite example based on common compliance challenges—it does not represent a specific organization or regulatory action.
