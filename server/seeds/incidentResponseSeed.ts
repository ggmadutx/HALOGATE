import { db } from "../db";
import { incidentRecords, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedIncidentResponseData(orgProfileId: string): Promise<void> {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 1 * 60 * 60 * 1000);
  const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
  const twentyDaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const fourHoursFromNow = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const twentyFourHoursFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const seventyTwoHoursFromDetection = (detected: Date) =>
    new Date(detected.getTime() + 72 * 60 * 60 * 1000);

  const existing = await db
    .select({ id: incidentRecords.id })
    .from(incidentRecords)
    .where(eq(incidentRecords.orgProfileId, orgProfileId));

  if (existing.length > 0) {
    logger.info(
      `[IncidentResponseSeed] Data already exists for org ${orgProfileId} (${existing.length} incidents). Skipping.`,
    );
    return;
  }

  logger.info(`[IncidentResponseSeed] Seeding incident response data for org ${orgProfileId}...`);

  const incidentData = [
    {
      orgProfileId,
      title: "Customer Wallet Data Exposure",
      description:
        "Customer wallet addresses and transaction metadata were inadvertently exposed through an improperly configured API endpoint. The endpoint was returning full wallet details instead of masked data in the public-facing compliance dashboard.",
      severity: "critical",
      status: "contained",
      category: "data_breach",
      affectedSystems: ["Compliance Dashboard API", "Customer Data Store", "Public API Gateway"],
      detectedAt: sixHoursAgo,
      containedAt: oneHourAgo,
      slaDueAt: fourHoursFromNow,
      assignedTo: "security-lead@halogate.io",
      escalationLevel: 2,
      isDataBreach: true,
      breachNotificationDeadline: seventyTwoHoursFromDetection(sixHoursAgo),
      dataSubjectsAffected: 1247,
    },
    {
      orgProfileId,
      title: "Unauthorized API Access Attempt",
      description:
        "Multiple failed authentication attempts detected against the administrative API endpoints from a suspicious IP range. The attacker attempted credential stuffing using leaked credentials from an unrelated breach.",
      severity: "critical",
      status: "detected",
      category: "unauthorized_access",
      affectedSystems: ["Admin API Gateway", "Authentication Service", "Rate Limiter"],
      detectedAt: oneHourAgo,
      slaDueAt: twentyFourHoursFromNow,
      assignedTo: "soc-team@halogate.io",
      escalationLevel: 1,
      isDataBreach: false,
    },
    {
      orgProfileId,
      title: "Smart Contract Vulnerability Detected",
      description:
        "Static analysis tooling flagged a reentrancy vulnerability in the privacy-preserving audit trail smart contract deployed on Sepolia testnet. The vulnerability could allow unauthorized modification of anchored compliance records.",
      severity: "high",
      status: "eradicated",
      category: "vulnerability",
      affectedSystems: [
        "Blockchain Anchoring Service",
        "Smart Contract v2.1",
        "Sepolia Testnet Deployment",
      ],
      detectedAt: threeDaysAgo,
      containedAt: new Date(threeDaysAgo.getTime() + 2 * 60 * 60 * 1000),
      eradicatedAt: oneDayAgo,
      slaDueAt: new Date(threeDaysAgo.getTime() + 48 * 60 * 60 * 1000),
      assignedTo: "blockchain-team@halogate.io",
      escalationLevel: 1,
      isDataBreach: false,
      rootCause:
        "Missing reentrancy guard in the updateAuditRecord function of the ComplianceAnchor contract",
    },
    {
      orgProfileId,
      title: "Phishing Attack on Employee Credentials",
      description:
        "Three employees received sophisticated spear-phishing emails impersonating the compliance team, requesting MFA token resets. One employee clicked the link but was blocked by the email security gateway before credential submission.",
      severity: "high",
      status: "recovered",
      category: "social_engineering",
      affectedSystems: ["Email System", "SSO Provider", "Employee Workstations"],
      detectedAt: fiveDaysAgo,
      containedAt: new Date(fiveDaysAgo.getTime() + 1 * 60 * 60 * 1000),
      eradicatedAt: new Date(fiveDaysAgo.getTime() + 4 * 60 * 60 * 1000),
      recoveredAt: threeDaysAgo,
      slaDueAt: new Date(fiveDaysAgo.getTime() + 24 * 60 * 60 * 1000),
      assignedTo: "it-security@halogate.io",
      escalationLevel: 1,
      isDataBreach: false,
      rootCause:
        "Attacker obtained employee names and roles from public LinkedIn profiles and crafted targeted phishing emails",
    },
    {
      orgProfileId,
      title: "KYC Document Processing Service Outage",
      description:
        "The KYC document verification pipeline experienced a service disruption due to an expired TLS certificate on the document processing microservice, causing all identity verification requests to fail for approximately 45 minutes.",
      severity: "medium",
      status: "closed",
      category: "service_disruption",
      affectedSystems: [
        "KYC Processing Pipeline",
        "Document OCR Service",
        "Identity Verification API",
      ],
      detectedAt: twentyDaysAgo,
      containedAt: new Date(twentyDaysAgo.getTime() + 30 * 60 * 1000),
      eradicatedAt: new Date(twentyDaysAgo.getTime() + 45 * 60 * 1000),
      recoveredAt: new Date(twentyDaysAgo.getTime() + 1 * 60 * 60 * 1000),
      closedAt: tenDaysAgo,
      slaDueAt: new Date(twentyDaysAgo.getTime() + 8 * 60 * 60 * 1000),
      assignedTo: "devops@halogate.io",
      escalationLevel: 0,
      isDataBreach: false,
      rootCause:
        "TLS certificate auto-renewal failed due to DNS propagation delay after infrastructure migration",
      lessonsLearned:
        "Implemented certificate expiration monitoring with 30-day advance alerts. Added redundant certificate renewal pathways and manual renewal runbook.",
      preventiveMeasures:
        "Deployed cert-manager with dual ACME providers. Added Datadog monitors for certificate expiry. Updated incident response playbook for TLS-related outages.",
      postMortemCompleted: true,
    },
    {
      orgProfileId,
      title: "Privacy Policy Consent Database Corruption",
      description:
        "A failed database migration caused partial corruption of consent records in the consent management system. Approximately 340 consent records had their timestamp fields zeroed out, affecting consent validity tracking for GDPR compliance.",
      severity: "medium",
      status: "closed",
      category: "data_integrity",
      affectedSystems: ["Consent Management System", "PostgreSQL Primary", "Migration Runner"],
      detectedAt: thirtyDaysAgo,
      containedAt: new Date(thirtyDaysAgo.getTime() + 2 * 60 * 60 * 1000),
      eradicatedAt: new Date(thirtyDaysAgo.getTime() + 6 * 60 * 60 * 1000),
      recoveredAt: new Date(thirtyDaysAgo.getTime() + 12 * 60 * 60 * 1000),
      closedAt: twentyDaysAgo,
      slaDueAt: new Date(thirtyDaysAgo.getTime() + 24 * 60 * 60 * 1000),
      assignedTo: "data-engineering@halogate.io",
      escalationLevel: 1,
      isDataBreach: true,
      breachNotifiedAt: new Date(thirtyDaysAgo.getTime() + 48 * 60 * 60 * 1000),
      breachNotificationDeadline: seventyTwoHoursFromDetection(thirtyDaysAgo),
      dataSubjectsAffected: 340,
      regulatoryBodyNotified: "ICO (UK Information Commissioner's Office)",
      rootCause:
        "Migration script lacked proper transaction boundaries and rollback logic, causing partial writes during a timeout",
      lessonsLearned:
        "All database migrations must be wrapped in explicit transactions with rollback on failure. Pre-migration snapshots are now mandatory. Consent records require integrity checksums.",
      preventiveMeasures:
        "Implemented migration dry-run mode, added pre/post migration integrity checks, created automated backup before every migration, added consent record checksum validation.",
      postMortemCompleted: true,
    },
    {
      orgProfileId,
      title: "DeFi Protocol Integration Monitoring Alert",
      description:
        "Anomalous transaction patterns detected on the DeFi protocol integration layer, with unusual gas fee spikes and failed transaction retries suggesting potential front-running or MEV extraction attempts against the compliance oracle.",
      severity: "low",
      status: "detected",
      category: "anomaly_detection",
      affectedSystems: ["DeFi Integration Layer", "Transaction Monitor", "Compliance Oracle"],
      detectedAt: oneHourAgo,
      slaDueAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
      assignedTo: "blockchain-team@halogate.io",
      escalationLevel: 0,
      isDataBreach: false,
    },
    {
      orgProfileId,
      title: "Vendor Data Processing Agreement Violation",
      description:
        "Routine audit of blockchain analytics vendor (Chainalysis) revealed data processing beyond the scope authorized in the Data Processing Agreement. Vendor was retaining transaction metadata for 18 months vs. contractual 12-month maximum. Affects approximately 4,200 customer transaction records processed through the vendor's sanctions screening API.",
      severity: "high",
      status: "contained",
      category: "data_breach",
      affectedSystems: [
        "Vendor Management System",
        "Chainalysis Integration",
        "Transaction Screening Pipeline",
        "DPA Contract Management",
      ],
      detectedAt: threeDaysAgo,
      containedAt: oneDayAgo,
      slaDueAt: new Date(threeDaysAgo.getTime() + 72 * 60 * 60 * 1000),
      assignedTo: "vendor-risk@halogate.io",
      escalationLevel: 2,
      isDataBreach: true,
      breachNotificationDeadline: seventyTwoHoursFromDetection(threeDaysAgo),
      dataSubjectsAffected: 4200,
      rootCause:
        "Vendor updated their data retention policy without notifying data controllers as required by DPA Section 8.3. Internal vendor monitoring did not detect the retention change during quarterly review.",
    },
    {
      orgProfileId,
      title: "DORA ICT Third-Party Concentration Risk Alert",
      description:
        "Automated monitoring triggered DORA Article 28 concentration risk alert. Single cloud provider (AWS) now hosts 87% of critical ICT infrastructure, exceeding the 80% threshold defined in the ICT risk management framework. Multi-cloud migration timeline needs acceleration.",
      severity: "medium",
      status: "detected",
      category: "compliance_violation",
      affectedSystems: [
        "Cloud Infrastructure",
        "ICT Risk Register",
        "DORA Reporting Module",
        "BCP Planning",
      ],
      detectedAt: fiveDaysAgo,
      slaDueAt: new Date(fiveDaysAgo.getTime() + 72 * 60 * 60 * 1000),
      assignedTo: "infrastructure@halogate.io",
      escalationLevel: 1,
      isDataBreach: false,
      rootCause:
        "Organic infrastructure growth without corresponding multi-cloud rebalancing. Concentration risk monitoring was set to monthly instead of real-time per DORA requirements.",
    },
    {
      orgProfileId,
      title: "MiCA White Paper Disclosure Deficiency",
      description:
        "Quality assurance review identified that the published crypto-asset white paper for the platform's governance token does not include the environmental impact assessment required by MiCA Article 6(1)(h). Competent authority notification may be required if the deficiency is material.",
      severity: "medium",
      status: "closed",
      category: "compliance_violation",
      affectedSystems: [
        "Regulatory Compliance Portal",
        "White Paper Publishing System",
        "MiCA Authorization Package",
      ],
      detectedAt: tenDaysAgo,
      containedAt: new Date(tenDaysAgo.getTime() + 4 * 60 * 60 * 1000),
      eradicatedAt: fiveDaysAgo,
      recoveredAt: threeDaysAgo,
      closedAt: oneDayAgo,
      slaDueAt: new Date(tenDaysAgo.getTime() + 48 * 60 * 60 * 1000),
      assignedTo: "regulatory@halogate.io",
      escalationLevel: 1,
      isDataBreach: false,
      rootCause:
        "Environmental impact assessment section was drafted but accidentally omitted during final PDF compilation. Template version control gap in the publishing workflow.",
      lessonsLearned:
        "Implemented mandatory checklist validation against MiCA Article 6 requirements before white paper publication. Added automated section-presence validation in the publishing pipeline.",
      preventiveMeasures:
        "Created MiCA white paper validation checklist with 23 mandatory fields. Added pre-publication automated checks. Assigned dedicated white paper reviewer role.",
      postMortemCompleted: true,
    },
  ];

  await db.insert(incidentRecords).values(incidentData);
  logger.info(`[IncidentResponseSeed] Inserted ${incidentData.length} incident records.`);
  logger.info(
    `[IncidentResponseSeed] Completed seeding incident response data for org ${orgProfileId}.`,
  );
}

export async function seedIncidentResponse(): Promise<void> {
  try {
    const existing = await db.select({ id: incidentRecords.id }).from(incidentRecords).limit(1);
    if (existing.length > 0) {
      logger.info("[IncidentResponseSeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[IncidentResponseSeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedIncidentResponseData(org.id);
    }
  } catch (error: any) {
    logger.error("[IncidentResponseSeed] Seed failed:", error.message);
  }
}
