# Security Exception & Risk Acceptance Record — Mobile Device Management

| Field                      | Detail                                         |
| -------------------------- | ---------------------------------------------- |
| **Document ID**            | GOV-043                                        |
| **Exception ID**           | EXC-2026-001                                   |
| **Version**                | 1.0                                            |
| **Classification**         | Internal                                       |
| **Effective Date**         | February 11, 2026                              |
| **Review Date**            | August 11, 2026 (6 months)                     |
| **Author**                 | CEO / Founder                                  |
| **Approver**               | CEO / Founder                                  |
| **Process Reference**      | GOV-006 (Security Exception Management Policy) |
| **ISO 27001:2022 Control** | EXT-8.48 — Mobile Device Management            |

---

## Section A: Exception Identification

| Field              | Detail                           |
| ------------------ | -------------------------------- |
| **Exception ID**   | EXC-2026-001                     |
| **Request Date**   | February 11, 2026                |
| **Requestor**      | Geoffrey Madu Jr., CEO / Founder |
| **Department**     | Executive / Engineering          |
| **Exception Type** | Risk Acceptance                  |

## Section B: Policy / Control Reference

| Field                   | Detail                                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Policy / Control ID** | ISO27001-EXT-8.48                                                                                                                              |
| **Control Name**        | Mobile Device Management                                                                                                                       |
| **Control Description** | Mobile devices accessing organizational resources shall be managed through MDM solutions enforcing security policies and enabling remote wipe. |
| **Control Objective**   | Secure mobile devices and protect organizational data.                                                                                         |
| **Framework**           | ISO 27001:2022 (Extended Controls)                                                                                                             |

## Section C: Business Justification

| Field                         | Detail                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Description of Exception**  | Formal acceptance that a dedicated Mobile Device Management (MDM) solution (e.g., Microsoft Intune, Jamf, Kandji) will not be deployed at the current organizational scale. Compensating controls are in place that adequately mitigate endpoint risk for a cloud-native, 3-person team.                                                                                                                   |
| **Business Need**             | Halogate operates as a 3-person, fully remote, cloud-native SaaS company. The cost, licensing overhead, and administrative burden of deploying an enterprise MDM solution is disproportionate to the risk it mitigates at current scale. No sensitive data is stored locally on team devices — all production data resides in AWS-hosted infrastructure protected by IAM, SSO, and network-layer controls. |
| **Impact of Full Compliance** | Deploying MDM at current scale would require: (1) annual MDM licensing fees ($5-15/device/month), (2) ongoing administration time for enrollment, policy updates, and monitoring, (3) device provisioning overhead for a team where each member personally knows and trusts every other member. The security benefit is marginal given existing compensating controls and cloud-native architecture.       |
| **Duration**                  | Ongoing until review trigger is met (see Section E)                                                                                                                                                                                                                                                                                                                                                        |

## Section D: Compensating Controls

| Control # | Compensating Control Description                                                                                                                                                                                          | Status | Evidence                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------ |
| CC-1      | **Full-disk encryption** enabled on all team devices (FileVault on macOS, BitLocker on Windows). Verified during security onboarding per GOV-018.                                                                         | Active | GOV-018 Security Onboarding Checklist            |
| CC-2      | **Multi-factor authentication (MFA)** enforced on all cloud services, code repositories, and infrastructure accounts. No password-only access to any production or development system.                                    | Active | Replit Auth (OIDC), AWS IAM MFA policies         |
| CC-3      | **Single Sign-On (SSO)** with session management for all platform access. Sessions are time-bounded and revocable.                                                                                                        | Active | Replit Auth OIDC integration                     |
| CC-4      | **Zero local data storage** — all sensitive data, credentials, and customer information resides exclusively in cloud infrastructure (AWS RDS, S3, Secrets Manager). No PII or production data is stored on local devices. | Active | Architecture documentation, AWS infrastructure   |
| CC-5      | **Automatic screen lock** — all team members configure automatic screen lock at 5 minutes or less, documented as a team security requirement in onboarding.                                                               | Active | GOV-018 Security Onboarding Checklist            |
| CC-6      | **Operating system auto-updates** — all team devices are configured for automatic OS security updates. No team member may defer critical security patches beyond 7 days.                                                  | Active | Team policy, verified during quarterly check-ins |
| CC-7      | **BYOD acceptable use policy** — documented in GOV-018, covering device security requirements, prohibited activities, and incident reporting obligations for personal devices.                                            | Active | GOV-018 Security Onboarding Checklist            |
| CC-8      | **AWS KMS and Secrets Manager** — all encryption keys and secrets are managed centrally in AWS, not on local devices. Bring Your Own Key (BYOK) architecture ensures key material never touches endpoints.                | Active | AWS KMS configuration, BYOK architecture         |

## Section E: Review Triggers & Remediation Plan

This risk acceptance is not time-bounded in the traditional 90-day exception sense (per GOV-006 Section 7). It is a formal risk acceptance with defined review triggers. The risk will be re-evaluated when any of the following conditions are met:

| Trigger # | Review Trigger                                                                                                                                             | Action Required                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| RT-1      | **Team grows beyond 10 people** — At this scale, personal verification of device hygiene is no longer practical.                                           | Evaluate and deploy MDM solution within 60 days of reaching threshold.                                |
| RT-2      | **Handling government-classified data** — If Halogate contracts require FedRAMP, ITAR, or similar device-level controls.                                   | Deploy MDM before contract execution.                                                                 |
| RT-3      | **Security incident involving an endpoint** — If a team member's device is compromised, lost, or stolen with active sessions.                              | Immediate review; deploy MDM within 30 days if incident confirms inadequacy of compensating controls. |
| RT-4      | **ISO 27001 Stage 1 or Stage 2 auditor finding** — If the certification auditor flags MDM as a non-conformity rather than accepting compensating controls. | Deploy MDM within 60 days of audit finding.                                                           |
| RT-5      | **Scheduled 6-month review** — Regular review regardless of trigger conditions.                                                                            | Re-assess risk, compensating control effectiveness, and team size. Next review: August 11, 2026.      |

## Section F: Risk Assessment

| Field                                  | Detail                                                                                                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Risk Category**                      | Endpoint Security / Data Protection                                                                                                                                                                                      |
| **Threat Scenarios**                   | (1) Lost/stolen device with active sessions, (2) Malware on unmanaged endpoint, (3) Unauthorized person accessing unlocked device                                                                                        |
| **Likelihood Score (1-5)**             | 2 (Low) — 3-person team, all technically proficient, all aware of security obligations                                                                                                                                   |
| **Impact Score (1-5)**                 | 2 (Low) — No sensitive data stored locally; cloud sessions are time-bounded and revocable; AWS KMS keys are inaccessible from endpoints                                                                                  |
| **Inherent Risk Rating**               | 4 (Low) — Likelihood 2 x Impact 2                                                                                                                                                                                        |
| **Compensating Control Effectiveness** | Substantial — 8 compensating controls address all identified threat scenarios                                                                                                                                            |
| **Residual Risk Rating**               | 2 (Very Low) — Compensating controls reduce both likelihood and impact                                                                                                                                                   |
| **Aggregation Risk Assessment**        | No other active security exceptions. This is the only exception in the register. Aggregation risk: None.                                                                                                                 |
| **Customer Data Impact**               | No — All customer data resides in cloud infrastructure (AWS RDS, S3). No customer PII is accessible from or stored on local devices.                                                                                     |
| **Compliance Impact**                  | Low — ISO 27001 auditors commonly accept risk acceptance with compensating controls for small cloud-native teams. CSA STAR Level 1 CAIQ self-assessment (listed February 10, 2026) documents this posture transparently. |
| **Assessed By**                        | Geoffrey Madu Jr., CEO / Founder                                                                                                                                                                                         |
| **Assessment Date**                    | February 11, 2026                                                                                                                                                                                                        |

## Section G: Approval Decision

| Field                        | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Decision**                 | Approved — Risk Accepted with Compensating Controls                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Conditions**               | (1) All 8 compensating controls must remain active and verified quarterly. (2) Review triggers in Section E must be monitored continuously. (3) Any change in team size, data handling, or regulatory requirements triggers immediate re-assessment.                                                                                                                                                                                                                                  |
| **Decision Rationale**       | The residual risk after 8 compensating controls is Very Low (score 2). The cloud-native architecture, zero local data storage, MFA everywhere, and full-disk encryption provide defense-in-depth that adequately addresses the threat scenarios that MDM would mitigate. The cost-benefit analysis clearly favors risk acceptance at current scale. This position is defensible with ISO 27001 auditors and is consistent with the organization's documented risk appetite (GOV-002). |
| **Approval Authority Name**  | Geoffrey Madu Jr.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Approval Authority Title** | CEO / Founder, Halogate                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Signature**                | Geoffrey Madu Jr. (digitally signed)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Date**                     | February 11, 2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

---

## Audit Evidence Summary

This risk acceptance record serves as audit evidence for:

- **ISO 27001:2022** — Clause 6.1.2 (Risk assessment), Clause 6.1.3 (Risk treatment), A.5.1 (Policies), EXT-8.48 (MDM)
- **ISO 27701:2019** — Clause 5.4.1 (Actions to address risks)
- **SOC 2** — CC6.1 (Logical and physical access controls), CC6.7 (Restricting access credentials)
- **CSA STAR Level 1** — CAIQ control domains: IAM, DSI, MOS

The risk acceptance is registered in the Security Exception Register (GOV-006, Section 8) and will be reported in Management Review (GOV-012) proceedings.

---

## Related Documents

| Document ID | Document Title                       |
| ----------- | ------------------------------------ |
| GOV-002     | Risk Appetite Statement              |
| GOV-006     | Security Exception Management Policy |
| GOV-012     | Management Review Procedure          |
| GOV-018     | Security Onboarding Checklist        |
| GOV-024     | Information Asset Register           |
| GOV-042     | Zero Trust Architecture Roadmap      |

---

## Version History

| Version | Date              | Author        | Changes                                                   |
| ------- | ----------------- | ------------- | --------------------------------------------------------- |
| 1.0     | February 11, 2026 | CEO / Founder | Initial risk acceptance record for MDM control (EXT-8.48) |
