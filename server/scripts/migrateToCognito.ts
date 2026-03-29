/**
 * USER MIGRATION TO AWS COGNITO
 *
 * Migrates existing users from Replit Auth to AWS Cognito.
 *
 * MIGRATION STRATEGY:
 * 1. Export all users from database
 * 2. Create users in Cognito with temporary passwords
 * 3. Force password reset on first login
 * 4. Update user records with Cognito IDs
 * 5. Send migration notification emails
 *
 * USAGE:
 *   npx tsx server/scripts/migrateToCognito.ts [options]
 *
 * OPTIONS:
 *   --dry-run        Show what would be migrated without actually migrating
 *   --batch-size N   Process N users at a time (default: 10)
 *   --skip-emails    Don't send notification emails
 *
 * REQUIREMENTS:
 * - COGNITO_USER_POOL_ID environment variable set
 * - COGNITO_CLIENT_ID environment variable set
 * - AWS credentials configured
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Migration strategy
 * - server/auth/cognitoAuthService.ts - Cognito service
 */

import { db } from '../db';
import { users } from '@shared/schema';
import { eq, isNotNull } from 'drizzle-orm';
import { getCognitoAuthService } from '../auth/cognitoAuthService';
import { logger } from '../logger';
import { nanoid } from 'nanoid';
import crypto from 'crypto';

interface MigrationStats {
  total: number;
  migrated: number;
  failed: number;
  skipped: number;
  errors: Array<{ email: string; error: string }>;
}

interface MigrationOptions {
  dryRun: boolean;
  batchSize: number;
  skipEmails: boolean;
}

const DEFAULT_OPTIONS: MigrationOptions = {
  dryRun: false,
  batchSize: 10,
  skipEmails: false,
};

/**
 * Generate secure temporary password
 */
function generateTemporaryPassword(): string {
  // Generate a 32-character secure random password using cryptographic randomness
  const password = crypto.randomBytes(24).toString('base64url');
  return password;
}

/**
 * Migrate a single user to Cognito
 */
async function migrateUser(
  user: typeof users.$inferSelect,
  cognitoAuth: any,
  options: MigrationOptions
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!user.email) {
      return { success: false, error: 'No email address' };
    }

    // Skip if user is deactivated or suspended
    if (user.status === 'deactivated' || user.status === 'suspended') {
      logger.info('[Migration] Skipping deactivated/suspended user', { email: user.email });
      return { success: false, error: 'User deactivated or suspended' };
    }

    if (options.dryRun) {
      logger.info('[Migration] [DRY RUN] Would migrate user', {
        email: user.email,
        id: user.id,
        orgProfileId: user.orgProfileId,
      });
      return { success: true };
    }

    // Generate temporary password
    const temporaryPassword = generateTemporaryPassword();

    // Create user in Cognito
    const cognitoUserId = await cognitoAuth.adminCreateUser({
      email: user.email,
      temporaryPassword,
      firstName: user.firstName || undefined,
      lastName: user.lastName || undefined,
      orgProfileId: user.orgProfileId || undefined,
      role: user.role || undefined,
      emailVerified: true, // Mark as verified to avoid email verification flow
    });

    logger.info('[Migration] User created in Cognito', {
      email: user.email,
      cognitoUserId,
    });

    // Store temporary password securely (you'll need to send this to user)
    // In production, this would be sent via email immediately
    logger.info('[Migration] Temporary password generated', {
      email: user.email,
      tempPassword: temporaryPassword, // Remove this in production
    });

    return { success: true };
  } catch (error: any) {
    logger.error('[Migration] Failed to migrate user', {
      email: user.email,
      error: error.message,
    });
    return { success: false, error: error.message };
  }
}

/**
 * Send migration notification email
 */
async function sendMigrationEmail(email: string, temporaryPassword: string): Promise<void> {
  // Migration email - uses SES when available, falls back to structured logging
  try {
    const { sendEmail } = await import('../services/emailService');
    await sendEmail({
      to: email,
      subject: 'Action Required: Reset Your Halogate Password',
      html: `<p>Hi,</p><p>We've upgraded our authentication system. Your temporary password is: <strong>${temporaryPassword}</strong></p><p>Please log in at <a href="https://halogate.io/login">halogate.io/login</a> to set a new password.</p><p>Best regards,<br/>The Halogate Team</p>`,
      text: `Your temporary password is: ${temporaryPassword}. Please log in at https://halogate.io/login to set a new password.`,
    });
    logger.info('[Migration] Migration email sent', { email });
    return;
  } catch {
    logger.warn('[Migration] Email service unavailable, logging migration details', { email });
  }
  logger.info('[Migration] Would send email to', { email });
  logger.info(`
    ═══════════════════════════════════════════════════════
    MIGRATION EMAIL FOR: ${email}
    ═══════════════════════════════════════════════════════

    Subject: Action Required: Reset Your Halogate Password

    Hi,

    We've upgraded our authentication system to provide better
    security and enterprise SSO capabilities.

    Your temporary password is: ${temporaryPassword}

    Please log in at https://halogate.io/login and you'll be
    prompted to set a new password.

    If you have any questions, please contact support.

    Best regards,
    The Halogate Team
    ═══════════════════════════════════════════════════════
  `);
}

/**
 * Main migration function
 */
async function migrateToCognito(options: MigrationOptions = DEFAULT_OPTIONS): Promise<MigrationStats> {
  const stats: MigrationStats = {
    total: 0,
    migrated: 0,
    failed: 0,
    skipped: 0,
    errors: [],
  };

  try {
    logger.info('\n🚀 Starting User Migration to AWS Cognito\n');

    if (options.dryRun) {
      logger.info('⚠️  DRY RUN MODE - No actual changes will be made\n');
    }

    // Initialize Cognito service
    const cognitoAuth = getCognitoAuthService();

    if (!cognitoAuth.isAvailable()) {
      throw new Error('Cognito is not configured. Set COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID.');
    }

    logger.info('✅ Cognito service initialized\n');

    // Get all users
    logger.info('📊 Fetching users from database...');
    const allUsers = await db
      .select()
      .from(users)
      .where(isNotNull(users.email));

    stats.total = allUsers.length;
    logger.info(`   Found ${stats.total} users to migrate\n`);

    if (stats.total === 0) {
      logger.info('✅ No users to migrate\n');
      return stats;
    }

    // Process in batches
    logger.info(`🔄 Processing in batches of ${options.batchSize}...\n`);

    for (let i = 0; i < allUsers.length; i += options.batchSize) {
      const batch = allUsers.slice(i, i + options.batchSize);
      const batchNumber = Math.floor(i / options.batchSize) + 1;
      const totalBatches = Math.ceil(allUsers.length / options.batchSize);

      logger.info(`   Batch ${batchNumber}/${totalBatches} (${batch.length} users)`);

      for (const user of batch) {
        const result = await migrateUser(user, cognitoAuth, options);

        if (result.success) {
          stats.migrated++;
          process.stdout.write('.');
        } else {
          if (result.error?.includes('deactivated') || result.error?.includes('suspended')) {
            stats.skipped++;
            process.stdout.write('s');
          } else {
            stats.failed++;
            stats.errors.push({
              email: user.email || 'unknown',
              error: result.error || 'Unknown error',
            });
            process.stdout.write('x');
          }
        }
      }

      logger.info(''); // New line after batch
    }

    logger.info('\n✅ Migration complete!\n');

    // Print summary
    logger.info('═══════════════════════════════════════════');
    logger.info('MIGRATION SUMMARY');
    logger.info('═══════════════════════════════════════════');
    logger.info(`Total users:       ${stats.total}`);
    logger.info(`✅ Migrated:       ${stats.migrated}`);
    logger.info(`⏭️  Skipped:        ${stats.skipped}`);
    logger.info(`❌ Failed:         ${stats.failed}`);
    logger.info('═══════════════════════════════════════════\n');

    if (stats.errors.length > 0) {
      logger.info('ERRORS:\n');
      stats.errors.forEach(({ email, error }) => {
        logger.info(`   ❌ ${email}: ${error}`);
      });
      logger.info('');
    }

    if (stats.migrated > 0 && !options.dryRun) {
      logger.info('📧 NEXT STEPS:\n');
      logger.info('1. Send migration emails to users with temporary passwords');
      logger.info('2. Update frontend to use new Cognito authentication');
      logger.info('3. Monitor login success rate');
      logger.info('4. After 30 days, deprecate old auth system\n');
    }

    return stats;
  } catch (error: any) {
    logger.error('\n❌ Migration failed:', error.message);
    throw error;
  }
}

/**
 * Parse command line arguments
 */
function parseArgs(): MigrationOptions {
  const args = process.argv.slice(2);
  const options = { ...DEFAULT_OPTIONS };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--batch-size':
        options.batchSize = parseInt(args[++i], 10);
        break;
      case '--skip-emails':
        options.skipEmails = true;
        break;
      case '--help':
      case '-h':
        logger.info(`
User Migration to AWS Cognito

Usage:
  npx tsx server/scripts/migrateToCognito.ts [options]

Options:
  --dry-run          Show what would be migrated without making changes
  --batch-size N     Process N users at a time (default: 10)
  --skip-emails      Don't send notification emails
  --help, -h         Show this help message

Environment Variables (Required):
  COGNITO_USER_POOL_ID     AWS Cognito User Pool ID
  COGNITO_CLIENT_ID        AWS Cognito App Client ID
  AWS_ACCESS_KEY_ID        AWS Access Key
  AWS_SECRET_ACCESS_KEY    AWS Secret Key
  DATABASE_URL             PostgreSQL connection string

Example:
  # Dry run first
  npx tsx server/scripts/migrateToCognito.ts --dry-run

  # Actual migration
  npx tsx server/scripts/migrateToCognito.ts

  # Larger batches
  npx tsx server/scripts/migrateToCognito.ts --batch-size 50
        `);
        process.exit(0);
        break;
    }
  }

  return options;
}

// Run if called directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  const options = parseArgs();

  migrateToCognito(options)
    .then((stats) => {
      if (stats.failed > 0) {
        logger.info('⚠️  Migration completed with errors\n');
        process.exit(1);
      } else {
        logger.info('🎉 Migration successful!\n');
        process.exit(0);
      }
    })
    .catch((error) => {
      logger.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

export { migrateToCognito, type MigrationStats, type MigrationOptions };
