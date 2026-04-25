---
name: contract-analysis
description: AI-powered analysis of vendor contracts, DPAs, and processor agreements for compliance gaps. Use when the user asks to review a contract, analyze a DPA, check vendor agreement terms, extract compliance clauses, or assess data processing obligations. Also use when building or extending contract review features in Halogate.
---

# Contract Analysis Skill

## Purpose

Analyze vendor contracts, Data Processing Agreements (DPAs), and processor agreements using AI to extract clauses, flag missing terms, identify liability gaps, and score compliance adequacy against applicable frameworks.

## When to Use

- User uploads or pastes a contract/DPA for review
- Building contract analysis features in the Vendor Management or DPA workflow
- Automating clause extraction from legal documents
- Scoring vendor agreements against framework requirements

## Analysis Pipeline

### Step 1: Document Intake

Accept contract text via:

- Direct paste into AI Assistant chat
- File upload (PDF extraction via `pdf` skill, then pass text)
- API endpoint receiving document content

### Step 2: Clause Extraction

Use AI to identify and categorize clauses into domains:

| Domain                          | What to Extract                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------- |
| **Data Processing**             | Purpose limitation, lawful basis, processing activities, sub-processor chains   |
| **Data Subject Rights**         | DSAR handling obligations, response timeframes, cooperation duties              |
| **Security Measures**           | Technical/organizational measures, encryption, access controls, audit rights    |
| **Breach Notification**         | Notification timeframes, content requirements, cooperation obligations          |
| **International Transfers**     | Transfer mechanisms (SCCs, adequacy, BCRs), Schrems II safeguards               |
| **Retention & Deletion**        | Data retention periods, deletion obligations, return of data                    |
| **Liability & Indemnification** | Liability caps, indemnification clauses, insurance requirements                 |
| **Audit Rights**                | Right to audit, audit frequency, audit scope, third-party audit acceptance      |
| **Sub-processing**              | Sub-processor approval rights, notification requirements, flow-down obligations |
| **Termination**                 | Data return/deletion on termination, transition assistance, survival clauses    |

### Step 3: Framework-Specific Checks

#### GDPR (Art. 28) Required DPA Terms

- [ ] Subject matter and duration of processing
- [ ] Nature and purpose of processing
- [ ] Type of personal data and categories of data subjects
- [ ] Obligations and rights of controller
- [ ] Processor shall process only on documented instructions
- [ ] Confidentiality obligations on authorized persons
- [ ] Appropriate technical and organizational measures
- [ ] Sub-processor engagement conditions
- [ ] Assistance with data subject rights
- [ ] Deletion or return of data after services end
- [ ] Information necessary to demonstrate compliance
- [ ] Audit and inspection rights

#### DORA (Art. 28-30) ICT Third-Party Provisions

- [ ] Clear service descriptions and performance targets
- [ ] Exit strategy and transition provisions
- [ ] Data location and processing restrictions
- [ ] Security incident notification requirements
- [ ] Business continuity arrangements
- [ ] Audit and access rights for competent authorities

#### HIPAA BAA Requirements

- [ ] Permitted uses and disclosures of PHI
- [ ] Safeguards to prevent unauthorized use/disclosure
- [ ] Breach notification obligations
- [ ] Return or destruction of PHI on termination
- [ ] Access to books and records by HHS
- [ ] Subcontractor flow-down requirements

### Step 4: Risk Scoring

```
Score each domain 0-100:
- 90-100: Comprehensive coverage, strong protections
- 70-89:  Adequate coverage, minor gaps
- 50-69:  Partial coverage, material gaps exist
- 30-49:  Weak coverage, significant risk
- 0-29:   Missing or critically deficient

Overall Contract Risk = weighted average across domains
Weight: Security (20%), Breach (15%), Transfers (15%), Sub-processing (10%),
        Liability (10%), Audit (10%), Rights (10%), Retention (5%), Termination (5%)
```

### Step 5: Output Format

```markdown
## Contract Analysis Report

### Document: [Contract Name]

### Parties: [Controller] ↔ [Processor]

### Date Analyzed: [Date]

### Overall Risk Score: [X/100] — [Low/Medium/High/Critical]

### Clause Summary

| Domain            | Score | Status   | Key Finding                          |
| ----------------- | ----- | -------- | ------------------------------------ |
| Data Processing   | 85    | Adequate | Purpose clearly defined              |
| Security Measures | 45    | Weak     | No encryption requirements specified |
| ...               | ...   | ...      | ...                                  |

### Critical Gaps

1. **[Gap Title]** — [Framework Reference] — [Remediation]

### Recommended Amendments

1. Add clause: [specific language suggestion]

### Framework Compliance

- GDPR Art. 28: [X/12] required terms present
- DORA Art. 28-30: [X/6] provisions present
- HIPAA BAA: [X/6] requirements present
```

## AI Prompt Template

When calling OpenAI/Anthropic for contract analysis, use this system prompt:

```
You are a legal compliance analyst specializing in data protection and privacy law.
Analyze the provided contract/DPA against {framework} requirements.

For each clause found:
1. Quote the relevant text
2. Map it to the specific regulatory requirement it satisfies
3. Rate its adequacy (strong/adequate/weak/missing)
4. Flag any ambiguous or problematic language

Be precise about what is missing vs. what is present but weak.
Do not invent clauses that aren't in the document.
```

## Integration Points

- **Vendor Management**: Auto-populate vendor risk scores from contract analysis
- **DPA Registry**: Extract and store DPA metadata (parties, scope, safeguards)
- **Audit Evidence**: Contract analysis reports serve as evidence for control assessments
- **Compliance Calendar**: Extract deadline obligations (notification periods, review dates)

## Halogate-Specific Notes

- AI integrations: Use OpenAI (`javascript_openai_ai_integrations`) or Anthropic (`javascript_anthropic_ai_integrations`) — both are installed
- Store analysis results in the existing audit evidence storage
- Link findings to the org's active compliance frameworks
- All analysis scoped to `orgProfileId` per security model
