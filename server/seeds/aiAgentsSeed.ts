import { db } from "../db";
import { aiAgents, aiAgentControlMappings, aiAgentAuditEvents } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const ORG_ID = "1";

export async function seedAiAgents(orgProfileId: string = ORG_ID) {
  logger.info("=== AI Agents Seed ===");

  const existing = await db
    .select()
    .from(aiAgents)
    .where(eq(aiAgents.orgProfileId, orgProfileId))
    .limit(1);
  if (existing.length > 0) {
    logger.info(`  -> AI agents already seeded for org ${orgProfileId}, skipping`);
    return;
  }

  const agentSeeds = [
    {
      orgProfileId,
      name: "Halo",
      description:
        "AI-powered assistant that helps compliance teams navigate control requirements, generate evidence, and map policies to frameworks. Provides real-time guidance during audits.",
      agentType: "copilot" as const,
      status: "active" as const,
      riskLevel: "medium" as const,
      accessScope: "department" as const,
      vendor: "OpenAI",
      version: "4.0",
      owner: "Compliance Team Lead",
      department: "Compliance",
      dataAccessDescription:
        "Accesses compliance documents, control libraries, policy templates, and audit evidence repositories",
      dataClassification: "confidential",
      capabilities: [
        "Policy analysis",
        "Control mapping",
        "Evidence generation",
        "Gap assessment",
        "Audit preparation",
      ],
      frameworksMapped: ["SOC 2", "ISO 27001", "GDPR", "ISO 42001", "EU AI Act"],
      controlsImplemented: 22,
      controlsTotal: 30,
    },
    {
      orgProfileId,
      name: "DSAR Automation Agent",
      description:
        "Autonomous agent that processes Data Subject Access Requests end-to-end. Identifies, collects, and redacts personal data across systems while maintaining chain of custody.",
      agentType: "autonomous" as const,
      status: "active" as const,
      riskLevel: "high" as const,
      accessScope: "department" as const,
      vendor: "Internal",
      version: "2.1",
      owner: "Privacy Operations Manager",
      department: "Privacy",
      dataAccessDescription:
        "Accesses PII, customer records, HR data, marketing databases, and support ticket systems for data subject request fulfillment",
      dataClassification: "secret",
      capabilities: [
        "PII discovery",
        "Data collection",
        "Automated redaction",
        "Response generation",
        "Deadline tracking",
      ],
      frameworksMapped: ["GDPR", "CCPA", "HIPAA", "EU AI Act"],
      controlsImplemented: 24,
      controlsTotal: 32,
    },
    {
      orgProfileId,
      name: "Document Classification Agent",
      description:
        "Rule-based agent that automatically classifies uploaded documents by sensitivity level, regulatory relevance, and retention requirements.",
      agentType: "rule_based" as const,
      status: "active" as const,
      riskLevel: "low" as const,
      accessScope: "function_specific" as const,
      vendor: "AWS Comprehend",
      version: "3.2",
      owner: "Information Security Team",
      department: "Security",
      dataAccessDescription:
        "Accesses uploaded documents for classification. Read-only access to document metadata and content for labeling purposes",
      dataClassification: "internal",
      capabilities: [
        "Document scanning",
        "Sensitivity labeling",
        "Retention tagging",
        "Regulatory categorization",
      ],
      frameworksMapped: ["SOC 2", "ISO 27001", "ISO 42001"],
      controlsImplemented: 14,
      controlsTotal: 18,
    },
    {
      orgProfileId,
      name: "Regulatory Intelligence Monitor",
      description:
        "Autonomous agent that continuously monitors regulatory feeds, government publications, and industry advisories to identify compliance-relevant changes and emerging requirements.",
      agentType: "autonomous" as const,
      status: "active" as const,
      riskLevel: "medium" as const,
      accessScope: "read_only" as const,
      vendor: "Anthropic",
      version: "1.5",
      owner: "Regulatory Affairs Director",
      department: "Legal",
      dataAccessDescription:
        "Accesses regulatory feeds, government publications, public enforcement actions, and industry advisory databases",
      dataClassification: "public",
      capabilities: [
        "Regulatory monitoring",
        "Impact analysis",
        "Change alerts",
        "Jurisdiction tracking",
        "Timeline forecasting",
      ],
      frameworksMapped: ["MiCA", "DORA", "GDPR", "EU AI Act"],
      controlsImplemented: 12,
      controlsTotal: 20,
    },
    {
      orgProfileId,
      name: "Smart Contract Security Scanner",
      description:
        "Autonomous security agent that analyzes smart contract code for vulnerabilities, compliance issues, and privacy risks. Performs static analysis and simulated execution testing.",
      agentType: "autonomous" as const,
      status: "active" as const,
      riskLevel: "critical" as const,
      accessScope: "function_specific" as const,
      vendor: "Internal",
      version: "1.0",
      owner: "Blockchain Security Lead",
      department: "Engineering",
      dataAccessDescription:
        "Accesses smart contract source code, bytecode, on-chain transaction data, and deployment configurations",
      dataClassification: "confidential",
      capabilities: [
        "Static analysis",
        "Vulnerability detection",
        "Gas optimization",
        "Compliance checking",
        "Reentrancy detection",
        "Access control validation",
      ],
      frameworksMapped: ["SOC 2", "NIST CSF", "ISO 42001", "EU AI Act"],
      controlsImplemented: 19,
      controlsTotal: 26,
    },
  ];

  const createdAgents = await db.insert(aiAgents).values(agentSeeds).returning();
  logger.info(`  -> ${createdAgents.length} AI agents seeded`);

  const agentByName = Object.fromEntries(createdAgents.map((a) => [a.name, a]));

  // Control mappings
  const controlMappings = [
    // Halo
    {
      agentName: "Halo",
      framework: "ISO 42001",
      controlId: "A.4.2",
      controlTitle: "AI Policy",
      traditionalRequirement:
        "The organization shall establish an AI policy appropriate to its purpose that provides a framework for setting AI objectives",
      agentImplementation:
        "Agent operates under a documented AI policy defining scope, permitted use cases, and decision boundaries. Policy version-controlled and reviewed quarterly by compliance committee.",
      implementationStatus: "implemented",
      evidenceDescription: "AI policy document, version control history, quarterly review minutes",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Halo",
      framework: "ISO 42001",
      controlId: "A.6.2.6",
      controlTitle: "AI System Transparency & Explainability",
      traditionalRequirement:
        "Processes shall ensure that AI system outputs are explainable and that stakeholders are informed about AI involvement",
      agentImplementation:
        "All compliance recommendations include reasoning chain showing which controls, policies, and evidence sources drove the output.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Recommendation logs with reasoning chains, explainability audit samples",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Halo",
      framework: "EU AI Act",
      controlId: "Art. 9",
      controlTitle: "Risk Management System",
      traditionalRequirement:
        "High-risk AI systems shall have a risk management system established, documented, and maintained as a continuous iterative process",
      agentImplementation:
        "Agent has documented risk assessment covering bias in recommendations, hallucination risks, and data quality dependencies.",
      implementationStatus: "implemented",
      evidenceDescription:
        "AI risk register, quarterly assessment reports, mitigation action tracker",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "Halo",
      framework: "EU AI Act",
      controlId: "Art. 13",
      controlTitle: "Transparency & Information to Deployers",
      traditionalRequirement:
        "High-risk AI systems shall be designed and developed to ensure their operation is sufficiently transparent",
      agentImplementation:
        "Dashboard displays trust score methodology, data sources accessed, and confidence levels for each recommendation.",
      implementationStatus: "partially_implemented",
      evidenceDescription:
        "Transparency documentation, user guide, UI screenshots showing explainability features",
      gap: "Confidence interval display not yet integrated into all recommendation types",
      priority: "high",
    },
    {
      agentName: "Halo",
      framework: "SOC 2",
      controlId: "CC6.1",
      controlTitle: "Logical Access Controls",
      traditionalRequirement:
        "Logical access security measures to protect against unauthorized access",
      agentImplementation:
        "Agent uses scoped API tokens with 90-day rotation. Access limited to compliance document repositories only.",
      implementationStatus: "implemented",
      evidenceDescription: "Token rotation logs, OAuth scope configuration, access audit trail",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Halo",
      framework: "SOC 2",
      controlId: "CC6.3",
      controlTitle: "Role-Based Access and Segregation",
      traditionalRequirement:
        "Segregation of duties to prevent unauthorized or inappropriate access",
      agentImplementation:
        "Agent cannot approve its own recommendations. All generated outputs require human review before implementation.",
      implementationStatus: "implemented",
      evidenceDescription: "Approval workflow logs, human-in-the-loop confirmation records",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Halo",
      framework: "SOC 2",
      controlId: "CC7.2",
      controlTitle: "System Monitoring",
      traditionalRequirement: "Monitoring of system components for anomalies",
      agentImplementation:
        "All agent decisions logged with reasoning chain. Anomaly detection on output patterns.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Decision logs with timestamps, anomaly detection dashboard, alert history",
      gap: null,
      priority: "medium",
    },
    {
      agentName: "Halo",
      framework: "ISO 27001",
      controlId: "A.9.2.3",
      controlTitle: "Management of Privileged Access Rights",
      traditionalRequirement:
        "Allocation and use of privileged access rights shall be restricted and controlled",
      agentImplementation:
        "Agent operates with standard-level permissions. Elevated access requires JIT approval.",
      implementationStatus: "partially_implemented",
      evidenceDescription: "JIT access request logs, permission elevation audit trail",
      gap: "Need to implement automated JIT approval workflow for after-hours requests",
      priority: "high",
    },

    // DSAR Automation Agent
    {
      agentName: "DSAR Automation Agent",
      framework: "EU AI Act",
      controlId: "Art. 14",
      controlTitle: "Human Oversight",
      traditionalRequirement:
        "High-risk AI systems shall be designed and developed so they can be effectively overseen by natural persons",
      agentImplementation:
        "All DSAR processing pauses at key decision points for privacy officer review. Erasure requests require explicit human approval before execution.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Human review gate logs, approval workflow records, override prevention audit trail",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "DSAR Automation Agent",
      framework: "EU AI Act",
      controlId: "Art. 12",
      controlTitle: "Record-Keeping / Logging",
      traditionalRequirement:
        "High-risk AI systems shall technically allow for automatic recording of events over the lifetime of the system",
      agentImplementation:
        "Every DSAR processing step logged with full context. Logs retained for 7 years.",
      implementationStatus: "implemented",
      evidenceDescription:
        "DSAR processing audit trail, log retention verification, compliance review records",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "DSAR Automation Agent",
      framework: "SOC 2",
      controlId: "CC6.1",
      controlTitle: "Logical Access Controls",
      traditionalRequirement:
        "Logical access security measures to protect against unauthorized access",
      agentImplementation:
        "Agent uses per-system service accounts with narrowly scoped permissions. Credential vault integration with automatic rotation every 30 days.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Service account inventory, credential rotation logs, database access audit trail",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "DSAR Automation Agent",
      framework: "ISO 27001",
      controlId: "A.9.2.3",
      controlTitle: "Management of Privileged Access Rights",
      traditionalRequirement:
        "Allocation and use of privileged access rights shall be restricted and controlled",
      agentImplementation:
        "PII access requires elevated privilege with time-bound session (max 4 hours). All privileged sessions recorded and reviewed weekly.",
      implementationStatus: "implemented",
      evidenceDescription: "Privileged session logs, weekly review sign-off records",
      gap: null,
      priority: "critical",
    },

    // Document Classification Agent
    {
      agentName: "Document Classification Agent",
      framework: "ISO 42001",
      controlId: "A.6.2.4",
      controlTitle: "AI System Impact Assessment",
      traditionalRequirement:
        "The organization shall assess the impacts of the AI system on individuals, groups, and society",
      agentImplementation:
        "Impact assessment completed documenting classification accuracy rates and potential bias in sensitivity labeling.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Impact assessment document, bias analysis report, accuracy metrics by document category",
      gap: null,
      priority: "medium",
    },
    {
      agentName: "Document Classification Agent",
      framework: "SOC 2",
      controlId: "CC6.1",
      controlTitle: "Logical Access Controls",
      traditionalRequirement:
        "Logical access security measures to protect against unauthorized access",
      agentImplementation:
        "Read-only access to document storage. Classification labels written to metadata only.",
      implementationStatus: "implemented",
      evidenceDescription:
        "IAM policy configuration, read-only permission verification, access logs",
      gap: null,
      priority: "medium",
    },
    {
      agentName: "Document Classification Agent",
      framework: "SOC 2",
      controlId: "CC7.2",
      controlTitle: "System Monitoring",
      traditionalRequirement: "Monitoring of system components for anomalies",
      agentImplementation:
        "Classification decisions logged with confidence scores. Low-confidence classifications flagged for human review.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Classification decision logs, confidence score reports, human review queue metrics",
      gap: null,
      priority: "medium",
    },

    // Regulatory Intelligence Monitor
    {
      agentName: "Regulatory Intelligence Monitor",
      framework: "EU AI Act",
      controlId: "Art. 9",
      controlTitle: "Risk Management System",
      traditionalRequirement:
        "High-risk AI systems shall have a risk management system established, documented, and maintained",
      agentImplementation:
        "Agent risk assessment covers false positive/negative alert rates and data source reliability. Mitigations include multi-source verification and human review for high-impact alerts.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Risk assessment document, false positive rate tracking, multi-source verification logs",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Regulatory Intelligence Monitor",
      framework: "SOC 2",
      controlId: "CC6.1",
      controlTitle: "Logical Access Controls",
      traditionalRequirement:
        "Logical access security measures to protect against unauthorized access",
      agentImplementation:
        "Read-only API access to public regulatory data sources. API keys scoped to public data endpoints only.",
      implementationStatus: "implemented",
      evidenceDescription: "API scope configuration, data source inventory, access logs",
      gap: null,
      priority: "low",
    },
    {
      agentName: "Regulatory Intelligence Monitor",
      framework: "SOC 2",
      controlId: "CC7.2",
      controlTitle: "System Monitoring",
      traditionalRequirement: "Monitoring of system components for anomalies",
      agentImplementation:
        "Alert generation logged with source attribution and relevance scoring. False positive rates tracked monthly.",
      implementationStatus: "partially_implemented",
      evidenceDescription: "Alert generation logs, monthly false positive reports",
      gap: "Automated threshold adjustment not yet implemented - currently manual quarterly review",
      priority: "medium",
    },

    // Smart Contract Security Scanner
    {
      agentName: "Smart Contract Security Scanner",
      framework: "ISO 42001",
      controlId: "A.8.4",
      controlTitle: "AI System Testing",
      traditionalRequirement:
        "The organization shall test AI systems to verify they meet requirements and perform as intended",
      agentImplementation:
        "Scanner validated against curated test suite of 500+ known vulnerable contracts. Detection rates benchmarked against manual audit findings.",
      implementationStatus: "implemented",
      evidenceDescription: "Test suite results, detection rate benchmarks, regression test reports",
      gap: null,
      priority: "high",
    },
    {
      agentName: "Smart Contract Security Scanner",
      framework: "EU AI Act",
      controlId: "Art. 15",
      controlTitle: "Accuracy, Robustness & Cybersecurity",
      traditionalRequirement:
        "High-risk AI systems shall be designed and developed to achieve an appropriate level of accuracy, robustness and cybersecurity",
      agentImplementation:
        "Scanner accuracy tracked against known vulnerability benchmarks. Adversarial testing performed quarterly with obfuscated contract patterns.",
      implementationStatus: "partially_implemented",
      evidenceDescription: "Accuracy benchmarks, adversarial test results, dependency scan reports",
      gap: "Adversarial robustness testing for novel obfuscation patterns needs expansion",
      priority: "critical",
    },
    {
      agentName: "Smart Contract Security Scanner",
      framework: "SOC 2",
      controlId: "CC6.1",
      controlTitle: "Logical Access Controls",
      traditionalRequirement:
        "Logical access security measures to protect against unauthorized access",
      agentImplementation:
        "Agent accesses code repositories via deploy keys with read-only scope. No private key access or transaction signing capability.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Deploy key configuration, RPC endpoint access logs, permission boundary documentation",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "Smart Contract Security Scanner",
      framework: "SOC 2",
      controlId: "CC6.3",
      controlTitle: "Role-Based Access and Segregation",
      traditionalRequirement:
        "Segregation of duties to prevent unauthorized or inappropriate access",
      agentImplementation:
        "Scanner can identify vulnerabilities but cannot deploy fixes or modify contracts.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Finding-to-fix workflow documentation, PR review records, separation of duties matrix",
      gap: null,
      priority: "critical",
    },
    {
      agentName: "Smart Contract Security Scanner",
      framework: "SOC 2",
      controlId: "CC7.2",
      controlTitle: "System Monitoring",
      traditionalRequirement: "Monitoring of system components for anomalies",
      agentImplementation:
        "Scan results logged with vulnerability severity, affected code locations, and recommended remediations. Critical findings trigger immediate alerts.",
      implementationStatus: "implemented",
      evidenceDescription:
        "Scan result database, alert notification logs, coverage metrics dashboard",
      gap: null,
      priority: "high",
    },
  ];

  const controlMappingValues = controlMappings
    .filter((m) => agentByName[m.agentName])
    .map(({ agentName, ...m }) => ({ orgProfileId, agentId: agentByName[agentName].id, ...m }));

  if (controlMappingValues.length > 0) {
    await db.insert(aiAgentControlMappings).values(controlMappingValues);
    logger.info(`  -> ${controlMappingValues.length} AI agent control mappings seeded`);
  }

  // Audit events
  const auditEvents = [
    {
      agentName: "Halo",
      eventType: "policy_analysis",
      description:
        "Analyzed Data Retention Policy v3.2 against SOC 2 CC6.5 requirements. Identified 3 gaps in data disposal procedures.",
      inputData: { policyId: "POL-2026-042", framework: "SOC 2", controlId: "CC6.5" },
      outputData: {
        gapsFound: 3,
        recommendations: [
          "Add disposal verification step",
          "Document retention exceptions",
          "Update disposal timeline",
        ],
      },
      dataAccessed: ["Policy repository", "Control library", "Prior audit findings"],
      riskScore: 25,
      accountableUser: "Compliance Team Lead",
      reviewStatus: "approved",
    },
    {
      agentName: "Halo",
      eventType: "evidence_generation",
      description:
        "Generated evidence package for SOC 2 Type II audit covering CC7.1-CC7.5 monitoring controls. Compiled 47 evidence artifacts.",
      inputData: {
        auditPeriod: "2025-Q4",
        controls: ["CC7.1", "CC7.2", "CC7.3", "CC7.4", "CC7.5"],
      },
      outputData: {
        artifactsGenerated: 47,
        coveragePercentage: 94,
        missingEvidence: ["CC7.4 - penetration test report"],
      },
      dataAccessed: ["Monitoring dashboards", "Alert configurations", "Incident response logs"],
      riskScore: 15,
      accountableUser: "Compliance Team Lead",
      reviewStatus: "approved",
    },
    {
      agentName: "Halo",
      eventType: "gap_assessment",
      description:
        "Performed gap assessment between current ISO 27001 controls and Annex A 2022 requirements. Identified 8 controls requiring updates.",
      inputData: { currentVersion: "ISO 27001:2013", targetVersion: "ISO 27001:2022" },
      outputData: { controlsReviewed: 93, gapsIdentified: 8, criticalGaps: 2 },
      dataAccessed: ["Control library", "Implementation records", "Risk register"],
      riskScore: 30,
      accountableUser: "Information Security Manager",
      reviewStatus: "pending",
    },
    {
      agentName: "DSAR Automation Agent",
      eventType: "dsar_processing",
      description:
        "Processed DSAR-2026-0142 (access request). Collected personal data from 6 systems, applied 12 redactions for third-party PII.",
      inputData: { dsarId: "DSAR-2026-0142", requestType: "access" },
      outputData: {
        systemsQueried: 6,
        recordsFound: 234,
        redactionsApplied: 12,
        responseSize: "4.2MB",
      },
      dataAccessed: [
        "CRM database",
        "HR system",
        "Marketing platform",
        "Support tickets",
        "Payment records",
        "Email archives",
      ],
      riskScore: 75,
      accountableUser: "Privacy Operations Manager",
      reviewStatus: "approved",
    },
    {
      agentName: "DSAR Automation Agent",
      eventType: "data_discovery",
      description:
        "Discovered unregistered PII storage in legacy analytics database during DSAR processing. Escalated to privacy team.",
      inputData: { discoveryContext: "DSAR-2026-0138", system: "Legacy Analytics DB" },
      outputData: {
        piiFieldsFound: 8,
        recordCount: 15420,
        recommendation: "Add to data inventory and assess retention requirements",
      },
      dataAccessed: ["Legacy analytics database", "Data inventory registry"],
      riskScore: 85,
      accountableUser: "Privacy Operations Manager",
      reviewStatus: "escalated",
    },
    {
      agentName: "DSAR Automation Agent",
      eventType: "anomaly_detected",
      description:
        "Detected unusual data access volume during DSAR processing - 5x normal record retrieval rate. Paused processing and flagged for manual review.",
      inputData: {
        dsarId: "DSAR-2026-0160",
        anomalyType: "volume_spike",
        threshold: "500 records/minute",
        actual: "2,500 records/minute",
      },
      outputData: { action: "processing_paused", alertSent: true, resumeRequiresApproval: true },
      dataAccessed: ["CRM database"],
      riskScore: 95,
      accountableUser: "Privacy Operations Manager",
      reviewStatus: "under_review",
    },
    {
      agentName: "Document Classification Agent",
      eventType: "batch_classification",
      description:
        "Classified 342 documents uploaded during Q4 board meeting preparation. Assigned sensitivity labels: 12 Secret, 45 Confidential, 180 Internal, 105 Public.",
      inputData: { batchId: "BATCH-2026-Q4-BOARD", documentCount: 342 },
      outputData: { secret: 12, confidential: 45, internal: 180, public: 105, lowConfidence: 8 },
      dataAccessed: ["Document storage", "Classification rules engine"],
      riskScore: 20,
      accountableUser: "Information Security Team",
      reviewStatus: "approved",
    },
    {
      agentName: "Document Classification Agent",
      eventType: "misclassification_alert",
      description:
        'Flagged potential misclassification: financial report containing employee SSNs initially classified as "Internal". Reclassified to "Secret".',
      inputData: {
        documentId: "DOC-2026-8834",
        originalLabel: "internal",
        detectedPii: ["SSN", "salary_data"],
      },
      outputData: { newLabel: "secret", confidence: 0.97, piiFieldsFound: 23, escalated: true },
      dataAccessed: ["Document storage", "PII detection engine"],
      riskScore: 65,
      accountableUser: "Information Security Team",
      reviewStatus: "approved",
    },
    {
      agentName: "Regulatory Intelligence Monitor",
      eventType: "regulatory_change_detected",
      description:
        "Detected new GDPR enforcement guidance from EDPB on AI-powered processing. Impact assessment triggered for 3 AI systems.",
      inputData: {
        source: "EDPB Guidelines 02/2026",
        jurisdiction: "EU",
        regulation: "GDPR",
        relevanceScore: 0.92,
      },
      outputData: {
        impactedSystems: 3,
        actionItems: [
          "Update DPIA for AI systems",
          "Review consent mechanisms",
          "Update privacy notices",
        ],
      },
      dataAccessed: ["EDPB RSS feed", "Regulatory database", "AI system inventory"],
      riskScore: 45,
      accountableUser: "Regulatory Affairs Director",
      reviewStatus: "acknowledged",
    },
    {
      agentName: "Regulatory Intelligence Monitor",
      eventType: "enforcement_alert",
      description:
        "CNIL issued 2.1M EUR fine to financial services company for inadequate AI transparency. Relevance flagged due to similar AI deployment patterns.",
      inputData: {
        enforcer: "CNIL",
        fineAmount: "2,100,000 EUR",
        industry: "Financial Services",
        violation: "AI transparency",
      },
      outputData: {
        relevanceScore: 0.88,
        similarityFactors: [
          "Autonomous AI agents",
          "Financial data processing",
          "Insufficient disclosure",
        ],
        recommendedActions: ["Review AI disclosure notices", "Audit decision explainability"],
      },
      dataAccessed: ["CNIL enforcement database", "Industry alert feeds"],
      riskScore: 55,
      accountableUser: "Regulatory Affairs Director",
      reviewStatus: "acknowledged",
    },
    {
      agentName: "Smart Contract Security Scanner",
      eventType: "security_scan",
      description:
        "Completed security scan of TokenVault.sol (v2.4). Found 1 critical reentrancy vulnerability, 2 high-severity gas optimization issues, and 4 informational findings.",
      inputData: {
        contractName: "TokenVault.sol",
        version: "2.4",
        linesOfCode: 847,
        scanType: "full",
      },
      outputData: {
        critical: 1,
        high: 2,
        medium: 0,
        low: 4,
        scanDuration: "12 seconds",
        finding: "Reentrancy in withdraw() function",
      },
      dataAccessed: ["Code repository", "Vulnerability signature database"],
      riskScore: 95,
      accountableUser: "Blockchain Security Lead",
      reviewStatus: "escalated",
    },
    {
      agentName: "Smart Contract Security Scanner",
      eventType: "compliance_check",
      description:
        "Verified PrivacyBridge.sol compliance with GDPR data minimization requirements. Contract stores only hashed identifiers on-chain.",
      inputData: {
        contractName: "PrivacyBridge.sol",
        framework: "GDPR",
        checkType: "data_minimization",
      },
      outputData: {
        compliant: true,
        onChainDataTypes: ["keccak256 hashes", "timestamps", "transaction amounts"],
        piiExposure: "none",
      },
      dataAccessed: ["Code repository", "GDPR compliance rules"],
      riskScore: 20,
      accountableUser: "Blockchain Security Lead",
      reviewStatus: "approved",
    },
    {
      agentName: "Smart Contract Security Scanner",
      eventType: "security_scan",
      description:
        "Continuous monitoring detected suspicious access pattern in GovernanceDAO.sol - unusual proxy upgrade call sequence. Flagged for immediate security review.",
      inputData: {
        contractAddress: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
        anomalyType: "proxy_upgrade_pattern",
        detectionMethod: "behavioral_analysis",
      },
      outputData: {
        riskLevel: "critical",
        action: "immediate_alert",
        notified: ["Security team", "Smart contract devs"],
      },
      dataAccessed: ["On-chain transaction data", "Contract bytecode", "Historical call patterns"],
      riskScore: 98,
      accountableUser: "Blockchain Security Lead",
      reviewStatus: "under_review",
    },
  ];

  const auditEventValues = auditEvents
    .filter((e) => agentByName[e.agentName])
    .map(({ agentName, ...e }) => ({ orgProfileId, agentId: agentByName[agentName].id, ...e }));

  if (auditEventValues.length > 0) {
    await db.insert(aiAgentAuditEvents).values(auditEventValues);
    logger.info(`  -> ${auditEventValues.length} AI agent audit events seeded`);
  }
}
