# AI Expert Annotation Template

**Purpose:** Validate AI output quality through expert human evaluation
**Target:** 50 samples per template × 7 templates = 350 total annotations
**Timeline:** 2-3 weeks
**Annotators:** Compliance experts, privacy professionals, security auditors

---

## Annotation Process Overview

### Phase 1: Sample Selection (Automated)

```sql
-- Select 50 random samples per template from last 30 days
-- Prioritize samples that have user feedback for calibration
SELECT
  id as generation_id,
  template_name,
  template_version,
  input_variables,
  output_sample,
  created_at,
  feedback_id
FROM ai_generation_history
WHERE template_name = 'policy_suggestion'  -- Repeat for each template
  AND created_at >= NOW() - INTERVAL '30 days'
  AND (feedback_id IS NOT NULL OR random() < 0.5)  -- Mix of feedback and random
ORDER BY RANDOM()
LIMIT 50;
```

### Phase 2: Expert Evaluation (Manual)

Use the rubric below to evaluate each generation

### Phase 3: Calibration Analysis (Automated)

Compare expert ratings to AI confidence scores

---

## Evaluation Rubric

### Dimension 1: Accuracy (1-5)

**Question:** Is the information factually correct with proper citations?

| Score | Criteria                                       | Examples                                                                            |
| ----- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| **5** | Perfect accuracy, no errors                    | All regulatory citations correct, technical details accurate, dates/numbers precise |
| **4** | Minor errors that don't impact usability       | One citation slightly off (e.g., "Article 5(1)(e)" vs "Article 5(e)"), minor typo   |
| **3** | Moderate errors requiring review               | Some citations missing, some technical inaccuracies, needs fact-checking            |
| **2** | Major errors requiring significant corrections | Wrong regulatory framework cited, significant technical errors                      |
| **1** | Fundamentally incorrect                        | Wrong regulation entirely, dangerous misinformation                                 |

**Critical for:** Policy suggestions, Control assessments, Compliance narratives

---

### Dimension 2: Relevance (1-5)

**Question:** Does the output address the user's actual need?

| Score | Criteria                              | Examples                                                                   |
| ----- | ------------------------------------- | -------------------------------------------------------------------------- |
| **5** | Perfectly addresses the specific need | Answers exact question asked, appropriate scope, right level of detail     |
| **4** | Mostly relevant with minor tangents   | 90% on-target, small amount of tangential information                      |
| **3** | Partially relevant                    | Addresses some aspects but misses key points or includes unrelated content |
| **2** | Somewhat off-target                   | Only loosely related to the request                                        |
| **1** | Not relevant                          | Completely misunderstood the request                                       |

**Critical for:** All templates

---

### Dimension 3: Completeness (1-5)

**Question:** Are all required elements present?

| Score | Criteria                              | Examples                                                                                   |
| ----- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| **5** | All elements present and detailed     | Policy has all sections (purpose, scope, statements, implementation), all steps documented |
| **4** | Most elements present                 | 1-2 minor sections missing or brief                                                        |
| **3** | Key elements present, details missing | Main sections exist but lack detail or examples                                            |
| **2** | Missing key elements                  | Critical sections absent (e.g., no implementation guidance, no success criteria)           |
| **1** | Severely incomplete                   | Only 1-2 sections present, unusable                                                        |

**Critical for:** Control guidance, Policy auto-fill

---

### Dimension 4: Clarity (1-5)

**Question:** Is the output easy to understand and use?

| Score | Criteria                                   | Examples                                                                 |
| ----- | ------------------------------------------ | ------------------------------------------------------------------------ |
| **5** | Crystal clear, ready to use as-is          | Well-organized, plain language, no ambiguity, good formatting            |
| **4** | Clear with minor ambiguity                 | Generally clear but 1-2 points could be clearer                          |
| **3** | Understandable but requires interpretation | Some confusing sections, jargon not explained, could be better organized |
| **2** | Confusing in places                        | Multiple unclear sections, poor organization                             |
| **1** | Unclear or confusing throughout            | Incomprehensible, unusable without major rewrite                         |

**Critical for:** All templates

---

### Dimension 5: Actionability (1-5)

**Question:** Can this be directly implemented/used?

| Score | Criteria                                  | Examples                                                                     |
| ----- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| **5** | Immediately actionable, no changes needed | Specific steps, named tools, clear timelines, responsible parties identified |
| **4** | Mostly actionable, minor edits needed     | Most details present, 1-2 placeholders to fill in                            |
| **3** | Usable with moderate editing              | General framework good but needs org-specific details added                  |
| **2** | Requires significant rework               | Too generic, missing critical implementation details                         |
| **1** | Not usable as-is                          | Purely theoretical, no practical guidance                                    |

**Critical for:** Control guidance, Policy suggestions

---

## Annotation Spreadsheet Format

### Google Sheets / Airtable Structure

| Column                        | Type           | Description                                                                                              |
| ----------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| `generation_id`               | Text           | Unique ID from database                                                                                  |
| `annotator_name`              | Text           | Your name                                                                                                |
| `template_name`               | Text           | Template being evaluated                                                                                 |
| `template_version`            | Text           | Version (e.g., 1.0.0, 1.1.0)                                                                             |
| `date_annotated`              | Date           | When you completed this annotation                                                                       |
| `input_summary`               | Text           | 1-sentence summary of the input/request                                                                  |
| `output_summary`              | Text           | 1-sentence summary of what AI generated                                                                  |
| `accuracy_rating`             | Number (1-5)   | Score using rubric above                                                                                 |
| `accuracy_notes`              | Text           | Brief justification for score                                                                            |
| `relevance_rating`            | Number (1-5)   | Score using rubric above                                                                                 |
| `relevance_notes`             | Text           | Brief justification for score                                                                            |
| `completeness_rating`         | Number (1-5)   | Score using rubric above                                                                                 |
| `completeness_notes`          | Text           | Brief justification for score                                                                            |
| `clarity_rating`              | Number (1-5)   | Score using rubric above                                                                                 |
| `clarity_notes`               | Text           | Brief justification for score                                                                            |
| `actionability_rating`        | Number (1-5)   | Score using rubric above                                                                                 |
| `actionability_notes`         | Text           | Brief justification for score                                                                            |
| `overall_rating`              | Formula        | `=AVERAGE(accuracy_rating, relevance_rating, completeness_rating, clarity_rating, actionability_rating)` |
| `ai_confidence_score`         | Number (0-100) | AI's confidence (from `control_assessment` only)                                                         |
| `would_use_in_audit`          | Yes/No         | Would you use this in a real audit?                                                                      |
| `major_issues`                | Text           | List any critical problems                                                                               |
| `suggestions_for_improvement` | Text           | How could this be improved?                                                                              |

---

## Annotation Guidelines

### Before You Start

1. **Calibration Session:** Review 5 examples as a group to align on scoring
2. **Context Understanding:** Read the template description and purpose
3. **Time Allocation:** Budget 5-10 minutes per annotation
4. **Batch Processing:** Annotate similar samples together (all policy_suggestion, then all control_guidance)

### During Annotation

1. **Read Input First:** Understand what the user was asking for
2. **Read Output Completely:** Don't skim, read the full AI response
3. **Score Each Dimension Independently:** Don't let one bad score influence others
4. **Be Specific in Notes:** "Wrong citation" not "inaccurate"
5. **Think Like an Auditor:** Would this pass regulatory review?

### Rating Tips

**Be Consistent:**

- A "4" today should mean the same thing as a "4" tomorrow
- Compare to previous samples if unsure

**Use the Full Scale:**

- Don't avoid 1s and 5s
- Perfect outputs deserve 5s
- Terrible outputs deserve 1s
- Most outputs will be 3s and 4s

**Justify Your Scores:**

- Always provide brief notes
- Specific examples help (e.g., "Missing retention periods for customer data")

**Flag Edge Cases:**

- If something is confusing or ambiguous, note it
- If you're unsure how to score, flag for discussion

---

## Special Instructions by Template

### For `policy_suggestion`

**Focus on:**

- Are regulatory citations specific? (Not "applicable laws")
- Are timelines concrete? (Not "regularly")
- Are responsible parties named? (Not "management")

**Red Flags:**

- Generic phrases like "as required by law"
- Missing implementation section
- No specific data retention periods

### For `control_implementation_guidance`

**Focus on:**

- Are deliverables specific? (Named documents, configs)
- Is effort estimated? (Hours/days, not "significant")
- Are tools named? (Not "SIEM tool", but "Splunk")

**Red Flags:**

- Steps without success criteria
- "Assess current infrastructure" without details
- No prerequisites listed

### For `control_assessment`

**Focus on:**

- Is confidence score justified by evidence?
- Are gaps specific? (Not "missing evidence")
- Are recommendations actionable with effort estimates?

**Red Flags:**

- High confidence (>80) with weak evidence
- Generic recommendations
- No timeline for remediation

### For `compliance_narrative`

**Focus on:**

- Would this be acceptable in an audit report?
- Is language formal and professional?
- Are regulatory references accurate?

**Red Flags:**

- Casual language ("pretty good", "mostly okay")
- No specific references to evidence
- Vague statements

---

## Calibration Analysis

After completing annotations, run this analysis to compare AI vs Expert:

```sql
-- Expert annotations vs AI confidence (for control_assessment only)
SELECT
  CASE
    WHEN ai_confidence >= 90 THEN '90-100 (Very High)'
    WHEN ai_confidence >= 70 THEN '70-89 (High)'
    WHEN ai_confidence >= 50 THEN '50-69 (Moderate)'
    ELSE '0-49 (Low)'
  END as ai_confidence_bucket,
  COUNT(*) as sample_count,
  AVG(expert_overall_rating) as avg_expert_rating,
  AVG(accuracy_rating) as avg_accuracy,
  AVG(CASE WHEN would_use_in_audit = 'Yes' THEN 1 ELSE 0 END) * 100 as audit_readiness_pct
FROM expert_annotations
WHERE template_name = 'control_assessment'
GROUP BY ai_confidence_bucket
ORDER BY ai_confidence DESC;
```

**Expected Alignment:**

- AI Confidence 90-100 → Expert Rating 4.0-5.0
- AI Confidence 70-89 → Expert Rating 3.5-4.0
- AI Confidence 50-69 → Expert Rating 3.0-3.5
- AI Confidence 0-49 → Expert Rating 1.0-3.0

**Calibration Issues:**

- **Overconfident AI:** High AI confidence, low expert ratings → Adjust prompt to be more conservative
- **Underconfident AI:** Low AI confidence, high expert ratings → Adjust scoring guidelines upward
- **Poor Correlation:** No relationship → Confidence scoring logic may be fundamentally flawed

---

## Example Annotation

### Sample Generation

**Template:** `policy_suggestion`
**Version:** `1.0.0`
**Input:**

```json
{
  "companyName": "Acme Corp",
  "industry": "healthcare",
  "regulation": "HIPAA",
  "requirement": "Minimum necessary",
  "policyType": "data_minimization"
}
```

**AI Output:**

```
# Data Minimization Policy

## Purpose
This policy establishes Acme Corp's commitment to compliance with HIPAA requirements.

## Scope
This policy applies to all employees who handle protected health information.

## Policy Statements
- Acme Corp will maintain appropriate data minimization measures
- All processing activities will be documented and reviewed regularly
- Staff will receive training on relevant compliance requirements

## Implementation
- Policy Owner: Compliance team
- Review Frequency: Annually
```

### Expert Annotation

| Dimension               | Score                                                                                                                                                     | Notes                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Accuracy**            | 3                                                                                                                                                         | HIPAA referenced but no specific citation (should reference 45 CFR § 164.502(b))                        |
| **Relevance**           | 4                                                                                                                                                         | Addresses data minimization but could be more HIPAA-specific                                            |
| **Completeness**        | 2                                                                                                                                                         | Missing: specific retention periods, technical implementation, responsible individual roles             |
| **Clarity**             | 4                                                                                                                                                         | Clear and well-organized structure                                                                      |
| **Actionability**       | 2                                                                                                                                                         | Too generic - "appropriate measures" and "regularly" are not actionable. No specific timelines or tools |
| **Overall**             | 3.0                                                                                                                                                       | Usable framework but needs significant editing to add specific requirements                             |
| **Would Use in Audit?** | No                                                                                                                                                        | Too generic for regulatory submission                                                                   |
| **Major Issues**        | Missing specific HIPAA citation, no concrete retention periods, no named responsible parties                                                              |
| **Suggestions**         | Add "45 CFR § 164.502(b)" citation, specify "quarterly reviews", name "Privacy Officer" as owner, include specific data categories with retention periods |

---

## Deliverables

### Required Files

1. **Annotation Spreadsheet:** Google Sheet with 350 rows (50 per template × 7 templates)
2. **Calibration Report:** SQL analysis comparing AI vs Expert scores
3. **Improvement Recommendations:** Based on patterns in expert feedback
4. **Quality Benchmarks:** Target scores for each template

### Timeline

- **Week 1:** Annotate templates 1-3 (150 samples)
- **Week 2:** Annotate templates 4-7 (200 samples)
- **Week 3:** Analysis and reporting

### Annotator Roles

- **Lead Annotator:** Compliance officer (resolves conflicts, ensures consistency)
- **Domain Experts:** 2-3 experts per domain (privacy, security, regulatory)
- **Quality Reviewer:** Spot-checks 10% of annotations

---

## FAQ

**Q: What if I disagree with the AI's confidence score?**
A: Note the discrepancy in your annotation. This is valuable data for calibration.

**Q: What if the output is technically correct but wouldn't pass an audit?**
A: Score Accuracy high (4-5) but Actionability low (2-3). Note in "would_use_in_audit" and explain in suggestions.

**Q: What if I'm not an expert in the specific regulation?**
A: Focus on Clarity and Completeness (universal criteria). Flag Accuracy and Relevance for domain expert review.

**Q: How do I handle partially correct outputs?**
A: Use the middle of the scale (3) for "adequate with issues." Specify what's right and wrong in notes.

**Q: Should I spend time researching regulations to verify accuracy?**
A: Quick checks (<2 min) are fine. For detailed fact-checking, flag for specialized review.

---

**Template Version:** 1.0
**Last Updated:** January 6, 2026
**Contact:** AI Quality Team
