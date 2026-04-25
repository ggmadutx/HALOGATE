---
name: evidence-review
description: AI-powered review of audit evidence against control requirements to score adequacy before human auditor review. Use when the user asks to review evidence, assess evidence quality, check if evidence satisfies a control, or build evidence validation features. Also use when extending Halogate's Evidence Automation or Evidence Library workflows.
---

# Evidence Review Skill

## Purpose

Review uploaded audit evidence (screenshots, configurations, policy documents, logs) against the specific control requirement it claims to satisfy. Score adequacy, flag weaknesses, and provide auditor-ready assessment before human review.

## When to Use

- User uploads evidence for a control and wants quality assessment
- Building or extending evidence validation automation
- Pre-screening evidence before audit submission
- Generating evidence gap reports

## Evidence Review Pipeline

### Step 1: Evidence Intake

Accept evidence in these formats:

- **Documents**: PDF, DOCX (extract text via `pdf` skill)
- **Screenshots**: PNG, JPG (describe via AI vision if available, or accept user description)
- **Configuration exports**: JSON, YAML, XML, TXT
- **Log extracts**: CSV, TXT, JSON
- **Spreadsheets**: CSV, XLSX (extract data)

### Step 2: Control Requirement Mapping

Each piece of evidence maps to one or more controls:

```
Evidence → Control ID → Control Requirement → Framework → Expected Evidence Type

Example:
Screenshot of MFA config → ISO27001-A5-17 → "Multi-factor authentication shall be
implemented for all privileged access" → ISO 27001 → Configuration screenshot showing
MFA enforcement policy
```

### Step 3: Adequacy Scoring

| Score  | Rating           | Criteria                                                                           |
| ------ | ---------------- | ---------------------------------------------------------------------------------- |
| 90-100 | **Strong**       | Directly demonstrates control implementation; dated; complete; shows current state |
| 70-89  | **Adequate**     | Demonstrates control but minor gaps (e.g., date unclear, partial scope)            |
| 50-69  | **Partial**      | Related to control but doesn't fully demonstrate implementation                    |
| 30-49  | **Weak**         | Tangentially related; significant gaps in demonstrating compliance                 |
| 0-29   | **Insufficient** | Does not demonstrate the control requirement; wrong evidence type                  |

### Step 4: AI Review Criteria

For each evidence submission, evaluate:

#### Relevance

- Does the evidence directly address the control requirement?
- Is it the right type of evidence for this control?
- Does it cover the full scope of the requirement?

#### Currency

- Is the evidence dated within the audit period?
- Does it reflect the current state of the control?
- For periodic controls: does it show consistent application over time?

#### Completeness

- Does it show the complete control implementation?
- Are all components of the requirement addressed?
- For policies: are all required sections present?

#### Authenticity

- Does the evidence appear unaltered?
- Is the source system identifiable?
- Are timestamps consistent?

#### Specificity

- Is the evidence specific to the organization being audited?
- Does it show the actual environment (not a demo/test)?
- Are organization identifiers visible?

### Step 5: Common Evidence Weaknesses

Flag these automatically:

| Weakness                          | Example                                    | Recommendation                              |
| --------------------------------- | ------------------------------------------ | ------------------------------------------- |
| **Undated**                       | Screenshot with no visible timestamp       | Re-capture with system clock visible        |
| **Partial scope**                 | MFA config showing 1 of 5 applications     | Include all in-scope applications           |
| **Policy without implementation** | Written policy but no proof of enforcement | Add configuration/log evidence              |
| **Expired**                       | Evidence from >12 months ago               | Provide current-period evidence             |
| **Redacted too heavily**          | Key details obscured                       | Redact only PII, keep control-relevant data |
| **Wrong environment**             | Test/staging environment shown             | Provide production evidence                 |
| **Missing approval**              | Policy document unsigned/undated           | Include approval record                     |
| **Generic/template**              | Unmodified vendor template                 | Show customized, implemented version        |

### Step 6: AI Review Prompt

```
You are an IT auditor reviewing evidence for compliance control assessment.

Control requirement: {control_title}
Control ID: {control_id}
Framework: {framework}
Control description: {control_description}
Expected evidence: {expected_evidence_type}

Evidence provided:
- Type: {evidence_type}
- Description: {evidence_description}
- Content: {evidence_content_or_text}

Evaluate this evidence against the control requirement:

1. RELEVANCE: Does this evidence directly demonstrate the control? (0-100)
2. CURRENCY: Is the evidence current and within audit period? (0-100)
3. COMPLETENESS: Does it cover the full scope of the requirement? (0-100)
4. AUTHENTICITY: Does the evidence appear genuine and unaltered? (0-100)
5. SPECIFICITY: Is it specific to this organization and environment? (0-100)

Overall adequacy score: weighted average (Relevance 30%, Completeness 25%,
Currency 20%, Authenticity 15%, Specificity 10%)

List specific weaknesses found.
Provide specific recommendations to strengthen this evidence.
State whether this evidence would likely pass or fail external audit scrutiny.
```

### Output Format

```markdown
## Evidence Review Report

### Evidence: [Evidence Title/Filename]

### Control: [Control ID] — [Control Title]

### Framework: [Framework Name]

### Overall Score: [X/100] — [Strong/Adequate/Partial/Weak/Insufficient]

### Audit Readiness: [Pass/Conditional Pass/Fail]

### Dimension Scores

| Dimension    | Score | Assessment                              |
| ------------ | ----- | --------------------------------------- |
| Relevance    | 85    | Directly addresses MFA requirement      |
| Currency     | 70    | Dated but 8 months old                  |
| Completeness | 60    | Shows 3 of 5 applications               |
| Authenticity | 90    | System-generated, timestamps consistent |
| Specificity  | 85    | Production environment confirmed        |

### Weaknesses Found

1. **Partial scope**: Only 3 of 5 in-scope applications shown
2. **Aging evidence**: Consider refreshing before audit

### Recommendations

1. Re-capture including all 5 applications
2. Include admin panel showing enforcement policy
3. Add complementary log showing MFA challenge events

### Auditor Notes

This evidence would likely receive a qualified finding due to incomplete
application coverage. Strengthening per recommendations would resolve.
```

## Integration Points

- **Evidence Library**: Auto-score evidence on upload
- **Evidence Automation**: Trigger review when evidence is attached to a control
- **Audit Findings**: Auto-generate findings when evidence scores below threshold
- **Certification Tracking**: Update readiness scores based on evidence adequacy
- **Competence Matrix**: Track evidence quality by contributor

## Halogate-Specific Notes

- AI integrations: OpenAI or Anthropic (both installed)
- Store review results in audit evidence storage via `auditStorage`
- Link to existing control IDs from the comprehensive controls library
- Scoped to `orgProfileId` per security model
- Review results are themselves audit evidence — immutable once finalized
- Threshold for auto-flagging: score < 50 triggers notification to audit lead
