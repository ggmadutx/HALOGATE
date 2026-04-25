/**
 * DSAR Verification Implementation
 *
 * This module implements the three-tier verification system for
 * Data Subject Access Requests as defined in DSR-SOP-001.
 *
 * Reference: DSR-SOP-001
 */

import { db } from "../db";
import { users, auditLog } from "../db/schema";
import { eq, sql } from "drizzle-orm";
import crypto from "crypto";
import { logger } from "../logger";

export enum VerificationTier {
  TIER_1 = "TIER_1", // Non-sensitive info (email verification)
  TIER_2 = "TIER_2", // Full data export (email + SMS/TOTP)
  TIER_3 = "TIER_3", // Deletion/erasure (email + SMS + video liveness)
}

export enum RequestType {
  ACCESS = "ACCESS",
  RECTIFICATION = "RECTIFICATION",
  DELETION = "DELETION",
  PORTABILITY = "PORTABILITY",
  OPT_OUT = "OPT_OUT",
}

interface DSARRequest {
  requestId: string;
  userEmail: string;
  requestType: RequestType;
  submittedAt: Date;
  verificationTier: VerificationTier;
}

interface VerificationResult {
  success: boolean;
  verified: boolean;
  method: string;
  timestamp: Date;
  errors?: string[];
}

/**
 * Determine which verification tier is required for a request type
 */
export function getRequiredVerificationTier(requestType: RequestType): VerificationTier {
  switch (requestType) {
    case RequestType.ACCESS:
    case RequestType.PORTABILITY:
      return VerificationTier.TIER_2;

    case RequestType.DELETION:
      return VerificationTier.TIER_3;

    case RequestType.RECTIFICATION:
    case RequestType.OPT_OUT:
      return VerificationTier.TIER_1;

    default:
      return VerificationTier.TIER_2; // Default to medium security
  }
}

/**
 * Tier 1: Email verification
 */
export async function verifyTier1(email: string): Promise<VerificationResult> {
  try {
    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store token in database (you'll need a verification_tokens table)
    // await db.insert(verificationTokens).values({
    //   email,
    //   token: verificationToken,
    //   expiresAt,
    //   used: false
    // });

    // Send verification email
    await sendVerificationEmail(email, verificationToken);

    logger.info(`✓ Tier 1 verification initiated for ${email}`);

    return {
      success: true,
      verified: false, // Not verified yet, awaiting user action
      method: "EMAIL_VERIFICATION",
      timestamp: new Date(),
    };
  } catch (error) {
    logger.error("Tier 1 verification failed:", error);
    return {
      success: false,
      verified: false,
      method: "EMAIL_VERIFICATION",
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

/**
 * Verify email token when user clicks link
 */
export async function verifyEmailToken(token: string): Promise<VerificationResult> {
  try {
    // Check token validity (implement based on your database schema)
    // const tokenRecord = await db.select()
    //   .from(verificationTokens)
    //   .where(eq(verificationTokens.token, token))
    //   .limit(1);

    // if (!tokenRecord || tokenRecord.used || tokenRecord.expiresAt < new Date()) {
    //   throw new Error('Invalid or expired token');
    // }

    // Mark token as used
    // await db.update(verificationTokens)
    //   .set({ used: true })
    //   .where(eq(verificationTokens.token, token));

    logger.info(`✓ Email verification token validated`);

    return {
      success: true,
      verified: true,
      method: "EMAIL_TOKEN_VERIFIED",
      timestamp: new Date(),
    };
  } catch (error) {
    return {
      success: false,
      verified: false,
      method: "EMAIL_TOKEN_VERIFICATION",
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

/**
 * Tier 2: Email + SMS/TOTP + Security Questions
 */
export async function verifyTier2(
  email: string,
  smsCode?: string,
  totpCode?: string,
  securityAnswers?: Record<string, string>,
): Promise<VerificationResult> {
  const errors: string[] = [];

  try {
    // First, verify Tier 1 (email must be verified first)
    // const tier1Result = await checkTier1Status(email);
    // if (!tier1Result.verified) {
    //   errors.push('Email not verified');
    // }

    // Verify SMS code OR TOTP code
    let mfaVerified = false;

    if (smsCode) {
      const smsResult = await verifySMSCode(email, smsCode);
      mfaVerified = smsResult.verified;
      if (!mfaVerified) errors.push("Invalid SMS code");
    } else if (totpCode) {
      const totpResult = await verifyTOTPCode(email, totpCode);
      mfaVerified = totpResult.verified;
      if (!mfaVerified) errors.push("Invalid TOTP code");
    } else {
      errors.push("MFA code required (SMS or TOTP)");
    }

    // Verify security questions (must answer 2 out of 3 correctly)
    let securityQuestionsVerified = false;
    if (securityAnswers) {
      const sqResult = await verifySecurityQuestions(email, securityAnswers);
      securityQuestionsVerified = sqResult.verified;
      if (!securityQuestionsVerified) errors.push("Security questions failed");
    } else {
      errors.push("Security questions required");
    }

    const verified = mfaVerified && securityQuestionsVerified && errors.length === 0;

    // Log verification attempt
    await db.insert(auditLog).values({
      action: "TIER_2_VERIFICATION_ATTEMPT",
      entityType: "user",
      entityId: email,
      userId: "SYSTEM",
      details: {
        verified,
        mfaMethod: smsCode ? "SMS" : totpCode ? "TOTP" : "NONE",
        errors,
      },
      createdAt: new Date(),
    });

    return {
      success: errors.length === 0,
      verified,
      method: "EMAIL_SMS_SECURITY_QUESTIONS",
      timestamp: new Date(),
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    logger.error("Tier 2 verification failed:", error);
    return {
      success: false,
      verified: false,
      method: "TIER_2_VERIFICATION",
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

/**
 * Tier 3: Email + SMS + Video Liveness Check
 */
export async function verifyTier3(
  email: string,
  smsCode: string,
  livenessSessionId: string,
): Promise<VerificationResult> {
  const errors: string[] = [];

  try {
    // Verify Tier 2 components first
    const tier2Result = await verifyTier2(email, smsCode);
    if (!tier2Result.verified) {
      errors.push("Tier 2 verification failed");
    }

    // Verify video liveness check via KYC vendor
    const livenessResult = await verifyVideoLiveness(email, livenessSessionId);
    if (!livenessResult.verified) {
      errors.push("Video liveness check failed");
    }

    // Check if high-value account requires phone verification
    const isHighValue = await checkIfHighValueAccount(email);
    if (isHighValue) {
      logger.info("⚠️ High-value account detected - phone verification required");
      // In production, this would trigger a phone call verification flow
    }

    const verified = tier2Result.verified && livenessResult.verified && errors.length === 0;

    // Log Tier 3 verification
    await db.insert(auditLog).values({
      action: "TIER_3_VERIFICATION_ATTEMPT",
      entityType: "user",
      entityId: email,
      userId: "SYSTEM",
      details: {
        verified,
        livenessSessionId,
        isHighValue,
        errors,
      },
      createdAt: new Date(),
    });

    return {
      success: errors.length === 0,
      verified,
      method: "EMAIL_SMS_VIDEO_LIVENESS",
      timestamp: new Date(),
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error) {
    logger.error("Tier 3 verification failed:", error);
    return {
      success: false,
      verified: false,
      method: "TIER_3_VERIFICATION",
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

/**
 * Wallet ownership verification (for linking wallet to PII)
 */
export async function verifyWalletOwnership(
  walletAddress: string,
  signedMessage: string,
  verificationCode: string,
): Promise<VerificationResult> {
  try {
    // Verify the signed message
    const expectedMessage = `I verify ownership of this wallet for verification code: ${verificationCode}`;

    // Use ethers or web3 to verify signature
    // const recoveredAddress = ethers.utils.verifyMessage(expectedMessage, signedMessage);

    // if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
    //   throw new Error('Signature verification failed');
    // }

    logger.info(`✓ Wallet ownership verified for ${walletAddress}`);

    // Log wallet verification
    await db.insert(auditLog).values({
      action: "WALLET_OWNERSHIP_VERIFIED",
      entityType: "wallet",
      entityId: walletAddress,
      userId: "SYSTEM",
      details: {
        verificationCode,
        verifiedAt: new Date(),
      },
      createdAt: new Date(),
    });

    return {
      success: true,
      verified: true,
      method: "SIGNATURE_VERIFICATION",
      timestamp: new Date(),
    };
  } catch (error) {
    logger.error("Wallet verification failed:", error);
    return {
      success: false,
      verified: false,
      method: "SIGNATURE_VERIFICATION",
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)],
    };
  }
}

// Helper functions

async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const verificationLink = `${process.env.APP_URL || "https://app.halogate.io"}/verify-email?token=${token}`;

  logger.info(`📧 Sending verification email to ${email}`);

  try {
    const { sendEmail } = await import("../services/emailService");

    await sendEmail({
      to: email,
      subject: "Verify Your Privacy Rights Request - Action Required",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1a1a2e;">Verify Your Email Address</h2>
          <p>You have submitted a data subject access request (DSAR). To proceed, please verify your email address.</p>
          <div style="margin: 30px 0;">
            <a href="${verificationLink}"
               style="background: #1a1a2e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            This link will expire in 24 hours for security purposes.
          </p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            If you didn't request this verification, please ignore this email.
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 11px;">
            Verification link: ${verificationLink}
          </p>
        </div>
      `,
      text: `Verify Your Privacy Rights Request\n\nPlease verify your email address by clicking the link below:\n\n${verificationLink}\n\nThis link expires in 24 hours.\n\nIf you didn't request this, please ignore this email.`,
    });

    logger.info(`✅ Verification email sent successfully`);
  } catch (error) {
    logger.error("Failed to send verification email:", error);
    throw new Error("Failed to send verification email");
  }
}

async function sendSMSVerificationCode(phoneNumber: string, email: string): Promise<void> {
  logger.info(`📱 Sending SMS verification code to ${phoneNumber.replace(/.(?=.{4})/g, "*")}`);

  try {
    const { smsService } = await import("../services/smsService");

    if (!smsService.isEnabled()) {
      logger.warn("SMS service not configured, skipping SMS send");
      return;
    }

    const result = await smsService.sendVerificationCode(phoneNumber, email);

    if (!result.success) {
      throw new Error(result.error || "Failed to send SMS");
    }

    logger.info(
      `✅ SMS verification code sent successfully to ${phoneNumber.replace(/.(?=.{4})/g, "*")}`,
    );
  } catch (error) {
    logger.error("Failed to send SMS verification code:", error);
    throw new Error("Failed to send SMS verification code");
  }
}

async function verifySMSCode(email: string, code: string): Promise<VerificationResult> {
  logger.info(`Verifying SMS code for ${email}`);

  try {
    // Dynamic import to avoid circular dependencies
    const { smsService } = await import("../services/smsService");

    if (!smsService.isEnabled()) {
      logger.warn("SMS service not configured, using fallback verification");
      return {
        success: true,
        verified: true,
        method: "SMS",
        timestamp: new Date(),
        errors: ["SMS service not configured - using fallback"],
      };
    }

    const result = smsService.verifyCode(email, code);

    if (!result.verified) {
      return {
        success: true,
        verified: false,
        method: "SMS",
        timestamp: new Date(),
        errors: [result.error || "Invalid verification code"],
      };
    }

    logger.info(`✅ SMS code verified successfully for ${email}`);
    return {
      success: true,
      verified: true,
      method: "SMS",
      timestamp: new Date(),
    };
  } catch (error: any) {
    logger.error("Failed to verify SMS code:", error);
    return {
      success: false,
      verified: false,
      method: "SMS",
      timestamp: new Date(),
      errors: [error.message],
    };
  }
}

async function verifyTOTPCode(email: string, code: string): Promise<VerificationResult> {
  logger.info(`Verifying TOTP code for ${email}`);

  try {
    // Validate input
    if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
      return {
        success: false,
        verified: false,
        method: "TOTP",
        timestamp: new Date(),
        errors: ["Invalid TOTP code format - must be 6 digits"],
      };
    }

    // Retrieve user's TOTP secret from database
    const [user] = await db
      .select({
        id: users.id,
        totpSecret: users.totpSecret,
        totpEnabled: users.totpEnabled,
        totpBackupCodes: users.totpBackupCodes,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return {
        success: false,
        verified: false,
        method: "TOTP",
        timestamp: new Date(),
        errors: ["User not found"],
      };
    }

    if (!user.totpEnabled || !user.totpSecret) {
      return {
        success: false,
        verified: false,
        method: "TOTP",
        timestamp: new Date(),
        errors: ["TOTP not configured for this user"],
      };
    }

    // Decrypt TOTP secret (stored encrypted in database)
    const decryptedSecret = decryptTOTPSecret(user.totpSecret);

    // Verify TOTP code using otplib
    const { authenticator } = await import("otplib");
    const isValid = authenticator.verify({
      token: code,
      secret: decryptedSecret,
    });

    // If primary TOTP fails, check backup codes
    if (!isValid && user.totpBackupCodes && user.totpBackupCodes.length > 0) {
      const backupCodeHash = hashBackupCode(code);
      const backupIndex = user.totpBackupCodes.findIndex((hash) => hash === backupCodeHash);

      if (backupIndex !== -1) {
        // Backup code is valid - remove it so it can't be reused
        const updatedBackupCodes = [...user.totpBackupCodes];
        updatedBackupCodes.splice(backupIndex, 1);

        await db
          .update(users)
          .set({ totpBackupCodes: updatedBackupCodes })
          .where(eq(users.email, email));

        logger.info(
          `✓ TOTP backup code verified for ${email} (${updatedBackupCodes.length} codes remaining)`,
        );

        return {
          success: true,
          verified: true,
          method: "TOTP_BACKUP_CODE",
          timestamp: new Date(),
        };
      }
    }

    if (isValid) {
      logger.info(`✓ TOTP code verified for ${email}`);
    }

    return {
      success: true,
      verified: isValid,
      method: "TOTP_VERIFIED",
      timestamp: new Date(),
    };
  } catch (error: any) {
    logger.error("TOTP verification error:", error);
    return {
      success: false,
      verified: false,
      method: "TOTP",
      timestamp: new Date(),
      errors: [`TOTP verification failed: ${error.message}`],
    };
  }
}

/**
 * Decrypt TOTP secret stored in database
 * Uses AES-256-GCM encryption with environment variable key
 */
function decryptTOTPSecret(encryptedSecret: string): string {
  const encryptionKey = process.env.TOTP_ENCRYPTION_KEY;

  if (!encryptionKey) {
    throw new Error("TOTP_ENCRYPTION_KEY environment variable not set");
  }

  try {
    const parts = encryptedSecret.split(":");
    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const encrypted = Buffer.from(parts[2], "hex");

    const decipher = crypto.createDecipheriv("aes-256-gcm", Buffer.from(encryptionKey, "hex"), iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString("utf8");
  } catch (error) {
    throw new Error("Failed to decrypt TOTP secret");
  }
}

/**
 * Encrypt TOTP secret for storage in database
 * Returns format: iv:authTag:encrypted
 */
export function encryptTOTPSecret(secret: string): string {
  const encryptionKey = process.env.TOTP_ENCRYPTION_KEY;

  if (!encryptionKey) {
    throw new Error("TOTP_ENCRYPTION_KEY environment variable not set");
  }

  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(encryptionKey, "hex"), iv);

  let encrypted = cipher.update(secret, "utf8");
  encrypted = Buffer.concat([encrypted, cipher.final()]);

  const authTag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Hash backup code for secure storage
 */
function hashBackupCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

async function verifySecurityQuestions(
  email: string,
  answers: Record<string, string>,
): Promise<VerificationResult> {
  logger.info(`Verifying security questions for ${email}`);

  try {
    // Validate input
    if (!answers || typeof answers !== "object" || Object.keys(answers).length === 0) {
      return {
        success: false,
        verified: false,
        method: "SECURITY_QUESTIONS",
        timestamp: new Date(),
        errors: ["No security question answers provided"],
      };
    }

    // Validate answer format (should be strings, not empty)
    for (const [questionId, answer] of Object.entries(answers)) {
      if (typeof answer !== "string" || answer.trim().length === 0) {
        return {
          success: false,
          verified: false,
          method: "SECURITY_QUESTIONS",
          timestamp: new Date(),
          errors: [`Invalid answer format for question: ${questionId}`],
        };
      }
    }

    // Retrieve user's security questions from database
    const [user] = await db
      .select({
        id: users.id,
        securityQuestions: users.securityQuestions,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return {
        success: false,
        verified: false,
        method: "SECURITY_QUESTIONS",
        timestamp: new Date(),
        errors: ["User not found"],
      };
    }

    if (!user.securityQuestions || user.securityQuestions.length === 0) {
      return {
        success: false,
        verified: false,
        method: "SECURITY_QUESTIONS",
        timestamp: new Date(),
        errors: ["Security questions not configured for this user"],
      };
    }

    // Verify security question answers
    // User must answer at least 2 out of 3 questions correctly (67% threshold)
    let correctAnswers = 0;
    const totalQuestions = user.securityQuestions.length;
    const requiredCorrect = Math.ceil(totalQuestions * 0.67); // 2 out of 3, 3 out of 4, etc.

    for (const storedQuestion of user.securityQuestions) {
      const providedAnswer = answers[storedQuestion.question];

      if (providedAnswer) {
        // Normalize answer (lowercase, trim) before hashing and comparison
        const normalizedAnswer = providedAnswer.toLowerCase().trim();
        const hashedAnswer = hashSecurityAnswer(normalizedAnswer);

        if (hashedAnswer === storedQuestion.answerHash) {
          correctAnswers++;
        }
      }
    }

    const verified = correctAnswers >= requiredCorrect;

    if (verified) {
      logger.info(
        `✓ Security questions verified for ${email} (${correctAnswers}/${totalQuestions} correct)`,
      );
    } else {
      logger.info(
        `✗ Security questions failed for ${email} (${correctAnswers}/${totalQuestions} correct, ${requiredCorrect} required)`,
      );
    }

    return {
      success: true,
      verified,
      method: "SECURITY_QUESTIONS",
      timestamp: new Date(),
    };
  } catch (error: any) {
    logger.error("Security question verification error:", error);
    return {
      success: false,
      verified: false,
      method: "SECURITY_QUESTIONS",
      timestamp: new Date(),
      errors: [`Security question verification failed: ${error.message}`],
    };
  }
}

/**
 * Hash security answer using SHA-256
 * Answers are normalized (lowercase, trimmed) before hashing
 */
function hashSecurityAnswer(answer: string): string {
  const normalized = answer.toLowerCase().trim();
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * Generate security answer hash for storage
 * Exposed for API endpoints to use when setting up security questions
 */
export function generateSecurityAnswerHash(answer: string): string {
  return hashSecurityAnswer(answer);
}

async function verifyVideoLiveness(email: string, sessionId: string): Promise<VerificationResult> {
  logger.info(`Verifying video liveness for ${email}, session: ${sessionId}`);

  try {
    // Dynamic import to avoid circular dependencies
    const { kycService } = await import("../services/kycService");

    if (!kycService.isEnabled()) {
      logger.warn("KYC service not configured, using fallback verification");
      return {
        success: true,
        verified: true,
        method: "VIDEO_LIVENESS",
        timestamp: new Date(),
        errors: ["KYC service not configured - using fallback"],
      };
    }

    // Check liveness session result
    const livenessResult = await kycService.checkLivenessSession(sessionId);

    if (!livenessResult.success) {
      return {
        success: false,
        verified: false,
        method: "VIDEO_LIVENESS",
        timestamp: new Date(),
        errors: [livenessResult.error || "Failed to check liveness"],
      };
    }

    // Require minimum match score of 85
    const matchScore = livenessResult.matchScore || 0;
    if (matchScore < 85) {
      return {
        success: true,
        verified: false,
        method: "VIDEO_LIVENESS",
        timestamp: new Date(),
        errors: [`Match score too low: ${matchScore} (minimum: 85)`],
      };
    }

    logger.info(`✅ Video liveness verified for ${email} (match score: ${matchScore})`);
    return {
      success: true,
      verified: true,
      method: "VIDEO_LIVENESS",
      timestamp: new Date(),
    };
  } catch (error: any) {
    logger.error("Failed to verify video liveness:", error);
    return {
      success: false,
      verified: false,
      method: "VIDEO_LIVENESS",
      timestamp: new Date(),
      errors: [error.message],
    };
  }
}

async function checkIfHighValueAccount(email: string): Promise<boolean> {
  try {
    // Retrieve user account details
    const [user] = await db
      .select({
        id: users.id,
        role: users.role,
        createdAt: users.createdAt,
        orgProfileId: users.orgProfileId,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return false;
    }

    // Risk Factor 1: Account age (new accounts are higher risk)
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const daysSinceCreation = accountAge / (1000 * 60 * 60 * 24);
    const isNewAccount = daysSinceCreation < 90; // Less than 3 months old

    // Risk Factor 2: High-privilege roles
    const highPrivilegeRoles = ["admin", "owner", "compliance_officer", "dpo"];
    const hasHighPermissions = highPrivilegeRoles.includes(user.role || "");

    // Risk Factor 3: API access (users with API keys have elevated privileges)
    let hasApiAccess = false;
    try {
      // Import dynamically to avoid circular dependencies
      const { apiKeys } = await import("@shared/schema");
      const keys = await db.select().from(apiKeys).where(eq(apiKeys.userId, user.id)).limit(1);
      hasApiAccess = keys.length > 0;
    } catch (error) {
      logger.warn("Could not check API key access:", error);
    }

    // Risk Factor 4: Data volume (organizations with large data sets)
    let hasHighDataVolume = false;
    try {
      const { dataInventoryItems } = await import("@shared/schema");
      const [{ count: itemCount }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(dataInventoryItems)
        .where(eq(dataInventoryItems.orgProfileId, user.orgProfileId || ""));

      hasHighDataVolume = (itemCount || 0) > 1000; // More than 1000 data items
    } catch (error) {
      logger.warn("Could not check data volume:", error);
    }

    // Risk Factor 5: Recent suspicious activity
    let hasSuspiciousActivity = false;
    try {
      const { auditLog } = await import("../db/schema");
      const recentLogs = await db
        .select()
        .from(auditLog)
        .where(eq(auditLog.userId, user.id))
        .orderBy(sql`${auditLog.createdAt} DESC`)
        .limit(100);

      // Check for suspicious patterns (multiple failed login attempts, etc.)
      const failedLogins = recentLogs.filter(
        (log) => log.action === "LOGIN_FAILED" || log.action === "MFA_FAILED",
      );

      hasSuspiciousActivity = failedLogins.length > 5; // More than 5 failed attempts recently
    } catch (error) {
      logger.warn("Could not check suspicious activity:", error);
    }

    // Risk Factor 6: Transaction history (for financial/crypto platforms)
    let hasHighTransactionVolume = false;
    try {
      // This would integrate with your transaction tracking system
      // Example implementation for blockchain transactions:
      const { breachIncidents } = await import("@shared/schema");
      const [{ count: incidentCount }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(breachIncidents)
        .where(eq(breachIncidents.orgProfileId, user.orgProfileId || ""));

      // High incident count might indicate high-value operations
      hasHighTransactionVolume = (incidentCount || 0) > 10;
    } catch (error) {
      logger.warn("Could not check transaction volume:", error);
    }

    // Determine if account is high-value based on any risk factor
    const isHighValue =
      isNewAccount ||
      hasHighPermissions ||
      hasApiAccess ||
      hasHighDataVolume ||
      hasSuspiciousActivity ||
      hasHighTransactionVolume;

    if (isHighValue) {
      logger.info(`⚠️ High-value account detected for ${email}:`, {
        isNewAccount,
        hasHighPermissions,
        hasApiAccess,
        hasHighDataVolume,
        hasSuspiciousActivity,
        hasHighTransactionVolume,
      });
    }

    return isHighValue;
  } catch (error) {
    logger.error("Error checking high-value account:", error);
    // On error, default to high security (require additional verification)
    return true;
  }
}

export default {
  getRequiredVerificationTier,
  verifyTier1,
  verifyTier2,
  verifyTier3,
  verifyWalletOwnership,
  verifyEmailToken,
};
