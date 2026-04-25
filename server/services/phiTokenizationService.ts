/**
 * PHI Tokenization Service
 *
 * Implements de-identification of Protected Health Information under:
 * - §164.514(b)(2) Safe Harbor method — remove all 18 specified identifiers
 * - §164.514(b)(1) Expert Determination method — statistical/scientific certification
 *
 * IMPORTANT: This service never accepts, stores, or transmits actual PHI values.
 * It generates opaque tokens that serve as substitutes in downstream systems.
 * Original PHI remains in the source ePHI system under normal access controls.
 *
 * Re-identification is an audited workflow — requests are logged with justification,
 * and the response directs the requester to the authorized source system rather than
 * returning any PHI through this service.
 */

import { db } from "../db";
import { phiTokenVault, ephiSystems } from "@shared/schema";
import { eq, and, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import { logger } from "../logger";

export const SAFE_HARBOR_18_IDENTIFIERS = [
  { id: "name", label: "Names" },
  { id: "geographic_subdivision", label: "Geographic subdivisions smaller than a state" },
  { id: "dates_except_year", label: "All dates (except year) for ages over 89" },
  { id: "phone", label: "Telephone numbers" },
  { id: "fax", label: "Fax numbers" },
  { id: "email", label: "Email addresses" },
  { id: "ssn", label: "Social security numbers" },
  { id: "mrn", label: "Medical record numbers" },
  { id: "health_plan_id", label: "Health plan beneficiary numbers" },
  { id: "account_number", label: "Account numbers" },
  { id: "certificate_license", label: "Certificate and license numbers" },
  { id: "device_id", label: "Vehicle identifiers and device serial numbers" },
  { id: "url", label: "Web Universal Resource Locators (URLs)" },
  { id: "ip_address", label: "Internet Protocol (IP) addresses" },
  { id: "biometric", label: "Biometric identifiers (finger and voice prints)" },
  { id: "full_face_photo", label: "Full-face photographs and comparable images" },
  { id: "date_of_birth", label: "Date of birth" },
  { id: "unique_identifier", label: "Any other unique identifying numbers or codes" },
] as const;

export type SafeHarborIdentifierId = (typeof SAFE_HARBOR_18_IDENTIFIERS)[number]["id"];

export interface ReidentificationLogEntry {
  requestId: string;
  requestedBy: string;
  requestedAt: string;
  justification: string;
  sourceSystemReference: string;
}

export interface TokenCoverageStats {
  totalEphiSystems: number;
  systemsWithTokens: number;
  coveragePercent: number;
  totalActiveTokens: number;
  tokensByDataType: Record<string, number>;
  tokensByMethod: { safe_harbor: number; expert_determination: number };
  safeHarborCoverage: {
    identifiersCovered: string[];
    identifiersMissing: string[];
    coveragePercent: number;
  };
}

export class PhiTokenizationService {
  /**
   * Generate a new PHI token for a given ePHI system.
   * Does NOT receive actual PHI values — only the type of data being tokenized.
   * Returns the opaque token to be substituted in downstream systems.
   */
  static async generateToken(params: {
    orgProfileId: string;
    ephiSystemId: number;
    originalDataType: string;
    deidentificationMethod: "safe_harbor" | "expert_determination";
    safeHarborIdentifiersRemoved?: string[];
    expertDeterminationBasis?: string;
    createdBy: string;
  }): Promise<typeof phiTokenVault.$inferSelect> {
    // Verify the ePHI system belongs to this org
    const [system] = await db
      .select()
      .from(ephiSystems)
      .where(
        and(
          eq(ephiSystems.id, params.ephiSystemId),
          eq(ephiSystems.orgProfileId, params.orgProfileId),
        ),
      )
      .limit(1);

    if (!system) {
      throw new Error("ePHI system not found or access denied");
    }

    // Generate opaque token — not a hash of PHI, not format-preserving
    const safeType = params.originalDataType.toLowerCase().replace(/[^a-z0-9]/g, "_");
    const token = `phi_${safeType}_${nanoid(32)}`;

    const [created] = await db
      .insert(phiTokenVault)
      .values({
        orgProfileId: params.orgProfileId,
        token,
        originalDataType: params.originalDataType,
        ephiSystemId: params.ephiSystemId,
        ephiSystemName: system.name,
        deidentificationMethod: params.deidentificationMethod,
        safeHarborIdentifiersRemoved: params.safeHarborIdentifiersRemoved || [],
        expertDeterminationBasis: params.expertDeterminationBasis || null,
        createdBy: params.createdBy,
        reidentificationLog: [],
        isActive: true,
        hipaaControlRef: "HIPAA-164.502.6",
      })
      .returning();

    logger.info(
      `[PhiTokenization] Token generated for org ${params.orgProfileId}, system ${system.name}, type ${params.originalDataType}, method ${params.deidentificationMethod}`,
    );

    return created;
  }

  /**
   * Bulk-generate tokens for a system/data-type combination.
   */
  static async generateTokenBatch(params: {
    orgProfileId: string;
    ephiSystemId: number;
    originalDataType: string;
    deidentificationMethod: "safe_harbor" | "expert_determination";
    safeHarborIdentifiersRemoved?: string[];
    expertDeterminationBasis?: string;
    createdBy: string;
    count: number;
  }): Promise<(typeof phiTokenVault.$inferSelect)[]> {
    const results = [];
    for (let i = 0; i < params.count; i++) {
      const token = await this.generateToken({
        orgProfileId: params.orgProfileId,
        ephiSystemId: params.ephiSystemId,
        originalDataType: params.originalDataType,
        deidentificationMethod: params.deidentificationMethod,
        safeHarborIdentifiersRemoved: params.safeHarborIdentifiersRemoved,
        expertDeterminationBasis: params.expertDeterminationBasis,
        createdBy: params.createdBy,
      });
      results.push(token);
    }
    return results;
  }

  /**
   * List all tokens for an org, optionally filtered.
   * Never returns original PHI values.
   */
  static async listTokens(
    orgProfileId: string,
    filters?: { ephiSystemId?: number; isActive?: boolean; dataType?: string },
  ): Promise<(typeof phiTokenVault.$inferSelect)[]> {
    const tokens = await db
      .select()
      .from(phiTokenVault)
      .where(eq(phiTokenVault.orgProfileId, orgProfileId))
      .orderBy(phiTokenVault.createdAt);

    return tokens.filter((t) => {
      if (filters?.ephiSystemId !== undefined && t.ephiSystemId !== filters.ephiSystemId)
        return false;
      if (filters?.isActive !== undefined && t.isActive !== filters.isActive) return false;
      if (filters?.dataType && t.originalDataType !== filters.dataType) return false;
      return true;
    });
  }

  /**
   * Request re-identification. Logs the request — does NOT return actual PHI.
   * Returns a reference to which ePHI system holds the original data so the
   * requester can access it through proper authorized channels.
   */
  static async requestReidentification(params: {
    tokenId: number;
    orgProfileId: string;
    requestedBy: string;
    justification: string;
  }): Promise<{
    requestId: string;
    sourceSystemName: string;
    sourceSystemId: number;
    dataType: string;
    message: string;
  }> {
    const [tokenRecord] = await db
      .select()
      .from(phiTokenVault)
      .where(
        and(
          eq(phiTokenVault.id, params.tokenId),
          eq(phiTokenVault.orgProfileId, params.orgProfileId),
        ),
      )
      .limit(1);

    if (!tokenRecord) {
      throw new Error("Token not found or access denied");
    }

    if (!tokenRecord.isActive) {
      throw new Error("Token is inactive and no longer valid");
    }

    const requestId = `reid_${nanoid(16)}`;
    const requestedAt = new Date().toISOString();

    const sourceSystemName = tokenRecord.ephiSystemName || "Unknown System";
    const sourceSystemId = tokenRecord.ephiSystemId || 0;
    const sourceSystemReference = `System: ${sourceSystemName} (ID: ${sourceSystemId}) — access through authorized ePHI system channels`;

    // Log the re-identification request — this is the audit trail
    const existingLog = (tokenRecord.reidentificationLog as ReidentificationLogEntry[]) || [];
    const newEntry: ReidentificationLogEntry = {
      requestId,
      requestedBy: params.requestedBy,
      requestedAt,
      justification: params.justification,
      sourceSystemReference,
    };

    await db
      .update(phiTokenVault)
      .set({
        reidentificationLog: [...existingLog, newEntry],
        lastAccessedAt: new Date(),
        accessCount: (tokenRecord.accessCount || 0) + 1,
        updatedAt: new Date(),
      })
      .where(eq(phiTokenVault.id, params.tokenId));

    logger.info(
      `[PhiTokenization] Re-identification request ${requestId} logged for token ${params.tokenId} by ${params.requestedBy}`,
    );

    return {
      requestId,
      sourceSystemName,
      sourceSystemId,
      dataType: tokenRecord.originalDataType,
      message: `Re-identification request logged (Request ID: ${requestId}). To access the original PHI, contact the authorized data custodian for: ${sourceSystemName}. This request has been permanently recorded.`,
    };
  }

  /**
   * Deactivate a token (logical delete, preserves full audit trail).
   */
  static async deactivateToken(
    tokenId: number,
    orgProfileId: string,
    requestedBy: string,
  ): Promise<void> {
    const [tokenRecord] = await db
      .select()
      .from(phiTokenVault)
      .where(and(eq(phiTokenVault.id, tokenId), eq(phiTokenVault.orgProfileId, orgProfileId)))
      .limit(1);

    if (!tokenRecord) {
      throw new Error("Token not found or access denied");
    }

    await db
      .update(phiTokenVault)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(phiTokenVault.id, tokenId));

    logger.info(
      `[PhiTokenization] Token ${tokenId} deactivated by ${requestedBy} for org ${orgProfileId}`,
    );
  }

  /**
   * Get the full audit log for a specific token.
   */
  static async getTokenAuditLog(
    tokenId: number,
    orgProfileId: string,
  ): Promise<ReidentificationLogEntry[]> {
    const [tokenRecord] = await db
      .select()
      .from(phiTokenVault)
      .where(and(eq(phiTokenVault.id, tokenId), eq(phiTokenVault.orgProfileId, orgProfileId)))
      .limit(1);

    if (!tokenRecord) {
      throw new Error("Token not found or access denied");
    }

    return (tokenRecord.reidentificationLog as ReidentificationLogEntry[]) || [];
  }

  /**
   * Compute de-identification coverage statistics for the org.
   */
  static async getCoverageStats(orgProfileId: string): Promise<TokenCoverageStats> {
    const [allSystems, allTokens] = await Promise.all([
      db.select().from(ephiSystems).where(eq(ephiSystems.orgProfileId, orgProfileId)),
      db
        .select()
        .from(phiTokenVault)
        .where(and(eq(phiTokenVault.orgProfileId, orgProfileId), eq(phiTokenVault.isActive, true))),
    ]);

    const systemIdsWithTokens = new Set(allTokens.map((t) => t.ephiSystemId).filter(Boolean));

    const tokensByDataType: Record<string, number> = {};
    const coveredIdentifiers = new Set<string>();
    let safeHarborCount = 0;
    let expertCount = 0;

    allTokens.forEach((t) => {
      tokensByDataType[t.originalDataType] = (tokensByDataType[t.originalDataType] || 0) + 1;
      coveredIdentifiers.add(t.originalDataType);
      if (t.deidentificationMethod === "safe_harbor") safeHarborCount++;
      else expertCount++;
    });

    const allIdentifierIds = SAFE_HARBOR_18_IDENTIFIERS.map((i) => i.id);
    const identifiersCovered = allIdentifierIds.filter((id) => coveredIdentifiers.has(id));
    const identifiersMissing = allIdentifierIds.filter((id) => !coveredIdentifiers.has(id));

    return {
      totalEphiSystems: allSystems.length,
      systemsWithTokens: systemIdsWithTokens.size,
      coveragePercent:
        allSystems.length > 0
          ? Math.round((systemIdsWithTokens.size / allSystems.length) * 100)
          : 0,
      totalActiveTokens: allTokens.length,
      tokensByDataType,
      tokensByMethod: { safe_harbor: safeHarborCount, expert_determination: expertCount },
      safeHarborCoverage: {
        identifiersCovered,
        identifiersMissing,
        coveragePercent: Math.round((identifiersCovered.length / 18) * 100),
      },
    };
  }
}
