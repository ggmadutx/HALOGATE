import { db } from "../db";
import { eq } from "drizzle-orm";
import {
  auditLogs,
  accessReviewCampaigns,
  accessReviewCertifications,
  resellerEscalations,
  aiGenerationHistory,
  escalationAssignments,
  users,
  orgProfiles,
} from "@shared/schema";
import { nanoid } from "nanoid";
import { logger } from "../logger";

/**
 * Halogate Admin Portal Seed - Part 3: Platform Operations & Monitoring
 *
 * Seeds comprehensive data for:
 * - 200 Audit Logs with realistic admin/user actions
 * - 25 Access Review Campaigns with certifications
 * - 20 Client Escalations (via resellerEscalations table)
 * - 50 AI Monitoring Logs (via aiGenerationHistory table)
 *
 * Note: Platform Health Metrics and Cache Monitoring Stats tables
 * are not yet in the schema. Data generators are included for when
 * those tables are added.
 *
 * Uses onConflictDoNothing() for idempotency
 */

// Helper functions
const pickRandom = <T>(arr: readonly T[] | T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number = 2): number =>
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const randomDate = (daysAgo: number, endDaysAgo: number = 0): Date => {
  const now = new Date();
  const start = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  const end = new Date(now.getTime() - endDaysAgo * 24 * 60 * 60 * 1000);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// ============================================
// AUDIT LOGS DATA (200 records)
// ============================================

const AUDIT_ACTIONS = [
  "create",
  "update",
  "delete",
  "view",
  "export",
  "approve",
  "reject",
  "suspend",
  "activate",
  "login",
  "logout",
  "password_change",
  "role_change",
  "permission_grant",
  "permission_revoke",
  "settings_update",
  "backup_create",
  "restore",
  "archive",
  "unarchive",
] as const;

const RESOURCE_TYPES = [
  "user",
  "organization",
  "policy",
  "control",
  "report",
  "dsar",
  "vendor",
  "incident",
  "training",
  "document",
  "audit",
  "integration",
  "workflow",
  "template",
  "subscription",
] as const;

const USER_AGENTS = [
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0",
  "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
];

const IP_RANGES = [
  "192.168.1.",
  "10.0.0.",
  "172.16.0.",
  "203.0.113.",
  "198.51.100.",
  "45.79.",
  "104.236.",
];

const HALOGATE_ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";

const ADMIN_USERS = [
  { id: "admin_001", name: "Alex Chen" },
  { id: "admin_002", name: "Marcus Williams" },
  { id: "admin_003", name: "Priya Patel" },
  { id: "admin_004", name: "James Thompson" },
  { id: "admin_005", name: "Elena Kowalski" },
  { id: "admin_006", name: "David Kim" },
  { id: "admin_007", name: "Sarah Johnson" },
  { id: "admin_014", name: "Rachel Green" },
];

function generateAuditLogs(count: number) {
  const logs = [];
  for (let i = 0; i < count; i++) {
    const action = pickRandom(AUDIT_ACTIONS);
    const resourceType = pickRandom(RESOURCE_TYPES);
    const user = pickRandom(ADMIN_USERS);
    const timestamp = randomDate(90, 0);
    const isSuccess = Math.random() > 0.05; // 95% success rate

    logs.push({
      id: `audit_${nanoid(16)}`,
      orgProfileId: HALOGATE_ORG_ID,
      userId: user.id,
      userName: user.name,
      action: action,
      resourceType: resourceType,
      resourceId: `${resourceType}_${nanoid(8)}`,
      resourceName: `${resourceType.charAt(0).toUpperCase() + resourceType.slice(1)} #${randomInt(1000, 9999)}`,
      details: {
        status: isSuccess ? "success" : "failure",
        errorMessage: !isSuccess
          ? pickRandom([
              "Permission denied",
              "Resource not found",
              "Validation failed",
              "Rate limit exceeded",
              "Session expired",
            ])
          : undefined,
        metadata: {
          browser: pickRandom(["Chrome", "Firefox", "Safari", "Edge"]),
          os: pickRandom(["macOS", "Windows", "Linux", "iOS"]),
          timestamp: timestamp.toISOString(),
        },
      },
      ipAddress: `${pickRandom(IP_RANGES)}${randomInt(1, 254)}`,
      userAgent: pickRandom(USER_AGENTS),
      createdAt: timestamp,
    });
  }
  return logs;
}

// ============================================
// ACCESS REVIEW CAMPAIGNS DATA (25 campaigns + certifications)
// ============================================

const REVIEW_TYPES = ["quarterly", "annual", "ad_hoc", "onboarding", "offboarding"] as const;
const REVIEW_SCOPES = ["all_users", "department", "role", "specific_users"] as const;
const DEPARTMENTS = [
  "Engineering",
  "Compliance",
  "Legal",
  "Finance",
  "Operations",
  "Security",
  "Marketing",
];
const ROLES = ["admin", "compliance_officer", "auditor", "viewer", "dpo", "privacy_manager"];
const REVIEW_NAMES = [
  "Q1 2026 Quarterly Access Review",
  "Q4 2025 Annual Access Certification",
  "Engineering Department Access Audit",
  "Admin Role Privilege Review",
  "Post-Merger Integration Review",
  "SOC2 Compliance Access Review",
  "GDPR Access Rights Assessment",
  "New Hire Access Verification",
  "Terminated Employee Cleanup",
  "Privileged Access Review",
];

function generateAccessReviewCampaigns(count: number) {
  const campaigns = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const reviewType = pickRandom(REVIEW_TYPES);
    const scope = pickRandom(REVIEW_SCOPES);
    const startDate = randomDate(90, 30);
    const endDate = new Date(startDate.getTime() + randomInt(7, 30) * 24 * 60 * 60 * 1000);
    const isCompleted = endDate < now && Math.random() > 0.2;
    const isCancelled = !isCompleted && Math.random() < 0.1;

    let status: "scheduled" | "in_progress" | "completed" | "cancelled";
    if (isCancelled) status = "cancelled";
    else if (isCompleted) status = "completed";
    else if (startDate > now) status = "scheduled";
    else status = "in_progress";

    const totalUsers = randomInt(10, 100);
    const certifiedCount =
      status === "completed"
        ? randomInt(Math.floor(totalUsers * 0.85), totalUsers)
        : randomInt(0, Math.floor(totalUsers * 0.6));
    const revokedCount =
      status === "completed"
        ? totalUsers - certifiedCount
        : randomInt(0, totalUsers - certifiedCount);
    const pendingCount = totalUsers - certifiedCount - revokedCount;

    campaigns.push({
      id: `arc_${nanoid(16)}`,
      orgProfileId: HALOGATE_ORG_ID,
      name:
        i < REVIEW_NAMES.length ? REVIEW_NAMES[i] : `${pickRandom(REVIEW_TYPES)} Review #${i + 1}`,
      description: `Scheduled ${reviewType} access review for ${scope === "all_users" ? "all users" : scope === "department" ? pickRandom(DEPARTMENTS) : scope === "role" ? pickRandom(ROLES) : "specific users"}`,
      reviewType: reviewType,
      scope: scope,
      scopeFilter:
        scope === "department"
          ? { department: pickRandom(DEPARTMENTS) }
          : scope === "role"
            ? { roles: [pickRandom(ROLES)] }
            : null,
      startDate: startDate,
      endDate: endDate,
      reminderDays: pickRandom([3, 5, 7, 14]),
      status: status,
      totalUsers: totalUsers,
      certifiedCount: certifiedCount,
      revokedCount: revokedCount,
      pendingCount: pendingCount,
      createdById: null, // Would reference actual user ID if seeded after users
      reviewerId: null, // Would reference actual user ID if seeded after users
      isAdminPortal: true,
      createdAt: new Date(startDate.getTime() - randomInt(7, 30) * 24 * 60 * 60 * 1000),
      updatedAt: status === "completed" ? endDate : now,
      completedAt: status === "completed" ? endDate : null,
    });
  }
  return campaigns;
}

function generateAccessReviewCertificationsWithUsers(
  campaigns: ReturnType<typeof generateAccessReviewCampaigns>,
  userIds: string[],
  certsPerCampaign: number = 5,
) {
  const certifications = [];
  const decisions = ["pending", "certified", "revoked", "modified", "escalated"] as const;
  const riskLevels = ["low", "medium", "high"];

  for (const campaign of campaigns) {
    const certCount = Math.min(certsPerCampaign, campaign.totalUsers, userIds.length);
    for (let i = 0; i < certCount; i++) {
      const userId = userIds[i % userIds.length]; // Cycle through available users
      const reviewer = pickRandom(ADMIN_USERS);
      const lastLogin = randomDate(180, 0);
      const daysSinceLogin = Math.floor((Date.now() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
      const isInactive = daysSinceLogin > 90;

      let decision: (typeof decisions)[number];
      if (campaign.status === "completed") {
        decision = Math.random() > 0.15 ? "certified" : pickRandom(["revoked", "modified"]);
      } else if (campaign.status === "in_progress") {
        decision =
          Math.random() > 0.4 ? "pending" : pickRandom(["certified", "revoked", "escalated"]);
      } else {
        decision = "pending";
      }

      certifications.push({
        id: `cert_${nanoid(16)}`,
        campaignId: campaign.id,
        userId: userId, // Use actual user ID from database
        userEmail: `user${randomInt(100, 999)}@${pickRandom(["halogate.io", "example.com", "company.org"])}`,
        userName: `User ${randomInt(1, 500)}`,
        currentRole: pickRandom(ROLES),
        department: pickRandom(DEPARTMENTS),
        lastLoginAt: lastLogin,
        daysSinceLastLogin: daysSinceLogin,
        accountCreatedAt: randomDate(365, daysSinceLogin),
        isInactive: isInactive,
        decision: decision,
        newRole: decision === "modified" ? pickRandom(ROLES.filter((r) => r !== "admin")) : null,
        justification:
          decision !== "pending" && decision !== "certified"
            ? pickRandom([
                "User no longer requires elevated access",
                "Role changed due to department transfer",
                "Least privilege principle enforcement",
                "Inactive account - access revoked",
                "Access downgraded per security policy",
              ])
            : null,
        riskLevel: pickRandom(riskLevels),
        reviewerId: null, // Nullable FK, set to null for simplicity
        reviewerName: decision !== "pending" ? reviewer.name : null,
        reviewedAt: decision !== "pending" ? randomDate(30, 0) : null,
        actionExecuted:
          decision === "revoked" || decision === "modified" ? Math.random() > 0.3 : false,
        executedAt: null,
        executedById: null,
        createdAt: campaign.createdAt,
        updatedAt: new Date(),
      });
    }
  }
  return certifications;
}

// ============================================
// CLIENT ESCALATIONS DATA (20 records via resellerEscalations)
// ============================================

const ESCALATION_SUBJECTS = [
  "Critical: Platform unavailable for all users",
  "High: SSO integration failing intermittently",
  "API rate limiting affecting compliance workflows",
  "Data export feature returning incomplete results",
  "Billing discrepancy on enterprise invoice",
  "MiCA compliance deadline support request",
  "Security incident investigation support",
  "Performance degradation during peak hours",
  "DSAR automation pipeline failure",
  "Audit report generation timeout",
  "Integration connector sync issues",
  "Training module not loading properly",
  "Custom policy template rendering error",
  "Webhook delivery failures to client system",
  "Evidence collection automation stuck",
  "SOC2 readiness assessment questions",
  "Multi-tenant data isolation concern",
  "Compliance calendar sync issues",
  "Document signing integration error",
  "Real-time monitoring dashboard blank",
];

const PARTNER_CODES = ["PARTN001", "PARTN002", "PARTN003", "PARTN004", "PARTN005"];
const ISSUE_TYPES = [
  "technical",
  "billing",
  "compliance",
  "security",
  "integration",
  "training",
] as const;
const SEVERITIES = ["p1_critical", "p2_high", "p3_normal"] as const;

function generateClientEscalations(count: number, userIds?: string[]) {
  const escalations = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const severity = pickRandom(SEVERITIES);
    const createdAt = randomDate(60, 0);
    const slaHours = severity === "p1_critical" ? 4 : severity === "p2_high" ? 24 : 72;
    const slaDeadline = new Date(createdAt.getTime() + slaHours * 60 * 60 * 1000);

    const isResolved =
      createdAt < new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) && Math.random() > 0.2;
    const slaBreached = isResolved
      ? slaDeadline < new Date(createdAt.getTime() + randomInt(2, 96) * 60 * 60 * 1000)
      : slaDeadline < now;

    let status: "submitted" | "in_review" | "investigating" | "resolved" | "rejected" | "closed";
    if (isResolved) {
      status = Math.random() > 0.1 ? "resolved" : "closed";
    } else if (slaBreached) {
      status = "investigating";
    } else {
      status = pickRandom(["submitted", "in_review", "investigating"]);
    }

    const assignedAdminId =
      userIds && userIds.length > 0 ? pickRandom(userIds) : pickRandom(ADMIN_USERS).id;

    const incidentTimestamp = new Date(createdAt.getTime() - randomInt(1, 24) * 60 * 60 * 1000);

    escalations.push({
      id: `esc_${nanoid(16)}`,
      orgProfileId: HALOGATE_ORG_ID,
      resellerId: `reseller_${nanoid(8)}`,
      resellerPartnerCode: pickRandom(PARTNER_CODES),
      subTenantId: `tenant_${nanoid(8)}`,
      severity: severity,
      status: status,
      issueType: pickRandom(ISSUE_TYPES),
      subject:
        i < ESCALATION_SUBJECTS.length ? ESCALATION_SUBJECTS[i] : `Support Request #${i + 1}`,
      clientName: pickRandom([
        "QuantumTrade Exchange",
        "SynthFi Protocol",
        "ArtVault NFT",
        "EuroStable AG",
        "VaultSecure Custody",
        "MetaGames Studio",
        "First Digital Bank",
        "LiquidSwap DEX",
        "CryptoKnight Exchange",
      ]),
      routedTo: pickRandom(["general", "technical", "billing", "compliance", "security"]),
      internalCaseNumber: `CASE-${new Date().getFullYear()}-${String(randomInt(10000, 99999))}`,
      verifiedConnectivity: true,
      verifiedBrowser: true,
      attemptedReproduction: Math.random() > 0.3,
      checkedStatusPage: true,
      endpointUrl:
        Math.random() > 0.5
          ? `https://api.halogate.io/v1/${pickRandom(["compliance", "dsars", "policies", "reports"])}`
          : null,
      incidentTimestamp: incidentTimestamp,
      errorMessage: pickRandom([
        "Error 500: Internal server error",
        "Timeout: Request took longer than 30s",
        "Error 403: Access denied",
        "Error 429: Rate limit exceeded",
        "Connection refused",
        "SSL certificate validation failed",
      ]),
      stepsToReproduce:
        "1. Login to dashboard\n2. Navigate to affected feature\n3. Attempt the operation\n4. Observe the error",
      signedBy: `${pickRandom(["John", "Sarah", "Mike", "Emily"])} ${pickRandom(["Smith", "Johnson", "Williams", "Brown"])}`,
      signedAt: createdAt,
      assignedTo: status !== "submitted" ? assignedAdminId : null,
      resolvedBy: isResolved ? assignedAdminId : null,
      resolvedAt: isResolved
        ? new Date(createdAt.getTime() + randomInt(2, 72) * 60 * 60 * 1000)
        : null,

      resolutionNotes: isResolved
        ? pickRandom([
            "Issue resolved by applying hotfix to production environment",
            "Root cause identified and permanent fix deployed",
            "Configuration corrected and client notified",
            "Billing adjustment processed and confirmed with client",
            "Integration credentials refreshed and sync restored",
          ])
        : null,
      rootCauseAnalysis:
        isResolved && Math.random() > 0.4
          ? pickRandom([
              "Database connection pool exhaustion during peak load",
              "Third-party API rate limiting triggered by bulk operations",
              "Cache invalidation race condition in distributed system",
              "Misconfigured firewall rule blocking specific IP range",
              "Memory leak in background worker process",
            ])
          : null,
      slaStartedAt: createdAt,
      slaDeadline: slaDeadline,
      slaBreached: slaBreached,
      createdAt: createdAt,
      updatedAt: isResolved
        ? new Date(createdAt.getTime() + randomInt(2, 72) * 60 * 60 * 1000)
        : now,
    });
  }
  return escalations;
}

// ============================================
// AI MONITORING LOGS DATA (50 records via aiGenerationHistory)
// ============================================

const AI_MODELS = ["gpt-4o", "claude-3-5-sonnet", "gpt-4o-mini", "claude-3-haiku"];
const CONTENT_TYPES = [
  "policy_analysis",
  "gap_resolution",
  "document_generation",
  "control_mapping",
  "risk_assessment",
  "compliance_summary",
  "audit_recommendation",
  "training_content",
  "vendor_assessment",
];
const TEMPLATE_NAMES = [
  "privacy_policy_generator",
  "control_gap_analyzer",
  "risk_assessment_builder",
  "compliance_report_generator",
  "dsar_response_drafter",
  "incident_report_creator",
  "vendor_questionnaire_reviewer",
  "training_module_creator",
];

function generateAIMonitoringLogsWithRefs(count: number, userIds: string[], orgIds: string[]) {
  const logs = [];

  for (let i = 0; i < count; i++) {
    const model = pickRandom(AI_MODELS);
    const contentType = pickRandom(CONTENT_TYPES);
    const templateName = pickRandom(TEMPLATE_NAMES);
    const createdAt = randomDate(30, 0);
    const wasFromCache = Math.random() < 0.25; // 25% cache hit rate

    const promptTokens = randomInt(500, 3000);
    const completionTokens = randomInt(200, 2500);
    const totalTokens = promptTokens + completionTokens;

    // Pricing estimation (per 1M tokens)
    const pricing: Record<string, { input: number; output: number }> = {
      "gpt-4o": { input: 2.5, output: 10 },
      "gpt-4o-mini": { input: 0.15, output: 0.6 },
      "claude-3-5-sonnet": { input: 3, output: 15 },
      "claude-3-haiku": { input: 0.25, output: 1.25 },
    };
    const modelPricing = pricing[model] || pricing["gpt-4o"];
    const costUsd = wasFromCache
      ? 0
      : (promptTokens / 1_000_000) * modelPricing.input +
        (completionTokens / 1_000_000) * modelPricing.output;

    const latencyMs = wasFromCache ? randomInt(5, 50) : randomInt(500, 8000);

    logs.push({
      templateId: null, // Would reference actual template if seeded
      templateName: templateName,
      templateVersion: `1.${randomInt(0, 5)}.${randomInt(0, 9)}`,
      contentType: contentType,
      contentId: `content_${nanoid(8)}`,
      userId: pickRandom(userIds), // Use actual user ID from database
      orgProfileId: pickRandom(orgIds), // Use actual org ID from database
      modelName: model,
      wasFromCache: wasFromCache,
      promptTokens: promptTokens,
      completionTokens: completionTokens,
      totalTokens: totalTokens,
      costUsd: costUsd.toFixed(6),
      latencyMs: latencyMs,
      inputVariables: {
        companyName: pickRandom(["Acme Corp", "TechStart Inc", "Global Finance Ltd"]),
        regulation: pickRandom(["GDPR", "MiCA", "DORA", "SOC2", "CCPA"]),
        industry: pickRandom(["finance", "healthcare", "technology", "retail"]),
      },
      outputSample:
        `Generated ${contentType} content for compliance assessment. This sample demonstrates the AI-assisted content generation capability of the Halogate platform...`.substring(
          0,
          500,
        ),
      feedbackId: null,
      createdAt: createdAt,
    });
  }
  return logs;
}

// ============================================
// PLATFORM HEALTH METRICS (Data generator for future table)
// ============================================

/**
 * Platform Health Metrics Generator
 * Ready for use when platform_health_snapshots table is added to schema
 *
 * Table schema suggestion:
 * - id, timestamp, cpu_usage, memory_usage, disk_usage
 * - api_latency_p50, api_latency_p95, api_latency_p99
 * - error_rate, uptime_percentage
 * - active_users, concurrent_sessions
 * - database_connections, cache_hit_rate
 */
export function generatePlatformHealthMetrics(daysCount: number = 30) {
  const metrics = [];
  const now = new Date();

  for (let i = 0; i < daysCount; i++) {
    const timestamp = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const isWeekend = timestamp.getDay() === 0 || timestamp.getDay() === 6;
    const baseLoad = isWeekend ? 0.4 : 0.7; // Lower weekend load

    metrics.push({
      id: `health_${nanoid(16)}`,
      timestamp: timestamp,
      cpuUsage: randomFloat(20, 70 * baseLoad),
      memoryUsage: randomFloat(40, 80 * baseLoad),
      diskUsage: randomFloat(30, 60) + i * 0.1, // Slowly increasing disk
      apiLatencyP50: randomInt(15, 45),
      apiLatencyP95: randomInt(80, 200),
      apiLatencyP99: randomInt(200, 500),
      errorRate: randomFloat(0.01, 0.5),
      uptimePercentage: randomFloat(99.5, 99.99),
      activeUsers: randomInt(50 * baseLoad, 500 * baseLoad),
      concurrentSessions: randomInt(20 * baseLoad, 200 * baseLoad),
      databaseConnections: randomInt(10, 50),
      cacheHitRate: randomFloat(85, 98),
    });
  }
  return metrics;
}

// ============================================
// CACHE MONITORING STATS (Data generator for future table)
// ============================================

/**
 * Cache Monitoring Stats Generator
 * Ready for use when cache_stats table is added to schema
 *
 * Table schema suggestion:
 * - id, timestamp, cache_layer (memory, redis, query)
 * - hit_count, miss_count, hit_rate
 * - evictions, memory_usage_mb
 * - latency_avg_ms
 */
export function generateCacheMonitoringStats(hoursCount: number = 48) {
  const stats = [];
  const cacheLayers = ["memory", "redis", "query"] as const;
  const now = new Date();

  for (let i = 0; i < hoursCount; i++) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hourOfDay = timestamp.getHours();
    const isPeakHour = hourOfDay >= 9 && hourOfDay <= 17;
    const loadMultiplier = isPeakHour ? 1.5 : 0.8;

    for (const layer of cacheLayers) {
      const baseHits = layer === "memory" ? 10000 : layer === "redis" ? 5000 : 2000;
      const hitCount = Math.floor(baseHits * loadMultiplier * randomFloat(0.8, 1.2));
      const missCount = Math.floor(hitCount * randomFloat(0.05, 0.15));

      stats.push({
        id: `cache_${nanoid(16)}`,
        timestamp: timestamp,
        cacheLayer: layer,
        hitCount: hitCount,
        missCount: missCount,
        hitRate: parseFloat(((hitCount / (hitCount + missCount)) * 100).toFixed(2)),
        evictions: randomInt(0, 100 * loadMultiplier),
        memoryUsageMb:
          layer === "memory"
            ? randomFloat(128, 512)
            : layer === "redis"
              ? randomFloat(256, 1024)
              : randomFloat(64, 256),
        latencyAvgMs:
          layer === "memory"
            ? randomFloat(0.1, 1)
            : layer === "redis"
              ? randomFloat(1, 5)
              : randomFloat(5, 20),
      });
    }
  }
  return stats;
}

// ============================================
// ESCALATION ASSIGNMENTS (extends resellerEscalations)
// ============================================

function generateEscalationAssignments(escalations: ReturnType<typeof generateClientEscalations>) {
  const assignments = [];
  const queues = [
    "general",
    "technical",
    "billing",
    "compliance",
    "security",
    "partner_support",
    "enterprise",
  ] as const;

  for (const escalation of escalations.filter((e) => e.status !== "submitted")) {
    const slaHours =
      escalation.severity === "p1_critical" ? 4 : escalation.severity === "p2_high" ? 24 : 72;
    const assignedAt = new Date(escalation.createdAt.getTime() + randomInt(5, 60) * 60 * 1000);
    const slaDeadline = new Date(assignedAt.getTime() + slaHours * 60 * 60 * 1000);

    assignments.push({
      id: `assign_${nanoid(16)}`,
      escalationId: escalation.id,
      assignedQueue: pickRandom(queues),
      assignedTo: escalation.assignedTo,
      slaHours: slaHours,
      slaDeadline: slaDeadline,
      slaBreached: escalation.slaBreached,
      assignedAt: assignedAt,
      acceptedAt:
        escalation.status !== "in_review"
          ? new Date(assignedAt.getTime() + randomInt(5, 30) * 60 * 1000)
          : null,
      completedAt: escalation.resolvedAt,
      assignmentNotes: pickRandom([
        "Assigned based on expertise in this issue type",
        "Escalated from Tier 1 support",
        "Priority assignment due to SLA risk",
        "Reassigned from previous owner",
        null,
      ]),
      resolutionNotes: escalation.resolutionNotes,
      createdAt: assignedAt,
      updatedAt: escalation.updatedAt,
    });
  }
  return assignments;
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

export async function seedHalogateAdminOperations() {
  logger.info("═══════════════════════════════════════════════════════════════");
  logger.info("🔧 HALOGATE ADMIN OPERATIONS & MONITORING SEED");
  logger.info("   Part 3: Platform Operations & Monitoring Data");
  logger.info("═══════════════════════════════════════════════════════════════\n");

  try {
    // First, check for existing users and orgs for FK-dependent tables
    const existingUsers = await db.select({ id: users.id }).from(users).limit(10);
    const existingOrgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(10);
    const hasUsers = existingUsers.length > 0;
    const hasOrgs = existingOrgs.length > 0;

    logger.info(
      `📊 Dependency Check: ${existingUsers.length} users, ${existingOrgs.length} orgs found`,
    );

    // 1. Seed Audit Logs (200 records) - no strict FK constraints
    logger.info("\n📋 Seeding Audit Logs (200 records)...");
    const auditLogsData = generateAuditLogs(200);
    for (let i = 0; i < auditLogsData.length; i += 50) {
      const batch = auditLogsData.slice(i, i + 50);
      await db.insert(auditLogs).values(batch).onConflictDoNothing();
    }
    logger.info(`   ✅ Seeded ${auditLogsData.length} audit log entries`);

    // 2. Seed Access Review Campaigns (25 campaigns) - nullable FK fields
    logger.info("\n🔍 Seeding Access Review Campaigns (25 campaigns)...");
    const campaignsData = generateAccessReviewCampaigns(25);
    await db.insert(accessReviewCampaigns).values(campaignsData).onConflictDoNothing();
    logger.info(`   ✅ Seeded ${campaignsData.length} access review campaigns`);

    // 3. Seed Access Review Certifications - requires existing users (FK constraint)
    let certificationsCount = 0;
    if (hasUsers) {
      logger.info("\n📝 Seeding Access Review Certifications...");
      const userIds = existingUsers.map((u) => u.id);
      const certificationsData = generateAccessReviewCertificationsWithUsers(
        campaignsData,
        userIds,
        5,
      );
      for (let i = 0; i < certificationsData.length; i += 50) {
        const batch = certificationsData.slice(i, i + 50);
        await db.insert(accessReviewCertifications).values(batch).onConflictDoNothing();
      }
      certificationsCount = certificationsData.length;
      logger.info(`   ✅ Seeded ${certificationsCount} access review certifications`);
    } else {
      logger.info("\n📝 Skipping Access Review Certifications (no users in DB for FK constraint)");
    }

    // 4. Seed Client Escalations (20 records)
    logger.info("\n🚨 Seeding Client Escalations (20 records)...");
    const userIds = existingUsers.map((u) => u.id);
    const escalationsData = generateClientEscalations(20, userIds);
    await db.insert(resellerEscalations).values(escalationsData).onConflictDoNothing();

    logger.info(`   ✅ Seeded ${escalationsData.length} client escalations`);

    // 5. Seed Escalation Assignments
    logger.info("\n📌 Seeding Escalation Assignments...");
    const assignmentsData = generateEscalationAssignments(escalationsData);
    if (assignmentsData.length > 0) {
      await db.insert(escalationAssignments).values(assignmentsData).onConflictDoNothing();
    }
    logger.info(`   ✅ Seeded ${assignmentsData.length} escalation assignments`);

    // 6. Seed AI Monitoring Logs - requires existing users and orgs (FK constraints)
    let aiLogsCount = 0;
    if (hasUsers && hasOrgs) {
      logger.info("\n🤖 Seeding AI Monitoring Logs (50 records)...");
      const userIds = existingUsers.map((u) => u.id);
      const orgIds = existingOrgs.map((o) => o.id);
      const aiLogsData = generateAIMonitoringLogsWithRefs(50, userIds, orgIds);
      for (let i = 0; i < aiLogsData.length; i += 25) {
        const batch = aiLogsData.slice(i, i + 25);
        await db.insert(aiGenerationHistory).values(batch).onConflictDoNothing();
      }
      aiLogsCount = aiLogsData.length;
      logger.info(`   ✅ Seeded ${aiLogsCount} AI monitoring log entries`);
    } else {
      logger.info("\n🤖 Skipping AI Monitoring Logs (requires users and orgs for FK constraints)");
    }

    // Summary of generated but not seeded data (tables don't exist yet)
    logger.info("\n📊 Generated Data (pending table creation):");
    const healthMetrics = generatePlatformHealthMetrics(30);
    logger.info(`   - Platform Health Metrics: ${healthMetrics.length} daily records ready`);
    const cacheStats = generateCacheMonitoringStats(48);
    logger.info(`   - Cache Monitoring Stats: ${cacheStats.length} hourly records ready`);

    logger.info("\n═══════════════════════════════════════════════════════════════");
    logger.info("✅ HALOGATE ADMIN OPERATIONS SEED COMPLETE");
    logger.info("   Seeded to existing tables:");
    logger.info(`     - Audit Logs: ${auditLogsData.length} records`);
    logger.info(`     - Access Review Campaigns: ${campaignsData.length} records`);
    logger.info(`     - Access Review Certifications: ${certificationsCount} records`);
    logger.info(`     - Client Escalations: ${escalationsData.length} records`);
    logger.info(`     - Escalation Assignments: ${assignmentsData.length} records`);
    logger.info(`     - AI Monitoring Logs: ${aiLogsCount} records`);
    logger.info("   Data generators ready (add tables to schema):");
    logger.info("     - Platform Health Metrics: 30 daily records");
    logger.info("     - Cache Monitoring Stats: 48 hourly records (3 layers)");
    logger.info("═══════════════════════════════════════════════════════════════\n");

    return {
      auditLogs: auditLogsData.length,
      accessReviewCampaigns: campaignsData.length,
      accessReviewCertifications: certificationsCount,
      clientEscalations: escalationsData.length,
      escalationAssignments: assignmentsData.length,
      aiMonitoringLogs: aiLogsCount,
    };
  } catch (error) {
    logger.error("\n❌ HALOGATE ADMIN OPERATIONS SEED FAILED");
    logger.error("   Error:", error instanceof Error ? error.message : error);
    throw error;
  }
}
