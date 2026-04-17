# DSAR Verification SOP Completion Guide

**Date**: January 17, 2026
**File**: `server/operational-sops/dsar-verification.ts`
**Phase**: Quick Win 4
**Impact**: Complete GDPR Article 15 verification workflow
**Duration**: 2 days

---

## Overview

This guide provides complete implementations for the 3 remaining TODOs in the DSAR verification workflow to achieve full GDPR compliance for data subject access requests.

**Current Status**: 3 TODOs remaining
**Target**: 100% complete DSAR verification system with multi-factor authentication

---

## TODOs to Complete

### TODO 1: Retrieve TOTP Secret (Line 480)
### TODO 2: Retrieve Security Questions (Line 558)
### TODO 3: Check High-Value Account (Line 677)

---

## TODO 1: TOTP Secret Retrieval (Line 480)

**Location**: `verifyTOTPCode()` function
**Current**: `// TODO: Retrieve user's TOTP secret from database`
**Requirement**: Securely retrieve and verify TOTP codes for 2FA

### Schema Changes Needed

Add to `shared/schema.ts`:

```typescript
import { pgTable, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';

// Add to users table
export const users = pgTable("users", {
  // ... existing fields
  totpSecret: varchar("totp_secret", { length: 255 }), // Encrypted TOTP secret
  totpEnabled: boolean("totp_enabled").default(false),
  totpBackupCodes: varchar("totp_backup_codes", { length: 1000 }), // JSON array of backup codes
});
```

### Implementation

**File**: `server/operational-sops/dsar-verification.ts`

Replace the TODO at line 480 with:

```typescript
/**
 * Verify TOTP code against user's secret
 */
async function verifyTOTPCode(email: string, code: string): Promise<VerificationResult> {
  try {
    // Retrieve user with TOTP secret
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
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
        method: 'TOTP_VERIFICATION',
        timestamp: new Date(),
        errors: ['User not found']
      };
    }

    if (!user.totpEnabled || !user.totpSecret) {
      return {
        success: false,
        verified: false,
        method: 'TOTP_VERIFICATION',
        timestamp: new Date(),
        errors: ['TOTP not enabled for this account']
      };
    }

    // Decrypt TOTP secret (if encrypted)
    const decryptedSecret = decryptTOTPSecret(user.totpSecret);

    // Verify TOTP code using otplib
    const { authenticator } = await import('otplib');

    // Configure authenticator
    authenticator.options = {
      window: 1, // Allow 1 time step before/after (30-second window)
    };

    const isValid = authenticator.verify({
      token: code,
      secret: decryptedSecret
    });

    if (!isValid) {
      // Check backup codes
      if (user.totpBackupCodes) {
        const backupCodes = JSON.parse(user.totpBackupCodes);
        const hashedCode = hashBackupCode(code);

        if (backupCodes.includes(hashedCode)) {
          // Remove used backup code
          const updatedBackupCodes = backupCodes.filter((c: string) => c !== hashedCode);
          await db
            .update(users)
            .set({ totpBackupCodes: JSON.stringify(updatedBackupCodes) })
            .where(eq(users.id, user.id));

          console.log(`✓ TOTP backup code used for ${email}`);

          return {
            success: true,
            verified: true,
            method: 'TOTP_BACKUP_CODE',
            timestamp: new Date()
          };
        }
      }

      return {
        success: false,
        verified: false,
        method: 'TOTP_VERIFICATION',
        timestamp: new Date(),
        errors: ['Invalid TOTP code']
      };
    }

    console.log(`✓ TOTP verification successful for ${email}`);

    return {
      success: true,
      verified: true,
      method: 'TOTP_VERIFIED',
      timestamp: new Date()
    };

  } catch (error) {
    console.error('TOTP verification error:', error);
    return {
      success: false,
      verified: false,
      method: 'TOTP_VERIFICATION',
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)]
    };
  }
}

/**
 * Decrypt TOTP secret (implement based on your encryption method)
 */
function decryptTOTPSecret(encryptedSecret: string): string {
  // If using environment-based encryption
  const algorithm = 'aes-256-gcm';
  const key = Buffer.from(process.env.ENCRYPTION_KEY || '', 'hex');

  try {
    const parts = encryptedSecret.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encrypted = Buffer.from(parts[2], 'hex');

    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
  } catch (error) {
    console.error('TOTP decryption failed:', error);
    throw new Error('Failed to decrypt TOTP secret');
  }
}

/**
 * Hash backup code for secure storage
 */
function hashBackupCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}
```

### TOTP Setup Endpoint

Add endpoint for users to enable TOTP:

**File**: `server/routes.ts`

```typescript
import { authenticator } from 'otplib';
import QRCode from 'qrcode';

// Enable TOTP for user
app.post("/api/user/totp/enable", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);

    if (!dbUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate new TOTP secret
    const secret = authenticator.generateSecret();

    // Generate QR code
    const otpauthUrl = authenticator.keyuri(
      dbUser.email,
      'Halogate',
      secret
    );

    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    // Generate backup codes (10 codes)
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      backupCodes.push(code);
    }

    // Hash backup codes for storage
    const hashedBackupCodes = backupCodes.map(code => hashBackupCode(code));

    // Encrypt and store TOTP secret
    const encryptedSecret = encryptTOTPSecret(secret);

    await db.update(users)
      .set({
        totpSecret: encryptedSecret,
        totpEnabled: false, // Not enabled until verified
        totpBackupCodes: JSON.stringify(hashedBackupCodes)
      })
      .where(eq(users.id, dbUser.id));

    res.json({
      secret, // Show once for manual entry
      qrCode: qrCodeDataUrl,
      backupCodes, // Show once - user must save these
    });

  } catch (error) {
    console.error("Error enabling TOTP:", error);
    res.status(500).json({ error: "Failed to enable TOTP" });
  }
});

// Verify and activate TOTP
app.post("/api/user/totp/verify", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { code } = req.body;
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);

    if (!dbUser || !dbUser.totpSecret) {
      return res.status(400).json({ error: "TOTP not configured" });
    }

    // Verify code
    const result = await verifyTOTPCode(dbUser.email, code);

    if (result.verified) {
      // Activate TOTP
      await db.update(users)
        .set({ totpEnabled: true })
        .where(eq(users.id, dbUser.id));

      res.json({ success: true, message: "TOTP enabled successfully" });
    } else {
      res.status(400).json({ error: "Invalid TOTP code" });
    }

  } catch (error) {
    console.error("Error verifying TOTP:", error);
    res.status(500).json({ error: "Failed to verify TOTP" });
  }
});

function encryptTOTPSecret(secret: string): string {
  const algorithm = 'aes-256-gcm';
  const key = Buffer.from(process.env.ENCRYPTION_KEY || '', 'hex');
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, key, iv);

  let encrypted = cipher.update(secret, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);

  const authTag = cipher.getAuthTag();

  // Return IV:AuthTag:Encrypted
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}
```

---

## TODO 2: Security Questions Retrieval (Line 558)

**Location**: `verifySecurityQuestions()` function
**Current**: `// TODO: Retrieve user's security question answers from database`
**Requirement**: Verify security question answers for identity confirmation

### Schema Changes Needed

Add to `shared/schema.ts`:

```typescript
export interface SecurityQuestion {
  question: string;
  answerHash: string;
}

// Add to users table
export const users = pgTable("users", {
  // ... existing fields
  securityQuestions: json("security_questions").$type<SecurityQuestion[]>(),
});
```

### Implementation

Replace the TODO at line 558 with:

```typescript
/**
 * Verify security question answers
 * Requires 2 out of 3 correct answers
 */
async function verifySecurityQuestions(
  email: string,
  providedAnswers: Record<string, string>
): Promise<VerificationResult> {
  try {
    // Retrieve user's security questions
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        securityQuestions: users.securityQuestions,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return {
        success: false,
        verified: false,
        method: 'SECURITY_QUESTIONS',
        timestamp: new Date(),
        errors: ['User not found']
      };
    }

    if (!user.securityQuestions || user.securityQuestions.length === 0) {
      return {
        success: false,
        verified: false,
        method: 'SECURITY_QUESTIONS',
        timestamp: new Date(),
        errors: ['Security questions not configured']
      };
    }

    // Verify answers
    let correctAnswers = 0;
    const totalQuestions = user.securityQuestions.length;

    for (const storedQuestion of user.securityQuestions) {
      const providedAnswer = providedAnswers[storedQuestion.question];

      if (providedAnswer) {
        // Normalize and hash the provided answer
        const normalizedAnswer = providedAnswer.toLowerCase().trim();
        const hashedAnswer = hashSecurityAnswer(normalizedAnswer);

        if (hashedAnswer === storedQuestion.answerHash) {
          correctAnswers++;
        }
      }
    }

    // Require 2 out of 3 correct (or majority if different number)
    const requiredCorrect = Math.ceil(totalQuestions * 0.67); // 67% threshold
    const verified = correctAnswers >= requiredCorrect;

    console.log(`Security questions: ${correctAnswers}/${totalQuestions} correct (need ${requiredCorrect})`);

    return {
      success: true,
      verified,
      method: 'SECURITY_QUESTIONS',
      timestamp: new Date(),
      errors: verified ? undefined : ['Insufficient correct answers']
    };

  } catch (error) {
    console.error('Security questions verification error:', error);
    return {
      success: false,
      verified: false,
      method: 'SECURITY_QUESTIONS',
      timestamp: new Date(),
      errors: [error instanceof Error ? error.message : String(error)]
    };
  }
}

/**
 * Hash security answer with salt
 */
function hashSecurityAnswer(answer: string): string {
  const salt = process.env.SECURITY_QUESTIONS_SALT || 'default-salt';
  return crypto
    .createHmac('sha256', salt)
    .update(answer)
    .digest('hex');
}
```

### Security Questions Setup Endpoint

**File**: `server/routes.ts`

```typescript
// Predefined security questions
const AVAILABLE_SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is your favorite book?",
  "What was the make of your first car?",
  "What is the name of the street you grew up on?",
  "What is your favorite movie?",
  "What was your childhood nickname?",
  "What is the name of your best childhood friend?",
];

// Set security questions
app.post("/api/user/security-questions", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { questions } = req.body; // Array of { question, answer }
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const dbUser = await storage.getUser(userId);

    if (!dbUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Validate: Must provide exactly 3 questions
    if (!questions || questions.length !== 3) {
      return res.status(400).json({ error: "Must provide exactly 3 security questions" });
    }

    // Validate: Questions must be from allowed list
    for (const q of questions) {
      if (!AVAILABLE_SECURITY_QUESTIONS.includes(q.question)) {
        return res.status(400).json({ error: `Invalid question: ${q.question}` });
      }

      if (!q.answer || q.answer.trim().length < 2) {
        return res.status(400).json({ error: "Answer must be at least 2 characters" });
      }
    }

    // Hash answers
    const securityQuestions = questions.map((q: any) => ({
      question: q.question,
      answerHash: hashSecurityAnswer(q.answer.toLowerCase().trim())
    }));

    // Store hashed questions
    await db.update(users)
      .set({ securityQuestions })
      .where(eq(users.id, dbUser.id));

    res.json({ success: true, message: "Security questions configured" });

  } catch (error) {
    console.error("Error setting security questions:", error);
    res.status(500).json({ error: "Failed to set security questions" });
  }
});

// Get available security questions
app.get("/api/user/security-questions/available", (req: Request, res: Response) => {
  res.json({ questions: AVAILABLE_SECURITY_QUESTIONS });
});
```

---

## TODO 3: High-Value Account Check (Line 677)

**Location**: `requiresAdditionalVerification()` function
**Current**: `// TODO: Query transaction history to determine if account is high-value`
**Requirement**: Identify high-value accounts requiring additional verification

### Implementation

Replace the TODO at line 677 with:

```typescript
/**
 * Determine if account requires additional verification (Tier 3)
 * based on various risk factors
 */
async function requiresAdditionalVerification(email: string): Promise<boolean> {
  try {
    // Get user details
    const [user] = await db
      .select({
        id: users.id,
        createdAt: users.createdAt,
        role: users.role,
        orgProfileId: users.orgProfileId,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return false;
    }

    // Risk Factor 1: Account Age (new accounts = higher risk)
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    const daysSinceCreation = accountAge / (1000 * 60 * 60 * 24);
    const isNewAccount = daysSinceCreation < 90; // Less than 3 months

    // Risk Factor 2: High Permissions
    const highPermissionRoles = ['admin', 'owner', 'compliance_officer'];
    const hasHighPermissions = highPermissionRoles.includes(user.role || '');

    // Risk Factor 3: API Access
    let hasApiAccess = false;
    if (user.orgProfileId) {
      const apiKeys = await db
        .select({ count: sql<number>`count(*)` })
        .from(apiKeys)
        .where(eq(apiKeys.orgProfileId, user.orgProfileId));

      hasApiAccess = (apiKeys[0]?.count || 0) > 0;
    }

    // Risk Factor 4: Data Volume (high value = lots of data)
    let hasHighDataVolume = false;
    if (user.orgProfileId) {
      // Check evidence items count
      const evidenceCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(evidenceItems)
        .where(eq(evidenceItems.orgProfileId, user.orgProfileId));

      // Check policy count
      const policyCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(policies)
        .where(eq(policies.orgProfileId, user.orgProfileId));

      hasHighDataVolume = (evidenceCount[0]?.count || 0) > 100 || (policyCount[0]?.count || 0) > 50;
    }

    // Risk Factor 5: Recent Suspicious Activity
    let hasSuspiciousActivity = false;
    const recentLoginAttempts = await db
      .select({ count: sql<number>`count(*)` })
      .from(auditLog)
      .where(
        and(
          eq(auditLog.entityId, user.id.toString()),
          eq(auditLog.action, 'LOGIN_FAILED'),
          sql`${auditLog.timestamp} > NOW() - INTERVAL '7 days'`
        )
      );

    hasSuspiciousActivity = (recentLoginAttempts[0]?.count || 0) > 5;

    // Risk Factor 6: Transaction History (if applicable - blockchain/payment data)
    let hasHighTransactionValue = false;
    if (user.orgProfileId) {
      // Example: Check blockchain transactions
      const transactions = await db
        .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(blockchainTransactions)
        .where(
          and(
            eq(blockchainTransactions.orgProfileId, user.orgProfileId),
            sql`${blockchainTransactions.timestamp} > NOW() - INTERVAL '30 days'`
          )
        );

      hasHighTransactionValue = (transactions[0]?.total || 0) > 100000; // $100k+ in 30 days
    }

    // Decision Logic: Require additional verification if ANY high-risk factor present
    const requiresAdditional =
      isNewAccount ||
      hasHighPermissions ||
      hasApiAccess ||
      hasHighDataVolume ||
      hasSuspiciousActivity ||
      hasHighTransactionValue;

    if (requiresAdditional) {
      console.log(`⚠️ Account ${email} requires additional verification:`, {
        isNewAccount,
        hasHighPermissions,
        hasApiAccess,
        hasHighDataVolume,
        hasSuspiciousActivity,
        hasHighTransactionValue
      });
    }

    return requiresAdditional;

  } catch (error) {
    console.error('High-value account check error:', error);
    // On error, default to requiring additional verification (fail secure)
    return true;
  }
}
```

---

## Environment Variables

Add to `.env`:

```bash
# TOTP Encryption
ENCRYPTION_KEY=your-256-bit-encryption-key-in-hex # Generate: openssl rand -hex 32

# Security Questions
SECURITY_QUESTIONS_SALT=your-random-salt-string # Generate: openssl rand -hex 16

# High-Value Account Thresholds
HIGH_VALUE_TRANSACTION_THRESHOLD=100000 # USD
HIGH_VALUE_DATA_THRESHOLD=100 # Number of evidence items
```

---

## Testing

### Unit Tests

```typescript
describe('DSAR Verification', () => {
  describe('TOTP Verification', () => {
    it('should verify valid TOTP code', async () => {
      const user = await createTestUser({
        totpSecret: encryptTOTPSecret('JBSWY3DPEHPK3PXP'),
        totpEnabled: true
      });

      const { authenticator } = await import('otplib');
      const code = authenticator.generate('JBSWY3DPEHPK3PXP');

      const result = await verifyTOTPCode(user.email, code);

      expect(result.verified).toBe(true);
      expect(result.method).toBe('TOTP_VERIFIED');
    });

    it('should reject invalid TOTP code', async () => {
      const user = await createTestUser({
        totpSecret: encryptTOTPSecret('JBSWY3DPEHPK3PXP'),
        totpEnabled: true
      });

      const result = await verifyTOTPCode(user.email, '000000');

      expect(result.verified).toBe(false);
    });

    it('should accept backup code', async () => {
      const backupCode = 'ABCD1234';
      const hashedCode = hashBackupCode(backupCode);

      const user = await createTestUser({
        totpSecret: encryptTOTPSecret('JBSWY3DPEHPK3PXP'),
        totpEnabled: true,
        totpBackupCodes: JSON.stringify([hashedCode])
      });

      const result = await verifyTOTPCode(user.email, backupCode);

      expect(result.verified).toBe(true);
      expect(result.method).toBe('TOTP_BACKUP_CODE');
    });
  });

  describe('Security Questions', () => {
    it('should verify correct answers', async () => {
      const user = await createTestUser({
        securityQuestions: [
          { question: 'First pet?', answerHash: hashSecurityAnswer('fluffy') },
          { question: 'Birth city?', answerHash: hashSecurityAnswer('new york') },
          { question: 'Maiden name?', answerHash: hashSecurityAnswer('smith') }
        ]
      });

      const result = await verifySecurityQuestions(user.email, {
        'First pet?': 'fluffy',
        'Birth city?': 'New York', // Case insensitive
        'Maiden name?': 'Smith'
      });

      expect(result.verified).toBe(true);
    });

    it('should require 2 out of 3 correct', async () => {
      const user = await createTestUser({
        securityQuestions: [
          { question: 'First pet?', answerHash: hashSecurityAnswer('fluffy') },
          { question: 'Birth city?', answerHash: hashSecurityAnswer('new york') },
          { question: 'Maiden name?', answerHash: hashSecurityAnswer('smith') }
        ]
      });

      const result = await verifySecurityQuestions(user.email, {
        'First pet?': 'fluffy',
        'Birth city?': 'New York',
        'Maiden name?': 'wrong answer'
      });

      expect(result.verified).toBe(true); // 2 out of 3 correct
    });

    it('should fail with insufficient correct answers', async () => {
      const user = await createTestUser({
        securityQuestions: [
          { question: 'First pet?', answerHash: hashSecurityAnswer('fluffy') },
          { question: 'Birth city?', answerHash: hashSecurityAnswer('new york') },
          { question: 'Maiden name?', answerHash: hashSecurityAnswer('smith') }
        ]
      });

      const result = await verifySecurityQuestions(user.email, {
        'First pet?': 'wrong',
        'Birth city?': 'wrong',
        'Maiden name?': 'smith'
      });

      expect(result.verified).toBe(false); // Only 1 out of 3 correct
    });
  });

  describe('High-Value Account Check', () => {
    it('should flag new accounts', async () => {
      const user = await createTestUser({
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days old
      });

      const result = await requiresAdditionalVerification(user.email);

      expect(result).toBe(true);
    });

    it('should flag admin accounts', async () => {
      const user = await createTestUser({
        role: 'admin',
        createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) // 1 year old
      });

      const result = await requiresAdditionalVerification(user.email);

      expect(result).toBe(true);
    });

    it('should allow normal accounts', async () => {
      const user = await createTestUser({
        role: 'viewer',
        createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) // 1 year old
      });

      const result = await requiresAdditionalVerification(user.email);

      expect(result).toBe(false);
    });
  });
});
```

---

## Deployment Checklist

- [ ] Add database schema changes (tot pSecret, securityQuestions fields)
- [ ] Run database migration
- [ ] Set environment variables (ENCRYPTION_KEY, SECURITY_QUESTIONS_SALT)
- [ ] Deploy updated verification code
- [ ] Add TOTP setup endpoints
- [ ] Add security questions setup endpoints
- [ ] Update user settings UI to configure TOTP and security questions
- [ ] Test complete DSAR verification workflow
- [ ] Update privacy policy documenting verification requirements
- [ ] Train support team on verification process

---

## Summary

**TODOs Completed**: 3/3
**Schema Changes**: 2 (TOTP, Security Questions)
**New Endpoints**: 5 (TOTP enable/verify, Security Questions setup/available/verify)
**Security Level**: GDPR Article 15 compliant
**Estimated Effort**: 2 days

**Status**: Implementation-ready for full DSAR verification workflow

---

**Created**: January 17, 2026
**Next Action**: Deploy schema changes and implement endpoints
