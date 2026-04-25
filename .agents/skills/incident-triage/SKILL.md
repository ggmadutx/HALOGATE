---
name: incident-triage
description: AI-powered incident and breach triage that analyzes facts against regulatory notification thresholds and produces actionable triage reports. Use when the user asks to triage an incident, assess breach severity, determine notification obligations, analyze a security event, or build incident classification features. Also use when extending Halogate's incident management workflow.
---

# Incident Triage Skill

## Purpose

When a data breach or security incident is logged, AI analyzes the facts against applicable notification thresholds and produces a triage report with severity classification, notification obligations, recommended actions, and regulatory deadlines.

## When to Use

- User reports or logs a breach/incident for assessment
- Building or extending incident classification and triage features
- Automating notification deadline calculation
- Generating incident response action plans

## Triage Pipeline

### Step 1: Incident Fact Gathering

Required inputs for triage:

| Field                    | Description                             | Example                                                                     |
| ------------------------ | --------------------------------------- | --------------------------------------------------------------------------- |
| Incident type            | Category of event                       | Data breach, ransomware, unauthorized access, data loss, system compromise  |
| Discovery date/time      | When incident was detected              | 2026-03-18T09:00:00Z                                                        |
| Affected data categories | Types of personal data involved         | Names, emails, financial data, health data, biometric, blockchain addresses |
| Volume of records        | Number of data subjects affected        | ~5,000 records                                                              |
| Volume of data           | Size of data involved                   | 2.3 GB                                                                      |
| Affected systems         | Systems/services impacted               | Customer database, wallet service, KYC platform                             |
| Geographic scope         | Jurisdictions of affected data subjects | EU, UK, US-CA, US-NY                                                        |
| Containment status       | Whether the incident is contained       | Contained / Ongoing / Unknown                                               |
| Root cause               | Known or suspected cause                | Phishing, misconfiguration, insider, vulnerability exploit                  |
| Encryption status        | Whether affected data was encrypted     | Encrypted at rest, not in transit                                           |
| Special categories       | Whether sensitive/special data involved | Health data, biometric, criminal records, children's data                   |

### Step 2: Severity Classification

```
CRITICAL (Score 90-100):
- Special category data exposed
- >10,000 data subjects
- Financial/payment data compromised
- Active exploitation confirmed
- Healthcare (ePHI) data involved
- Law enforcement data involved

HIGH (Score 70-89):
- Personal data exposed to unauthorized party
- 1,000-10,000 data subjects
- Identity data (SSN, passport, national ID)
- Unencrypted data in breach
- Ongoing/uncontained incident

MEDIUM (Score 40-69):
- Limited personal data exposed
- <1,000 data subjects
- Data encrypted but keys potentially compromised
- Internal unauthorized access (contained)
- No special categories involved

LOW (Score 0-39):
- Encrypted data only, keys secure
- Near-miss (vulnerability found, no exploitation)
- Internal logging/monitoring data only
- <100 data subjects, non-sensitive data
```

### Step 3: Notification Obligation Analysis

#### GDPR (Art. 33-34)

```
Supervisory Authority (Art. 33):
- Threshold: Breach likely to result in risk to rights/freedoms
- Deadline: 72 hours from awareness
- Exception: Unlikely to result in risk (must document reasoning)

Data Subjects (Art. 34):
- Threshold: Breach likely to result in HIGH risk to rights/freedoms
- Deadline: Without undue delay
- Exceptions: Data encrypted, risk mitigated, disproportionate effort (public notice instead)
```

#### DORA (Art. 19)

```
Major ICT Incident:
- Threshold: Significant adverse impact on network/information systems
- Deadline: Initial notification within 4 hours of classification
- Follow-up: Intermediate report within 72 hours, final within 1 month
- Authority: Competent authority per Art. 46
```

#### HIPAA Breach Notification Rule

```
Covered Entity to Individuals:
- Threshold: Unsecured PHI accessed/used/disclosed (4-factor risk assessment)
- Deadline: Without unreasonable delay, max 60 days from discovery
- 500+ residents: Also notify HHS and prominent media

4-Factor Risk Assessment:
1. Nature and extent of PHI involved
2. Unauthorized person who used/received PHI
3. Whether PHI was actually acquired or viewed
4. Extent to which risk has been mitigated
```

#### US State Breach Laws

```
California (CCPA/CPRA + Civil Code §1798.82):
- Threshold: Unencrypted personal information
- Deadline: Expeditious, without unreasonable delay
- 500+ residents: Also notify AG

New York (SHIELD Act):
- Threshold: Private information of NY residents
- Deadline: Expeditious, without unreasonable delay
- Notify: AG, DFS if financial data
```

#### NIS2 (Art. 23)

```
Significant Incident:
- Deadline: Early warning within 24 hours
- Incident notification within 72 hours
- Final report within 1 month
- Authority: CSIRT or competent authority
```

### Step 4: Deadline Calculator

```
From discovery_datetime:
├── GDPR SA notification:     discovery + 72 hours
├── GDPR data subject notice:  "without undue delay" (recommend 7 days)
├── DORA initial notification: classification + 4 hours
├── DORA intermediate report:  classification + 72 hours
├── DORA final report:         classification + 1 month
├── HIPAA individual notice:   discovery + 60 days (max)
├── HIPAA HHS (500+):          discovery + 60 days
├── NIS2 early warning:        awareness + 24 hours
├── NIS2 notification:         awareness + 72 hours
├── State AG notifications:    "without unreasonable delay" (recommend 30 days)
└── PCI DSS (if payment data): Immediately notify acquirer/payment brand
```

### Step 5: AI Triage Report

System prompt:

```
You are an incident response specialist for a Web3/blockchain compliance platform.
Analyze the following security incident facts and produce a triage report.

Incident facts: {incident_data}
Organization frameworks: {active_frameworks}
Organization jurisdictions: {jurisdictions}

Produce:
1. Severity classification with justification
2. All applicable notification obligations with deadlines
3. Recommended immediate actions (first 24 hours)
4. Evidence preservation requirements
5. Communication plan (internal, external, regulatory)
6. Risk mitigation steps

Be precise about deadlines. Calculate from the discovery time provided.
Flag any missing information that would change the assessment.
```

### Output Format

```markdown
## Incident Triage Report

### Incident ID: [Auto-generated]

### Classification: [CRITICAL/HIGH/MEDIUM/LOW]

### Risk Score: [X/100]

### Discovery: [DateTime]

### Notification Deadlines

| Authority/Party      | Deadline             | Status  | Framework    |
| -------------------- | -------------------- | ------- | ------------ |
| EU DPA (Lead SA)     | 2026-03-20 09:00 UTC | PENDING | GDPR Art. 33 |
| Affected Individuals | ASAP                 | PENDING | GDPR Art. 34 |
| ...                  | ...                  | ...     | ...          |

### Immediate Actions (First 24 Hours)

1. [ ] Contain the incident — isolate affected systems
2. [ ] Preserve evidence — forensic imaging
3. [ ] Activate incident response team
4. [ ] Begin supervisory authority notification draft

### Risk Assessment

- Likelihood of harm to data subjects: [High/Medium/Low]
- Types of potential harm: [Identity theft, financial loss, discrimination, etc.]
- Mitigating factors: [Encryption, rapid containment, etc.]
- Aggravating factors: [Special categories, volume, children's data, etc.]

### Missing Information

- [ ] [Item needed for complete assessment]
```

## Integration Points

- **Incident Management**: Auto-create incident records with triage data
- **Compliance Calendar**: Auto-generate deadline tasks for each notification obligation
- **Audit Evidence**: Triage reports stored as evidence of breach assessment process
- **Email Notifications**: Trigger internal alerts via `compliance@halogate.io`
- **Regulatory Intelligence**: Cross-reference latest enforcement trends

## Halogate-Specific Notes

- AI integrations: OpenAI or Anthropic (both installed)
- Link triage to existing incident records in `complianceStorage`
- Scoped to `orgProfileId` per security model
- All deadlines stored as UTC timestamps
- Triage reports are audit evidence — never delete, only supersede
