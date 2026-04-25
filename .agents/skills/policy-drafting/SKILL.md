---
name: policy-drafting
description: AI-assisted drafting of privacy policies, security policies, incident response plans, and compliance documents tailored to the organization's data inventory and framework selections. Use when the user asks to generate, draft, create, or write a policy, procedure, plan, or compliance document. Also use when building policy generation features in Halogate.
---

# Policy Drafting Skill

## Purpose

Generate tailored compliance documents — privacy policies, acceptable use policies, incident response plans, DORA ICT risk policies, data retention schedules — based on the organization's actual data inventory, framework selections, and operational context. Not generic templates; customized drafts.

## When to Use

- User asks to draft/generate a policy or compliance document
- Building or extending the document generation pipeline
- Creating framework-specific policy templates
- Generating procedures that reference actual org data (inventory, controls, frameworks)

## Supported Document Types

### Privacy & Data Protection

| Document                  | Frameworks                      | Key Inputs Needed                                                                        |
| ------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- |
| Privacy Policy (external) | GDPR Art. 13-14, CCPA §1798.100 | Data inventory, processing purposes, legal bases, retention periods, transfer mechanisms |
| Internal Privacy Policy   | GDPR Art. 24, ISO 27701         | Employee data categories, internal processing rules, roles/responsibilities              |
| Cookie Policy             | ePrivacy, GDPR                  | Cookie inventory, categories, consent mechanisms                                         |
| Data Retention Schedule   | GDPR Art. 5(1)(e), sector laws  | Data categories, legal retention requirements, business justification                    |
| DPIA Template             | GDPR Art. 35                    | Processing description, necessity assessment, risk mitigation                            |
| Data Breach Response Plan | GDPR Art. 33-34, DORA Art. 17   | Incident classification, notification workflows, authority contacts                      |

### Security & Operational Resilience

| Document                    | Frameworks                 | Key Inputs Needed                                                   |
| --------------------------- | -------------------------- | ------------------------------------------------------------------- |
| Information Security Policy | ISO 27001 A.5.1, NIST CSF  | Scope, risk appetite, control objectives                            |
| Acceptable Use Policy       | ISO 27001 A.5.10           | Asset types, permitted uses, sanctions                              |
| ICT Risk Management Policy  | DORA Art. 6                | ICT risk appetite, asset inventory, threat landscape                |
| Business Continuity Plan    | DORA Art. 11, ISO 22301    | Critical functions, RTO/RPO, recovery procedures                    |
| Incident Response Plan      | NIST CSF RS, DORA Art. 17  | Classification criteria, escalation matrix, communication plan      |
| Third-Party Risk Policy     | DORA Art. 28, GDPR Art. 28 | Vendor categories, due diligence requirements, oversight procedures |
| Access Control Policy       | ISO 27001 A.5.15-18, HIPAA | Access principles, authentication requirements, review cycles       |

### Blockchain/Web3 Specific

| Document                    | Frameworks        | Key Inputs Needed                                                       |
| --------------------------- | ----------------- | ----------------------------------------------------------------------- |
| Token Classification Memo   | SEC, MiCA         | Token characteristics, utility analysis, Howey Test results             |
| AML/KYC Policy              | Travel Rule, FATF | Transaction thresholds, verification requirements, screening procedures |
| Smart Contract Audit Policy | Internal          | Audit frequency, scope, remediation SLAs                                |
| Wallet Security Policy      | Internal          | Custody model, key management, signing procedures                       |

## Drafting Pipeline

### Step 1: Gather Context

Pull from Halogate's existing data:

```
- Org profile (name, jurisdiction, industry, size)
- Active frameworks (GDPR, MiCA, DORA, ISO 27001, etc.)
- Data inventory (categories, volumes, sensitivity, legal bases)
- Vendor list (processors, sub-processors, transfer mechanisms)
- Control library (implemented controls, gaps)
- Risk register (identified risks, treatment plans)
```

### Step 2: Select Document Structure

Each document type has a required structure. Example for Privacy Policy:

```
1. Controller Identity & Contact Details
2. Data Protection Officer Contact
3. Categories of Personal Data Collected
4. Purposes and Legal Bases for Processing
5. Recipients and Categories of Recipients
6. International Transfers and Safeguards
7. Retention Periods
8. Data Subject Rights
9. Automated Decision-Making
10. Right to Lodge a Complaint
11. Policy Updates
```

### Step 3: AI Generation

System prompt pattern:

```
You are a compliance document specialist for {org_name}, a {industry} company
operating in {jurisdictions}.

Draft a {document_type} that:
1. References actual data categories: {data_categories}
2. Covers frameworks: {active_frameworks}
3. Uses formal but clear language appropriate for {audience}
4. Includes specific retention periods from: {retention_schedule}
5. References implemented controls: {control_references}
6. Complies with: {specific_articles}

Requirements:
- Use [PLACEHOLDER] for any information not provided
- Include section numbering for cross-referencing
- Add "Last Updated: {date}" header
- Include version control footer
- Do NOT include aspirational language — only describe what is actually implemented
```

### Step 4: Compliance Validation

After generation, validate against checklist:

- All required sections present per framework
- No conflicting statements
- Retention periods align with data inventory
- Legal bases match processing purposes
- Transfer mechanisms match vendor geography
- No placeholder text remaining (flag if found)

### Step 5: Output

Return as structured document with:

- Markdown format for in-app display
- Export-ready for PDF generation
- Version metadata (draft number, date, author: "AI-assisted")
- Compliance coverage score (% of framework requirements addressed)

## Quality Rules

- Never use filler language ("we take your privacy seriously")
- Every statement must be verifiable against org's actual implementation
- Flag any section where the org's data is insufficient to make a definitive statement
- Use conditional language ("where applicable") only when genuinely conditional
- Include framework article references inline (e.g., "pursuant to GDPR Art. 6(1)(f)")

## Integration Points

- **Data Inventory**: Pull actual data categories, legal bases, retention periods
- **Vendor Management**: Pull processor list, transfer mechanisms
- **Control Library**: Reference implemented controls by ID
- **Document Version Control**: Store drafts with version history
- **Compliance Calendar**: Set review dates based on policy review cycles
- **Audit Evidence**: Generated policies serve as evidence for framework controls

## Halogate-Specific Notes

- AI integrations: OpenAI or Anthropic (both installed)
- Store generated documents in document version control system
- All drafts scoped to `orgProfileId`
- Mark all AI-generated documents as "Draft — Requires Legal Review"
- Email addresses: Use `compliance@halogate.io` as DPO contact in templates
