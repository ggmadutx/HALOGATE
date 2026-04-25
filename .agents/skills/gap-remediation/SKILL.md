---
name: gap-remediation
description: AI-generated step-by-step remediation plans for compliance gaps with effort estimates, resource requirements, and implementation guidance. Use when the user asks to fix a compliance gap, create a remediation plan, prioritize gaps, estimate remediation effort, or build gap remediation features. Also use when extending Halogate's gap analysis or certification readiness workflows.
---

# Gap Remediation Skill

## Purpose

Take existing compliance gaps from gap analysis results and generate detailed, actionable remediation plans with step-by-step implementation guidance, effort estimates, resource requirements, and priority ordering specific to the organization's tech stack and operational context.

## When to Use

- User has gap analysis results and needs remediation plans
- Building or extending gap remediation workflows
- Prioritizing gaps by risk and effort
- Generating implementation guidance for control implementation
- Creating remediation project plans for certification readiness

## Remediation Pipeline

### Step 1: Gap Intake

Pull from Halogate's existing gap analysis data:

```
For each gap:
- Gap ID and title
- Framework and control reference
- Current maturity level (0-5)
- Target maturity level
- Risk rating (Critical/High/Medium/Low)
- Affected business processes
- Current implementation status
- Related controls already implemented
- Organization's tech stack and infrastructure
```

### Step 2: Priority Scoring

```
Priority Score = (Risk Impact × 0.35) + (Regulatory Urgency × 0.25) +
                 (Audit Deadline Proximity × 0.20) + (Quick Win Factor × 0.20)

Risk Impact (0-100):
- What is the exposure if this gap is exploited?
- Does it affect multiple frameworks?
- Is there enforcement precedent?

Regulatory Urgency (0-100):
- Is there a compliance deadline?
- Has the regulator signaled enforcement focus?
- Are peers being penalized for this gap?

Audit Deadline Proximity (0-100):
- How close is the next certification audit?
- Is this a Stage 1 or Stage 2 finding?
- Is it a major or minor nonconformity?

Quick Win Factor (0-100):
- How easy is this to remediate?
- Can existing tools/processes be leveraged?
- Does fixing this close multiple gaps?
```

### Step 3: Remediation Plan Generation

AI System Prompt:

```
You are a compliance implementation specialist. Generate a detailed remediation
plan for the following compliance gap.

Organization context:
- Industry: {industry}
- Size: {org_size}
- Tech stack: {tech_stack}
- Existing controls: {related_controls}
- Available resources: {team_size_and_skills}

Gap details:
- Framework: {framework}
- Control: {control_id} — {control_title}
- Requirement: {control_description}
- Current state: {current_implementation}
- Target state: {target_maturity}
- Risk: {risk_rating}

Generate a remediation plan with:

1. OBJECTIVE: What "done" looks like (specific, measurable)
2. PREREQUISITES: What must be in place before starting
3. IMPLEMENTATION STEPS: Numbered, detailed steps with:
   - Action description
   - Responsible role (CISO, DPO, IT Admin, Developer, etc.)
   - Estimated effort (hours/days)
   - Deliverable produced
4. EVIDENCE TO COLLECT: What to capture as proof of implementation
5. VALIDATION CRITERIA: How to verify the control is working
6. ONGOING MAINTENANCE: What's needed to sustain the control
7. DEPENDENCIES: Other controls or systems this relies on
8. RISKS: What could go wrong during implementation

Rules:
- Be specific to the organization's tech stack and size
- Provide command-line examples, configuration snippets where applicable
- Reference specific tools/products where appropriate
- Include estimated total effort and timeline
- Do NOT suggest aspirational enterprise solutions for small teams
- Scale recommendations to the organization's resources
```

### Step 4: Effort Estimation Framework

| Complexity    | Effort Range | Examples                                                                |
| ------------- | ------------ | ----------------------------------------------------------------------- |
| **Quick Win** | 1-4 hours    | Enable MFA, update a policy document, configure a setting               |
| **Simple**    | 1-3 days     | Write a new policy, implement a logging rule, add access review process |
| **Moderate**  | 1-2 weeks    | Deploy a new tool, implement encryption, build a workflow               |
| **Complex**   | 2-6 weeks    | Architecture change, new system integration, process redesign           |
| **Major**     | 1-3 months   | Platform migration, comprehensive program build-out, org restructure    |

### Step 5: Output Format

```markdown
## Remediation Plan

### Gap: [Control ID] — [Control Title]

### Framework: [Framework Name]

### Priority: [P1/P2/P3/P4] — Score: [X/100]

### Risk: [Critical/High/Medium/Low]

### Estimated Effort: [X days] | Complexity: [Quick Win/Simple/Moderate/Complex/Major]

### Target Completion: [Date]

### Objective

[Specific, measurable description of what "remediated" looks like]

### Prerequisites

- [ ] [Prerequisite 1]
- [ ] [Prerequisite 2]

### Implementation Steps

#### Phase 1: [Phase Name] (Days 1-X)

| Step | Action   | Role   | Effort  | Deliverable |
| ---- | -------- | ------ | ------- | ----------- |
| 1.1  | [Action] | [Role] | [Hours] | [Output]    |
| 1.2  | [Action] | [Role] | [Hours] | [Output]    |

#### Phase 2: [Phase Name] (Days X-Y)

| Step | Action   | Role   | Effort  | Deliverable |
| ---- | -------- | ------ | ------- | ----------- |
| 2.1  | [Action] | [Role] | [Hours] | [Output]    |

### Evidence Requirements

| Evidence Type | Description       | Control Reference |
| ------------- | ----------------- | ----------------- |
| [Type]        | [What to capture] | [Control ID]      |

### Validation Criteria

- [ ] [Testable criterion 1]
- [ ] [Testable criterion 2]

### Ongoing Maintenance

| Activity   | Frequency                  | Responsible |
| ---------- | -------------------------- | ----------- |
| [Activity] | [Monthly/Quarterly/Annual] | [Role]      |

### Dependencies

- [Control/System] — [Why it's needed]

### Implementation Risks

| Risk   | Likelihood | Mitigation |
| ------ | ---------- | ---------- |
| [Risk] | [H/M/L]    | [Action]   |
```

### Batch Remediation Plan (Multiple Gaps)

```markdown
## Remediation Roadmap

### Summary

- Total gaps: [N]
- Critical: [N] | High: [N] | Medium: [N] | Low: [N]
- Estimated total effort: [X person-days]
- Recommended timeline: [X weeks/months]

### Priority Order

| #   | Gap ID | Control | Framework | Risk     | Effort | Dependencies |
| --- | ------ | ------- | --------- | -------- | ------ | ------------ |
| 1   | [ID]   | [Title] | [FW]      | Critical | 2 days | None         |
| 2   | [ID]   | [Title] | [FW]      | High     | 1 week | Gap #1       |

### Remediation Waves

#### Wave 1: Quick Wins (Week 1-2)

[Gaps that can be closed fast with minimal resources]

#### Wave 2: Foundation (Week 3-6)

[Core controls that enable other remediations]

#### Wave 3: Build-Out (Week 7-12)

[Complex controls requiring more effort]

#### Wave 4: Optimization (Week 13+)

[Maturity improvements and fine-tuning]

### Resource Requirements

| Role   | Wave 1 | Wave 2 | Wave 3 | Wave 4 |
| ------ | ------ | ------ | ------ | ------ |
| [Role] | [Days] | [Days] | [Days] | [Days] |
```

## Integration Points

- **Gap Analysis**: Pull gaps directly from maturity assessments and certification readiness
- **Compliance Calendar**: Auto-create tasks with deadlines from remediation plans
- **Control Library**: Link remediation steps to control implementation status
- **Evidence Library**: Pre-define evidence requirements for each gap
- **Audit Findings**: Convert audit findings into remediation plans
- **Executive Dashboard**: Track remediation progress by wave/priority
- **Resource Planning**: Aggregate effort estimates for capacity planning

## Halogate-Specific Notes

- AI integrations: OpenAI or Anthropic (both installed)
- Pull gap data from `complianceStorage` (maturity assessments, certification gaps)
- Pull audit findings from `auditStorage`
- Scoped to `orgProfileId` per security model
- Store remediation plans as actionable items linked to gap records
- Remediation progress feeds back into compliance scoring
- Cross-framework gaps should be consolidated (one remediation closes multiple gaps)
