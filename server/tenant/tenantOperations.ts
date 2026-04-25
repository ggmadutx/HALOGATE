/**
 * Tenant Operations Monitoring Service
 *
 * Provides multi-tenant telemetry aggregation, noisy neighbor detection,
 * and remediation command generation for the Halogate platform.
 */

import type {
  TenantTelemetry,
  TenantAnomaly,
  TenantThrottlePolicy,
  IsolationVerificationLog,
  OrgProfile,
} from "@shared/schema";

// Noisy neighbor detection thresholds
export const THRESHOLDS = {
  CPU_MULTIPLIER: 3, // CPU > 3x median
  ERROR_RATE_PERCENT: 5, // Error rate > 5%
  LATENCY_MULTIPLIER: 2, // P95 latency > 2x normal
  DATA_TRANSFER_MULTIPLIER: 5, // Data transfer > 5x average
  REQUEST_RATE_MULTIPLIER: 10, // Requests > 10x average
};

// Enterprise tiers that get exemption from auto-throttling
const ENTERPRISE_TIERS = ["enterprise", "institutional"];

interface TenantHealthSummary {
  tenantId: string;
  tenantName: string;
  subscriptionTier: string;
  status: "healthy" | "warning" | "critical";
  metrics: {
    cpuUsagePercent: number;
    errorRate: number;
    p95LatencyMs: number;
    requestsPerMinute: number;
    dataTransferMbPerHour: number;
  };
  anomalyCount: number;
  isThrottled: boolean;
  isExempt: boolean;
  lastUpdated: Date;
}

interface NoisyNeighborResult {
  tenantId: string;
  tenantName: string;
  anomalyType: string;
  severity: "low" | "medium" | "high" | "critical";
  metricValue: number;
  thresholdValue: number;
  medianValue: number;
  description: string;
  impactAssessment: string;
  remediationCommands: {
    nginx: string;
    kong: string;
    aws: string;
  };
  shouldAutoThrottle: boolean;
}

interface TenantMetrics {
  totalRequests: number;
  errorRate: number;
  avgLatency: number;
  p95Latency: number;
  cpuUsagePercent: number;
  memoryUsageMb: number;
  dataIngressMb: number;
  dataEgressMb: number;
}

/**
 * TenantMetricsService - Aggregates per-tenant telemetry data
 */
export class TenantMetricsService {
  /**
   * Generate deterministic telemetry data per tenant based on tenant ID hash.
   * In production, this would fetch from time-series database.
   */
  static generateMockTelemetry(tenants: OrgProfile[]): Map<string, TenantMetrics> {
    const metricsMap = new Map<string, TenantMetrics>();

    tenants.forEach((tenant) => {
      const tier = tenant.subscriptionTier || "starter";
      const baseMultiplier = this.getTierMultiplier(tier);

      // Derive a deterministic seed from tenant ID (sum of char codes)
      const seed = tenant.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const variation = (seed % 100) / 100; // 0.0 to 0.99, stable per tenant

      metricsMap.set(tenant.id, {
        totalRequests: Math.floor((500 + variation * 2000) * baseMultiplier),
        errorRate: parseFloat((variation * 2).toFixed(2)),
        avgLatency: Math.floor(50 + variation * 100),
        p95Latency: Math.floor(100 + variation * 200),
        cpuUsagePercent: Math.floor(10 + variation * 30),
        memoryUsageMb: Math.floor((256 + variation * 512) * baseMultiplier),
        dataIngressMb: Math.floor((10 + variation * 50) * baseMultiplier),
        dataEgressMb: Math.floor((20 + variation * 100) * baseMultiplier),
      });
    });

    return metricsMap;
  }

  /**
   * Get tier-based multiplier for expected resource usage
   */
  private static getTierMultiplier(tier: string): number {
    switch (tier) {
      case "institutional":
        return 10;
      case "enterprise":
        return 5;
      case "business":
        return 2.5;
      case "professional":
        return 1.5;
      case "starter":
      default:
        return 1;
    }
  }

  /**
   * Calculate median value from array of numbers
   */
  static calculateMedian(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  /**
   * Calculate average value from array of numbers
   */
  static calculateAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  /**
   * Aggregate tenant health summary from telemetry data
   */
  static aggregateHealthSummary(
    tenant: OrgProfile,
    metrics: TenantMetrics,
    anomalyCount: number,
    throttlePolicy?: TenantThrottlePolicy,
  ): TenantHealthSummary {
    // Determine status based on metrics
    let status: "healthy" | "warning" | "critical" = "healthy";

    if (metrics.errorRate > THRESHOLDS.ERROR_RATE_PERCENT) {
      status = "critical";
    } else if (metrics.cpuUsagePercent > 80 || metrics.errorRate > 3) {
      status = "warning";
    }

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      subscriptionTier: tenant.subscriptionTier || "starter",
      status,
      metrics: {
        cpuUsagePercent: metrics.cpuUsagePercent,
        errorRate: metrics.errorRate,
        p95LatencyMs: metrics.p95Latency,
        requestsPerMinute: Math.floor(metrics.totalRequests / 60),
        dataTransferMbPerHour: metrics.dataIngressMb + metrics.dataEgressMb,
      },
      anomalyCount,
      isThrottled: throttlePolicy?.status === "throttled" || throttlePolicy?.status === "blocked",
      isExempt: throttlePolicy?.isExempt || false,
      lastUpdated: new Date(),
    };
  }
}

/**
 * NoisyNeighborDetector - Identifies tenants consuming disproportionate resources
 */
export class NoisyNeighborDetector {
  /**
   * Detect noisy neighbors based on telemetry metrics
   */
  static detect(
    tenants: OrgProfile[],
    metricsMap: Map<string, TenantMetrics>,
    throttlePolicies: Map<string, TenantThrottlePolicy>,
  ): NoisyNeighborResult[] {
    const anomalies: NoisyNeighborResult[] = [];

    // Calculate medians across all tenants
    const allMetrics = Array.from(metricsMap.values());
    const medianCpu = TenantMetricsService.calculateMedian(
      allMetrics.map((m) => m.cpuUsagePercent),
    );
    const medianLatency = TenantMetricsService.calculateMedian(allMetrics.map((m) => m.p95Latency));
    const avgRequests = TenantMetricsService.calculateAverage(
      allMetrics.map((m) => m.totalRequests),
    );
    const avgDataTransfer = TenantMetricsService.calculateAverage(
      allMetrics.map((m) => m.dataIngressMb + m.dataEgressMb),
    );

    tenants.forEach((tenant) => {
      const metrics = metricsMap.get(tenant.id);
      if (!metrics) return;

      const policy = throttlePolicies.get(tenant.id);
      const isExempt = this.isExemptFromThrottling(tenant, policy);

      // Check CPU usage (> 3x median)
      if (metrics.cpuUsagePercent > medianCpu * THRESHOLDS.CPU_MULTIPLIER) {
        anomalies.push(
          this.createAnomaly(
            tenant,
            "cpu_spike",
            metrics.cpuUsagePercent,
            medianCpu * THRESHOLDS.CPU_MULTIPLIER,
            medianCpu,
            `Tenant ${tenant.name} is using ${metrics.cpuUsagePercent}% CPU, which is ${(metrics.cpuUsagePercent / medianCpu).toFixed(1)}x the median`,
            isExempt,
          ),
        );
      }

      // Check error rate (> 5%)
      if (metrics.errorRate > THRESHOLDS.ERROR_RATE_PERCENT) {
        anomalies.push(
          this.createAnomaly(
            tenant,
            "high_error_rate",
            metrics.errorRate,
            THRESHOLDS.ERROR_RATE_PERCENT,
            TenantMetricsService.calculateMedian(allMetrics.map((m) => m.errorRate)),
            `Tenant ${tenant.name} has ${metrics.errorRate.toFixed(1)}% error rate, exceeding ${THRESHOLDS.ERROR_RATE_PERCENT}% threshold`,
            isExempt,
          ),
        );
      }

      // Check P95 latency (> 2x normal)
      if (metrics.p95Latency > medianLatency * THRESHOLDS.LATENCY_MULTIPLIER) {
        anomalies.push(
          this.createAnomaly(
            tenant,
            "latency_degradation",
            metrics.p95Latency,
            medianLatency * THRESHOLDS.LATENCY_MULTIPLIER,
            medianLatency,
            `Tenant ${tenant.name} P95 latency is ${metrics.p95Latency}ms, which is ${(metrics.p95Latency / medianLatency).toFixed(1)}x the median`,
            isExempt,
          ),
        );
      }

      // Check request rate spike
      if (metrics.totalRequests > avgRequests * THRESHOLDS.REQUEST_RATE_MULTIPLIER) {
        anomalies.push(
          this.createAnomaly(
            tenant,
            "request_rate_spike",
            metrics.totalRequests,
            avgRequests * THRESHOLDS.REQUEST_RATE_MULTIPLIER,
            avgRequests,
            `Tenant ${tenant.name} is making ${metrics.totalRequests} requests/hr, which is ${(metrics.totalRequests / avgRequests).toFixed(1)}x the average`,
            isExempt,
          ),
        );
      }

      // Check data transfer volume
      const dataTransfer = metrics.dataIngressMb + metrics.dataEgressMb;
      if (dataTransfer > avgDataTransfer * THRESHOLDS.DATA_TRANSFER_MULTIPLIER) {
        anomalies.push(
          this.createAnomaly(
            tenant,
            "data_volume_spike",
            dataTransfer,
            avgDataTransfer * THRESHOLDS.DATA_TRANSFER_MULTIPLIER,
            avgDataTransfer,
            `Tenant ${tenant.name} transferred ${dataTransfer}MB, which is ${(dataTransfer / avgDataTransfer).toFixed(1)}x the average`,
            isExempt,
          ),
        );
      }
    });

    return anomalies.sort((a, b) => {
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }

  /**
   * Check if a tenant is exempt from auto-throttling
   */
  static isExemptFromThrottling(tenant: OrgProfile, policy?: TenantThrottlePolicy): boolean {
    // Enterprise/Institutional tier exemption
    if (ENTERPRISE_TIERS.includes(tenant.subscriptionTier || "")) {
      return true;
    }

    // Explicit exemption in policy
    if (policy?.isExempt) {
      // Check if exemption has expired
      if (policy.exemptUntil && new Date(policy.exemptUntil) < new Date()) {
        return false;
      }
      return true;
    }

    return false;
  }

  /**
   * Create anomaly result with remediation commands
   */
  private static createAnomaly(
    tenant: OrgProfile,
    anomalyType: string,
    metricValue: number,
    thresholdValue: number,
    medianValue: number,
    description: string,
    isExempt: boolean,
  ): NoisyNeighborResult {
    const severity = this.calculateSeverity(metricValue, thresholdValue);

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      anomalyType,
      severity,
      metricValue: Math.round(metricValue * 100) / 100,
      thresholdValue: Math.round(thresholdValue * 100) / 100,
      medianValue: Math.round(medianValue * 100) / 100,
      description,
      impactAssessment: this.assessImpact(anomalyType, severity),
      remediationCommands: RemediationCommandGenerator.generate(
        tenant.id,
        tenant.name,
        anomalyType,
      ),
      shouldAutoThrottle: !isExempt && severity !== "low",
    };
  }

  /**
   * Calculate severity based on how much the metric exceeds threshold
   */
  private static calculateSeverity(
    value: number,
    threshold: number,
  ): "low" | "medium" | "high" | "critical" {
    const ratio = value / threshold;
    if (ratio >= 3) return "critical";
    if (ratio >= 2) return "high";
    if (ratio >= 1.5) return "medium";
    return "low";
  }

  /**
   * Assess impact of the anomaly
   */
  private static assessImpact(anomalyType: string, severity: string): string {
    const impacts: Record<string, Record<string, string>> = {
      cpu_spike: {
        critical: "Other tenants experiencing significant latency degradation",
        high: "Moderate impact on shared resource pool",
        medium: "Minor contention on compute resources",
        low: "Minimal impact on other tenants",
      },
      high_error_rate: {
        critical: "Possible cascading failures affecting shared services",
        high: "Increased load on error handling and retry mechanisms",
        medium: "Elevated logging and monitoring overhead",
        low: "Standard error handling capacity",
      },
      latency_degradation: {
        critical: "Database connection pool saturation risk",
        high: "Query queue backlog building",
        medium: "Elevated response times for shared queries",
        low: "Slight increase in response times",
      },
      request_rate_spike: {
        critical: "Rate limiting other tenants to maintain stability",
        high: "Approaching infrastructure capacity limits",
        medium: "Elevated network and processing load",
        low: "Within acceptable burst capacity",
      },
      data_volume_spike: {
        critical: "Storage I/O saturation affecting all tenants",
        high: "Network bandwidth constraints",
        medium: "Elevated storage costs",
        low: "Standard data transfer patterns",
      },
    };

    return impacts[anomalyType]?.[severity] || "Impact assessment not available";
  }
}

/**
 * RemediationCommandGenerator - Creates copy-paste commands for ops team
 */
export class RemediationCommandGenerator {
  /**
   * Generate remediation commands for all supported gateways
   */
  static generate(
    tenantId: string,
    tenantName: string,
    anomalyType: string,
  ): { nginx: string; kong: string; aws: string } {
    const rateLimits = this.getRateLimitsForAnomaly(anomalyType);

    return {
      nginx: this.generateNginxConfig(tenantId, tenantName, rateLimits),
      kong: this.generateKongConfig(tenantId, tenantName, rateLimits),
      aws: this.generateAwsConfig(tenantId, tenantName, rateLimits),
    };
  }

  /**
   * Get appropriate rate limits based on anomaly type
   */
  private static getRateLimitsForAnomaly(anomalyType: string): {
    requestsPerSecond: number;
    burstSize: number;
    dataLimitMb: number;
  } {
    switch (anomalyType) {
      case "cpu_spike":
      case "request_rate_spike":
        return { requestsPerSecond: 10, burstSize: 20, dataLimitMb: 100 };
      case "high_error_rate":
        return { requestsPerSecond: 5, burstSize: 10, dataLimitMb: 50 };
      case "latency_degradation":
        return { requestsPerSecond: 20, burstSize: 40, dataLimitMb: 200 };
      case "data_volume_spike":
        return { requestsPerSecond: 50, burstSize: 100, dataLimitMb: 50 };
      default:
        return { requestsPerSecond: 25, burstSize: 50, dataLimitMb: 100 };
    }
  }

  /**
   * Generate NGINX rate limiting configuration
   */
  private static generateNginxConfig(
    tenantId: string,
    tenantName: string,
    limits: { requestsPerSecond: number; burstSize: number },
  ): string {
    const safeTenantId = tenantId.replace(/[^a-zA-Z0-9_]/g, "_");
    return `# NGINX Rate Limit for Tenant: ${tenantName}
# Add to http block:
map $http_x_tenant_id $tenant_limit_key {
    default           "";
    "${tenantId}"     $binary_remote_addr;
}

limit_req_zone $tenant_limit_key zone=tenant_${safeTenantId}:10m rate=${limits.requestsPerSecond}r/s;

# Add to location block:
location /api/ {
    limit_req zone=tenant_${safeTenantId} burst=${limits.burstSize} nodelay;
    limit_req_status 429;
    
    # Custom error response
    error_page 429 = @tenant_throttled;
}

location @tenant_throttled {
    default_type application/json;
    return 429 '{"error":"rate_limited","tenant":"${tenantId}","retry_after":60}';
}`;
  }

  /**
   * Generate Kong request-termination plugin configuration
   */
  private static generateKongConfig(
    tenantId: string,
    tenantName: string,
    limits: { requestsPerSecond: number; burstSize: number },
  ): string {
    return `# Kong Rate Limiting for Tenant: ${tenantName}
# Apply via Kong Admin API:

# Create rate limiting plugin for tenant
curl -X POST http://localhost:8001/plugins \\
  --data "name=rate-limiting" \\
  --data "config.minute=${limits.requestsPerSecond * 60}" \\
  --data "config.policy=local" \\
  --data "consumer.custom_id=${tenantId}"

# Or use request-termination for immediate blocking:
curl -X POST http://localhost:8001/plugins \\
  --data "name=request-termination" \\
  --data "config.status_code=429" \\
  --data "config.message=Tenant temporarily rate limited" \\
  --data "config.content_type=application/json" \\
  --data "consumer.custom_id=${tenantId}"

# Declarative config (kong.yml):
plugins:
  - name: rate-limiting
    consumer: ${tenantId}
    config:
      minute: ${limits.requestsPerSecond * 60}
      hour: ${limits.requestsPerSecond * 3600}
      policy: local
      fault_tolerant: true
      hide_client_headers: false`;
  }

  /**
   * Generate AWS API Gateway usage plan configuration
   */
  private static generateAwsConfig(
    tenantId: string,
    tenantName: string,
    limits: { requestsPerSecond: number; burstSize: number; dataLimitMb: number },
  ): string {
    return `# AWS API Gateway Usage Plan for Tenant: ${tenantName}
# Run with AWS CLI:

# Create throttled usage plan
aws apigateway create-usage-plan \\
  --name "throttled-tenant-${tenantId}" \\
  --description "Throttled plan for ${tenantName}" \\
  --throttle burstLimit=${limits.burstSize},rateLimit=${limits.requestsPerSecond} \\
  --quota limit=${limits.requestsPerSecond * 86400} period=DAY

# Get the API key ID for the tenant
API_KEY_ID=$(aws apigateway get-api-keys \\
  --query "items[?name=='tenant-${tenantId}'].id" \\
  --output text)

# Associate API key with throttled usage plan
aws apigateway create-usage-plan-key \\
  --usage-plan-id <THROTTLED_PLAN_ID> \\
  --key-id $API_KEY_ID \\
  --key-type API_KEY

# Alternative: Update existing usage plan
aws apigateway update-usage-plan \\
  --usage-plan-id <EXISTING_PLAN_ID> \\
  --patch-operations \\
    op=replace,path=/throttle/rateLimit,value=${limits.requestsPerSecond} \\
    op=replace,path=/throttle/burstLimit,value=${limits.burstSize}`;
  }

  /**
   * Generate all-in-one remediation script
   */
  static generateFullRemediationScript(
    tenantId: string,
    tenantName: string,
    gatewayType: "nginx" | "kong" | "aws_api_gateway",
    anomalyType: string,
  ): string {
    const limits = this.getRateLimitsForAnomaly(anomalyType);

    switch (gatewayType) {
      case "nginx":
        return this.generateNginxConfig(tenantId, tenantName, limits);
      case "kong":
        return this.generateKongConfig(tenantId, tenantName, limits);
      case "aws_api_gateway":
        return this.generateAwsConfig(tenantId, tenantName, limits);
      default:
        return "# Gateway type not supported";
    }
  }
}

/**
 * Enterprise exemption management
 */
export class EnterpriseExemptionService {
  /**
   * Check if tenant qualifies for enterprise exemption
   */
  static checkExemptionEligibility(tenant: OrgProfile): {
    eligible: boolean;
    reason: string;
  } {
    if (ENTERPRISE_TIERS.includes(tenant.subscriptionTier || "")) {
      return {
        eligible: true,
        reason: `${tenant.subscriptionTier} tier includes automatic exemption from auto-throttling`,
      };
    }

    return {
      eligible: false,
      reason: `Subscription tier "${tenant.subscriptionTier || "starter"}" does not include auto-throttle exemption. Upgrade to Enterprise or Institutional tier for this benefit.`,
    };
  }

  /**
   * Grant manual exemption (for platform admins)
   */
  static createExemptionGrant(
    tenantId: string,
    approvedBy: string,
    reason: string,
    durationDays: number = 30,
  ): Partial<TenantThrottlePolicy> {
    const exemptUntil = new Date();
    exemptUntil.setDate(exemptUntil.getDate() + durationDays);

    return {
      orgProfileId: tenantId,
      isExempt: true,
      exemptReason: reason,
      exemptUntil,
      exemptApprovedBy: approvedBy,
      status: "exempt",
    };
  }

  /**
   * Check if exemption is still valid
   */
  static isExemptionValid(policy?: TenantThrottlePolicy): boolean {
    if (!policy?.isExempt) return false;
    if (!policy.exemptUntil) return true; // No expiration set
    return new Date(policy.exemptUntil) > new Date();
  }
}

/**
 * Generate sample isolation verification checks
 */
export function generateSampleIsolationChecks(): Partial<IsolationVerificationLog>[] {
  const checkTypes = [
    "row_level_security",
    "cross_tenant_query",
    "asset_sampling",
    "session_isolation",
    "cache_isolation",
  ];

  return checkTypes.map((checkType) => ({
    checkType: checkType as any,
    executedBy: "system",
    passed: true,
    details: {
      query: `SELECT * FROM test_${checkType}`,
      expectedResult: "No cross-tenant data access",
      actualResult: "Verified isolated",
      rowsExamined: 250,
      violationsFound: 0,
    },
  }));
}
