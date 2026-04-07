import { db } from "../db";
import { and, count, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { crossPortalEventService } from "../services/crossPortalEventService";
import { logger } from "../logger";
import {
  auditReadinessScores,
  blockchainComplianceContent,
  blockchainConnectionAuditLog,
  blockchainConnectionEvents,
  blockchainCustomerConnections,
  blockchainIntegrations,
  blockchainRiskEvents,
  byokClientKeys,
  byokHandshakeEvents,
  calculationLinkbaseRules,
  carfReportableUsers,
  carfTransactions,
  complianceArtifacts,
  complianceAttestations,
  complianceChecklistItems,
  complianceEvents,
  complianceGapRecords,
  complianceProcesses,
  complianceReminders,
  complianceWorkbookProgress,
  esmaTaxonomyMappings,
  executiveComplianceObligations,
  executiveLiabilityEvents,
  executiveLiabilityProfiles,
  executiveObligations,
  executiveProfiles,
  ictControls,
  incidentEvidence,
  incidentTimeline,
  incidents,
  liabilityIncidents,
  micaDoraIncidents,
  micaObligations,
  ncaNotifications,
  ncaPassportApplications,
  ncaPassportNotifications,
  ncaRequirements,
  notifications,
  policies,
  readinessPaths,
  regulatoryAlerts,
  regulatoryImpactAnalysis,
  regulatorySubscriptions,
  regulatoryUpdates,
  reportSignatures,
  smartPathItems,
  sovereignReportAuditLog,
  sovereignReports,
  travelRuleProtocolStats,
  travelRuleTransmissions,
  travelRuleVaspConnections,
  walletProfiles,
  type AuditReadinessScore,
  type BlockchainComplianceContent,
  type BlockchainConnectionAuditLog,
  type BlockchainConnectionEvent,
  type BlockchainCustomerConnection,
  type BlockchainIntegration,
  type BlockchainRiskEvent,
  type ByokClientKey,
  type ByokHandshakeEvent,
  type CalculationLinkbaseRule,
  type CarfReportableUser,
  type ComplianceArtifact,
  type ComplianceAttestation,
  type ComplianceEvent,
  type ComplianceGapRecord,
  type ComplianceProcess,
  type ComplianceReminder,
  type EsmaTaxonomyMapping,
  type ExecutiveComplianceObligation,
  type ExecutiveLiabilityEvent,
  type ExecutiveLiabilityProfile,
  type ExecutiveObligation,
  type ExecutiveProfile,
  type IctControl,
  type IncidentEvidence,
  type IncidentTimeline,
  type InsertAuditReadinessScore,
  type InsertBlockchainComplianceContent,
  type InsertBlockchainConnectionAuditLog,
  type InsertBlockchainConnectionEvent,
  type InsertBlockchainCustomerConnection,
  type InsertBlockchainIntegration,
  type InsertBlockchainRiskEvent,
  type InsertByokClientKey,
  type InsertByokHandshakeEvent,
  type InsertCalculationLinkbaseRule,
  type InsertCarfReportableUser,
  type InsertComplianceArtifact,
  type InsertComplianceAttestation,
  type InsertComplianceEvent,
  type InsertComplianceGapRecord,
  type InsertComplianceProcess,
  type InsertComplianceReminder,
  type InsertEsmaTaxonomyMapping,
  type InsertExecutiveComplianceObligation,
  type InsertExecutiveLiabilityEvent,
  type InsertExecutiveLiabilityProfile,
  type InsertExecutiveObligation,
  type InsertExecutiveProfile,
  type InsertIctControl,
  type InsertIncidentEvidence,
  type InsertIncidentTimeline,
  type InsertLiabilityIncident,
  type InsertMicaDoraIncident,
  type InsertMicaObligation,
  type InsertNcaNotification,
  type InsertNcaPassportApplication,
  type InsertNcaPassportNotification,
  type InsertNcaRequirement,
  type InsertReadinessPath,
  type InsertRegulatoryAlert,
  type InsertRegulatoryImpactAnalysis,
  type InsertRegulatorySubscription,
  type InsertRegulatoryUpdate,
  type InsertReportSignature,
  type InsertSovereignReport,
  type InsertSovereignReportAuditLog,
  type InsertTravelRuleProtocolStats,
  type InsertTravelRuleTransmission,
  type InsertTravelRuleVaspConnection,
  type InsertWalletProfile,
  type LiabilityIncident,
  type MicaDoraIncident,
  type MicaObligation,
  type NcaNotification,
  type NcaPassportApplication,
  type NcaPassportNotification,
  type NcaRequirement,
  type ReadinessPath,
  type RegulatoryAlert,
  type RegulatoryImpactAnalysis,
  type RegulatorySubscription,
  type RegulatoryUpdate,
  type ReportSignature,
  type SmartPathItem,
  type SovereignReport,
  type SovereignReportAuditLog,
  type TravelRuleProtocolStats,
  type TravelRuleTransmission,
  type TravelRuleVaspConnection,
  type WalletProfile,
} from "@shared/schema";

export async function getMicaObligations(orgProfileId: string): Promise<MicaObligation[]> {
  return db.select().from(micaObligations).where(eq(micaObligations.orgProfileId, orgProfileId)).orderBy(desc(micaObligations.createdAt));
}

export async function getMicaObligation(id: string): Promise<MicaObligation | undefined> {
  const [obligation] = await db.select().from(micaObligations).where(eq(micaObligations.id, id));
  return obligation;
}

export async function createMicaObligation(data: InsertMicaObligation): Promise<MicaObligation> {
  const [obligation] = await db.insert(micaObligations).values(data).returning();
  return obligation;
}

export async function updateMicaObligation(id: string, data: Partial<InsertMicaObligation>): Promise<MicaObligation | undefined> {
  const [obligation] = await db.update(micaObligations).set({ ...data, updatedAt: new Date() }).where(eq(micaObligations.id, id)).returning();
  return obligation;
}

export async function deleteMicaObligation(id: string): Promise<void> {
  await db.delete(micaObligations).where(eq(micaObligations.id, id));
}

export async function getComplianceArtifacts(orgProfileId: string): Promise<ComplianceArtifact[]> {
  return db.select().from(complianceArtifacts).where(eq(complianceArtifacts.orgProfileId, orgProfileId)).orderBy(desc(complianceArtifacts.createdAt));
}

export async function getComplianceArtifact(id: string): Promise<ComplianceArtifact | undefined> {
  const [artifact] = await db.select().from(complianceArtifacts).where(eq(complianceArtifacts.id, id));
  return artifact;
}

export async function createComplianceArtifact(data: InsertComplianceArtifact): Promise<ComplianceArtifact> {
  const [artifact] = await db.insert(complianceArtifacts).values(data).returning();
  return artifact;
}

export async function updateComplianceArtifact(id: string, data: Partial<InsertComplianceArtifact>): Promise<ComplianceArtifact | undefined> {
  const [artifact] = await db.update(complianceArtifacts).set({ ...data, updatedAt: new Date() }).where(eq(complianceArtifacts.id, id)).returning();
  return artifact;
}

export async function deleteComplianceArtifact(id: string): Promise<void> {
  await db.delete(complianceArtifacts).where(eq(complianceArtifacts.id, id));
}

export async function getIctControls(orgProfileId: string): Promise<IctControl[]> {
  return db.select().from(ictControls).where(eq(ictControls.orgProfileId, orgProfileId)).orderBy(desc(ictControls.createdAt));
}

export async function getIctControl(id: string): Promise<IctControl | undefined> {
  const [control] = await db.select().from(ictControls).where(eq(ictControls.id, id));
  return control;
}

export async function createIctControl(data: InsertIctControl): Promise<IctControl> {
  const [control] = await db.insert(ictControls).values(data).returning();
  return control;
}

export async function updateIctControl(id: string, data: Partial<InsertIctControl>): Promise<IctControl | undefined> {
  const [control] = await db.update(ictControls).set({ ...data, updatedAt: new Date() }).where(eq(ictControls.id, id)).returning();
  return control;
}

export async function deleteIctControl(id: string): Promise<void> {
  await db.delete(ictControls).where(eq(ictControls.id, id));
}

export async function getTravelRuleTransmissions(orgProfileId: string): Promise<TravelRuleTransmission[]> {
  return db.select().from(travelRuleTransmissions).where(eq(travelRuleTransmissions.orgProfileId, orgProfileId)).orderBy(desc(travelRuleTransmissions.createdAt));
}

export async function getTravelRuleTransmission(id: string): Promise<TravelRuleTransmission | undefined> {
  const [transmission] = await db.select().from(travelRuleTransmissions).where(eq(travelRuleTransmissions.id, id));
  return transmission;
}

export async function createTravelRuleTransmission(data: InsertTravelRuleTransmission): Promise<TravelRuleTransmission> {
  const [transmission] = await db.insert(travelRuleTransmissions).values(data).returning();
  return transmission;
}

export async function getComplianceEvents(orgProfileId: string): Promise<ComplianceEvent[]> {
  return db.select().from(complianceEvents).where(eq(complianceEvents.orgProfileId, orgProfileId)).orderBy(desc(complianceEvents.startDate));
}

export async function getComplianceEvent(id: string): Promise<ComplianceEvent | undefined> {
  const [event] = await db.select().from(complianceEvents).where(eq(complianceEvents.id, id));
  return event;
}

export async function createComplianceEvent(data: InsertComplianceEvent): Promise<ComplianceEvent> {
  const [event] = await db.insert(complianceEvents).values(data).returning();
  return event;
}

export async function updateComplianceEvent(id: string, data: Partial<InsertComplianceEvent>): Promise<ComplianceEvent | undefined> {
  const [event] = await db.update(complianceEvents).set({ ...data, updatedAt: new Date() }).where(eq(complianceEvents.id, id)).returning();
  return event;
}

export async function deleteComplianceEvent(id: string): Promise<void> {
  await db.delete(complianceEvents).where(eq(complianceEvents.id, id));
}

export async function getComplianceReminders(eventId: string): Promise<ComplianceReminder[]> {
  return db.select().from(complianceReminders).where(eq(complianceReminders.eventId, eventId));
}

export async function createComplianceReminder(data: InsertComplianceReminder): Promise<ComplianceReminder> {
  const [reminder] = await db.insert(complianceReminders).values(data).returning();
  return reminder;
}

export async function updateComplianceReminder(id: string, data: Partial<InsertComplianceReminder>): Promise<ComplianceReminder | undefined> {
  const [reminder] = await db.update(complianceReminders).set(data).where(eq(complianceReminders.id, id)).returning();
  return reminder;
}

export async function deleteComplianceReminder(id: string): Promise<void> {
  await db.delete(complianceReminders).where(eq(complianceReminders.id, id));
}

export async function getBlockchainIntegrations(orgProfileId: string): Promise<BlockchainIntegration[]> {
  return db.select().from(blockchainIntegrations).where(eq(blockchainIntegrations.orgProfileId, orgProfileId)).orderBy(desc(blockchainIntegrations.createdAt));
}

export async function getBlockchainIntegration(id: string): Promise<BlockchainIntegration | undefined> {
  const [integration] = await db.select().from(blockchainIntegrations).where(eq(blockchainIntegrations.id, id));
  return integration;
}

export async function createBlockchainIntegration(data: InsertBlockchainIntegration): Promise<BlockchainIntegration> {
  const [integration] = await db.insert(blockchainIntegrations).values(data).returning();
  return integration;
}

export async function updateBlockchainIntegration(id: string, data: Partial<InsertBlockchainIntegration>): Promise<BlockchainIntegration | undefined> {
  const [integration] = await db.update(blockchainIntegrations).set({ ...data, updatedAt: new Date() }).where(eq(blockchainIntegrations.id, id)).returning();
  return integration;
}

export async function deleteBlockchainIntegration(id: string): Promise<void> {
  await db.delete(blockchainIntegrations).where(eq(blockchainIntegrations.id, id));
}

export async function getWalletProfiles(orgProfileId: string): Promise<WalletProfile[]> {
  return db.select().from(walletProfiles).where(eq(walletProfiles.orgProfileId, orgProfileId)).orderBy(desc(walletProfiles.createdAt));
}

export async function getWalletProfile(id: string): Promise<WalletProfile | undefined> {
  const [profile] = await db.select().from(walletProfiles).where(eq(walletProfiles.id, id));
  return profile;
}

export async function getWalletProfileByAddress(orgProfileId: string, address: string): Promise<WalletProfile | undefined> {
  const [profile] = await db.select().from(walletProfiles).where(and(eq(walletProfiles.orgProfileId, orgProfileId), eq(walletProfiles.walletAddress, address)));
  return profile;
}

export async function createWalletProfile(data: InsertWalletProfile): Promise<WalletProfile> {
  const [profile] = await db.insert(walletProfiles).values(data).returning();
  return profile;
}

export async function updateWalletProfile(id: string, data: Partial<InsertWalletProfile>): Promise<WalletProfile | undefined> {
  const [profile] = await db.update(walletProfiles).set({ ...data, updatedAt: new Date() }).where(eq(walletProfiles.id, id)).returning();
  return profile;
}

export async function deleteWalletProfile(id: string): Promise<void> {
  await db.delete(walletProfiles).where(eq(walletProfiles.id, id));
}

export async function getBlockchainRiskEvents(orgProfileId: string): Promise<BlockchainRiskEvent[]> {
  return db.select().from(blockchainRiskEvents).where(eq(blockchainRiskEvents.orgProfileId, orgProfileId)).orderBy(desc(blockchainRiskEvents.createdAt));
}

export async function getBlockchainRiskEvent(id: string): Promise<BlockchainRiskEvent | undefined> {
  const [event] = await db.select().from(blockchainRiskEvents).where(eq(blockchainRiskEvents.id, id));
  return event;
}

export async function createBlockchainRiskEvent(data: InsertBlockchainRiskEvent): Promise<BlockchainRiskEvent> {
  const [event] = await db.insert(blockchainRiskEvents).values(data).returning();
  return event;
}

export async function updateBlockchainRiskEvent(id: string, data: Partial<InsertBlockchainRiskEvent>): Promise<BlockchainRiskEvent | undefined> {
  const [event] = await db.update(blockchainRiskEvents).set(data).where(eq(blockchainRiskEvents.id, id)).returning();
  return event;
}

export async function getRegulatoryAlerts(regulation?: string): Promise<RegulatoryAlert[]> {
  if (regulation) {
    return db.select().from(regulatoryAlerts).where(eq(regulatoryAlerts.regulation, regulation as any)).orderBy(desc(regulatoryAlerts.createdAt));
  }
  return db.select().from(regulatoryAlerts).orderBy(desc(regulatoryAlerts.createdAt));
}

export async function getRegulatoryAlert(id: number): Promise<RegulatoryAlert | undefined> {
  const [alert] = await db.select().from(regulatoryAlerts).where(eq(regulatoryAlerts.id, id));
  return alert;
}

export async function getUnreadRegulatoryAlertsCount(): Promise<number> {
  const result = await db.select().from(regulatoryAlerts).where(eq(regulatoryAlerts.isRead, false));
  return result.length;
}

export async function createRegulatoryAlert(data: InsertRegulatoryAlert): Promise<RegulatoryAlert> {
  const [alert] = await db.insert(regulatoryAlerts).values(data).returning();
  return alert;
}

export async function markRegulatoryAlertAsRead(id: number): Promise<RegulatoryAlert | undefined> {
  const [alert] = await db.update(regulatoryAlerts).set({ isRead: true }).where(eq(regulatoryAlerts.id, id)).returning();
  return alert;
}

export async function getRegulatoryUpdates(): Promise<RegulatoryUpdate[]> {
  return db.select().from(regulatoryUpdates)
    .orderBy(desc(regulatoryUpdates.createdAt));
}

export async function getRegulatoryUpdate(id: string): Promise<RegulatoryUpdate | undefined> {
  const [update] = await db.select().from(regulatoryUpdates)
    .where(eq(regulatoryUpdates.id, id));
  return update;
}

export async function createRegulatoryUpdate(data: InsertRegulatoryUpdate): Promise<RegulatoryUpdate> {
  const [update] = await db.insert(regulatoryUpdates).values(data).returning();
  return update;
}

export async function updateRegulatoryUpdate(id: string, data: Partial<InsertRegulatoryUpdate>): Promise<RegulatoryUpdate | undefined> {
  const [update] = await db.update(regulatoryUpdates)
    .set(data)
    .where(eq(regulatoryUpdates.id, id))
    .returning();
  return update;
}

export async function deleteRegulatoryUpdate(id: string): Promise<void> {
  await db.delete(regulatoryUpdates).where(eq(regulatoryUpdates.id, id));
}

export async function getRegulatorySubscription(orgProfileId: string): Promise<RegulatorySubscription | undefined> {
  const [subscription] = await db.select().from(regulatorySubscriptions)
    .where(eq(regulatorySubscriptions.orgProfileId, orgProfileId));
  return subscription;
}

export async function getAllRegulatorySubscriptions(): Promise<RegulatorySubscription[]> {
  return db.select().from(regulatorySubscriptions);
}

export async function createRegulatorySubscription(data: InsertRegulatorySubscription): Promise<RegulatorySubscription> {
  const [subscription] = await db.insert(regulatorySubscriptions).values(data).returning();
  return subscription;
}

export async function updateRegulatorySubscription(id: string, data: Partial<InsertRegulatorySubscription>): Promise<RegulatorySubscription | undefined> {
  const [subscription] = await db.update(regulatorySubscriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(regulatorySubscriptions.id, id))
    .returning();
  return subscription;
}

export async function upsertRegulatorySubscription(orgProfileId: string, data: InsertRegulatorySubscription): Promise<RegulatorySubscription> {
  const existing = await getRegulatorySubscription(orgProfileId);
  if (existing) {
    const [updated] = await db.update(regulatorySubscriptions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(regulatorySubscriptions.orgProfileId, orgProfileId))
      .returning();
    return updated;
  } else {
    const [created] = await db.insert(regulatorySubscriptions).values({ ...data, orgProfileId }).returning();
    return created;
  }
}

export async function getRegulatoryImpactAnalysesByUpdate(updateId: string): Promise<RegulatoryImpactAnalysis[]> {
  return db.select().from(regulatoryImpactAnalysis)
    .where(eq(regulatoryImpactAnalysis.updateId, updateId))
    .orderBy(desc(regulatoryImpactAnalysis.createdAt));
}

export async function getRegulatoryImpactAnalysis(id: string): Promise<RegulatoryImpactAnalysis | undefined> {
  const [analysis] = await db.select().from(regulatoryImpactAnalysis)
    .where(eq(regulatoryImpactAnalysis.id, id));
  return analysis;
}

export async function getAllRegulatoryImpactAnalyses(): Promise<RegulatoryImpactAnalysis[]> {
  return db.select().from(regulatoryImpactAnalysis)
    .orderBy(desc(regulatoryImpactAnalysis.createdAt));
}

export async function createRegulatoryImpactAnalysis(data: InsertRegulatoryImpactAnalysis): Promise<RegulatoryImpactAnalysis> {
  const [analysis] = await db.insert(regulatoryImpactAnalysis).values(data).returning();
  return analysis;
}

export async function updateRegulatoryImpactAnalysis(id: string, data: Partial<InsertRegulatoryImpactAnalysis>): Promise<RegulatoryImpactAnalysis | undefined> {
  const [analysis] = await db.update(regulatoryImpactAnalysis)
    .set(data)
    .where(eq(regulatoryImpactAnalysis.id, id))
    .returning();
  return analysis;
}

export async function deleteRegulatoryImpactAnalysis(id: string): Promise<void> {
  await db.delete(regulatoryImpactAnalysis).where(eq(regulatoryImpactAnalysis.id, id));
}

export async function seedRegulatoryUpdates(): Promise<void> {
  const updates: InsertRegulatoryUpdate[] = [
    {
      regulation: "gdpr",
      title: "EDPB Guidelines on AI and Data Protection",
      summary: "The European Data Protection Board has released new guidelines on the interaction between the GDPR and artificial intelligence systems, clarifying requirements for automated decision-making and profiling.",
      fullContent: "The EDPB guidelines provide detailed analysis of how GDPR principles apply to AI systems, including transparency requirements, the right to explanation for automated decisions, and the necessity of human oversight. Organizations deploying AI must ensure data minimization, purpose limitation, and implement appropriate technical measures.",
      sourceUrl: "https://edpb.europa.eu/guidelines",
      publishedDate: new Date("2025-12-01"),
      effectiveDate: new Date("2025-06-01"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["AI", "automated-decision-making", "transparency"],
      status: "new",
    },
    {
      regulation: "ccpa",
      title: "CPRA Enforcement Actions Update - Q4 2024",
      summary: "California Attorney General announces increased enforcement of CPRA provisions, with focus on opt-out mechanisms and data broker registration requirements.",
      fullContent: "The California Privacy Protection Agency has issued guidance on enforcement priorities for 2025, emphasizing consumer opt-out rights, data broker registration, and automated decision-making disclosures. Companies must ensure their privacy notices clearly explain data sales and sharing practices.",
      sourceUrl: "https://oag.ca.gov/privacy/ccpa",
      publishedDate: new Date("2025-11-15"),
      effectiveDate: new Date("2025-01-01"),
      impactLevel: "critical",
      regions: ["US-CA"],
      tags: ["enforcement", "opt-out", "data-brokers"],
      status: "new",
    },
    {
      regulation: "ai_governance",
      title: "EU AI Act Implementation Timeline Finalized",
      summary: "The European Commission has published the official implementation timeline for the EU AI Act, with phased requirements beginning February 2025.",
      fullContent: "High-risk AI systems used in critical infrastructure, education, employment, and essential services must comply by August 2025. Prohibited AI practices take effect February 2025. General-purpose AI models have compliance deadlines of August 2025, with transparency requirements for foundation models.",
      sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
      publishedDate: new Date("2025-10-20"),
      effectiveDate: new Date("2025-02-02"),
      impactLevel: "critical",
      regions: ["EU", "EEA"],
      tags: ["AI", "high-risk", "compliance-timeline"],
      status: "new",
    },
    {
      regulation: "dora",
      title: "DORA Compliance Deadline Approaching",
      summary: "Digital Operational Resilience Act requirements become mandatory for financial entities operating in the EU starting January 17, 2025.",
      fullContent: "Financial institutions must implement ICT risk management frameworks, incident reporting mechanisms, digital operational resilience testing, and third-party risk management programs. Regulatory technical standards have been finalized by the European Supervisory Authorities.",
      sourceUrl: "https://www.eba.europa.eu/regulation-and-policy/operational-resilience",
      publishedDate: new Date("2025-09-01"),
      effectiveDate: new Date("2025-01-17"),
      impactLevel: "critical",
      regions: ["EU", "EEA"],
      tags: ["ICT-risk", "financial-services", "operational-resilience"],
      status: "acknowledged",
    },
    {
      regulation: "mica",
      title: "MiCA Stablecoin Requirements Now Effective",
      summary: "Markets in Crypto-Assets Regulation stablecoin provisions are now in force, requiring issuers to obtain authorization and maintain reserves.",
      fullContent: "Stablecoin issuers must be authorized as e-money institutions or credit institutions, maintain 1:1 reserve requirements, and implement robust governance frameworks. Asset-referenced token issuers face additional capital requirements based on token significance.",
      sourceUrl: "https://www.esma.europa.eu/crypto-assets",
      publishedDate: new Date("2025-06-30"),
      effectiveDate: new Date("2025-06-30"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["stablecoins", "reserves", "authorization"],
      status: "actioned",
    },
    {
      regulation: "lgpd",
      title: "ANPD Guidance on International Data Transfers",
      summary: "Brazil's National Data Protection Authority issues new guidance on mechanisms for international personal data transfers under LGPD.",
      fullContent: "The ANPD has approved standard contractual clauses for international transfers and clarified the requirements for adequacy decisions. Organizations must assess transfer mechanisms and implement appropriate safeguards for data sent outside Brazil.",
      sourceUrl: "https://www.gov.br/anpd",
      publishedDate: new Date("2025-11-01"),
      effectiveDate: new Date("2025-03-01"),
      impactLevel: "medium",
      regions: ["BR"],
      tags: ["international-transfers", "SCCs", "adequacy"],
      status: "new",
    },
    {
      regulation: "hipaa",
      title: "HHS Updates HIPAA Security Rule for Modern Threats",
      summary: "Department of Health and Human Services proposes updates to HIPAA Security Rule addressing ransomware, cloud computing, and AI in healthcare.",
      fullContent: "Proposed updates include mandatory multi-factor authentication, enhanced encryption requirements for data at rest and in transit, specific provisions for cloud service providers, and requirements for AI system security assessments in healthcare settings.",
      sourceUrl: "https://www.hhs.gov/hipaa",
      publishedDate: new Date("2025-12-10"),
      effectiveDate: new Date("2025-12-01"),
      impactLevel: "high",
      regions: ["US"],
      tags: ["healthcare", "cybersecurity", "ransomware"],
      status: "new",
    },
    {
      regulation: "gdpr",
      title: "CJEU Ruling on Consent and Legitimate Interest",
      summary: "Court of Justice of the EU clarifies the relationship between consent and legitimate interest as legal bases for processing personal data.",
      fullContent: "The ruling establishes that organizations cannot rely on legitimate interest when they have previously obtained consent that was later withdrawn. This decision has significant implications for marketing and analytics processing activities across the EU.",
      sourceUrl: "https://curia.europa.eu",
      publishedDate: new Date("2025-10-15"),
      impactLevel: "high",
      regions: ["EU", "EEA"],
      tags: ["consent", "legitimate-interest", "court-ruling"],
      status: "new",
    },
  ];

  for (const update of updates) {
    await db.insert(regulatoryUpdates).values(update).onConflictDoNothing();
  }
}

export async function getReadinessPaths(): Promise<ReadinessPath[]> {
  return db.select().from(readinessPaths).where(eq(readinessPaths.isActive, true)).orderBy(desc(readinessPaths.createdAt));
}

export async function getReadinessPath(id: number): Promise<ReadinessPath | undefined> {
  const [path] = await db.select().from(readinessPaths).where(eq(readinessPaths.id, id));
  return path;
}

export async function createReadinessPath(path: InsertReadinessPath): Promise<ReadinessPath> {
  const [created] = await db.insert(readinessPaths).values(path).returning();
  return created;
}

export async function updateReadinessPath(id: number, data: Partial<InsertReadinessPath>): Promise<ReadinessPath | undefined> {
  const [updated] = await db.update(readinessPaths)
    .set(data)
    .where(eq(readinessPaths.id, id))
    .returning();
  return updated;
}

export async function getComplianceProcesses(): Promise<ComplianceProcess[]> {
  return db.select().from(complianceProcesses).where(eq(complianceProcesses.isActive, true)).orderBy(desc(complianceProcesses.createdAt));
}

export async function getComplianceProcess(id: number): Promise<ComplianceProcess | undefined> {
  const [process] = await db.select().from(complianceProcesses).where(eq(complianceProcesses.id, id));
  return process;
}

export async function createComplianceProcess(process: InsertComplianceProcess): Promise<ComplianceProcess> {
  const [created] = await db.insert(complianceProcesses).values(process).returning();
  return created;
}

export async function updateComplianceProcess(id: number, data: Partial<InsertComplianceProcess>): Promise<ComplianceProcess | undefined> {
  const [updated] = await db.update(complianceProcesses)
    .set(data)
    .where(eq(complianceProcesses.id, id))
    .returning();
  return updated;
}

export async function getAuditReadinessScores(orgId: number): Promise<(AuditReadinessScore & { isStale: boolean })[]> {
  const scores = await db.select().from(auditReadinessScores)
    .where(eq(auditReadinessScores.orgId, orgId))
    .orderBy(desc(auditReadinessScores.updatedAt));

  const now = new Date();
  const IS_STALE_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours

  return scores.map(score => ({
    ...score,
    isStale: score.updatedAt 
      ? (now.getTime() - new Date(score.updatedAt).getTime() > IS_STALE_THRESHOLD)
      : true
  }));
}

export async function getAuditReadinessScore(orgId: number, frameworkId: number): Promise<(AuditReadinessScore & { isStale: boolean }) | undefined> {
  const [score] = await db.select().from(auditReadinessScores)
    .where(and(
      eq(auditReadinessScores.orgId, orgId),
      eq(auditReadinessScores.frameworkId, frameworkId)
    ));

  if (!score) return undefined;

  const now = new Date();
  const IS_STALE_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours

  return {
    ...score,
    isStale: score.updatedAt 
      ? (now.getTime() - new Date(score.updatedAt).getTime() > IS_STALE_THRESHOLD)
      : true
  };
}

export async function createAuditReadinessScore(score: InsertAuditReadinessScore): Promise<AuditReadinessScore> {
  const [created] = await db.insert(auditReadinessScores).values(score).returning();
  return created;
}

export async function updateAuditReadinessScore(orgId: number, frameworkId: number, data: Partial<InsertAuditReadinessScore>): Promise<AuditReadinessScore | undefined> {
  const [updated] = await db.update(auditReadinessScores)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(auditReadinessScores.orgId, orgId),
      eq(auditReadinessScores.frameworkId, frameworkId)
    ))
    .returning();
  return updated;
}

export async function getComplianceGaps(orgId: number): Promise<ComplianceGapRecord[]> {
  return db.select().from(complianceGapRecords)
    .where(eq(complianceGapRecords.orgId, orgId))
    .orderBy(desc(complianceGapRecords.createdAt));
}

export async function getComplianceGap(id: number): Promise<ComplianceGapRecord | undefined> {
  const [gap] = await db.select().from(complianceGapRecords)
    .where(eq(complianceGapRecords.id, id));
  return gap;
}

export async function createComplianceGap(gap: InsertComplianceGapRecord): Promise<ComplianceGapRecord> {
  const [created] = await db.insert(complianceGapRecords).values(gap).returning();
  return created;
}

export async function updateComplianceGap(id: number, data: Partial<InsertComplianceGapRecord>): Promise<ComplianceGapRecord | undefined> {
  const [updated] = await db.update(complianceGapRecords)
    .set(data)
    .where(eq(complianceGapRecords.id, id))
    .returning();
  return updated;
}

export async function updateSmartPathItemFeedback(itemId: number, feedback: {
  feedbackStatus: "pending" | "effective" | "ineffective" | "skipped" | "not_applicable";
  feedbackNotes?: string;
  actualEffortHours?: number;
  completedAt?: Date;
}): Promise<SmartPathItem | undefined> {
  const [updated] = await db.update(smartPathItems)
    .set({
      feedbackStatus: feedback.feedbackStatus,
      feedbackNotes: feedback.feedbackNotes,
      feedbackDate: new Date(),
      actualEffortHours: feedback.actualEffortHours,
      completedAt: feedback.completedAt,
      status: feedback.feedbackStatus === "effective" || feedback.feedbackStatus === "skipped" 
        ? "completed" 
        : feedback.feedbackStatus === "ineffective" 
          ? "in_progress" 
          : undefined,
    })
    .where(eq(smartPathItems.id, itemId))
    .returning();
  return updated;
}

export async function getSmartPathEffectivenessStats(planId: number): Promise<{
  totalItems: number;
  completedItems: number;
  effectiveCount: number;
  ineffectiveCount: number;
  skippedCount: number;
  notApplicableCount: number;
  pendingCount: number;
  successRate: number;
  avgEstimatedHours: number;
  avgActualHours: number;
  effortVariancePercent: number;
  itemsByStatus: { status: string; count: number }[];
}> {
  const items = await db.select().from(smartPathItems)
    .where(eq(smartPathItems.planId, planId));

  const totalItems = items.length;
  const effectiveCount = items.filter(i => i.feedbackStatus === "effective").length;
  const ineffectiveCount = items.filter(i => i.feedbackStatus === "ineffective").length;
  const skippedCount = items.filter(i => i.feedbackStatus === "skipped").length;
  const notApplicableCount = items.filter(i => i.feedbackStatus === "not_applicable").length;
  const pendingCount = items.filter(i => i.feedbackStatus === "pending" || !i.feedbackStatus).length;
  const completedItems = effectiveCount + skippedCount + notApplicableCount;

  const reviewedItems = effectiveCount + ineffectiveCount;
  const successRate = reviewedItems > 0 ? Math.round((effectiveCount / reviewedItems) * 100) : 0;

  const itemsWithEstimates = items.filter(i => i.estimatedHours !== null && i.estimatedHours > 0);
  const itemsWithActual = items.filter(i => i.actualEffortHours !== null && i.actualEffortHours > 0);

  const avgEstimatedHours = itemsWithEstimates.length > 0
    ? Math.round(itemsWithEstimates.reduce((sum, i) => sum + (i.estimatedHours || 0), 0) / itemsWithEstimates.length)
    : 0;

  const avgActualHours = itemsWithActual.length > 0
    ? Math.round(itemsWithActual.reduce((sum, i) => sum + (i.actualEffortHours || 0), 0) / itemsWithActual.length)
    : 0;

  const effortVariancePercent = avgEstimatedHours > 0
    ? Math.round(((avgActualHours - avgEstimatedHours) / avgEstimatedHours) * 100)
    : 0;

  const itemsByStatus = [
    { status: "effective", count: effectiveCount },
    { status: "ineffective", count: ineffectiveCount },
    { status: "skipped", count: skippedCount },
    { status: "not_applicable", count: notApplicableCount },
    { status: "pending", count: pendingCount },
  ];

  return {
    totalItems,
    completedItems,
    effectiveCount,
    ineffectiveCount,
    skippedCount,
    notApplicableCount,
    pendingCount,
    successRate,
    avgEstimatedHours,
    avgActualHours,
    effortVariancePercent,
    itemsByStatus,
  };
}

export async function getCarfReportableUsers(reportId: string): Promise<CarfReportableUser[]> {
  return await db.select().from(carfReportableUsers)
    .where(eq(carfReportableUsers.reportId, reportId))
    .orderBy(desc(carfReportableUsers.totalValue));
}

export async function getCarfReportableUser(id: string): Promise<CarfReportableUser | undefined> {
  const [user] = await db.select().from(carfReportableUsers)
    .where(eq(carfReportableUsers.id, id));
  return user;
}

export async function createCarfReportableUser(data: InsertCarfReportableUser): Promise<CarfReportableUser> {
  const [user] = await db.insert(carfReportableUsers).values(data).returning();
  return user;
}

export async function createCarfReportableUsers(data: InsertCarfReportableUser[]): Promise<CarfReportableUser[]> {
  if (data.length === 0) return [];
  return await db.insert(carfReportableUsers).values(data).returning();
}

export async function updateCarfReportableUser(id: string, data: Partial<CarfReportableUser>): Promise<CarfReportableUser | undefined> {
  const [updated] = await db.update(carfReportableUsers)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(carfReportableUsers.id, id))
    .returning();
  return updated;
}

export async function deleteCarfReportableUsersByReport(reportId: string): Promise<void> {
  await db.delete(carfReportableUsers)
    .where(eq(carfReportableUsers.reportId, reportId));
}

export async function aggregateTransactionsByUser(reportId: string): Promise<Map<string, { count: number; totalValue: number; totalGains: number; totalLosses: number }>> {
  const transactions = await db.select().from(carfTransactions)
    .where(eq(carfTransactions.reportId, reportId));
  
  const aggregation = new Map<string, { count: number; totalValue: number; totalGains: number; totalLosses: number }>();
  
  for (const tx of transactions) {
    const key = tx.counterpartyWallet || 'unknown';
    const current = aggregation.get(key) || { count: 0, totalValue: 0, totalGains: 0, totalLosses: 0 };
    
    const fiatValue = parseFloat(tx.fiatValue?.toString() || '0');
    const gainLoss = parseFloat(tx.gainLoss?.toString() || '0');
    
    current.count++;
    current.totalValue += fiatValue;
    if (gainLoss >= 0) {
      current.totalGains += gainLoss;
    } else {
      current.totalLosses += Math.abs(gainLoss);
    }
    
    aggregation.set(key, current);
  }
  
  return aggregation;
}

export async function getExecutiveProfiles(organizationId: string): Promise<ExecutiveProfile[]> {
  return await db.select().from(executiveProfiles)
    .where(eq(executiveProfiles.organizationId, organizationId))
    .orderBy(desc(executiveProfiles.createdAt));
}

export async function getExecutiveProfile(id: string): Promise<ExecutiveProfile | undefined> {
  const [profile] = await db.select().from(executiveProfiles)
    .where(eq(executiveProfiles.id, id));
  return profile;
}

export async function createExecutiveProfile(data: InsertExecutiveProfile): Promise<ExecutiveProfile> {
  const [profile] = await db.insert(executiveProfiles).values(data).returning();
  return profile;
}

export async function updateExecutiveProfile(id: string, data: Partial<ExecutiveProfile>): Promise<ExecutiveProfile | undefined> {
  const [updated] = await db.update(executiveProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(executiveProfiles.id, id))
    .returning();
  return updated;
}

export async function getExecutiveObligations(executiveId: string): Promise<ExecutiveObligation[]> {
  return await db.select().from(executiveObligations)
    .where(eq(executiveObligations.executiveId, executiveId))
    .orderBy(desc(executiveObligations.dueDate));
}

export async function createExecutiveObligation(data: InsertExecutiveObligation): Promise<ExecutiveObligation> {
  const [obligation] = await db.insert(executiveObligations).values(data).returning();
  return obligation;
}

export async function updateExecutiveObligation(id: string, data: Partial<ExecutiveObligation>): Promise<ExecutiveObligation | undefined> {
  const [updated] = await db.update(executiveObligations)
    .set(data)
    .where(eq(executiveObligations.id, id))
    .returning();
  return updated;
}

export async function getLiabilityIncidents(executiveId: string): Promise<LiabilityIncident[]> {
  return await db.select().from(liabilityIncidents)
    .where(eq(liabilityIncidents.executiveId, executiveId))
    .orderBy(desc(liabilityIncidents.createdAt));
}

export async function createLiabilityIncident(data: InsertLiabilityIncident): Promise<LiabilityIncident> {
  const [incident] = await db.insert(liabilityIncidents).values(data).returning();
  return incident;
}

export async function updateLiabilityIncident(id: string, data: Partial<LiabilityIncident>): Promise<LiabilityIncident | undefined> {
  const [updated] = await db.update(liabilityIncidents)
    .set(data)
    .where(eq(liabilityIncidents.id, id))
    .returning();
  return updated;
}

export async function getComplianceAttestations(executiveId: string): Promise<ComplianceAttestation[]> {
  return await db.select().from(complianceAttestations)
    .where(eq(complianceAttestations.executiveId, executiveId))
    .orderBy(desc(complianceAttestations.attestedAt));
}

export async function createComplianceAttestation(data: InsertComplianceAttestation): Promise<ComplianceAttestation> {
  const [attestation] = await db.insert(complianceAttestations).values(data).returning();
  return attestation;
}

export async function getExecutiveLiabilityProfiles(organizationId: string): Promise<ExecutiveLiabilityProfile[]> {
  return await db.select().from(executiveLiabilityProfiles)
    .where(eq(executiveLiabilityProfiles.organizationId, organizationId))
    .orderBy(desc(executiveLiabilityProfiles.createdAt));
}

export async function getExecutiveLiabilityProfile(id: string): Promise<ExecutiveLiabilityProfile | undefined> {
  const [profile] = await db.select().from(executiveLiabilityProfiles)
    .where(eq(executiveLiabilityProfiles.id, id));
  return profile;
}

export async function createExecutiveLiabilityProfile(data: InsertExecutiveLiabilityProfile): Promise<ExecutiveLiabilityProfile> {
  const [profile] = await db.insert(executiveLiabilityProfiles).values(data).returning();
  return profile;
}

export async function updateExecutiveLiabilityProfile(id: string, data: Partial<ExecutiveLiabilityProfile>): Promise<ExecutiveLiabilityProfile | undefined> {
  const [updated] = await db.update(executiveLiabilityProfiles)
    .set(data)
    .where(eq(executiveLiabilityProfiles.id, id))
    .returning();
  return updated;
}

export async function getExecutivesByOrg(organizationId: string): Promise<ExecutiveLiabilityProfile[]> {
  return await db.select().from(executiveLiabilityProfiles)
    .where(eq(executiveLiabilityProfiles.organizationId, organizationId))
    .orderBy(executiveLiabilityProfiles.role);
}

export async function getExecutiveComplianceObligations(profileId: string): Promise<ExecutiveComplianceObligation[]> {
  return await db.select().from(executiveComplianceObligations)
    .where(eq(executiveComplianceObligations.profileId, profileId))
    .orderBy(desc(executiveComplianceObligations.dueDate));
}

export async function getExecutiveComplianceObligation(id: string): Promise<ExecutiveComplianceObligation | undefined> {
  const [obligation] = await db.select().from(executiveComplianceObligations)
    .where(eq(executiveComplianceObligations.id, id));
  return obligation;
}

export async function createExecutiveComplianceObligation(data: InsertExecutiveComplianceObligation): Promise<ExecutiveComplianceObligation> {
  const [obligation] = await db.insert(executiveComplianceObligations).values(data).returning();
  return obligation;
}

export async function updateExecutiveComplianceObligation(id: string, data: Partial<ExecutiveComplianceObligation>): Promise<ExecutiveComplianceObligation | undefined> {
  const [updated] = await db.update(executiveComplianceObligations)
    .set(data)
    .where(eq(executiveComplianceObligations.id, id))
    .returning();
  return updated;
}

export async function getObligationsDue(daysAhead: number = 30): Promise<ExecutiveComplianceObligation[]> {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);
  return await db.select().from(executiveComplianceObligations)
    .where(
      and(
        sql`${executiveComplianceObligations.dueDate} <= ${futureDate}`,
        or(
          eq(executiveComplianceObligations.status, 'pending'),
          eq(executiveComplianceObligations.status, 'overdue')
        )
      )
    )
    .orderBy(executiveComplianceObligations.dueDate);
}

export async function getExecutiveLiabilityEvents(profileId: string): Promise<ExecutiveLiabilityEvent[]> {
  return await db.select().from(executiveLiabilityEvents)
    .where(eq(executiveLiabilityEvents.profileId, profileId))
    .orderBy(desc(executiveLiabilityEvents.occurredAt));
}

export async function getExecutiveLiabilityEvent(id: string): Promise<ExecutiveLiabilityEvent | undefined> {
  const [event] = await db.select().from(executiveLiabilityEvents)
    .where(eq(executiveLiabilityEvents.id, id));
  return event;
}

export async function createExecutiveLiabilityEvent(data: InsertExecutiveLiabilityEvent): Promise<ExecutiveLiabilityEvent> {
  const [event] = await db.insert(executiveLiabilityEvents).values(data).returning();
  return event;
}

export async function updateExecutiveLiabilityEvent(id: string, data: Partial<ExecutiveLiabilityEvent>): Promise<ExecutiveLiabilityEvent | undefined> {
  const [updated] = await db.update(executiveLiabilityEvents)
    .set(data)
    .where(eq(executiveLiabilityEvents.id, id))
    .returning();
  return updated;
}

export async function getLiabilityEventsByOrg(organizationId: string): Promise<ExecutiveLiabilityEvent[]> {
  const profiles = await getExecutiveLiabilityProfiles(organizationId);
  const profileIds = profiles.map(p => p.id);
  if (profileIds.length === 0) return [];
  
  return await db.select().from(executiveLiabilityEvents)
    .where(inArray(executiveLiabilityEvents.profileId, profileIds))
    .orderBy(desc(executiveLiabilityEvents.occurredAt));
}

export async function getTravelRuleVaspConnections(orgId?: number): Promise<TravelRuleVaspConnection[]> {
  if (orgId) {
    return await db.select().from(travelRuleVaspConnections)
      .where(eq(travelRuleVaspConnections.orgId, orgId))
      .orderBy(desc(travelRuleVaspConnections.createdAt));
  }

  // Platform admin or legacy call: no org filter
  logger.warn('[Security] getTravelRuleVaspConnections() called without orgId - should only be used by platform admins');
  return await db.select().from(travelRuleVaspConnections)
    .orderBy(desc(travelRuleVaspConnections.createdAt));
}

export async function getTravelRuleVaspConnection(id: number): Promise<TravelRuleVaspConnection | undefined> {
  const [connection] = await db.select().from(travelRuleVaspConnections)
    .where(eq(travelRuleVaspConnections.id, id));
  return connection;
}

export async function createTravelRuleVaspConnection(data: InsertTravelRuleVaspConnection): Promise<TravelRuleVaspConnection> {
  const [connection] = await db.insert(travelRuleVaspConnections).values(data).returning();
  return connection;
}

export async function updateTravelRuleVaspConnection(id: number, data: Partial<TravelRuleVaspConnection>): Promise<TravelRuleVaspConnection | undefined> {
  const [updated] = await db.update(travelRuleVaspConnections)
    .set(data)
    .where(eq(travelRuleVaspConnections.id, id))
    .returning();
  return updated;
}

export async function searchTravelRuleVaspConnections(query: string): Promise<TravelRuleVaspConnection[]> {
  const searchPattern = `%${query.toLowerCase()}%`;
  return await db.select().from(travelRuleVaspConnections)
    .where(
      or(
        sql`LOWER(${travelRuleVaspConnections.vaspName}) LIKE ${searchPattern}`,
        sql`LOWER(${travelRuleVaspConnections.vaspLei}) LIKE ${searchPattern}`
      )
    )
    .orderBy(travelRuleVaspConnections.vaspName);
}

export async function getTravelRuleProtocolStats(orgId?: number): Promise<TravelRuleProtocolStats[]> {
  if (orgId) {
    return await db.select().from(travelRuleProtocolStats)
      .where(eq(travelRuleProtocolStats.orgId, orgId))
      .orderBy(travelRuleProtocolStats.protocol);
  }

  // Platform admin or legacy call: no org filter
  logger.warn('[Security] getTravelRuleProtocolStats() called without orgId - should only be used by platform admins');
  return await db.select().from(travelRuleProtocolStats)
    .orderBy(travelRuleProtocolStats.protocol);
}

export async function getTravelRuleProtocolStatsByProtocol(protocol: string, orgId?: number): Promise<TravelRuleProtocolStats | undefined> {
  if (orgId) {
    const [stats] = await db.select().from(travelRuleProtocolStats)
      .where(and(
        eq(travelRuleProtocolStats.protocol, protocol),
        eq(travelRuleProtocolStats.orgId, orgId)
      ));
    return stats;
  }
  const [stats] = await db.select().from(travelRuleProtocolStats)
    .where(eq(travelRuleProtocolStats.protocol, protocol));
  return stats;
}

export async function createTravelRuleProtocolStats(data: InsertTravelRuleProtocolStats): Promise<TravelRuleProtocolStats> {
  const [stats] = await db.insert(travelRuleProtocolStats).values(data).returning();
  return stats;
}

export async function updateTravelRuleProtocolStats(id: number, data: Partial<TravelRuleProtocolStats>): Promise<TravelRuleProtocolStats | undefined> {
  const [updated] = await db.update(travelRuleProtocolStats)
    .set({ ...data, lastUpdated: new Date() })
    .where(eq(travelRuleProtocolStats.id, id))
    .returning();
  return updated;
}

export async function upsertTravelRuleProtocolStats(protocol: string, orgId: number, data: Partial<InsertTravelRuleProtocolStats>): Promise<TravelRuleProtocolStats> {
  const existing = await getTravelRuleProtocolStatsByProtocol(protocol, orgId);
  if (existing) {
    const updated = await updateTravelRuleProtocolStats(existing.id, data);
    return updated!;
  }
  return await createTravelRuleProtocolStats({
    protocol,
    orgId,
    ...data,
  } as InsertTravelRuleProtocolStats);
}

export async function getNcaPassportApplications(organizationId: string): Promise<NcaPassportApplication[]> {
  return await db.select().from(ncaPassportApplications)
    .where(eq(ncaPassportApplications.organizationId, organizationId))
    .orderBy(desc(ncaPassportApplications.createdAt));
}

export async function getNcaPassportApplication(id: string): Promise<NcaPassportApplication | undefined> {
  const [app] = await db.select().from(ncaPassportApplications)
    .where(eq(ncaPassportApplications.id, id));
  return app;
}

export async function createNcaPassportApplication(data: InsertNcaPassportApplication): Promise<NcaPassportApplication> {
  const [app] = await db.insert(ncaPassportApplications).values(data).returning();
  return app;
}

export async function updateNcaPassportApplication(id: string, data: Partial<NcaPassportApplication>): Promise<NcaPassportApplication | undefined> {
  const [updated] = await db.update(ncaPassportApplications)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(ncaPassportApplications.id, id))
    .returning();
  return updated;
}

export async function deleteNcaPassportApplication(id: string): Promise<boolean> {
  await db.delete(ncaPassportNotifications).where(eq(ncaPassportNotifications.applicationId, id));
  const result = await db.delete(ncaPassportApplications).where(eq(ncaPassportApplications.id, id)).returning();
  return result.length > 0;
}

export async function getNcaPassportNotifications(applicationId: string): Promise<NcaPassportNotification[]> {
  return await db.select().from(ncaPassportNotifications)
    .where(eq(ncaPassportNotifications.applicationId, applicationId))
    .orderBy(desc(ncaPassportNotifications.sentAt));
}

export async function getNcaPassportNotification(id: string): Promise<NcaPassportNotification | undefined> {
  const [notif] = await db.select().from(ncaPassportNotifications)
    .where(eq(ncaPassportNotifications.id, id));
  return notif;
}

export async function createNcaPassportNotification(data: InsertNcaPassportNotification): Promise<NcaPassportNotification> {
  const [notif] = await db.insert(ncaPassportNotifications).values(data).returning();
  return notif;
}

export async function updateNcaPassportNotification(id: string, data: Partial<NcaPassportNotification>): Promise<NcaPassportNotification | undefined> {
  const [updated] = await db.update(ncaPassportNotifications)
    .set(data)
    .where(eq(ncaPassportNotifications.id, id))
    .returning();
  return updated;
}

export async function getAllNcaRequirements(): Promise<NcaRequirement[]> {
  return await db.select().from(ncaRequirements)
    .orderBy(ncaRequirements.country);
}

export async function getNcaRequirement(id: string): Promise<NcaRequirement | undefined> {
  const [nca] = await db.select().from(ncaRequirements)
    .where(eq(ncaRequirements.id, id));
  return nca;
}

export async function getNcaRequirementByCode(ncaCode: string): Promise<NcaRequirement | undefined> {
  const [nca] = await db.select().from(ncaRequirements)
    .where(eq(ncaRequirements.ncaCode, ncaCode));
  return nca;
}

export async function createNcaRequirement(data: InsertNcaRequirement): Promise<NcaRequirement> {
  const [nca] = await db.insert(ncaRequirements).values(data).returning();
  return nca;
}

export async function updateNcaRequirement(id: string, data: Partial<NcaRequirement>): Promise<NcaRequirement | undefined> {
  const [updated] = await db.update(ncaRequirements)
    .set({ ...data, lastUpdated: new Date() })
    .where(eq(ncaRequirements.id, id))
    .returning();
  return updated;
}

export async function upsertNcaRequirement(data: InsertNcaRequirement): Promise<NcaRequirement> {
  const existing = await getNcaRequirementByCode(data.ncaCode);
  if (existing) {
    const updated = await updateNcaRequirement(existing.id, data);
    return updated!;
  }
  return await createNcaRequirement(data);
}

export async function getBlockchainComplianceContent(id: number): Promise<BlockchainComplianceContent | undefined> {
  const [content] = await db.select().from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.id, id));
  return content;
}

export async function getAllBlockchainComplianceContent(organizationId?: number): Promise<BlockchainComplianceContent[]> {
  if (organizationId) {
    return await db.select().from(blockchainComplianceContent)
      .where(or(
        eq(blockchainComplianceContent.organizationId, organizationId),
        isNull(blockchainComplianceContent.organizationId)
      ))
      .orderBy(desc(blockchainComplianceContent.createdAt));
  }
  return await db.select().from(blockchainComplianceContent)
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function getContentByFeature(featureArea: string, contentType?: string): Promise<BlockchainComplianceContent[]> {
  if (contentType) {
    return await db.select().from(blockchainComplianceContent)
      .where(and(
        eq(blockchainComplianceContent.featureArea, featureArea as any),
        eq(blockchainComplianceContent.contentType, contentType as any)
      ))
      .orderBy(desc(blockchainComplianceContent.createdAt));
  }
  return await db.select().from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.featureArea, featureArea as any))
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function getContentCountsByFeatureArea(): Promise<Array<{ featureArea: string; contentCount: number }>> {
  const results = await db
    .select({
      featureArea: blockchainComplianceContent.featureArea,
      contentCount: sql<number>`count(*)::int`.as('contentCount'),
    })
    .from(blockchainComplianceContent)
    .groupBy(blockchainComplianceContent.featureArea);

  return results;
}

export async function getContentSummaryByFeatureArea(): Promise<Array<{
  featureArea: string;
  contentCount: number;
  workbookCount: number;
  policyCount: number;
  assessmentCount: number;
  checklistCount: number;
  workflowCount: number;
}>> {
  const results = await db
    .select({
      featureArea: blockchainComplianceContent.featureArea,
      contentCount: sql<number>`count(*)::int`.as('contentCount'),
      workbookCount: sql<number>`count(*) FILTER (WHERE content_type = 'workbook')::int`.as('workbookCount'),
      policyCount: sql<number>`count(*) FILTER (WHERE content_type IN ('policy', 'procedure', 'standard', 'guideline'))::int`.as('policyCount'),
      assessmentCount: sql<number>`count(*) FILTER (WHERE content_type = 'assessment')::int`.as('assessmentCount'),
      checklistCount: sql<number>`count(*) FILTER (WHERE content_type = 'checklist')::int`.as('checklistCount'),
      workflowCount: sql<number>`count(*) FILTER (WHERE content_type = 'workflow')::int`.as('workflowCount'),
    })
    .from(blockchainComplianceContent)
    .groupBy(blockchainComplianceContent.featureArea);

  return results;
}

export async function getContentByType(contentType: string): Promise<BlockchainComplianceContent[]> {
  return await db.select().from(blockchainComplianceContent)
    .where(eq(blockchainComplianceContent.contentType, contentType as any))
    .orderBy(desc(blockchainComplianceContent.createdAt));
}

export async function createBlockchainComplianceContent(data: InsertBlockchainComplianceContent): Promise<BlockchainComplianceContent> {
  const [content] = await db.insert(blockchainComplianceContent).values(data).returning();
  return content;
}

export async function updateBlockchainComplianceContent(id: number, data: Partial<BlockchainComplianceContent>): Promise<BlockchainComplianceContent | undefined> {
  const [updated] = await db.update(blockchainComplianceContent)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(blockchainComplianceContent.id, id))
    .returning();
  return updated;
}

export async function deleteBlockchainComplianceContent(id: number): Promise<boolean> {
  await db.delete(complianceChecklistItems).where(eq(complianceChecklistItems.contentId, id));
  await db.delete(complianceWorkbookProgress).where(eq(complianceWorkbookProgress.contentId, id));
  const result = await db.delete(blockchainComplianceContent).where(eq(blockchainComplianceContent.id, id)).returning();
  return result.length > 0;
}

export async function getByokClientKey(id: number): Promise<ByokClientKey | undefined> {
  const [key] = await db.select().from(byokClientKeys)
    .where(eq(byokClientKeys.id, id));
  return key;
}

export async function getByokClientKeyByArn(keyArn: string): Promise<ByokClientKey | undefined> {
  const [key] = await db.select().from(byokClientKeys)
    .where(eq(byokClientKeys.keyArn, keyArn));
  return key;
}

export async function getByokClientKeysByOrganization(organizationId: number): Promise<ByokClientKey[]> {
  return await db.select().from(byokClientKeys)
    .where(eq(byokClientKeys.organizationId, organizationId))
    .orderBy(desc(byokClientKeys.registeredAt));
}

export async function getActiveByokKey(organizationId: number): Promise<ByokClientKey | undefined> {
  const [key] = await db.select().from(byokClientKeys)
    .where(and(
      eq(byokClientKeys.organizationId, organizationId),
      eq(byokClientKeys.status, "active")
    ));
  return key;
}

export async function createByokClientKey(data: InsertByokClientKey): Promise<ByokClientKey> {
  const [key] = await db.insert(byokClientKeys).values(data).returning();

  if (key) {
    // [Neural Bridge] New BYOK key triggers a "Sovereign Bridge" signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: key.orgProfileId || "default",
      sourceControlId: "NIST-SC-12", // Sovereign Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "BYOK_KEY_CREATED",
        keyArn: key.keyArn,
        status: key.status
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit BYOK signal:", err));
  }

  return key;
}

export async function updateByokClientKey(id: number, data: Partial<ByokClientKey>): Promise<ByokClientKey> {
  const [key] = await db.update(byokClientKeys).set({ ...data, updatedAt: new Date() }).where(eq(byokClientKeys.id, id)).returning();

  if (key) {
    // [Neural Bridge] Key rotation triggers a "Sovereign Bridge" signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: key.orgProfileId || "default",
      sourceControlId: "NIST-SC-12",
      sourceJurisdiction: "Global",
      payload: { 
        type: "BYOK_KEY_ROTATED",
        keyArn: key.keyArn,
        status: key.status
      },
      severity: "medium"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit BYOK update signal:", err));
  }

  return key;
}

export async function getByokHandshakeEvents(keyId: number): Promise<ByokHandshakeEvent[]> {
  return await db.select().from(byokHandshakeEvents)
    .where(eq(byokHandshakeEvents.keyId, keyId))
    .orderBy(desc(byokHandshakeEvents.performedAt));
}

export async function createByokHandshakeEvent(data: InsertByokHandshakeEvent): Promise<ByokHandshakeEvent> {
  const [event] = await db.insert(byokHandshakeEvents).values(data).returning();
  return event;
}

export async function getSovereignReport(id: number): Promise<SovereignReport | undefined> {
  const [report] = await db.select().from(sovereignReports)
    .where(eq(sovereignReports.id, id));
  return report;
}

export async function getSovereignReportsByOrganization(organizationId: number): Promise<SovereignReport[]> {
  return await db.select().from(sovereignReports)
    .where(eq(sovereignReports.organizationId, organizationId))
    .orderBy(desc(sovereignReports.createdAt));
}

export async function getSovereignReportsByType(reportType: string): Promise<SovereignReport[]> {
  return await db.select().from(sovereignReports)
    .where(eq(sovereignReports.reportType, reportType as any))
    .orderBy(desc(sovereignReports.createdAt));
}

export async function createSovereignReport(data: InsertSovereignReport): Promise<SovereignReport> {
  const [report] = await db.insert(sovereignReports).values(data).returning();

  if (report) {
    // [Neural Bridge] New report triggers a predictive audit readiness signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: report.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.12.4", // Immutability Bridge
      sourceJurisdiction: "Global",
      payload: { 
        type: "SOVEREIGN_REPORT_CREATED",
        reportId: report.id,
        reportType: report.reportType
      },
      severity: "medium"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Sovereign Report signal:", err));
  }

  return report;
}

export async function updateSovereignReport(id: number, data: Partial<SovereignReport>): Promise<SovereignReport> {
  const [updated] = await db.update(sovereignReports)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(sovereignReports.id, id))
    .returning();

  if (updated && updated.status === 'validated') {
    // [Neural Bridge] Report validation triggers a trust-boost signal
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: updated.orgProfileId || "default",
      sourceControlId: "ISO-27001-A.12.4",
      sourceJurisdiction: "Global",
      payload: { 
        type: "SOVEREIGN_REPORT_VALIDATED",
        reportId: updated.id,
        reportType: updated.reportType
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Sovereign Report update signal:", err));
  }

  return updated;
}

export async function getReportSignature(id: number): Promise<ReportSignature | undefined> {
  const [sig] = await db.select().from(reportSignatures)
    .where(eq(reportSignatures.id, id));
  return sig;
}

export async function getReportSignaturesByReport(reportId: number, organizationId?: number): Promise<ReportSignature[]> {
  if (organizationId) {
    // Verify report belongs to org via JOIN for defense-in-depth
    return await db.select({
      id: reportSignatures.id,
      reportId: reportSignatures.reportId,
      byokKeyId: reportSignatures.byokKeyId,
      documentHash: reportSignatures.documentHash,
      hashAlgorithm: reportSignatures.hashAlgorithm,
      signatureAlgorithm: reportSignatures.signatureAlgorithm,
      signatureValue: reportSignatures.signatureValue,
      signingKeyArn: reportSignatures.signingKeyArn,
      signedAt: reportSignatures.signedAt,
      signedBy: reportSignatures.signedBy,
      verificationStatus: reportSignatures.verificationStatus,
      lastVerifiedAt: reportSignatures.lastVerifiedAt,
      certificateChain: reportSignatures.certificateChain,
      timestampToken: reportSignatures.timestampToken,
      metadata: reportSignatures.metadata,
    })
      .from(reportSignatures)
      .innerJoin(sovereignReports, eq(reportSignatures.reportId, sovereignReports.id))
      .where(and(
        eq(reportSignatures.reportId, reportId),
        eq(sovereignReports.organizationId, organizationId)
      ))
      .orderBy(desc(reportSignatures.signedAt));
  }

  // Platform admin or legacy call: no org verification
  logger.warn('[Security] getReportSignaturesByReport() called without organizationId - report ownership not verified');
  return await db.select().from(reportSignatures)
    .where(eq(reportSignatures.reportId, reportId))
    .orderBy(desc(reportSignatures.signedAt));
}

export async function createReportSignature(data: InsertReportSignature): Promise<ReportSignature> {
  const [sig] = await db.insert(reportSignatures).values(data).returning();

  if (sig) {
    // [Neural Bridge] New signature triggers "Sovereign Bridge" verification ripple
    crossPortalEventService.emitCrossBorderSignal({
      orgProfileId: sig.organizationId ? sig.organizationId.toString() : "default",
      sourceControlId: "NIST-SC-12",
      sourceJurisdiction: "Global",
      payload: { 
        type: "REPORT_SIGNATURE_CREATED",
        reportId: sig.reportId,
        algorithm: sig.signatureAlgorithm,
        signedBy: sig.signedBy
      },
      severity: "low"
    }).catch(err => logger.error("[NeuralBridge] Failed to emit Signature signal:", err));
  }

  return sig;
}

export async function getSovereignReportAuditLog(reportId: number): Promise<SovereignReportAuditLog[]> {
  return await db.select().from(sovereignReportAuditLog)
    .where(eq(sovereignReportAuditLog.reportId, reportId))
    .orderBy(desc(sovereignReportAuditLog.timestamp));
}

export async function createSovereignReportAuditLog(data: InsertSovereignReportAuditLog): Promise<SovereignReportAuditLog> {
  const [log] = await db.insert(sovereignReportAuditLog).values(data).returning();
  return log;
}

export async function getEsmaTaxonomyMappings(organizationId?: number): Promise<EsmaTaxonomyMapping[]> {
  if (organizationId) {
    return await db.select().from(esmaTaxonomyMappings)
      .where(or(
        eq(esmaTaxonomyMappings.organizationId, organizationId),
        isNull(esmaTaxonomyMappings.organizationId)
      ));
  }
  return await db.select().from(esmaTaxonomyMappings);
}

export async function getEsmaTaxonomyMapping(id: number): Promise<EsmaTaxonomyMapping | undefined> {
  const [mapping] = await db.select().from(esmaTaxonomyMappings)
    .where(eq(esmaTaxonomyMappings.id, id));
  return mapping;
}

export async function createEsmaTaxonomyMapping(data: InsertEsmaTaxonomyMapping): Promise<EsmaTaxonomyMapping> {
  const [mapping] = await db.insert(esmaTaxonomyMappings).values(data).returning();
  return mapping;
}

export async function updateEsmaTaxonomyMapping(id: number, data: Partial<EsmaTaxonomyMapping>): Promise<EsmaTaxonomyMapping> {
  const [updated] = await db.update(esmaTaxonomyMappings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(esmaTaxonomyMappings.id, id))
    .returning();
  return updated;
}

export async function getCalculationLinkbaseRules(reportType?: string): Promise<CalculationLinkbaseRule[]> {
  if (reportType) {
    return await db.select().from(calculationLinkbaseRules)
      .where(sql`${reportType} = ANY(${calculationLinkbaseRules.reportTypes})`);
  }
  return await db.select().from(calculationLinkbaseRules);
}

export async function getCalculationLinkbaseRule(id: number): Promise<CalculationLinkbaseRule | undefined> {
  const [rule] = await db.select().from(calculationLinkbaseRules)
    .where(eq(calculationLinkbaseRules.id, id));
  return rule;
}

export async function createCalculationLinkbaseRule(data: InsertCalculationLinkbaseRule): Promise<CalculationLinkbaseRule> {
  const [rule] = await db.insert(calculationLinkbaseRules).values(data).returning();
  return rule;
}

export async function getBlockchainConnections(orgProfileId?: string): Promise<BlockchainCustomerConnection[]> {
  if (orgProfileId) {
    return await db.select().from(blockchainCustomerConnections)
      .where(eq(blockchainCustomerConnections.orgProfileId, orgProfileId))
      .orderBy(desc(blockchainCustomerConnections.createdAt));
  }

  // Platform admin or legacy call: no filter
  logger.debug('[Security] getBlockchainConnections() called without orgProfileId - should only be used by platform admins');
  return await db.select().from(blockchainCustomerConnections)
    .orderBy(desc(blockchainCustomerConnections.createdAt));
}

export async function getBlockchainConnectionById(id: string): Promise<BlockchainCustomerConnection | undefined> {
  const result = await db.select().from(blockchainCustomerConnections).where(eq(blockchainCustomerConnections.id, id));
  return result[0];
}

export async function createBlockchainConnection(data: InsertBlockchainCustomerConnection): Promise<BlockchainCustomerConnection> {
  const result = await db.insert(blockchainCustomerConnections).values(data).returning();
  return result[0];
}

export async function updateBlockchainConnection(id: string, data: Partial<InsertBlockchainCustomerConnection>): Promise<BlockchainCustomerConnection | undefined> {
  const result = await db.update(blockchainCustomerConnections).set({ ...data, updatedAt: new Date() }).where(eq(blockchainCustomerConnections.id, id)).returning();
  return result[0];
}

export async function deleteBlockchainConnection(id: string): Promise<boolean> {
  const result = await db.delete(blockchainCustomerConnections).where(eq(blockchainCustomerConnections.id, id)).returning();
  return result.length > 0;
}

export async function getBlockchainConnectionEvents(connectionId: string, orgProfileId?: string): Promise<BlockchainConnectionEvent[]> {
  if (orgProfileId) {
    // Verify connection belongs to org via JOIN for defense-in-depth
    return await db.select({
      id: blockchainConnectionEvents.id,
      connectionId: blockchainConnectionEvents.connectionId,
      eventType: blockchainConnectionEvents.eventType,
      eventData: blockchainConnectionEvents.eventData,
      processedAt: blockchainConnectionEvents.processedAt,
      processingStatus: blockchainConnectionEvents.processingStatus,
      complianceResult: blockchainConnectionEvents.complianceResult,
      createdAt: blockchainConnectionEvents.createdAt,
    })
      .from(blockchainConnectionEvents)
      .innerJoin(blockchainCustomerConnections, eq(blockchainConnectionEvents.connectionId, blockchainCustomerConnections.id))
      .where(and(
        eq(blockchainConnectionEvents.connectionId, connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(blockchainConnectionEvents.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getBlockchainConnectionEvents() called without orgProfileId - connection ownership not verified');
  return await db.select().from(blockchainConnectionEvents)
    .where(eq(blockchainConnectionEvents.connectionId, connectionId))
    .orderBy(desc(blockchainConnectionEvents.createdAt));
}

export async function createBlockchainConnectionEvent(data: InsertBlockchainConnectionEvent): Promise<BlockchainConnectionEvent> {
  const result = await db.insert(blockchainConnectionEvents).values(data).returning();
  return result[0];
}

export async function getBlockchainConnectionAuditLog(connectionId: string, orgProfileId?: string): Promise<BlockchainConnectionAuditLog[]> {
  if (orgProfileId) {
    // Verify connection belongs to org via JOIN for defense-in-depth
    return await db.select({
      id: blockchainConnectionAuditLog.id,
      connectionId: blockchainConnectionAuditLog.connectionId,
      action: blockchainConnectionAuditLog.action,
      performedBy: blockchainConnectionAuditLog.performedBy,
      previousState: blockchainConnectionAuditLog.previousState,
      newState: blockchainConnectionAuditLog.newState,
      details: blockchainConnectionAuditLog.details,
      ipAddress: blockchainConnectionAuditLog.ipAddress,
      createdAt: blockchainConnectionAuditLog.createdAt,
    })
      .from(blockchainConnectionAuditLog)
      .innerJoin(blockchainCustomerConnections, eq(blockchainConnectionAuditLog.connectionId, blockchainCustomerConnections.id))
      .where(and(
        eq(blockchainConnectionAuditLog.connectionId, connectionId),
        eq(blockchainCustomerConnections.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(blockchainConnectionAuditLog.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getBlockchainConnectionAuditLog() called without orgProfileId - connection ownership not verified');
  return await db.select().from(blockchainConnectionAuditLog)
    .where(eq(blockchainConnectionAuditLog.connectionId, connectionId))
    .orderBy(desc(blockchainConnectionAuditLog.createdAt));
}

export async function createBlockchainConnectionAuditEntry(data: InsertBlockchainConnectionAuditLog): Promise<BlockchainConnectionAuditLog> {
  const result = await db.insert(blockchainConnectionAuditLog).values(data).returning();
  return result[0];
}

export async function getMicaDoraIncidents(filters?: { orgProfileId?: string; phase?: string; classification?: string; priority?: string }): Promise<MicaDoraIncident[]> {
  let query = db.select().from(micaDoraIncidents);
  const conditions: any[] = [];
  
  if (filters?.orgProfileId) {
    conditions.push(eq(micaDoraIncidents.orgProfileId, filters.orgProfileId));
  }
  if (filters?.phase) {
    conditions.push(eq(micaDoraIncidents.currentPhase, filters.phase as any));
  }
  if (filters?.classification) {
    conditions.push(eq(micaDoraIncidents.doraClassification, filters.classification as any));
  }
  if (filters?.priority) {
    conditions.push(eq(micaDoraIncidents.priority, filters.priority as any));
  }
  
  if (conditions.length > 0) {
    return await db.select().from(micaDoraIncidents).where(and(...conditions)).orderBy(desc(micaDoraIncidents.createdAt));
  }
  return await db.select().from(micaDoraIncidents).orderBy(desc(micaDoraIncidents.createdAt));
}

export async function getMicaDoraIncident(id: string, orgProfileId?: string): Promise<MicaDoraIncident | undefined> {
  const conditions = [eq(micaDoraIncidents.id, id)];
  if (orgProfileId) {
    conditions.push(eq(micaDoraIncidents.orgProfileId, orgProfileId));
  }
  const [incident] = await db.select().from(micaDoraIncidents).where(and(...conditions));
  return incident;
}

export async function createMicaDoraIncident(data: InsertMicaDoraIncident): Promise<MicaDoraIncident> {
  const [incident] = await db.insert(micaDoraIncidents).values(data).returning();
  return incident;
}

export async function updateMicaDoraIncident(id: string, data: Partial<MicaDoraIncident>, orgProfileId?: string): Promise<MicaDoraIncident | undefined> {
  const conditions = [eq(micaDoraIncidents.id, id)];
  if (orgProfileId) {
    conditions.push(eq(micaDoraIncidents.orgProfileId, orgProfileId));
  }
  
  const [updated] = await db.update(micaDoraIncidents)
    .set({ ...data, updatedAt: new Date() })
    .where(and(...conditions))
    .returning();
  return updated;
}

export async function deleteMicaDoraIncident(id: string, orgProfileId?: string): Promise<void> {
  const conditions = [eq(micaDoraIncidents.id, id)];
  if (orgProfileId) {
    conditions.push(eq(micaDoraIncidents.orgProfileId, orgProfileId));
  }
  await db.delete(micaDoraIncidents).where(and(...conditions));
}

export async function getNcaNotifications(filters?: { orgProfileId?: string; incidentId?: string; status?: string }): Promise<NcaNotification[]> {
  const conditions: any[] = [];
  
  if (filters?.orgProfileId) {
    conditions.push(eq(ncaNotifications.orgProfileId, filters.orgProfileId));
  }
  if (filters?.incidentId) {
    conditions.push(eq(ncaNotifications.incidentId, filters.incidentId));
  }
  if (filters?.status) {
    conditions.push(eq(ncaNotifications.status, filters.status as any));
  }
  
  if (conditions.length > 0) {
    return await db.select().from(ncaNotifications).where(and(...conditions)).orderBy(desc(ncaNotifications.createdAt));
  }
  return await db.select().from(ncaNotifications).orderBy(desc(ncaNotifications.createdAt));
}

export async function getNcaNotification(id: string, orgProfileId?: string): Promise<NcaNotification | undefined> {
  const conditions = [eq(ncaNotifications.id, id)];
  if (orgProfileId) {
    conditions.push(eq(ncaNotifications.orgProfileId, orgProfileId));
  }
  const [notification] = await db.select().from(ncaNotifications).where(and(...conditions));
  return notification;
}

export async function createNcaNotification(data: InsertNcaNotification): Promise<NcaNotification> {
  const [notification] = await db.insert(ncaNotifications).values(data).returning();
  return notification;
}

export async function updateNcaNotification(id: string, data: Partial<NcaNotification>, orgProfileId?: string): Promise<NcaNotification | undefined> {
  const conditions = [eq(ncaNotifications.id, id)];
  if (orgProfileId) {
    conditions.push(eq(ncaNotifications.orgProfileId, orgProfileId));
  }
  const [updated] = await db.update(ncaNotifications)
    .set({ ...data, updatedAt: new Date() })
    .where(and(...conditions))
    .returning();
  return updated;
}

export async function getIncidentEvidence(incidentId: string, orgProfileId?: string): Promise<IncidentEvidence[]> {
  if (orgProfileId) {
    // Verify incident belongs to org via JOIN for defense-in-depth
    return await db.select({
      id: incidentEvidence.id,
      incidentId: incidentEvidence.incidentId,
      title: incidentEvidence.title,
      description: incidentEvidence.description,
      evidenceType: incidentEvidence.evidenceType,
      fileUrl: incidentEvidence.fileUrl,
      fileHash: incidentEvidence.fileHash,
      fileSizeBytes: incidentEvidence.fileSizeBytes,
      mimeType: incidentEvidence.mimeType,
      content: incidentEvidence.content,
      collectedAt: incidentEvidence.collectedAt,
      collectedBy: incidentEvidence.collectedBy,
      sourceSystem: incidentEvidence.sourceSystem,
      preservationMethod: incidentEvidence.preservationMethod,
      transactionHash: incidentEvidence.transactionHash,
      blockNumber: incidentEvidence.blockNumber,
      chainId: incidentEvidence.chainId,
      contractAddress: incidentEvidence.contractAddress,
      isVerified: incidentEvidence.isVerified,
      verifiedBy: incidentEvidence.verifiedBy,
      verifiedAt: incidentEvidence.verifiedAt,
      source: incidentEvidence.source,
      integrationId: incidentEvidence.integrationId,
      captureMetadata: incidentEvidence.captureMetadata,
      metadata: incidentEvidence.metadata,
      createdAt: incidentEvidence.createdAt,
    })
      .from(incidentEvidence)
      .innerJoin(micaDoraIncidents, eq(incidentEvidence.incidentId, micaDoraIncidents.id))
      .where(and(
        eq(incidentEvidence.incidentId, incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(incidentEvidence.createdAt));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getIncidentEvidence() called without orgProfileId - incident ownership not verified');
  return await db.select().from(incidentEvidence)
    .where(eq(incidentEvidence.incidentId, incidentId))
    .orderBy(desc(incidentEvidence.createdAt));
}

export async function getIncidentEvidenceItem(id: string, orgProfileId?: string): Promise<IncidentEvidence | undefined> {
  if (orgProfileId) {
    const [evidence] = await db.select({
      id: incidentEvidence.id,
      incidentId: incidentEvidence.incidentId,
      title: incidentEvidence.title,
      description: incidentEvidence.description,
      evidenceType: incidentEvidence.evidenceType,
      fileUrl: incidentEvidence.fileUrl,
      fileHash: incidentEvidence.fileHash,
      fileSizeBytes: incidentEvidence.fileSizeBytes,
      mimeType: incidentEvidence.mimeType,
      content: incidentEvidence.content,
      collectedAt: incidentEvidence.collectedAt,
      collectedBy: incidentEvidence.collectedBy,
      sourceSystem: incidentEvidence.sourceSystem,
      preservationMethod: incidentEvidence.preservationMethod,
      transactionHash: incidentEvidence.transactionHash,
      blockNumber: incidentEvidence.blockNumber,
      chainId: incidentEvidence.chainId,
      contractAddress: incidentEvidence.contractAddress,
      isVerified: incidentEvidence.isVerified,
      verifiedBy: incidentEvidence.verifiedBy,
      verifiedAt: incidentEvidence.verifiedAt,
      source: incidentEvidence.source,
      integrationId: incidentEvidence.integrationId,
      captureMetadata: incidentEvidence.captureMetadata,
      metadata: incidentEvidence.metadata,
      createdAt: incidentEvidence.createdAt,
    })
      .from(incidentEvidence)
      .innerJoin(micaDoraIncidents, eq(incidentEvidence.incidentId, micaDoraIncidents.id))
      .where(and(
        eq(incidentEvidence.id, id),
        eq(micaDoraIncidents.orgProfileId, orgProfileId)
      ));
    return evidence;
  }
  const [evidence] = await db.select().from(incidentEvidence).where(eq(incidentEvidence.id, id));
  return evidence;
}

export async function createIncidentEvidence(data: InsertIncidentEvidence): Promise<IncidentEvidence> {
  const [evidence] = await db.insert(incidentEvidence).values(data).returning();
  return evidence;
}

export async function updateIncidentEvidence(id: string, data: Partial<IncidentEvidence>, orgProfileId?: string): Promise<IncidentEvidence | undefined> {
  if (orgProfileId) {
    // Check ownership first for update (Drizzle update with join is complex, simpler to verify first)
    const existing = await getIncidentEvidenceItem(id, orgProfileId);
    if (!existing) return undefined;
  }
  
  const [updated] = await db.update(incidentEvidence)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(incidentEvidence.id, id))
    .returning();
  return updated;
}

export async function getIncidentTimeline(incidentId: string, orgProfileId?: string): Promise<IncidentTimeline[]> {
  if (orgProfileId) {
    // Verify incident belongs to org via JOIN for defense-in-depth
    return await db.select({
      id: incidentTimeline.id,
      incidentId: incidentTimeline.incidentId,
      timestamp: incidentTimeline.timestamp,
      phase: incidentTimeline.phase,
      action: incidentTimeline.action,
      description: incidentTimeline.description,
      actorId: incidentTimeline.actorId,
      actorRole: incidentTimeline.actorRole,
      isAutomated: incidentTimeline.isAutomated,
      evidenceIds: incidentTimeline.evidenceIds,
      metadata: incidentTimeline.metadata,
    })
      .from(incidentTimeline)
      .innerJoin(micaDoraIncidents, eq(incidentTimeline.incidentId, micaDoraIncidents.id))
      .where(and(
        eq(incidentTimeline.incidentId, incidentId),
        eq(micaDoraIncidents.orgProfileId, orgProfileId)
      ))
      .orderBy(desc(incidentTimeline.timestamp));
  }

  // Platform admin or legacy call: no org verification
  logger.debug('[Security] getIncidentTimeline() called without orgProfileId - incident ownership not verified');
  return await db.select().from(incidentTimeline)
    .where(eq(incidentTimeline.incidentId, incidentId))
    .orderBy(desc(incidentTimeline.timestamp));
}

export async function createIncidentTimelineEntry(data: InsertIncidentTimeline): Promise<IncidentTimeline> {
  const [entry] = await db.insert(incidentTimeline).values(data).returning();
  return entry;
}

export async function getMicaDoraDashboardStats(orgProfileId?: string): Promise<{
  totalIncidents: number;
  byClassification: { classification: string; count: number }[];
  pendingNcaNotifications: number;
  slaBreaches: number;
  incidentsByPhase: { phase: string; count: number }[];
}> {
  // Get all incidents (filtered by org if provided)
  const incidents = await getMicaDoraIncidents(orgProfileId ? { orgProfileId } : undefined);
  const notifications = await getNcaNotifications(orgProfileId ? { orgProfileId } : undefined);

  // Total incidents
  const totalIncidents = incidents.length;

  // By classification
  const classificationCounts = incidents.reduce((acc, inc) => {
    const classification = inc.classification || 'unknown';
    acc[classification] = (acc[classification] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const byClassification = Object.entries(classificationCounts).map(([classification, count]) => ({
    classification,
    count
  }));

  // Pending NCA notifications (draft or pending_review status)
  const pendingNcaNotifications = notifications.filter(n => 
    n.status === 'draft' || n.status === 'pending_review'
  ).length;

  // SLA breaches (incidents where ncaNotificationDue has passed and no submitted notification)
  const now = new Date();
  const slaBreaches = incidents.filter(inc => {
    if (!inc.ncaNotificationDue) return false;
    const dueDate = new Date(inc.ncaNotificationDue);
    if (dueDate > now) return false;
    // Check if there's a submitted notification for this incident
    const hasSubmitted = notifications.some(n => 
      n.incidentId === inc.id && 
      (n.status === 'submitted' || n.status === 'acknowledged')
    );
    return !hasSubmitted;
  }).length;

  // By phase
  const phaseCounts = incidents.reduce((acc, inc) => {
    const phase = inc.responsePhase || 'unknown';
    acc[phase] = (acc[phase] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const incidentsByPhase = Object.entries(phaseCounts).map(([phase, count]) => ({
    phase,
    count
  }));

  return {
    totalIncidents,
    byClassification,
    pendingNcaNotifications,
    slaBreaches,
    incidentsByPhase
  };
}
