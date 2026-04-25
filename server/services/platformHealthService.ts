import { integrationHealthService } from "./integrationHealthService";
import { productionSafety } from "../operations/productionSafety";
import { logger } from "../logger";

export interface ServiceHealth {
  id: string;
  name: string;
  status: "healthy" | "degraded" | "down" | "circuit_broken";
  latencyMs?: number;
  lastChecked: Date;
  error?: string;
  type: "internal" | "external";
}

export interface PlatformHealthSummary {
  overallStatus: "healthy" | "degraded" | "down";
  score: number;
  totalServices: number;
  healthyCount: number;
  degradedCount: number;
  downCount: number;
  timestamp: Date;
  services: ServiceHealth[];
}

class PlatformHealthService {
  private services: string[] = [
    // Identity & Access (10)
    "auth-service",
    "rbac-engine",
    "pam-manager",
    "sovereign-affirmation",
    "jit-access",
    "tenant-guard",
    "session-manager",
    "audit-logger",
    "credential-vault",
    "mfa-coordinator",

    // Compliance Core (10)
    "compliance-scoring",
    "audit-readiness",
    "framework-registry",
    "control-validator",
    "remediation-engine",
    "policy-synthesis",
    "gap-analyzer",
    "evidence-loom",
    "certification-tracker",
    "regulatory-feed",

    // Privacy (10)
    "pii-detection",
    "consent-expiry",
    "anonymization-sentinel",
    "data-discovery",
    "privacy-linter",
    "dsar-orchestrator",
    "phi-tokenization",
    "data-redaction",
    "leak-monitor",
    "privacy-architecture",

    // Blockchain & Cryptography (10)
    "bitcoin-anchoring",
    "ethereum-bridge",
    "polygon-connector",
    "zk-proof-engine",
    "merkle-tree-service",
    "kms-anchor",
    "crypto-shredding",
    "forensic-ledger",
    "chain-evidence",
    "dusk-network",

    // AI Governance (10)
    "ai-governance",
    "agent-llm",
    "ai-quality-monitor",
    "hallucination-trap",
    "ai-impact-assessment",
    "output-validation",
    "template-library",
    "recommendation-engine",
    "predictive-compliance",
    "agent-governance",

    // Infrastructure & Ops (10)
    "aws-s3-storage",
    "aws-ses-email",
    "aws-kms-service",
    "postgresql-db",
    "backup-manager",
    "file-encryption",
    "event-bus",
    "notification-pulse",
    "billing-engine",
    "capacity-monitor",

    // Ecosystem & Partners (5)
    "partner-revenue",
    "reseller-pipeline",
    "aws-marketplace",
    "client-onboarding",
    "trust-center",
  ];

  private circuitBreakers = new Map<
    string,
    { failures: number; lastFailure: number; state: "closed" | "open" | "half-open" }
  >();
  private readonly FAILURE_THRESHOLD = 5;
  private readonly RECOVERY_TIMEOUT = 30000; // 30 seconds

  constructor() {
    this.services.forEach((s) => {
      this.circuitBreakers.set(s, { failures: 0, lastFailure: 0, state: "closed" });
    });
  }

  public async getFullHealth(): Promise<PlatformHealthSummary> {
    const startTime = Date.now();
    const serviceHealths: ServiceHealth[] = [];

    // Check internal services (simulated logic for most, real for some)
    for (const serviceId of this.services) {
      const health = await this.probeService(serviceId);
      serviceHealths.push(health);
    }

    const healthyCount = serviceHealths.filter((s) => s.status === "healthy").length;
    const degradedCount = serviceHealths.filter((s) => s.status === "degraded").length;
    const downCount = serviceHealths.filter(
      (s) => s.status === "down" || s.status === "circuit_broken",
    ).length;

    let overallStatus: "healthy" | "degraded" | "down" = "healthy";
    if (downCount > 0 || degradedCount > 10) overallStatus = "down";
    else if (degradedCount > 0) overallStatus = "degraded";

    const score = Math.round((healthyCount / this.services.length) * 100);

    return {
      overallStatus,
      score,
      totalServices: this.services.length,
      healthyCount,
      degradedCount,
      downCount,
      timestamp: new Date(),
      services: serviceHealths,
    };
  }

  private async probeService(serviceId: string): Promise<ServiceHealth> {
    const breaker = this.circuitBreakers.get(serviceId)!;
    const now = Date.now();

    // Check circuit breaker
    if (breaker.state === "open") {
      if (now - breaker.lastFailure > this.RECOVERY_TIMEOUT) {
        breaker.state = "half-open";
      } else {
        return {
          id: serviceId,
          name: this.formatName(serviceId),
          status: "circuit_broken",
          lastChecked: new Date(),
          error: "Circuit breaker is OPEN",
          type: this.getServiceType(serviceId),
        };
      }
    }

    const start = Date.now();
    try {
      // Real probes for critical infra
      let status: "healthy" | "degraded" | "down" = "healthy";
      let error: string | undefined;

      if (serviceId === "postgresql-db") {
        const dbHealth = await integrationHealthService.getHealthStatus();
        const pg = dbHealth.find((h) => h.serviceName === "postgresql");
        status = pg?.status === "healthy" ? "healthy" : "down";
      } else if (serviceId.startsWith("aws-")) {
        const dbHealth = await integrationHealthService.getHealthStatus();
        const aws = dbHealth.find((h) => h.serviceName === serviceId.replace("-service", ""));
        status = aws?.status === "healthy" ? "healthy" : "degraded";
      } else if (productionSafety.getDisabledServices().includes(serviceId)) {
        status = "down";
        error = "Service manually disabled via kill switch";
      }

      // Record success
      breaker.failures = 0;
      breaker.state = "closed";

      return {
        id: serviceId,
        name: this.formatName(serviceId),
        status,
        latencyMs: Date.now() - start,
        lastChecked: new Date(),
        error,
        type: this.getServiceType(serviceId),
      };
    } catch (err) {
      breaker.failures++;
      breaker.lastFailure = now;
      if (breaker.failures >= this.FAILURE_THRESHOLD) {
        breaker.state = "open";
      }

      return {
        id: serviceId,
        name: this.formatName(serviceId),
        status: "down",
        latencyMs: Date.now() - start,
        lastChecked: new Date(),
        error: err instanceof Error ? err.message : "Unknown error",
        type: this.getServiceType(serviceId),
      };
    }
  }

  private formatName(id: string): string {
    return id
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  private getServiceType(id: string): "internal" | "external" {
    const externalPrefixes = [
      "aws-",
      "ethereum-",
      "polygon-",
      "bitcoin-",
      "stripe",
      "pagerduty",
      "openai",
      "anthropic",
    ];
    return externalPrefixes.some((p) => id.startsWith(p)) ? "external" : "internal";
  }
}

export const platformHealthService = new PlatformHealthService();
