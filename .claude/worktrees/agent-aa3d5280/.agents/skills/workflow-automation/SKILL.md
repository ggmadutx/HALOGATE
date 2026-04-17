# Workflow Automation Skill

## When to Use
Activate when the user asks to build, extend, or review automated workflows, scheduled tasks, event-driven actions, or multi-step compliance processes. Halogate's value proposition is automation-first compliance — every manual process should have an automation path.

## Project Context
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **Email**: AWS SES
- **AI**: OpenAI + Anthropic (via Replit integrations)
- **Existing automation**: `server/routes/automationRoutes.ts`, Automation Studio page
- **Scheduling**: Built-in interval-based scheduler with `setInterval` patterns

## Automation Categories

### 1. Scheduled Compliance Checks
Periodic tasks that run on a cadence to verify ongoing compliance.

```typescript
interface ScheduledTask {
  id: string;
  name: string;
  schedule: "hourly" | "daily" | "weekly" | "monthly" | "quarterly";
  handler: () => Promise<TaskResult>;
  enabled: boolean;
  lastRun: Date | null;
  nextRun: Date;
  onFailure: "retry" | "alert" | "escalate";
  retryCount: number;
  maxRetries: number;
}

// Examples:
// - Daily: Check for expiring certifications (30/60/90 day warnings)
// - Daily: Scan for overdue DSAR responses
// - Weekly: Validate control evidence is current
// - Monthly: Generate compliance score trend reports
// - Quarterly: Trigger control re-assessment reminders
```

### 2. Event-Driven Workflows
Actions triggered by system events or user actions.

```typescript
interface WorkflowTrigger {
  event: string;           // e.g., "breach.detected", "dsar.received", "control.failed"
  conditions?: Record<string, any>;  // Optional filtering
  actions: WorkflowAction[];
}

interface WorkflowAction {
  type: "email" | "task" | "status_change" | "escalation" | "ai_analysis" | "notification" | "webhook";
  config: Record<string, any>;
  delay?: number;          // Delay in minutes before executing
  condition?: string;      // Optional condition to check before executing
}
```

**Core Event Triggers:**
| Event | Trigger | Automated Actions |
|-------|---------|-------------------|
| `breach.detected` | New breach incident created | Notify DPO, start 72hr timer, create investigation task, notify affected parties template |
| `dsar.received` | New data subject request | Acknowledge receipt, assign handler, start 30-day timer, identify data sources |
| `control.failed` | Control assessment fails | Create remediation task, notify control owner, update compliance score, escalate if critical |
| `certificate.expiring` | Cert within 90/60/30 days of expiry | Email cert owner, create renewal task, escalate at 30 days |
| `vendor.risk_changed` | Vendor risk score changes | Re-assess vendor controls, notify relationship owner, update risk register |
| `policy.review_due` | Policy approaching review date | Notify policy owner, create review task, block if overdue |
| `audit.finding_created` | New audit finding | Assign to control owner, set remediation deadline, link to affected controls |
| `incident.severity_high` | High/critical incident | Page on-call, create war room, notify management, start incident timeline |
| `user.access_anomaly` | Unusual access pattern detected | Log alert, notify security team, optionally suspend access |
| `compliance.score_drop` | Score drops below threshold | Alert compliance officer, generate gap report, create remediation plan |

### 3. Multi-Step Workflow Engine

```typescript
interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  currentStep: number;
  status: "active" | "paused" | "completed" | "failed";
  context: Record<string, any>;  // Shared state between steps
}

interface WorkflowStep {
  id: string;
  name: string;
  type: "manual" | "automated" | "approval" | "conditional" | "parallel";
  handler?: string;                   // Function to execute for automated steps
  assignee?: string;                  // User/role for manual/approval steps
  timeout?: number;                   // Hours before escalation
  onTimeout: "escalate" | "skip" | "fail";
  nextStep: string | ConditionalNext;
}

interface ConditionalNext {
  conditions: { check: string; value: any; nextStep: string }[];
  default: string;
}
```

**Pre-Built Workflow Templates:**

#### Breach Response Workflow
```
1. [auto] Log incident details and start timer
2. [auto] Classify severity (AI-assisted)
3. [manual] DPO reviews and confirms breach
4. [conditional] If personal data affected → Step 5, else → Step 7
5. [auto] Generate notification templates (supervisory authority + individuals)
6. [approval] DPO approves notifications
7. [auto] Send notifications via AWS SES
8. [manual] Conduct root cause analysis
9. [auto] Generate breach report
10. [manual] Implement remediation measures
11. [auto] Update controls and close incident
```

#### DSAR Processing Workflow
```
1. [auto] Acknowledge receipt to data subject
2. [auto] Verify identity of requestor
3. [conditional] Verify identity → verified / not verified
4. [auto] Search all data sources for subject's data
5. [manual] Review and redact third-party data
6. [approval] Privacy officer approves response
7. [auto] Package data export (encrypted)
8. [auto] Send response to data subject
9. [auto] Log completion and close request
```

#### Vendor Onboarding Workflow
```
1. [manual] Submit vendor details
2. [auto] Run initial risk scoring
3. [auto] Send security questionnaire to vendor
4. [manual] Review questionnaire responses
5. [conditional] Risk level → high: enhanced due diligence / standard: proceed
6. [manual] Negotiate DPA terms
7. [auto] Generate DPA from template
8. [approval] Legal approves DPA
9. [auto] Activate vendor in system
10. [auto] Schedule periodic review
```

### 4. AI-Powered Automation

```typescript
// AI classification for incoming items
async function classifyWithAI(item: any, context: string): Promise<Classification> {
  // Use OpenAI/Anthropic to classify:
  // - Incident severity (low/medium/high/critical)
  // - DSAR type (access/deletion/portability/rectification/objection)
  // - Document category (policy/procedure/evidence/report)
  // - Risk level from vendor questionnaire responses
  // - Gap remediation priority
}

// AI-generated remediation suggestions
async function generateRemediation(gap: ComplianceGap): Promise<RemediationPlan> {
  // Given a compliance gap, generate:
  // - Specific steps to close the gap
  // - Estimated effort and timeline
  // - Required resources
  // - Evidence needed to verify closure
}

// AI policy drafting from framework requirements
async function draftPolicy(framework: string, control: string): Promise<PolicyDraft> {
  // Generate initial policy text based on:
  // - Framework requirements
  // - Organization context
  // - Industry best practices
  // - Existing related policies
}
```

## Automation Builder UI Pattern

### Visual Workflow Builder
```
Trigger → Condition → Action → Condition → Action → End

Components:
- TriggerCard: Event selector + configuration
- ConditionCard: If/else logic with field comparisons
- ActionCard: Email, task creation, status change, webhook, AI analysis
- DelayCard: Wait for duration or until condition
- ApprovalCard: Pause until human approves
- ParallelCard: Execute multiple paths simultaneously
```

### Automation Rules Engine
```typescript
interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: {
    event: string;
    conditions: RuleCondition[];
  };
  actions: RuleAction[];
  cooldown?: number;     // Minutes between re-triggers
  runCount: number;
  lastTriggered: Date | null;
}

interface RuleCondition {
  field: string;          // e.g., "severity", "framework", "score"
  operator: "eq" | "neq" | "gt" | "lt" | "gte" | "lte" | "contains" | "in";
  value: any;
}

interface RuleAction {
  type: string;
  params: Record<string, any>;
  order: number;
}
```

## Implementation Rules
1. Every automated action must be logged with: what happened, when, why (trigger), and result
2. All automations must have an enable/disable toggle — never force automation on users
3. Email automations must respect rate limits and include unsubscribe for non-critical
4. Escalation chains must have a terminal step (can't escalate infinitely)
5. Failed automations must retry with exponential backoff, then alert
6. Workflow state must be persisted in the database — survive server restarts
7. AI-powered classifications must show confidence score and allow human override
8. Parallel workflow steps must handle partial failures gracefully
9. All time-sensitive workflows must account for timezone and business hours
10. Audit trail for every automation execution — who triggered, what changed, when
