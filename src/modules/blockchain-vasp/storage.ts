import { db, withTenantRLS, withPlatformContext } from "../../../server/db";
import { and, desc, eq, asc } from "drizzle-orm";
import { logger } from "../../../server/logger";
import type {
  TravelRuleTransmission,
  InsertTravelRuleTransmission,
  ComplianceEvent,
  InsertComplianceEvent,
  ComplianceReminder,
  InsertComplianceReminder,
  TravelRuleComplianceRecord,
  InsertTravelRuleComplianceRecord,
  DigitalSignature,
  InsertDigitalSignature,
  AttestationRequest,
  InsertAttestationRequest,
  SignatureAuditLog,
  InsertSignatureAuditLog,
  ChainEvidenceRecord,
  InsertChainEvidence,
  MonitoredAddress,
  InsertMonitoredAddress,
  ChainNetworkStatus,
  InsertChainNetworkStatus,
  CodeOfConductDraft,
  InsertCodeOfConductDraft,
  CocSection,
  InsertCocSection,
  CocSignatory,
  InsertCocSignatory,
  DpaEngagement,
  InsertDpaEngagement,
  StakeholderConsultation,
  InsertStakeholderConsultation,
  MonitoringBodyCandidate,
  InsertMonitoringBodyCandidate,
  BridgeProtocols,
  InsertBridgeProtocols,
  BridgeIncidents,
  InsertBridgeIncidents,
  BridgeRiskAssessments,
  InsertBridgeRiskAssessments,
  RestakingProtocols,
  InsertRestakingProtocols,
  RestakingValidators,
  InsertRestakingValidators,
  StakingComplianceEvents,
  InsertStakingComplianceEvents,
  ReserveMonitor,
  InsertReserveMonitor,
  ReserveAttestation,
  InsertReserveAttestation,
  ReserveMerkleTree,
  InsertReserveMerkleTree,
  ReserveMerkleProof,
  InsertReserveMerkleProof,
  CaspAuthorizationRequirement,
  InsertCaspAuthorizationRequirement,
  EsmaRegisterEntry,
  InsertEsmaRegisterEntry,
  CaspTransitionalDeadline,
  InsertCaspTransitionalDeadline,
  EsmaOrderBookRecord,
  InsertEsmaOrderBookRecord,
} from "./schema";
import {
  travelRuleTransmissions,
  complianceEvents,
  complianceReminders,
  travelRuleComplianceRecords,
  digitalSignatures,
  attestationRequests,
  signatureAuditLog,
  chainEvidence,
  monitoredAddresses,
  chainNetworkStatus,
  codeOfConductDrafts,
  cocSections,
  cocSignatories,
  dpaEngagements,
  stakeholderConsultations,
  monitoringBodyCandidates,
  bridgeProtocols,
  bridgeIncidents,
  bridgeRiskAssessments,
  restakingProtocols,
  restakingValidators,
  stakingComplianceEvents,
  reserveMonitors,
  reserveAttestations,
  reserveMerkleTrees,
  reserveMerkleProofs,
  caspAuthorizationRequirements,
  esmaRegisterEntries,
  caspTransitionalDeadlines,
  esmaOrderBookRecords,
} from "./schema";

// ============================================================
// TRAVEL RULE TRANSMISSIONS
// ============================================================

export async function getTravelRuleTransmissions(
  orgProfileId: string,
): Promise<TravelRuleTransmission[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(travelRuleTransmissions)
      .where(eq(travelRuleTransmissions.orgProfileId, orgProfileId))
      .orderBy(desc(travelRuleTransmissions.createdAt)),
  );
}

export async function getTravelRuleTransmission(
  id: string,
  orgProfileId: string,
): Promise<TravelRuleTransmission | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [row] = await tx
      .select()
      .from(travelRuleTransmissions)
      .where(
        and(
          eq(travelRuleTransmissions.id, id),
          eq(travelRuleTransmissions.orgProfileId, orgProfileId),
        ),
      );
    return row;
  });
}

export async function createTravelRuleTransmission(
  data: InsertTravelRuleTransmission,
): Promise<TravelRuleTransmission> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx
      .insert(travelRuleTransmissions)
      .values(data)
      .returning();
    return created;
  });
}

export async function updateTravelRuleTransmission(
  id: string,
  orgProfileId: string,
  data: Partial<TravelRuleTransmission>,
): Promise<TravelRuleTransmission | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(travelRuleTransmissions)
      .set(data)
      .where(
        and(
          eq(travelRuleTransmissions.id, id),
          eq(travelRuleTransmissions.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}

// ============================================================
// COMPLIANCE EVENTS & REMINDERS
// ============================================================

export async function getComplianceEvents(orgProfileId: string): Promise<ComplianceEvent[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(complianceEvents)
      .where(eq(complianceEvents.orgProfileId, orgProfileId))
      .orderBy(asc(complianceEvents.startDate)),
  );
}

export async function getComplianceEvent(
  id: string,
  orgProfileId: string,
): Promise<ComplianceEvent | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [row] = await tx
      .select()
      .from(complianceEvents)
      .where(and(eq(complianceEvents.id, id), eq(complianceEvents.orgProfileId, orgProfileId)));
    return row;
  });
}

export async function createComplianceEvent(data: InsertComplianceEvent): Promise<ComplianceEvent> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(complianceEvents).values(data).returning();
    return created;
  });
}

export async function updateComplianceEvent(
  id: string,
  orgProfileId: string,
  data: Partial<ComplianceEvent>,
): Promise<ComplianceEvent | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(complianceEvents)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(complianceEvents.id, id), eq(complianceEvents.orgProfileId, orgProfileId)))
      .returning();
    return updated;
  });
}

export async function createComplianceReminder(
  data: InsertComplianceReminder,
): Promise<ComplianceReminder> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(complianceReminders).values(data).returning();
    return created;
  });
}

export async function getComplianceReminders(eventId: string): Promise<ComplianceReminder[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(complianceReminders)
      .where(eq(complianceReminders.eventId, eventId))
      .orderBy(asc(complianceReminders.reminderDate)),
  );
}

// ============================================================
// TRAVEL RULE COMPLIANCE RECORDS
// ============================================================

export async function getTravelRuleComplianceRecords(
  orgProfileId: string,
): Promise<TravelRuleComplianceRecord[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(travelRuleComplianceRecords)
      .where(eq(travelRuleComplianceRecords.orgProfileId, orgProfileId))
      .orderBy(desc(travelRuleComplianceRecords.createdAt)),
  );
}

export async function createTravelRuleComplianceRecord(
  data: InsertTravelRuleComplianceRecord,
): Promise<TravelRuleComplianceRecord> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(travelRuleComplianceRecords).values(data).returning();
    return created;
  });
}

export async function updateTravelRuleComplianceRecord(
  id: number,
  orgProfileId: string,
  data: Partial<TravelRuleComplianceRecord>,
): Promise<TravelRuleComplianceRecord | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(travelRuleComplianceRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(travelRuleComplianceRecords.id, id),
          eq(travelRuleComplianceRecords.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}

// ============================================================
// DIGITAL SIGNATURES
// ============================================================

export async function getDigitalSignatures(orgProfileId: string): Promise<DigitalSignature[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(digitalSignatures)
      .where(eq(digitalSignatures.orgProfileId, orgProfileId))
      .orderBy(desc(digitalSignatures.signedAt)),
  );
}

export async function getDigitalSignature(
  id: string,
  orgProfileId: string,
): Promise<DigitalSignature | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [row] = await tx
      .select()
      .from(digitalSignatures)
      .where(
        and(eq(digitalSignatures.id, id), eq(digitalSignatures.orgProfileId, orgProfileId)),
      );
    return row;
  });
}

export async function createDigitalSignature(
  data: InsertDigitalSignature,
): Promise<DigitalSignature> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(digitalSignatures).values(data).returning();
    return created;
  });
}

// ============================================================
// ATTESTATION REQUESTS
// ============================================================

export async function getAttestationRequests(orgProfileId: string): Promise<AttestationRequest[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(attestationRequests)
      .where(eq(attestationRequests.orgProfileId, orgProfileId))
      .orderBy(desc(attestationRequests.createdAt)),
  );
}

export async function getAttestationRequest(
  id: string,
  orgProfileId: string,
): Promise<AttestationRequest | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [row] = await tx
      .select()
      .from(attestationRequests)
      .where(
        and(
          eq(attestationRequests.id, id),
          eq(attestationRequests.orgProfileId, orgProfileId),
        ),
      );
    return row;
  });
}

export async function createAttestationRequest(
  data: InsertAttestationRequest,
): Promise<AttestationRequest> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(attestationRequests).values(data).returning();
    return created;
  });
}

export async function updateAttestationRequest(
  id: string,
  orgProfileId: string,
  data: Partial<AttestationRequest>,
): Promise<AttestationRequest | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(attestationRequests)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(attestationRequests.id, id),
          eq(attestationRequests.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}

// ============================================================
// SIGNATURE AUDIT LOG
// ============================================================

export async function getSignatureAuditLogs(orgProfileId: string): Promise<SignatureAuditLog[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(signatureAuditLog)
      .where(eq(signatureAuditLog.orgProfileId, orgProfileId))
      .orderBy(desc(signatureAuditLog.eventTimestamp)),
  );
}

export async function createSignatureAuditLog(
  data: InsertSignatureAuditLog,
): Promise<SignatureAuditLog> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(signatureAuditLog).values(data).returning();
    return created;
  });
}

// ============================================================
// CHAIN EVIDENCE
// ============================================================

export async function getChainEvidence(orgProfileId?: string): Promise<ChainEvidenceRecord[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) =>
      tx
        .select()
        .from(chainEvidence)
        .where(eq(chainEvidence.orgProfileId, orgProfileId))
        .orderBy(desc(chainEvidence.capturedAt)),
    );
  }
  logger.debug("[Security] getChainEvidence() called without orgProfileId — platform admin only");
  return withPlatformContext(async (tx) =>
    tx.select().from(chainEvidence).orderBy(desc(chainEvidence.capturedAt)).limit(500),
  );
}

export async function createChainEvidence(data: InsertChainEvidence): Promise<ChainEvidenceRecord> {
  if (data.orgProfileId) {
    return withTenantRLS(data.orgProfileId, async (tx) => {
      const [created] = await tx.insert(chainEvidence).values(data).returning();
      return created;
    });
  }
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(chainEvidence).values(data).returning();
    return created;
  });
}

// ============================================================
// MONITORED ADDRESSES
// ============================================================

export async function getMonitoredAddresses(orgProfileId: string): Promise<MonitoredAddress[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(monitoredAddresses)
      .where(
        and(
          eq(monitoredAddresses.orgProfileId, orgProfileId),
          eq(monitoredAddresses.isActive, true),
        ),
      )
      .orderBy(desc(monitoredAddresses.createdAt)),
  );
}

export async function createMonitoredAddress(
  data: InsertMonitoredAddress,
): Promise<MonitoredAddress> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(monitoredAddresses).values(data).returning();
    return created;
  });
}

export async function updateMonitoredAddress(
  id: string,
  orgProfileId: string,
  data: Partial<MonitoredAddress>,
): Promise<MonitoredAddress | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(monitoredAddresses)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(monitoredAddresses.id, id),
          eq(monitoredAddresses.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}

// ============================================================
// CHAIN NETWORK STATUS (platform-wide)
// ============================================================

export async function getChainNetworkStatuses(): Promise<ChainNetworkStatus[]> {
  return withPlatformContext(async (tx) =>
    tx.select().from(chainNetworkStatus).orderBy(asc(chainNetworkStatus.network)),
  );
}

export async function upsertChainNetworkStatus(
  data: InsertChainNetworkStatus,
): Promise<ChainNetworkStatus> {
  return withPlatformContext(async (tx) => {
    const [upserted] = await tx
      .insert(chainNetworkStatus)
      .values(data)
      .onConflictDoUpdate({
        target: chainNetworkStatus.network,
        set: { ...data, updatedAt: new Date() },
      })
      .returning();
    return upserted;
  });
}

// ============================================================
// CODE OF CONDUCT
// ============================================================

export async function getCodeOfConductDrafts(): Promise<CodeOfConductDraft[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(codeOfConductDrafts)
      .orderBy(desc(codeOfConductDrafts.createdAt)),
  );
}

export async function getCodeOfConductDraft(id: string): Promise<CodeOfConductDraft | undefined> {
  return withPlatformContext(async (tx) => {
    const [row] = await tx
      .select()
      .from(codeOfConductDrafts)
      .where(eq(codeOfConductDrafts.id, id));
    return row;
  });
}

export async function createCodeOfConductDraft(
  data: InsertCodeOfConductDraft,
): Promise<CodeOfConductDraft> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(codeOfConductDrafts).values(data).returning();
    return created;
  });
}

export async function updateCodeOfConductDraft(
  id: string,
  data: Partial<CodeOfConductDraft>,
): Promise<CodeOfConductDraft | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(codeOfConductDrafts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(codeOfConductDrafts.id, id))
      .returning();
    return updated;
  });
}

export async function getCocSections(cocId: string): Promise<CocSection[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(cocSections)
      .where(eq(cocSections.cocId, cocId))
      .orderBy(asc(cocSections.orderIndex)),
  );
}

export async function createCocSection(data: InsertCocSection): Promise<CocSection> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(cocSections).values(data).returning();
    return created;
  });
}

export async function getCocSignatories(cocId: string): Promise<CocSignatory[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(cocSignatories)
      .where(eq(cocSignatories.cocId, cocId))
      .orderBy(desc(cocSignatories.createdAt)),
  );
}

export async function createCocSignatory(data: InsertCocSignatory): Promise<CocSignatory> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(cocSignatories).values(data).returning();
    return created;
  });
}

export async function getDpaEngagements(cocId: string): Promise<DpaEngagement[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(dpaEngagements)
      .where(eq(dpaEngagements.cocId, cocId))
      .orderBy(desc(dpaEngagements.createdAt)),
  );
}

export async function createDpaEngagement(data: InsertDpaEngagement): Promise<DpaEngagement> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(dpaEngagements).values(data).returning();
    return created;
  });
}

export async function updateDpaEngagement(
  id: string,
  data: Partial<DpaEngagement>,
): Promise<DpaEngagement | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(dpaEngagements)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(dpaEngagements.id, id))
      .returning();
    return updated;
  });
}

export async function getStakeholderConsultations(
  cocId: string,
): Promise<StakeholderConsultation[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(stakeholderConsultations)
      .where(eq(stakeholderConsultations.cocId, cocId))
      .orderBy(desc(stakeholderConsultations.createdAt)),
  );
}

export async function createStakeholderConsultation(
  data: InsertStakeholderConsultation,
): Promise<StakeholderConsultation> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(stakeholderConsultations).values(data).returning();
    return created;
  });
}

export async function getMonitoringBodyCandidates(
  cocId: string,
): Promise<MonitoringBodyCandidate[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(monitoringBodyCandidates)
      .where(eq(monitoringBodyCandidates.cocId, cocId))
      .orderBy(desc(monitoringBodyCandidates.createdAt)),
  );
}

export async function createMonitoringBodyCandidate(
  data: InsertMonitoringBodyCandidate,
): Promise<MonitoringBodyCandidate> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(monitoringBodyCandidates).values(data).returning();
    return created;
  });
}

// ============================================================
// BRIDGE PROTOCOLS & STAKING
// ============================================================

export async function getBridgeProtocols(): Promise<BridgeProtocols[]> {
  return withPlatformContext(async (tx) =>
    tx.select().from(bridgeProtocols).orderBy(desc(bridgeProtocols.createdAt)),
  );
}

export async function createBridgeProtocol(data: InsertBridgeProtocols): Promise<BridgeProtocols> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(bridgeProtocols).values(data).returning();
    return created;
  });
}

export async function getBridgeIncidents(bridgeId?: number): Promise<BridgeIncidents[]> {
  return withPlatformContext(async (tx) => {
    const query = tx.select().from(bridgeIncidents).orderBy(desc(bridgeIncidents.incidentDate));
    if (bridgeId !== undefined) {
      return query.where(eq(bridgeIncidents.bridgeId, bridgeId));
    }
    return query;
  });
}

export async function createBridgeIncident(data: InsertBridgeIncidents): Promise<BridgeIncidents> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(bridgeIncidents).values(data).returning();
    return created;
  });
}

export async function getBridgeRiskAssessments(bridgeId?: number): Promise<BridgeRiskAssessments[]> {
  return withPlatformContext(async (tx) => {
    const query = tx
      .select()
      .from(bridgeRiskAssessments)
      .orderBy(desc(bridgeRiskAssessments.assessmentDate));
    if (bridgeId !== undefined) {
      return query.where(eq(bridgeRiskAssessments.bridgeId, bridgeId));
    }
    return query;
  });
}

export async function createBridgeRiskAssessment(
  data: InsertBridgeRiskAssessments,
): Promise<BridgeRiskAssessments> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(bridgeRiskAssessments).values(data).returning();
    return created;
  });
}

export async function getRestakingProtocols(): Promise<RestakingProtocols[]> {
  return withPlatformContext(async (tx) =>
    tx.select().from(restakingProtocols).orderBy(desc(restakingProtocols.createdAt)),
  );
}

export async function createRestakingProtocol(
  data: InsertRestakingProtocols,
): Promise<RestakingProtocols> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(restakingProtocols).values(data).returning();
    return created;
  });
}

export async function getRestakingValidators(protocolId?: number): Promise<RestakingValidators[]> {
  return withPlatformContext(async (tx) => {
    const query = tx.select().from(restakingValidators).orderBy(desc(restakingValidators.createdAt));
    if (protocolId !== undefined) {
      return query.where(eq(restakingValidators.protocolId, protocolId));
    }
    return query;
  });
}

export async function createRestakingValidator(
  data: InsertRestakingValidators,
): Promise<RestakingValidators> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(restakingValidators).values(data).returning();
    return created;
  });
}

export async function getStakingComplianceEvents(
  protocolId?: number,
): Promise<StakingComplianceEvents[]> {
  return withPlatformContext(async (tx) => {
    const query = tx
      .select()
      .from(stakingComplianceEvents)
      .orderBy(desc(stakingComplianceEvents.eventDate));
    if (protocolId !== undefined) {
      return query.where(eq(stakingComplianceEvents.protocolId, protocolId));
    }
    return query;
  });
}

export async function createStakingComplianceEvent(
  data: InsertStakingComplianceEvents,
): Promise<StakingComplianceEvents> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(stakingComplianceEvents).values(data).returning();
    return created;
  });
}

// ============================================================
// PROOF OF RESERVE & MERKLE
// ============================================================

export async function getReserveMonitors(orgProfileId?: string): Promise<ReserveMonitor[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) =>
      tx
        .select()
        .from(reserveMonitors)
        .where(eq(reserveMonitors.orgProfileId, orgProfileId))
        .orderBy(desc(reserveMonitors.createdAt)),
    );
  }
  return withPlatformContext(async (tx) =>
    tx.select().from(reserveMonitors).orderBy(desc(reserveMonitors.createdAt)),
  );
}

export async function createReserveMonitor(data: InsertReserveMonitor): Promise<ReserveMonitor> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(reserveMonitors).values(data).returning();
    return created;
  });
}

export async function getReserveAttestations(
  orgProfileId?: string,
): Promise<ReserveAttestation[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) =>
      tx
        .select()
        .from(reserveAttestations)
        .where(eq(reserveAttestations.orgProfileId, orgProfileId))
        .orderBy(desc(reserveAttestations.attestedAt)),
    );
  }
  return withPlatformContext(async (tx) =>
    tx.select().from(reserveAttestations).orderBy(desc(reserveAttestations.attestedAt)),
  );
}

export async function createReserveAttestation(
  data: InsertReserveAttestation,
): Promise<ReserveAttestation> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(reserveAttestations).values(data).returning();
    return created;
  });
}

export async function getReserveMerkleTrees(
  orgProfileId?: string,
): Promise<ReserveMerkleTree[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) =>
      tx
        .select()
        .from(reserveMerkleTrees)
        .where(eq(reserveMerkleTrees.orgProfileId, orgProfileId))
        .orderBy(desc(reserveMerkleTrees.createdAt)),
    );
  }
  return withPlatformContext(async (tx) =>
    tx.select().from(reserveMerkleTrees).orderBy(desc(reserveMerkleTrees.createdAt)),
  );
}

export async function createReserveMerkleTree(
  data: InsertReserveMerkleTree,
): Promise<ReserveMerkleTree> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(reserveMerkleTrees).values(data).returning();
    return created;
  });
}

export async function getReserveMerkleProofs(treeId: number): Promise<ReserveMerkleProof[]> {
  return withPlatformContext(async (tx) =>
    tx
      .select()
      .from(reserveMerkleProofs)
      .where(eq(reserveMerkleProofs.treeId, treeId))
      .orderBy(asc(reserveMerkleProofs.leafIndex)),
  );
}

export async function createReserveMerkleProof(
  data: InsertReserveMerkleProof,
): Promise<ReserveMerkleProof> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(reserveMerkleProofs).values(data).returning();
    return created;
  });
}

// ============================================================
// CASP / ESMA REGULATORY
// ============================================================

export async function getCaspAuthorizationRequirements(
  orgProfileId: string,
): Promise<CaspAuthorizationRequirement[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(caspAuthorizationRequirements)
      .where(eq(caspAuthorizationRequirements.orgProfileId, orgProfileId))
      .orderBy(asc(caspAuthorizationRequirements.requirementRef)),
  );
}

export async function createCaspAuthorizationRequirement(
  data: InsertCaspAuthorizationRequirement,
): Promise<CaspAuthorizationRequirement> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(caspAuthorizationRequirements).values(data).returning();
    return created;
  });
}

export async function updateCaspAuthorizationRequirement(
  id: number,
  orgProfileId: string,
  data: Partial<CaspAuthorizationRequirement>,
): Promise<CaspAuthorizationRequirement | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(caspAuthorizationRequirements)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(caspAuthorizationRequirements.id, id),
          eq(caspAuthorizationRequirements.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}

export async function getEsmaRegisterEntries(
  orgProfileId: string,
): Promise<EsmaRegisterEntry[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(esmaRegisterEntries)
      .where(eq(esmaRegisterEntries.orgProfileId, orgProfileId))
      .orderBy(desc(esmaRegisterEntries.createdAt)),
  );
}

export async function createEsmaRegisterEntry(
  data: InsertEsmaRegisterEntry,
): Promise<EsmaRegisterEntry> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(esmaRegisterEntries).values(data).returning();
    return created;
  });
}

export async function getCaspTransitionalDeadlines(
  orgProfileId: string,
): Promise<CaspTransitionalDeadline[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(caspTransitionalDeadlines)
      .where(eq(caspTransitionalDeadlines.orgProfileId, orgProfileId))
      .orderBy(asc(caspTransitionalDeadlines.grandfatheringDeadline)),
  );
}

export async function createCaspTransitionalDeadline(
  data: InsertCaspTransitionalDeadline,
): Promise<CaspTransitionalDeadline> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(caspTransitionalDeadlines).values(data).returning();
    return created;
  });
}

export async function getEsmaOrderBookRecords(
  orgProfileId: string,
): Promise<EsmaOrderBookRecord[]> {
  return withTenantRLS(orgProfileId, async (tx) =>
    tx
      .select()
      .from(esmaOrderBookRecords)
      .where(eq(esmaOrderBookRecords.orgProfileId, orgProfileId))
      .orderBy(desc(esmaOrderBookRecords.orderTimestamp)),
  );
}

export async function createEsmaOrderBookRecord(
  data: InsertEsmaOrderBookRecord,
): Promise<EsmaOrderBookRecord> {
  return withTenantRLS(data.orgProfileId, async (tx) => {
    const [created] = await tx.insert(esmaOrderBookRecords).values(data).returning();
    return created;
  });
}

export async function updateEsmaOrderBookRecord(
  id: number,
  orgProfileId: string,
  data: Partial<EsmaOrderBookRecord>,
): Promise<EsmaOrderBookRecord | undefined> {
  return withTenantRLS(orgProfileId, async (tx) => {
    const [updated] = await tx
      .update(esmaOrderBookRecords)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(esmaOrderBookRecords.id, id),
          eq(esmaOrderBookRecords.orgProfileId, orgProfileId),
        ),
      )
      .returning();
    return updated;
  });
}
