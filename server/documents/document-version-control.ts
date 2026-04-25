/**
 * Document Version Control System for Halogate Legal Documents
 *
 * Tracks versions, acceptances, change history, and user acknowledgments
 * for all legal documentation in the platform.
 *
 * Created: 2026-01-07
 */

import crypto from "crypto";
import { db } from "../db";
import { logger } from "../logger";

/**
 * Document Version Metadata
 */
export interface DocumentVersion {
  id: string;
  documentId: string; // References legal document template ID
  documentName: string;
  version: string; // Semantic versioning: Major.Minor.Patch
  effectiveDate: Date;
  createdDate: Date;
  createdBy: string; // User ID or system
  status: "draft" | "published" | "archived" | "superseded";
  changeType: "major" | "minor" | "patch";
  changeDescription: string;
  previousVersionId?: string;
  requiresReacceptance: boolean; // Major changes require re-acceptance
  notificationSent: boolean;
  notificationDate?: Date;
  content: string; // Full document content at this version
  checksum: string; // SHA-256 hash for integrity verification
}

/**
 * User Acceptance Records
 */
export interface DocumentAcceptance {
  id: string;
  userId: string;
  organizationId?: string;
  documentVersionId: string;
  documentId: string;
  documentName: string;
  version: string;
  acceptanceDate: Date;
  acceptanceMethod: "click_through" | "electronic_signature" | "implicit" | "api";
  ipAddress: string;
  userAgent: string;
  acceptanceContext?: string; // E.g., "account_creation", "annual_reacceptance", "document_update"
  signatureData?: string; // Electronic signature blob if applicable
  verified: boolean;
}

/**
 * Change Log Entry
 */
export interface ChangeLogEntry {
  id: string;
  documentId: string;
  fromVersion: string;
  toVersion: string;
  changeDate: Date;
  changeType: "major" | "minor" | "patch";
  changedSections: string[]; // e.g., ["Section 7.3", "Section 8.2"]
  addedSections: string[];
  removedSections: string[];
  modifiedSections: string[];
  summary: string;
  detailedChanges: string;
  author: string;
  reviewedBy?: string;
  approvedBy?: string;
  approvalDate?: Date;
}

/**
 * Version Control Service
 */
export class DocumentVersionControlService {
  private versions: Map<string, DocumentVersion[]> = new Map();
  private acceptances: DocumentAcceptance[] = [];
  private changeLogs: ChangeLogEntry[] = [];

  /**
   * Create a new document version
   */
  async createVersion(
    documentId: string,
    documentName: string,
    version: string,
    changeType: "major" | "minor" | "patch",
    changeDescription: string,
    content: string,
    createdBy: string,
    requiresReacceptance: boolean = false,
  ): Promise<DocumentVersion> {
    const previousVersion = this.getLatestVersion(documentId);

    const newVersion: DocumentVersion = {
      id: `${documentId}-v${version}-${Date.now()}`,
      documentId,
      documentName,
      version,
      effectiveDate: new Date(),
      createdDate: new Date(),
      createdBy,
      status: "draft",
      changeType,
      changeDescription,
      previousVersionId: previousVersion?.id,
      requiresReacceptance,
      notificationSent: false,
      content,
      checksum: await this.calculateChecksum(content),
    };

    // Store version
    if (!this.versions.has(documentId)) {
      this.versions.set(documentId, []);
    }
    this.versions.get(documentId)!.push(newVersion);

    // Mark previous version as superseded
    if (previousVersion) {
      previousVersion.status = "superseded";
    }

    return newVersion;
  }

  /**
   * Publish a document version (make it active)
   */
  async publishVersion(versionId: string): Promise<void> {
    const version = this.findVersionById(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    version.status = "published";
    version.effectiveDate = new Date();

    // If major change requiring reacceptance, notify users
    if (version.requiresReacceptance) {
      await this.notifyUsersOfChange(version);
    }
  }

  /**
   * Record user acceptance of document version
   */
  async recordAcceptance(
    userId: string,
    organizationId: string | undefined,
    documentVersionId: string,
    acceptanceMethod: DocumentAcceptance["acceptanceMethod"],
    ipAddress: string,
    userAgent: string,
    acceptanceContext?: string,
    signatureData?: string,
  ): Promise<DocumentAcceptance> {
    const version = this.findVersionById(documentVersionId);
    if (!version) {
      throw new Error(`Version ${documentVersionId} not found`);
    }

    const acceptance: DocumentAcceptance = {
      id: `acc-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      userId,
      organizationId,
      documentVersionId: version.id,
      documentId: version.documentId,
      documentName: version.documentName,
      version: version.version,
      acceptanceDate: new Date(),
      acceptanceMethod,
      ipAddress,
      userAgent,
      acceptanceContext,
      signatureData,
      verified: true,
    };

    this.acceptances.push(acceptance);

    logger.info(
      `[Version Control] User ${userId} accepted ${version.documentName} v${version.version}`,
    );

    return acceptance;
  }

  /**
   * Get user's acceptance status for a document
   */
  getUserAcceptanceStatus(
    userId: string,
    documentId: string,
  ): {
    hasAccepted: boolean;
    currentVersion: string | null;
    acceptedVersion: string | null;
    requiresReacceptance: boolean;
    lastAcceptanceDate: Date | null;
  } {
    const currentVersion = this.getLatestPublishedVersion(documentId);
    if (!currentVersion) {
      return {
        hasAccepted: false,
        currentVersion: null,
        acceptedVersion: null,
        requiresReacceptance: false,
        lastAcceptanceDate: null,
      };
    }

    // Find user's most recent acceptance for this document
    const userAcceptances = this.acceptances
      .filter((a) => a.userId === userId && a.documentId === documentId)
      .sort((a, b) => b.acceptanceDate.getTime() - a.acceptanceDate.getTime());

    const latestAcceptance = userAcceptances[0];

    if (!latestAcceptance) {
      return {
        hasAccepted: false,
        currentVersion: currentVersion.version,
        acceptedVersion: null,
        requiresReacceptance: true,
        lastAcceptanceDate: null,
      };
    }

    const hasAcceptedCurrent = latestAcceptance.version === currentVersion.version;
    const requiresReacceptance = !hasAcceptedCurrent && currentVersion.requiresReacceptance;

    return {
      hasAccepted: hasAcceptedCurrent,
      currentVersion: currentVersion.version,
      acceptedVersion: latestAcceptance.version,
      requiresReacceptance,
      lastAcceptanceDate: latestAcceptance.acceptanceDate,
    };
  }

  /**
   * Get all users who need to reaccept a document
   */
  async getUsersRequiringReacceptance(documentId: string): Promise<string[]> {
    const currentVersion = this.getLatestPublishedVersion(documentId);
    if (!currentVersion || !currentVersion.requiresReacceptance) {
      return [];
    }

    // Get all users who have accepted any version of this document
    const uniqueUserIds = [
      ...new Set(this.acceptances.filter((a) => a.documentId === documentId).map((a) => a.userId)),
    ];

    // Filter to those who haven't accepted current version
    return uniqueUserIds.filter((userId) => {
      const status = this.getUserAcceptanceStatus(userId, documentId);
      return status.requiresReacceptance;
    });
  }

  /**
   * Create change log entry
   */
  async createChangeLog(
    documentId: string,
    fromVersion: string,
    toVersion: string,
    changeType: "major" | "minor" | "patch",
    changedSections: string[],
    summary: string,
    detailedChanges: string,
    author: string,
  ): Promise<ChangeLogEntry> {
    const changeLog: ChangeLogEntry = {
      id: `changelog-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      documentId,
      fromVersion,
      toVersion,
      changeDate: new Date(),
      changeType,
      changedSections,
      addedSections: [],
      removedSections: [],
      modifiedSections: changedSections,
      summary,
      detailedChanges,
      author,
    };

    this.changeLogs.push(changeLog);

    return changeLog;
  }

  /**
   * Get change log for a document
   */
  getChangeLog(documentId: string): ChangeLogEntry[] {
    return this.changeLogs
      .filter((log) => log.documentId === documentId)
      .sort((a, b) => b.changeDate.getTime() - a.changeDate.getTime());
  }

  /**
   * Get version history for a document
   */
  getVersionHistory(documentId: string): DocumentVersion[] {
    return (this.versions.get(documentId) || []).sort(
      (a, b) => b.createdDate.getTime() - a.createdDate.getTime(),
    );
  }

  /**
   * Get latest version (any status)
   */
  getLatestVersion(documentId: string): DocumentVersion | undefined {
    const versions = this.versions.get(documentId) || [];
    return versions.sort((a, b) => b.createdDate.getTime() - a.createdDate.getTime())[0];
  }

  /**
   * Get latest published version
   */
  getLatestPublishedVersion(documentId: string): DocumentVersion | undefined {
    const versions = this.versions.get(documentId) || [];
    return versions
      .filter((v) => v.status === "published")
      .sort((a, b) => b.effectiveDate.getTime() - a.effectiveDate.getTime())[0];
  }

  /**
   * Find version by ID
   */
  private findVersionById(versionId: string): DocumentVersion | undefined {
    for (const versions of this.versions.values()) {
      const version = versions.find((v) => v.id === versionId);
      if (version) return version;
    }
    return undefined;
  }

  /**
   * Calculate SHA-256 checksum for content
   */
  private async calculateChecksum(content: string): Promise<string> {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(content);
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    // Fallback for Node.js environment
    const crypto = await import("crypto");
    return crypto.createHash("sha256").update(content).digest("hex");
  }

  /**
   * Notify users of document changes requiring reacceptance
   */
  private async notifyUsersOfChange(version: DocumentVersion): Promise<void> {
    logger.info(
      `[Version Control] Sending notifications for ${version.documentName} v${version.version}`,
    );

    // In production, this would:
    // 1. Query database for all users who need to reaccept
    // 2. Send emails to designated contacts
    // 3. Create in-app notifications
    // 4. Log notification events

    version.notificationSent = true;
    version.notificationDate = new Date();
  }

  /**
   * Generate acceptance certificate (for audit/compliance purposes)
   */
  generateAcceptanceCertificate(acceptanceId: string): string {
    const acceptance = this.acceptances.find((a) => a.id === acceptanceId);
    if (!acceptance) {
      throw new Error(`Acceptance ${acceptanceId} not found`);
    }

    const version = this.findVersionById(acceptance.documentVersionId);
    if (!version) {
      throw new Error(`Version ${acceptance.documentVersionId} not found`);
    }

    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       HALOGATE DOCUMENT ACCEPTANCE CERTIFICATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Document:        ${acceptance.documentName}
Version:         ${acceptance.version}
Document ID:     ${acceptance.documentId}
Checksum:        ${version.checksum}

Accepted By:     User ID ${acceptance.userId}
${acceptance.organizationId ? `Organization:    ${acceptance.organizationId}` : ""}
Acceptance Date: ${acceptance.acceptanceDate.toISOString()}
Method:          ${acceptance.acceptanceMethod}
IP Address:      ${acceptance.ipAddress}
User Agent:      ${acceptance.userAgent}
${acceptance.acceptanceContext ? `Context:         ${acceptance.acceptanceContext}` : ""}

Acceptance ID:   ${acceptance.id}
Certificate ID:  CERT-${acceptance.id}-${Date.now()}

This certificate verifies that the above user accepted the
specified document version on the date indicated. This record
is maintained for audit and compliance purposes.

Generated: ${new Date().toISOString()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }

  /**
   * Audit report: All acceptances for a time period
   */
  getAcceptanceAuditReport(
    startDate: Date,
    endDate: Date,
  ): {
    totalAcceptances: number;
    acceptancesByDocument: Map<string, number>;
    acceptancesByMethod: Map<string, number>;
    acceptancesByUser: Map<string, number>;
    acceptances: DocumentAcceptance[];
  } {
    const acceptances = this.acceptances.filter(
      (a) => a.acceptanceDate >= startDate && a.acceptanceDate <= endDate,
    );

    const byDocument = new Map<string, number>();
    const byMethod = new Map<string, number>();
    const byUser = new Map<string, number>();

    acceptances.forEach((a) => {
      byDocument.set(a.documentName, (byDocument.get(a.documentName) || 0) + 1);
      byMethod.set(a.acceptanceMethod, (byMethod.get(a.acceptanceMethod) || 0) + 1);
      byUser.set(a.userId, (byUser.get(a.userId) || 0) + 1);
    });

    return {
      totalAcceptances: acceptances.length,
      acceptancesByDocument: byDocument,
      acceptancesByMethod: byMethod,
      acceptancesByUser: byUser,
      acceptances,
    };
  }
}

// Export singleton instance
export const versionControl = new DocumentVersionControlService();

/**
 * Example Usage:
 *
 * // Create new version
 * const newVersion = await versionControl.createVersion(
 *   "msa-saas-v1",
 *   "Master Services Agreement",
 *   "2.1.0",
 *   "minor",
 *   "Updated liability caps to be tiered by subscription level",
 *   documentContent,
 *   "admin-user-id",
 *   false // Doesn't require reacceptance for minor change
 * );
 *
 * // Publish version
 * await versionControl.publishVersion(newVersion.id);
 *
 * // Record user acceptance
 * await versionControl.recordAcceptance(
 *   "user-123",
 *   "org-456",
 *   newVersion.id,
 *   "click_through",
 *   "192.168.1.1",
 *   "Mozilla/5.0...",
 *   "account_creation"
 * );
 *
 * // Check if user needs to reaccept
 * const status = versionControl.getUserAcceptanceStatus("user-123", "msa-saas-v1");
 * if (status.requiresReacceptance) {
 *   // Show acceptance modal
 * }
 */
