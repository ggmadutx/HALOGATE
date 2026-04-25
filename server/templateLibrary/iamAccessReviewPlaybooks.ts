/**
 * IAM Access Review Playbooks and Runbooks
 *
 * Production-ready operational documentation for executing and managing
 * user access review programs aligned with SOC 2, ISO 27001, GDPR, MiCA, and DORA.
 *
 * Document Hierarchy:
 * - Playbooks: Comprehensive guides for end-to-end processes
 * - Runbooks: Step-by-step operational procedures
 * - Quick Reference: Checklists and decision trees
 */

export interface PlaybookTemplate {
  id: string;
  name: string;
  type: "playbook" | "runbook" | "quick_reference";
  category: string;
  framework: string[];
  version: string;
  lastUpdated: string;
  estimatedDuration: string;
  complexity: "basic" | "intermediate" | "advanced";
  description: string;
  targetAudience: string[];
  prerequisites: string[];
  sections: PlaybookSection[];
  relatedControls: string[];
  relatedTemplates: string[];
  tags: string[];
}

export interface PlaybookSection {
  id: string;
  title: string;
  content: string;
  checklistItems?: string[];
  warningNotes?: string[];
  estimatedTime?: string;
}

export const iamAccessReviewPlaybooks: PlaybookTemplate[] = [
  // ============================================================================
  // PLAYBOOK 1: Access Review Campaign Execution
  // ============================================================================
  {
    id: "playbook-access-review-execution",
    name: "Access Review Campaign Execution Playbook",
    type: "playbook",
    category: "Identity & Access Management",
    framework: ["SOC 2 CC6", "ISO 27001 A.9.2", "GDPR Article 32", "MiCA", "DORA"],
    version: "1.0",
    lastUpdated: "2026-01-07",
    estimatedDuration: "2-4 weeks per campaign",
    complexity: "intermediate",
    description:
      "Comprehensive guide for planning, executing, and closing quarterly user access review campaigns. Covers end-to-end process from campaign initiation through remediation tracking and compliance reporting.",
    targetAudience: [
      "Identity & Access Management Team",
      "Compliance Team",
      "Department Managers",
      "IT Security",
    ],
    prerequisites: [
      "Access review platform configured and operational",
      "HR integration for user data synchronization",
      "Manager hierarchy defined in directory",
      "Escalation paths documented",
      "Executive sponsor identified",
    ],
    sections: [
      {
        id: "pre-campaign",
        title: "1. Pre-Campaign Planning",
        content: `## Pre-Campaign Planning (Week -2 to -1)

### 1.1 Campaign Scope Definition
Define the scope of the access review campaign:
- **User Population**: All active employees, contractors, or specific departments
- **Systems in Scope**: Critical applications, privileged systems, or all integrated systems
- **Review Type**: Full access review, privileged only, or application-specific
- **Timeline**: Campaign duration (typically 2-3 weeks)

### 1.2 Stakeholder Communication
Prepare and send stakeholder communications:
1. Executive announcement (T-14 days)
2. Manager training session invitation (T-10 days)
3. Campaign kick-off notification (T-7 days)
4. Reminder schedule configuration

### 1.3 Data Preparation
Verify data quality before campaign launch:
- Synchronize user data from HR system
- Validate manager assignments (no orphaned users)
- Confirm access data from integrated systems
- Generate pre-campaign user access report`,
        checklistItems: [
          "Campaign scope approved by executive sponsor",
          "Communication templates prepared and reviewed",
          "HR data synchronized within last 48 hours",
          "Manager assignments validated (100% coverage)",
          "Access data extracted from all in-scope systems",
          "Campaign configuration reviewed and tested",
          "Training materials updated and distributed",
        ],
        estimatedTime: "3-5 days",
      },
      {
        id: "campaign-launch",
        title: "2. Campaign Launch",
        content: `## Campaign Launch (Day 1)

### 2.1 Launch Checklist
Execute the following on campaign launch day:
1. Final data validation check
2. Activate campaign in access review platform
3. Send kick-off notifications to all certifiers
4. Verify notification delivery
5. Confirm platform accessibility

### 2.2 Launch Day Monitoring
Monitor the following metrics on Day 1:
- Notification delivery success rate (target: >99%)
- Platform login success rate
- Initial certification submissions
- Support ticket volume

### 2.3 Troubleshooting Common Issues
| Issue | Resolution |
|-------|------------|
| Manager not receiving notification | Check email address, spam filters, distribution lists |
| Missing user from review | Verify HR sync, check termination date |
| Access data incomplete | Re-sync from source system, contact app owner |
| Manager cannot login | Reset credentials, verify platform access |`,
        checklistItems: [
          "Campaign activated successfully",
          "Kick-off notifications sent to all certifiers",
          "Delivery confirmation received (>99%)",
          "Support team briefed and ready",
          "Monitoring dashboard configured",
          "Escalation contacts available",
        ],
        warningNotes: [
          "Do not launch campaigns on Fridays or before holidays",
          "Ensure IT support coverage during first 24 hours",
          "Have executive sponsor available for escalations",
        ],
        estimatedTime: "1 day",
      },
      {
        id: "active-monitoring",
        title: "3. Active Campaign Monitoring",
        content: `## Active Campaign Monitoring (Days 2-14)

### 3.1 Daily Monitoring Tasks
Execute daily during active campaign:
1. Review completion percentage dashboard
2. Identify managers with zero progress
3. Check for pending support tickets
4. Monitor system performance
5. Send targeted reminders

### 3.2 Completion Tracking
Track and report on the following metrics:
- **Overall Completion %**: Target 100% by deadline
- **On-Time Rate**: Completions before reminder threshold
- **Revocation Rate**: Percentage of access revoked
- **Exception Rate**: Approved exceptions to standard process

### 3.3 Escalation Triggers
Escalate to the next level when:
- Manager has not started after Day 5
- Department completion below 50% at midpoint
- Critical system access not reviewed by Day 10
- Any privileged access certification overdue

### 3.4 Reminder Schedule
| Trigger | Action | Audience |
|---------|--------|----------|
| Day 3 | First reminder | Non-starters |
| Day 7 | Mid-campaign reminder | <50% complete |
| Day 10 | Escalation warning | <75% complete |
| Day 12 | Final reminder | Incomplete |
| Day 14 | Manager escalation | Still incomplete |`,
        checklistItems: [
          "Daily completion report generated and reviewed",
          "Reminder schedule executing as configured",
          "Support tickets resolved within SLA",
          "Escalation process initiated for laggards",
          "Executive status update provided (weekly)",
        ],
        estimatedTime: "15-30 minutes daily",
      },
      {
        id: "revocation-execution",
        title: "4. Revocation Execution",
        content: `## Access Revocation Execution

### 4.1 Revocation Queue Processing
Process access revocations identified during certification:
1. Export revocation decisions from platform
2. Validate revocation requests (correct user, correct access)
3. Create service tickets for manual revocations
4. Execute automated revocations via IAM integration
5. Verify revocation completion

### 4.2 Revocation Verification
For each revocation, verify:
- Access removed from target system
- User notified of access change
- Audit log entry created
- Manager confirmation obtained

### 4.3 Exception Handling
Process exceptions requiring continued access:
1. Validate business justification
2. Obtain appropriate approval (manager + security)
3. Set exception expiration date
4. Document compensating controls
5. Schedule follow-up review`,
        checklistItems: [
          "All revocation decisions exported and validated",
          "Automated revocations completed successfully",
          "Manual revocation tickets created and assigned",
          "Revocation verification completed",
          "Exceptions documented with approval",
          "Exception expiration dates set",
        ],
        warningNotes: [
          "Verify revocations in non-production first if possible",
          "Maintain rollback capability for 72 hours",
          "Alert help desk before major revocation batches",
        ],
        estimatedTime: "2-5 days",
      },
      {
        id: "campaign-closure",
        title: "5. Campaign Closure and Reporting",
        content: `## Campaign Closure and Reporting

### 5.1 Campaign Completion Verification
Before closing the campaign:
1. Confirm 100% certification completion
2. Verify all revocations executed
3. Document any outstanding exceptions
4. Obtain executive sign-off

### 5.2 Compliance Reporting
Generate the following reports:
- **Executive Summary**: High-level metrics and findings
- **Completion Report**: By manager, department, system
- **Revocation Report**: All access changes made
- **Exception Report**: Approved exceptions with expiration
- **Audit Evidence Package**: For compliance team

### 5.3 Lessons Learned
Document for continuous improvement:
- Process bottlenecks identified
- System integration issues
- Communication effectiveness
- Timeline appropriateness
- Resource requirements

### 5.4 Evidence Retention
Archive the following for audit purposes:
- Campaign configuration snapshot
- All certification decisions with timestamps
- Manager attestations
- Revocation execution logs
- Exception approvals
- Completion reports`,
        checklistItems: [
          "100% certification completion achieved",
          "All revocations verified complete",
          "Executive summary report generated",
          "Audit evidence package assembled",
          "Lessons learned documented",
          "Evidence archived per retention policy",
          "Campaign formally closed in platform",
        ],
        estimatedTime: "2-3 days",
      },
    ],
    relatedControls: ["IAM-AR-01", "IAM-AR-02", "IAM-AR-03", "IAM-AR-05", "IAM-LC-02"],
    relatedTemplates: ["iam-quarterly-certification-assessment", "iam-access-review-readiness"],
    tags: ["access review", "certification", "compliance", "quarterly review", "IAM"],
  },

  // ============================================================================
  // RUNBOOK 2: Privileged Access Certification
  // ============================================================================
  {
    id: "runbook-privileged-access-certification",
    name: "Privileged Access Certification Runbook",
    type: "runbook",
    category: "Identity & Access Management",
    framework: ["SOC 2 CC6.1", "SOC 2 CC6.3", "ISO 27001 A.9.2.3", "DORA Article 9"],
    version: "1.0",
    lastUpdated: "2026-01-07",
    estimatedDuration: "1-2 weeks",
    complexity: "advanced",
    description:
      "Step-by-step operational procedures for conducting semi-annual privileged access reviews. Covers identification, certification, and remediation of privileged accounts across all critical systems.",
    targetAudience: ["CISO", "Security Operations", "Identity Management Team", "IT Audit"],
    prerequisites: [
      "Privileged Account Management (PAM) solution deployed",
      "Privileged account inventory current",
      "CISO or Security Director available as certifying authority",
      "Multi-level approval workflow configured",
    ],
    sections: [
      {
        id: "pam-inventory",
        title: "1. Privileged Account Inventory",
        content: `## Privileged Account Inventory

### Step 1.1: Extract Current Privileged Accounts
Execute the following queries/exports:
- PAM vault account list
- Active Directory privileged groups
- Database administrator accounts
- Cloud IAM privileged roles
- Application superuser accounts
- Service accounts with elevated access

### Step 1.2: Classify Privileged Accounts
Classify each account by type:
| Type | Description | Risk Level |
|------|-------------|------------|
| Domain Admin | Full Active Directory control | Critical |
| System Admin | Server/infrastructure access | High |
| Database Admin | Database schema/data access | High |
| Security Admin | Security tool administration | Critical |
| Cloud Admin | Cloud infrastructure control | Critical |
| Application Admin | Application configuration access | Medium-High |
| Service Account | Automated privileged access | Medium-High |

### Step 1.3: Validate Account Ownership
For each privileged account, confirm:
- Assigned human owner documented
- Owner still employed and appropriate
- Business justification current
- Last usage within 90 days`,
        checklistItems: [
          "PAM vault export completed",
          "AD privileged groups extracted",
          "Database admin accounts identified",
          "Cloud IAM privileged roles listed",
          "All accounts classified by type",
          "Ownership validated for 100% of accounts",
        ],
        estimatedTime: "2-3 days",
      },
      {
        id: "pam-certification",
        title: "2. Certification Execution",
        content: `## Certification Execution

### Step 2.1: Prepare Certification Package
For each privileged account, compile:
- Account identifier and type
- Assigned owner and department
- Associated systems/resources
- Last usage date and activity summary
- Current business justification
- Risk classification

### Step 2.2: Certification Decision Matrix
Apply the following decision criteria:
| Criterion | Action |
|-----------|--------|
| No usage in 90+ days | Recommend revoke |
| Owner terminated | Immediate revoke |
| No business justification | Recommend revoke |
| Excessive permissions | Recommend reduce |
| Valid business need | Certify with justification |

### Step 2.3: Multi-Level Approval
For certification approval:
1. Account owner certifies necessity (Level 1)
2. Department head approves (Level 2)
3. CISO/Security Director final approval (Level 3)
4. Audit committee notification (quarterly)`,
        checklistItems: [
          "Certification packages prepared for all accounts",
          "Decision matrix applied consistently",
          "Level 1 owner certifications collected",
          "Level 2 department approvals obtained",
          "Level 3 CISO approval documented",
          "Revocation list finalized",
        ],
        warningNotes: [
          "Never revoke service accounts without impact analysis",
          "Coordinate production changes with change management",
          "Maintain emergency access capability during remediation",
        ],
        estimatedTime: "3-5 days",
      },
      {
        id: "pam-remediation",
        title: "3. Remediation Actions",
        content: `## Remediation Actions

### Step 3.1: Revocation Procedures
For accounts marked for revocation:
1. Submit change request for production accounts
2. Disable account in PAM vault
3. Remove from privileged groups
4. Rotate any shared credentials
5. Update documentation
6. Notify stakeholders

### Step 3.2: Permission Reduction
For accounts requiring reduced permissions:
1. Document current vs. target permissions
2. Implement reduced access in test environment
3. Validate functionality with owner
4. Apply changes in production
5. Monitor for access issues

### Step 3.3: Ownership Transfers
For accounts requiring new ownership:
1. Identify appropriate new owner
2. Obtain new owner acceptance
3. Update PAM ownership records
4. Transfer knowledge documentation
5. Update access request workflows`,
        checklistItems: [
          "Change requests approved for all remediation",
          "Account revocations completed",
          "Permission reductions validated and applied",
          "Ownership transfers documented",
          "Shared credentials rotated",
          "Stakeholders notified of changes",
        ],
        estimatedTime: "3-5 days",
      },
      {
        id: "pam-evidence",
        title: "4. Evidence and Reporting",
        content: `## Evidence and Reporting

### Step 4.1: Generate Audit Evidence
Compile the following documentation:
- Complete privileged account inventory (before/after)
- All certification decisions with approvals
- Multi-level approval documentation
- Revocation execution logs
- Exception documentation
- CISO sign-off attestation

### Step 4.2: Executive Reporting
Prepare executive summary including:
- Total privileged accounts reviewed
- Certification completion rate
- Accounts revoked (count and %)
- Permissions reduced (count and %)
- Exceptions granted (count and justifications)
- Risk reduction metrics

### Step 4.3: Compliance Mapping
Map results to compliance requirements:
| Framework | Requirement | Evidence |
|-----------|-------------|----------|
| SOC 2 CC6.1 | Logical access controls | Certification records |
| SOC 2 CC6.3 | Access removal | Revocation logs |
| ISO 27001 A.9.2.3 | Privileged access | Approval documentation |
| DORA Article 9 | ICT access control | Audit evidence package |`,
        checklistItems: [
          "Privileged account inventory archived",
          "Certification decisions documented",
          "Multi-level approvals on file",
          "Revocation logs captured",
          "Executive summary prepared",
          "Compliance evidence mapped",
          "CISO attestation signed",
        ],
        estimatedTime: "2-3 days",
      },
    ],
    relatedControls: ["IAM-AR-02", "IAM-PAM-01", "IAM-PAM-02", "IAM-PAM-03", "IAM-PAM-04"],
    relatedTemplates: ["iam-privileged-access-assessment"],
    tags: ["privileged access", "PAM", "certification", "administrative access", "security"],
  },

  // ============================================================================
  // RUNBOOK 3: User Offboarding Access Revocation
  // ============================================================================
  {
    id: "runbook-user-offboarding",
    name: "User Offboarding Access Revocation Runbook",
    type: "runbook",
    category: "Identity & Access Management",
    framework: ["SOC 2 CC6.2", "SOC 2 CC6.3", "ISO 27001 A.9.2.6", "GDPR Article 32"],
    version: "1.0",
    lastUpdated: "2026-01-07",
    estimatedDuration: "4 hours SLA",
    complexity: "basic",
    description:
      "Step-by-step procedures for immediate access revocation when employees terminate or contractors end engagement. Ensures complete and timely removal of all access rights across systems.",
    targetAudience: ["IT Operations", "Help Desk", "Identity Management", "HR"],
    prerequisites: [
      "HR termination notification workflow configured",
      "Automated account disabling scripts ready",
      "Application access inventory current",
      "Physical access system accessible",
    ],
    sections: [
      {
        id: "offboard-trigger",
        title: "1. Termination Trigger",
        content: `## Termination Trigger (T+0)

### Step 1.1: Receive Termination Notification
Termination notifications are received from:
- HR system automated feed (preferred)
- Manager direct notification
- HR email notification
- Security incident escalation

### Step 1.2: Validate Termination
Before proceeding, validate:
1. Confirm user identity matches HR records
2. Verify termination effective date/time
3. Confirm termination type (voluntary/involuntary)
4. Note any special handling requirements

### Step 1.3: Priority Classification
Classify termination priority:
| Type | Priority | SLA |
|------|----------|-----|
| Immediate termination | P1 | 1 hour |
| End of day termination | P2 | 4 hours |
| Future date termination | P3 | Schedule |
| Contractor end date | P2 | 4 hours |`,
        checklistItems: [
          "Termination notification received and logged",
          "User identity validated against HR records",
          "Termination date/time confirmed",
          "Priority classification assigned",
          "SLA clock started",
        ],
        estimatedTime: "15 minutes",
      },
      {
        id: "offboard-immediate",
        title: "2. Immediate Access Revocation",
        content: `## Immediate Access Revocation (T+15min)

### Step 2.1: Directory Account Actions
Execute immediately:
1. Disable Active Directory/LDAP account
2. Remove from all security groups
3. Invalidate active sessions (force logoff)
4. Disable VPN access
5. Revoke SSO tokens

### Step 2.2: Email and Communication
Within 30 minutes:
1. Convert mailbox to shared (if retention required)
2. Set out-of-office auto-reply
3. Forward emails to manager (if approved)
4. Disable Teams/Slack access
5. Remove from distribution lists

### Step 2.3: Critical Systems
Priority revocation for:
- Financial systems (immediate)
- Customer data access (immediate)
- Administrative/privileged access (immediate)
- Cloud console access (immediate)
- Source code repositories (within 1 hour)`,
        checklistItems: [
          "Directory account disabled",
          "Security group memberships removed",
          "Active sessions terminated",
          "VPN access revoked",
          "SSO tokens invalidated",
          "Email configured per policy",
          "Critical system access removed",
        ],
        warningNotes: [
          "For involuntary terminations, coordinate timing with HR/Security",
          "Preserve mailbox content for legal hold if required",
          "Do not delete accounts - disable only",
        ],
        estimatedTime: "30-45 minutes",
      },
      {
        id: "offboard-complete",
        title: "3. Complete Access Removal",
        content: `## Complete Access Removal (T+4 hours)

### Step 3.1: Application Access
Remove access from all applications:
1. Generate user's application access report
2. Submit deprovisioning to each application
3. Verify removal in each system
4. Document completion status

### Step 3.2: Physical Access
Within 4 hours:
1. Disable badge/keycard
2. Collect physical keys
3. Update visitor management system
4. Notify facilities/security

### Step 3.3: Third-Party Access
Remove external access:
1. Revoke partner portal accounts
2. Remove from vendor systems
3. Disable cloud service accounts
4. Update contractor registries`,
        checklistItems: [
          "All application access removed",
          "Physical access disabled",
          "Keys/badges collected or deactivated",
          "Third-party access revoked",
          "Cloud service accounts disabled",
          "Access removal verified in each system",
        ],
        estimatedTime: "2-3 hours",
      },
      {
        id: "offboard-verify",
        title: "4. Verification and Documentation",
        content: `## Verification and Documentation

### Step 4.1: Access Verification
Confirm complete access removal:
1. Run access verification script
2. Check all integrated systems
3. Verify no orphaned permissions
4. Confirm login attempts blocked

### Step 4.2: Documentation
Complete offboarding record:
1. Document all actions taken
2. Note any exceptions or issues
3. Record completion timestamp
4. Obtain manager acknowledgment

### Step 4.3: Evidence Retention
Archive for compliance:
- Termination notification
- Action log with timestamps
- System-by-system confirmation
- Manager sign-off
- Any exception documentation`,
        checklistItems: [
          "Access verification script completed",
          "No active access confirmed",
          "All actions documented with timestamps",
          "Manager acknowledgment obtained",
          "Evidence archived per retention policy",
          "Ticket closed with resolution details",
        ],
        estimatedTime: "30 minutes",
      },
    ],
    relatedControls: ["IAM-LC-03", "IAM-LC-04", "IAM-AR-01"],
    relatedTemplates: ["iam-termination-access-assessment"],
    tags: ["offboarding", "termination", "access revocation", "user lifecycle"],
  },

  // ============================================================================
  // QUICK REFERENCE 4: SoD Conflict Resolution
  // ============================================================================
  {
    id: "quickref-sod-conflict-resolution",
    name: "Segregation of Duties Conflict Resolution Quick Reference",
    type: "quick_reference",
    category: "Identity & Access Management",
    framework: ["SOX Section 404", "SOC 2 CC5.3", "SOC 2 CC6.1", "ISO 27001 A.6.1.2"],
    version: "1.0",
    lastUpdated: "2026-01-07",
    estimatedDuration: "15-30 minutes per conflict",
    complexity: "intermediate",
    description:
      "Quick reference guide for identifying, evaluating, and resolving segregation of duties conflicts. Includes decision trees and compensating control requirements.",
    targetAudience: ["Compliance Team", "Access Management", "Internal Audit", "Risk Management"],
    prerequisites: [
      "SoD ruleset defined and approved",
      "SoD detection tool configured",
      "Exception approval workflow established",
    ],
    sections: [
      {
        id: "sod-identification",
        title: "1. SoD Conflict Identification",
        content: `## SoD Conflict Identification

### Common SoD Conflict Patterns
| Conflict | Risk | Example |
|----------|------|---------|
| Initiate + Approve | Fraud | User can create and approve payments |
| Create + Modify | Error | User can create and edit transactions |
| Execute + Audit | Cover-up | User can perform and review actions |
| Access + Administer | Privilege | User has both use and admin rights |

### Detection Methods
1. **Automated Scanning**: Run SoD detection tool daily
2. **Access Request Review**: Check new requests against rules
3. **Role Mining**: Analyze role definitions for conflicts
4. **Audit Sampling**: Periodic manual transaction review

### Conflict Classification
- **Critical**: Financial transaction conflicts (immediate action)
- **High**: Sensitive data access conflicts (resolve within 5 days)
- **Medium**: Administrative access conflicts (resolve within 30 days)
- **Low**: Non-sensitive system conflicts (address at next review)`,
        checklistItems: [
          "SoD detection tool running daily",
          "New conflicts identified and logged",
          "Conflicts classified by severity",
          "Owners assigned for resolution",
        ],
        estimatedTime: "Daily: 15 minutes",
      },
      {
        id: "sod-resolution-tree",
        title: "2. Resolution Decision Tree",
        content: `## Resolution Decision Tree

### Step 1: Can the conflict be eliminated?
- **YES**: Modify role assignments to remove conflict → PROCEED
- **NO**: Evaluate exception → Continue to Step 2

### Step 2: Is there a business justification?
- **YES**: Document justification → Continue to Step 3
- **NO**: Escalate to management → REJECT exception

### Step 3: Can compensating controls be implemented?
- **YES**: Define and implement controls → Continue to Step 4
- **NO**: Evaluate risk acceptance → ESCALATE to CISO

### Step 4: Obtain required approvals
- Process Owner approval
- Risk Management approval
- CISO approval (for critical conflicts)
- Document exception with expiration date

### Resolution Options (Priority Order)
1. **Remove Conflict**: Best option - restructure roles
2. **Reduce Scope**: Limit conflicting access
3. **Compensating Controls**: Add monitoring/review
4. **Risk Acceptance**: Last resort with documentation`,
        checklistItems: [
          "Decision tree followed for each conflict",
          "Resolution option selected and documented",
          "Business justification recorded",
          "Required approvals obtained",
        ],
        estimatedTime: "15-30 minutes per conflict",
      },
      {
        id: "sod-compensating",
        title: "3. Compensating Controls",
        content: `## Compensating Controls Reference

### Required Compensating Controls by Conflict Type
| Conflict Type | Required Controls |
|--------------|-------------------|
| Financial | Daily transaction review by independent party |
| Data Access | Detailed logging + weekly review |
| Administrative | Change management + peer review |
| Privileged | Session recording + quarterly audit |

### Control Implementation Checklist
For each compensating control:
1. Define control procedure
2. Assign control owner
3. Establish frequency
4. Configure monitoring/alerts
5. Document evidence requirements
6. Schedule effectiveness testing

### Control Evidence Requirements
- Log of control execution
- Reviewer attestation
- Exception documentation
- Quarterly effectiveness assessment
- Annual control testing results`,
        checklistItems: [
          "Appropriate compensating controls selected",
          "Control owner assigned",
          "Control procedure documented",
          "Monitoring configured",
          "Evidence retention established",
        ],
        estimatedTime: "1-2 hours per control",
      },
    ],
    relatedControls: ["IAM-SOD-01", "IAM-SOD-02", "IAM-SOD-06"],
    relatedTemplates: ["iam-sod-conflict-assessment"],
    tags: ["segregation of duties", "SoD", "conflict resolution", "compensating controls"],
  },
];

// Export functions
export function getPlaybookById(id: string): PlaybookTemplate | undefined {
  return iamAccessReviewPlaybooks.find((p) => p.id === id);
}

export function getPlaybooksByType(
  type: "playbook" | "runbook" | "quick_reference",
): PlaybookTemplate[] {
  return iamAccessReviewPlaybooks.filter((p) => p.type === type);
}

export function getPlaybooksByFramework(framework: string): PlaybookTemplate[] {
  return iamAccessReviewPlaybooks.filter((p) =>
    p.framework.some((f) => f.toLowerCase().includes(framework.toLowerCase())),
  );
}

export function getPlaybooksByComplexity(
  complexity: "basic" | "intermediate" | "advanced",
): PlaybookTemplate[] {
  return iamAccessReviewPlaybooks.filter((p) => p.complexity === complexity);
}

export const IAM_PLAYBOOK_COUNT = iamAccessReviewPlaybooks.length;
