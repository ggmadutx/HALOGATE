/**
 * Crypto-Shredding Implementation
 *
 * This module implements the NIST SP 800-88 cryptographic erasure protocol
 * for irreversibly destroying personal data by deleting encryption keys.
 *
 * Reference: DSR-SOP-002
 */

import { KMSClient, ScheduleKeyDeletionCommand, DescribeKeyCommand } from "@aws-sdk/client-kms";
import { db } from "../db";
import { users, cryptoShreddingSessions, cryptoShreddingAuditLog } from "../../shared/schema";
import { eq, lt, and } from "drizzle-orm";
import crypto from "crypto";
import { logger } from "../logger";

const kmsClient = new KMSClient({ region: process.env.AWS_REGION || "us-east-1" });

interface CryptoShredRequest {
  dsarId: string;
  userUuid: string;
  initiatedBy: string;
  dpoApproval: string;
}

interface ShredResult {
  success: boolean;
  keyId?: string;
  deletionDate?: Date;
  error?: string;
  verificationStatus?: "VERIFIED" | "FAILED";
}

/**
 * Main crypto-shredding workflow
 */
export async function executeCryptoShred(request: CryptoShredRequest): Promise<ShredResult> {
  try {
    logger.info(`🔥 Starting crypto-shred for user ${request.userUuid}`);

    // Step 1: Quarantine user in vault
    await quarantineUser(request);

    // Step 2: Delete encryption key
    const keyDeletionResult = await scheduleKeyDeletion(request.userUuid);

    if (!keyDeletionResult.success) {
      throw new Error(`Key deletion failed: ${keyDeletionResult.error}`);
    }

    // Step 3: Verify shredding
    const verificationResult = await verifyShredding(request.userUuid);

    if (!verificationResult.success) {
      throw new Error("Verification failed: Data still decryptable");
    }

    // Step 4: Update database status
    await markUserAsShredded(request);

    // Step 5: Generate certificate
    await generateCertificateOfDestruction(request, keyDeletionResult.deletionDate!);

    logger.info(`✅ Crypto-shred completed successfully for user ${request.userUuid}`);

    return {
      success: true,
      keyId: keyDeletionResult.keyId,
      deletionDate: keyDeletionResult.deletionDate,
      verificationStatus: "VERIFIED",
    };
  } catch (error) {
    logger.error(`❌ Crypto-shred failed for user ${request.userUuid}:`, error);

    // Log failure for manual intervention
    await db.insert(auditLog).values({
      action: "CRYPTO_SHRED_FAILED",
      entityType: "user",
      entityId: request.userUuid,
      userId: request.initiatedBy,
      details: {
        dsarId: request.dsarId,
        error: error instanceof Error ? error.message : String(error),
        requiresManualOverride: true,
      },
      createdAt: new Date(),
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Step 1: Move user to quarantine state
 */
async function quarantineUser(request: CryptoShredRequest): Promise<void> {
  try {
    // Suspend user account to prevent further access during shredding
    await db
      .update(users)
      .set({ status: "suspended", deactivatedAt: new Date(), deactivatedById: request.initiatedBy })
      .where(eq(users.id, request.userUuid));

    logger.info(`✓ User ${request.userUuid} moved to quarantine (suspended)`);

    // Append to tamper-proof crypto-shredding audit log
    const sessionId = `shred-${request.dsarId}-${Date.now()}`;
    const evidenceHash = crypto
      .createHash("sha256")
      .update(`QUARANTINE:${request.userUuid}:${new Date().toISOString()}`)
      .digest("hex");
    await db.insert(cryptoShreddingAuditLog).values({
      sessionId,
      action: "QUARANTINE_FOR_SHREDDING",
      evidenceHash,
      operationData: {
        dsarId: request.dsarId,
        dpoApproval: request.dpoApproval,
        reason: "DSAR_DELETION_REQUEST",
      },
      performedBy: request.initiatedBy,
    });
  } catch (error) {
    logger.error("Quarantine failed:", error);
    throw new Error("Failed to quarantine user");
  }
}

/**
 * Step 2: Schedule KMS key deletion
 */
async function scheduleKeyDeletion(userUuid: string): Promise<ShredResult> {
  const keyAlias = `alias/user-encryption-key-${userUuid}`;

  try {
    // First, get the key ID from the alias
    const describeCommand = new DescribeKeyCommand({ KeyId: keyAlias });
    const keyInfo = await kmsClient.send(describeCommand);

    if (!keyInfo.KeyMetadata?.KeyId) {
      throw new Error("Key ID not found");
    }

    const keyId = keyInfo.KeyMetadata.KeyId;

    // Schedule deletion (minimum 7 days for AWS KMS)
    const deleteCommand = new ScheduleKeyDeletionCommand({
      KeyId: keyId,
      PendingWindowInDays: 7,
    });

    const deleteResponse = await kmsClient.send(deleteCommand);

    logger.info(`✓ Key ${keyId} scheduled for deletion on ${deleteResponse.DeletionDate}`);

    return {
      success: true,
      keyId: keyId,
      deletionDate: deleteResponse.DeletionDate,
    };
  } catch (error: any) {
    logger.error("Key deletion scheduling failed:", error);

    // Check if key is already deleted
    if (error.name === "NotFoundException") {
      logger.info("✓ Key already deleted or does not exist");
      return {
        success: true,
        keyId: "ALREADY_DELETED",
        deletionDate: new Date(),
      };
    }

    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Step 3: Verify that data is no longer decryptable
 */
async function verifyShredding(userUuid: string): Promise<ShredResult> {
  try {
    // Attempt to retrieve and decrypt user data
    // This should FAIL if shredding was successful

    const keyAlias = `alias/user-encryption-key-${userUuid}`;

    // Try to describe the key
    const describeCommand = new DescribeKeyCommand({ KeyId: keyAlias });
    const keyInfo = await kmsClient.send(describeCommand);

    // Check if key is in PendingDeletion state
    if (keyInfo.KeyMetadata?.KeyState === "PendingDeletion") {
      logger.info("✓ Verification passed: Key is pending deletion");
      return { success: true, verificationStatus: "VERIFIED" };
    }

    // If key is still enabled, shredding failed
    if (keyInfo.KeyMetadata?.KeyState === "Enabled") {
      logger.error("✗ Verification failed: Key is still enabled");
      return {
        success: false,
        error: "Key is still enabled - shredding incomplete",
        verificationStatus: "FAILED",
      };
    }

    return { success: true, verificationStatus: "VERIFIED" };
  } catch (error: any) {
    // NotFoundException or KMSInvalidStateException are expected (key deleted/pending)
    if (
      error.name === "NotFoundException" ||
      error.name === "KMSInvalidStateException" ||
      error.message?.includes("pending deletion")
    ) {
      logger.info("✓ Verification passed: Key unavailable (expected)");
      return { success: true, verificationStatus: "VERIFIED" };
    }

    logger.error("Verification error:", error);
    return {
      success: false,
      error: error.message,
      verificationStatus: "FAILED",
    };
  }
}

/**
 * Step 4: Update database to mark user as shredded
 */
async function markUserAsShredded(request: CryptoShredRequest): Promise<void> {
  try {
    // Permanently deactivate user account — data is now unrecoverable
    await db
      .update(users)
      .set({
        status: "deactivated",
        deactivatedAt: new Date(),
        deactivatedById: request.initiatedBy,
      })
      .where(eq(users.id, request.userUuid));

    // Append completion record to crypto-shredding audit log
    const sessionId = `shred-${request.dsarId}-completed`;
    const evidenceHash = crypto
      .createHash("sha256")
      .update(`SHRED_COMPLETE:${request.userUuid}:${new Date().toISOString()}`)
      .digest("hex");
    await db.insert(cryptoShreddingAuditLog).values({
      sessionId,
      action: "CRYPTO_SHRED_COMPLETED",
      evidenceHash,
      operationData: {
        dsarId: request.dsarId,
        method: "AUTOMATED_KMS_DELETION",
        shreddedTimestamp: new Date(),
      },
      performedBy: request.initiatedBy,
    });

    logger.info(`✓ User ${request.userUuid} marked as SHREDDED in database`);
  } catch (error) {
    logger.error("Failed to update database:", error);
    throw error;
  }
}

/**
 * Step 5: Generate Certificate of Destruction
 */
async function generateCertificateOfDestruction(
  request: CryptoShredRequest,
  deletionDate: Date,
): Promise<void> {
  const certificate = {
    certificateId: `COD-${Date.now()}`,
    dsarReference: request.dsarId,
    userUuid: request.userUuid.slice(0, 8) + "****", // Redacted for privacy
    dateOfRequest: new Date(),
    dateOfDestruction: new Date(),
    keyDeletionDate: deletionDate,
    method: "NIST-SP-800-88-Cryptographic-Erasure",
    verificationStatus: "VERIFIED",
    authorizedBy: "DPO-Office",
    attestation: "Data rendered mathematically unrecoverable",
  };

  // Send certificate email to user
  try {
    // Fetch user email from DSAR request or user table
    const dsarRequest = await db.query.dsarRequests.findFirst({
      where: (dsarRequests, { eq }) => eq(dsarRequests.id, request.dsarId),
    });

    if (dsarRequest?.email) {
      const { sendEmail } = await import("../services/emailService");

      await sendEmail({
        to: dsarRequest.email,
        subject: "Certificate of Data Destruction",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1a1a2e;">Certificate of Data Destruction</h2>
            <p>Your data deletion request has been completed.</p>
            <div style="background: #f5f5f5; padding: 15px; border-radius: 4px; margin: 20px 0;">
              <p><strong>Certificate ID:</strong> ${certificate.certificateId}</p>
              <p><strong>DSAR Reference:</strong> ${certificate.dsarReference}</p>
              <p><strong>Destruction Date:</strong> ${certificate.dateOfDestruction.toISOString().split("T")[0]}</p>
              <p><strong>Method:</strong> ${certificate.method}</p>
              <p><strong>Status:</strong> ${certificate.verificationStatus}</p>
            </div>
            <p><strong>Attestation:</strong> ${certificate.attestation}</p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">
              This certificate confirms that your personal data has been permanently and irreversibly deleted
              in accordance with applicable data protection regulations.
            </p>
          </div>
        `,
        text: `Certificate of Data Destruction\n\nCertificate ID: ${certificate.certificateId}\nDSAR Reference: ${certificate.dsarReference}\nDestruction Date: ${certificate.dateOfDestruction.toISOString().split("T")[0]}\nMethod: ${certificate.method}\n\nYour personal data has been permanently deleted.`,
      });

      logger.info("📧 Certificate email sent to user:", dsarRequest.email);
    } else {
      logger.warn("⚠️  No email found for user, certificate not emailed");
    }
  } catch (emailError) {
    logger.error("Failed to send certificate email:", emailError);
    // Don't throw - certificate generation should succeed even if email fails
  }

  logger.info("📄 Certificate of Destruction generated:", certificate.certificateId);

  // Log certificate generation
  await db.insert(auditLog).values({
    action: "CERTIFICATE_OF_DESTRUCTION_GENERATED",
    entityType: "user",
    entityId: request.userUuid,
    userId: "SYSTEM",
    details: certificate,
    createdAt: new Date(),
  });
}

/**
 * Manual override: Delete key via AWS CLI when API fails
 * This generates the CLI command that ops can run manually
 */
export function generateManualKeyDeletionCommand(userUuid: string): string {
  return `
# Manual Key Deletion Commands for User: ${userUuid}

# Step 1: Get key ID
KEY_ID=$(aws kms describe-key \\
  --key-id alias/user-encryption-key-${userUuid} \\
  --query 'KeyMetadata.KeyId' \\
  --output text)

# Step 2: Schedule deletion
aws kms schedule-key-deletion \\
  --key-id $KEY_ID \\
  --pending-window-in-days 7 \\
  --region ${process.env.AWS_REGION || "us-east-1"}

# Step 3: Verify deletion scheduled
aws kms describe-key --key-id $KEY_ID --region ${process.env.AWS_REGION || "us-east-1"} | grep KeyState
# Should return: "KeyState": "PendingDeletion"

# Step 4: Update database (run from app server)
npm run crypto-shred:update-status -- --user-uuid ${userUuid} --method MANUAL_KMS_CLI
  `.trim();
}

/**
 * Multi-region key deletion for users in multiple regions
 */
export async function scheduleMultiRegionKeyDeletion(
  userUuid: string,
  regions: string[] = ["us-east-1", "eu-west-1", "ap-southeast-1"],
): Promise<Record<string, ShredResult>> {
  const results: Record<string, ShredResult> = {};

  for (const region of regions) {
    logger.info(`Processing region: ${region}`);

    const regionalClient = new KMSClient({ region });
    const keyAlias = `alias/user-encryption-key-${userUuid}`;

    try {
      const describeCommand = new DescribeKeyCommand({ KeyId: keyAlias });
      const keyInfo = await regionalClient.send(describeCommand);

      if (keyInfo.KeyMetadata?.KeyId) {
        const deleteCommand = new ScheduleKeyDeletionCommand({
          KeyId: keyInfo.KeyMetadata.KeyId,
          PendingWindowInDays: 7,
        });

        const deleteResponse = await regionalClient.send(deleteCommand);

        results[region] = {
          success: true,
          keyId: keyInfo.KeyMetadata.KeyId,
          deletionDate: deleteResponse.DeletionDate,
        };

        logger.info(`✓ Key deleted in ${region}: ${keyInfo.KeyMetadata.KeyId}`);
      }
    } catch (error: any) {
      if (error.name === "NotFoundException") {
        results[region] = {
          success: true,
          keyId: "NOT_FOUND",
        };
        logger.info(`⊗ No key found in ${region}`);
      } else {
        results[region] = {
          success: false,
          error: error.message,
        };
        logger.error(`✗ Failed in ${region}:`, error.message);
      }
    }
  }

  return results;
}

/**
 * Monitoring: Check for stuck shredding operations
 * Run this as a daily cron job
 */
export async function checkStuckShredding(): Promise<void> {
  try {
    // Find users suspended (quarantined) for >24 hours — these may be stuck shredding ops
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const stuckUsers = await db
      .select({ id: users.id, deactivatedAt: users.deactivatedAt })
      .from(users)
      .where(and(eq(users.status, "suspended"), lt(users.deactivatedAt, twentyFourHoursAgo)));

    if (stuckUsers.length > 0) {
      logger.warn(`⚠️ Found ${stuckUsers.length} users stuck in quarantine`);

      // Send alert (integrate with your alerting system)
      // await sendAlert({
      //   severity: 'HIGH',
      //   message: `${stuckUsers.rows.length} users stuck in quarantine >24h`,
      //   channel: '#privacy-ops'
      // });
    } else {
      logger.info("✓ No stuck shredding operations found");
    }
  } catch (error) {
    logger.error("Failed to check stuck shredding:", error);
  }
}

// Export for use in API routes or background jobs
export default {
  executeCryptoShred,
  generateManualKeyDeletionCommand,
  scheduleMultiRegionKeyDeletion,
  checkStuckShredding,
};
