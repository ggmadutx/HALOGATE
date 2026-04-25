# Compliance Frameworks Skill

## When to Use

Activate when building, extending, or reviewing compliance framework implementations. Use when adding new regulatory requirements, mapping controls across frameworks, building gap analysis features, or implementing framework-specific workflows. This is the authoritative reference for all compliance logic in Halogate.

## Supported Frameworks

### Tier 1 — Full Implementation

| Framework     | Scope                             | Key Articles/Sections                                                                                                            | Halogate Features                                                                                                                                        |
| ------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GDPR**      | EU data protection                | Art. 5-9 (principles), Art. 12-23 (rights), Art. 24-43 (controller/processor), Art. 44-49 (transfers), Art. 77-84 (enforcement)  | DSAR automation, consent management, DPA templates, DPIA, breach notification (72hr), data inventory, privacy controls, cross-border transfer assessment |
| **MiCA**      | EU crypto-asset regulation        | Title I-IX covering issuance, service providers, market abuse, ARTs, EMTs                                                        | Token classification, whitepaper compliance, reserve management, MiCA passport, MiCA-DORA alignment                                                      |
| **DORA**      | EU digital operational resilience | ICT risk management (Art. 5-16), incident reporting (Art. 17-23), resilience testing (Art. 24-27), third-party risk (Art. 28-44) | ICT risk register, incident management, resilience testing, exit strategy planning, third-party oversight                                                |
| **ISO 27001** | Information security management   | Annex A controls (A.5-A.8), clauses 4-10                                                                                         | Control library, gap analysis, SoA, certification readiness, audit preparation                                                                           |
| **ISO 27701** | Privacy information management    | Extension to 27001 for PIMS                                                                                                      | PII inventory, privacy controls mapping, PIMS gap analysis                                                                                               |
| **SOC 2**     | Service organization controls     | Trust Services Criteria (CC1-CC9, A1, C1, PI1)                                                                                   | Control mapping, evidence collection, Type I/II readiness                                                                                                |
| **HIPAA**     | US healthcare data                | Privacy Rule (45 CFR 164.500), Security Rule (45 CFR 164.300), Breach Notification Rule (45 CFR 164.400)                         | ePHI inventory, OCR audit simulation, covered entity onboarding, breach risk assessment (4-factor), BAA management                                       |

### Tier 2 — Substantial Implementation

| Framework     | Key Focus                       | Halogate Features                                              |
| ------------- | ------------------------------- | -------------------------------------------------------------- |
| **PCI DSS**   | Payment card security           | SAQ assessment, control mapping, evidence collection           |
| **NIS2**      | EU network/information security | Essential/important entity classification, incident reporting  |
| **NIST CSF**  | US cybersecurity framework      | Function mapping (Identify, Protect, Detect, Respond, Recover) |
| **CCPA/CPRA** | California privacy              | Consumer rights, opt-out, data sale restrictions               |
| **SOX**       | Financial reporting controls    | IT general controls, financial system access                   |
| **EU AI Act** | AI regulation                   | Risk classification, conformity assessment                     |

### Tier 3 — Blockchain-Specific

| Framework                   | Key Focus                        | Halogate Features                                                                     |
| --------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| **SEC Release 33-11412**    | US digital asset taxonomy        | 5-category classification (Security, Commodity, Utility, Payment, Hybrid), Howey Test |
| **CFTC Joint Framework**    | US commodity/derivatives         | CFTC designation, cross-agency referral protocol                                      |
| **Travel Rule (FATF R.16)** | Crypto transfer reporting        | Originator/beneficiary data, VASP identification                                      |
| **CARF**                    | Crypto-Asset Reporting Framework | Tax reporting, jurisdictional exchange                                                |
| **OCC Custody**             | US bank crypto custody           | Interpretive letters, custody doctrine, fiduciary standards                           |
| **GENIUS Act**              | US stablecoin regulation         | Reserve requirements, issuer classification                                           |

## Control Mapping Architecture

### Cross-Framework Control Model

```
Control ID: {framework}-{domain}-{number}
Example: GDPR-DP-001, ISO27001-A5-001, HIPAA-SR-001

Each control has:
- id: Unique identifier
- framework: Source framework
- domain: Functional domain (access_control, data_protection, incident_mgmt, etc.)
- title: Short name
- description: What it requires
- evidence_types: What proves compliance (policy, screenshot, log, config, etc.)
- test_procedure: How to verify
- mappings: Array of equivalent controls in other frameworks
- status: not_started | in_progress | implemented | verified | non_applicable
- owner: Assigned responsible person
- review_frequency: How often to re-verify (quarterly, annually, etc.)
```

### Framework Equivalence Mapping

When implementing cross-framework mapping, use these verified equivalences:

| Domain            | GDPR           | ISO 27001 | SOC 2   | HIPAA                | NIST CSF |
| ----------------- | -------------- | --------- | ------- | -------------------- | -------- |
| Access Control    | Art. 32        | A.9       | CC6.1   | 164.312(a)           | PR.AC    |
| Encryption        | Art. 32        | A.10      | CC6.1   | 164.312(a)(2)(iv)    | PR.DS-1  |
| Incident Response | Art. 33-34     | A.16      | CC7.3-4 | 164.308(a)(6)        | RS.RP    |
| Risk Assessment   | Art. 35 (DPIA) | A.8.2     | CC3.2   | 164.308(a)(1)(ii)(A) | ID.RA    |
| Vendor Mgmt       | Art. 28        | A.15      | CC9.2   | 164.308(b)(1)        | ID.SC    |
| Training          | Art. 39        | A.7.2.2   | CC1.4   | 164.308(a)(5)        | PR.AT    |
| Data Retention    | Art. 5(1)(e)   | A.8.3     | CC6.5   | 164.530(j)           | PR.IP-6  |
| Audit Logging     | Art. 30        | A.12.4    | CC7.2   | 164.312(b)           | DE.AE    |

## Compliance Score Calculation

### Per-Framework Score

```
score = (implemented_controls + verified_controls) / total_applicable_controls * 100

Weights:
- Critical controls: 3x weight
- High controls: 2x weight
- Medium controls: 1x weight
- Low controls: 0.5x weight

Status mapping:
- not_started: 0 points
- in_progress: 0.5 points
- implemented: 0.8 points (not yet verified)
- verified: 1.0 points
- non_applicable: excluded from total
```

### Overall Compliance Posture

```
overall = weighted_average(framework_scores, framework_criticality)

Framework criticality (for a Web3 company):
- GDPR: critical (if EU operations)
- MiCA: critical (if EU crypto operations)
- DORA: critical (if financial services)
- ISO 27001: high
- SOC 2: high
- HIPAA: high (if healthcare data)
- PCI DSS: medium
- Others: standard
```

## Regulatory Timeline Tracking

### Key Dates to Track

- **Effective dates**: When regulations become enforceable
- **Transition periods**: Grace periods for existing entities
- **Reporting deadlines**: Periodic filing requirements
- **Review cycles**: When controls must be re-assessed
- **Certification renewals**: ISO, SOC 2 report periods

### Deadline Calculation

```typescript
function getComplianceDeadline(framework: string, eventType: string): Date {
  const deadlines: Record<string, Record<string, number>> = {
    GDPR: {
      breach_notification: 72, // hours
      dsar_response: 30,
    }, // days
    HIPAA: {
      breach_notification_hhs: 60, // days
      breach_notification_individual: 60,
      breach_notification_media: 60,
    }, // if >500 individuals
    DORA: {
      major_incident_initial: 4, // hours
      major_incident_intermediate: 72,
      major_incident_final: 720,
    }, // hours (30 days)
    NIS2: {
      incident_early_warning: 24, // hours
      incident_notification: 72,
      incident_final_report: 720,
    },
  };
}
```

## Evidence Collection Standards

### Evidence Types

| Type          | Format             | Example                              | Retention                     |
| ------------- | ------------------ | ------------------------------------ | ----------------------------- |
| Policy        | PDF/Document       | Information Security Policy v3.2     | Current + 2 previous versions |
| Configuration | Screenshot/Export  | Firewall rules, MFA settings         | Point-in-time snapshots       |
| Log           | System export      | Access logs, audit trail             | Per framework requirement     |
| Training      | Certificate/Record | Security awareness completion        | 3 years                       |
| Test Result   | Report             | Penetration test, vulnerability scan | 3 years                       |
| Third-party   | Attestation/Report | SOC 2 Type II from vendor            | Current period                |
| Review Record | Minutes/Sign-off   | Management review minutes            | 3 years                       |

### Evidence Naming Convention

```
{framework}_{control_id}_{evidence_type}_{date}.{ext}
Example: ISO27001_A9.1.1_config_2026-03-18.pdf
```

## Implementation Rules

1. Every compliance feature must reference specific framework articles/sections — no vague "compliance" claims
2. Control mappings must be bidirectional — if GDPR Art. 32 maps to ISO A.10, ISO A.10 must map back
3. Gap analysis must produce actionable remediation steps, not just "non-compliant" flags
4. Evidence collection must include metadata: who uploaded, when, for which control, review status
5. Compliance scores must be auditable — show the math, not just the number
6. Regulatory deadlines must account for business days vs calendar days per jurisdiction
7. All framework data should be seeded with real article/section references, not placeholder text
