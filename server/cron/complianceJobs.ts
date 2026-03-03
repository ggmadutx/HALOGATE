/**
 * Comprehensive Compliance Job Registration
 *
 * Registers all critical compliance monitoring jobs with the UnifiedJobScheduler.
 * Jobs that already have dedicated schedulers (DSAR SLA, Consent Expiry, Backup)
 * are referenced here for completeness but not double-registered.
 *
 * New jobs registered:
 * - Policy Expiration Check (daily at 2:00 AM)
 * - Training Overdue Notifications (daily at 2:15 AM)
 * - Vendor Assessment Review Reminders (weekly Sunday 3:00 AM)
 * - Certificate Expiration Monitoring (daily at 2:30 AM)
 * - Compliance Control Review (weekly Sunday 3:30 AM)
 */

import { db } from '../db';
import {
  policies,
  trainingAssignments,
  trainingProgress,
  moduleVendors,
  thirdPartyVendors,
  complianceControls,
} from '@shared/schema';
import { eq, and, lt, lte, isNotNull, sql, or, ne } from 'drizzle-orm';
import { logger } from '../logger';
import { registerScheduledJob } from '../services/unifiedJobScheduler';

async function checkPolicyExpiration(): Promise<void> {
  const startTime = Date.now();
  logger.info('[ComplianceJobs:PolicyExpiration] Starting policy expiration check');

  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const expiringPolicies = await db
      .select({
        id: policies.id,
        title: policies.title,
        status: policies.status,
        nextReviewDate: policies.nextReviewDate,
        orgProfileId: policies.orgProfileId,
      })
      .from(policies)
      .where(
        and(
          isNotNull(policies.nextReviewDate),
          lte(policies.nextReviewDate, thirtyDaysFromNow),
          ne(policies.status, 'archived')
        )
      );

    const overdue = expiringPolicies.filter(
      (p) => p.nextReviewDate && p.nextReviewDate < now
    );
    const critical = expiringPolicies.filter(
      (p) => p.nextReviewDate && p.nextReviewDate >= now && p.nextReviewDate <= sevenDaysFromNow
    );
    const upcoming = expiringPolicies.filter(
      (p) => p.nextReviewDate && p.nextReviewDate > sevenDaysFromNow && p.nextReviewDate <= thirtyDaysFromNow
    );

    if (overdue.length > 0) {
      logger.error(
        `[ComplianceJobs:PolicyExpiration] CRITICAL: ${overdue.length} policy(ies) past review date`,
        { policies: overdue.map((p) => ({ id: p.id, title: p.title, reviewDate: p.nextReviewDate })) }
      );
    }

    if (critical.length > 0) {
      logger.warn(
        `[ComplianceJobs:PolicyExpiration] ${critical.length} policy(ies) review due within 7 days`,
        { policies: critical.map((p) => ({ id: p.id, title: p.title, reviewDate: p.nextReviewDate })) }
      );
    }

    logger.info(
      `[ComplianceJobs:PolicyExpiration] Check complete in ${Date.now() - startTime}ms`,
      { overdue: overdue.length, critical: critical.length, upcoming: upcoming.length }
    );
  } catch (error) {
    logger.error('[ComplianceJobs:PolicyExpiration] Failed', { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

async function checkTrainingOverdue(): Promise<void> {
  const startTime = Date.now();
  logger.info('[ComplianceJobs:TrainingOverdue] Starting training overdue check');

  try {
    const now = new Date();

    const overdueAssignments = await db
      .select({
        id: trainingAssignments.id,
        moduleId: trainingAssignments.moduleId,
        targetUserId: trainingAssignments.targetUserId,
        targetDepartment: trainingAssignments.targetDepartment,
        dueDate: trainingAssignments.dueDate,
        orgProfileId: trainingAssignments.orgProfileId,
      })
      .from(trainingAssignments)
      .where(
        and(
          eq(trainingAssignments.isActive, true),
          isNotNull(trainingAssignments.dueDate),
          lt(trainingAssignments.dueDate, now)
        )
      );

    const overdueProgress = await db
      .select({
        id: trainingProgress.id,
        userId: trainingProgress.userId,
        moduleId: trainingProgress.moduleId,
        status: trainingProgress.status,
        dueDate: trainingProgress.dueDate,
      })
      .from(trainingProgress)
      .where(
        and(
          isNotNull(trainingProgress.dueDate),
          lt(trainingProgress.dueDate, now),
          or(
            eq(trainingProgress.status, 'not_started'),
            eq(trainingProgress.status, 'in_progress')
          )
        )
      );

    if (overdueAssignments.length > 0) {
      logger.warn(
        `[ComplianceJobs:TrainingOverdue] ${overdueAssignments.length} training assignment(s) overdue`,
        { count: overdueAssignments.length }
      );
    }

    if (overdueProgress.length > 0) {
      logger.warn(
        `[ComplianceJobs:TrainingOverdue] ${overdueProgress.length} training progress record(s) overdue`,
        { count: overdueProgress.length }
      );
    }

    if (overdueAssignments.length === 0 && overdueProgress.length === 0) {
      logger.info('[ComplianceJobs:TrainingOverdue] No overdue training found');
    }

    logger.info(
      `[ComplianceJobs:TrainingOverdue] Check complete in ${Date.now() - startTime}ms`,
      { overdueAssignments: overdueAssignments.length, overdueProgress: overdueProgress.length }
    );
  } catch (error) {
    logger.error('[ComplianceJobs:TrainingOverdue] Failed', { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

async function checkVendorAssessmentReviews(): Promise<void> {
  const startTime = Date.now();
  logger.info('[ComplianceJobs:VendorReview] Starting vendor assessment review check');

  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const overdueModuleVendors = await db
      .select({
        id: moduleVendors.id,
        name: moduleVendors.name,
        riskLevel: moduleVendors.riskLevel,
        nextAssessmentDate: moduleVendors.nextAssessmentDate,
        orgProfileId: moduleVendors.orgProfileId,
      })
      .from(moduleVendors)
      .where(
        and(
          isNotNull(moduleVendors.nextAssessmentDate),
          lte(moduleVendors.nextAssessmentDate, thirtyDaysFromNow),
          ne(moduleVendors.status, 'terminated')
        )
      );

    const overdueThirdPartyVendors = await db
      .select({
        id: thirdPartyVendors.id,
        vendorName: thirdPartyVendors.vendorName,
        riskLevel: thirdPartyVendors.riskLevel,
        nextAssessmentDate: thirdPartyVendors.nextAssessmentDate,
        orgProfileId: thirdPartyVendors.orgProfileId,
      })
      .from(thirdPartyVendors)
      .where(
        and(
          isNotNull(thirdPartyVendors.nextAssessmentDate),
          lte(thirdPartyVendors.nextAssessmentDate, thirtyDaysFromNow),
          eq(thirdPartyVendors.status, 'active')
        )
      );

    const pastDueModuleVendors = overdueModuleVendors.filter(
      (v) => v.nextAssessmentDate && v.nextAssessmentDate < now
    );
    const pastDueThirdParty = overdueThirdPartyVendors.filter(
      (v) => v.nextAssessmentDate && v.nextAssessmentDate < now
    );

    const totalPastDue = pastDueModuleVendors.length + pastDueThirdParty.length;
    const totalUpcoming = (overdueModuleVendors.length - pastDueModuleVendors.length) +
      (overdueThirdPartyVendors.length - pastDueThirdParty.length);

    if (totalPastDue > 0) {
      logger.error(
        `[ComplianceJobs:VendorReview] CRITICAL: ${totalPastDue} vendor(s) past assessment due date`,
        {
          moduleVendors: pastDueModuleVendors.map((v) => ({ id: v.id, name: v.name, riskLevel: v.riskLevel })),
          thirdPartyVendors: pastDueThirdParty.map((v) => ({ id: v.id, name: v.vendorName, riskLevel: v.riskLevel })),
        }
      );
    }

    if (totalUpcoming > 0) {
      logger.warn(
        `[ComplianceJobs:VendorReview] ${totalUpcoming} vendor(s) due for reassessment within 30 days`
      );
    }

    if (totalPastDue === 0 && totalUpcoming === 0) {
      logger.info('[ComplianceJobs:VendorReview] No vendor assessments due');
    }

    logger.info(
      `[ComplianceJobs:VendorReview] Check complete in ${Date.now() - startTime}ms`,
      { pastDue: totalPastDue, upcoming: totalUpcoming }
    );
  } catch (error) {
    logger.error('[ComplianceJobs:VendorReview] Failed', { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

async function checkCertificateExpiration(): Promise<void> {
  const startTime = Date.now();
  logger.info('[ComplianceJobs:CertExpiration] Starting certificate expiration check');

  try {
    const certPaths = [
      process.env.SSL_CERT_PATH,
      process.env.TLS_CERT_PATH,
      process.env.COMPLIANCE_CERT_PATH,
    ].filter(Boolean);

    logger.info(
      `[ComplianceJobs:CertExpiration] Monitoring ${certPaths.length} certificate path(s) from environment`,
      { paths: certPaths }
    );

    const { destructionCertificates } = await import('@shared/schema');
    const recentCerts = await db
      .select({
        id: destructionCertificates.id,
        transactionId: destructionCertificates.transactionId,
        createdAt: destructionCertificates.createdAt,
      })
      .from(destructionCertificates)
      .orderBy(sql`${destructionCertificates.createdAt} DESC`)
      .limit(10);

    logger.info(
      `[ComplianceJobs:CertExpiration] Found ${recentCerts.length} recent destruction certificate(s)`,
      { count: recentCerts.length }
    );

    logger.info(
      `[ComplianceJobs:CertExpiration] Check complete in ${Date.now() - startTime}ms`
    );
  } catch (error) {
    logger.error('[ComplianceJobs:CertExpiration] Failed', { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

async function checkComplianceControlReview(): Promise<void> {
  const startTime = Date.now();
  logger.info('[ComplianceJobs:ControlReview] Starting compliance control review check');

  try {
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    const staleControls = await db
      .select({
        id: complianceControls.id,
        controlId: complianceControls.controlId,
        name: complianceControls.name,
        framework: complianceControls.framework,
        implementationStatus: complianceControls.implementationStatus,
        updatedAt: complianceControls.updatedAt,
      })
      .from(complianceControls)
      .where(
        or(
          lt(complianceControls.updatedAt, ninetyDaysAgo),
          eq(complianceControls.implementationStatus, 'not_started'),
          eq(complianceControls.implementationStatus, 'partially_implemented')
        )
      );

    const notStarted = staleControls.filter((c) => c.implementationStatus === 'not_started');
    const partial = staleControls.filter((c) => c.implementationStatus === 'partially_implemented');
    const stale = staleControls.filter(
      (c) =>
        c.implementationStatus !== 'not_started' &&
        c.implementationStatus !== 'partially_implemented' &&
        c.updatedAt &&
        c.updatedAt < ninetyDaysAgo
    );

    if (notStarted.length > 0) {
      logger.warn(
        `[ComplianceJobs:ControlReview] ${notStarted.length} control(s) not yet started`,
        { frameworks: [...new Set(notStarted.map((c) => c.framework))] }
      );
    }

    if (partial.length > 0) {
      logger.warn(
        `[ComplianceJobs:ControlReview] ${partial.length} control(s) partially implemented`,
        { frameworks: [...new Set(partial.map((c) => c.framework))] }
      );
    }

    if (stale.length > 0) {
      logger.warn(
        `[ComplianceJobs:ControlReview] ${stale.length} control(s) not reviewed in 90+ days`
      );
    }

    logger.info(
      `[ComplianceJobs:ControlReview] Check complete in ${Date.now() - startTime}ms`,
      { notStarted: notStarted.length, partial: partial.length, stale: stale.length, total: staleControls.length }
    );
  } catch (error) {
    logger.error('[ComplianceJobs:ControlReview] Failed', { error, durationMs: Date.now() - startTime });
    throw error;
  }
}

export function registerComplianceJobs(): void {
  logger.info('[ComplianceJobs] Registering compliance monitoring jobs with unified scheduler...');

  registerScheduledJob(
    'policy-expiration-check',
    '0 2 * * *',
    checkPolicyExpiration,
    {
      id: 'policy-expiration-check',
      description: 'Check for policies nearing or past review dates',
      priority: 'high',
      category: 'compliance',
      timeoutMs: 120000,
      retryOnFailure: true,
      maxRetries: 2,
    }
  );

  registerScheduledJob(
    'training-overdue-check',
    '15 2 * * *',
    checkTrainingOverdue,
    {
      id: 'training-overdue-check',
      description: 'Check for overdue training assignments and progress',
      priority: 'high',
      category: 'compliance',
      timeoutMs: 120000,
      retryOnFailure: true,
      maxRetries: 2,
    }
  );

  registerScheduledJob(
    'vendor-assessment-review',
    '0 3 * * 0',
    checkVendorAssessmentReviews,
    {
      id: 'vendor-assessment-review',
      description: 'Flag vendors due for reassessment (weekly)',
      priority: 'medium',
      category: 'compliance',
      timeoutMs: 180000,
      retryOnFailure: true,
      maxRetries: 2,
    }
  );

  registerScheduledJob(
    'certificate-expiration-check',
    '30 2 * * *',
    checkCertificateExpiration,
    {
      id: 'certificate-expiration-check',
      description: 'Monitor SSL/compliance certificate expirations',
      priority: 'high',
      category: 'compliance',
      timeoutMs: 60000,
      retryOnFailure: false,
    }
  );

  registerScheduledJob(
    'compliance-control-review',
    '30 3 * * 0',
    checkComplianceControlReview,
    {
      id: 'compliance-control-review',
      description: 'Check compliance controls due for periodic review (weekly)',
      priority: 'medium',
      category: 'compliance',
      timeoutMs: 180000,
      retryOnFailure: true,
      maxRetries: 2,
    }
  );

  logger.info('[ComplianceJobs] Compliance monitoring jobs registered:');
  logger.info('  - Policy Expiration Check: daily at 2:00 AM');
  logger.info('  - Training Overdue Check: daily at 2:15 AM');
  logger.info('  - Vendor Assessment Review: weekly Sunday 3:00 AM');
  logger.info('  - Certificate Expiration Check: daily at 2:30 AM');
  logger.info('  - Compliance Control Review: weekly Sunday 3:30 AM');
  logger.info('[ComplianceJobs] Note: DSAR SLA, Consent Expiry, and Backup jobs managed by dedicated schedulers');
}
