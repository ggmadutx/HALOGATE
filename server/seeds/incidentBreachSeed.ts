/**
 * Incident, Breach & BCDR Seed Data
 * Comprehensive seed for security incidents, data breaches, and BCDR testing records
 * Designed for blockchain/crypto compliance platform demonstration
 */

import { db } from "../db";
import {
  incidents,
  breachIncidents,
  bcdrPlans,
  bcdrTests,
  type InsertIncident,
  type InsertBreachIncident,
  type InsertBcdrPlan,
  type InsertBcdrTest,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

// ============================================
// SECURITY INCIDENTS - 18 sample records
// ============================================

const sampleIncidents: Omit<InsertIncident, "id">[] = [
  // Phishing Attempts
  {
    title: "Executive Impersonation Phishing Campaign",
    description:
      "[DEMO DATA] Sophisticated spear-phishing campaign targeting finance team members. Attackers impersonated CEO requesting urgent wire transfers. Multiple employees received convincing emails with spoofed sender addresses. Security awareness training triggered immediate reporting.",
    severity: "high",
    status: "resolved",
    affectedSystems: "Email Gateway, Microsoft 365",
    responseActions:
      "Blocked sender domains, quarantined affected emails, issued company-wide alert, conducted emergency security awareness session",
    lessonsLearned:
      "Implemented DMARC enforcement, added wire transfer verification protocols requiring verbal confirmation for amounts over $10,000",
    resolvedAt: daysAgo(15),
    createdAt: daysAgo(18),
    updatedAt: daysAgo(15),
    isMockDrill: false,
  },
  {
    title: "Crypto Wallet Phishing Site Detected",
    description:
      "[DEMO DATA] Security team identified a phishing website mimicking our wallet connection interface. Domain was registered 48 hours prior to detection. No confirmed customer impact, but preventive measures were implemented.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Customer-facing Web Portal, Domain Monitoring",
    responseActions:
      "Submitted takedown request to registrar, alerted customers via email, updated security FAQ, added phishing domain to blocklist",
    lessonsLearned:
      "Enhanced domain monitoring to include typosquatting variations, implemented certificate transparency monitoring",
    resolvedAt: daysAgo(8),
    createdAt: daysAgo(10),
    updatedAt: daysAgo(8),
    isMockDrill: false,
  },
  {
    title: "Social Engineering Attempt via Support Channel",
    description:
      "[DEMO DATA] Attacker posed as customer requesting account recovery, attempted to bypass 2FA verification. Support agent correctly identified suspicious behavior and escalated per protocol.",
    severity: "low",
    status: "resolved",
    affectedSystems: "Customer Support Platform, Identity Verification System",
    responseActions:
      "Documented attempt in threat intelligence database, updated support scripts, commended agent for protocol adherence",
    lessonsLearned:
      "Reinforced verification procedures, added additional identity verification questions for high-risk account changes",
    resolvedAt: daysAgo(22),
    createdAt: daysAgo(23),
    updatedAt: daysAgo(22),
    isMockDrill: false,
  },

  // Unauthorized Access Attempts
  {
    title: "Brute Force Attack on Admin Portal",
    description:
      "[DEMO DATA] Automated brute force attack detected targeting administrative login portal. Attack originated from multiple IP addresses suggesting botnet involvement. Rate limiting and account lockout mechanisms activated successfully.",
    severity: "high",
    status: "resolved",
    affectedSystems: "Admin Portal, WAF, Authentication Service",
    responseActions:
      "Blocked attacking IP ranges at WAF level, enabled CAPTCHA for admin logins, notified affected admin accounts to reset credentials",
    lessonsLearned:
      "Implemented geographic-based access restrictions for admin portal, added hardware token requirement for all administrative access",
    resolvedAt: daysAgo(5),
    createdAt: daysAgo(7),
    updatedAt: daysAgo(5),
    isMockDrill: false,
  },
  {
    title: "Credential Stuffing Attack on Customer Accounts",
    description:
      "[DEMO DATA] Detected credential stuffing attack using compromised credentials from external data breach. Approximately 150 login attempts matched known credential dumps. Zero successful account compromises due to existing 2FA enforcement.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Customer Authentication, Login Gateway",
    responseActions:
      "Blocked suspicious IPs, force-reset passwords for targeted accounts, sent security advisories to affected users",
    lessonsLearned:
      "Integrated breach credential monitoring service, implemented progressive account lockout policy",
    resolvedAt: daysAgo(12),
    createdAt: daysAgo(14),
    updatedAt: daysAgo(12),
    isMockDrill: false,
  },
  {
    title: "Suspicious API Access Pattern Detected",
    description:
      "[DEMO DATA] Anomaly detection flagged unusual API access patterns from a legitimate partner integration. Investigation revealed misconfigured rate limiting on partner side causing excessive requests. No malicious intent confirmed.",
    severity: "low",
    status: "resolved",
    affectedSystems: "API Gateway, Partner Integration Layer",
    responseActions:
      "Contacted partner, assisted with configuration correction, implemented mutual rate limiting agreements",
    lessonsLearned:
      "Added partner-specific API quotas and alerting thresholds, improved API usage documentation for partners",
    resolvedAt: daysAgo(30),
    createdAt: daysAgo(32),
    updatedAt: daysAgo(30),
    isMockDrill: false,
  },

  // Data Exposure Incidents
  {
    title: "Misconfigured S3 Bucket Exposure - Internal Logs",
    description:
      "[DEMO DATA] Security scan identified misconfigured S3 bucket containing non-sensitive application logs. Bucket was publicly accessible for approximately 6 hours before detection. No PII or customer data was exposed.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "AWS S3, Infrastructure Logging",
    responseActions:
      "Immediately restricted bucket access, audited all S3 bucket configurations, implemented S3 Block Public Access at account level",
    lessonsLearned:
      "Deployed AWS Config rules for S3 compliance monitoring, added bucket configuration to infrastructure-as-code templates with security defaults",
    resolvedAt: daysAgo(25),
    createdAt: daysAgo(26),
    updatedAt: daysAgo(25),
    isMockDrill: false,
  },
  {
    title: "Accidental PII Inclusion in Analytics Export",
    description:
      "[DEMO DATA] Quality assurance discovered that a weekly analytics export inadvertently included hashed wallet addresses. While technically pseudonymized, this exceeded data minimization requirements. Export was recalled before external distribution.",
    severity: "low",
    status: "resolved",
    affectedSystems: "Analytics Pipeline, Data Export Service",
    responseActions:
      "Recalled export from internal recipients, updated export templates to exclude sensitive fields, added pre-export data validation",
    lessonsLearned:
      "Implemented automated PII scanning in data export pipelines, added manual review requirement for exports containing any identifier fields",
    resolvedAt: daysAgo(40),
    createdAt: daysAgo(42),
    updatedAt: daysAgo(40),
    isMockDrill: false,
  },
  {
    title: "Debug Logging Captured Sensitive Transaction Data",
    description:
      "[DEMO DATA] Code review identified that debug logging in production briefly captured transaction amounts in plaintext. Affected logs were from a 3-hour window during a deployment. Logs were securely deleted per data retention protocols.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Transaction Processing Service, Logging Infrastructure",
    responseActions:
      "Disabled verbose logging in production, purged affected log entries, updated deployment checklist to verify logging levels",
    lessonsLearned:
      "Implemented log sanitization middleware, added automated checks for sensitive data patterns in log outputs",
    resolvedAt: daysAgo(18),
    createdAt: daysAgo(20),
    updatedAt: daysAgo(18),
    isMockDrill: false,
  },

  // System Availability Issues
  {
    title: "DDoS Attack on Trading API",
    description:
      "[DEMO DATA] Distributed denial-of-service attack targeting trading API endpoints. Attack peaked at 2.5 Gbps. Cloudflare mitigation activated within 90 seconds. Service degradation lasted approximately 4 minutes.",
    severity: "critical",
    status: "resolved",
    affectedSystems: "Trading API, CDN, Load Balancers",
    responseActions:
      "Activated DDoS mitigation protocols, scaled infrastructure capacity, implemented stricter rate limiting during attack window",
    lessonsLearned:
      "Updated DDoS response runbook, increased baseline CDN capacity, implemented geographic traffic shaping",
    resolvedAt: daysAgo(3),
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    isMockDrill: false,
  },
  {
    title: "Database Failover Due to Hardware Fault",
    description:
      "[DEMO DATA] Primary database server experienced unexpected hardware failure. Automatic failover to replica completed in 45 seconds. Minor data consistency issues resolved through automated reconciliation.",
    severity: "high",
    status: "resolved",
    affectedSystems: "PostgreSQL Primary, Database Cluster",
    responseActions:
      "Failover executed automatically, notified affected teams, conducted post-incident hardware analysis with vendor",
    lessonsLearned:
      "Reduced failover threshold from 60 to 30 seconds, implemented predictive hardware monitoring, scheduled preventive hardware refresh",
    resolvedAt: daysAgo(45),
    createdAt: daysAgo(45),
    updatedAt: daysAgo(45),
    isMockDrill: false,
  },
  {
    title: "Third-Party Payment Processor Outage",
    description:
      "[DEMO DATA] Payment processor experienced extended outage affecting fiat on-ramp services. Incident originated with third-party provider. Activated backup payment route within 15 minutes.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Payment Gateway Integration, Fiat On-ramp",
    responseActions:
      "Activated secondary payment processor, communicated status to affected users, coordinated with primary processor on resolution",
    lessonsLearned:
      "Implemented automatic payment processor failover, added SLA monitoring for critical third-party services",
    resolvedAt: daysAgo(35),
    createdAt: daysAgo(35),
    updatedAt: daysAgo(35),
    isMockDrill: false,
  },

  // Third-Party Security Notifications
  {
    title: "Vendor Security Incident Notification - Cloud Provider",
    description:
      "[DEMO DATA] Received notification from cloud infrastructure provider regarding potential unauthorized access to management plane. Investigation confirmed no impact to our resources. Precautionary credential rotation completed.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Cloud Infrastructure, IAM",
    responseActions:
      "Rotated all API keys and service account credentials, reviewed access logs for anomalies, updated vendor risk assessment",
    lessonsLearned:
      "Implemented automated credential rotation schedule, enhanced vendor security incident response procedures",
    resolvedAt: daysAgo(28),
    createdAt: daysAgo(30),
    updatedAt: daysAgo(28),
    isMockDrill: false,
  },
  {
    title: "Open Source Library Vulnerability Disclosure",
    description:
      "[DEMO DATA] CVE published for critical vulnerability in widely-used npm package present in our dependencies. Vulnerability allowed remote code execution. Patched within 6 hours of disclosure.",
    severity: "critical",
    status: "resolved",
    affectedSystems: "Node.js Applications, CI/CD Pipeline",
    responseActions:
      "Emergency patch deployed to all environments, conducted code review for exploitation indicators, updated dependency scanning tools",
    lessonsLearned:
      "Implemented automated dependency update pipeline, subscribed to security advisories for all critical dependencies",
    resolvedAt: daysAgo(8),
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
    isMockDrill: false,
  },

  // Smart Contract Vulnerabilities
  {
    title: "Smart Contract Reentrancy Vulnerability Identified",
    description:
      "[DEMO DATA] Internal audit identified potential reentrancy vulnerability in staking rewards distribution contract. Vulnerability was theoretical - no exploitation attempted. Contract upgrade deployed through timelock.",
    severity: "high",
    status: "resolved",
    affectedSystems: "Staking Contract, Ethereum Mainnet Deployment",
    responseActions:
      "Paused affected contract function, deployed patched contract through governance, conducted third-party audit of fix",
    lessonsLearned:
      "Added reentrancy guard patterns to all state-changing functions, implemented pre-deployment formal verification",
    resolvedAt: daysAgo(50),
    createdAt: daysAgo(55),
    updatedAt: daysAgo(50),
    isMockDrill: false,
  },
  {
    title: "Oracle Manipulation Risk Assessment",
    description:
      "[DEMO DATA] Security researcher reported potential oracle manipulation vector in price feed integration. Assessment confirmed low practical exploitability due to existing safeguards. Additional protections implemented as defense-in-depth.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Price Oracle Integration, DeFi Lending Module",
    responseActions:
      "Added TWAP price smoothing, implemented circuit breakers for extreme price movements, updated oracle documentation",
    lessonsLearned:
      "Established bug bounty program tiers for oracle-related findings, added oracle manipulation testing to security review checklist",
    resolvedAt: daysAgo(60),
    createdAt: daysAgo(65),
    updatedAt: daysAgo(60),
    isMockDrill: false,
  },

  // Active/Investigating Incidents
  {
    title: "Unusual Outbound Traffic Pattern Investigation",
    description:
      "[DEMO DATA] Network monitoring detected unusual outbound traffic patterns from development environment. Initial analysis suggests potential misconfigured service. Investigation ongoing to confirm no data exfiltration.",
    severity: "medium",
    status: "open",
    affectedSystems: "Development Environment, Network Egress",
    responseActions:
      "Isolated affected development instance, initiated forensic analysis, reviewing network logs for past 72 hours",
    lessonsLearned: null,
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(2),
    isMockDrill: false,
  },
  {
    title: "Third-Party Integration Anomaly Detection",
    description:
      "[DEMO DATA] Anomaly detection system flagged unusual request patterns from authorized third-party integration. Partner has been contacted for clarification. Precautionary rate limiting applied.",
    severity: "low",
    status: "open",
    affectedSystems: "API Gateway, Partner Integration",
    responseActions:
      "Applied precautionary rate limits, contacted integration partner, monitoring for further anomalies",
    lessonsLearned: null,
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(1),
    isMockDrill: false,
  },
];

// ============================================
// BREACH INCIDENTS - 7 sample records
// ============================================

const sampleBreachIncidents: Omit<InsertBreachIncident, "id">[] = [
  // Minor Data Breaches (Resolved)
  {
    incidentNumber: "BR-2025-001",
    incidentTitle: "Employee Email Misdirection - Customer Support Ticket",
    incidentDescription:
      "[DEMO DATA] Customer support agent accidentally sent support ticket details to wrong email address. Email contained customer name, email address, and general inquiry details. No financial or authentication data exposed. Recipient confirmed deletion.",
    discoveryDate: daysAgo(45),
    occurrenceDate: daysAgo(46),
    incidentType: "accidental_disclosure",
    severity: "low",
    dataCategories: ["Personal Identifiers", "Contact Information"],
    dataSubjectsAffected: 1,
    dataSubjectCategories: ["Customers"],
    riskToRights: "unlikely",
    riskAssessmentNotes:
      "Single individual affected. Data was non-sensitive general inquiry. Recipient confirmed deletion within 2 hours.",
    authorityNotificationRequired: false,
    individualNotificationRequired: true,
    individualsNotifiedAt: daysAgo(44),
    notificationMethod: "email",
    jurisdictionsAffected: ["ccpa"],
    containmentActions:
      "Contacted unintended recipient, obtained written confirmation of deletion, suspended affected email account pending retraining",
    remediationActions:
      "Conducted remedial privacy training for affected agent, implemented email address verification step for external communications",
    preventionMeasures:
      "Added autocomplete restrictions for external email domains, implemented data loss prevention rules for support communications",
    status: "closed",
    resolvedAt: daysAgo(40),
    createdAt: daysAgo(45),
    updatedAt: daysAgo(40),
  },
  {
    incidentNumber: "BR-2025-002",
    incidentTitle: "Temporary Logging of Unhashed Email Addresses",
    incidentDescription:
      "[DEMO DATA] Development oversight resulted in email addresses being logged in plaintext for approximately 4 hours during routine deployment. Logs were access-restricted and have been securely deleted. No external access to logs detected.",
    discoveryDate: daysAgo(30),
    occurrenceDate: daysAgo(30),
    incidentType: "misconfiguration",
    severity: "medium",
    dataCategories: ["Contact Information"],
    dataSubjectsAffected: 2500,
    dataSubjectCategories: ["Customers"],
    riskToRights: "unlikely",
    riskAssessmentNotes:
      "Logs were internal only with restricted access. No evidence of log access during exposure window. Data limited to email addresses only.",
    authorityNotificationRequired: false,
    individualNotificationRequired: false,
    jurisdictionsAffected: ["gdpr", "ccpa"],
    containmentActions:
      "Immediately reverted deployment, deleted affected log files, implemented additional log sanitization",
    remediationActions:
      "Updated deployment checklist, added automated PII scanning to log output validation",
    preventionMeasures:
      "Deployed real-time log sanitization middleware, added pre-deployment security checks for logging configurations",
    status: "closed",
    resolvedAt: daysAgo(25),
    createdAt: daysAgo(30),
    updatedAt: daysAgo(25),
  },
  {
    incidentNumber: "BR-2025-003",
    incidentTitle: "Vendor Subprocessor Data Exposure - Analytics Platform",
    incidentDescription:
      "[DEMO DATA] Analytics vendor notified us of a security incident affecting their infrastructure. Our customer behavioral data (anonymized) may have been accessed. Vendor confirmed no PII was exposed due to our data minimization practices.",
    discoveryDate: daysAgo(60),
    occurrenceDate: daysAgo(65),
    incidentType: "vendor_breach",
    severity: "medium",
    dataCategories: ["IP Addresses"],
    dataSubjectsAffected: 15000,
    dataSubjectCategories: ["Customers"],
    riskToRights: "possible",
    riskAssessmentNotes:
      "Data was pseudonymized before transmission to vendor. IP addresses were the only potentially identifying data. Vendor has remediated their systems.",
    authorityNotificationRequired: true,
    authorityNotifiedAt: daysAgo(58),
    authorityReference: "ICO-REF-2025-12345",
    individualNotificationRequired: false,
    jurisdictionsAffected: ["gdpr", "uk_gdpr"],
    containmentActions:
      "Suspended data transmission to vendor, conducted impact assessment, reviewed vendor security documentation",
    remediationActions:
      "Obtained updated security attestations from vendor, revised DPA terms, implemented additional encryption for vendor data transfers",
    preventionMeasures:
      "Enhanced vendor security review process, implemented real-time monitoring of vendor security posture",
    status: "closed",
    resolvedAt: daysAgo(45),
    createdAt: daysAgo(60),
    updatedAt: daysAgo(45),
  },

  // Near-Miss Incidents
  {
    incidentNumber: "BR-2025-004",
    incidentTitle: "Near-Miss: Phishing Attack Intercepted Before Data Access",
    incidentDescription:
      "[DEMO DATA] Sophisticated phishing attack targeted customer success team. One employee clicked malicious link but was blocked by endpoint protection. No credentials were compromised and no data access occurred. Classified as near-miss.",
    discoveryDate: daysAgo(20),
    occurrenceDate: daysAgo(20),
    incidentType: "phishing",
    severity: "low",
    dataCategories: [],
    dataSubjectsAffected: 0,
    dataSubjectCategories: [],
    riskToRights: "unlikely",
    riskAssessmentNotes:
      "Attack was successfully blocked at endpoint level. No data was accessed or exfiltrated. Employee reported incident within 5 minutes of occurrence.",
    authorityNotificationRequired: false,
    individualNotificationRequired: false,
    jurisdictionsAffected: [],
    containmentActions:
      "Blocked phishing domain across organization, quarantined related emails, scanned affected endpoint",
    remediationActions:
      "Conducted targeted phishing awareness training, updated email filtering rules",
    preventionMeasures:
      "Implemented advanced threat protection, enhanced phishing simulation training program",
    status: "closed",
    resolvedAt: daysAgo(18),
    createdAt: daysAgo(20),
    updatedAt: daysAgo(18),
  },
  {
    incidentNumber: "BR-2025-005",
    incidentTitle: "Near-Miss: Unauthorized Access Attempt Blocked by MFA",
    incidentDescription:
      "[DEMO DATA] Valid credentials from a compromised external breach were used to attempt login. MFA challenge was not completed. Account was flagged and credentials were proactively reset. No unauthorized access achieved.",
    discoveryDate: daysAgo(15),
    occurrenceDate: daysAgo(15),
    incidentType: "unauthorized_access",
    severity: "medium",
    dataCategories: [],
    dataSubjectsAffected: 0,
    dataSubjectCategories: [],
    riskToRights: "unlikely",
    riskAssessmentNotes:
      "MFA effectively prevented unauthorized access. Affected user confirmed they did not initiate the login attempt. Password was from a third-party breach.",
    authorityNotificationRequired: false,
    individualNotificationRequired: false,
    jurisdictionsAffected: [],
    containmentActions:
      "Force-reset affected credentials, notified user of attempted access, enhanced account monitoring",
    remediationActions:
      "Enrolled user in password manager training, implemented breach credential monitoring for all users",
    preventionMeasures:
      "Integrated Have I Been Pwned API for credential screening, mandatory password changes for detected breached credentials",
    status: "closed",
    resolvedAt: daysAgo(14),
    createdAt: daysAgo(15),
    updatedAt: daysAgo(14),
  },

  // Active Breach Under Investigation
  {
    incidentNumber: "BR-2025-006",
    incidentTitle: "Potential Unauthorized API Access - Investigation Active",
    incidentDescription:
      "[DEMO DATA] Security monitoring detected unusual API access patterns from an authorized integration partner. Pattern suggests potential credential compromise on partner side. Investigation ongoing to determine scope and impact.",
    discoveryDate: hoursAgo(36),
    occurrenceDate: hoursAgo(48),
    incidentType: "unauthorized_access",
    severity: "high",
    dataCategories: ["Personal Identifiers", "Financial Data"],
    dataSubjectsAffected: null,
    dataSubjectCategories: ["Customers"],
    riskToRights: "possible",
    riskAssessmentNotes:
      "Scope still being determined. Partner has been contacted and is cooperating with investigation. Affected API endpoints have been rate-limited.",
    authorityNotificationRequired: null,
    individualNotificationRequired: null,
    jurisdictionsAffected: ["gdpr", "ccpa", "uk_gdpr"],
    containmentActions:
      "Rate-limited partner API access, initiated forensic log analysis, contacted partner security team",
    remediationActions: "Investigation ongoing - remediation plan pending scope determination",
    preventionMeasures: null,
    deadlines: [
      {
        jurisdiction: "gdpr",
        authorityDeadline: daysFromNow(2).toISOString(),
        individualDeadline: daysFromNow(30).toISOString(),
        status: "pending",
      },
    ],
    status: "investigating",
    createdAt: hoursAgo(36),
    updatedAt: hoursAgo(2),
  },
  {
    incidentNumber: "BR-2025-007",
    incidentTitle: "Customer Data Export Request Handling Error",
    incidentDescription:
      "[DEMO DATA] DSAR data export was accidentally sent to incorrect email address provided by customer. Export contained customer's own transaction history and profile data. Investigation determining if customer provided incorrect email or if data entry error occurred.",
    discoveryDate: hoursAgo(12),
    occurrenceDate: hoursAgo(18),
    incidentType: "accidental_disclosure",
    severity: "medium",
    dataCategories: [
      "Personal Identifiers",
      "Contact Information",
      "Financial Data",
      "Wallet Addresses",
    ],
    dataSubjectsAffected: 1,
    dataSubjectCategories: ["Customers"],
    riskToRights: "likely",
    riskAssessmentNotes:
      "Customer's complete data export was sent to unverified email. Attempting to contact recipient for deletion confirmation. Financial transaction data was included.",
    authorityNotificationRequired: true,
    individualNotificationRequired: true,
    jurisdictionsAffected: ["gdpr", "uk_gdpr"],
    containmentActions:
      "Attempted to contact recipient, suspended automated DSAR exports pending review, initiated root cause analysis",
    remediationActions:
      "Reviewing DSAR export verification procedures, planning enhanced email verification for data exports",
    preventionMeasures: null,
    deadlines: [
      {
        jurisdiction: "gdpr",
        authorityDeadline: daysFromNow(3).toISOString(),
        individualDeadline: daysFromNow(7).toISOString(),
        status: "pending",
      },
    ],
    status: "open",
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(1),
  },
];

// ============================================
// BCDR PLANS - 3 plans for tests to reference
// ============================================

const sampleBcdrPlans: Omit<InsertBcdrPlan, "id">[] = [
  {
    planName: "Core Platform Business Continuity Plan",
    planType: "bcp",
    description:
      "Comprehensive business continuity plan covering core trading platform, custody services, and customer support operations.",
    scope: "Trading API, Custody Infrastructure, Customer Portal, Support Systems",
    rto: 4,
    rpo: 1,
    version: "3.2",
    testFrequency: "quarterly",
    lastTestDate: daysAgo(45),
    nextTestDate: daysFromNow(45),
    createdAt: daysAgo(365),
    updatedAt: daysAgo(30),
  },
  {
    planName: "Data Center Disaster Recovery Plan",
    planType: "drp",
    description:
      "Disaster recovery procedures for primary data center failure, including failover to secondary region and data restoration procedures.",
    scope: "All Production Infrastructure, Database Clusters, Blockchain Nodes",
    rto: 2,
    rpo: 0.5,
    version: "2.1",
    testFrequency: "semi_annual",
    lastTestDate: daysAgo(90),
    nextTestDate: daysFromNow(90),
    createdAt: daysAgo(400),
    updatedAt: daysAgo(60),
  },
  {
    planName: "Cryptocurrency Operations Continuity Plan",
    planType: "coop",
    description:
      "Continuity of operations plan for critical cryptocurrency operations including hot wallet management, cold storage access, and blockchain transaction processing.",
    scope: "Hot Wallet Systems, Cold Storage, Blockchain Nodes, Key Management",
    rto: 1,
    rpo: 0,
    version: "1.5",
    testFrequency: "annual",
    lastTestDate: daysAgo(180),
    nextTestDate: daysFromNow(185),
    createdAt: daysAgo(300),
    updatedAt: daysAgo(90),
  },
];

// ============================================
// BCDR TESTS - 6 sample records
// ============================================

const createBcdrTests = (planIds: string[]): Omit<InsertBcdrTest, "id">[] => [
  // Business Continuity Tests
  {
    planId: planIds[0],
    testName: "Q4 2025 Business Continuity Tabletop Exercise",
    testType: "tabletop",
    testDate: daysAgo(45),
    duration: 180,
    scenario:
      "Simulated scenario: Primary data center experiences extended power outage during peak trading hours. Teams must coordinate failover procedures and customer communication.",
    objectives: [
      "Validate communication protocols between teams",
      "Test decision-making processes for failover initiation",
      "Assess customer notification procedures",
      "Review third-party vendor coordination",
    ],
    status: "passed",
    rtoAchieved: 3,
    rpoAchieved: 1,
    findings: [
      "Communication between security and operations teams was effective",
      "Customer notification templates were well-prepared",
      "Vendor emergency contacts were up-to-date",
    ],
    issuesIdentified: [
      "Need clearer escalation path for weekend incidents",
      "Some team members unclear on secondary communication channels",
    ],
    lessonsLearned:
      "Established dedicated incident Slack channel for all BCP exercises. Updated on-call rotation to ensure 24/7 decision-maker availability.",
    actionItems: [
      {
        item: "Update weekend escalation procedures",
        owner: "Security Lead",
        dueDate: daysFromNow(14).toISOString(),
        status: "completed",
      },
      {
        item: "Conduct training on backup communication tools",
        owner: "IT Manager",
        dueDate: daysFromNow(30).toISOString(),
        status: "in_progress",
      },
    ],
    createdAt: daysAgo(45),
    updatedAt: daysAgo(40),
  },
  {
    planId: planIds[0],
    testName: "Customer Support Failover Walkthrough",
    testType: "walkthrough",
    testDate: daysAgo(120),
    duration: 120,
    scenario:
      "Step-by-step review of customer support system failover to backup provider. Includes ticket migration, knowledge base access, and phone system rerouting.",
    objectives: [
      "Document exact steps for support system failover",
      "Verify backup system access credentials",
      "Test ticket data export and import",
      "Confirm phone routing can be changed remotely",
    ],
    status: "passed_with_findings",
    rtoAchieved: 5,
    rpoAchieved: 2,
    findings: [
      "Failover procedure documentation was accurate",
      "Phone routing change process verified",
    ],
    issuesIdentified: [
      "Ticket export process took longer than expected",
      "Some agents lacked credentials for backup system",
    ],
    lessonsLearned:
      "Pre-provisioned backup system accounts for all support staff. Implemented automated daily ticket sync to reduce export time.",
    actionItems: [
      {
        item: "Provision backup system accounts for all agents",
        owner: "Support Manager",
        dueDate: daysAgo(90).toISOString(),
        status: "completed",
      },
      {
        item: "Implement automated ticket sync",
        owner: "DevOps",
        dueDate: daysAgo(60).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(120),
    updatedAt: daysAgo(110),
  },

  // Disaster Recovery Drills
  {
    planId: planIds[1],
    testName: "Database Failover Simulation - Primary to Secondary Region",
    testType: "simulation",
    testDate: daysAgo(90),
    duration: 240,
    scenario:
      "Full simulation of primary database cluster failure. Secondary region database assumes primary role. Test includes data consistency verification and application reconnection.",
    objectives: [
      "Verify automatic failover triggers correctly",
      "Measure actual RTO and RPO achieved",
      "Test data consistency after failover",
      "Verify application automatic reconnection",
    ],
    status: "passed",
    rtoAchieved: 1,
    rpoAchieved: 0,
    findings: [
      "Automatic failover completed in 45 seconds",
      "Zero data loss confirmed through transaction verification",
      "All applications reconnected within 90 seconds",
    ],
    issuesIdentified: [
      "One legacy service required manual restart",
      "Monitoring alerts were slightly delayed",
    ],
    lessonsLearned:
      "Upgraded legacy service connection pooling. Tuned monitoring alert thresholds for faster detection.",
    actionItems: [
      {
        item: "Upgrade legacy service database driver",
        owner: "Backend Lead",
        dueDate: daysAgo(60).toISOString(),
        status: "completed",
      },
      {
        item: "Adjust monitoring alert sensitivity",
        owner: "SRE Team",
        dueDate: daysAgo(75).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(90),
    updatedAt: daysAgo(85),
  },
  {
    planId: planIds[1],
    testName: "Full Region Failover Test - Production Load",
    testType: "full_failover",
    testDate: daysAgo(180),
    duration: 480,
    scenario:
      "Complete failover of all production services from primary region to disaster recovery region. Conducted during maintenance window with production traffic.",
    objectives: [
      "Execute full regional failover under production load",
      "Measure customer impact during transition",
      "Test failback procedures",
      "Validate DR region capacity",
    ],
    status: "passed_with_findings",
    rtoAchieved: 2,
    rpoAchieved: 0,
    findings: [
      "Failover completed within RTO target",
      "Customer-facing impact was 4 minutes of degraded service",
      "Failback procedure completed successfully",
    ],
    issuesIdentified: [
      "DR region showed higher latency for APAC customers",
      "Some cached data required refresh after failback",
      "CDN configuration needed manual update",
    ],
    lessonsLearned:
      "Implemented automatic CDN failover configuration. Added APAC edge location to DR region. Improved cache invalidation procedures.",
    actionItems: [
      {
        item: "Add APAC edge locations to DR configuration",
        owner: "Infrastructure",
        dueDate: daysAgo(150).toISOString(),
        status: "completed",
      },
      {
        item: "Automate CDN failover",
        owner: "DevOps",
        dueDate: daysAgo(120).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(180),
    updatedAt: daysAgo(170),
  },

  // Backup Restore Tests
  {
    planId: planIds[2],
    testName: "Cold Storage Key Recovery Test",
    testType: "restore_test",
    testDate: daysAgo(180),
    duration: 360,
    scenario:
      "Full test of cold storage key recovery procedures including retrieval from secure facility, key reconstruction, and transaction signing verification.",
    objectives: [
      "Verify key shard retrieval from secure facilities",
      "Test key reconstruction procedures",
      "Validate signing capability with recovered keys",
      "Measure total recovery time",
    ],
    status: "passed",
    rtoAchieved: 4,
    rpoAchieved: 0,
    findings: [
      "All key shards successfully retrieved from distributed facilities",
      "Key reconstruction completed without errors",
      "Test transaction signed and verified on testnet",
    ],
    issuesIdentified: [
      "Physical travel to one facility took longer than planned",
      "One HSM required firmware update before use",
    ],
    lessonsLearned:
      "Established pre-positioned key recovery kits at each facility. Implemented quarterly HSM firmware verification schedule.",
    actionItems: [
      {
        item: "Deploy key recovery kits to all facilities",
        owner: "Security",
        dueDate: daysAgo(150).toISOString(),
        status: "completed",
      },
      {
        item: "Create HSM maintenance schedule",
        owner: "Security",
        dueDate: daysAgo(160).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(180),
    updatedAt: daysAgo(175),
  },
  {
    planId: planIds[2],
    testName: "Hot Wallet Backup Restoration Test",
    testType: "restore_test",
    testDate: daysAgo(30),
    duration: 120,
    scenario:
      "Test restoration of hot wallet system from encrypted backup. Includes decryption, key import, and balance verification across multiple blockchains.",
    objectives: [
      "Verify backup decryption procedures",
      "Test key import to fresh HSM",
      "Validate wallet balances match blockchain state",
      "Confirm transaction capability after restore",
    ],
    status: "passed",
    rtoAchieved: 1,
    rpoAchieved: 0,
    findings: [
      "Backup decryption completed in 15 minutes",
      "All keys successfully imported",
      "Balances verified across Ethereum, Polygon, and Arbitrum",
    ],
    issuesIdentified: ["Documentation for one chain was outdated"],
    lessonsLearned:
      "Updated restoration documentation for all supported chains. Implemented quarterly documentation review process.",
    actionItems: [
      {
        item: "Review and update all chain-specific documentation",
        owner: "Documentation",
        dueDate: daysAgo(15).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(25),
  },
];

/**
 * Seed incident, breach, and BCDR data
 * Creates comprehensive sample data for security incident management demonstration
 */
export async function seedIncidentBreachData() {
  logger.info("Starting incident, breach, and BCDR seed...");

  try {
    // Check for existing data
    const existingIncidents = await db.select().from(incidents).limit(1);
    const existingBreaches = await db.select().from(breachIncidents).limit(1);
    const existingBcdrPlans = await db.select().from(bcdrPlans).limit(1);

    // Seed Incidents
    if (existingIncidents.length === 0) {
      logger.info("Seeding security incidents...");
      for (const incident of sampleIncidents) {
        await db.insert(incidents).values(incident);
      }
      logger.info(`Seeded ${sampleIncidents.length} security incidents`);
    } else {
      logger.info("Security incidents already exist, skipping...");
    }

    // Seed Breach Incidents
    if (existingBreaches.length === 0) {
      logger.info("Seeding breach incidents...");
      for (const breach of sampleBreachIncidents) {
        await db.insert(breachIncidents).values(breach);
      }
      logger.info(`Seeded ${sampleBreachIncidents.length} breach incidents`);
    } else {
      logger.info("Breach incidents already exist, skipping...");
    }

    // Seed BCDR Plans and Tests
    if (existingBcdrPlans.length === 0) {
      logger.info("Seeding BCDR plans...");
      const createdPlanIds: string[] = [];

      for (const plan of sampleBcdrPlans) {
        const [createdPlan] = await db
          .insert(bcdrPlans)
          .values(plan)
          .returning({ id: bcdrPlans.id });
        createdPlanIds.push(createdPlan.id);
      }
      logger.info(`Seeded ${sampleBcdrPlans.length} BCDR plans`);

      // Seed BCDR Tests using created plan IDs
      logger.info("Seeding BCDR tests...");
      const bcdrTestData = createBcdrTests(createdPlanIds);
      for (const test of bcdrTestData) {
        await db.insert(bcdrTests).values(test);
      }
      logger.info(`Seeded ${bcdrTestData.length} BCDR tests`);
    } else {
      logger.info("BCDR plans already exist, skipping...");
    }

    logger.info("Incident, breach, and BCDR seed completed successfully!");
  } catch (error) {
    logger.error("Error seeding incident/breach/BCDR data:", error);
    throw error;
  }
}

export default seedIncidentBreachData;
