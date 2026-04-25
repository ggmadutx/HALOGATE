/**
 * Customer Portal Incidents & Breach Management Seed
 * Comprehensive seed for security incidents, breach notifications, and BCDR tests
 * Tailored for blockchain/crypto compliance platform
 */

import { db } from "../db";
import { logger } from "../logger";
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

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

// ============================================
// INCIDENT RECORDS - 10 comprehensive records
// Covering all required incident types
// ============================================

const incidentRecords: Omit<InsertIncident, "id">[] = [
  // 1. Security Breach - Critical - Resolved
  {
    title: "Smart Contract Exploit - Flash Loan Attack on Lending Protocol",
    description:
      "[DEMO DATA] A sophisticated flash loan attack exploited a price oracle manipulation vulnerability in the DeFi lending module. Attacker borrowed 50,000 ETH, manipulated the price feed, and extracted approximately $2.3M in assets before circuit breakers activated. Root cause: Oracle TWAP window was insufficient for large positions.",
    severity: "critical",
    status: "resolved",
    affectedSystems: "Lending Protocol, Price Oracle, Liquidity Pools",
    responseActions:
      "Emergency pause of lending contracts. Activated incident response team. Engaged blockchain forensics firm. Froze identified attacker addresses on partnered exchanges. Deployed hotfix with improved oracle protections.",
    lessonsLearned:
      "Implemented 30-minute TWAP instead of 10-minute. Added position size limits relative to liquidity. Introduced multi-oracle aggregation with outlier rejection.",
    resolvedAt: daysAgo(25),
    createdAt: daysAgo(30),
    updatedAt: daysAgo(25),
    isMockDrill: false,
  },
  // 2. Data Leak - High - Resolved
  {
    title: "Customer KYC Document Exposure via Misconfigured Storage Bucket",
    description:
      "[DEMO DATA] Security researcher reported publicly accessible cloud storage bucket containing 847 customer KYC verification documents. Bucket was misconfigured during infrastructure migration 14 days prior. Documents included passport scans, proof of address, and selfie verification photos.",
    severity: "high",
    status: "resolved",
    affectedSystems: "Cloud Storage (GCS), KYC Verification System, Infrastructure Pipeline",
    responseActions:
      "Immediately restricted bucket access. Rotated all access credentials. Conducted full audit of all storage configurations. Notified affected customers within 48 hours. Filed regulatory notifications with ICO (UK) and CNIL (France).",
    lessonsLearned:
      "Implemented Organization Policy constraints preventing public bucket creation. Added automated storage security scanning in CI/CD. Mandated encryption-at-rest with customer-managed keys for all PII.",
    resolvedAt: daysAgo(18),
    createdAt: daysAgo(22),
    updatedAt: daysAgo(18),
    isMockDrill: false,
  },
  // 3. System Outage - High - Resolved
  {
    title: "Complete Trading Platform Outage - Database Connection Pool Exhaustion",
    description:
      "[DEMO DATA] Trading platform experienced complete outage lasting 47 minutes during peak Asian market hours. Root cause: A code deployment introduced a connection leak that gradually exhausted the database connection pool. Affected approximately 12,000 active users unable to execute trades.",
    severity: "high",
    status: "resolved",
    affectedSystems: "Trading Engine, Order Management, PostgreSQL Cluster, API Gateway",
    responseActions:
      "Rolled back deployment. Restarted affected services with increased connection pool limits. Issued public status update within 15 minutes. Compensated affected users for missed trading opportunities.",
    lessonsLearned:
      "Added connection pool monitoring with alerting at 70% utilization. Implemented staged rollouts with automatic rollback triggers. Enhanced load testing to include connection lifecycle scenarios.",
    resolvedAt: daysAgo(12),
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
    isMockDrill: false,
  },
  // 4. Phishing Attack - Medium - Resolved
  {
    title: "Targeted Spear Phishing Campaign Against Treasury Operations",
    description:
      "[DEMO DATA] Sophisticated spear phishing campaign targeted treasury team members using deepfake video of CEO requesting urgent stablecoin transfer. Two employees received convincing emails with spoofed sender addresses and fake Zoom meeting links. Security awareness training triggered immediate reporting.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "Email Gateway, Video Conferencing, Treasury Management",
    responseActions:
      "Blocked attacker infrastructure. Quarantined phishing emails. Issued company-wide security alert. Implemented verbal callback verification for all treasury operations exceeding $50,000.",
    lessonsLearned:
      "Deployed advanced deepfake detection for video calls. Enhanced email authentication with strict DMARC enforcement. Added multi-person approval requirement for large transfers.",
    resolvedAt: daysAgo(8),
    createdAt: daysAgo(10),
    updatedAt: daysAgo(8),
    isMockDrill: false,
  },
  // 5. Ransomware - Critical - Resolved
  {
    title: "Ransomware Attack on Development Environment - REvil Variant",
    description:
      "[DEMO DATA] REvil ransomware variant infiltrated development environment through compromised npm package dependency. Approximately 15 developer workstations and 3 staging servers encrypted. Production systems remained unaffected due to network segmentation. No ransom paid; systems restored from backups.",
    severity: "critical",
    status: "resolved",
    affectedSystems: "Development Workstations, Staging Servers, CI/CD Pipeline, Source Control",
    responseActions:
      "Isolated affected systems. Engaged incident response retainer (CrowdStrike). Rebuilt all development systems from gold images. Rotated all credentials. Conducted forensic analysis of attack vector.",
    lessonsLearned:
      "Implemented software bill of materials (SBOM) tracking. Added automated vulnerability scanning for all dependencies. Deployed EDR on all developer machines. Enhanced network segmentation between dev/staging/prod.",
    resolvedAt: daysAgo(35),
    createdAt: daysAgo(42),
    updatedAt: daysAgo(35),
    isMockDrill: false,
  },
  // 6. Unauthorized Access - Medium - Resolved
  {
    title: "Former Employee Retained Admin Access Post-Termination",
    description:
      "[DEMO DATA] Audit revealed former system administrator retained VPN and cloud console access for 23 days after termination. Individual accessed monitoring dashboards 4 times during this period. No evidence of data exfiltration or malicious activity. Access was through missed offboarding checklist item.",
    severity: "medium",
    status: "resolved",
    affectedSystems: "VPN Gateway, AWS Console, Monitoring Dashboards, Identity Provider",
    responseActions:
      "Immediately revoked all remaining access. Conducted comprehensive access audit for all terminated employees in past 12 months. Reviewed access logs for any suspicious activity.",
    lessonsLearned:
      "Implemented automated offboarding workflow integrated with HR system. Added weekly orphaned account detection. Mandated 24-hour access termination SLA for departures.",
    resolvedAt: daysAgo(45),
    createdAt: daysAgo(48),
    updatedAt: daysAgo(45),
    isMockDrill: false,
  },
  // 7. Third Party Breach - High - Resolved
  {
    title: "KYC Provider Security Incident - Customer Data Potentially Exposed",
    description:
      "[DEMO DATA] Third-party KYC verification provider (Onfido) notified us of security incident affecting their infrastructure. Approximately 3,200 of our customer verification records may have been accessed. Data included names, dates of birth, and document images. No financial or wallet data exposed.",
    severity: "high",
    status: "resolved",
    affectedSystems: "KYC Integration, Customer Verification Pipeline, Vendor Data Processing",
    responseActions:
      "Suspended new verification submissions pending investigation. Coordinated with vendor on impact assessment. Notified affected customers. Filed DPA notifications with relevant authorities. Activated credit monitoring for affected individuals.",
    lessonsLearned:
      "Enhanced vendor security assessment requirements. Implemented data minimization for vendor integrations. Added real-time vendor security posture monitoring through SecurityScorecard.",
    resolvedAt: daysAgo(55),
    createdAt: daysAgo(65),
    updatedAt: daysAgo(55),
    isMockDrill: false,
  },
  // 8. Regulatory Inquiry - Low - Closed
  {
    title: "NYDFS Inquiry Regarding Cryptocurrency Custody Practices",
    description:
      "[DEMO DATA] Received formal inquiry from NYDFS regarding cryptocurrency custody controls and segregation practices following industry-wide review. Provided comprehensive documentation of custody procedures, audit reports, and proof of reserves attestation. No enforcement action taken.",
    severity: "low",
    status: "closed",
    affectedSystems: "Custody Infrastructure, Compliance Documentation, Audit Records",
    responseActions:
      "Assembled response team with legal counsel. Compiled requested documentation within 15-day deadline. Conducted voluntary on-site walkthrough of custody controls. Provided additional clarifications as requested.",
    lessonsLearned:
      "Established regulatory response playbook with pre-prepared documentation packages. Enhanced proof of reserves frequency from quarterly to monthly. Implemented always-audit-ready documentation standards.",
    resolvedAt: daysAgo(90),
    createdAt: daysAgo(120),
    updatedAt: daysAgo(90),
    isMockDrill: false,
  },
  // 9. Active Incident - Security Breach - Open/Investigating
  {
    title: "Anomalous Blockchain Transaction Pattern Under Investigation",
    description:
      "[DEMO DATA] On-chain monitoring detected unusual transaction patterns from institutional client wallet suggesting potential unauthorized access. Pattern shows systematic small transfers to previously unknown addresses. Client has been contacted and investigation is ongoing.",
    severity: "high",
    status: "open",
    affectedSystems: "Transaction Monitoring, Blockchain Analytics, Client Wallet Infrastructure",
    responseActions:
      "Flagged suspicious addresses. Contacted client for verification. Engaged blockchain analytics provider for tracing. Prepared SAR filing pending investigation outcome.",
    lessonsLearned: null,
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(2),
    isMockDrill: false,
  },
  // 10. Active Incident - System Outage - Contained
  {
    title: "Ethereum Node Synchronization Issues After Network Upgrade",
    description:
      "[DEMO DATA] Following Ethereum network upgrade, 2 of 5 Ethereum execution layer nodes experiencing synchronization delays. Nodes are approximately 150 blocks behind head. Trading services unaffected due to node redundancy. Engineering team implementing fixes.",
    severity: "medium",
    status: "open",
    affectedSystems: "Ethereum Nodes, Blockchain Infrastructure, Transaction Processing",
    responseActions:
      "Routed traffic to healthy nodes. Increased monitoring frequency. Cleared node database and initiating resync. Coordinating with node client maintainers.",
    lessonsLearned: null,
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(1),
    isMockDrill: false,
  },
];

// ============================================
// BREACH NOTIFICATION RECORDS - 6 records
// With DPA notifications and GDPR 72-hour compliance
// ============================================

const breachRecords: Omit<InsertBreachIncident, "id">[] = [
  // 1. Major breach with full DPA notification
  {
    incidentNumber: "BRN-2025-001",
    incidentTitle: "Customer KYC Document Cloud Storage Exposure",
    incidentDescription:
      "[DEMO DATA] Publicly accessible cloud storage bucket exposed 847 customer KYC documents including passport scans, proof of address, and selfie verification photos. Exposure duration approximately 14 days before detection by security researcher.",
    discoveryDate: daysAgo(22),
    occurrenceDate: daysAgo(36),
    incidentType: "misconfiguration",
    severity: "high",
    dataCategories: [
      "Government IDs",
      "Personal Identifiers",
      "Biometric Data",
      "Contact Information",
    ],
    dataSubjectsAffected: 847,
    dataSubjectCategories: ["Customers"],
    riskToRights: "high",
    riskAssessmentNotes:
      "High risk due to exposure of government identity documents which could facilitate identity theft. Passport numbers, addresses, and biometric facial data exposed. Long exposure window increases risk of unauthorized access.",
    authorityNotificationRequired: true,
    authorityNotifiedAt: daysAgo(21), // Within 72 hours of discovery
    authorityReference: "ICO-2025-BR-0847, CNIL-2025-NT-3892",
    individualNotificationRequired: true,
    individualsNotifiedAt: daysAgo(20),
    notificationMethod: "email",
    jurisdictionsAffected: ["gdpr", "uk_gdpr", "ccpa"],
    containmentActions:
      "Immediately restricted bucket access. Rotated all access credentials. Conducted comprehensive audit of all storage configurations.",
    remediationActions:
      "Implemented Organization Policy constraints. Added automated storage security scanning. Deployed customer-managed encryption for all PII storage.",
    preventionMeasures:
      "Infrastructure-as-code security policies. Pre-deployment security validation. Quarterly storage configuration audits.",
    dpaNotifications: [
      {
        regulator: "ICO (UK)",
        notificationDate: daysAgo(21).toISOString(),
        reference: "ICO-2025-BR-0847",
        affectedSubjects: 312,
        status: "acknowledged",
      },
      {
        regulator: "CNIL (France)",
        notificationDate: daysAgo(21).toISOString(),
        reference: "CNIL-2025-NT-3892",
        affectedSubjects: 189,
        status: "under_review",
      },
      {
        regulator: "California AG (CCPA)",
        notificationDate: daysAgo(20).toISOString(),
        reference: "CCPA-2025-0412",
        affectedSubjects: 346,
        status: "acknowledged",
      },
    ],
    status: "closed",
    resolvedAt: daysAgo(18),
    createdAt: daysAgo(22),
    updatedAt: daysAgo(18),
  },
  // 2. Third-party vendor breach
  {
    incidentNumber: "BRN-2025-002",
    incidentTitle: "KYC Provider Security Incident - Onfido Data Exposure",
    incidentDescription:
      "[DEMO DATA] Third-party KYC provider notified of security incident affecting their infrastructure. Approximately 3,200 customer verification records potentially accessed including names, dates of birth, and identity document images.",
    discoveryDate: daysAgo(65),
    occurrenceDate: daysAgo(72),
    incidentType: "vendor_breach",
    severity: "high",
    dataCategories: [
      "Personal Identifiers",
      "Government IDs",
      "Contact Information",
      "Biometric Data",
    ],
    dataSubjectsAffected: 3200,
    dataSubjectCategories: ["Customers"],
    riskToRights: "likely",
    riskAssessmentNotes:
      "Identity verification data including passport/ID images exposed through vendor. Risk of identity fraud elevated. Vendor has confirmed no financial or wallet data was involved.",
    authorityNotificationRequired: true,
    authorityNotifiedAt: daysAgo(64),
    authorityReference: "ICO-2025-VB-1847, BfDI-2025-893",
    individualNotificationRequired: true,
    individualsNotifiedAt: daysAgo(62),
    notificationMethod: "email",
    jurisdictionsAffected: ["gdpr", "uk_gdpr"],
    containmentActions:
      "Suspended new verification submissions. Coordinated with vendor incident response. Activated credit monitoring for affected individuals.",
    remediationActions:
      "Enhanced vendor security assessments. Implemented data minimization for vendor integrations. Added continuous vendor security monitoring.",
    preventionMeasures:
      "Quarterly vendor security reviews. Real-time vendor risk scoring. Contractual security incident notification requirements.",
    dpaNotifications: [
      {
        regulator: "ICO (UK)",
        notificationDate: daysAgo(64).toISOString(),
        reference: "ICO-2025-VB-1847",
        affectedSubjects: 1890,
        status: "closed",
      },
      {
        regulator: "BfDI (Germany)",
        notificationDate: daysAgo(64).toISOString(),
        reference: "BfDI-2025-893",
        affectedSubjects: 1310,
        status: "closed",
      },
    ],
    status: "closed",
    resolvedAt: daysAgo(55),
    createdAt: daysAgo(65),
    updatedAt: daysAgo(55),
  },
  // 3. Ransomware-related breach
  {
    incidentNumber: "BRN-2025-003",
    incidentTitle: "Development Environment Ransomware - Potential Code Exposure",
    incidentDescription:
      "[DEMO DATA] REvil ransomware attack on development environment potentially exposed proprietary source code and internal documentation. No customer data confirmed compromised. Analysis indicates attackers may have exfiltrated development database backups containing test data.",
    discoveryDate: daysAgo(42),
    occurrenceDate: daysAgo(42),
    incidentType: "ransomware",
    severity: "medium",
    dataCategories: ["Personal Identifiers", "Contact Information"],
    dataSubjectsAffected: 150,
    dataSubjectCategories: ["Employees", "Contractors"],
    riskToRights: "possible",
    riskAssessmentNotes:
      "Development/test databases may have contained sanitized copies of employee data. No production customer data was in affected systems. Potential exposure of internal contact information.",
    authorityNotificationRequired: true,
    authorityNotifiedAt: daysAgo(41),
    authorityReference: "ICO-2025-RW-0293",
    individualNotificationRequired: true,
    individualsNotifiedAt: daysAgo(40),
    notificationMethod: "email",
    jurisdictionsAffected: ["gdpr", "uk_gdpr"],
    containmentActions:
      "Isolated affected systems. Engaged CrowdStrike for incident response. Rebuilt all development infrastructure from gold images.",
    remediationActions:
      "Implemented SBOM tracking. Deployed EDR on all developer machines. Enhanced network segmentation.",
    preventionMeasures:
      "Automated dependency vulnerability scanning. Development environment isolation. Regular security awareness training.",
    dpaNotifications: [
      {
        regulator: "ICO (UK)",
        notificationDate: daysAgo(41).toISOString(),
        reference: "ICO-2025-RW-0293",
        affectedSubjects: 150,
        status: "closed",
      },
    ],
    status: "closed",
    resolvedAt: daysAgo(35),
    createdAt: daysAgo(42),
    updatedAt: daysAgo(35),
  },
  // 4. Minor accidental disclosure
  {
    incidentNumber: "BRN-2025-004",
    incidentTitle: "Support Ticket Email Misdirection",
    incidentDescription:
      "[DEMO DATA] Customer support agent accidentally sent support ticket response to incorrect email address. Email contained customer name, wallet address prefix, and transaction inquiry details. Recipient confirmed deletion within 4 hours of request.",
    discoveryDate: daysAgo(28),
    occurrenceDate: daysAgo(28),
    incidentType: "accidental_disclosure",
    severity: "low",
    dataCategories: ["Personal Identifiers", "Contact Information", "Wallet Addresses"],
    dataSubjectsAffected: 1,
    dataSubjectCategories: ["Customers"],
    riskToRights: "unlikely",
    riskAssessmentNotes:
      "Single individual affected. Limited data exposure (partial wallet address only). Recipient confirmed deletion. Low probability of harm.",
    authorityNotificationRequired: false,
    individualNotificationRequired: true,
    individualsNotifiedAt: daysAgo(27),
    notificationMethod: "email",
    jurisdictionsAffected: ["ccpa"],
    containmentActions:
      "Contacted unintended recipient. Obtained written confirmation of deletion. Temporarily suspended affected agent's external email privileges.",
    remediationActions:
      "Conducted remedial privacy training. Implemented email address verification step for external communications.",
    preventionMeasures:
      "Added autocomplete restrictions for external domains. DLP rules for support communications.",
    status: "closed",
    resolvedAt: daysAgo(25),
    createdAt: daysAgo(28),
    updatedAt: daysAgo(25),
  },
  // 5. Active investigation - 72-hour deadline approaching
  {
    incidentNumber: "BRN-2025-005",
    incidentTitle: "Potential Unauthorized API Access - Partner Integration",
    incidentDescription:
      "[DEMO DATA] Security monitoring detected unusual API access patterns from authorized integration partner. Pattern suggests potential credential compromise on partner side. Investigation ongoing to determine if customer data was accessed.",
    discoveryDate: hoursAgo(48),
    occurrenceDate: hoursAgo(72),
    incidentType: "unauthorized_access",
    severity: "high",
    dataCategories: ["Personal Identifiers", "Financial Data", "Wallet Addresses"],
    dataSubjectsAffected: null, // Still determining
    dataSubjectCategories: ["Customers"],
    riskToRights: "possible",
    riskAssessmentNotes:
      "Scope still being determined. Partner integration had read access to customer account data. Forensic analysis in progress.",
    authorityNotificationRequired: null, // Pending investigation
    individualNotificationRequired: null,
    jurisdictionsAffected: ["gdpr", "uk_gdpr", "ccpa"],
    containmentActions:
      "Rate-limited partner API access. Initiated forensic log analysis. Contacted partner security team.",
    remediationActions: "Investigation ongoing - remediation plan pending scope determination",
    preventionMeasures: null,
    deadlines: [
      {
        jurisdiction: "gdpr",
        authorityDeadline: hoursAgo(-24).toISOString(), // 24 hours remaining
        individualDeadline: daysFromNow(30).toISOString(),
        status: "pending",
      },
    ],
    status: "investigating",
    createdAt: hoursAgo(48),
    updatedAt: hoursAgo(2),
  },
  // 6. New breach - just discovered
  {
    incidentNumber: "BRN-2025-006",
    incidentTitle: "Customer Transaction Export Sent to Wrong Recipient",
    incidentDescription:
      "[DEMO DATA] DSAR data export containing customer transaction history was accidentally sent to incorrect email address provided during verification. Export included full transaction history, wallet addresses, and account balances.",
    discoveryDate: hoursAgo(8),
    occurrenceDate: hoursAgo(12),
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
      "Complete financial transaction history exposed. Wallet addresses and balances visible. Attempting to contact recipient for deletion.",
    authorityNotificationRequired: true,
    individualNotificationRequired: true,
    jurisdictionsAffected: ["gdpr"],
    containmentActions:
      "Attempted to contact recipient. Suspended automated DSAR exports pending review. Initiated root cause analysis.",
    remediationActions:
      "Reviewing DSAR verification procedures. Planning enhanced email verification for data exports.",
    preventionMeasures: null,
    deadlines: [
      {
        jurisdiction: "gdpr",
        authorityDeadline: hoursAgo(-64).toISOString(), // ~64 hours remaining
        individualDeadline: daysFromNow(7).toISOString(),
        status: "pending",
      },
    ],
    status: "open",
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(1),
  },
];

// ============================================
// BCDR PLANS - 3 plans for crypto operations
// ============================================

const bcdrPlanRecords: Omit<InsertBcdrPlan, "id">[] = [
  {
    planName: "Cryptocurrency Platform Business Continuity Plan",
    planType: "bcp",
    description:
      "Comprehensive business continuity plan covering trading platform, custody services, customer portal, and support operations for crypto exchange services.",
    scope:
      "Trading Engine, Order Management, Custody Infrastructure, Customer Portal, Support Systems",
    rto: 4, // 4 hours
    rpo: 1, // 1 hour
    version: "4.0",
    testFrequency: "quarterly",
    lastTestDate: daysAgo(45),
    nextTestDate: daysFromNow(45),
    createdAt: daysAgo(400),
    updatedAt: daysAgo(30),
  },
  {
    planName: "Multi-Region Disaster Recovery Plan",
    planType: "drp",
    description:
      "Disaster recovery procedures for primary region failure including failover to secondary region, database replication, and blockchain node redundancy.",
    scope: "All Production Infrastructure, Database Clusters, Blockchain Nodes, CDN, API Gateways",
    rto: 2, // 2 hours
    rpo: 0.25, // 15 minutes (0.25 hours)
    version: "3.2",
    testFrequency: "semi_annual",
    lastTestDate: daysAgo(90),
    nextTestDate: daysFromNow(90),
    createdAt: daysAgo(500),
    updatedAt: daysAgo(60),
  },
  {
    planName: "Cold Storage & Key Management Recovery Plan",
    planType: "coop",
    description:
      "Continuity of operations for critical cryptocurrency custody including cold storage key recovery, HSM procedures, and multi-signature reconstruction.",
    scope: "Cold Storage Systems, HSM Infrastructure, Key Management, Multi-sig Wallets",
    rto: 1, // 1 hour
    rpo: 0, // Zero data loss
    version: "2.1",
    testFrequency: "annual",
    lastTestDate: daysAgo(120),
    nextTestDate: daysFromNow(245),
    createdAt: daysAgo(350),
    updatedAt: daysAgo(90),
  },
];

// ============================================
// BCDR TEST RECORDS - 6 tests with RTO/RPO tracking
// ============================================

const createBcdrTestRecords = (planIds: string[]): Omit<InsertBcdrTest, "id">[] => [
  // 1. Tabletop Exercise
  {
    planId: planIds[0],
    testName: "Q4 2025 Business Continuity Tabletop Exercise",
    testType: "tabletop",
    testDate: daysAgo(45),
    duration: 180, // 3 hours
    scenario:
      "Simulated scenario: Major cloud provider outage affects primary trading infrastructure during peak trading hours. Teams must coordinate failover, customer communication, and regulatory notifications.",
    objectives: [
      "Validate incident command structure and decision-making",
      "Test inter-team communication protocols",
      "Assess customer notification procedures",
      "Review regulatory reporting requirements",
    ],
    status: "passed",
    rtoAchieved: 3.5, // 3.5 hours - within target
    rpoAchieved: 0.75, // 45 minutes - within target
    findings: [
      "Incident command structure functioned effectively",
      "Customer notification templates were comprehensive",
      "Regulatory contacts list was current",
    ],
    issuesIdentified: [
      "Secondary communication channel (Signal) credentials not universally distributed",
      "Weekend escalation procedures needed clarification",
    ],
    lessonsLearned:
      "Established dedicated incident Slack channel with pre-configured access. Updated on-call rotation for 24/7 decision-maker coverage. Distributed backup communication credentials to all critical staff.",
    actionItems: [
      {
        item: "Distribute Signal credentials to all response team members",
        owner: "Security Lead",
        dueDate: daysFromNow(14).toISOString(),
        status: "completed",
      },
      {
        item: "Update weekend escalation runbook",
        owner: "Operations Manager",
        dueDate: daysFromNow(21).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(45),
    updatedAt: daysAgo(40),
  },
  // 2. Failover Test
  {
    planId: planIds[1],
    testName: "Database Failover Simulation - Primary to DR Region",
    testType: "simulation",
    testDate: daysAgo(90),
    duration: 240, // 4 hours
    scenario:
      "Full simulation of primary PostgreSQL cluster failure. Secondary region database assumes primary role. Test includes data consistency verification, application reconnection, and performance validation.",
    objectives: [
      "Verify automatic failover triggers within RTO",
      "Confirm zero data loss (RPO = 0)",
      "Test application automatic reconnection",
      "Validate query performance in DR region",
    ],
    status: "passed",
    rtoAchieved: 0.75, // 45 minutes
    rpoAchieved: 0, // Zero data loss confirmed
    findings: [
      "Automatic failover completed in 38 seconds",
      "Zero transaction loss confirmed through WAL verification",
      "All applications reconnected within 90 seconds",
      "Query performance within 15% of primary region",
    ],
    issuesIdentified: [
      "One legacy service required manual connection pool reset",
      "Monitoring dashboard latency increased during failover",
    ],
    lessonsLearned:
      "Upgraded legacy service database driver with connection retry logic. Enhanced monitoring to auto-switch to DR region metrics endpoints.",
    actionItems: [
      {
        item: "Upgrade legacy service connection handling",
        owner: "Backend Lead",
        dueDate: daysAgo(60).toISOString(),
        status: "completed",
      },
      {
        item: "Implement monitoring failover automation",
        owner: "SRE Team",
        dueDate: daysAgo(75).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(90),
    updatedAt: daysAgo(85),
  },
  // 3. Full DR Test
  {
    planId: planIds[1],
    testName: "Full Region Failover Test - Production Traffic",
    testType: "full_failover",
    testDate: daysAgo(180),
    duration: 480, // 8 hours
    scenario:
      "Complete failover of all production services from US-East to EU-West DR region. Conducted during scheduled maintenance window with live production traffic. Includes failback procedure validation.",
    objectives: [
      "Execute full regional failover under production load",
      "Measure actual customer impact duration",
      "Validate DR region capacity handles production load",
      "Test complete failback procedure",
    ],
    status: "passed_with_findings",
    rtoAchieved: 1.8, // 1 hour 48 minutes - within 2-hour target
    rpoAchieved: 0, // Zero data loss
    findings: [
      "Failover completed within RTO target",
      "Customer-facing impact limited to 6 minutes of degraded service",
      "DR region handled 100% production load successfully",
      "Failback completed in 42 minutes",
    ],
    issuesIdentified: [
      "APAC customers experienced 150ms additional latency from EU region",
      "CDN cache required manual purge after failback",
      "Some blockchain nodes needed manual peer reconnection",
    ],
    lessonsLearned:
      "Implemented automatic CDN failover configuration. Added APAC edge location to DR region. Improved blockchain node peer discovery for faster reconnection.",
    actionItems: [
      {
        item: "Add APAC CDN edge to DR configuration",
        owner: "Infrastructure",
        dueDate: daysAgo(150).toISOString(),
        status: "completed",
      },
      {
        item: "Automate CDN cache invalidation on failover",
        owner: "DevOps",
        dueDate: daysAgo(120).toISOString(),
        status: "completed",
      },
      {
        item: "Implement blockchain node auto-discovery",
        owner: "Blockchain Team",
        dueDate: daysAgo(140).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(180),
    updatedAt: daysAgo(170),
  },
  // 4. Backup Restoration Test
  {
    planId: planIds[2],
    testName: "Cold Storage Key Shard Recovery Test",
    testType: "restore_test",
    testDate: daysAgo(120),
    duration: 360, // 6 hours
    scenario:
      "Full test of cold storage key recovery procedures including retrieval of key shards from 3 geographically distributed secure facilities, Shamir secret reconstruction, and signing verification.",
    objectives: [
      "Verify key shard retrieval from secure facilities (NYC, London, Singapore)",
      "Test Shamir secret reconstruction with 3-of-5 threshold",
      "Validate signing capability with recovered keys",
      "Measure total recovery time against 1-hour RTO",
    ],
    status: "passed",
    rtoAchieved: 0.9, // 54 minutes - within 1-hour target
    rpoAchieved: 0, // Perfect key recovery
    findings: [
      "All 3 required key shards retrieved successfully",
      "Shamir reconstruction completed without errors",
      "Test transaction signed and verified on testnet",
      "Total recovery time: 54 minutes",
    ],
    issuesIdentified: [
      "Singapore facility access took 15 minutes longer than planned due to building security procedures",
    ],
    lessonsLearned:
      "Established pre-arranged access protocols with all facility security teams. Created facility-specific access runbooks with security contact procedures.",
    actionItems: [
      {
        item: "Document facility-specific access procedures",
        owner: "Security Ops",
        dueDate: daysAgo(100).toISOString(),
        status: "completed",
      },
      {
        item: "Conduct quarterly access verification with all facilities",
        owner: "Security Lead",
        dueDate: daysAgo(90).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(120),
    updatedAt: daysAgo(115),
  },
  // 5. Backup Restoration Test - Recent
  {
    planId: planIds[2],
    testName: "Hot Wallet Backup Restoration Verification",
    testType: "restore_test",
    testDate: daysAgo(30),
    duration: 120, // 2 hours
    scenario:
      "Test restoration of hot wallet signing capability from encrypted backups. Includes HSM key import, multi-chain balance verification, and test transaction execution.",
    objectives: [
      "Verify encrypted backup decryption procedure",
      "Test key import to standby HSM",
      "Validate wallet balances across Ethereum, Polygon, Arbitrum, and Optimism",
      "Confirm transaction signing capability",
    ],
    status: "passed",
    rtoAchieved: 0.4, // 24 minutes
    rpoAchieved: 0, // All keys recovered
    findings: [
      "Backup decryption completed in 8 minutes",
      "All keys successfully imported to standby HSM",
      "Balances verified across all 4 chains",
      "Test transactions signed and broadcast successfully",
    ],
    issuesIdentified: ["Arbitrum chain documentation contained outdated RPC endpoints"],
    lessonsLearned:
      "Updated all chain-specific documentation. Implemented automated documentation validation against live chain configurations.",
    actionItems: [
      {
        item: "Review and update all chain documentation",
        owner: "Documentation",
        dueDate: daysAgo(15).toISOString(),
        status: "completed",
      },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(28),
  },
  // 6. Tabletop Exercise - Scheduled
  {
    planId: planIds[0],
    testName: "Q1 2026 Ransomware Incident Response Tabletop",
    testType: "tabletop",
    testDate: daysFromNow(15),
    duration: 240, // 4 hours planned
    scenario:
      "Simulated ransomware attack targeting production trading infrastructure. Exercise will test incident detection, containment, recovery procedures, and regulatory notification requirements.",
    objectives: [
      "Test ransomware detection and initial response",
      "Validate system isolation procedures",
      "Practice recovery from immutable backups",
      "Review regulatory notification requirements for ransomware",
    ],
    status: "scheduled",
    rtoAchieved: null,
    rpoAchieved: null,
    findings: null,
    issuesIdentified: null,
    lessonsLearned: null,
    actionItems: [
      {
        item: "Prepare exercise materials and scenario briefing",
        owner: "Security Lead",
        dueDate: daysFromNow(7).toISOString(),
        status: "in_progress",
      },
      {
        item: "Confirm participant availability",
        owner: "Operations Manager",
        dueDate: daysFromNow(10).toISOString(),
        status: "pending",
      },
    ],
    createdAt: daysAgo(14),
    updatedAt: daysAgo(7),
  },
];

/**
 * Seeds comprehensive incident, breach, and BCDR data for customer portal
 * Creates realistic data for blockchain/crypto compliance demonstration
 */
export async function seedIncidentsData() {
  logger.info("🔐 Starting incidents, breach notifications, and BCDR seed...");

  try {
    // Check for existing data to avoid duplicates
    const existingIncidents = await db.select().from(incidents).limit(1);
    const existingBreaches = await db.select().from(breachIncidents).limit(1);
    const existingBcdrPlans = await db.select().from(bcdrPlans).limit(1);

    // Seed Security Incidents
    if (existingIncidents.length === 0) {
      logger.info("📋 Seeding security incidents...");
      for (const incident of incidentRecords) {
        await db.insert(incidents).values(incident);
      }
      logger.info(`✓ Seeded ${incidentRecords.length} security incidents`);
    } else {
      logger.info("⏭️  Security incidents already exist, skipping...");
    }

    // Seed Breach Notification Records
    if (existingBreaches.length === 0) {
      logger.info("🚨 Seeding breach notification records...");
      for (const breach of breachRecords) {
        await db.insert(breachIncidents).values(breach);
      }
      logger.info(`✓ Seeded ${breachRecords.length} breach records`);
    } else {
      logger.info("⏭️  Breach records already exist, skipping...");
    }

    // Seed BCDR Plans and Tests
    if (existingBcdrPlans.length === 0) {
      logger.info("🔄 Seeding BCDR plans...");
      const insertedPlans: { id: string }[] = [];
      for (const plan of bcdrPlanRecords) {
        const [inserted] = await db.insert(bcdrPlans).values(plan).returning({ id: bcdrPlans.id });
        insertedPlans.push(inserted);
      }
      logger.info(`✓ Seeded ${bcdrPlanRecords.length} BCDR plans`);

      // Create BCDR tests linked to plans
      const planIds = insertedPlans.map((p) => p.id);
      const bcdrTestRecords = createBcdrTestRecords(planIds);

      logger.info("📊 Seeding BCDR tests...");
      for (const test of bcdrTestRecords) {
        await db.insert(bcdrTests).values(test);
      }
      logger.info(`✓ Seeded ${bcdrTestRecords.length} BCDR tests`);
    } else {
      logger.info("⏭️  BCDR plans already exist, skipping...");
    }

    logger.info("✅ Incidents, breach, and BCDR seed completed successfully!");
    return { success: true };
  } catch (error) {
    logger.error("❌ Failed to seed incidents data:", error);
    throw error;
  }
}
