import { cron } from 'node-cron';
import { AuditLogService } from '../services/auditLogService';
import { db } from '../db';
import { orgProfiles } from '@shared/schema';
import { logger } from '../logger';

/**
 * Integrity Drills - Daily cryptographic verification of audit log hash chains.
 * Ensures that any silent tampering is detected within 24 hours.
 */
export async function runIntegrityDrills() {
  logger.info('[IntegrityDrills] Starting daily hash-chain verification drill...');
  
  const startTime = Date.now();
  let totalChecked = 0;
  let failures = 0;

  try {
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles);
    
    for (const org of orgs) {
      try {
        const report = await AuditLogService.getChainVerificationReport(org.id);
        
        if (report.chainStatus === 'BROKEN') {
          failures++;
          logger.error(`[IntegrityDrills] CRITICAL: Hash chain broken for org ${org.id}`, {
            orgId: org.id,
            brokenAt: report.brokenAt,
            details: report.details
          });
        }
        
        totalChecked++;
      } catch (err: any) {
        logger.error(`[IntegrityDrills] Error checking org ${org.id}: ${err.message}`);
      }
    }

    const duration = Date.now() - startTime;
    logger.info(`[IntegrityDrills] Drill complete. Checked ${totalChecked} organizations. Failures: ${failures}. Duration: ${duration}ms`);
  } catch (err: any) {
    logger.error(`[IntegrityDrills] Fatal error during drill: ${err.message}`);
  }
}

// Run every day at 02:00
// cron.schedule('0 2 * * *', runIntegrityDrills);
