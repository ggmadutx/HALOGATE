import { db } from "../db";
import { controlMonitoringRecords, orgProfiles } from "@shared/schema";
import { logger } from "../logger";

const seedLogger = logger.child({ service: "AuditStage2Seed" });

interface MetricDefinition {
  controlDomain: string;
  controlId: string;
  controlName: string;
  metricName: string;
  metricCategory: string;
  targetValue: number;
  minValue: number;
  maxValue: number;
  unit: string;
  measurementFrequency: string;
}

const metricDefinitions: MetricDefinition[] = [
  {
    controlDomain: "Access Control",
    controlId: "A.9.2",
    controlName: "User Access Management",
    metricName: "Access Review Completion Rate",
    metricCategory: "Access Control",
    targetValue: 100,
    minValue: 85,
    maxValue: 98,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Access Control",
    controlId: "A.9.2.3",
    controlName: "Privileged Access Rights",
    metricName: "Privileged Account Ratio",
    metricCategory: "Access Control",
    targetValue: 5,
    minValue: 3,
    maxValue: 7,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Access Control",
    controlId: "A.9.4.2",
    controlName: "Secure Log-on Procedures",
    metricName: "MFA Adoption Rate",
    metricCategory: "Access Control",
    targetValue: 100,
    minValue: 90,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Cryptography",
    controlId: "A.10.1.1",
    controlName: "Policy on Use of Cryptographic Controls",
    metricName: "Certificate Expiry Compliance",
    metricCategory: "Cryptography",
    targetValue: 100,
    minValue: 88,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Cryptography",
    controlId: "A.10.1.2",
    controlName: "Key Management",
    metricName: "Key Rotation Compliance",
    metricCategory: "Cryptography",
    targetValue: 100,
    minValue: 75,
    maxValue: 95,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Network Security",
    controlId: "A.13.1.1",
    controlName: "Network Controls",
    metricName: "Firewall Rule Review Completion",
    metricCategory: "Network Security",
    targetValue: 100,
    minValue: 80,
    maxValue: 95,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Network Security",
    controlId: "A.12.6.1",
    controlName: "Management of Technical Vulnerabilities",
    metricName: "Vulnerability Patch Compliance",
    metricCategory: "Network Security",
    targetValue: 95,
    minValue: 70,
    maxValue: 92,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Network Security",
    controlId: "A.13.1.2",
    controlName: "Security of Network Services",
    metricName: "Intrusion Detection Coverage",
    metricCategory: "Network Security",
    targetValue: 100,
    minValue: 90,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Incident Management",
    controlId: "A.16.1.4",
    controlName: "Assessment and Decision on Events",
    metricName: "Mean Time to Detect (hours)",
    metricCategory: "Incident Management",
    targetValue: 4,
    minValue: 2,
    maxValue: 8,
    unit: "hours",
    measurementFrequency: "weekly",
  },
  {
    controlDomain: "Incident Management",
    controlId: "A.16.1.5",
    controlName: "Response to Information Security Incidents",
    metricName: "Mean Time to Respond (hours)",
    metricCategory: "Incident Management",
    targetValue: 24,
    minValue: 8,
    maxValue: 36,
    unit: "hours",
    measurementFrequency: "weekly",
  },
  {
    controlDomain: "Incident Management",
    controlId: "A.16.1.6",
    controlName: "Learning from Information Security Incidents",
    metricName: "Incident Closure Rate",
    metricCategory: "Incident Management",
    targetValue: 95,
    minValue: 80,
    maxValue: 95,
    unit: "%",
    measurementFrequency: "weekly",
  },
  {
    controlDomain: "Business Continuity",
    controlId: "A.17.1.1",
    controlName: "Planning Information Security Continuity",
    metricName: "Backup Success Rate",
    metricCategory: "Business Continuity",
    targetValue: 99.9,
    minValue: 98,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Business Continuity",
    controlId: "A.17.1.3",
    controlName: "Verify, Review and Evaluate Continuity",
    metricName: "DR Test Completion",
    metricCategory: "Business Continuity",
    targetValue: 100,
    minValue: 50,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Business Continuity",
    controlId: "A.17.1.2",
    controlName: "Implementing Information Security Continuity",
    metricName: "RTO Achievement Rate",
    metricCategory: "Business Continuity",
    targetValue: 100,
    minValue: 85,
    maxValue: 100,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Physical Security",
    controlId: "A.11.1.2",
    controlName: "Physical Entry Controls",
    metricName: "Physical Access Review Rate",
    metricCategory: "Physical Security",
    targetValue: 100,
    minValue: 70,
    maxValue: 95,
    unit: "%",
    measurementFrequency: "monthly",
  },
  {
    controlDomain: "Supplier Management",
    controlId: "A.15.1.1",
    controlName: "Information Security Policy for Supplier Relationships",
    metricName: "Vendor Assessment Completion",
    metricCategory: "Supplier Management",
    targetValue: 100,
    minValue: 60,
    maxValue: 90,
    unit: "%",
    measurementFrequency: "monthly",
  },
];

function randomInRange(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDateInLast30Days(): Date {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * 30);
  return new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
}

function randomTrend(): string {
  const trends = ["improving", "stable", "declining"];
  return trends[Math.floor(Math.random() * trends.length)];
}

function computeStatus(currentValue: number, targetValue: number, metricName: string): string {
  if (metricName === "Privileged Account Ratio") {
    if (currentValue <= targetValue * 1.1) return "healthy";
    if (currentValue <= targetValue * 1.3) return "warning";
    return "critical";
  }
  if (metricName.includes("Mean Time to Detect") || metricName.includes("Mean Time to Respond")) {
    if (currentValue <= targetValue * 1.1) return "healthy";
    if (currentValue <= targetValue * 1.5) return "warning";
    return "critical";
  }
  if (currentValue >= targetValue * 0.9) return "healthy";
  if (currentValue >= targetValue * 0.7) return "warning";
  return "critical";
}

export async function seedAuditStage2Data(): Promise<void> {
  seedLogger.info("Seeding Stage 2 Audit Readiness control monitoring records...");

  const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);

  if (orgs.length === 0) {
    seedLogger.warn("No org profiles found, skipping audit stage 2 seed");
    return;
  }

  let totalInserted = 0;

  for (const org of orgs) {
    const records = metricDefinitions.map((metric) => {
      const currentValue = randomInRange(metric.minValue, metric.maxValue);
      const status = computeStatus(currentValue, metric.targetValue, metric.metricName);
      const trend = randomTrend();

      let thresholdWarning: number;
      let thresholdCritical: number;

      if (
        metric.metricName === "Privileged Account Ratio" ||
        metric.metricName.includes("Mean Time to")
      ) {
        thresholdWarning = metric.targetValue * 1.15;
        thresholdCritical = metric.targetValue * 1.5;
      } else {
        thresholdWarning = metric.targetValue * 0.85;
        thresholdCritical = metric.targetValue * 0.7;
      }

      return {
        orgProfileId: org.id,
        controlId: metric.controlId,
        controlName: metric.controlName,
        controlDomain: metric.controlDomain,
        metricName: metric.metricName,
        metricCategory: metric.metricCategory,
        currentValue,
        targetValue: metric.targetValue,
        thresholdWarning: Math.round(thresholdWarning * 100) / 100,
        thresholdCritical: Math.round(thresholdCritical * 100) / 100,
        unit: metric.unit,
        status,
        trend,
        measurementFrequency: metric.measurementFrequency,
        lastMeasuredAt: randomDateInLast30Days(),
      };
    });

    await db.insert(controlMonitoringRecords).values(records).onConflictDoNothing();
    totalInserted += records.length;
  }

  seedLogger.info(
    `Seeded ${totalInserted} control monitoring records across ${orgs.length} organizations`,
  );
}
