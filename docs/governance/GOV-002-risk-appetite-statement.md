# Risk Appetite Statement

| Field                         | Detail                                                                                                                                                                                                                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-002                                                                                                                                                                                                                                                                                              |
| **Version**                   | 1.0                                                                                                                                                                                                                                                                                                  |
| **Classification**            | Internal                                                                                                                                                                                                                                                                                             |
| **Effective Date**            | February 6, 2026                                                                                                                                                                                                                                                                                     |
| **Next Review Date**          | February 6, 2027                                                                                                                                                                                                                                                                                     |
| **Author**                    | CEO / Founder                                                                                                                                                                                                                                                                                        |
| **Approver**                  | CEO / Founder                                                                                                                                                                                                                                                                                        |
| **Owner**                     | Security Governance Committee                                                                                                                                                                                                                                                                        |
| **ISO 27001:2022 References** | Clause 5.1 (Leadership and commitment), Clause 6.1 (Actions to address risks and opportunities), Clause 6.1.2 (Information security risk assessment), Clause 8.2 (Information security risk assessment), Clause 8.3 (Information security risk treatment), A.5.1 (Policies for information security) |
| **ISO 27701:2019 References** | Clause 5.4.1 (Actions to address risks and opportunities), Clause 5.4.2 (Information security objectives and planning)                                                                                                                                                                               |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Risk Appetite Categories](#2-risk-appetite-categories)
3. [Risk Scoring Methodology](#3-risk-scoring-methodology)
4. [Risk Acceptance Authority](#4-risk-acceptance-authority)
5. [Risk Appetite in Context: Startup Transparency](#5-risk-appetite-in-context-startup-transparency)
6. [Blockchain and Web3-Specific Risk Considerations](#6-blockchain-and-web3-specific-risk-considerations)
7. [Review and Update Cadence](#7-review-and-update-cadence)
8. [Related Documents](#8-related-documents)
9. [Document Approval](#document-approval)
10. [Version History](#version-history)

---

## 1. Executive Summary

Halogate operates a privacy compliance platform serving Web3 and blockchain companies. As a company whose core mission is enabling regulatory compliance and data protection for our customers, we hold ourselves to the highest standards of information security and privacy practice.

This Risk Appetite Statement defines the level and type of risk that Halogate is willing to accept in pursuit of its business objectives. It provides a framework for consistent risk-based decision-making across the organization and establishes the boundaries within which the Security Governance Committee and all team members must operate.

As a three-person startup in the pre-certification stage, our risk appetite reflects the reality of limited resources balanced against the imperative to build and maintain trust with customers who depend on our platform for their own compliance obligations. We recognize that our customers' trust is our most valuable asset, and our risk appetite is calibrated accordingly.

## 2. Risk Appetite Categories

### 2.1 Zero Tolerance (Risk Appetite: None)

The following risk categories are unacceptable under any circumstances. Halogate will not knowingly accept residual risk in these areas and will prioritize immediate remediation of any identified exposure.

| Risk Area                                             | Description                                                                                                                                                       | Rationale                                                                                                                                         |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Customer data breaches**                            | Unauthorized access to, disclosure of, or loss of customer data, including personally identifiable information (PII) and customer compliance data                 | Customer trust is foundational to our business. A breach would be existentially damaging to a company that sells compliance and privacy services. |
| **Regulatory non-compliance**                         | Failure to comply with applicable laws and regulations governing data protection, privacy, and information security (GDPR, CCPA, and other applicable frameworks) | As a compliance platform provider, regulatory non-compliance would undermine our credibility and expose us to legal liability.                    |
| **Unauthorized access to customer environments**      | Cross-tenant data access, privilege escalation allowing access to another organization's data, or any compromise of multi-tenant isolation                        | Multi-tenant isolation is a core architectural requirement. Cross-tenant access would violate our fundamental security model.                     |
| **Intentional misrepresentation of security posture** | Falsely claiming certifications, fabricating audit results, or misrepresenting the effectiveness of security controls                                             | Integrity and honesty are core organizational values. Misrepresentation would constitute fraud and destroy customer trust.                        |
| **Encryption key compromise**                         | Loss of control over encryption keys, including customer BYOK keys managed via AWS KMS                                                                            | Key compromise would render our entire encryption architecture ineffective and expose all protected data.                                         |

### 2.2 Low Appetite (Risk Appetite: Minimal, tightly controlled)

These risks are accepted only when residual risk is demonstrably minimal and compensating controls are in place. Any risk in this category exceeding the "Low" residual rating requires Committee Chair (CEO) approval.

| Risk Area                                              | Acceptable Threshold                                                                                                                          | Current Controls                                                                                                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **System availability below 99.5%**                    | Monthly uptime must not fall below 99.5%. Planned maintenance windows excluded. Unplanned downtime incidents must not exceed 2 per quarter.   | AWS infrastructure with multi-AZ deployment, circuit breaker patterns, database connection pool monitoring, automated health checks                               |
| **Unpatched critical vulnerabilities (CVSS 9.0-10.0)** | Maximum remediation window: 24 hours from detection. Zero tolerance for known exploited vulnerabilities in production.                        | Automated weekly dependency scanning, `npm audit` integration, vulnerability tracking in `security_scan_results` table, deployment blocking for critical findings |
| **Unpatched high vulnerabilities (CVSS 7.0-8.9)**      | Maximum remediation window: 7 days from detection. Feature development paused until resolved.                                                 | Same as above with extended remediation window                                                                                                                    |
| **Authentication failures**                            | Brute force protection must be active at all times. Session management must enforce expiration and rotation. No shared credentials permitted. | Replit Auth (OIDC), RBAC with 10 roles, session management, audit logging of authentication events                                                                |
| **Backup and recovery failures**                       | Recovery Point Objective (RPO): 24 hours. Recovery Time Objective (RTO): 4 hours. Backups must be tested quarterly.                           | PostgreSQL automated backups, backup verification procedures, documented recovery runbooks                                                                        |
| **Malware introduction**                               | No malware in production environment. All uploaded files must be scanned.                                                                     | ClamAV file scanning integration, quarantine procedures for flagged files                                                                                         |

### 2.3 Moderate Appetite (Risk Appetite: Calculated, with documented justification)

These risks are inherent to operating a technology business and are accepted within defined boundaries. Risk acceptance in this category requires documentation and periodic review.

| Risk Area                                     | Acceptable Parameters                                                                                                                                                                                    | Management Approach                                                                                                    |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Feature velocity vs. security trade-offs**  | New features may be released with "Medium" or lower residual security risk, provided compensating controls are documented. No feature release with "High" or "Critical" residual risk.                   | Security review checklist for feature releases, code review requirements, automated security testing in CI/CD pipeline |
| **Third-party integration risks**             | Third-party services may be used when they meet minimum security requirements defined in the Vendor Management Policy (POL-006). Vendor risk assessments required for services processing customer data. | Vendor risk assessment process, contractual security requirements, periodic vendor reviews, supply chain monitoring    |
| **Open-source dependency risks**              | Open-source libraries are accepted when actively maintained, appropriately licensed, and free of known critical/high vulnerabilities.                                                                    | Software Composition Analysis (SCA), dependency scanning, license compliance checks                                    |
| **Cloud service provider concentration risk** | Concentration on AWS is accepted given their security certifications (SOC 2 Type II, ISO 27001, SOC 1) and shared responsibility model. Migration capability is maintained at architectural level.       | AWS Well-Architected Framework alignment, infrastructure-as-code practices, documented shared responsibility model     |
| **Startup operational risks**                 | Small team size creates key-person dependencies. Accepted with documented knowledge transfer, cross-training, and succession planning provisions.                                                        | Documentation requirements, cross-training schedule, access credential escrow, business continuity planning            |
| **Market and competitive risks**              | Technology and regulatory landscape changes may require rapid adaptation. Accepted as inherent to the startup environment.                                                                               | Regulatory intelligence monitoring, agile development practices, customer feedback loops                               |

### 2.4 Higher Appetite (Risk Appetite: Accepted as part of business strategy)

These risks are consciously accepted as part of Halogate's growth strategy.

| Risk Area                      | Acceptance Rationale                                                                                                                                      | Guardrails                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Revenue concentration risk** | Early-stage companies naturally have concentrated revenue. Diversification is a growth objective, not a near-term constraint.                             | Pipeline diversification strategy, no single-customer dependency exceeding 40% of revenue   |
| **Innovation and R&D risk**    | Investment in emerging technologies (blockchain compliance, AI-powered controls) carries inherent uncertainty. This is core to our competitive advantage. | Prototype-first approach, customer validation before full investment, fail-fast methodology |
| **Go-to-market timing risk**   | First-mover advantage in blockchain compliance requires accepting market timing uncertainty.                                                              | Lean operations, low fixed-cost base, reseller partnership model to expand reach            |

## 3. Risk Scoring Methodology

### 3.1 Risk Assessment Matrix (5x5)

Halogate uses a 5x5 likelihood-by-impact matrix to assess and score risks consistently.

#### Likelihood Scale

| Score | Level          | Description                                 | Approximate Frequency      |
| ----- | -------------- | ------------------------------------------- | -------------------------- |
| 1     | Rare           | May occur only in exceptional circumstances | Less than once in 5 years  |
| 2     | Unlikely       | Could occur but not expected                | Once in 2-5 years          |
| 3     | Possible       | Might occur at some time                    | Once per year              |
| 4     | Likely         | Will probably occur in most circumstances   | Multiple times per year    |
| 5     | Almost Certain | Expected to occur frequently                | Monthly or more frequently |

#### Impact Scale

| Score | Level        | Financial Impact   | Operational Impact                                                            | Reputational Impact                                | Compliance Impact                                       |
| ----- | ------------ | ------------------ | ----------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| 1     | Negligible   | < $1,000           | Minor inconvenience, no service disruption                                    | No external awareness                              | Minor documentation gap, easily remediated              |
| 2     | Minor        | $1,000 - $10,000   | Short-term disruption (< 4 hours), no data loss                               | Limited external awareness, no media               | Non-conformity identified, corrective action sufficient |
| 3     | Moderate     | $10,000 - $50,000  | Service disruption (4-24 hours), potential minor data exposure                | Customer inquiries, limited social media attention | Regulatory inquiry, formal corrective action required   |
| 4     | Major        | $50,000 - $250,000 | Extended service disruption (> 24 hours), confirmed data breach               | Media coverage, multiple customer escalations      | Regulatory investigation, potential fines               |
| 5     | Catastrophic | > $250,000         | Complete service failure, significant data breach, business continuity threat | Widespread media coverage, loss of customer trust  | Regulatory enforcement action, certification revocation |

#### Risk Rating Matrix

|                                   | **Impact 1 (Negligible)** | **Impact 2 (Minor)** | **Impact 3 (Moderate)** | **Impact 4 (Major)** | **Impact 5 (Catastrophic)** |
| --------------------------------- | ------------------------- | -------------------- | ----------------------- | -------------------- | --------------------------- |
| **Likelihood 5 (Almost Certain)** | Medium (5)                | Medium (10)          | High (15)               | Critical (20)        | Critical (25)               |
| **Likelihood 4 (Likely)**         | Low (4)                   | Medium (8)           | High (12)               | High (16)            | Critical (20)               |
| **Likelihood 3 (Possible)**       | Low (3)                   | Medium (6)           | Medium (9)              | High (12)            | High (15)                   |
| **Likelihood 2 (Unlikely)**       | Low (2)                   | Low (4)              | Medium (6)              | Medium (8)           | High (10)                   |
| **Likelihood 1 (Rare)**           | Low (1)                   | Low (2)              | Low (3)                 | Low (4)              | Medium (5)                  |

#### Risk Rating Definitions

| Rating       | Score Range | Response Required                                                                                                                                         |
| ------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Critical** | 20-25       | Immediate action required. Risk must be treated to reduce to "High" or below within 30 days. Committee Chair approval required for any acceptance.        |
| **High**     | 10-16       | Prompt action required. Risk treatment plan must be developed within 14 days and executed within 90 days. Committee approval required for acceptance.     |
| **Medium**   | 5-9         | Planned action required. Risk treatment plan must be developed within 30 days. Any Committee member may approve acceptance with documented justification. |
| **Low**      | 1-4         | Monitor and review. Accept with standard controls. Documented in risk register and reviewed quarterly.                                                    |

## 4. Risk Acceptance Authority

### 4.1 Authority Levels

| Residual Risk Rating | Acceptance Authority                                                         | Documentation Required                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Critical (20-25)** | Committee Chair (CEO) only. Must be time-limited with active treatment plan. | Full risk assessment, business justification, compensating controls, treatment plan with milestones, expiration date (maximum 90 days) |
| **High (10-16)**     | Committee Chair (CEO) with at least one Committee member concurrence         | Risk assessment, business justification, compensating controls, treatment timeline                                                     |
| **Medium (5-9)**     | Any Committee member with documentation                                      | Risk assessment, business justification, compensating controls noted                                                                   |
| **Low (1-4)**        | Any team member with risk register entry                                     | Risk register entry with basic justification                                                                                           |

### 4.2 Financial Thresholds for Risk Acceptance

| Potential Financial Exposure | Approval Authority                                       |
| ---------------------------- | -------------------------------------------------------- |
| Up to $5,000                 | Any Committee member                                     |
| $5,001 - $25,000             | Committee Chair (CEO)                                    |
| $25,001 - $100,000           | Committee Chair (CEO) with full Committee review         |
| Above $100,000               | Committee Chair (CEO) with external advisor consultation |

### 4.3 Restrictions on Risk Acceptance

The following conditions prohibit risk acceptance regardless of authority level:

1. The risk falls within a "Zero Tolerance" category (Section 2.1)
2. Acceptance would violate applicable law or regulation
3. Acceptance would knowingly expose customer data to unauthorized access
4. Acceptance would prevent Halogate from meeting contractual obligations to customers
5. The risk owner cannot articulate adequate compensating controls

## 5. Risk Appetite in Context: Startup Transparency

Halogate acknowledges the following realities that shape our risk profile:

- **Team Size:** With three team members, key-person risk is inherently elevated. We mitigate this through documentation, cross-training, and knowledge sharing, but we are transparent that this risk exists.
- **Financial Reserves:** As an early-stage company, our financial capacity to absorb large losses is limited. This reinforces our conservative approach to risks with significant financial impact.
- **Certification Timeline:** We are actively pursuing SOC 2 Type 1 (Q3 2026), ISO 27001 (Q4 2026), and ISO 27701 (Q1 2027). Until certified, we describe our posture as "architected to meet" these standards rather than claiming certification.
- **Technical Maturity:** Our technical security controls (BYOK encryption, RBAC, audit logging, crypto-shredding, ClamAV scanning, circuit breakers, Breach Sentinel monitoring) are mature and production-hardened. Our organizational governance is in the process of formalization through documents like this one.

## 6. Blockchain and Web3-Specific Risk Considerations

As a platform serving Web3 and blockchain companies, Halogate faces unique risk categories that do not exist in traditional SaaS environments. These risks are addressed explicitly to ensure our risk appetite framework accounts for the distinct threat landscape of our market.

### 6.1 Smart Contract Vulnerabilities

| Aspect                 | Detail                                                                                                                                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Risk Description**   | Halogate's compliance controls and audit evidence may reference or interact with smart contract systems deployed by our customers. Vulnerabilities in smart contracts (reentrancy, integer overflow, access control flaws) can have cascading compliance implications. |
| **Risk Appetite**      | Low — Halogate will not provide compliance attestations for smart contract systems that have not undergone independent security audit.                                                                                                                                 |
| **Controls**           | Smart contract audit coverage tracking in compliance assessments; requirement for customer-provided audit reports; integration with on-chain monitoring for known vulnerability patterns                                                                               |
| **Decision Authority** | Committee Chair (CEO) approves any exception to the smart contract audit requirement                                                                                                                                                                                   |

### 6.2 Cryptographic Key Management

| Aspect                 | Detail                                                                                                                                                                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Risk Description**   | Blockchain operations depend on cryptographic key management. Key compromise, loss, or unauthorized access can result in irreversible asset loss and compliance failures. Halogate's BYOK (Bring Your Own Key) architecture via AWS KMS is a critical control. |
| **Risk Appetite**      | Zero Tolerance — No compromise on key management integrity. Key ceremony procedures must be followed without exception.                                                                                                                                        |
| **Controls**           | AWS KMS with envelope encryption; 3-point handshake for key operations; key rotation policies; instant key revocation capability; key ceremony documentation and audit trail                                                                                   |
| **Decision Authority** | Committee Chair (CEO) — no delegation permitted for key management exceptions                                                                                                                                                                                  |

### 6.3 Regulatory Uncertainty (MiCA, GENIUS Act, and Emerging Frameworks)

| Aspect                 | Detail                                                                                                                                                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Risk Description**   | The regulatory landscape for blockchain and digital assets is rapidly evolving. The EU Markets in Crypto-Assets Regulation (MiCA), the US GENIUS Act (Guiding and Establishing National Innovation for US Stablecoins), and other jurisdictional frameworks create compliance obligations that are still being interpreted and implemented. |
| **Risk Appetite**      | Moderate — Halogate accepts the inherent uncertainty of operating in a rapidly evolving regulatory space. We proactively monitor regulatory developments and maintain flexibility to adapt our platform's compliance controls as requirements crystallize.                                                                                  |
| **Controls**           | Regulatory intelligence monitoring (automated and manual); quarterly regulatory landscape review at Committee meetings; customer advisory communications when material regulatory changes occur; platform architecture designed for rapid control framework updates                                                                         |
| **Decision Authority** | Committee Chair (CEO) determines interpretation of ambiguous regulatory requirements with input from the full Committee                                                                                                                                                                                                                     |

### 6.4 Decentralized Governance and DAO Compliance

| Aspect                 | Detail                                                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Risk Description**   | Halogate customers may operate as or interact with Decentralized Autonomous Organizations (DAOs), which present novel governance and compliance challenges. Traditional compliance frameworks assume centralized organizational structures. |
| **Risk Appetite**      | Moderate — Halogate accepts that DAO compliance is an emerging discipline and that our platform's DAO governance controls represent a best-effort interpretation of applicable requirements.                                                |
| **Controls**           | DAO governance compliance playbooks; on-chain evidence collection; transparent documentation of assumptions and limitations in DAO-related compliance assessments                                                                           |
| **Decision Authority** | Any Committee member may approve DAO-related compliance advisory positions with documentation                                                                                                                                               |

### 6.5 On-Chain Data Immutability vs. Privacy Rights

| Aspect                 | Detail                                                                                                                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Risk Description**   | Blockchain's immutability conflicts with privacy rights such as the right to erasure (GDPR Article 17). Halogate's crypto-shredding capabilities address this tension, but the legal landscape remains unsettled. |
| **Risk Appetite**      | Low — Halogate will always prioritize compliance with applicable privacy regulations. Where immutability conflicts with privacy rights, crypto-shredding and off-chain storage patterns are mandatory.            |
| **Controls**           | Crypto-shredding implementation for all PII associated with blockchain records; off-chain PII storage with on-chain hash references; privacy impact assessments for any new blockchain integration pattern        |
| **Decision Authority** | Committee Chair (CEO / DPO) — dual authority as CEO and DPO ensures privacy rights are prioritized                                                                                                                |

## 7. Review and Update Cadence

### 7.1 Scheduled Reviews

This Risk Appetite Statement is reviewed:

- **Annually:** Full review by the Security Governance Committee
- **At each Committee meeting:** Confirm continued alignment with organizational context

### 7.2 Triggered Reviews

This statement must be reviewed and potentially updated when:

- A security incident rated "High" or "Critical" occurs
- The organization's size exceeds 10 employees
- A new certification is achieved or a certification requirement changes
- A significant change in the regulatory landscape affects Halogate's obligations
- A material change in business strategy, service offering, or customer base occurs
- A significant change in the threat landscape is identified
- Financial thresholds require adjustment due to revenue growth or investment

### 7.3 Review Process

1. Committee Chair initiates review (scheduled or triggered)
2. Each Committee member reviews their areas of responsibility
3. Proposed changes discussed at Committee meeting
4. Updated statement approved by Committee Chair
5. Updated version published to governance repository
6. All team members notified of changes

## 8. Related Documents

| Document ID | Document Title                             |
| ----------- | ------------------------------------------ |
| GOV-001     | Security Governance Committee Charter      |
| GOV-003     | Security Metrics & KPI Framework           |
| GOV-004     | Security Budget Allocation                 |
| GOV-005     | Management Responsibilities Acknowledgment |
| POL-001     | Information Security Policy                |
| POL-006     | Vendor Management Policy                   |

---

## Document Approval

### CEO / Founder Approval

I, the undersigned, as CEO and Founder of Halogate, hereby approve this Risk Appetite Statement. I affirm that this statement accurately reflects the organization's risk tolerance and that I accept responsibility for ensuring risk management decisions remain within these defined boundaries.

| Field         | Detail                  |
| ------------- | ----------------------- |
| **Name**      | Geoffrey Madu Jr.       |
| **Title**     | CEO / Founder, Halogate |
| **Signature** | Geoffrey Madu Jr.       |
| **Date**      | February 6, 2026        |

---

## Version History

| Version | Date             | Author        | Changes                         |
| ------- | ---------------- | ------------- | ------------------------------- |
| 1.0     | February 6, 2026 | CEO / Founder | Initial risk appetite statement |
