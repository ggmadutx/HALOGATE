/**
 * Industry Policy Hierarchy Documentation Seed
 *
 * Implements the 5-tier document hierarchy system for major compliance frameworks:
 * - SOX 404: Internal Control Over Financial Reporting
 * - FedRAMP: Federal Cloud Security Authorization
 * - CMMC 2.0: Cybersecurity Maturity Model Certification
 * - TISAX: Automotive Information Security
 * - HITRUST CSF: Healthcare Information Security
 * - NERC CIP: Critical Infrastructure Protection
 *
 * Hierarchy Levels:
 * 1. Policy (Level 1) - High-level governance document
 * 2. Standard (Level 2) - Specific requirements
 * 3. Procedure (Level 3) - Step-by-step processes
 * 4. Guideline (Level 4) - Best practice recommendations
 * 5. Work Instruction (Level 5) - Detailed task-specific instructions
 *
 * IMPORTANT: Uses "(Sample)" labels for demo content per authenticity policy.
 * Uses "architected to meet" language instead of claiming certification.
 */

import { db } from "../db";
import {
  templateDocuments,
  templateSections,
  type InsertTemplateDocument,
  type InsertTemplateSection,
} from "@shared/schema";
import { logger } from "../logger";

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type TemplateType = "policy" | "standard" | "procedure" | "guideline" | "work_instruction";

interface PolicyHierarchyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  framework: string;
  templateType: TemplateType;
  tags: string[];
  sections: {
    heading: string;
    subheading?: string;
    content: string;
    isRequired: boolean;
    guidance?: string;
  }[];
}

// ============================================================================
// SOX 404 - SARBANES-OXLEY SECTION 404
// ============================================================================

const sox404PolicyTemplate: PolicyHierarchyTemplate = {
  id: "sox-404-icfr-policy-001",
  name: "Internal Control Over Financial Reporting Policy",
  description:
    "High-level governance document establishing the organizational framework for internal controls over financial reporting as required by SOX Section 404. This sample template is architected to meet SEC requirements for public company financial reporting controls.",
  category: "SOX 404 Compliance",
  framework: "SOX Section 404",
  templateType: "policy",
  tags: [
    "sox",
    "section 404",
    "icfr",
    "internal controls",
    "financial reporting",
    "governance",
    "sec",
  ],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Internal Control Over Financial Reporting (ICFR) Policy establishes the organizational framework, principles, and accountability structure for maintaining effective internal controls over financial reporting in accordance with the Sarbanes-Oxley Act of 2002, Section 404.

**Policy Objectives**:
- Ensure reliability and accuracy of financial statements
- Prevent and detect material misstatements or fraud
- Provide reasonable assurance regarding financial reporting integrity
- Support external auditor attestation requirements

### 1.2 Scope

This policy applies to:
- All financial reporting processes and systems
- IT general controls supporting financial applications
- Entity-level controls including control environment and risk assessment
- All business units, subsidiaries, and shared service centers
- Third-party service providers processing financial transactions

### 1.3 Regulatory Alignment

This policy is architected to meet:
- SOX Section 404(a) - Management assessment
- SOX Section 404(b) - External auditor attestation
- PCAOB Auditing Standard No. 5
- COSO Internal Control Framework (2013)
- SEC Interpretive Guidance on Management's Assessment`,
      isRequired: true,
      guidance:
        "Customize scope to reflect your organization's entity structure and material business processes.",
    },
    {
      heading: "2. Governance Structure",
      content: `## Governance Structure

### 2.1 Board and Audit Committee Oversight

**Audit Committee Responsibilities**:
- Quarterly review of ICFR assessment status
- Annual approval of control testing scope and approach
- Oversight of remediation for identified deficiencies
- Review of management's ICFR conclusions prior to certification

**Board Responsibilities**:
- Setting the tone at the top for internal control importance
- Ensuring adequate resources for ICFR program
- Reviewing significant control deficiencies

### 2.2 Management Accountability

| Role | ICFR Responsibilities |
|------|----------------------|
| CEO | Sign SOX 302/404 certifications, overall accountability |
| CFO | Sign SOX 302/404 certifications, financial process ownership |
| Controller | Day-to-day ICFR program management |
| Internal Audit | Independent control testing and monitoring |
| IT Leadership | IT general controls and application controls |
| Business Unit Heads | Process-level control ownership |

### 2.3 Three Lines of Defense

**First Line**: Business process owners execute controls daily
**Second Line**: Risk management and compliance monitor effectiveness
**Third Line**: Internal audit provides independent assurance`,
      isRequired: true,
    },
    {
      heading: "3. Control Framework",
      content: `## Control Framework

### 3.1 COSO Framework Adoption

This organization adopts the COSO Internal Control - Integrated Framework (2013) as the basis for ICFR. The five components are:

1. **Control Environment**: Foundation of integrity and ethical values
2. **Risk Assessment**: Identification of risks to reliable financial reporting
3. **Control Activities**: Policies and procedures addressing risks
4. **Information & Communication**: Quality information flows
5. **Monitoring Activities**: Ongoing and separate evaluations

### 3.2 Control Classification

| Control Type | Description | Examples |
|--------------|-------------|----------|
| Entity-Level Controls | Organization-wide controls | Code of conduct, risk assessment process |
| Process-Level Controls | Transaction-specific controls | Approval workflows, reconciliations |
| IT General Controls | Technology infrastructure | Access management, change management |
| IT Application Controls | Automated system controls | Input validation, calculation logic |

### 3.3 Materiality Considerations

Controls are scoped based on:
- Quantitative materiality thresholds
- Qualitative factors (fraud risk, complexity, judgment)
- Account significance to financial statements
- Risk of material misstatement`,
      isRequired: true,
    },
    {
      heading: "4. Assessment and Certification",
      content: `## Assessment and Certification

### 4.1 Annual Assessment Process

**Phase 1: Scoping (Q1)**
- Identify significant accounts and disclosures
- Determine material business processes
- Identify in-scope locations and systems

**Phase 2: Risk Assessment (Q1-Q2)**
- Evaluate inherent risk for each process
- Identify what could go wrong
- Determine key controls addressing risks

**Phase 3: Control Testing (Q2-Q3)**
- Test design effectiveness
- Test operating effectiveness
- Document testing results and exceptions

**Phase 4: Deficiency Evaluation (Q3-Q4)**
- Evaluate identified deficiencies
- Determine severity (deficiency, significant deficiency, material weakness)
- Develop remediation plans

**Phase 5: Remediation and Certification (Q4)**
- Execute remediation actions
- Re-test remediated controls
- Support management certification

### 4.2 CEO/CFO Certification Requirements

Per SOX Section 302 and 404, certifications must state:
- Responsibility for establishing and maintaining ICFR
- Disclosure of all deficiencies and material weaknesses
- Any fraud involving management or key employees
- Whether there are changes affecting ICFR`,
      isRequired: true,
    },
    {
      heading: "5. Deficiency Management",
      content: `## Deficiency Management

### 5.1 Deficiency Classification

| Severity | Definition | Reporting |
|----------|------------|-----------|
| Control Deficiency | Design/operation flaw, unlikely to result in misstatement | Management tracking |
| Significant Deficiency | Reasonable possibility of more-than-inconsequential misstatement | Audit Committee |
| Material Weakness | Reasonable possibility of material misstatement not prevented/detected | Public disclosure |

### 5.2 Remediation Requirements

**For Significant Deficiencies**:
- Documented remediation plan within 30 days
- Executive sponsor assigned
- Progress reported to Audit Committee quarterly
- Independent validation of remediation

**For Material Weaknesses**:
- Immediate notification to Audit Committee
- Remediation plan reviewed by external auditors
- Public disclosure in annual report (10-K)
- Accelerated remediation timeline

### 5.3 Root Cause Analysis

All deficiencies require root cause analysis:
- Why did the control fail?
- Are similar controls at risk?
- What systemic issues exist?
- How can recurrence be prevented?`,
      isRequired: true,
    },
    {
      heading: "6. Policy Governance",
      content: `## Policy Governance

### 6.1 Review and Update

This policy shall be reviewed annually and updated for:
- Changes in regulatory requirements
- Organizational structure changes
- Lessons learned from control failures
- External auditor feedback

### 6.2 Document Control

| Version | Date | Approved By | Changes |
|---------|------|-------------|---------|
| 1.0 | [Date] | [Name/Title] | Initial policy |

### 6.3 Related Documents

- ITGC Standards
- Entity-Level Controls Standards
- Segregation of Duties Procedure
- Access Control Review Procedure

**Distribution**: Board of Directors, Audit Committee, Executive Leadership, Control Owners`,
      isRequired: true,
    },
  ],
};

const sox404ITGCStandardTemplate: PolicyHierarchyTemplate = {
  id: "sox-404-itgc-standard-001",
  name: "IT General Controls Standards",
  description:
    "Mandatory standards for IT general controls supporting SOX 404 compliance, including access management, change management, computer operations, and program development controls.",
  category: "SOX 404 Compliance",
  framework: "SOX Section 404",
  templateType: "standard",
  tags: ["sox", "itgc", "access management", "change management", "it controls"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This standard defines mandatory IT General Control (ITGC) requirements architected to meet SOX 404 compliance for systems that process, store, or transmit financially significant data.

### 1.2 Scope

**In-Scope Systems**:
- Financial applications (ERP, GL, AP, AR, FA)
- Data warehouses and reporting systems
- Integration middleware and interfaces
- Operating systems and databases supporting financial applications
- Network infrastructure providing access to financial systems

### 1.3 Parent Document

This standard operates under the authority of the ICFR Policy.`,
      isRequired: true,
    },
    {
      heading: "2. Access Management Controls",
      content: `## Access Management Controls

### 2.1 User Access Provisioning

**Requirements**:
- All access requests must be formally documented
- Manager approval required before access granted
- Role-based access control (RBAC) implemented
- Access aligned with job responsibilities
- Segregation of duties enforced

**Standard Access Request Process**:
1. User submits access request via ticketing system
2. Manager reviews and approves/denies
3. Security team validates SoD conflicts
4. Access provisioned by system administrator
5. Confirmation sent to user and manager

### 2.2 User Access Reviews

| Review Type | Frequency | Reviewer | Scope |
|-------------|-----------|----------|-------|
| Comprehensive | Annual | Application owner | All users |
| Privileged Access | Quarterly | IT Security | Admin accounts |
| SoD Conflicts | Quarterly | Compliance | Conflicting roles |
| Terminated Users | Daily | HR/IT | Leavers |

### 2.3 Privileged Access Management

- Separate accounts for administrative functions
- Multi-factor authentication required
- Session recording for critical systems
- Time-limited elevated access where possible
- Quarterly privileged access certification`,
      isRequired: true,
    },
    {
      heading: "3. Change Management Controls",
      content: `## Change Management Controls

### 3.1 Change Request Process

**All changes to in-scope systems MUST**:
- Be formally requested and documented
- Include business justification
- Assess risk and impact
- Receive appropriate approvals
- Be tested before production deployment
- Have rollback procedures documented

### 3.2 Change Authorization Matrix

| Change Type | Approver(s) | Lead Time |
|-------------|-------------|-----------|
| Emergency | IT Director + App Owner | Immediate (post-hoc documentation) |
| Major | CAB + Business Owner | 2 weeks |
| Standard | IT Manager | 1 week |
| Pre-Approved | Automated | N/A |

### 3.3 Segregation of Duties in Changes

**Required Separation**:
- Developer cannot migrate to production
- Requestor cannot be sole approver
- Tester independent from developer
- Production access limited to operations`,
      isRequired: true,
    },
    {
      heading: "4. Computer Operations Controls",
      content: `## Computer Operations Controls

### 4.1 Job Scheduling

- Critical batch jobs documented and monitored
- Job completion verified before dependent processes
- Failed job alerts configured
- Exception handling procedures defined

### 4.2 Backup and Recovery

| Data Type | Backup Frequency | Retention | Recovery RTO |
|-----------|-----------------|-----------|--------------|
| Financial data | Daily | 7 years | 4 hours |
| System configurations | Weekly | 1 year | 8 hours |
| Logs | Daily | 1 year | 24 hours |

### 4.3 Incident Management

- All incidents logged in ticketing system
- Severity classification applied
- Root cause analysis for significant incidents
- Post-incident review documented`,
      isRequired: true,
    },
    {
      heading: "5. Evidence and Documentation",
      content: `## Evidence and Documentation

### 5.1 Required Evidence

For each ITGC control, maintain:
- Control description and ownership
- Testing procedures and samples
- Test results and exceptions
- Remediation documentation

### 5.2 Evidence Retention

- ITGC evidence retained for 7 years
- Stored in secure, auditable repository
- Accessible for external audit review
- Version control maintained`,
      isRequired: true,
    },
  ],
};

const sox404EntityLevelStandardTemplate: PolicyHierarchyTemplate = {
  id: "sox-404-elc-standard-001",
  name: "Entity-Level Controls Standards",
  description:
    "Mandatory standards for entity-level controls under SOX 404, covering control environment, risk assessment, information and communication, and monitoring activities aligned with the COSO framework.",
  category: "SOX 404 Compliance",
  framework: "SOX Section 404",
  templateType: "standard",
  tags: ["sox", "entity-level controls", "coso", "control environment", "risk assessment"],
  sections: [
    {
      heading: "1. Control Environment Standards",
      content: `## Control Environment Standards

### 1.1 Integrity and Ethical Values

**Requirements**:
- Code of conduct documented and distributed
- Annual acknowledgment by all employees
- Ethics hotline available and promoted
- Violations investigated and addressed

### 1.2 Board and Audit Committee Oversight

- Audit Committee meets at least quarterly
- Financial expertise present on committee
- Independent directors constitute majority
- Executive sessions without management held

### 1.3 Organizational Structure

- Clear reporting lines documented
- Authority and responsibility defined
- Appropriate span of control
- Competencies defined for key roles`,
      isRequired: true,
    },
    {
      heading: "2. Risk Assessment Standards",
      content: `## Risk Assessment Standards

### 2.1 Financial Reporting Risk Assessment

**Annual Process Requirements**:
1. Identify significant accounts and disclosures
2. Determine what could go wrong (WCGW)
3. Assess inherent risk (likelihood and magnitude)
4. Identify controls addressing risks
5. Evaluate control effectiveness

### 2.2 Fraud Risk Assessment

- Management override risks evaluated
- Revenue recognition fraud risks assessed
- Expenditure fraud risks identified
- Journal entry risks analyzed

### 2.3 Change Risk Assessment

When significant changes occur, assess impact on:
- Financial reporting risks
- Control design adequacy
- Testing scope and approach`,
      isRequired: true,
    },
    {
      heading: "3. Information and Communication Standards",
      content: `## Information and Communication Standards

### 3.1 Internal Communication

- ICFR responsibilities communicated to control owners
- Control changes communicated timely
- Deficiencies escalated appropriately
- Training provided for new processes

### 3.2 External Communication

- External auditor access provided
- Regulatory filings reviewed by qualified personnel
- Investor communications accurate and timely`,
      isRequired: true,
    },
    {
      heading: "4. Monitoring Standards",
      content: `## Monitoring Standards

### 4.1 Ongoing Monitoring

- Management review controls operating continuously
- KPIs and exception reports reviewed
- Reconciliations performed timely
- Variance analysis completed

### 4.2 Separate Evaluations

- Internal audit testing conducted
- Control self-assessments performed
- External audit observations addressed

### 4.3 Deficiency Communication

- Deficiencies reported to appropriate level
- Material weaknesses communicated to Board
- Remediation tracked to completion`,
      isRequired: true,
    },
  ],
};

const sox404SoDProcedureTemplate: PolicyHierarchyTemplate = {
  id: "sox-404-sod-procedure-001",
  name: "Segregation of Duties Procedure",
  description:
    "Step-by-step procedure for identifying, documenting, and monitoring segregation of duties conflicts in financial processes and IT systems under SOX 404 requirements.",
  category: "SOX 404 Compliance",
  framework: "SOX Section 404",
  templateType: "procedure",
  tags: ["sox", "segregation of duties", "sod", "access control", "procedure"],
  sections: [
    {
      heading: "1. Overview",
      content: `## Overview

### 1.1 Purpose

This procedure provides step-by-step instructions for managing segregation of duties (SoD) as required by ICFR Policy and ITGC Standards.

### 1.2 When to Use

- During annual SoD review cycles
- When provisioning new user access
- When roles or job functions change
- When new systems are implemented`,
      isRequired: true,
    },
    {
      heading: "2. SoD Conflict Identification",
      content: `## SoD Conflict Identification

### Step 1: Define SoD Matrix

Document conflicting function pairs:
| Function A | Function B | Risk |
|------------|------------|------|
| Create vendor | Approve payments | Fictitious vendor fraud |
| Create customer | Apply credits | Revenue manipulation |
| Develop code | Migrate to production | Unauthorized changes |

### Step 2: Map Roles to Functions

For each system role, identify:
- Business functions enabled
- Transactions that can be performed
- Reports that can be accessed

### Step 3: Run Conflict Analysis

1. Extract current role assignments
2. Compare against SoD matrix
3. Generate conflict report
4. Prioritize by risk severity`,
      isRequired: true,
    },
    {
      heading: "3. Conflict Resolution",
      content: `## Conflict Resolution

### Step 4: Evaluate Conflicts

For each conflict, determine:
- Is the conflict valid (actual risk)?
- Can access be separated?
- Is a mitigating control in place?

### Step 5: Implement Resolution

**Option A**: Remove conflicting access
**Option B**: Implement mitigating control
**Option C**: Accept risk with executive approval

### Step 6: Document Outcome

Record in SoD tracking system:
- Conflict details
- Resolution chosen
- Compensating controls if applicable
- Approving authority`,
      isRequired: true,
    },
    {
      heading: "4. Ongoing Monitoring",
      content: `## Ongoing Monitoring

### Step 7: Quarterly Review

1. Re-run conflict analysis
2. Identify new conflicts since last review
3. Verify mitigating controls still operating
4. Update documentation

### Step 8: Report to Management

Prepare quarterly SoD report including:
- Total conflicts by category
- New conflicts identified
- Conflicts remediated
- Outstanding exceptions`,
      isRequired: true,
    },
  ],
};

const sox404AccessReviewProcedureTemplate: PolicyHierarchyTemplate = {
  id: "sox-404-access-review-procedure-001",
  name: "Access Control Review Procedure",
  description:
    "Step-by-step procedure for conducting periodic access reviews of financially significant systems under SOX 404 requirements.",
  category: "SOX 404 Compliance",
  framework: "SOX Section 404",
  templateType: "procedure",
  tags: ["sox", "access review", "user access", "procedure", "certification"],
  sections: [
    {
      heading: "1. Overview",
      content: `## Overview

### 1.1 Purpose

This procedure provides instructions for conducting access reviews to ensure appropriate access to systems supporting financial reporting.

### 1.2 Frequency

| Review Type | Frequency | Systems |
|-------------|-----------|---------|
| Comprehensive | Annual | All in-scope systems |
| Privileged | Quarterly | Admin and elevated access |
| Terminated users | Daily | All systems |`,
      isRequired: true,
    },
    {
      heading: "2. Pre-Review Preparation",
      content: `## Pre-Review Preparation

### Step 1: Generate Access Reports

Extract from each in-scope system:
- User ID and name
- Assigned roles/groups
- Last logon date
- Access provisioning date

### Step 2: Obtain Reference Data

Collect supporting data:
- HR active employee list
- Organization chart
- Role descriptions
- Previous review results`,
      isRequired: true,
    },
    {
      heading: "3. Review Execution",
      content: `## Review Execution

### Step 3: Distribute to Reviewers

Send access reports to:
- Application owners (for their systems)
- Department managers (for their teams)
- Include review instructions and deadline

### Step 4: Reviewer Actions

For each user, reviewers must:
- Confirm user is current employee
- Verify role is appropriate for job function
- Identify any SoD conflicts
- Mark for removal if access not needed

### Step 5: Collect Responses

- Track completion rates
- Send reminders for overdue reviews
- Escalate non-responsive reviewers`,
      isRequired: true,
    },
    {
      heading: "4. Post-Review Actions",
      content: `## Post-Review Actions

### Step 6: Process Removals

1. Compile removal requests
2. Submit access removal tickets
3. Verify access actually removed
4. Document completion

### Step 7: Generate Evidence

Create evidence package:
- Review scope and timing
- Reviewer certifications
- Removal requests and confirmations
- Exception documentation

### Step 8: Report Results

Prepare summary report:
- Users reviewed by system
- Access changes made
- Exceptions identified
- Recommendations for improvement`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// FedRAMP - FEDERAL RISK AND AUTHORIZATION MANAGEMENT PROGRAM
// ============================================================================

const fedRAMPPolicyTemplate: PolicyHierarchyTemplate = {
  id: "fedramp-cloud-security-policy-001",
  name: "Cloud Security and Authorization Policy",
  description:
    "High-level governance document establishing the organizational framework for achieving and maintaining FedRAMP authorization for cloud service offerings provided to federal agencies. This sample template is architected to meet FedRAMP requirements.",
  category: "FedRAMP Compliance",
  framework: "FedRAMP",
  templateType: "policy",
  tags: ["fedramp", "cloud security", "federal", "authorization", "csp", "governance"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Cloud Security and Authorization Policy establishes the organizational framework for providing cloud services to U.S. federal government agencies in accordance with the Federal Risk and Authorization Management Program (FedRAMP).

**Policy Objectives**:
- Ensure cloud service offerings meet federal security requirements
- Maintain continuous authorization through ongoing monitoring
- Protect federal data according to FISMA requirements
- Support agency authorization decisions

### 1.2 Scope

This policy applies to:
- All cloud service offerings (CSOs) provided to federal agencies
- Personnel involved in service delivery and security
- Systems, networks, and infrastructure supporting CSOs
- Third-party services integrated into the offering

### 1.3 Regulatory Alignment

This policy is architected to meet:
- FedRAMP Authorization Requirements
- FISMA (Federal Information Security Modernization Act)
- NIST SP 800-53 Security Controls
- OMB Circular A-130`,
      isRequired: true,
    },
    {
      heading: "2. Authorization Governance",
      content: `## Authorization Governance

### 2.1 Executive Accountability

| Role | FedRAMP Responsibilities |
|------|-------------------------|
| CEO | Overall program accountability |
| CISO | Security program leadership |
| Authorizing Official Designee | Authorization decision support |
| Compliance Director | FedRAMP program management |
| Security Operations Manager | Continuous monitoring execution |

### 2.2 Authorization Paths

**Agency Authorization (ATO)**:
- Single agency sponsors authorization
- Leveraged by other agencies
- Agency-specific requirements addressed

**JAB Authorization (P-ATO)**:
- Joint Authorization Board review
- Provisional authorization issued
- Agencies accept P-ATO with minimal delta assessment

### 2.3 Impact Level Commitment

This organization commits to maintaining authorization at:
- [ ] FedRAMP Low
- [ ] FedRAMP Moderate
- [ ] FedRAMP High

Based on the sensitivity of federal data processed.`,
      isRequired: true,
    },
    {
      heading: "3. Security Control Framework",
      content: `## Security Control Framework

### 3.1 NIST SP 800-53 Implementation

Security controls are implemented according to FedRAMP baselines:

| Impact Level | Control Families | Total Controls |
|--------------|------------------|----------------|
| Low | 17 families | ~125 controls |
| Moderate | 17 families | ~325 controls |
| High | 17 families | ~421 controls |

### 3.2 Control Categories

**Management Controls**: Risk assessment, planning, authorization
**Operational Controls**: Personnel, physical, contingency
**Technical Controls**: Access control, audit, system protection

### 3.3 Control Inheritance

Controls may be:
- **Fully Inherited**: From underlying service (IaaS/PaaS)
- **Shared**: Responsibility split with customer
- **CSP Responsible**: Fully implemented by this organization`,
      isRequired: true,
    },
    {
      heading: "4. Authorization Maintenance",
      content: `## Authorization Maintenance

### 4.1 Continuous Monitoring Requirements

**Monthly Activities**:
- Vulnerability scanning
- POA&M updates
- Security metric reporting

**Annual Activities**:
- Penetration testing
- Security assessment
- Authorization renewal

### 4.2 Significant Change Management

Changes requiring notification:
- New interconnections
- Major version upgrades
- Security control changes
- Data flow modifications

### 4.3 Incident Reporting

Federal incident notification requirements:
- US-CERT notification within 1 hour for critical
- Agency notification per ATO terms
- FedRAMP PMO notification for security events`,
      isRequired: true,
    },
    {
      heading: "5. Policy Governance",
      content: `## Policy Governance

### 5.1 Review Cycle

This policy reviewed annually or upon:
- FedRAMP baseline updates
- Significant regulatory changes
- Authorization boundary changes

### 5.2 Related Documents

- SSP Development Standards
- Continuous Monitoring Standards
- POA&M Management Procedure
- Evidence Collection Procedure

**Classification**: CUI - FedRAMP Sensitive`,
      isRequired: true,
    },
  ],
};

const fedRAMPSSPStandardTemplate: PolicyHierarchyTemplate = {
  id: "fedramp-ssp-standard-001",
  name: "System Security Plan Development Standards",
  description:
    "Mandatory standards for developing and maintaining the System Security Plan (SSP) required for FedRAMP authorization, including control documentation, architecture descriptions, and boundary definitions.",
  category: "FedRAMP Compliance",
  framework: "FedRAMP",
  templateType: "standard",
  tags: ["fedramp", "ssp", "system security plan", "documentation", "controls"],
  sections: [
    {
      heading: "1. SSP Structure Requirements",
      content: `## SSP Structure Requirements

### 1.1 Mandatory Sections

The SSP MUST include:
1. System identification and categorization
2. System description and architecture
3. Authorization boundary definition
4. Security control implementation statements
5. Interconnection descriptions
6. Laws and regulations applicable

### 1.2 Template Compliance

- Use FedRAMP SSP template (current version)
- All required fields populated
- No placeholder text in final submission`,
      isRequired: true,
    },
    {
      heading: "2. Control Documentation Standards",
      content: `## Control Documentation Standards

### 2.1 Implementation Statement Requirements

Each control documentation MUST include:
- **Implementation Status**: Implemented, Partially Implemented, Planned, N/A
- **Responsible Role**: Who implements the control
- **Implementation Description**: How the control is implemented
- **Inherited/Shared Designation**: Control responsibility allocation

### 2.2 Evidence Mapping

Each control implementation must reference:
- Policy or procedure document
- Technical configuration evidence
- Audit log samples
- Screenshot or configuration output`,
      isRequired: true,
    },
    {
      heading: "3. Architecture Documentation",
      content: `## Architecture Documentation

### 3.1 Required Diagrams

- Authorization boundary diagram
- Network architecture diagram
- Data flow diagram
- System interconnection diagram

### 3.2 Diagram Standards

All diagrams must:
- Show clear authorization boundary
- Identify all components
- Label data flows
- Include legend
- Be version controlled`,
      isRequired: true,
    },
    {
      heading: "4. Version Control",
      content: `## Version Control

### 4.1 SSP Versioning

- Major version for significant changes
- Minor version for control updates
- All versions retained for audit
- Change log maintained

### 4.2 Review Requirements

| Reviewer | Frequency | Focus Area |
|----------|-----------|------------|
| ISSO | Monthly | Control accuracy |
| ISSM | Quarterly | Overall completeness |
| 3PAO | Annual | Assessment readiness |`,
      isRequired: true,
    },
  ],
};

const fedRAMPConMonStandardTemplate: PolicyHierarchyTemplate = {
  id: "fedramp-conmon-standard-001",
  name: "Continuous Monitoring Standards",
  description:
    "Mandatory standards for FedRAMP continuous monitoring activities including vulnerability management, POA&M tracking, and security metric reporting to maintain authorization.",
  category: "FedRAMP Compliance",
  framework: "FedRAMP",
  templateType: "standard",
  tags: ["fedramp", "continuous monitoring", "conmon", "vulnerability", "poam"],
  sections: [
    {
      heading: "1. Monitoring Requirements",
      content: `## Monitoring Requirements

### 1.1 Monthly Deliverables

| Deliverable | Due Date | Recipient |
|-------------|----------|-----------|
| Vulnerability scan results | 5th of month | JAB/Agency |
| POA&M updates | 5th of month | JAB/Agency |
| Inventory updates | 5th of month | JAB/Agency |

### 1.2 Scanning Standards

- Operating system scans: Weekly
- Database scans: Monthly
- Web application scans: Monthly
- Container scans: Per deployment`,
      isRequired: true,
    },
    {
      heading: "2. Vulnerability Management",
      content: `## Vulnerability Management

### 2.1 Remediation Timelines

| Severity | Remediation SLA |
|----------|-----------------|
| Critical | 15 days |
| High | 30 days |
| Moderate | 90 days |
| Low | 180 days |

### 2.2 Deviation Requests

When SLA cannot be met:
1. Document business justification
2. Identify compensating controls
3. Submit deviation request to AO
4. Track approved deviations`,
      isRequired: true,
    },
    {
      heading: "3. Reporting Standards",
      content: `## Reporting Standards

### 3.1 Monthly Security Reports

Include:
- Vulnerability trending
- Remediation progress
- Significant changes
- Incident summary
- Metric performance

### 3.2 Annual Assessment

- Full security assessment by 3PAO
- Penetration testing
- Control effectiveness evaluation
- Authorization renewal package`,
      isRequired: true,
    },
  ],
};

const fedRAMPPOAMProcedureTemplate: PolicyHierarchyTemplate = {
  id: "fedramp-poam-procedure-001",
  name: "POA&M Management Procedure",
  description:
    "Step-by-step procedure for creating, tracking, and closing Plan of Action and Milestones (POA&M) items required for FedRAMP continuous monitoring.",
  category: "FedRAMP Compliance",
  framework: "FedRAMP",
  templateType: "procedure",
  tags: ["fedramp", "poam", "remediation", "tracking", "procedure"],
  sections: [
    {
      heading: "1. POA&M Creation",
      content: `## POA&M Creation

### Step 1: Identify Finding Source

Document the source:
- Security assessment (3PAO)
- Vulnerability scan
- Penetration test
- Continuous monitoring
- Incident response

### Step 2: Document Finding Details

Complete POA&M entry:
- Unique identifier
- Weakness description
- Affected controls
- Risk level (High/Moderate/Low)
- Point of contact`,
      isRequired: true,
    },
    {
      heading: "2. Remediation Planning",
      content: `## Remediation Planning

### Step 3: Define Remediation Actions

Document:
- Specific remediation steps
- Resources required
- Scheduled completion date
- Milestones for complex items

### Step 4: Obtain Approvals

- Technical lead review
- ISSO approval
- ISSM authorization for timeline extensions`,
      isRequired: true,
    },
    {
      heading: "3. Tracking and Closure",
      content: `## Tracking and Closure

### Step 5: Monitor Progress

Weekly:
- Update completion percentage
- Document milestone achievements
- Identify blockers
- Escalate as needed

### Step 6: Close POA&M

Upon completion:
1. Document remediation evidence
2. Verify effectiveness
3. Obtain ISSO sign-off
4. Update status to closed
5. Include in monthly report`,
      isRequired: true,
    },
  ],
};

const fedRAMPEvidenceProcedureTemplate: PolicyHierarchyTemplate = {
  id: "fedramp-evidence-procedure-001",
  name: "Evidence Collection Procedure",
  description:
    "Step-by-step procedure for collecting, organizing, and presenting security control evidence for FedRAMP assessment and continuous monitoring.",
  category: "FedRAMP Compliance",
  framework: "FedRAMP",
  templateType: "procedure",
  tags: ["fedramp", "evidence", "documentation", "assessment", "procedure"],
  sections: [
    {
      heading: "1. Evidence Requirements",
      content: `## Evidence Requirements

### Step 1: Identify Required Evidence

For each control, determine:
- Policy/procedure documentation
- Technical configuration evidence
- Audit log samples
- Interview notes (if applicable)

### Step 2: Define Collection Schedule

| Evidence Type | Collection Frequency |
|---------------|---------------------|
| Configuration screenshots | Per assessment |
| Audit logs | Monthly/per assessment |
| Policy documents | Annually or upon change |`,
      isRequired: true,
    },
    {
      heading: "2. Collection Process",
      content: `## Collection Process

### Step 3: Gather Evidence

Best practices:
- Capture full screen with date/time visible
- Include system name/identifier
- Redact sensitive data appropriately
- Use consistent naming conventions

### Step 4: Validate Evidence

Ensure evidence:
- Matches control requirement
- Is within assessment period
- Contains required data elements
- Is legible and complete`,
      isRequired: true,
    },
    {
      heading: "3. Organization and Storage",
      content: `## Organization and Storage

### Step 5: Organize Evidence

Structure evidence repository:
- By control family
- By control number
- With clear file naming

### Step 6: Maintain Evidence

- Retain for assessment period + 3 years
- Version control applied
- Access restricted to authorized personnel
- Backup regularly`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// CMMC 2.0 - CYBERSECURITY MATURITY MODEL CERTIFICATION
// ============================================================================

const cmmcPolicyTemplate: PolicyHierarchyTemplate = {
  id: "cmmc-cui-protection-policy-001",
  name: "Controlled Unclassified Information Protection Policy",
  description:
    "High-level governance document establishing the organizational framework for protecting Controlled Unclassified Information (CUI) in accordance with CMMC 2.0 requirements for defense contractors. This sample template is architected to meet DoD cybersecurity requirements.",
  category: "CMMC 2.0 Compliance",
  framework: "CMMC 2.0",
  templateType: "policy",
  tags: ["cmmc", "cui", "dfars", "nist 800-171", "defense", "cybersecurity"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Controlled Unclassified Information (CUI) Protection Policy establishes the organizational framework for protecting CUI in accordance with the Cybersecurity Maturity Model Certification (CMMC) 2.0 requirements.

**Policy Objectives**:
- Protect CUI throughout its lifecycle
- Ensure compliance with DFARS 252.204-7012
- Achieve and maintain CMMC certification
- Support DoD contract requirements

### 1.2 Scope

This policy applies to:
- All CUI received from or created for DoD contracts
- Systems processing, storing, or transmitting CUI
- Personnel with access to CUI
- Subcontractors handling CUI

### 1.3 Regulatory Alignment

This policy is architected to meet:
- CMMC 2.0 (Level 1, 2, or 3 as applicable)
- NIST SP 800-171 Rev 2
- DFARS 252.204-7012
- 32 CFR Part 2002 (CUI Program)`,
      isRequired: true,
    },
    {
      heading: "2. CMMC Level Commitment",
      content: `## CMMC Level Commitment

### 2.1 Certification Target

This organization commits to achieving:
- [ ] Level 1: Foundational (17 practices)
- [ ] Level 2: Advanced (110 practices)
- [ ] Level 3: Expert (110+ practices)

### 2.2 Assessment Approach

| Level | Assessment Type | Frequency |
|-------|-----------------|-----------|
| Level 1 | Self-Assessment | Annual |
| Level 2 | C3PAO Assessment | Triennial |
| Level 3 | Government-Led | Triennial |

### 2.3 Accountability Structure

| Role | CMMC Responsibilities |
|------|----------------------|
| Executive Sponsor | Certification commitment |
| CISO | Security program oversight |
| CUI Program Manager | Day-to-day CUI protection |
| IT Security | Technical control implementation |
| Contracts | DFARS clause compliance |`,
      isRequired: true,
    },
    {
      heading: "3. CUI Protection Requirements",
      content: `## CUI Protection Requirements

### 3.1 CUI Identification

CUI must be:
- Marked according to CUI Registry categories
- Tracked in asset inventory
- Classified by sensitivity level
- Protected based on handling requirements

### 3.2 CUI Handling Requirements

**Storage**: Encrypted at rest (FIPS 140-2 validated)
**Transmission**: Encrypted in transit (TLS 1.2+)
**Access**: Role-based, need-to-know
**Disposal**: NIST SP 800-88 compliant

### 3.3 CUI Boundary Definition

The CUI enclave includes:
- Identified systems in System Security Plan
- Network segments with CUI access
- Personnel with CUI clearance
- Physical locations storing CUI`,
      isRequired: true,
    },
    {
      heading: "4. Compliance Monitoring",
      content: `## Compliance Monitoring

### 4.1 Continuous Monitoring

- Monthly vulnerability assessments
- Quarterly access reviews
- Annual security assessments
- POA&M tracking for gaps

### 4.2 Assessment Preparation

Maintain readiness through:
- Updated System Security Plan
- Current POA&M with remediation progress
- Evidence repository for all practices
- Personnel training records

### 4.3 Incident Reporting

DoD incident reporting requirements:
- Cyber incidents reported within 72 hours
- DIBNet reporting for covered incidents
- Evidence preservation for 90 days`,
      isRequired: true,
    },
    {
      heading: "5. Policy Governance",
      content: `## Policy Governance

### 5.1 Review and Update

Reviewed annually or upon:
- CMMC framework updates
- Contract requirement changes
- Assessment findings

### 5.2 Related Documents

- Access Control Standards
- Incident Response Standards
- CUI Handling Procedure
- Security Assessment Procedure`,
      isRequired: true,
    },
  ],
};

const cmmcAccessControlStandardTemplate: PolicyHierarchyTemplate = {
  id: "cmmc-access-control-standard-001",
  name: "Access Control Standards",
  description:
    "Mandatory standards for access control practices required for CMMC 2.0 certification, aligned with NIST SP 800-171 Access Control family requirements.",
  category: "CMMC 2.0 Compliance",
  framework: "CMMC 2.0",
  templateType: "standard",
  tags: ["cmmc", "access control", "nist 800-171", "authentication", "authorization"],
  sections: [
    {
      heading: "1. Access Control Practices",
      content: `## Access Control Practices

### 1.1 CMMC Access Control Requirements

| Practice ID | Requirement | Level |
|-------------|-------------|-------|
| AC.L1-3.1.1 | Limit system access to authorized users | L1 |
| AC.L1-3.1.2 | Limit system access to authorized processes | L1 |
| AC.L2-3.1.3 | Control flow of CUI | L2 |
| AC.L2-3.1.5 | Employ principle of least privilege | L2 |
| AC.L2-3.1.7 | Prevent non-privileged users from executing privileged functions | L2 |

### 1.2 Authentication Standards

**Password Requirements**:
- Minimum 14 characters
- Complexity requirements enforced
- Changed every 60 days
- No reuse of last 24 passwords

**Multi-Factor Authentication**:
- Required for all CUI system access
- Required for remote access
- Required for privileged accounts`,
      isRequired: true,
    },
    {
      heading: "2. Account Management",
      content: `## Account Management

### 2.1 Account Provisioning

1. Access request submitted with justification
2. Manager approval documented
3. Security review for CUI access
4. Account created with minimum necessary access
5. User acknowledges acceptable use

### 2.2 Account Review

| Review Type | Frequency | Reviewer |
|-------------|-----------|----------|
| User access | Quarterly | System owner |
| Privileged access | Monthly | Security team |
| Service accounts | Quarterly | IT operations |

### 2.3 Account Termination

Upon separation:
- Disable within 24 hours of notification
- Remove from all CUI systems
- Retrieve authentication credentials
- Document termination`,
      isRequired: true,
    },
    {
      heading: "3. Remote Access",
      content: `## Remote Access

### 3.1 Remote Access Requirements

- VPN required for all remote CUI access
- FIPS 140-2 validated encryption
- Multi-factor authentication enforced
- Session timeout after 30 minutes inactivity

### 3.2 Remote Access Monitoring

- All remote sessions logged
- Failed attempts trigger alerts
- Geographic anomalies investigated`,
      isRequired: true,
    },
  ],
};

const cmmcIncidentResponseStandardTemplate: PolicyHierarchyTemplate = {
  id: "cmmc-incident-response-standard-001",
  name: "Incident Response Standards",
  description:
    "Mandatory standards for incident response capabilities required for CMMC 2.0 certification, including detection, reporting, and recovery requirements for CUI-related incidents.",
  category: "CMMC 2.0 Compliance",
  framework: "CMMC 2.0",
  templateType: "standard",
  tags: ["cmmc", "incident response", "nist 800-171", "cyber incident", "dibnet"],
  sections: [
    {
      heading: "1. Incident Response Capability",
      content: `## Incident Response Capability

### 1.1 CMMC Incident Response Requirements

| Practice ID | Requirement | Level |
|-------------|-------------|-------|
| IR.L2-3.6.1 | Establish incident handling capability | L2 |
| IR.L2-3.6.2 | Track, document, report incidents | L2 |
| IR.L2-3.6.3 | Test incident response capability | L2 |

### 1.2 Incident Response Team

- Designated incident commander
- Technical response personnel
- Legal/compliance advisor
- Communications lead
- External forensics (on retainer)`,
      isRequired: true,
    },
    {
      heading: "2. DoD Reporting Requirements",
      content: `## DoD Reporting Requirements

### 2.1 Cyber Incident Reporting

Per DFARS 252.204-7012:
- Report cyber incidents within 72 hours
- Submit via DIBNet portal
- Preserve evidence for 90 days
- Support DoD damage assessment

### 2.2 Reportable Incidents

Report if CUI was:
- Potentially exfiltrated
- Potentially modified
- Subject to unauthorized access
- Affected by malicious software`,
      isRequired: true,
    },
    {
      heading: "3. Incident Response Testing",
      content: `## Incident Response Testing

### 3.1 Testing Requirements

- Annual tabletop exercise
- Response plan review after each incident
- Update procedures based on lessons learned

### 3.2 Test Scenarios

Include scenarios for:
- Ransomware affecting CUI systems
- Insider threat
- Supply chain compromise
- Data exfiltration detection`,
      isRequired: true,
    },
  ],
};

const cmmcCUIHandlingProcedureTemplate: PolicyHierarchyTemplate = {
  id: "cmmc-cui-handling-procedure-001",
  name: "CUI Handling Procedure",
  description:
    "Step-by-step procedure for the proper handling, marking, storage, transmission, and destruction of Controlled Unclassified Information under CMMC requirements.",
  category: "CMMC 2.0 Compliance",
  framework: "CMMC 2.0",
  templateType: "procedure",
  tags: ["cmmc", "cui", "handling", "marking", "destruction", "procedure"],
  sections: [
    {
      heading: "1. CUI Identification",
      content: `## CUI Identification

### Step 1: Determine if Information is CUI

Review against:
- Contract language identifying CUI
- CUI Registry categories
- Markings on received information

### Step 2: Classify CUI Category

Document:
- CUI category (e.g., CTI, ITAR)
- Handling requirements
- Dissemination controls`,
      isRequired: true,
    },
    {
      heading: "2. CUI Marking",
      content: `## CUI Marking

### Step 3: Apply CUI Markings

**Banner Marking**: "CUI" or "CONTROLLED"
**Category Marking**: Specific category if required
**Portion Marking**: Mark individual paragraphs (if applicable)

### Step 4: Mark Derived Documents

When creating new documents from CUI:
1. Apply appropriate CUI markings
2. Reference source documents
3. Apply any additional controls from source`,
      isRequired: true,
    },
    {
      heading: "3. CUI Storage and Transmission",
      content: `## CUI Storage and Transmission

### Step 5: Store CUI Properly

- Electronic: Encrypted at rest (FIPS 140-2)
- Physical: Locked container when unattended
- Cloud: FedRAMP Moderate or equivalent

### Step 6: Transmit CUI Securely

- Email: Encrypted (S/MIME or TLS with FIPS)
- File transfer: SFTP or approved secure method
- Physical: Approved courier or registered mail`,
      isRequired: true,
    },
    {
      heading: "4. CUI Destruction",
      content: `## CUI Destruction

### Step 7: Destroy CUI When No Longer Needed

**Electronic Media**:
- Overwrite (NIST SP 800-88 Clear/Purge)
- Degauss
- Physical destruction

**Paper**:
- Cross-cut shredding
- Pulping
- Incineration

### Step 8: Document Destruction

Record:
- Date of destruction
- Method used
- Personnel performing destruction
- Verification signature`,
      isRequired: true,
    },
  ],
};

const cmmcSecurityAssessmentProcedureTemplate: PolicyHierarchyTemplate = {
  id: "cmmc-security-assessment-procedure-001",
  name: "Security Assessment Procedure",
  description:
    "Step-by-step procedure for conducting security assessments and preparing for CMMC certification assessment by a C3PAO.",
  category: "CMMC 2.0 Compliance",
  framework: "CMMC 2.0",
  templateType: "procedure",
  tags: ["cmmc", "assessment", "c3pao", "self-assessment", "procedure"],
  sections: [
    {
      heading: "1. Self-Assessment Preparation",
      content: `## Self-Assessment Preparation

### Step 1: Review CMMC Requirements

- Obtain current CMMC assessment guide
- Identify applicable practices for target level
- Map practices to existing controls

### Step 2: Conduct Gap Analysis

For each practice:
1. Document current implementation
2. Identify gaps
3. Develop remediation plan
4. Track in POA&M`,
      isRequired: true,
    },
    {
      heading: "2. Evidence Collection",
      content: `## Evidence Collection

### Step 3: Gather Evidence

For each practice, collect:
- Policy/procedure documentation
- Technical configuration evidence
- Audit logs and reports
- Training records

### Step 4: Organize Evidence Repository

Structure by:
- CMMC domain (AC, AT, AU, etc.)
- Practice number
- Evidence type`,
      isRequired: true,
    },
    {
      heading: "3. C3PAO Assessment Preparation",
      content: `## C3PAO Assessment Preparation

### Step 5: Select C3PAO

- Verify C3PAO accreditation
- Request references
- Negotiate timeline and scope
- Execute contract

### Step 6: Pre-Assessment Activities

- Provide SSP and POA&M
- Schedule interviews
- Prepare demonstration environments
- Brief assessment points of contact`,
      isRequired: true,
    },
    {
      heading: "4. Post-Assessment Activities",
      content: `## Post-Assessment Activities

### Step 7: Address Findings

- Review assessment report
- Develop remediation timeline
- Implement corrective actions
- Request verification if needed

### Step 8: Maintain Certification

- Annual self-assessment
- Continuous POA&M management
- Prepare for triennial assessment`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// HITRUST CSF - HEALTHCARE INFORMATION SECURITY
// ============================================================================

const hitrustPolicyTemplate: PolicyHierarchyTemplate = {
  id: "hitrust-healthcare-security-policy-001",
  name: "Healthcare Information Security Policy",
  description:
    "High-level governance document establishing the organizational framework for protecting healthcare information in accordance with HITRUST CSF requirements. This sample template is architected to meet healthcare industry security and compliance standards.",
  category: "HITRUST CSF Compliance",
  framework: "HITRUST CSF",
  templateType: "policy",
  tags: ["hitrust", "healthcare", "phi", "hipaa", "security", "governance"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Healthcare Information Security Policy establishes the organizational framework for protecting healthcare information, including Protected Health Information (PHI), in accordance with HITRUST CSF requirements.

**Policy Objectives**:
- Protect PHI and other sensitive healthcare data
- Ensure compliance with HIPAA Security Rule
- Achieve and maintain HITRUST CSF certification
- Support healthcare partner trust requirements

### 1.2 Scope

This policy applies to:
- All PHI created, received, maintained, or transmitted
- Information systems processing healthcare data
- Workforce members with access to PHI
- Business associates handling PHI

### 1.3 Regulatory Alignment

This policy is architected to meet:
- HITRUST CSF v11 (or current version)
- HIPAA Security Rule (45 CFR Part 164)
- HIPAA Privacy Rule requirements
- State healthcare privacy laws`,
      isRequired: true,
    },
    {
      heading: "2. Governance Structure",
      content: `## Governance Structure

### 2.1 Information Security Governance

| Role | HITRUST Responsibilities |
|------|-------------------------|
| Executive Sponsor | Program accountability, resource allocation |
| CISO | Security program leadership |
| Privacy Officer | PHI privacy oversight |
| Compliance Officer | Regulatory compliance management |
| HITRUST Program Manager | Certification program coordination |

### 2.2 HITRUST Certification Commitment

This organization commits to achieving:
- [ ] HITRUST e1 Assessment (1-year)
- [ ] HITRUST i1 Assessment (1-year)
- [ ] HITRUST r2 Assessment (2-year)

### 2.3 Assurance Level

Target assurance level based on:
- Risk factors and organizational complexity
- Regulatory requirements
- Business partner expectations`,
      isRequired: true,
    },
    {
      heading: "3. Control Framework",
      content: `## Control Framework

### 3.1 HITRUST CSF Structure

The framework is organized by:
- 14 Control Categories
- 49 Control Objectives
- 156 Control Specifications
- Multiple control requirements per specification

### 3.2 Control Categories

1. Information Protection Program
2. Endpoint Protection
3. Portable Media Security
4. Mobile Device Security
5. Wireless Security
6. Configuration Management
7. Vulnerability Management
8. Network Protection
9. Transmission Protection
10. Password Management
11. Access Control
12. Audit Logging and Monitoring
13. Education, Training, and Awareness
14. Third-Party Assurance

### 3.3 Implementation Levels

Controls are assessed at maturity levels:
- Policy: Documented policy exists
- Procedure: Procedures implement policy
- Implemented: Controls are deployed
- Measured: Effectiveness is monitored
- Managed: Continuous improvement`,
      isRequired: true,
    },
    {
      heading: "4. PHI Protection Requirements",
      content: `## PHI Protection Requirements

### 4.1 PHI Safeguards

**Administrative Safeguards**:
- Security management process
- Workforce security
- Information access management
- Security awareness training

**Physical Safeguards**:
- Facility access controls
- Workstation security
- Device and media controls

**Technical Safeguards**:
- Access control mechanisms
- Audit controls
- Integrity controls
- Transmission security

### 4.2 Encryption Requirements

| Data State | Encryption Standard |
|------------|---------------------|
| At rest | AES-256 |
| In transit | TLS 1.2+ |
| Backup media | AES-256 |`,
      isRequired: true,
    },
    {
      heading: "5. Policy Governance",
      content: `## Policy Governance

### 5.1 Review Cycle

Reviewed annually or upon:
- HITRUST CSF version updates
- Regulatory changes
- Assessment findings

### 5.2 Related Documents

- PHI Protection Standards
- Third-Party Risk Standards
- Risk Assessment Procedure
- Security Awareness Procedure`,
      isRequired: true,
    },
  ],
};

const hitrustPHIProtectionStandardTemplate: PolicyHierarchyTemplate = {
  id: "hitrust-phi-protection-standard-001",
  name: "PHI Protection Standards",
  description:
    "Mandatory standards for protecting Protected Health Information (PHI) in accordance with HITRUST CSF requirements and HIPAA Security Rule safeguards.",
  category: "HITRUST CSF Compliance",
  framework: "HITRUST CSF",
  templateType: "standard",
  tags: ["hitrust", "phi", "hipaa", "encryption", "access control"],
  sections: [
    {
      heading: "1. PHI Identification and Classification",
      content: `## PHI Identification and Classification

### 1.1 PHI Definition

Protected Health Information includes:
- Individually identifiable health information
- 18 HIPAA identifiers (names, dates, SSN, etc.)
- Health condition, treatment, or payment information

### 1.2 PHI Classification Levels

| Level | Description | Examples |
|-------|-------------|----------|
| Highly Sensitive | Psychotherapy, HIV, substance abuse | Mental health records |
| Sensitive | Standard medical records | Lab results, diagnoses |
| General | Appointment, billing information | Scheduling data |`,
      isRequired: true,
    },
    {
      heading: "2. Access Control Standards",
      content: `## Access Control Standards

### 2.1 Access Requirements

- Minimum necessary access principle
- Role-based access control (RBAC)
- Unique user identification
- Emergency access procedures documented

### 2.2 Authentication Standards

| Access Type | Authentication Required |
|-------------|------------------------|
| Standard PHI access | MFA required |
| Administrative access | MFA + privileged access management |
| Emergency access | Break-glass with audit |`,
      isRequired: true,
    },
    {
      heading: "3. Encryption and Transmission",
      content: `## Encryption and Transmission

### 3.1 Encryption Requirements

- PHI at rest: AES-256 encryption
- PHI in transit: TLS 1.2 or higher
- Key management: Secure key storage and rotation

### 3.2 Approved Transmission Methods

| Method | Requirement |
|--------|-------------|
| Email | Encrypted (TLS or S/MIME) |
| File transfer | SFTP or HTTPS |
| Messaging | Approved secure platforms |
| Fax | Secure fax or e-fax |`,
      isRequired: true,
    },
    {
      heading: "4. PHI Retention and Disposal",
      content: `## PHI Retention and Disposal

### 4.1 Retention Requirements

- Medical records: Per state law (typically 6-10 years)
- HIPAA documentation: 6 years
- Audit logs: Minimum 6 years

### 4.2 Disposal Standards

- Electronic: NIST SP 800-88 compliant
- Paper: Cross-cut shredding
- Certificate of destruction required`,
      isRequired: true,
    },
  ],
};

const hitrustThirdPartyStandardTemplate: PolicyHierarchyTemplate = {
  id: "hitrust-third-party-standard-001",
  name: "Third-Party Risk Management Standards",
  description:
    "Mandatory standards for managing third-party/business associate risks in accordance with HITRUST CSF third-party assurance requirements and HIPAA business associate obligations.",
  category: "HITRUST CSF Compliance",
  framework: "HITRUST CSF",
  templateType: "standard",
  tags: ["hitrust", "third-party", "business associate", "vendor risk", "tprm"],
  sections: [
    {
      heading: "1. Third-Party Classification",
      content: `## Third-Party Classification

### 1.1 Risk-Based Classification

| Tier | PHI Access | Assessment Depth |
|------|------------|------------------|
| Critical | Creates, maintains PHI | Full HITRUST assessment |
| High | Accesses PHI regularly | SOC 2 + questionnaire |
| Medium | Limited PHI access | Security questionnaire |
| Low | No PHI access | Standard due diligence |

### 1.2 Business Associate Identification

A Business Associate is any entity that:
- Creates, receives, maintains, or transmits PHI
- Performs functions involving PHI on our behalf
- Provides services involving PHI disclosure`,
      isRequired: true,
    },
    {
      heading: "2. Assessment Requirements",
      content: `## Assessment Requirements

### 2.1 Pre-Engagement Assessment

Before engaging vendor:
- Security questionnaire completion
- Reference checks
- Financial viability review
- Insurance verification

### 2.2 Acceptable Evidence

| Assessment Type | Acceptable For |
|-----------------|----------------|
| HITRUST r2 Certified | Critical, High tiers |
| SOC 2 Type II | High, Medium tiers |
| Security questionnaire | Medium, Low tiers |`,
      isRequired: true,
    },
    {
      heading: "3. Business Associate Agreements",
      content: `## Business Associate Agreements

### 3.1 BAA Requirements

All Business Associates MUST execute BAA containing:
- Permitted uses and disclosures
- Safeguard requirements
- Breach notification obligations
- Subcontractor flow-down
- Termination provisions

### 3.2 BAA Tracking

Maintain inventory of:
- All executed BAAs
- Renewal dates
- Amendment history
- Responsible contact`,
      isRequired: true,
    },
    {
      heading: "4. Ongoing Monitoring",
      content: `## Ongoing Monitoring

### 4.1 Periodic Reassessment

| Tier | Reassessment Frequency |
|------|----------------------|
| Critical | Annual |
| High | Annual |
| Medium | Biennial |
| Low | Triennial |

### 4.2 Incident Notification

BAA must require vendor to:
- Report security incidents within 24 hours
- Report breaches within 48 hours
- Cooperate with investigation
- Provide breach notification support`,
      isRequired: true,
    },
  ],
};

const hitrustRiskAssessmentProcedureTemplate: PolicyHierarchyTemplate = {
  id: "hitrust-risk-assessment-procedure-001",
  name: "Risk Assessment Procedure",
  description:
    "Step-by-step procedure for conducting information security and privacy risk assessments in accordance with HITRUST CSF and HIPAA requirements.",
  category: "HITRUST CSF Compliance",
  framework: "HITRUST CSF",
  templateType: "procedure",
  tags: ["hitrust", "risk assessment", "hipaa", "security", "procedure"],
  sections: [
    {
      heading: "1. Risk Assessment Planning",
      content: `## Risk Assessment Planning

### Step 1: Define Scope

Identify:
- Systems processing PHI
- Business processes involving PHI
- Third parties with PHI access
- Physical locations storing PHI

### Step 2: Establish Assessment Team

Assemble team including:
- Information Security
- Privacy/Compliance
- IT Operations
- Business process owners`,
      isRequired: true,
    },
    {
      heading: "2. Risk Identification",
      content: `## Risk Identification

### Step 3: Identify Threats

Common threats to PHI:
- Unauthorized access
- Ransomware/malware
- Insider threat
- Lost/stolen devices
- Vendor breaches

### Step 4: Identify Vulnerabilities

Assess:
- Technical vulnerabilities (scan results)
- Administrative weaknesses (policy gaps)
- Physical security gaps
- Training deficiencies`,
      isRequired: true,
    },
    {
      heading: "3. Risk Analysis and Evaluation",
      content: `## Risk Analysis and Evaluation

### Step 5: Determine Likelihood

| Likelihood | Description |
|------------|-------------|
| High | Expected to occur within 1 year |
| Medium | Could occur within 1-3 years |
| Low | Unlikely within 3 years |

### Step 6: Determine Impact

| Impact | Description |
|--------|-------------|
| High | Significant harm to patients, regulatory action |
| Medium | Moderate harm, corrective action required |
| Low | Minimal harm, no regulatory impact |

### Step 7: Calculate Risk Level

Risk = Likelihood × Impact
Document risk rating (High/Medium/Low)`,
      isRequired: true,
    },
    {
      heading: "4. Risk Treatment",
      content: `## Risk Treatment

### Step 8: Identify Treatment Options

- Mitigate: Implement controls
- Transfer: Insurance or contract
- Accept: Document acceptance
- Avoid: Eliminate activity

### Step 9: Document and Track

Create risk register entry:
- Risk description
- Current controls
- Residual risk level
- Treatment plan
- Owner and timeline

### Step 10: Report Findings

Present to:
- Information Security Committee
- Privacy Officer
- Executive leadership
- HIPAA Security Official`,
      isRequired: true,
    },
  ],
};

const hitrustSecurityAwarenessProcedureTemplate: PolicyHierarchyTemplate = {
  id: "hitrust-security-awareness-procedure-001",
  name: "Security Awareness Training Procedure",
  description:
    "Step-by-step procedure for implementing security awareness and training programs in accordance with HITRUST CSF and HIPAA training requirements.",
  category: "HITRUST CSF Compliance",
  framework: "HITRUST CSF",
  templateType: "procedure",
  tags: ["hitrust", "training", "security awareness", "hipaa", "procedure"],
  sections: [
    {
      heading: "1. Training Program Development",
      content: `## Training Program Development

### Step 1: Identify Training Requirements

HIPAA/HITRUST required topics:
- PHI handling and privacy
- Security awareness fundamentals
- Phishing and social engineering
- Incident reporting
- Mobile device security
- Password management

### Step 2: Define Training Audiences

| Audience | Training Level |
|----------|---------------|
| All workforce | General awareness |
| PHI handlers | Role-based PHI training |
| IT staff | Technical security training |
| Managers | Oversight responsibilities |`,
      isRequired: true,
    },
    {
      heading: "2. Training Delivery",
      content: `## Training Delivery

### Step 3: New Hire Training

- Complete within 30 days of hire
- Cover all required topics
- Document completion
- Include attestation

### Step 4: Annual Refresher Training

- All workforce annually
- Updated content for new threats
- Role-specific modules
- Completion tracked`,
      isRequired: true,
    },
    {
      heading: "3. Ongoing Awareness Activities",
      content: `## Ongoing Awareness Activities

### Step 5: Phishing Simulations

- Monthly simulated phishing tests
- Track click rates and reporting
- Targeted training for clickers
- Report metrics to leadership

### Step 6: Security Communications

Regular communications:
- Monthly security newsletters
- Alert notifications for threats
- Policy reminder communications
- Security tips and best practices`,
      isRequired: true,
    },
    {
      heading: "4. Documentation and Tracking",
      content: `## Documentation and Tracking

### Step 7: Maintain Training Records

Record for each trainee:
- Training completed
- Completion date
- Assessment scores
- Attestation

### Step 8: Report Compliance

Produce reports showing:
- Completion rates by department
- Outstanding training
- Phishing test results
- Training effectiveness metrics`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// NERC CIP - CRITICAL INFRASTRUCTURE PROTECTION
// ============================================================================

const nercCIPPolicyTemplate: PolicyHierarchyTemplate = {
  id: "nerc-cip-critical-infrastructure-policy-001",
  name: "Critical Infrastructure Protection Policy",
  description:
    "High-level governance document establishing the organizational framework for protecting Bulk Electric System (BES) Cyber Systems in accordance with NERC CIP requirements. This sample template is architected to meet mandatory reliability standards for the energy sector.",
  category: "NERC CIP Compliance",
  framework: "NERC CIP",
  templateType: "policy",
  tags: ["nerc cip", "critical infrastructure", "bes", "cyber security", "energy", "reliability"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Critical Infrastructure Protection Policy establishes the organizational framework for protecting BES Cyber Systems in accordance with NERC Critical Infrastructure Protection (CIP) reliability standards.

**Policy Objectives**:
- Ensure reliable operation of the Bulk Electric System
- Protect BES Cyber Systems from compromise
- Maintain compliance with mandatory NERC CIP standards
- Support energy sector security objectives

### 1.2 Scope

This policy applies to:
- All BES Cyber Systems and associated assets
- Electronic Security Perimeters (ESP)
- Physical Security Perimeters (PSP)
- Personnel with access to BES Cyber Systems
- Vendors and contractors accessing critical systems

### 1.3 Regulatory Alignment

This policy is architected to meet:
- NERC CIP-002 through CIP-014
- Regional Entity requirements
- FERC Order 706 and subsequent orders
- Applicable state regulatory requirements`,
      isRequired: true,
    },
    {
      heading: "2. Governance Structure",
      content: `## Governance Structure

### 2.1 Accountability Structure

| Role | NERC CIP Responsibilities |
|------|--------------------------|
| Senior Manager (CIP-003) | Overall accountability, policy approval |
| CIP Compliance Officer | Program management, audit liaison |
| CISO | Cyber security program oversight |
| Control Center Manager | BES Cyber System operations |
| Physical Security Manager | PSP protection |

### 2.2 CIP Senior Manager Designation

The designated CIP Senior Manager:
- Has overall responsibility for CIP compliance
- Authorizes CIP-related policies and exceptions
- Receives regular compliance status reports
- Reviewed annually and upon organizational changes

### 2.3 Delegation of Authority

The CIP Senior Manager may delegate specific duties to:
- Document delegations in writing
- Identify delegate by name or title
- Specify scope of delegation
- Maintain delegation records`,
      isRequired: true,
    },
    {
      heading: "3. BES Cyber System Identification",
      content: `## BES Cyber System Identification

### 3.1 Classification Framework

| Impact Level | Criteria | CIP Standards |
|--------------|----------|---------------|
| High | Control centers, large generation | Full CIP-003-8 through CIP-014-3 |
| Medium | Transmission substations, medium gen | Full CIP suite |
| Low | Smaller assets | CIP-003-8 R2 |

### 3.2 Identification Process

1. Identify BES assets (CIP-002)
2. Determine applicable criteria
3. Assign impact rating
4. Identify associated BES Cyber Systems
5. Categorize as BES Cyber System or EACMS/PACS

### 3.3 Annual Review

BES Cyber Asset inventory reviewed:
- At least annually (within 15 months)
- Upon significant system changes
- After commissioning new assets`,
      isRequired: true,
    },
    {
      heading: "4. Security Program Requirements",
      content: `## Security Program Requirements

### 4.1 Cyber Security Plan Elements

The CIP program includes:
- Personnel and training (CIP-004)
- Electronic security perimeters (CIP-005)
- Physical security (CIP-006)
- System security management (CIP-007)
- Incident reporting (CIP-008)
- Recovery plans (CIP-009)
- Configuration management (CIP-010)
- Information protection (CIP-011)

### 4.2 Compliance Monitoring

- Internal compliance assessments
- Evidence retention (3 years minimum)
- Audit preparation and response
- Self-reporting of violations`,
      isRequired: true,
    },
    {
      heading: "5. Policy Governance",
      content: `## Policy Governance

### 5.1 Review and Approval

This policy reviewed:
- At least annually
- Upon significant standard changes
- Upon organizational changes
- Approved by CIP Senior Manager

### 5.2 Related Documents

- BES Cyber System Standards
- Physical Security Standards
- Configuration Management Procedure
- Personnel Risk Assessment Procedure`,
      isRequired: true,
    },
  ],
};

const nercCIPBCSStandardTemplate: PolicyHierarchyTemplate = {
  id: "nerc-cip-bcs-standard-001",
  name: "BES Cyber System Security Standards",
  description:
    "Mandatory standards for securing BES Cyber Systems including access management, security patch management, and malicious code prevention in accordance with NERC CIP requirements.",
  category: "NERC CIP Compliance",
  framework: "NERC CIP",
  templateType: "standard",
  tags: ["nerc cip", "bes cyber system", "access control", "patch management", "security"],
  sections: [
    {
      heading: "1. Access Management (CIP-004/CIP-007)",
      content: `## Access Management

### 1.1 Electronic Access Requirements

**Provisioning**:
- Access based on business need
- Authorization documented
- Personnel risk assessment completed
- Training completed before access

**Access Review**:
- Quarterly review of access lists
- Review within 7 days of termination
- Transfer reviews within 30 days

### 1.2 Authentication Standards

| Access Type | Authentication |
|-------------|---------------|
| Interactive access | Individual accounts, complex passwords |
| Shared accounts | Documented, access log review |
| Remote access | Multi-factor required |`,
      isRequired: true,
    },
    {
      heading: "2. Security Patch Management (CIP-007)",
      content: `## Security Patch Management

### 2.1 Patch Identification

- Monitor vendor announcements
- Track security vulnerabilities
- Identify applicable patches
- Assess patch applicability

### 2.2 Patch Timelines

| Patch Source | Evaluation Timeline |
|--------------|---------------------|
| Vendor security patch | Within 35 days |
| Other sources | Within 35 days |
| Mitigation if not applied | Documented plan |`,
      isRequired: true,
    },
    {
      heading: "3. Malicious Code Prevention (CIP-007)",
      content: `## Malicious Code Prevention

### 3.1 Antivirus/Antimalware

- Deploy on all applicable systems
- Signatures updated per vendor recommendations
- Detect and respond to malware events

### 3.2 Application Whitelisting

For systems where traditional AV not suitable:
- Implement application whitelisting
- Review allowed applications
- Document exceptions`,
      isRequired: true,
    },
    {
      heading: "4. Security Event Monitoring (CIP-007)",
      content: `## Security Event Monitoring

### 4.1 Logging Requirements

Log the following:
- Authentication attempts (success/failure)
- Account management events
- Security-relevant configuration changes
- Physical access events

### 4.2 Log Review and Retention

| Requirement | Standard |
|-------------|----------|
| Review frequency | At least every 15 days |
| Retention period | 90 days online |
| Long-term retention | Per evidence requirements |`,
      isRequired: true,
    },
  ],
};

const nercCIPPhysicalSecurityStandardTemplate: PolicyHierarchyTemplate = {
  id: "nerc-cip-physical-security-standard-001",
  name: "Physical Security Standards",
  description:
    "Mandatory standards for physical security of BES Cyber Systems including Physical Security Perimeter requirements, access control, and monitoring in accordance with NERC CIP-006 and CIP-014.",
  category: "NERC CIP Compliance",
  framework: "NERC CIP",
  templateType: "standard",
  tags: ["nerc cip", "physical security", "psp", "access control", "monitoring"],
  sections: [
    {
      heading: "1. Physical Security Perimeter (CIP-006)",
      content: `## Physical Security Perimeter

### 1.1 PSP Requirements

Each Physical Security Perimeter shall:
- Completely surround BES Cyber Assets
- Utilize at least one physical access point
- Be monitored for unauthorized access
- Include visitor escort requirements

### 1.2 PSP Access Points

| Access Type | Control Method |
|-------------|----------------|
| Personnel entry | Card access + PIN or biometric |
| Vehicle access | Controlled gate with authorization |
| Emergency access | Documented procedure |`,
      isRequired: true,
    },
    {
      heading: "2. Physical Access Control (CIP-006)",
      content: `## Physical Access Control

### 2.1 Authorization Requirements

Physical access granted when:
- Personnel risk assessment completed
- Training requirements met
- Business need documented
- Authorized by appropriate personnel

### 2.2 Access Monitoring

- All access attempts logged
- Failed attempts investigated
- Access logs reviewed at least monthly
- Logs retained per CIP requirements`,
      isRequired: true,
    },
    {
      heading: "3. Visitor Management (CIP-006)",
      content: `## Visitor Management

### 3.1 Visitor Control

All visitors to PSP areas:
- Logged in and out
- Continuously escorted
- Issued visible identification
- Briefed on security requirements

### 3.2 Visitor Log Requirements

Record:
- Visitor name and organization
- Date and time of entry/exit
- Escort name
- Reason for visit`,
      isRequired: true,
    },
    {
      heading: "4. Physical Security Monitoring (CIP-014)",
      content: `## Physical Security Monitoring

### 4.1 CIP-014 Applicability

For transmission stations meeting CIP-014 criteria:
- Risk assessment required
- Physical security plan developed
- Third-party review of plan
- Implementation within timelines

### 4.2 Security Monitoring

- 24/7 monitoring capability
- Alarm response procedures
- Coordination with law enforcement
- Annual evaluation of effectiveness`,
      isRequired: true,
    },
  ],
};

const nercCIPConfigMgmtProcedureTemplate: PolicyHierarchyTemplate = {
  id: "nerc-cip-config-mgmt-procedure-001",
  name: "Configuration Management Procedure",
  description:
    "Step-by-step procedure for managing baseline configurations and changes to BES Cyber Systems in accordance with NERC CIP-010 requirements.",
  category: "NERC CIP Compliance",
  framework: "NERC CIP",
  templateType: "procedure",
  tags: ["nerc cip", "configuration management", "baseline", "change control", "procedure"],
  sections: [
    {
      heading: "1. Baseline Configuration",
      content: `## Baseline Configuration

### Step 1: Establish Baseline

For each BES Cyber System, document:
- Operating system/firmware version
- Commercially available software
- Custom software
- Logical network accessible ports
- Security patches applied

### Step 2: Maintain Baseline Inventory

- Update within 30 days of changes
- Review at least every 15 months
- Store in secure repository`,
      isRequired: true,
    },
    {
      heading: "2. Change Management",
      content: `## Change Management

### Step 3: Change Request

Before making changes:
1. Submit change request
2. Document business justification
3. Identify cybersecurity impact
4. Test in non-production (where possible)

### Step 4: Change Authorization

- Obtain required approvals
- Schedule change window
- Notify affected personnel
- Prepare rollback procedures

### Step 5: Implement Change

- Follow approved procedures
- Document actual changes made
- Update baseline configuration
- Verify successful implementation`,
      isRequired: true,
    },
    {
      heading: "3. Vulnerability Assessment",
      content: `## Vulnerability Assessment

### Step 6: Conduct Assessment

At least every 15 months:
- Perform vulnerability assessment
- Document findings
- Prioritize remediation
- Track in action plan

### Step 7: Address Findings

- Develop remediation plan
- Implement mitigations
- Document exceptions
- Verify remediation effectiveness`,
      isRequired: true,
    },
    {
      heading: "4. Documentation",
      content: `## Documentation

### Step 8: Maintain Evidence

Retain documentation for:
- Baseline configurations
- Change requests and approvals
- Vulnerability assessments
- Remediation actions

### Step 9: Audit Preparation

Ensure ready access to:
- Current baselines
- 3 years of change records
- Assessment reports
- Action plan status`,
      isRequired: true,
    },
  ],
};

const nercCIPPRAProcedureTemplate: PolicyHierarchyTemplate = {
  id: "nerc-cip-pra-procedure-001",
  name: "Personnel Risk Assessment Procedure",
  description:
    "Step-by-step procedure for conducting personnel risk assessments for individuals with access to BES Cyber Systems in accordance with NERC CIP-004 requirements.",
  category: "NERC CIP Compliance",
  framework: "NERC CIP",
  templateType: "procedure",
  tags: ["nerc cip", "personnel risk assessment", "pra", "background check", "procedure"],
  sections: [
    {
      heading: "1. PRA Initiation",
      content: `## PRA Initiation

### Step 1: Identify PRA Requirements

PRA required for personnel with:
- Unescorted physical access to PSP
- Electronic access to BES Cyber Systems
- Access to designated storage locations

### Step 2: Initiate Background Investigation

Elements required:
- Identity verification
- 7-year criminal history
- Current residence and prior addresses`,
      isRequired: true,
    },
    {
      heading: "2. Evaluation Process",
      content: `## Evaluation Process

### Step 3: Review Results

Evaluate findings for:
- Felony convictions
- Violent crimes
- Crimes of dishonesty
- Drug-related offenses

### Step 4: Make Access Decision

- Document evaluation criteria
- Apply consistently
- Obtain management approval
- Communicate decision`,
      isRequired: true,
    },
    {
      heading: "3. Ongoing Verification",
      content: `## Ongoing Verification

### Step 5: Periodic Reassessment

- PRA valid for 7 years
- Re-initiate before expiration
- Track expiration dates
- Maintain access during renewal

### Step 6: Handle Adverse Information

If adverse information received:
- Assess risk to BES
- Consider access revocation
- Document decision
- Implement action within 24 hours if needed`,
      isRequired: true,
    },
    {
      heading: "4. Documentation",
      content: `## Documentation

### Step 7: Maintain Records

Retain documentation of:
- PRA initiation and completion
- Results evaluation
- Access decisions
- Exceptions granted

### Step 8: Evidence Retention

- Retain for duration of access + 3 years
- Secure storage
- Access limited to need-to-know`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// TISAX - AUTOMOTIVE INFORMATION SECURITY
// ============================================================================

const tisaxPolicyTemplate: PolicyHierarchyTemplate = {
  id: "tisax-automotive-security-policy-001",
  name: "Automotive Information Security Policy",
  description:
    "High-level governance document establishing the organizational framework for protecting automotive industry information in accordance with TISAX (Trusted Information Security Assessment Exchange) requirements. This sample template is architected to meet VDA ISA and ENX Association standards.",
  category: "TISAX Compliance",
  framework: "TISAX",
  templateType: "policy",
  tags: ["tisax", "automotive", "vda isa", "prototype", "supply chain", "information security"],
  sections: [
    {
      heading: "1. Purpose and Scope",
      content: `## Purpose and Scope

### 1.1 Purpose

This Automotive Information Security Policy establishes the organizational framework for protecting automotive industry information in accordance with TISAX requirements.

**Policy Objectives**:
- Protect OEM confidential information
- Ensure prototype and pre-production security
- Meet automotive supply chain security requirements
- Achieve and maintain TISAX certification

### 1.2 Scope

This policy applies to:
- All automotive customer information
- Prototype and pre-production data
- Design and engineering specifications
- Personnel accessing automotive information
- Facilities handling prototype vehicles/components

### 1.3 Regulatory Alignment

This policy is architected to meet:
- TISAX (ENX Association requirements)
- VDA ISA (Information Security Assessment)
- ISO/IEC 27001 alignment
- OEM-specific requirements`,
      isRequired: true,
    },
    {
      heading: "2. TISAX Assessment Scope",
      content: `## TISAX Assessment Scope

### 2.1 Assessment Levels

| Level | Description | Assessment Type |
|-------|-------------|-----------------|
| AL 1 | Normal protection | Self-assessment |
| AL 2 | High protection | Plausibility check |
| AL 3 | Very high protection | Full on-site audit |

### 2.2 Assessment Objectives

This organization pursues labels for:
- [ ] Information Security
- [ ] Prototype Protection
- [ ] Data Protection (GDPR)

### 2.3 Governance Structure

| Role | TISAX Responsibilities |
|------|----------------------|
| Executive Sponsor | Program accountability |
| CISO | Information security oversight |
| Prototype Security Manager | Prototype protection |
| DPO | Data protection compliance |
| Quality Manager | Assessment coordination |`,
      isRequired: true,
    },
    {
      heading: "3. Information Classification",
      content: `## Information Classification

### 3.1 Classification Levels

| Level | Description | Handling |
|-------|-------------|----------|
| Strictly Confidential | Pre-announcement vehicles, strategic plans | Need-to-know, encrypted, logged |
| Confidential | Design specs, pricing, contracts | Authorized access, encrypted |
| Internal | General business information | Internal distribution |
| Public | Published information | No restrictions |

### 3.2 Automotive-Specific Classifications

**Prototype Information**:
- Vehicle designs (highly restricted)
- Component specifications
- Test results
- Launch timelines

**Commercial Information**:
- Pricing and cost data
- Contract terms
- Business strategies`,
      isRequired: true,
    },
    {
      heading: "4. Prototype Protection",
      content: `## Prototype Protection

### 4.1 Physical Prototype Security

- Dedicated prototype storage areas
- Access limited to authorized personnel
- Movement logging required
- Photography controls enforced

### 4.2 Digital Prototype Security

- CAD data encrypted and access controlled
- Watermarking on digital assets
- Secure file transfer only
- Version control and audit trails

### 4.3 Test Vehicle Security

- Camouflage requirements
- Transport security
- Testing location controls
- Incident reporting for exposure`,
      isRequired: true,
    },
    {
      heading: "5. Policy Governance",
      content: `## Policy Governance

### 5.1 Review Cycle

Reviewed annually or upon:
- VDA ISA catalog updates
- OEM requirement changes
- Assessment findings

### 5.2 Related Documents

- Prototype Protection Standards
- Supplier Security Standards
- Information Classification Procedure
- Third-Party Audit Procedure`,
      isRequired: true,
    },
  ],
};

const tisaxPrototypeStandardTemplate: PolicyHierarchyTemplate = {
  id: "tisax-prototype-standard-001",
  name: "Prototype Protection Standards",
  description:
    "Mandatory standards for protecting prototype vehicles, components, and related information in accordance with TISAX prototype protection requirements.",
  category: "TISAX Compliance",
  framework: "TISAX",
  templateType: "standard",
  tags: ["tisax", "prototype", "physical security", "camouflage", "automotive"],
  sections: [
    {
      heading: "1. Physical Prototype Protection",
      content: `## Physical Prototype Protection

### 1.1 Secure Areas

Prototype areas must have:
- Controlled access (badge + PIN/biometric)
- CCTV monitoring (minimum 30-day retention)
- Visitor management procedures
- No photography zones

### 1.2 Prototype Storage

| Storage Type | Requirements |
|--------------|--------------|
| Indoor | Locked, access controlled, alarmed |
| Outdoor | Covered, camouflaged, fenced, monitored |
| Transport | Covered transport, escort if required |`,
      isRequired: true,
    },
    {
      heading: "2. Camouflage Requirements",
      content: `## Camouflage Requirements

### 2.1 Physical Camouflage

- Body cladding to obscure design lines
- Wheel covers when applicable
- Interior covers when applicable
- Decal removal/modification

### 2.2 Test Vehicle Controls

When testing prototypes:
- Approved test routes only
- Escort vehicle when required
- Incident reporting for any exposure
- Weather-appropriate precautions`,
      isRequired: true,
    },
    {
      heading: "3. Digital Prototype Data",
      content: `## Digital Prototype Data

### 3.1 CAD/Design Data Protection

- Encryption at rest (AES-256)
- Access restricted to project teams
- Watermarking applied
- Version control enforced

### 3.2 Image/Video Controls

| Content Type | Controls |
|--------------|----------|
| Prototype images | Watermarked, access logged |
| Test videos | Encrypted, restricted distribution |
| Marketing assets | Pre-cleared only |`,
      isRequired: true,
    },
    {
      heading: "4. Personnel Requirements",
      content: `## Personnel Requirements

### 4.1 Training

All prototype-access personnel must:
- Complete prototype protection training
- Acknowledge confidentiality requirements
- Understand camouflage procedures
- Know incident reporting process

### 4.2 Access Authorization

- Background check completed
- Manager authorization
- Project-specific approval
- Regular access review`,
      isRequired: true,
    },
  ],
};

const tisaxSupplierSecurityStandardTemplate: PolicyHierarchyTemplate = {
  id: "tisax-supplier-security-standard-001",
  name: "Supplier Security Standards",
  description:
    "Mandatory standards for managing supplier and supply chain security in accordance with TISAX requirements for the automotive industry.",
  category: "TISAX Compliance",
  framework: "TISAX",
  templateType: "standard",
  tags: ["tisax", "supplier", "supply chain", "vendor management", "automotive"],
  sections: [
    {
      heading: "1. Supplier Classification",
      content: `## Supplier Classification

### 1.1 Risk-Based Classification

| Tier | Information Access | Assessment Required |
|------|-------------------|---------------------|
| Critical | Prototype, strategic data | TISAX label required |
| High | Confidential technical data | SOC 2 or equivalent |
| Medium | Internal business data | Security questionnaire |
| Low | Public information only | Standard due diligence |

### 1.2 TISAX Label Requirements

Suppliers requiring TISAX labels:
- Must hold appropriate assessment level
- Label scope matches data access
- Valid label maintained throughout engagement`,
      isRequired: true,
    },
    {
      heading: "2. Supplier Assessment",
      content: `## Supplier Assessment

### 2.1 Pre-Engagement Assessment

Before sharing confidential information:
1. Verify TISAX label (if required)
2. Complete security questionnaire
3. Review contractual commitments
4. Obtain management approval

### 2.2 Acceptable Evidence

| Requirement Level | Acceptable Evidence |
|-------------------|---------------------|
| AL 3 | TISAX AL 3 label |
| AL 2 | TISAX AL 2/3 label |
| Information security | ISO 27001, SOC 2, or questionnaire |`,
      isRequired: true,
    },
    {
      heading: "3. Contractual Requirements",
      content: `## Contractual Requirements

### 3.1 Security Clauses

Contracts must include:
- Confidentiality obligations
- Information handling requirements
- Right to audit
- Incident notification requirements
- Sub-supplier flow-down

### 3.2 Non-Disclosure Agreements

NDAs required before sharing:
- Prototype information
- Pre-announcement data
- Strategic business information`,
      isRequired: true,
    },
    {
      heading: "4. Ongoing Monitoring",
      content: `## Ongoing Monitoring

### 4.1 Periodic Review

| Tier | Review Frequency |
|------|-----------------|
| Critical | Annual |
| High | Annual |
| Medium | Biennial |
| Low | Triennial |

### 4.2 TISAX Label Tracking

- Monitor label expiration dates
- Request renewal evidence
- Address expired labels immediately`,
      isRequired: true,
    },
  ],
};

const tisaxClassificationProcedureTemplate: PolicyHierarchyTemplate = {
  id: "tisax-classification-procedure-001",
  name: "Information Classification Procedure",
  description:
    "Step-by-step procedure for classifying automotive information according to TISAX requirements and OEM classification schemes.",
  category: "TISAX Compliance",
  framework: "TISAX",
  templateType: "procedure",
  tags: ["tisax", "classification", "labeling", "automotive", "procedure"],
  sections: [
    {
      heading: "1. Classification Assessment",
      content: `## Classification Assessment

### Step 1: Identify Information Type

Determine category:
- Technical (design, specs, test data)
- Commercial (pricing, contracts)
- Prototype (pre-announcement)
- Personal data

### Step 2: Assess Sensitivity

Consider:
- Impact if disclosed
- OEM classification requirements
- Contractual obligations
- Regulatory requirements`,
      isRequired: true,
    },
    {
      heading: "2. Apply Classification",
      content: `## Apply Classification

### Step 3: Assign Classification Level

| If disclosure would cause... | Classification |
|------------------------------|----------------|
| Severe damage | Strictly Confidential |
| Significant damage | Confidential |
| Minor impact | Internal |
| No impact | Public |

### Step 4: Apply Labels

- Mark documents with classification
- Apply to all pages/slides
- Include in file metadata
- Apply watermarks where required`,
      isRequired: true,
    },
    {
      heading: "3. Handle Classified Information",
      content: `## Handle Classified Information

### Step 5: Apply Handling Rules

| Classification | Handling Requirements |
|----------------|----------------------|
| Strictly Confidential | Need-to-know, encrypted, logged access |
| Confidential | Authorized access, secure transmission |
| Internal | Internal distribution only |

### Step 6: Secure Transmission

- Use approved secure file transfer
- Apply encryption
- Verify recipient authorization
- Log transmission`,
      isRequired: true,
    },
    {
      heading: "4. Review and Declassification",
      content: `## Review and Declassification

### Step 7: Periodic Review

- Review classification annually
- Declassify when appropriate
- Document changes
- Update labels

### Step 8: Information Disposal

When no longer needed:
- Verify no retention requirements
- Use approved destruction method
- Document disposal
- Certificate for prototypes`,
      isRequired: true,
    },
  ],
};

const tisaxAuditProcedureTemplate: PolicyHierarchyTemplate = {
  id: "tisax-audit-procedure-001",
  name: "Third-Party Audit Procedure",
  description:
    "Step-by-step procedure for preparing for and managing TISAX assessments conducted by ENX-approved audit providers.",
  category: "TISAX Compliance",
  framework: "TISAX",
  templateType: "procedure",
  tags: ["tisax", "audit", "assessment", "enx", "procedure"],
  sections: [
    {
      heading: "1. Assessment Preparation",
      content: `## Assessment Preparation

### Step 1: Define Scope

Identify:
- Sites to be assessed
- Assessment objectives (labels needed)
- Assessment level required
- Scope boundaries

### Step 2: Select Audit Provider

- Choose ENX-approved provider
- Verify auditor qualifications
- Negotiate timeline and cost
- Execute engagement letter`,
      isRequired: true,
    },
    {
      heading: "2. Pre-Assessment Activities",
      content: `## Pre-Assessment Activities

### Step 3: Conduct Gap Assessment

- Complete VDA ISA self-assessment
- Identify gaps against requirements
- Develop remediation plan
- Implement critical fixes

### Step 4: Prepare Evidence

Organize documentation:
- Policies and procedures
- Technical configurations
- Training records
- Access lists and logs`,
      isRequired: true,
    },
    {
      heading: "3. Assessment Execution",
      content: `## Assessment Execution

### Step 5: Opening Meeting

- Confirm scope and schedule
- Introduce key personnel
- Address logistics
- Review assessment methodology

### Step 6: Assessment Activities

Support auditor with:
- Document requests
- Interview scheduling
- Site access
- Technical demonstrations`,
      isRequired: true,
    },
    {
      heading: "4. Post-Assessment",
      content: `## Post-Assessment

### Step 7: Address Findings

For any non-conformities:
- Develop corrective action plan
- Implement corrections
- Provide evidence to auditor
- Request verification

### Step 8: Obtain TISAX Label

Upon successful assessment:
- Label published to ENX portal
- Share scope ID with customers
- Monitor expiration (3 years)
- Plan for renewal assessment`,
      isRequired: true,
    },
  ],
};

// ============================================================================
// ALL TEMPLATES COLLECTION
// ============================================================================

const allIndustryTemplates: PolicyHierarchyTemplate[] = [
  // SOX 404 Templates
  sox404PolicyTemplate,
  sox404ITGCStandardTemplate,
  sox404EntityLevelStandardTemplate,
  sox404SoDProcedureTemplate,
  sox404AccessReviewProcedureTemplate,

  // FedRAMP Templates
  fedRAMPPolicyTemplate,
  fedRAMPSSPStandardTemplate,
  fedRAMPConMonStandardTemplate,
  fedRAMPPOAMProcedureTemplate,
  fedRAMPEvidenceProcedureTemplate,

  // CMMC 2.0 Templates
  cmmcPolicyTemplate,
  cmmcAccessControlStandardTemplate,
  cmmcIncidentResponseStandardTemplate,
  cmmcCUIHandlingProcedureTemplate,
  cmmcSecurityAssessmentProcedureTemplate,

  // HITRUST CSF Templates
  hitrustPolicyTemplate,
  hitrustPHIProtectionStandardTemplate,
  hitrustThirdPartyStandardTemplate,
  hitrustRiskAssessmentProcedureTemplate,
  hitrustSecurityAwarenessProcedureTemplate,

  // NERC CIP Templates
  nercCIPPolicyTemplate,
  nercCIPBCSStandardTemplate,
  nercCIPPhysicalSecurityStandardTemplate,
  nercCIPConfigMgmtProcedureTemplate,
  nercCIPPRAProcedureTemplate,

  // TISAX Templates
  tisaxPolicyTemplate,
  tisaxPrototypeStandardTemplate,
  tisaxSupplierSecurityStandardTemplate,
  tisaxClassificationProcedureTemplate,
  tisaxAuditProcedureTemplate,
];

// ============================================================================
// SEED FUNCTION
// ============================================================================

export async function seedIndustryPolicyHierarchy(): Promise<{
  documents: { seeded: number; skipped: number };
  sections: { seeded: number; skipped: number };
}> {
  logger.info(
    "[Seed] Starting Industry Policy Hierarchy seeding (SOX 404, FedRAMP, CMMC, HITRUST, NERC CIP, TISAX)...",
  );

  const results = {
    documents: { seeded: 0, skipped: 0 },
    sections: { seeded: 0, skipped: 0 },
  };

  for (const template of allIndustryTemplates) {
    try {
      // Check if document already exists
      const existing = await db.query.templateDocuments.findFirst({
        where: (t, { eq }) => eq(t.templateId, template.id),
      });

      if (existing) {
        logger.info(`[Seed] Document already exists: ${template.name}`);
        results.documents.skipped++;
        continue;
      }

      // Calculate word count
      const totalWordCount = template.sections.reduce((sum, section) => {
        return sum + section.content.split(/\s+/).length;
      }, 0);

      // Insert document
      const documentData: InsertTemplateDocument = {
        templateId: template.id,
        templateType: template.templateType,
        version: 1,
        status: "approved",
        source: "manual",
        title: template.name,
        description: template.description,
        category: template.category,
        framework: template.framework,
        totalWordCount,
        estimatedReadTime: Math.ceil(totalWordCount / 200),
        reviewedBy: "Halogate Compliance Team",
        reviewedAt: new Date(),
        publishedAt: new Date(),
      };

      const [insertedDoc] = await db.insert(templateDocuments).values(documentData).returning();
      logger.info(`[Seed] Created document: ${template.name} (ID: ${insertedDoc.id})`);
      results.documents.seeded++;

      // Insert sections
      for (let i = 0; i < template.sections.length; i++) {
        const section = template.sections[i];
        const sectionWordCount = section.content.split(/\s+/).length;

        const sectionData: InsertTemplateSection = {
          documentId: insertedDoc.id,
          position: i + 1,
          heading: section.heading,
          subheading: section.subheading,
          content: section.content,
          wordCount: sectionWordCount,
          isRequired: section.isRequired,
          guidance: section.guidance,
        };

        await db.insert(templateSections).values(sectionData);
        results.sections.seeded++;
      }

      logger.info(`[Seed] Created ${template.sections.length} sections for: ${template.name}`);
    } catch (error) {
      logger.error(`[Seed] Failed to seed template: ${template.name}`, error);
    }
  }

  logger.info("[Seed] Industry Policy Hierarchy seeding complete.");
  logger.info(
    `[Seed] Documents: seeded=${results.documents.seeded}, skipped=${results.documents.skipped}`,
  );
  logger.info(
    `[Seed] Sections: seeded=${results.sections.seeded}, skipped=${results.sections.skipped}`,
  );

  return results;
}

// Export templates for use in template registry
export { allIndustryTemplates as industryPolicyHierarchyTemplates };
