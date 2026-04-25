import { db } from "../db";
import {
  trainingAssignments,
  incidents,
  aiRiskAssessments,
  bridgeRiskAssessments,
  orgProfiles,
  users,
  trainingModules,
  aiSystems,
} from "@shared/schema";
import { blockchainAttestations } from "@shared/schema-audit-phase2";
import { concentrationRiskAssessments } from "@shared/schema-custody";
import { logger } from "../logger";
import { sql } from "drizzle-orm";

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

function daysAgo(d: number): Date {
  return new Date(Date.now() - d * 86400000);
}

function daysFromNow(d: number): Date {
  return new Date(Date.now() + d * 86400000);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function padIdx(i: number): string {
  return String(i).padStart(3, "0");
}

async function fetchIds(table: string, limit: number): Promise<string[]> {
  const rows = await db.execute(sql.raw(`SELECT id FROM ${table} LIMIT ${limit}`));
  return (rows.rows as any[]).map((r: any) => r.id);
}

async function seedTrainingAssignments() {
  const orgIds = await fetchIds("org_profiles", 10);
  const userIds = await fetchIds("users", 10);
  const moduleIds = await fetchIds("training_modules", 10);

  if (orgIds.length === 0 || userIds.length === 0 || moduleIds.length === 0) {
    logger.warn(
      "[OperationalSeed] Skipping training_assignments: missing prerequisite data (org_profiles, users, or training_modules)",
    );
    return;
  }

  const departments = [
    "Engineering",
    "Compliance",
    "Legal",
    "Finance",
    "Operations",
    "Risk Management",
    "InfoSec",
  ];
  const assignments = [];

  for (let i = 0; i < 25; i++) {
    const isIndividual = i % 3 !== 0;
    assignments.push({
      id: `seed-training-${padIdx(i)}`,
      orgProfileId: pick(orgIds, i),
      moduleId: pick(moduleIds, i),
      scope: isIndividual ? ("individual" as const) : ("department" as const),
      targetUserId: isIndividual ? pick(userIds, i) : null,
      targetDepartment: isIndividual ? null : departments[i % departments.length],
      dueDate: daysFromNow(randomInt(7, 90)),
      assignedBy: pick(userIds, i + 3),
      notes: [
        "Mandatory quarterly compliance training requirement",
        "Annual recertification for regulatory staff",
        "Required for GDPR data handler certification",
        "MiCA licensing preparation module",
        "DORA operational resilience awareness",
        "Priority assignment - regulatory audit upcoming",
        "Cross-training for incident response team",
      ][i % 7],
      isActive: i < 20,
    });
  }

  for (const a of assignments) {
    try {
      await db.insert(trainingAssignments).values(a).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] training_assignments skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${assignments.length} training assignments`);
}

async function seedAiRiskAssessments() {
  const aiSystemIds = await fetchIds("ai_systems", 10);
  const userIds = await fetchIds("users", 10);

  if (aiSystemIds.length === 0 || userIds.length === 0) {
    logger.warn(
      "[OperationalSeed] Skipping ai_risk_assessments: missing prerequisite data (ai_systems or users)",
    );
    return;
  }

  const statuses: ("draft" | "in_review" | "approved" | "rejected")[] = [
    "draft",
    "in_review",
    "approved",
    "rejected",
  ];
  const findingsPool = [
    {
      category: "Bias Detection",
      finding: "Model shows 12% demographic bias in credit scoring outputs",
      severity: "high",
    },
    {
      category: "Transparency",
      finding: "Decision explanations lack sufficient detail for regulatory review",
      severity: "medium",
    },
    {
      category: "Data Quality",
      finding: "Training data contains 3.2% stale records from deprecated sources",
      severity: "low",
    },
    {
      category: "Privacy",
      finding: "PII detected in model training logs without proper anonymization",
      severity: "critical",
    },
    {
      category: "Robustness",
      finding: "Adversarial inputs cause 8% accuracy degradation in edge cases",
      severity: "medium",
    },
    {
      category: "Human Oversight",
      finding: "Automated decisions lack human-in-the-loop for high-risk categories",
      severity: "high",
    },
    {
      category: "Safety",
      finding: "Output filtering insufficient for sensitive financial advice scenarios",
      severity: "high",
    },
    {
      category: "Data Governance",
      finding: "Data retention policies not enforced for model training artifacts",
      severity: "medium",
    },
  ];
  const mitigationsPool = [
    {
      risk: "Algorithmic bias",
      measure: "Implement fairness-aware retraining pipeline with demographic parity constraints",
      deadline: "2026-04-15",
      status: "in_progress",
    },
    {
      risk: "Insufficient transparency",
      measure: "Deploy SHAP/LIME explanation layer for all customer-facing decisions",
      deadline: "2026-03-01",
      status: "planned",
    },
    {
      risk: "Data quality degradation",
      measure: "Automated data freshness monitoring with 90-day staleness threshold",
      deadline: "2026-02-28",
      status: "completed",
    },
    {
      risk: "Privacy exposure",
      measure: "Apply differential privacy mechanisms to training pipeline",
      deadline: "2026-05-01",
      status: "in_progress",
    },
    {
      risk: "Adversarial vulnerability",
      measure: "Deploy input validation and adversarial robustness testing suite",
      deadline: "2026-06-15",
      status: "planned",
    },
    {
      risk: "Oversight gap",
      measure: "Implement mandatory human review queue for decisions exceeding risk threshold",
      deadline: "2026-03-30",
      status: "in_progress",
    },
  ];

  const assessments = [];
  for (let i = 0; i < 25; i++) {
    const status = statuses[i % statuses.length];
    const isApproved = status === "approved";
    assessments.push({
      id: `seed-airisk-${padIdx(i)}`,
      aiSystemId: pick(aiSystemIds, i),
      assessorId: pick(userIds, i),
      assessmentDate: daysAgo(randomInt(1, 180)),
      riskScore: randomInt(15, 95),
      fundamentalRightsImpact: randomInt(10, 90),
      safetyRisk: randomInt(10, 85),
      discriminationRisk: randomInt(5, 80),
      transparencyCompliance: randomInt(30, 100),
      humanOversightAdequacy: randomInt(20, 95),
      dataGovernanceScore: randomInt(25, 100),
      robustnessScore: randomInt(20, 95),
      findings: [
        findingsPool[i % findingsPool.length],
        findingsPool[(i + 3) % findingsPool.length],
      ],
      mitigationMeasures: [
        mitigationsPool[i % mitigationsPool.length],
        mitigationsPool[(i + 2) % mitigationsPool.length],
      ],
      status,
      approvedBy: isApproved ? pick(userIds, i + 5) : null,
      approvedAt: isApproved ? daysAgo(randomInt(1, 30)) : null,
    });
  }

  for (const a of assessments) {
    try {
      await db.insert(aiRiskAssessments).values(a).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] ai_risk_assessments skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${assessments.length} AI risk assessments`);
}

async function seedIncidents() {
  const orgIds = await fetchIds("org_profiles", 10);
  const userIds = await fetchIds("users", 10);

  if (orgIds.length === 0) {
    logger.warn("[OperationalSeed] Skipping incidents: missing prerequisite data (org_profiles)");
    return;
  }

  const severities: ("low" | "medium" | "high" | "critical")[] = [
    "low",
    "medium",
    "high",
    "critical",
  ];
  const statusOptions = ["open", "investigating", "resolved", "closed"];

  const incidentData = [
    {
      title: "Unauthorized API access attempt detected",
      desc: "Multiple failed authentication attempts from suspicious IP range targeting compliance data API endpoints.",
      systems: "API Gateway, Authentication Service",
      response: "IP range blocked, API keys rotated, enhanced monitoring enabled",
      lessons: "Implement rate limiting and geographic IP restrictions for sensitive endpoints",
    },
    {
      title: "Data retention policy violation in audit logs",
      desc: "Audit log retention exceeded 7-year maximum in EU jurisdiction storage. Approximately 2,400 records affected.",
      systems: "Audit Log Service, Data Lifecycle Manager",
      response: "Excess records identified and scheduled for secure deletion per GDPR Art. 17",
      lessons: "Automate retention policy enforcement with pre-deletion review workflows",
    },
    {
      title: "Smart contract vulnerability in staking module",
      desc: "Reentrancy vulnerability identified in staking reward calculation function during routine code audit.",
      systems: "Staking Module, Reward Distribution Contract",
      response: "Contract paused, patch deployed to testnet, third-party audit initiated",
      lessons: "Mandatory reentrancy guard pattern for all state-changing functions",
    },
    {
      title: "GDPR subject access request processing delay",
      desc: "SAR response exceeded 30-day deadline for 3 data subjects due to cross-system data discovery complexity.",
      systems: "DSAR Portal, Customer Data Platform, Legacy CRM",
      response: "Emergency data extraction performed, regulatory notification submitted",
      lessons: "Pre-index PII locations across all systems for faster SAR fulfillment",
    },
    {
      title: "MiCA reporting deadline near-miss",
      desc: "Quarterly MiCA Article 68 transparency report submitted 2 hours before regulatory deadline.",
      systems: "Regulatory Reporting Engine, Data Aggregation Service",
      response: "Report submitted successfully, root cause analysis initiated",
      lessons: "Implement T-5 day pre-submission review and automated compliance calendar",
    },
    {
      title: "Anomalous trading pattern detected in DeFi bridge",
      desc: "Unusual volume spike of 340% on cross-chain bridge detected by monitoring system. Potential wash trading.",
      systems: "Bridge Monitor, Transaction Analytics, AML Screening",
      response: "Transactions flagged for review, bridge rate limits temporarily reduced",
      lessons: "Calibrate anomaly detection thresholds based on historical volatility data",
    },
    {
      title: "Third-party vendor security assessment failure",
      desc: "Critical cloud infrastructure vendor failed annual SOC 2 Type II audit with 4 material exceptions.",
      systems: "Vendor Risk Management, Cloud Infrastructure",
      response: "Vendor placed on remediation plan, alternative vendor evaluation initiated",
      lessons:
        "Implement continuous vendor monitoring instead of relying solely on annual assessments",
    },
    {
      title: "Encryption key rotation failure in custody service",
      desc: "Automated key rotation for HSM-backed custody keys failed silently, leaving 12 keys past rotation deadline.",
      systems: "HSM Management, Key Lifecycle Service, Custody Engine",
      response: "Manual key rotation performed, monitoring alerts added for rotation failures",
      lessons: "Implement rotation failure alerting with maximum 1-hour detection SLA",
    },
    {
      title: "Phishing campaign targeting compliance team",
      desc: "Targeted spear-phishing emails impersonating regulatory authority sent to 8 compliance team members.",
      systems: "Email Security Gateway, Endpoint Protection",
      response: "Emails quarantined, affected accounts credentials reset, security awareness sent",
      lessons:
        "Enhance email authentication (DMARC/DKIM) and conduct quarterly phishing simulations",
    },
    {
      title: "Database replication lag causing stale compliance data",
      desc: "Read replica lag of 45 minutes caused compliance dashboard to display outdated risk scores.",
      systems: "PostgreSQL Cluster, Compliance Dashboard, Monitoring",
      response:
        "Replication configuration optimized, lag monitoring threshold reduced to 5 minutes",
      lessons: "Add data freshness indicators to compliance dashboards",
    },
    {
      title: "Blockchain attestation service outage",
      desc: "Attestation service unavailable for 3 hours due to RPC node provider maintenance window.",
      systems: "Blockchain Attestation Service, RPC Node Infrastructure",
      response: "Failover to secondary RPC provider activated, attestation queue processed",
      lessons: "Maintain minimum 3 RPC node providers with automatic failover",
    },
    {
      title: "Access control misconfiguration in admin panel",
      desc: "Read-only role inadvertently granted write access to compliance framework configuration.",
      systems: "Admin Panel, RBAC Service, Audit Trail",
      response: "Permissions reverted, access logs reviewed for unauthorized changes (none found)",
      lessons: "Implement permission change review workflow with mandatory approval",
    },
    {
      title: "AML screening false positive surge",
      desc: "System update caused 400% increase in false positive sanctions screening matches, overwhelming review queue.",
      systems: "AML Screening Engine, Sanctions Database, Case Management",
      response: "Screening rules rolled back, affected cases bulk-triaged, screening recalibrated",
      lessons: "Deploy screening rule changes to shadow mode before production activation",
    },
    {
      title: "DORA ICT risk register data inconsistency",
      desc: "Discrepancies found between ICT risk register and actual infrastructure inventory. 23 assets unregistered.",
      systems: "ICT Risk Register, Asset Management, CMDB",
      response: "Asset discovery scan performed, missing assets registered with risk assessments",
      lessons: "Implement automated CMDB-to-risk-register reconciliation on weekly schedule",
    },
    {
      title: "Cross-border data transfer compliance gap",
      desc: "Data flows to third-country processors identified without adequate transfer mechanisms (missing SCCs).",
      systems: "Data Flow Mapping, Vendor Management, Legal Contracts",
      response: "Transfers suspended, emergency SCC execution initiated with affected processors",
      lessons: "Automate data flow discovery and transfer mechanism validation",
    },
    {
      title: "Incident response plan test failure",
      desc: "Tabletop exercise revealed 40-minute gap in notification chain during simulated critical security incident.",
      systems: "Incident Response Platform, Communication System, Escalation Engine",
      response:
        "Notification chain updated, backup contacts added, automated escalation configured",
      lessons: "Conduct quarterly incident response drills with varied scenarios",
    },
    {
      title: "Privacy impact assessment backlog",
      desc: "17 new processing activities launched without completed Data Protection Impact Assessments.",
      systems: "DPIA Workflow, Project Management, Privacy Office Dashboard",
      response: "Emergency DPIA reviews initiated, project launch gating process strengthened",
      lessons: "Integrate DPIA requirements into CI/CD and project management workflows",
    },
    {
      title: "Token custody cold storage verification failure",
      desc: "Monthly proof-of-reserves audit found 0.3% discrepancy in cold storage balance reconciliation.",
      systems: "Cold Storage Management, Proof-of-Reserves System, Accounting",
      response: "Discrepancy traced to unprocessed pending transactions, reconciliation corrected",
      lessons: "Include pending transaction states in real-time balance calculations",
    },
    {
      title: "Concentration risk threshold breach for cloud provider",
      desc: "Single cloud provider dependency exceeded 85% threshold for critical infrastructure services.",
      systems: "Cloud Infrastructure, Vendor Risk Management, BCP Planning",
      response: "Multi-cloud migration plan accelerated, interim risk acceptance documented",
      lessons: "Implement real-time concentration risk monitoring with automated threshold alerts",
    },
    {
      title: "Employee offboarding access revocation delay",
      desc: "Departed employee retained system access for 72 hours post-termination due to manual process failure.",
      systems: "IAM Service, HR System, Access Provisioning",
      response:
        "Access immediately revoked, activity logs reviewed (no unauthorized actions), automated deprovisioning implemented",
      lessons: "Implement real-time HR-IAM integration with immediate access revocation triggers",
    },
  ];

  const records = incidentData.map((inc, i) => {
    const sev = severities[i % severities.length];
    const st = statusOptions[i % statusOptions.length];
    const isResolved = st === "resolved" || st === "closed";
    return {
      id: `seed-incident-${padIdx(i)}`,
      orgProfileId: pick(orgIds, i),
      title: inc.title,
      description: inc.desc,
      severity: sev,
      status: st,
      affectedSystems: inc.systems,
      responseActions: inc.response,
      lessonsLearned: inc.lessons,
      reportedBy: userIds.length > 0 ? pick(userIds, i) : null,
      resolvedBy: isResolved && userIds.length > 0 ? pick(userIds, i + 2) : null,
      resolvedAt: isResolved ? daysAgo(randomInt(1, 10)) : null,
      isMockDrill: i >= 15,
    };
  });

  for (const r of records) {
    try {
      await db.insert(incidents).values(r).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] incidents skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${records.length} incidents`);
}

async function seedBlockchainAttestations() {
  const orgIds = await fetchIds("org_profiles", 10);
  const userIds = await fetchIds("users", 10);

  if (orgIds.length === 0) {
    logger.warn(
      "[OperationalSeed] Skipping blockchain_attestations: missing prerequisite data (org_profiles)",
    );
    return;
  }

  const existing = await db.execute(
    sql`SELECT COUNT(*) as cnt FROM blockchain_attestations WHERE source_id LIKE 'seed-attest-%'`,
  );
  const existingCount = Number((existing.rows[0] as any).cnt);
  if (existingCount > 0) {
    logger.info(
      `[OperationalSeed] blockchain_attestations already seeded (${existingCount} records), skipping`,
    );
    return;
  }

  const sourceTypes = [
    "audit_report",
    "compliance_certificate",
    "risk_assessment",
    "policy_document",
    "control_test",
  ];
  const networks = ["ethereum", "polygon", "avalanche", "arbitrum", "base"];
  const statusOptions = ["pending", "confirmed", "failed"];

  const records = [];
  for (let i = 0; i < 25; i++) {
    const st = statusOptions[i % statusOptions.length];
    const isConfirmed = st === "confirmed";
    const hash = (seed: string) => {
      let h = 0;
      for (let j = 0; j < seed.length; j++) h = ((h << 5) - h + seed.charCodeAt(j)) | 0;
      return Math.abs(h).toString(16).padStart(8, "0");
    };
    const contentHash = `0x${hash(`content-${i}`)}${"a1b2c3d4e5f6".repeat(5)}`.slice(0, 66);
    const attestationHash = `0x${hash(`attest-${i}`)}${"f6e5d4c3b2a1".repeat(5)}`.slice(0, 66);
    const txHash = isConfirmed
      ? `0x${hash(`tx-${i}`)}${"1234567890abcdef".repeat(4)}`.slice(0, 66)
      : null;

    records.push({
      orgProfileId: pick(orgIds, i),
      sourceType: sourceTypes[i % sourceTypes.length],
      sourceId: `seed-attest-${padIdx(i)}`,
      sourceTitle: [
        "Q4 2025 SOC 2 Type II Audit Report",
        "ISO 27001 Recertification Certificate",
        "Annual AI Risk Assessment Summary",
        "Data Protection Policy v3.2",
        "DORA ICT Risk Control Test Results",
        "MiCA Authorization Compliance Package",
        "GDPR Processing Records Attestation",
        "Smart Contract Security Audit Report",
        "Vendor Due Diligence Assessment",
        "Business Continuity Plan Verification",
      ][i % 10],
      contentHash,
      attestationHash: isConfirmed ? attestationHash : null,
      network: networks[i % networks.length],
      transactionHash: txHash,
      blockNumber: isConfirmed ? String(19000000 + i * 1000) : null,
      explorerUrl: isConfirmed ? `https://etherscan.io/tx/${txHash}` : null,
      status: st,
      attestedBy: userIds.length > 0 ? pick(userIds, i) : null,
      attestedAt: isConfirmed ? daysAgo(randomInt(1, 60)) : null,
      metadata: {
        framework: ["SOC2", "ISO27001", "EU_AI_Act", "GDPR", "DORA"][i % 5],
        version: `1.${i % 5}`,
        signingMethod: i % 2 === 0 ? "ECDSA" : "Ed25519",
      },
    });
  }

  for (const r of records) {
    try {
      await db.insert(blockchainAttestations).values(r).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] blockchain_attestations skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${records.length} blockchain attestations`);
}

async function seedBridgeRiskAssessments() {
  const existing = await db.execute(
    sql`SELECT COUNT(*) as cnt FROM bridge_risk_assessments WHERE assessor LIKE 'seed-%'`,
  );
  const existingCount = Number((existing.rows[0] as any).cnt);
  if (existingCount > 0) {
    logger.info(
      `[OperationalSeed] bridge_risk_assessments already seeded (${existingCount} records), skipping`,
    );
    return;
  }

  const assessmentTypes = ["initial", "periodic", "event-triggered", "post-incident", "regulatory"];
  const riskCategories = [
    "smart_contract",
    "liquidity",
    "oracle",
    "governance",
    "counterparty",
    "operational",
    "regulatory",
  ];
  const likelihoods = ["very_low", "low", "medium", "high", "very_high"];
  const impacts = ["negligible", "low", "medium", "high", "critical"];

  const records = [];
  for (let i = 0; i < 25; i++) {
    const riskScore = randomInt(10, 95);
    records.push({
      bridgeId: (i % 5) + 1,
      assessmentType: assessmentTypes[i % assessmentTypes.length],
      riskCategory: riskCategories[i % riskCategories.length],
      riskScore,
      likelihood: likelihoods[i % likelihoods.length],
      impact: impacts[i % impacts.length],
      mitigations: [
        [
          "Multi-sig validation with 4-of-7 threshold",
          "Automated circuit breakers for volume anomalies",
        ],
        [
          "Diversified liquidity pools across 3 DEXs",
          "Emergency liquidity reserves maintained at 15% of TVL",
        ],
        [
          "Chainlink + Band Protocol dual oracle feeds",
          "Median price aggregation with 5-minute TWAP",
        ],
        [
          "48-hour timelock on governance proposals",
          "Community vote required for parameter changes above threshold",
        ],
        [
          "Counterparty exposure limits per validator",
          "Real-time collateral monitoring with auto-liquidation",
        ],
      ][i % 5],
      residualRisk: Math.max(5, riskScore - randomInt(15, 40)),
      assessor: `seed-bridge-assessor-${padIdx(i)}`,
      nextReviewDate: daysFromNow(randomInt(30, 180)),
      status: i < 20 ? "active" : "archived",
    });
  }

  for (const r of records) {
    try {
      await db.insert(bridgeRiskAssessments).values(r).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] bridge_risk_assessments skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${records.length} bridge risk assessments`);
}

async function seedConcentrationRiskAssessments() {
  const orgIds = await fetchIds("org_profiles", 10);
  const userIds = await fetchIds("users", 10);

  if (orgIds.length === 0) {
    logger.warn(
      "[OperationalSeed] Skipping concentration_risk_assessments: missing prerequisite data (org_profiles)",
    );
    return;
  }

  const records = [];
  for (let i = 0; i < 20; i++) {
    const overallScore = randomInt(15, 90);
    records.push({
      id: `seed-concrisk-${padIdx(i)}`,
      orgProfileId: pick(orgIds, i),
      assessmentName: [
        "Cloud Infrastructure Concentration Assessment Q1 2026",
        "Custody Provider Dependency Analysis",
        "Geographic Data Center Risk Review",
        "Key Management Service Provider Assessment",
        "Payment Processor Concentration Analysis",
        "Blockchain Node Provider Dependency Review",
        "Critical Software Vendor Assessment",
        "Outsourced ICT Services Risk Analysis",
        "Market Data Provider Concentration Review",
        "Identity Verification Service Assessment",
      ][i % 10],
      assessmentDate: daysAgo(randomInt(1, 120)),
      assessmentScope: [
        "infrastructure",
        "custody",
        "data_processing",
        "financial_services",
        "technology",
      ][i % 5],
      overallRiskScore: overallScore,
      overallRiskLevel:
        overallScore >= 75
          ? "critical"
          : overallScore >= 50
            ? "high"
            : overallScore >= 25
              ? "moderate"
              : "low",
      findings: {
        summary: `Assessment identified ${randomInt(2, 8)} concentration risk factors requiring attention`,
        criticalFindings: randomInt(0, 3),
        highFindings: randomInt(1, 5),
        totalFindings: randomInt(3, 12),
      },
      vendorConcentration: {
        topVendorShare: `${randomInt(30, 85)}%`,
        vendorCount: randomInt(2, 15),
        singleVendorDependencies: randomInt(0, 4),
        diversificationScore: randomInt(20, 90),
      },
      geographicConcentration: {
        primaryRegion: ["US-East", "EU-West", "APAC-Southeast", "US-West", "EU-Central"][i % 5],
        regionCount: randomInt(1, 6),
        singleRegionDependency: i % 3 === 0,
        crossBorderCompliance: i % 2 === 0 ? "compliant" : "review_needed",
      },
      singlePointsOfFailure: {
        identified: randomInt(0, 5),
        mitigated: randomInt(0, 3),
        items: [
          "Primary HSM provider for key management",
          "Single cloud provider for core infrastructure",
          "Sole KYC/AML screening vendor",
        ].slice(0, randomInt(1, 3)),
      },
      mitigationActions: {
        planned: randomInt(1, 6),
        inProgress: randomInt(0, 4),
        completed: randomInt(0, 8),
        actions: [
          { action: "Onboard secondary cloud provider", priority: "high", deadline: "2026-06-30" },
          {
            action: "Implement multi-region failover",
            priority: "critical",
            deadline: "2026-04-15",
          },
          { action: "Diversify custody arrangements", priority: "medium", deadline: "2026-09-30" },
        ],
      },
      nextReviewDate: daysFromNow(randomInt(30, 180)),
      assessedBy: userIds.length > 0 ? pick(userIds, i) : null,
      approvedBy: i % 3 === 0 && userIds.length > 0 ? pick(userIds, i + 4) : null,
      status: i < 12 ? "approved" : i < 16 ? "in_review" : "draft",
    });
  }

  for (const r of records) {
    try {
      await db.insert(concentrationRiskAssessments).values(r).onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[OperationalSeed] concentration_risk_assessments skip: ${e.message}`);
    }
  }
  logger.info(`[OperationalSeed] Seeded ${records.length} concentration risk assessments`);
}

export async function seedOperationalData() {
  logger.info("[OperationalSeed] Starting operational data seeding...");

  await seedTrainingAssignments();
  await seedAiRiskAssessments();
  await seedIncidents();
  await seedBlockchainAttestations();
  await seedBridgeRiskAssessments();
  await seedConcentrationRiskAssessments();

  logger.info("[OperationalSeed] Operational data seeding complete");
}
