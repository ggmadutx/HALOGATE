# Continual Improvement Program

| Field                         | Detail                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| **Document ID**               | GOV-013                                                                                  |
| **Version**                   | 1.0                                                                                      |
| **Classification**            | Internal                                                                                 |
| **Effective Date**            | February 6, 2026                                                                         |
| **Next Review Date**          | August 6, 2026                                                                           |
| **Author**                    | CEO / Founder (DPO)                                                                      |
| **Reviewer**                  | Security Governance Committee                                                            |
| **Approver**                  | CEO / Founder                                                                            |
| **Owner**                     | CEO / Founder (DPO)                                                                      |
| **ISO 27701:2019 References** | Clause 5.8.1 (Nonconformity and corrective action), Clause 5.8.2 (Continual improvement) |
| **ISO 27001:2022 References** | Clause 10.1 (Continual improvement), Clause 10.2 (Nonconformity and corrective action)   |

---

## 1. Purpose

This document establishes the Continual Improvement Program for the Privacy Information Management System (PIMS) at Halogate in accordance with ISO 27701:2019 Clause 5.8.2 and ISO 27001:2022 Clause 10.1. It defines how improvements to the PIMS are identified, evaluated, prioritized, implemented, and verified for effectiveness.

Continual improvement is not an annual exercise at Halogate. With a team of three, improvement is embedded in daily operations. This program formalizes that practice to meet certification requirements while preserving the agility that a small team provides.

---

## 2. Scope

This program applies to all elements of the PIMS, including:

- Privacy policies, procedures, and guidelines
- Technical privacy controls (encryption, RBAC, multi-tenant isolation, crypto-shredding)
- Organizational privacy controls (training, awareness, roles, responsibilities)
- Privacy risk management processes
- Data subject rights processes (DSAR, consent, breach notification)
- Sub-processor management
- Monitoring, measurement, and reporting
- Governance documentation and records

---

## 3. Improvement Identification Sources

### 3.1 Source Register

Improvements to the PIMS may be identified from the following sources:

| Source                      | Description                                                                                                                             | Frequency                                 | Responsible            |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------- |
| **Internal audits**         | Findings and observations from PIMS internal audits; non-conformities identified during audit                                           | Annual (minimum); per audit schedule      | DPO / External auditor |
| **External audits**         | Findings from ISO 27701, SOC 2, or other certification audits                                                                           | Per audit cycle                           | DPO                    |
| **Privacy incidents**       | Lessons learned from privacy incidents, breaches, and near-misses; root cause analysis outputs                                          | Per incident                              | DPO                    |
| **Management reviews**      | Improvement opportunities identified during semi-annual management reviews (GOV-012) and monthly check-ins                              | Semi-annual (formal); monthly (informal)  | CEO / DPO              |
| **Privacy metrics**         | Trends and deviations identified through monitoring of privacy objectives (GOV-011) and KPIs                                            | Monthly monitoring; semi-annual reporting | DPO / Technical Lead   |
| **Regulatory changes**      | New or amended data protection legislation, guidance from supervisory authorities, enforcement actions against comparable organizations | Continuous monitoring                     | DPO                    |
| **Customer feedback**       | Privacy-related feedback from customers, including DPA negotiations, compliance inquiries, and satisfaction data                        | Ongoing                                   | Operations Lead        |
| **Data subject requests**   | Patterns in DSAR types, volumes, and processing challenges that indicate systemic improvement opportunities                             | Per request; trend analysis quarterly     | DPO                    |
| **Complaints**              | Complaints from data subjects, customers, or interested parties regarding privacy practices                                             | Per complaint                             | DPO                    |
| **Industry developments**   | Best practices from IAPP, peer organizations, privacy conferences, and the CEO's professional network                                   | Ongoing                                   | CEO / DPO              |
| **Technology changes**      | New privacy-enhancing technologies, platform capability improvements, security tool updates                                             | Ongoing                                   | Technical Lead         |
| **Risk assessment updates** | Changes to the privacy risk register that indicate new or elevated risks requiring control improvements                                 | Semi-annual                               | DPO                    |
| **Platform capabilities**   | Insights from Halogate's own compliance scoring, continuous monitoring, and control drift detection features                            | Continuous                                | Technical Lead         |

### 3.2 Leveraging Halogate Platform Capabilities

As a privacy compliance platform, Halogate has a unique advantage: many improvement identification mechanisms are built into the product itself:

- **Compliance scoring engine:** Continuously evaluates control implementation status across 68+ frameworks, providing objective measurement of PIMS maturity
- **Control drift monitoring:** Autonomous agents detect when controls deviate from their documented state, triggering improvement actions
- **Risk assessment engine:** Automated risk scoring identifies areas where risk levels have changed, prompting control reassessment
- **Regulatory intelligence:** Platform monitors regulatory changes that may affect PIMS requirements
- **Audit readiness dashboard:** Tracks certification readiness and highlights gaps requiring improvement

These platform capabilities provide continuous, data-driven improvement identification that complements the manual review processes.

---

## 4. Improvement Evaluation Criteria

### 4.1 Evaluation Framework

All identified improvements are evaluated against the following criteria before approval:

| Criterion                  | Description                                                                                                                | Weight   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------- |
| **Privacy risk reduction** | Does the improvement reduce privacy risk to data subjects or to Halogate?                                                  | High     |
| **Regulatory compliance**  | Does the improvement address a regulatory requirement, close a compliance gap, or respond to enforcement trends?           | High     |
| **Certification impact**   | Does the improvement advance ISO 27701 certification readiness?                                                            | High     |
| **Feasibility**            | Can the improvement be implemented with available resources (people, time, budget)?                                        | Medium   |
| **Cost-benefit**           | Is the expected benefit proportionate to the implementation cost and effort?                                               | Medium   |
| **Business alignment**     | Does the improvement align with Halogate's business strategy and customer expectations?                                    | Medium   |
| **Urgency**                | How quickly does the improvement need to be implemented? (Driven by risk level, regulatory deadline, or incident response) | Variable |

### 4.2 Priority Classification

| Priority     | Criteria                                                                                       | Target Implementation    |
| ------------ | ---------------------------------------------------------------------------------------------- | ------------------------ |
| **Critical** | Addresses an active non-conformity, regulatory breach, or high-risk privacy vulnerability      | Within 30 calendar days  |
| **High**     | Addresses a significant gap in PIMS effectiveness, a recurring issue, or a major audit finding | Within 90 calendar days  |
| **Medium**   | Enhances an existing control, improves efficiency, or addresses a minor finding                | Within 180 calendar days |
| **Low**      | Optimization or best-practice adoption with minimal risk impact                                | Next review cycle        |

### 4.3 Approval Authority

| Priority     | Approval Required                                          |
| ------------ | ---------------------------------------------------------- |
| **Critical** | CEO/DPO (immediate; ratified at next management review)    |
| **High**     | CEO/DPO with notification to Security Governance Committee |
| **Medium**   | DPO approval; reported at next management review           |
| **Low**      | DPO approval; reported at next management review           |

---

## 5. Non-Conformity and Corrective Action

### 5.1 Non-Conformity Management

When a non-conformity is identified (through audit, incident, monitoring, or any other source), the following process applies:

| Step | Action                                                                                                           | Responsible                  | Timing                                       |
| ---- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------- |
| 1    | **Identify and document** the non-conformity, including description, evidence, and affected PIMS element         | Identifier (any team member) | Upon discovery                               |
| 2    | **React to the non-conformity** by taking immediate action to control and correct it, and deal with consequences | DPO                          | Within 24 hours                              |
| 3    | **Evaluate the need for corrective action** to eliminate the root cause and prevent recurrence                   | DPO                          | Within 5 business days                       |
| 4    | **Conduct root cause analysis** using appropriate methodology (5 Whys, fishbone diagram, or equivalent)          | DPO + relevant team member   | Within 10 business days                      |
| 5    | **Implement corrective action** addressing the root cause                                                        | Assigned owner               | Per priority classification                  |
| 6    | **Review effectiveness** of corrective action to confirm the non-conformity does not recur                       | DPO                          | 30-90 days after implementation              |
| 7    | **Update documentation** including risk register, policies, and procedures as needed                             | Document owner               | Within 10 business days of corrective action |
| 8    | **Close the non-conformity** with documented evidence of resolution and effectiveness                            | DPO                          | Upon effectiveness confirmation              |

### 5.2 Non-Conformity Register

All non-conformities are recorded in the non-conformity register with the following information:

| Field                         | Description                                                          |
| ----------------------------- | -------------------------------------------------------------------- |
| **NC ID**                     | Unique identifier (e.g., NC-2026-001)                                |
| **Date identified**           | Date the non-conformity was discovered                               |
| **Source**                    | How it was identified (audit, incident, monitoring, complaint, etc.) |
| **Description**               | Clear description of the non-conformity                              |
| **PIMS element affected**     | Policy, control, process, or procedure involved                      |
| **ISO clause reference**      | Applicable ISO 27701 / 27001 clause                                  |
| **Immediate action taken**    | Steps taken to contain the non-conformity                            |
| **Root cause**                | Result of root cause analysis                                        |
| **Corrective action**         | Description of corrective action to prevent recurrence               |
| **Owner**                     | Person responsible for implementing corrective action                |
| **Target date**               | Deadline for corrective action implementation                        |
| **Status**                    | Open / In Progress / Implemented / Verified Effective / Closed       |
| **Effectiveness review date** | Date effectiveness was assessed                                      |
| **Evidence**                  | Documentation confirming resolution                                  |

---

## 6. Implementation Tracking

### 6.1 Improvement Register

All approved improvements (beyond non-conformity corrective actions) are tracked in the improvement register:

| Field                        | Description                                                         |
| ---------------------------- | ------------------------------------------------------------------- |
| **IMP ID**                   | Unique identifier (e.g., IMP-2026-001)                              |
| **Date identified**          | Date the improvement opportunity was identified                     |
| **Source**                   | Origin of the improvement (audit, review, metric, feedback, etc.)   |
| **Description**              | Description of the proposed improvement                             |
| **Expected benefit**         | What the improvement is expected to achieve                         |
| **Priority**                 | Critical / High / Medium / Low                                      |
| **Owner**                    | Person responsible for implementation                               |
| **Target date**              | Implementation deadline                                             |
| **Resources required**       | People, time, budget, tools needed                                  |
| **Status**                   | Proposed / Approved / In Progress / Implemented / Verified / Closed |
| **Implementation date**      | Actual date of implementation                                       |
| **Effectiveness assessment** | Outcome of effectiveness measurement                                |

### 6.2 Tracking Cadence

| Activity                      | Frequency                         | Responsible                |
| ----------------------------- | --------------------------------- | -------------------------- |
| Update improvement register   | Weekly                            | Operations Lead            |
| Review improvement status     | Monthly (during check-in)         | DPO                        |
| Report on improvements        | Semi-annually (management review) | DPO                        |
| Review overdue improvements   | Weekly                            | Operations Lead            |
| Escalate blocked improvements | Upon identification               | Operations Lead to CEO/DPO |

---

## 7. Effectiveness Measurement

### 7.1 Measuring Improvement Effectiveness

Every implemented improvement must be assessed for effectiveness. The assessment methodology depends on the type of improvement:

| Improvement Type             | Effectiveness Measurement                                                                 | Assessment Timing                |
| ---------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------- |
| **Control enhancement**      | Re-test the control; verify it produces the expected outcome; confirm risk reduction      | 30-90 days after implementation  |
| **Process improvement**      | Measure process performance metrics before and after; compare against target              | 60-180 days after implementation |
| **Policy update**            | Verify awareness and compliance through training records and monitoring                   | 90 days after communication      |
| **Technical implementation** | Test the technical control; review logs and monitoring data for evidence of effectiveness | 30 days after deployment         |
| **Training improvement**     | Assess knowledge retention through follow-up assessment; monitor behavior change          | 90 days after training delivery  |

### 7.2 Effectiveness Criteria

An improvement is deemed effective when:

- The original non-conformity or gap has not recurred
- Measurable metrics show improvement compared to the baseline
- The improvement does not introduce new risks or non-conformities
- Stakeholders confirm the improvement meets their expectations
- The DPO/CEO is satisfied that the improvement has achieved its stated objective

### 7.3 Ineffective Improvements

If an improvement is assessed as ineffective:

1. The root cause of the ineffectiveness is analyzed
2. An alternative corrective action or improvement is designed
3. The original improvement is documented as ineffective with explanation
4. The revised improvement follows the same implementation and effectiveness cycle
5. Persistent ineffectiveness is escalated to the management review for strategic decision

---

## 8. Continual Improvement Cycle

### 8.1 Plan-Do-Check-Act (PDCA) Application

The PIMS continual improvement program follows the PDCA cycle:

**Plan:**

- Identify improvement opportunities from all sources (Section 3)
- Evaluate and prioritize improvements (Section 4)
- Define implementation plan with resources, owners, and deadlines
- Obtain approval per authority matrix

**Do:**

- Implement the approved improvement
- Document changes made
- Communicate changes to affected personnel
- Update training materials if needed

**Check:**

- Monitor the improvement for effectiveness (Section 7)
- Measure results against expected outcomes
- Collect feedback from stakeholders
- Identify any unintended consequences

**Act:**

- Confirm effectiveness and close the improvement, OR
- Revise the approach if ineffective and repeat the cycle
- Incorporate lessons learned into future improvement planning
- Update policies, procedures, and risk register as needed

### 8.2 Annual Improvement Planning

At each January semi-annual management review, the DPO shall present an annual improvement plan that:

- Summarizes improvements completed in the previous year
- Assesses overall PIMS maturity improvement
- Identifies strategic improvement priorities for the coming year
- Aligns improvement plans with business strategy and certification roadmap
- Estimates resource requirements for planned improvements

---

## 9. Reporting

### 9.1 Management Review Reporting

The following improvement metrics are reported at each semi-annual management review (GOV-012):

| Metric                              | Description                                                         |
| ----------------------------------- | ------------------------------------------------------------------- |
| **Improvements identified**         | Total number of improvements identified in the period               |
| **Improvements implemented**        | Number of improvements successfully implemented                     |
| **Improvements verified effective** | Number of improvements confirmed as effective                       |
| **Non-conformities raised**         | Total number of non-conformities identified                         |
| **Non-conformities closed**         | Number of non-conformities resolved and closed                      |
| **Average time to close**           | Average calendar days from identification to closure                |
| **Overdue improvements**            | Number of improvements past their target implementation date        |
| **Source distribution**             | Breakdown of improvement sources (audit, incident, review, etc.)    |
| **PIMS maturity trend**             | Directional assessment of PIMS maturity compared to previous period |

### 9.2 Continual Improvement Dashboard

The following indicators are monitored continuously:

| Indicator                       | Target                    | Data Source                        |
| ------------------------------- | ------------------------- | ---------------------------------- |
| Open non-conformities           | 0 critical/high; <5 total | Non-conformity register            |
| Corrective action closure rate  | >90% on time              | Non-conformity register            |
| Improvement implementation rate | >80% on time              | Improvement register               |
| Privacy objective achievement   | 100% of targets met       | GOV-011 objectives dashboard       |
| Compliance score trend          | Improving or stable       | Platform compliance scoring engine |
| Control drift incidents         | Decreasing trend          | Platform control drift monitor     |

---

## 10. Roles and Responsibilities

| Role                | Continual Improvement Responsibilities                                                                                                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CEO / Founder**   | Approves critical and high-priority improvements; provides strategic direction for improvement planning; allocates resources; chairs management reviews where improvements are reported                                          |
| **DPO**             | Manages the continual improvement program; evaluates and prioritizes improvements; conducts root cause analysis; oversees corrective actions; reports on improvement metrics; maintains improvement and non-conformity registers |
| **Technical Lead**  | Implements technical improvements; provides technical feasibility assessment; monitors control effectiveness; reports on platform-driven improvement data                                                                        |
| **Operations Lead** | Tracks improvement implementation; maintains registers; coordinates scheduling; compiles reporting data; escalates overdue items                                                                                                 |

Given the current team of three, the DPO (CEO) bears primary responsibility for the improvement program. As the team grows, improvement management responsibilities will be distributed.

---

## 11. Integration with Other PIMS Processes

| PIMS Process                                | Integration Point                                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Risk management**                         | Risk assessment outputs feed improvement identification; implemented improvements may change risk levels                 |
| **Internal audit** (ISO 27701 Clause 5.7.2) | Audit findings are a primary source of non-conformities and improvements                                                 |
| **Management review** (GOV-012)             | Reviews evaluate improvement progress and approve new improvement priorities                                             |
| **Privacy objectives** (GOV-011)            | Objectives that are not being met trigger improvement actions; achieved objectives may drive new, more ambitious targets |
| **Incident management**                     | Post-incident reviews generate corrective actions and improvements                                                       |
| **Training and awareness**                  | Improvements may require training updates; training effectiveness data may identify further improvements                 |
| **Document control**                        | All improvements that affect policies, procedures, or records trigger document updates                                   |

---

## 12. Records

The following records are maintained as evidence of the continual improvement program:

| Record                                           | Retention                                | Owner           |
| ------------------------------------------------ | ---------------------------------------- | --------------- |
| Non-conformity register                          | 5 years minimum (certification evidence) | DPO             |
| Improvement register                             | 5 years minimum                          | DPO             |
| Root cause analysis documentation                | 5 years minimum                          | DPO             |
| Corrective action evidence                       | 5 years minimum                          | Action owner    |
| Effectiveness review records                     | 5 years minimum                          | DPO             |
| Management review minutes (improvement sections) | Per GOV-012 retention                    | Operations Lead |
| Annual improvement plans                         | 5 years minimum                          | DPO             |

---

## 13. CEO Approval

I, as CEO and Founder of Halogate, hereby approve this Continual Improvement Program and commit to:

1. Providing the leadership and resources necessary for effective continual improvement of the PIMS
2. Reviewing improvement progress at each semi-annual management review
3. Approving critical and high-priority improvements promptly
4. Fostering a culture where all team members actively contribute to improvement identification
5. Ensuring that lessons learned from incidents, audits, and regulatory changes are systematically incorporated into the PIMS

**Signature:** Geoffrey Madu Jr.

**Name:** CEO / Founder, Halogate

**Title:** Chief Executive Officer and Data Protection Officer

**Date:** February 6, 2026

---

## 14. Document Control

| Version | Date             | Author              | Changes                                        | Approved By   |
| ------- | ---------------- | ------------------- | ---------------------------------------------- | ------------- |
| 1.0     | February 6, 2026 | CEO / Founder (DPO) | Initial Continual Improvement Program document | CEO / Founder |

---

_This document is controlled. The latest version is maintained in the Halogate document management system. Printed copies are uncontrolled._
