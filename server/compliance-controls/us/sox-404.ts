// SOX 404 - Sarbanes-Oxley Act Section 404
// IT General Controls (ITGC) and Entity-Level Controls
// Based on COSO Internal Control Framework

import type { ComplianceControl } from "./types";

export const sox404Controls: ComplianceControl[] = [
  // ============================================
  // ENTITY-LEVEL CONTROLS
  // ============================================
  {
    id: "SOX-EL-01",
    name: "Control Environment - Tone at the Top",
    description:
      "Management demonstrates commitment to integrity and ethical values through actions, policies, and communications",
    category: "entity_level",
    priority: "critical",
    framework: "SOX 404",
    domain: "Control Environment",
    implementationGuidance:
      "Document code of conduct, ethics policies, and management communications demonstrating commitment to internal controls",
    testingProcedure:
      "Review board meeting minutes, management communications, and employee survey results regarding ethical culture",
    evidenceRequired: [
      "Code of Conduct signed by all employees",
      "Board meeting minutes discussing internal controls",
      "Management certification statements",
      "Ethics training completion records",
    ],
  },
  {
    id: "SOX-EL-02",
    name: "Oversight by Board of Directors",
    description:
      "Board of Directors demonstrates independence from management and exercises oversight of internal control system",
    category: "entity_level",
    priority: "critical",
    framework: "SOX 404",
    domain: "Control Environment",
    implementationGuidance:
      "Establish audit committee with independent directors, regular meetings, and documented oversight activities",
    testingProcedure:
      "Review audit committee charter, meeting minutes, and evidence of independence assessments",
    evidenceRequired: [
      "Audit Committee charter",
      "Director independence certifications",
      "Quarterly audit committee meeting minutes",
      "Management control certifications reviewed by audit committee",
    ],
  },

  // ============================================
  // IT GENERAL CONTROLS (ITGC)
  // ============================================

  // Access Controls
  {
    id: "SOX-ITGC-AC-01",
    name: "User Access Management",
    description:
      "User access to IT systems is granted based on job responsibilities and follows least privilege principle",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Access Controls",
    implementationGuidance:
      "Implement formal access request and approval process with documented business justification for all system access",
    testingProcedure:
      "Test sample of user access requests for proper approval and business justification",
    evidenceRequired: [
      "Access request forms with approvals",
      "User access review reports",
      "Role-based access control (RBAC) matrix",
      "Quarterly access recertification records",
    ],
  },
  {
    id: "SOX-ITGC-AC-02",
    name: "Segregation of Duties (SoD)",
    description:
      "Conflicting duties are segregated to prevent fraud and error, particularly for financial system access",
    category: "itgc",
    priority: "critical",
    framework: "SOX 404",
    domain: "Access Controls",
    implementationGuidance:
      "Define SoD matrix for all financial applications (e.g., cannot create vendor AND approve payment)",
    testingProcedure: "Test user access against SoD matrix to identify conflicts",
    evidenceRequired: [
      "SoD conflict matrix",
      "Quarterly SoD conflict reports",
      "Mitigating controls for unavoidable conflicts",
      "Management review of SoD violations",
    ],
  },
  {
    id: "SOX-ITGC-AC-03",
    name: "Privileged Access Management",
    description:
      "Privileged and administrative access is restricted, monitored, and regularly reviewed",
    category: "itgc",
    priority: "critical",
    framework: "SOX 404",
    domain: "Access Controls",
    implementationGuidance:
      "Maintain separate privileged accounts, require MFA, and log all privileged access activities",
    testingProcedure:
      "Review privileged user list, test MFA enforcement, and verify activity logging",
    evidenceRequired: [
      "List of privileged users with business justification",
      "Privileged access logs",
      "MFA enforcement evidence",
      "Quarterly privileged access reviews",
    ],
  },
  {
    id: "SOX-ITGC-AC-04",
    name: "User Access Termination",
    description: "Access is promptly removed when employees terminate or change roles",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Access Controls",
    implementationGuidance:
      "Implement automated offboarding process triggered by HR system, target same-day access removal",
    testingProcedure:
      "Test sample of terminated employees to verify timely access removal (within 24 hours)",
    evidenceRequired: [
      "Termination notifications from HR",
      "Access removal tickets and completion timestamps",
      "Disabled account reports",
      "Monthly inactive account reviews",
    ],
  },
  {
    id: "SOX-ITGC-AC-05",
    name: "Password Management",
    description: "Strong password policies are enforced across all financial systems",
    category: "itgc",
    priority: "medium",
    framework: "SOX 404",
    domain: "Access Controls",
    implementationGuidance:
      "Enforce password complexity (12+ characters, complexity requirements), 90-day expiration, account lockout after failed attempts",
    testingProcedure: "Extract password policy settings from systems and verify enforcement",
    evidenceRequired: [
      "Password policy configuration screenshots",
      "Account lockout settings",
      "Password change enforcement logs",
      "Single sign-on (SSO) configuration if applicable",
    ],
  },

  // Change Management
  {
    id: "SOX-ITGC-CM-01",
    name: "Change Management Process",
    description:
      "All changes to production systems follow formal change management process with proper approval",
    category: "itgc",
    priority: "critical",
    framework: "SOX 404",
    domain: "Change Management",
    implementationGuidance:
      "Require change requests for all production changes, including risk assessment, testing plan, and backout plan",
    testingProcedure:
      "Test sample of production changes for proper documentation, approval, and testing evidence",
    evidenceRequired: [
      "Change request tickets",
      "CAB (Change Advisory Board) meeting minutes",
      "Change approval records",
      "Post-implementation review documentation",
    ],
  },
  {
    id: "SOX-ITGC-CM-02",
    name: "Emergency Change Management",
    description:
      "Emergency changes are documented and receive expedited approval with retroactive review",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Change Management",
    implementationGuidance:
      "Define criteria for emergency changes, require post-implementation CAB review within 48 hours",
    testingProcedure:
      "Test emergency changes for proper documentation and retroactive CAB approval",
    evidenceRequired: [
      "Emergency change requests",
      "After-the-fact CAB approvals",
      "Business justification for emergency treatment",
      "Post-implementation review reports",
    ],
  },
  {
    id: "SOX-ITGC-CM-03",
    name: "Code Migration Controls",
    description:
      "Code promotion from development to production follows controlled process with separation of duties",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Change Management",
    implementationGuidance:
      "Developers cannot migrate own code to production; require independent QA approval and operations deployment",
    testingProcedure: "Test code deployments to verify developer did not deploy own code",
    evidenceRequired: [
      "Code review approvals",
      "QA test results",
      "Production deployment logs showing different user than developer",
      "Git commit and deployment pipeline evidence",
    ],
  },
  {
    id: "SOX-ITGC-CM-04",
    name: "Change Testing and Validation",
    description:
      "All changes are tested in non-production environment before production deployment",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Change Management",
    implementationGuidance:
      "Require documented test plans and test results for all changes affecting financial systems",
    testingProcedure: "Review test plans and test results for sample of changes",
    evidenceRequired: [
      "Test plans",
      "Test execution results (pass/fail)",
      "User acceptance testing (UAT) sign-offs",
      "Regression testing results",
    ],
  },
  {
    id: "SOX-ITGC-CM-05",
    name: "Backout and Rollback Procedures",
    description: "All changes include documented backout plan in case of failure",
    category: "itgc",
    priority: "medium",
    framework: "SOX 404",
    domain: "Change Management",
    implementationGuidance:
      "Change requests must include step-by-step rollback instructions before approval",
    testingProcedure: "Review change requests for documented backout plans",
    evidenceRequired: [
      "Backout procedures in change requests",
      "Evidence of successful rollback tests (if applicable)",
      "Version control tags for rollback points",
    ],
  },

  // Computer Operations
  {
    id: "SOX-ITGC-CO-01",
    name: "Job Scheduling and Monitoring",
    description:
      "Automated jobs (batch processes, interfaces) are monitored for successful completion",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Computer Operations",
    implementationGuidance:
      "Implement automated alerts for job failures, review job logs daily, escalate failures promptly",
    testingProcedure: "Review job failure alerts and evidence of timely resolution",
    evidenceRequired: [
      "Job schedule documentation",
      "Job monitoring logs",
      "Failure alert emails",
      "Issue tickets for failed jobs with resolution timestamps",
    ],
  },
  {
    id: "SOX-ITGC-CO-02",
    name: "Data Backup and Recovery",
    description:
      "Critical financial system data is backed up regularly and tested for recoverability",
    category: "itgc",
    priority: "critical",
    framework: "SOX 404",
    domain: "Computer Operations",
    implementationGuidance:
      "Perform daily backups of financial systems, quarterly restore tests, offsite backup storage",
    testingProcedure: "Review backup logs for completeness, test sample restore test results",
    evidenceRequired: [
      "Backup job completion logs",
      "Quarterly restore test reports",
      "RTO/RPO documentation",
      "Offsite backup verification",
    ],
  },
  {
    id: "SOX-ITGC-CO-03",
    name: "System Performance Monitoring",
    description:
      "System performance is monitored to ensure availability for financial close and reporting",
    category: "itgc",
    priority: "medium",
    framework: "SOX 404",
    domain: "Computer Operations",
    implementationGuidance:
      "Monitor system uptime, response times, and capacity; establish performance baselines",
    testingProcedure:
      "Review system availability reports and evidence of proactive capacity management",
    evidenceRequired: [
      "System uptime reports (99.9%+ target)",
      "Performance monitoring dashboards",
      "Capacity planning documentation",
      "Incident tickets for outages with root cause analysis",
    ],
  },

  // Security Management
  {
    id: "SOX-ITGC-SM-01",
    name: "Vulnerability Management",
    description:
      "Systems are scanned for vulnerabilities and critical vulnerabilities are remediated promptly",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Security Management",
    implementationGuidance:
      "Scan quarterly (minimum), remediate critical vulnerabilities within 30 days, track with tickets",
    testingProcedure: "Review vulnerability scan reports and remediation tickets",
    evidenceRequired: [
      "Quarterly vulnerability scan reports",
      "Remediation tracking spreadsheet or tickets",
      "Evidence of patching (patch deployment logs)",
      "Exception approvals for risk-accepted vulnerabilities",
    ],
  },
  {
    id: "SOX-ITGC-SM-02",
    name: "Antivirus and Malware Protection",
    description:
      "Antivirus software is deployed and updated on all systems processing financial data",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Security Management",
    implementationGuidance:
      "Centrally manage antivirus, auto-update signatures, alert on detection or protection failures",
    testingProcedure: "Review antivirus deployment reports and signature update logs",
    evidenceRequired: [
      "Antivirus deployment status report",
      "Signature update logs",
      "Malware detection and remediation reports",
      "Endpoint protection dashboard screenshots",
    ],
  },
  {
    id: "SOX-ITGC-SM-03",
    name: "Network Security Controls",
    description:
      "Network segmentation and firewalls protect financial systems from unauthorized access",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Security Management",
    implementationGuidance:
      "Segment financial systems in separate network zone, restrict access via firewall rules, review rules quarterly",
    testingProcedure: "Review network diagrams and firewall rule sets",
    evidenceRequired: [
      "Network architecture diagram showing segmentation",
      "Firewall rule documentation",
      "Quarterly firewall rule reviews",
      "Intrusion detection/prevention system (IDS/IPS) logs",
    ],
  },
  {
    id: "SOX-ITGC-SM-04",
    name: "Security Incident Response",
    description:
      "Security incidents affecting financial systems are detected, reported, and remediated",
    category: "itgc",
    priority: "high",
    framework: "SOX 404",
    domain: "Security Management",
    implementationGuidance:
      "Maintain incident response plan, log all security events, escalate incidents to management",
    testingProcedure: "Review security incidents for proper logging and escalation",
    evidenceRequired: [
      "Incident response plan documentation",
      "Security incident tickets",
      "Incident escalation emails to management",
      "Post-incident review reports",
    ],
  },

  // ============================================
  // APPLICATION CONTROLS
  // ============================================
  {
    id: "SOX-AC-01",
    name: "System-Generated Transaction Reports",
    description:
      "Application generates complete and accurate transaction reports for financial close",
    category: "application",
    priority: "high",
    framework: "SOX 404",
    domain: "Application Controls",
    implementationGuidance:
      "Validate report logic against requirements, ensure completeness and accuracy of data",
    testingProcedure:
      "Recalculate report totals independently, trace transactions to source systems",
    evidenceRequired: [
      "Report requirements documentation",
      "Report logic validation",
      "Sample report outputs",
      "Reconciliation of report totals to general ledger",
    ],
  },
  {
    id: "SOX-AC-02",
    name: "Automated Calculations and Interfaces",
    description:
      "Automated calculations (depreciation, amortization, accruals) are configured correctly",
    category: "application",
    priority: "critical",
    framework: "SOX 404",
    domain: "Application Controls",
    implementationGuidance:
      "Document calculation logic, perform parallel calculations manually to verify accuracy",
    testingProcedure: "Test sample of automated calculations against manual calculations",
    evidenceRequired: [
      "Calculation logic documentation",
      "Configuration settings",
      "Independent verification of calculation results",
      "Reconciliation of automated vs. manual calculations",
    ],
  },
  {
    id: "SOX-AC-03",
    name: "Data Input Validation",
    description:
      "Application validates data inputs to prevent errors and unauthorized transactions",
    category: "application",
    priority: "medium",
    framework: "SOX 404",
    domain: "Application Controls",
    implementationGuidance:
      "Implement field-level validation (data type, range checks, required fields)",
    testingProcedure: "Test input validation by attempting invalid entries",
    evidenceRequired: [
      "Input validation rules documentation",
      "Error handling test results",
      "Screenshots of validation error messages",
      "Code review evidence of validation logic",
    ],
  },
  {
    id: "SOX-AC-04",
    name: "Exception Handling and Error Logging",
    description: "Application logs errors and exceptions for review and investigation",
    category: "application",
    priority: "medium",
    framework: "SOX 404",
    domain: "Application Controls",
    implementationGuidance:
      "Log all processing errors with timestamps, review error logs regularly",
    testingProcedure: "Review error logs for completeness and evidence of management review",
    evidenceRequired: [
      "Error log samples",
      "Error log review sign-offs",
      "Resolution documentation for significant errors",
      "Error trend analysis",
    ],
  },

  // ============================================
  // BUSINESS PROCESS CONTROLS
  // ============================================
  {
    id: "SOX-BP-01",
    name: "Journal Entry Approval",
    description: "Manual journal entries are reviewed and approved by appropriate personnel",
    category: "business_process",
    priority: "critical",
    framework: "SOX 404",
    domain: "Revenue & Receivables",
    implementationGuidance:
      "Require approval from controller or designee for all manual journal entries above threshold",
    testingProcedure: "Test sample of journal entries for proper approval evidence",
    evidenceRequired: [
      "Journal entry approval workflow",
      "Supporting documentation for journal entries",
      "Approval timestamps in system",
      "Quarterly review of unusual journal entries",
    ],
  },
  {
    id: "SOX-BP-02",
    name: "Account Reconciliation",
    description: "Balance sheet accounts are reconciled monthly with management review",
    category: "business_process",
    priority: "critical",
    framework: "SOX 404",
    domain: "Financial Close & Reporting",
    implementationGuidance:
      "Reconcile all material balance sheet accounts within 5 business days of month-end",
    testingProcedure:
      "Review sample of account reconciliations for completeness, timeliness, and approval",
    evidenceRequired: [
      "Account reconciliation templates",
      "Completed reconciliations with preparer/reviewer signatures",
      "Supporting documentation for reconciling items",
      "Management review sign-offs with dates",
    ],
  },
  {
    id: "SOX-BP-03",
    name: "Three-Way Match (Procure-to-Pay)",
    description: "Purchase orders, receiving documents, and invoices are matched before payment",
    category: "business_process",
    priority: "high",
    framework: "SOX 404",
    domain: "Procurement & Payables",
    implementationGuidance:
      "System enforces three-way match, exceptions require management approval",
    testingProcedure:
      "Test sample of payments for evidence of three-way match or approved exception",
    evidenceRequired: [
      "Purchase orders",
      "Receiving reports",
      "Vendor invoices",
      "System-generated match reports showing PO/receipt/invoice linkage",
    ],
  },
  {
    id: "SOX-BP-04",
    name: "Revenue Recognition Review",
    description: "Revenue transactions are reviewed to ensure proper recognition timing and amount",
    category: "business_process",
    priority: "critical",
    framework: "SOX 404",
    domain: "Revenue & Receivables",
    implementationGuidance:
      "Review contracts for performance obligations, verify timing of revenue recognition per ASC 606",
    testingProcedure: "Test sample of revenue transactions for proper recognition criteria",
    evidenceRequired: [
      "Customer contracts",
      "Revenue recognition analysis memos",
      "Deferred revenue schedules",
      "Management review sign-offs",
    ],
  },
  {
    id: "SOX-BP-05",
    name: "Financial Statement Review",
    description: "Financial statements are reviewed by senior finance management before issuance",
    category: "business_process",
    priority: "critical",
    framework: "SOX 404",
    domain: "Financial Close & Reporting",
    implementationGuidance:
      "CFO and Controller must review and sign off on financial statements before external release",
    testingProcedure: "Verify management sign-off on financial statements",
    evidenceRequired: [
      "Financial statement review checklists",
      "Management certification statements",
      "Email approvals or signed documents",
      "Board presentation materials",
    ],
  },
];

// SOX 404 compliance metadata
export const sox404Metadata = {
  framework: "SOX 404",
  fullName: "Sarbanes-Oxley Act Section 404 - Management Assessment of Internal Controls",
  description:
    "Requirements for public companies to assess and report on the effectiveness of internal controls over financial reporting",
  applicability: [
    "US Public Companies (SEC registrants)",
    "Companies planning IPO",
    "Companies with SOC 1 Type II requirements",
  ],
  keyComponents: [
    "Management assessment of internal controls (404(a))",
    "External auditor attestation (404(b)) - for large accelerated filers",
    "COSO Internal Control Framework",
    "IT General Controls (ITGC)",
    "Entity-level controls",
    "Process-level controls",
  ],
  auditCycle: "Annual with quarterly monitoring",
  certificationAuthority: "Public Company Accounting Oversight Board (PCAOB)",
  relatedFrameworks: [
    "SOC 1 Type II (SSAE 18 / ISAE 3402)",
    "COSO Internal Control Framework",
    "COBIT (IT governance)",
  ],
};

export default sox404Controls;
