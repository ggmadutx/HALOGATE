import { db } from "../db";
import {
  esignRequests,
  esignSignatories,
  esignAuditLog,
  InsertEsignRequest,
  InsertEsignSignatory,
  EsignRequest,
  EsignSignatory,
  EsignAuditLog,
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import crypto from "crypto";

interface SignatureData {
  typedName: string;
  agreedAt: string;
  ipAddress: string;
  userAgent: string;
}

interface SignatoryInput {
  name: string;
  email: string;
  title?: string;
  company?: string;
  role: string;
  signingOrder?: number;
}

interface CreateRequestInput {
  orgProfileId?: string;
  documentType: string;
  documentTemplateId?: string;
  documentName: string;
  documentContent: string;
  customizations?: Record<string, string>;
  signatories: SignatoryInput[];
  expiresInDays?: number;
  createdBy?: string;
}

class EsignatureService {
  private generateDocumentHash(content: string): string {
    return crypto.createHash("sha256").update(content).digest("hex");
  }

  private generateSignatureHash(signatureData: SignatureData, documentHash: string): string {
    // Use only persisted data for deterministic hash generation
    // signatureData.agreedAt is persisted in signatureData column, making verification possible
    const dataToHash = JSON.stringify({
      typedName: signatureData.typedName,
      agreedAt: signatureData.agreedAt, // This timestamp is persisted in signatureData
      documentHash,
    });
    return crypto.createHash("sha256").update(dataToHash).digest("hex");
  }

  // Verify signature integrity by recomputing hash from persisted data
  async verifySignatureIntegrity(
    signatoryId: string,
  ): Promise<{ valid: boolean; error?: string; details?: Record<string, unknown> }> {
    const [signatory] = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.id, signatoryId));

    if (!signatory) {
      return { valid: false, error: "Signatory not found" };
    }

    if (signatory.status !== "signed") {
      return { valid: false, error: "Document not signed" };
    }

    const request = await this.getRequest(signatory.requestId);
    if (!request) {
      return { valid: false, error: "Request not found" };
    }

    const storedSignatureData = signatory.signatureData as SignatureData;
    if (!storedSignatureData || !storedSignatureData.typedName || !storedSignatureData.agreedAt) {
      return { valid: false, error: "Missing signature data" };
    }

    // Recompute hash using persisted data
    const recomputedHash = this.generateSignatureHash(
      storedSignatureData,
      request.documentHash || "",
    );
    const isValid = recomputedHash === signatory.signatureHash;

    return {
      valid: isValid,
      details: {
        storedHash: signatory.signatureHash,
        recomputedHash,
        signedAt: signatory.signedAt,
        signerName: signatory.name,
        signerEmail: signatory.email,
      },
    };
  }

  private generateAccessToken(): string {
    return nanoid(32);
  }

  async createRequest(
    input: CreateRequestInput,
  ): Promise<{ request: EsignRequest; signatories: EsignSignatory[] }> {
    const documentHash = this.generateDocumentHash(input.documentContent);
    const expiresAt = input.expiresInDays
      ? new Date(Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default 30 days

    const [request] = await db
      .insert(esignRequests)
      .values({
        orgProfileId: input.orgProfileId,
        documentType: input.documentType,
        documentTemplateId: input.documentTemplateId,
        documentName: input.documentName,
        documentContent: input.documentContent,
        documentHash,
        status: "pending",
        expiresAt,
        customizations: input.customizations || {},
        createdBy: input.createdBy,
      })
      .returning();

    const signatoryRecords: EsignSignatory[] = [];

    for (const sig of input.signatories) {
      const accessToken = this.generateAccessToken();
      const accessTokenExpiresAt = expiresAt;

      const [signatory] = await db
        .insert(esignSignatories)
        .values({
          requestId: request.id,
          name: sig.name,
          email: sig.email,
          title: sig.title,
          company: sig.company,
          role: sig.role,
          signingOrder: sig.signingOrder || 1,
          status: "pending",
          accessToken,
          accessTokenExpiresAt,
        })
        .returning();

      signatoryRecords.push(signatory);
    }

    await this.logAction(request.id, null, "created", {
      email: input.createdBy,
      name: "System",
      details: { signatoryCount: input.signatories.length },
    }).returning();

    return { request, signatories: signatoryRecords };
  }

  async getRequest(requestId: string): Promise<EsignRequest | null> {
    const [request] = await db.select().from(esignRequests).where(eq(esignRequests.id, requestId));
    return request || null;
  }

  async getRequestWithSignatories(
    requestId: string,
  ): Promise<{ request: EsignRequest; signatories: EsignSignatory[] } | null> {
    const request = await this.getRequest(requestId);
    if (!request) return null;

    const signatories = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.requestId, requestId))
      .orderBy(esignSignatories.signingOrder);

    return { request, signatories };
  }

  async getRequestsByOrg(orgProfileId: string): Promise<EsignRequest[]> {
    return db
      .select()
      .from(esignRequests)
      .where(eq(esignRequests.orgProfileId, orgProfileId))
      .orderBy(desc(esignRequests.createdAt));
  }

  async getAllRequests(): Promise<EsignRequest[]> {
    return db.select().from(esignRequests).orderBy(desc(esignRequests.createdAt));
  }

  async getSignatoryByToken(
    accessToken: string,
  ): Promise<{ signatory: EsignSignatory; request: EsignRequest } | null> {
    const [signatory] = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.accessToken, accessToken));

    if (!signatory) return null;

    const request = await this.getRequest(signatory.requestId);
    if (!request) return null;

    return { signatory, request };
  }

  async signDocument(
    signatoryId: string,
    signatureData: SignatureData,
  ): Promise<{ success: boolean; error?: string; signatory?: EsignSignatory }> {
    const [signatory] = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.id, signatoryId));

    if (!signatory) {
      return { success: false, error: "Signatory not found" };
    }

    if (signatory.status === "signed") {
      return { success: false, error: "Document already signed" };
    }

    const request = await this.getRequest(signatory.requestId);
    if (!request) {
      return { success: false, error: "Request not found" };
    }

    if (request.status === "expired" || request.status === "voided") {
      return { success: false, error: `Document is ${request.status}` };
    }

    if (request.expiresAt && new Date(request.expiresAt) < new Date()) {
      await db
        .update(esignRequests)
        .set({ status: "expired", updatedAt: new Date() })
        .where(eq(esignRequests.id, request.id));
      return { success: false, error: "Signature request has expired" };
    }

    // Validate required signature data fields for verifiable hash
    if (!signatureData.typedName || !signatureData.agreedAt) {
      return { success: false, error: "Missing required signature data (typedName and agreedAt)" };
    }

    const signatureHash = this.generateSignatureHash(signatureData, request.documentHash || "");

    const [updatedSignatory] = await db
      .update(esignSignatories)
      .set({
        status: "signed",
        signedAt: new Date(),
        signatureData: signatureData,
        signatureIp: signatureData.ipAddress,
        signatureUserAgent: signatureData.userAgent,
        signatureHash,
        updatedAt: new Date(),
      })
      .where(eq(esignSignatories.id, signatoryId))
      .returning();

    await this.logAction(request.id, signatoryId, "signed", {
      email: signatory.email,
      name: signatory.name,
      ip: signatureData.ipAddress,
      userAgent: signatureData.userAgent,
      details: { signatureHash },
    });

    await this.updateRequestStatus(request.id);

    return { success: true, signatory: updatedSignatory };
  }

  async declineDocument(
    signatoryId: string,
    reason: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<{ success: boolean; error?: string }> {
    const [signatory] = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.id, signatoryId));

    if (!signatory) {
      return { success: false, error: "Signatory not found" };
    }

    await db
      .update(esignSignatories)
      .set({
        status: "declined",
        declineReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(esignSignatories.id, signatoryId));

    await db
      .update(esignRequests)
      .set({ status: "declined", updatedAt: new Date() })
      .where(eq(esignRequests.id, signatory.requestId));

    await this.logAction(signatory.requestId, signatoryId, "declined", {
      email: signatory.email,
      name: signatory.name,
      ip: ipAddress,
      userAgent,
      details: { reason },
    });

    return { success: true };
  }

  private async updateRequestStatus(requestId: string): Promise<void> {
    const signatories = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.requestId, requestId));

    const signedCount = signatories.filter((s) => s.status === "signed").length;
    const totalCount = signatories.length;

    let newStatus: "pending" | "partially_signed" | "executed" = "pending";

    if (signedCount === totalCount) {
      newStatus = "executed";
    } else if (signedCount > 0) {
      newStatus = "partially_signed";
    }

    await db
      .update(esignRequests)
      .set({
        status: newStatus,
        updatedAt: new Date(),
        completedAt: newStatus === "executed" ? new Date() : null,
      })
      .where(eq(esignRequests.id, requestId));
  }

  async voidRequest(
    requestId: string,
    voidedBy: string,
  ): Promise<{ success: boolean; error?: string }> {
    const request = await this.getRequest(requestId);
    if (!request) {
      return { success: false, error: "Request not found" };
    }

    if (request.status === "executed") {
      return { success: false, error: "Cannot void an executed document" };
    }

    await db
      .update(esignRequests)
      .set({ status: "voided", updatedAt: new Date() })
      .where(eq(esignRequests.id, requestId));

    await this.logAction(requestId, null, "voided", {
      email: voidedBy,
      name: "Admin",
      details: {},
    });

    return { success: true };
  }

  async getAuditLog(requestId: string): Promise<EsignAuditLog[]> {
    return db
      .select()
      .from(esignAuditLog)
      .where(eq(esignAuditLog.requestId, requestId))
      .orderBy(desc(esignAuditLog.timestamp));
  }

  private async logAction(
    requestId: string,
    signatoryId: string | null,
    action: string,
    actor: {
      email?: string;
      name?: string;
      ip?: string;
      userAgent?: string;
      details?: Record<string, unknown>;
    },
  ): Promise<void> {
    await db.insert(esignAuditLog).values({
      requestId,
      signatoryId,
      action,
      actorEmail: actor.email,
      actorName: actor.name,
      actorIp: actor.ip,
      actorUserAgent: actor.userAgent,
      details: actor.details,
    });
  }

  async logView(
    requestId: string,
    signatoryId: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<void> {
    const [signatory] = await db
      .select()
      .from(esignSignatories)
      .where(eq(esignSignatories.id, signatoryId));

    if (signatory) {
      await this.logAction(requestId, signatoryId, "viewed", {
        email: signatory.email,
        name: signatory.name,
        ip: ipAddress,
        userAgent,
      });
    }
  }

  async getStats(): Promise<{
    total: number;
    pending: number;
    executed: number;
    declined: number;
    expired: number;
  }> {
    const requests = await db.select().from(esignRequests);

    return {
      total: requests.length,
      pending: requests.filter((r) => r.status === "pending" || r.status === "partially_signed")
        .length,
      executed: requests.filter((r) => r.status === "executed").length,
      declined: requests.filter((r) => r.status === "declined").length,
      expired: requests.filter((r) => r.status === "expired").length,
    };
  }
}

export const esignatureService = new EsignatureService();
