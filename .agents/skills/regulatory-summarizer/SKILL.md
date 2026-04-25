---
name: regulatory-summarizer
description: AI-powered summarization of new regulations, enforcement actions, and regulatory updates into actionable compliance briefs. Use when the user asks to summarize a regulation, explain a new law, analyze enforcement actions, understand regulatory changes, or build regulatory intelligence features. Also use when extending Halogate's Regulatory Intelligence feed.
---

# Regulatory Summarizer Skill

## Purpose

When new regulations, amendments, enforcement actions, or guidance documents enter the regulatory intelligence feed, AI produces actionable summaries: what changed, who it affects, what controls need updating, deadline urgency, and recommended actions.

## When to Use

- New regulatory item appears in the intelligence feed
- User asks to summarize or explain a regulation
- Building or extending regulatory intelligence features
- Analyzing enforcement actions for compliance implications
- Producing regulatory change impact assessments

## Summarization Pipeline

### Step 1: Document Classification

Classify incoming regulatory content:

| Type                   | Urgency     | Action Required                                    |
| ---------------------- | ----------- | -------------------------------------------------- |
| **New Legislation**    | High        | Full impact assessment, control mapping review     |
| **Amendment**          | Medium-High | Delta analysis, affected controls update           |
| **Guidance/Opinion**   | Medium      | Interpretation update, practice alignment check    |
| **Enforcement Action** | Medium      | Lessons learned, gap check against penalty trigger |
| **Consultation/Draft** | Low         | Awareness, optional comment submission             |
| **Court Decision**     | Medium-High | Precedent analysis, practice adjustment            |
| **Standard Update**    | Medium      | Gap analysis against new requirements              |

### Step 2: AI Summarization

System prompt:

```
You are a regulatory intelligence analyst specializing in data protection,
financial regulation, and blockchain compliance.

Summarize the following regulatory document for a compliance team:

Document: {document_text}
Source: {source_authority}
Date Published: {date}
Document Type: {classification}

Produce a structured brief with:

1. HEADLINE (1 sentence, max 15 words): What changed or happened
2. SUMMARY (3-5 sentences): Key provisions, scope, and requirements
3. WHO IS AFFECTED: Which types of organizations, by jurisdiction
4. WHAT CHANGED: Specific new obligations, modified requirements, or removed provisions
5. KEY DEADLINES: Effective dates, transition periods, compliance deadlines
6. IMPACT ON FRAMEWORKS: Which compliance frameworks are affected (GDPR, MiCA, DORA,
   ISO 27001, HIPAA, NIS2, PCI DSS, etc.) and which specific controls
7. RECOMMENDED ACTIONS: Concrete steps the compliance team should take
8. RISK IF IGNORED: Penalties, enforcement exposure, operational risk
9. HALOGATE CONTROLS AFFECTED: Map to specific Halogate control IDs if applicable

Rules:
- Use plain language, avoid unnecessary legal jargon
- Be specific about deadlines (exact dates, not "soon")
- Distinguish between mandatory requirements and recommendations
- Flag any ambiguity in the regulation that may need legal interpretation
- Do NOT editorialize or add opinions — stick to factual analysis
```

### Step 3: Impact Scoring

```
Impact Score (0-100):
- Scope breadth (how many orgs affected): 0-25 points
- Requirement severity (penalties, obligations): 0-25 points
- Timeline urgency (how soon action needed): 0-25 points
- Control coverage (how many existing controls affected): 0-25 points

Urgency Classification:
- URGENT (75-100): Immediate action required, short deadline
- IMPORTANT (50-74): Action needed within 30 days
- MONITOR (25-49): Track, assess within 90 days
- INFORMATIONAL (0-24): Awareness only, no immediate action
```

### Step 4: Framework Cross-Reference

Map each regulatory change to affected frameworks and controls:

```
Regulatory Change → Affected Framework(s) → Specific Control(s) → Gap Status

Example:
EU AI Act Art. 6 update →
  ├── ISO 27001 A.5.1 (Policy updates needed)
  ├── GDPR Art. 22 (Automated decision-making alignment)
  ├── DORA Art. 6 (ICT risk management update)
  └── EU AI Act (direct applicability)
```

### Step 5: Output Format

```markdown
## Regulatory Intelligence Brief

### 📋 [Headline]

**Source**: [Authority Name]  
**Published**: [Date]  
**Type**: [Legislation/Amendment/Guidance/Enforcement/etc.]  
**Impact Score**: [X/100] — [URGENT/IMPORTANT/MONITOR/INFORMATIONAL]

### Summary

[3-5 sentence summary]

### Who Is Affected

- **Directly**: [Organization types, jurisdictions]
- **Indirectly**: [Related organizations, supply chain]
- **Your Organization**: [Applicable / Not Applicable / Partially Applicable]

### What Changed

| Previous   | New Requirement | Effective Date |
| ---------- | --------------- | -------------- |
| [Old rule] | [New rule]      | [Date]         |

### Key Deadlines

| Deadline              | Date   | Action Required   |
| --------------------- | ------ | ----------------- |
| [Compliance deadline] | [Date] | [Specific action] |

### Affected Controls

| Framework   | Control ID | Control Title | Action Needed       |
| ----------- | ---------- | ------------- | ------------------- |
| [Framework] | [ID]       | [Title]       | [Update/Review/New] |

### Recommended Actions

1. **Immediate**: [Action within 7 days]
2. **Short-term**: [Action within 30 days]
3. **Ongoing**: [Monitoring/review actions]

### Risk If Ignored

- **Regulatory**: [Fines, enforcement action]
- **Operational**: [Business impact]
- **Reputational**: [Public/market impact]
```

### Enforcement Action Summary Format

```markdown
## Enforcement Action Brief

### Authority: [DPA/Regulator Name]

### Against: [Entity Name]

### Fine: [Amount]

### Date: [Decision Date]

### Violation Summary

[What they did wrong]

### Lessons for Your Organization

| Their Failure | Your Current Status   | Gap?     |
| ------------- | --------------------- | -------- |
| [Failure]     | [Your implementation] | [Yes/No] |

### Controls to Verify

1. [Control ID] — [Verify this specific aspect]
```

## Integration Points

- **Regulatory Intelligence Feed**: Auto-summarize new items from RSS/API sources
- **Compliance Calendar**: Auto-create tasks for new deadlines
- **Control Library**: Flag controls needing review based on regulatory changes
- **Risk Register**: Update risk assessments based on enforcement trends
- **Executive Dashboard**: Surface urgent regulatory changes
- **Email Alerts**: Send URGENT briefs to compliance officers via `compliance@halogate.io`

## Halogate-Specific Notes

- AI integrations: OpenAI or Anthropic (both installed)
- RSS feed sources defined in `server/regulatoryIntelligence.ts`
- Circuit breaker pattern handles RSS source failures gracefully
- Seeded fallback data available when live sources are unavailable
- All summaries scoped to `orgProfileId` and stored for audit trail
- Source authorities include EDPB, ICO, FTC, SEC, ESMA, EBA, BaFin, CNIL, and 40+ others
