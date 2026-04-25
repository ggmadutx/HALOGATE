import { db } from "../db";
import { eq, and, sql } from "drizzle-orm";
import { auditEnclaves, type InsertAuditEnclave } from "../../shared/schema/enterprise-platform";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { logger } from "../logger";
import { nanoid } from "nanoid";

export class AuditEnclaveService {
  /**
   * Generates an ephemeral "Sovereign Passport" token for a third-party auditor.
   */
  async generatePassport(params: {
    orgProfileId: string;
    auditorName: string;
    scope: string;
    expiryHours?: number;
  }) {
    const { orgProfileId, auditorName, scope, expiryHours = 24 } = params;
    const passportToken = `SP-${nanoid(32)}`;
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiryHours);

    const [enclave] = await db
      .insert(auditEnclaves)
      .values({
        orgProfileId,
        passportToken,
        auditorName,
        scope,
        expiresAt,
      })
      .returning();

    await burnInTelemetryService.logEvent({
      eventName: "sovereign_passport_issued",
      severity: "info",
      message: `Sovereign Passport issued for ${auditorName} with scope: ${scope}`,
      metadata: { enclaveId: enclave.id, scope },
    });

    return {
      enclaveId: enclave.id,
      passportToken,
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Verifies a passport token and records the access heartbeat.
   */
  async verifyAndRecordAccess(token: string) {
    const [enclave] = await db
      .select()
      .from(auditEnclaves)
      .where(eq(auditEnclaves.passportToken, token))
      .limit(1);

    if (!enclave) {
      logger.warn(`[Audit Enclave] Denied access for invalid token: ${token}`);
      return { valid: false };
    }

    if (new Date() > enclave.expiresAt) {
      logger.warn(`[Audit Enclave] Denied access for expired token: ${token}`, {
        enclaveId: enclave.id,
      });
      return { valid: false, reason: "expired" };
    }

    // Record access heartbeat
    await db
      .update(auditEnclaves)
      .set({ lastAccessedAt: new Date() })
      .where(eq(auditEnclaves.id, enclave.id));

    await burnInTelemetryService.logEvent({
      eventName: "sovereign_passport_heartbeat",
      severity: "info",
      metadata: { enclaveId: enclave.id, auditor: enclave.auditorName },
    });

    return {
      valid: true,
      orgProfileId: enclave.orgProfileId,
      auditorName: enclave.auditorName,
    };
  }

  /**
   * Enforced Read-Only Lock for Enclave Sessions.
   * This should be used in middleware to block any non-GET requests.
   */
  async enforceReadOnly(reqMethod: string) {
    if (reqMethod !== "GET") {
      await burnInTelemetryService.logEvent({
        eventName: "sovereign_enclave_violation",
        severity: "critical",
        message: `Unauthorized mutation attempt within Audit Enclave: ${reqMethod}`,
      });
      return false;
    }
    return true;
  }
}

export const auditEnclaveService = new AuditEnclaveService();
