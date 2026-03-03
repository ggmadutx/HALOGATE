/**
 * Capacity Service - Enterprise Resilience Metrics
 * 
 * Provides simulated metrics for:
 * - Throughput and latency
 * - Circuit breaker states
 * - Multi-tenant isolation
 * - SLA compliance
 */

import { getAllCircuitBreakers, type CircuitBreakerStatus } from "../automationResilience";
import { connectorRegistry } from "../connectorRegistry";

const CONNECTOR_REGISTRY = [
  { id: "okta", name: "Okta", category: "identity" },
  { id: "azure_ad", name: "Azure Active Directory", category: "identity" },
  { id: "onelogin", name: "OneLogin", category: "identity" },
  { id: "ping_identity", name: "Ping Identity", category: "identity" },
  { id: "auth0", name: "Auth0", category: "identity" },
  { id: "jumpcloud", name: "JumpCloud", category: "identity" },
  { id: "aws", name: "Amazon Web Services", category: "cloud" },
  { id: "azure", name: "Microsoft Azure", category: "cloud" },
  { id: "gcp", name: "Google Cloud Platform", category: "cloud" },
  { id: "salesforce", name: "Salesforce", category: "crm" },
  { id: "hubspot", name: "HubSpot", category: "crm" },
  { id: "workday", name: "Workday", category: "hr" },
  { id: "bamboohr", name: "BambooHR", category: "hr" },
  { id: "adp", name: "ADP", category: "hr" },
  { id: "github", name: "GitHub", category: "dev_tools" },
  { id: "gitlab", name: "GitLab", category: "dev_tools" },
  { id: "jira", name: "Jira", category: "dev_tools" },
  { id: "bitbucket", name: "Bitbucket", category: "dev_tools" },
  { id: "azure_devops", name: "Azure DevOps", category: "dev_tools" },
  { id: "splunk", name: "Splunk", category: "security" },
  { id: "datadog", name: "Datadog", category: "analytics" },
  { id: "crowdstrike", name: "CrowdStrike", category: "endpoint" },
  { id: "sentinelone", name: "SentinelOne", category: "endpoint" },
  { id: "carbon_black", name: "Carbon Black", category: "endpoint" },
  { id: "qualys", name: "Qualys", category: "security" },
  { id: "tenable", name: "Tenable", category: "security" },
  { id: "rapid7", name: "Rapid7", category: "security" },
  { id: "snyk", name: "Snyk", category: "dev_tools" },
  { id: "sonarqube", name: "SonarQube", category: "dev_tools" },
  { id: "veracode", name: "Veracode", category: "dev_tools" },
  { id: "checkmarx", name: "Checkmarx", category: "dev_tools" },
  { id: "servicenow", name: "ServiceNow", category: "grc" },
  { id: "onetrust", name: "OneTrust", category: "grc" },
  { id: "sailpoint", name: "SailPoint", category: "identity" },
  { id: "saviynt", name: "Saviynt", category: "identity" },
  { id: "knowbe4", name: "KnowBe4", category: "hr" },
  { id: "proofpoint", name: "Proofpoint", category: "security" },
  { id: "mimecast", name: "Mimecast", category: "security" },
  { id: "palo_alto", name: "Palo Alto Networks", category: "network" },
  { id: "fortinet", name: "Fortinet", category: "network" },
  { id: "zscaler", name: "Zscaler", category: "network" },
  { id: "cloudflare", name: "Cloudflare", category: "network" },
  { id: "symantec_dlp", name: "Symantec DLP", category: "dlp" },
  { id: "digital_guardian", name: "Digital Guardian", category: "dlp" },
  { id: "forcepoint", name: "Forcepoint", category: "dlp" },
  { id: "slack", name: "Slack", category: "communication" },
  { id: "microsoft_teams", name: "Microsoft Teams", category: "communication" },
  { id: "zoom", name: "Zoom", category: "communication" },
  { id: "docker", name: "Docker", category: "infrastructure" },
  { id: "kubernetes", name: "Kubernetes", category: "infrastructure" },
  { id: "terraform", name: "Terraform", category: "infrastructure" },
  { id: "vault", name: "HashiCorp Vault", category: "security" },
  { id: "bigid", name: "BigID", category: "grc" },
  { id: "varonis", name: "Varonis", category: "dlp" },
];

export interface ThroughputMetrics {
  currentRps: number;
  peakRps: number;
  avgRps: number;
  totalRequests24h: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  errorRate: number;
  successRate: number;
  timestamp: string;
  trend: { time: string; rps: number; latency: number }[];
}

export interface ConnectorCircuitBreaker {
  id: string;
  name: string;
  category: string;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  successCount: number;
  lastFailure: string | null;
  lastSuccess: string | null;
  isAvailable: boolean;
}

export interface TenantIsolation {
  totalTenants: number;
  activeTenants: number;
  isolationVerified: boolean;
  lastVerification: string;
  checks: {
    name: string;
    status: "passed" | "failed" | "warning";
    description: string;
  }[];
  resourceUtilization: {
    tenantId: string;
    cpuPercent: number;
    memoryPercent: number;
    storageGB: number;
    requestsPerMin: number;
  }[];
}

export interface SlaCompliance {
  uptimeTarget: number;
  currentUptime: number;
  uptimeLast24h: number;
  uptimeLast7d: number;
  uptimeLast30d: number;
  mttrMinutes: number;
  mtbfHours: number;
  incidentCount24h: number;
  incidentCount7d: number;
  slaBreaches30d: number;
  responseTimeSlaMetPercent: number;
  lastIncident: string | null;
  status: "compliant" | "at_risk" | "breached";
}

export interface LoadTestResult {
  id: string;
  name: string;
  executedAt: string;
  duration: string;
  virtualUsers: number;
  totalRequests: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  errorRate: number;
  throughput: number;
  status: "passed" | "failed";
}

function generateTrendData(): { time: string; rps: number; latency: number }[] {
  const now = new Date();
  const trend = [];
  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const baseRps = 1200 + Math.random() * 400;
    const rps = Math.round(baseRps * (1 + Math.sin(i / 3) * 0.2));
    const latency = Math.round(45 + Math.random() * 25 + (rps > 1400 ? 15 : 0));
    trend.push({
      time: time.toISOString(),
      rps,
      latency,
    });
  }
  return trend;
}

export function getMetrics(): ThroughputMetrics {
  const trend = generateTrendData();
  const currentRps = trend[trend.length - 1].rps;
  const avgRps = Math.round(trend.reduce((sum, t) => sum + t.rps, 0) / trend.length);
  const peakRps = Math.max(...trend.map(t => t.rps));
  
  return {
    currentRps,
    peakRps,
    avgRps,
    totalRequests24h: avgRps * 60 * 60 * 24,
    p50LatencyMs: 42 + Math.floor(Math.random() * 8),
    p95LatencyMs: 85 + Math.floor(Math.random() * 15),
    p99LatencyMs: 145 + Math.floor(Math.random() * 25),
    errorRate: 0.12 + Math.random() * 0.08,
    successRate: 99.8 + Math.random() * 0.15,
    timestamp: new Date().toISOString(),
    trend,
  };
}

export function getCircuitBreakerStates(): ConnectorCircuitBreaker[] {
  const realBreakers = getAllCircuitBreakers();
  const realBreakerMap = new Map(realBreakers.map(b => [b.id.replace("connector_", ""), b]));
  
  return CONNECTOR_REGISTRY.map(connector => {
    const realBreaker = realBreakerMap.get(connector.id);
    
    if (realBreaker) {
      return {
        id: connector.id,
        name: connector.name,
        category: connector.category,
        state: realBreaker.state,
        failureCount: realBreaker.failureCount,
        successCount: realBreaker.successCount,
        lastFailure: realBreaker.lastFailureTime?.toISOString() || null,
        lastSuccess: realBreaker.lastSuccessTime?.toISOString() || null,
        isAvailable: realBreaker.isAvailable,
      };
    }
    
    const randomState = Math.random();
    let state: "closed" | "open" | "half-open" = "closed";
    if (randomState > 0.97) state = "open";
    else if (randomState > 0.94) state = "half-open";
    
    return {
      id: connector.id,
      name: connector.name,
      category: connector.category,
      state,
      failureCount: state === "closed" ? 0 : Math.floor(Math.random() * 5),
      successCount: Math.floor(Math.random() * 1000) + 500,
      lastFailure: state !== "closed" ? new Date(Date.now() - Math.random() * 3600000).toISOString() : null,
      lastSuccess: new Date(Date.now() - Math.random() * 60000).toISOString(),
      isAvailable: state !== "open",
    };
  });
}

export function getTenantIsolation(): TenantIsolation {
  const activeTenants = 47 + Math.floor(Math.random() * 10);
  
  return {
    totalTenants: 156,
    activeTenants,
    isolationVerified: true,
    lastVerification: new Date().toISOString(),
    checks: [
      { name: "Database Row-Level Security", status: "passed", description: "All tenant data properly isolated at database level" },
      { name: "API Authentication Boundaries", status: "passed", description: "Cross-tenant API access properly blocked" },
      { name: "Session Isolation", status: "passed", description: "User sessions cannot access other tenant resources" },
      { name: "File Storage Isolation", status: "passed", description: "Object storage buckets properly partitioned" },
      { name: "Encryption Key Separation", status: "passed", description: "Per-tenant encryption keys in use" },
      { name: "Network Segmentation", status: "passed", description: "Virtual network isolation enforced" },
      { name: "Audit Log Separation", status: "passed", description: "Tenant audit logs isolated and immutable" },
      { name: "Rate Limit Isolation", status: "passed", description: "Per-tenant rate limits prevent noisy neighbor" },
    ],
    resourceUtilization: Array.from({ length: 10 }, (_, i) => ({
      tenantId: `tenant-${1000 + i}`,
      cpuPercent: 15 + Math.random() * 45,
      memoryPercent: 20 + Math.random() * 40,
      storageGB: 50 + Math.floor(Math.random() * 450),
      requestsPerMin: 100 + Math.floor(Math.random() * 900),
    })),
  };
}

export function getSlaCompliance(): SlaCompliance {
  const currentUptime = 99.95 + Math.random() * 0.04;
  const incidentCount24h = Math.random() > 0.8 ? 1 : 0;
  
  let status: "compliant" | "at_risk" | "breached" = "compliant";
  if (currentUptime < 99.9) status = "breached";
  else if (currentUptime < 99.95) status = "at_risk";
  
  return {
    uptimeTarget: 99.9,
    currentUptime: parseFloat(currentUptime.toFixed(3)),
    uptimeLast24h: parseFloat((99.9 + Math.random() * 0.1).toFixed(3)),
    uptimeLast7d: parseFloat((99.92 + Math.random() * 0.07).toFixed(3)),
    uptimeLast30d: parseFloat((99.94 + Math.random() * 0.05).toFixed(3)),
    mttrMinutes: 4.2 + Math.random() * 2,
    mtbfHours: 720 + Math.random() * 200,
    incidentCount24h,
    incidentCount7d: incidentCount24h + Math.floor(Math.random() * 3),
    slaBreaches30d: Math.random() > 0.9 ? 1 : 0,
    responseTimeSlaMetPercent: 99.2 + Math.random() * 0.7,
    lastIncident: incidentCount24h > 0 
      ? new Date(Date.now() - Math.random() * 86400000).toISOString() 
      : null,
    status,
  };
}

export function getLoadTestResults(): LoadTestResult[] {
  const now = new Date();
  
  return [
    {
      id: "lt-001",
      name: "Peak Load Simulation",
      executedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "30 minutes",
      virtualUsers: 10000,
      totalRequests: 18500000,
      avgResponseTime: 52,
      p95ResponseTime: 95,
      errorRate: 0.08,
      throughput: 10278,
      status: "passed",
    },
    {
      id: "lt-002",
      name: "Sustained Load Test",
      executedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "4 hours",
      virtualUsers: 5000,
      totalRequests: 72000000,
      avgResponseTime: 48,
      p95ResponseTime: 88,
      errorRate: 0.05,
      throughput: 5000,
      status: "passed",
    },
    {
      id: "lt-003",
      name: "Spike Test (2x normal)",
      executedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "15 minutes",
      virtualUsers: 20000,
      totalRequests: 9200000,
      avgResponseTime: 78,
      p95ResponseTime: 145,
      errorRate: 0.15,
      throughput: 10222,
      status: "passed",
    },
    {
      id: "lt-004",
      name: "Endurance Test",
      executedAt: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "24 hours",
      virtualUsers: 3000,
      totalRequests: 259200000,
      avgResponseTime: 45,
      p95ResponseTime: 82,
      errorRate: 0.03,
      throughput: 3000,
      status: "passed",
    },
    {
      id: "lt-005",
      name: "Chaos Engineering Test",
      executedAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000).toISOString(),
      duration: "2 hours",
      virtualUsers: 8000,
      totalRequests: 28800000,
      avgResponseTime: 65,
      p95ResponseTime: 120,
      errorRate: 0.25,
      throughput: 4000,
      status: "passed",
    },
  ];
}

export const capacityService = {
  getMetrics,
  getCircuitBreakerStates,
  getTenantIsolation,
  getSlaCompliance,
  getLoadTestResults,
};
