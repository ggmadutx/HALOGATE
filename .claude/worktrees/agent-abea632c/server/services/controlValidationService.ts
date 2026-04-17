/**
 * CONTROL MAPPING VALIDATION SERVICE
 *
 * Enterprise-grade validation system for AI-generated control mappings with
 * confidence-based routing to auto-approval or expert review.
 *
 * RELATED FEATURES:
 * ┌─────────────────────────────────────────────────────────────
 * │ Control Import (server/services/controlImportService.ts)
 * │   → Generates initial AI mappings with confidence scores (0-100%)
 * │   → Uses AWS Bedrock Claude 3.5 Sonnet for multi-framework mapping
 * │   → API: POST /api/controls/import/csv
 * ├─────────────────────────────────────────────────────────────
 * │ Expert Review (server/services/expertReviewService.ts)
 * │   → Handles expert review workflow and credential verification
 * │   → Verifies CISSP, CISA, CISM, ISO27001_LA certifications
 * │   → API: POST /api/controls/mappings/:id/review
 * ├─────────────────────────────────────────────────────────────
 * │ Framework Versions (server/services/frameworkVersionService.ts)
 * │   → Tracks framework staleness and license status
 * │   → Detects outdated frameworks (365+ days)
 * │   → API: GET /api/frameworks/versions
 * ├─────────────────────────────────────────────────────────────
 * │ Evidence Management (server/services/evidenceManagementService.ts)
 * │   → Link evidence to validated controls
 * │   → API: POST /api/evidence/link
 * ├─────────────────────────────────────────────────────────────
 * │ Audit Readiness (server/services/auditReadinessService.ts)
 * │   → Export validated controls for auditors
 * │   → API: GET /api/audit-readiness/controls
 * ├─────────────────────────────────────────────────────────────
 * │ Compliance Controls (shared/schema.ts - complianceControls)
 * │   → Links to compliance framework definitions
 * │   → API: GET /api/compliance/controls
 * ├─────────────────────────────────────────────────────────────
 * │ RCSA (server/rcsa-routes.ts)
 * │   → Risk and control self-assessment integration
 * │   → API: GET /api/rcsa/:framework/controls
 * └─────────────────────────────────────────────────────────────
 *
 * DATABASE TABLES:
 * - control_mappings - AI-generated mappings with confidence scores
 * - control_mapping_reviews - Expert review decisions
 * - control_mapping_audit_log - Complete audit trail
 * - mapping_validation_config - Org-specific validation thresholds
 * - framework_versions - Framework version tracking
 * - expert_credentials - Reviewer qualifications
 *
 * AWS SERVICES USED:
 * - AWS Bedrock - AI-powered control mapping (Claude 3.5 Sonnet)
 *
 * API ENDPOINTS:
 * - GET /api/controls/mappings/pending - Mappings awaiting review
 * - GET /api/controls/mappings/:id - Mapping with audit trail
 * - GET /api/controls/mappings/statistics - Validation statistics
 * - POST /api/controls/mappings/:id/review - Submit expert review
 * - GET /api/controls/validation-config - Get validation config
 * - PUT /api/controls/validation-config - Update validation config
 *
 * KEY FEATURES:
 * - 55+ framework support (SOC2, ISO27001, GDPR, HIPAA, PCI-DSS, MiCA, DORA, VASP)
 * - Confidence-based routing (default threshold: 85%)
 * - Critical framework mandatory review
 * - Expert credential verification
 * - Framework version staleness detection
 * - License tracking for paid frameworks
 * - Complete audit trail for compliance
 *
 * VALIDATION WORKFLOW:
 * 1. CSV Import → AI Mapping (AWS Bedrock)
 * 2. Confidence Scoring → Threshold Check
 * 3. Decision: Auto-Approve (≥85%) or Expert Review (<85%)
 * 4. Expert Review → Credential Verification → Decision
 * 5. Audit Log → Complete Transparency
 *
 * See also:
 * - CONTROL_MAPPING_VALIDATION.md - Complete setup & usage guide
 * - FEATURE_INDEX.md - Feature interconnections
 * - DEEP_LINKING_GUIDE.md - Integration patterns
 */

import { db } from '../db';
import {
  controlMappings,
  controlMappingAuditLog,
  mappingValidationConfig,
  frameworkVersions,
  type InsertControlMapping,
  type InsertControlMappingAuditLog,
  type InsertMappingValidationConfig,
} from '@shared/schema';
import { eq, and, desc, sql, gte, lt } from 'drizzle-orm';
import { logger } from '../logger';

export interface ValidationDecision {
  requiresReview: boolean;
  autoApproved: boolean;
  status: 'pending_review' | 'auto_approved';
  reason: string;
  appliedThreshold: number;
}

export interface MappingValidationResult {
  mappingId: string;
  decision: ValidationDecision;
  auditLogId: string;
  warnings: string[];
}

export class ControlValidationService {
  /**
   * Get validation configuration for an organization (or global default)
   */
  static async getValidationConfig(orgProfileId?: number): Promise<typeof mappingValidationConfig.$inferSelect> {
    // Try org-specific config first
    if (orgProfileId) {
      const [orgConfig] = await db
        .select()
        .from(mappingValidationConfig)
        .where(
          and(
            eq(mappingValidationConfig.orgProfileId, orgProfileId),
            eq(mappingValidationConfig.isActive, true)
          )
        )
        .limit(1);

      if (orgConfig) {
        return orgConfig;
      }
    }

    // Fall back to global default config
    const [globalConfig] = await db
      .select()
      .from(mappingValidationConfig)
      .where(
        and(
          sql`${mappingValidationConfig.orgProfileId} IS NULL`,
          eq(mappingValidationConfig.isActive, true)
        )
      )
      .limit(1);

    if (globalConfig) {
      return globalConfig;
    }

    // If no config exists, return sensible defaults
    return {
      id: 'default',
      orgProfileId: null,
      autoApprovalConfidenceThreshold: 85,
      requireReviewConfidenceThreshold: 85,
      requireMultipleReviewers: false,
      minimumReviewersRequired: 1,
      requireConsensus: false,
      criticalFrameworks: ['SOC2', 'ISO27001', 'HIPAA', 'PCI-DSS'],
      criticalControlsRequireExpertReview: true,
      requireCurrentVersionsOnly: false,
      warnOnStalenessThresholdDays: 365,
      requireCertifiedExperts: false,
      acceptedCertifications: ['CISSP', 'CISA', 'CISM', 'ISO27001_LA', 'ISO27001_LI'],
      configName: 'Global Default',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Validate a control mapping and determine if it needs expert review
   */
  static async validateMapping(
    mapping: InsertControlMapping,
    performedBy: number
  ): Promise<MappingValidationResult> {
    const config = await this.getValidationConfig(mapping.orgProfileId);
    const warnings: string[] = [];

    // Determine if mapping needs review based on confidence score
    const decision = this.determineValidationDecision(
      mapping.confidenceScore,
      mapping.targetFramework,
      config
    );

    // Check framework version staleness
    const versionWarnings = await this.checkFrameworkVersionStaleness(
      mapping.targetFramework,
      mapping.targetFrameworkVersion || 'unknown',
      config
    );
    warnings.push(...versionWarnings);

    // Create the mapping record
    const [createdMapping] = await db
      .insert(controlMappings)
      .values({
        ...mapping,
        status: decision.status,
        requiresReview: decision.requiresReview,
      })
      .returning();

    // Create audit log entry
    const auditAction = decision.autoApproved ? 'auto_approved' : 'created';
    const [auditEntry] = await db
      .insert(controlMappingAuditLog)
      .values({
        mappingId: createdMapping.id,
        action: auditAction,
        performedBy,
        performedByType: decision.autoApproved ? 'system' : 'user',
        previousStatus: null,
        newStatus: decision.status,
        changeDetails: {
          confidenceScore: mapping.confidenceScore,
          appliedThreshold: decision.appliedThreshold,
          reason: decision.reason,
        },
        reason: decision.reason,
      })
      .returning();

    logger.info(
      `[ControlValidation] Mapping ${createdMapping.id} ${decision.autoApproved ? 'auto-approved' : 'pending review'} (confidence: ${mapping.confidenceScore})`
    );

    return {
      mappingId: createdMapping.id,
      decision,
      auditLogId: auditEntry.id,
      warnings,
    };
  }

  /**
   * Determine validation decision based on confidence score and configuration
   */
  static determineValidationDecision(
    confidenceScore: number,
    targetFramework: string,
    config: typeof mappingValidationConfig.$inferSelect
  ): ValidationDecision {
    const autoApprovalThreshold = config.autoApprovalConfidenceThreshold;
    const isCriticalFramework = config.criticalFrameworks?.includes(targetFramework) || false;

    // Critical frameworks always require expert review
    if (isCriticalFramework && config.criticalControlsRequireExpertReview) {
      return {
        requiresReview: true,
        autoApproved: false,
        status: 'pending_review',
        reason: `Critical framework (${targetFramework}) requires expert review`,
        appliedThreshold: autoApprovalThreshold,
      };
    }

    // Auto-approve high-confidence mappings
    if (confidenceScore >= autoApprovalThreshold) {
      return {
        requiresReview: false,
        autoApproved: true,
        status: 'auto_approved',
        reason: `High confidence score (${confidenceScore}%) meets auto-approval threshold (${autoApprovalThreshold}%)`,
        appliedThreshold: autoApprovalThreshold,
      };
    }

    // Require expert review for low-confidence mappings
    return {
      requiresReview: true,
      autoApproved: false,
      status: 'pending_review',
      reason: `Confidence score (${confidenceScore}%) below threshold (${autoApprovalThreshold}%) - expert review required`,
      appliedThreshold: autoApprovalThreshold,
    };
  }

  /**
   * Check if framework version is stale and generate warnings
   */
  static async checkFrameworkVersionStaleness(
    frameworkCode: string,
    version: string,
    config: typeof mappingValidationConfig.$inferSelect
  ): Promise<string[]> {
    const warnings: string[] = [];

    // Get the framework version from database
    const [frameworkVersion] = await db
      .select()
      .from(frameworkVersions)
      .where(
        and(
          eq(frameworkVersions.frameworkCode, frameworkCode),
          eq(frameworkVersions.version, version)
        )
      )
      .limit(1);

    if (!frameworkVersion) {
      warnings.push(
        `Framework version not found in database: ${frameworkCode} ${version}. Manual verification recommended.`
      );
      return warnings;
    }

    // Check if version is current
    if (!frameworkVersion.isCurrent) {
      warnings.push(
        `Framework version ${frameworkCode} ${version} is not the current version. Consider updating to the latest version.`
      );
    }

    // Check staleness
    if (config.warnOnStalenessThresholdDays && frameworkVersion.releaseDate) {
      const releaseDate = new Date(frameworkVersion.releaseDate);
      const daysSinceRelease = Math.floor(
        (Date.now() - releaseDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceRelease > config.warnOnStalenessThresholdDays) {
        warnings.push(
          `Framework version ${frameworkCode} ${version} is ${daysSinceRelease} days old (threshold: ${config.warnOnStalenessThresholdDays} days). Consider reviewing for updates.`
        );
      }
    }

    // Check license status
    if (frameworkVersion.isLicensed && frameworkVersion.licenseStatus !== 'licensed') {
      warnings.push(
        `Framework ${frameworkCode} requires a paid license. Current license status: ${frameworkVersion.licenseStatus}. Official control text may be unavailable.`
      );
    }

    // Check if license is expired
    if (
      frameworkVersion.licenseExpiryDate &&
      new Date(frameworkVersion.licenseExpiryDate) < new Date()
    ) {
      warnings.push(
        `Framework ${frameworkCode} license expired on ${frameworkVersion.licenseExpiryDate}. Renew license to access official control text.`
      );
    }

    return warnings;
  }

  /**
   * Get mappings pending expert review
   */
  static async getPendingReviews(orgProfileId?: number, limit = 50, offset = 0) {
    const conditions = [eq(controlMappings.status, 'pending_review')];

    if (orgProfileId) {
      conditions.push(eq(controlMappings.orgProfileId, orgProfileId));
    }

    const mappings = await db
      .select()
      .from(controlMappings)
      .where(and(...conditions))
      .orderBy(desc(controlMappings.createdAt))
      .limit(limit)
      .offset(offset);

    const total = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(controlMappings)
      .where(and(...conditions));

    return {
      mappings,
      total: total[0]?.count || 0,
      limit,
      offset,
    };
  }

  /**
   * Get mapping by ID with full audit trail
   */
  static async getMappingWithAuditTrail(mappingId: string) {
    const [mapping] = await db
      .select()
      .from(controlMappings)
      .where(eq(controlMappings.id, mappingId));

    if (!mapping) {
      return null;
    }

    const auditLogs = await db
      .select()
      .from(controlMappingAuditLog)
      .where(eq(controlMappingAuditLog.mappingId, mappingId))
      .orderBy(desc(controlMappingAuditLog.createdAt));

    return {
      mapping,
      auditTrail: auditLogs,
    };
  }

  /**
   * Get validation statistics for an organization
   */
  static async getValidationStatistics(orgProfileId: number) {
    const stats = await db
      .select({
        status: controlMappings.status,
        count: sql<number>`count(*)::int`,
        avgConfidence: sql<number>`avg(${controlMappings.confidenceScore})::int`,
      })
      .from(controlMappings)
      .where(eq(controlMappings.orgProfileId, orgProfileId))
      .groupBy(controlMappings.status);

    // Get framework breakdown
    const frameworkBreakdown = await db
      .select({
        framework: controlMappings.targetFramework,
        count: sql<number>`count(*)::int`,
        avgConfidence: sql<number>`avg(${controlMappings.confidenceScore})::int`,
        pendingReview: sql<number>`sum(case when ${controlMappings.status} = 'pending_review' then 1 else 0 end)::int`,
      })
      .from(controlMappings)
      .where(eq(controlMappings.orgProfileId, orgProfileId))
      .groupBy(controlMappings.targetFramework);

    // Get confidence distribution
    const confidenceDistribution = await db
      .select({
        range: sql<string>`
          case
            when ${controlMappings.confidenceScore} >= 90 then '90-100'
            when ${controlMappings.confidenceScore} >= 80 then '80-89'
            when ${controlMappings.confidenceScore} >= 70 then '70-79'
            when ${controlMappings.confidenceScore} >= 60 then '60-69'
            else 'below-60'
          end
        `,
        count: sql<number>`count(*)::int`,
      })
      .from(controlMappings)
      .where(eq(controlMappings.orgProfileId, orgProfileId))
      .groupBy(sql`1`);

    return {
      byStatus: stats,
      byFramework: frameworkBreakdown,
      confidenceDistribution,
    };
  }

  /**
   * Create or update validation configuration
   */
  static async upsertValidationConfig(
    config: InsertMappingValidationConfig
  ): Promise<typeof mappingValidationConfig.$inferSelect> {
    // Check if config exists
    const existingConfig = await db
      .select()
      .from(mappingValidationConfig)
      .where(
        config.orgProfileId
          ? eq(mappingValidationConfig.orgProfileId, config.orgProfileId)
          : sql`${mappingValidationConfig.orgProfileId} IS NULL`
      )
      .limit(1);

    if (existingConfig.length > 0) {
      // Update existing
      const [updated] = await db
        .update(mappingValidationConfig)
        .set({
          ...config,
          updatedAt: new Date(),
        })
        .where(eq(mappingValidationConfig.id, existingConfig[0].id))
        .returning();

      logger.info(
        `[ControlValidation] Updated validation config ${updated.id} for org ${config.orgProfileId || 'global'}`
      );

      return updated;
    } else {
      // Create new
      const [created] = await db
        .insert(mappingValidationConfig)
        .values(config)
        .returning();

      logger.info(
        `[ControlValidation] Created validation config ${created.id} for org ${config.orgProfileId || 'global'}`
      );

      return created;
    }
  }

  /**
   * Record audit log entry
   */
  static async logAction(entry: InsertControlMappingAuditLog): Promise<string> {
    const [log] = await db
      .insert(controlMappingAuditLog)
      .values(entry)
      .returning();

    return log.id;
  }

  /**
   * Get audit history for a mapping
   */
  static async getAuditHistory(mappingId: string) {
    return await db
      .select()
      .from(controlMappingAuditLog)
      .where(eq(controlMappingAuditLog.mappingId, mappingId))
      .orderBy(desc(controlMappingAuditLog.createdAt));
  }

  /**
   * Bulk validate mappings (for CSV import integration)
   */
  static async bulkValidateMappings(
    mappings: InsertControlMapping[],
    performedBy: number
  ): Promise<MappingValidationResult[]> {
    const results: MappingValidationResult[] = [];

    for (const mapping of mappings) {
      const result = await this.validateMapping(mapping, performedBy);
      results.push(result);
    }

    const autoApproved = results.filter((r) => r.decision.autoApproved).length;
    const pendingReview = results.filter((r) => r.decision.requiresReview).length;

    logger.info(
      `[ControlValidation] Bulk validation completed: ${autoApproved} auto-approved, ${pendingReview} pending review`
    );

    return results;
  }
}
