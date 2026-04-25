import { db } from "../db";
import { logger } from "../logger";
import {
  doraResilienceTestingProgram,
  doraThirdPartyExitStrategies,
} from "@shared/schema-dora-resilience";
import { sql, eq } from "drizzle-orm";

export async function seedDoraResilienceData(orgProfileId: string = "1"): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(doraResilienceTestingProgram)
      .where(eq(doraResilienceTestingProgram.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(
        `[DORA Resilience Seed] Data already exists for org ${orgProfileId}, skipping seed`,
      );
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const oneHundredEightyDaysAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    const threeMonthsFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await db.insert(doraResilienceTestingProgram).values([
      {
        orgProfileId,
        programName: "Continuous Vulnerability Scanning Program",
        testType: "vulnerability_scanning",
        scope:
          "All production infrastructure, containers, cloud configurations, and external-facing assets across AWS and Azure environments",
        frequency: "continuous",
        lastExecutionDate: now,
        nextScheduledDate: now,
        testerQualification: "internal",
        status: "active",
        findingsCount: 24,
        criticalFindings: 0,
        remediationStatus: "in_progress",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Quarterly Network Security Assessment",
        testType: "network_security",
        scope:
          "Internal and external network perimeter, firewall rules, VPN configurations, segmentation validation, and wireless security",
        frequency: "quarterly",
        lastExecutionDate: thirtyDaysAgo,
        nextScheduledDate: threeMonthsFromNow,
        testerQualification: "external_certified",
        status: "active",
        findingsCount: 8,
        criticalFindings: 0,
        remediationStatus: "completed",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Annual Penetration Testing - Full Scope",
        testType: "penetration_testing",
        scope:
          "Core banking systems, payment processing infrastructure, customer-facing APIs, internal admin portals, mobile applications",
        frequency: "annual",
        lastExecutionDate: sixtyDaysAgo,
        nextScheduledDate: oneYearFromNow,
        testerQualification: "external_certified",
        status: "active",
        findingsCount: 12,
        criticalFindings: 1,
        remediationStatus: "in_progress",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Threat-Led Penetration Testing (TLPT) Program",
        testType: "threat_led_penetration_testing",
        scope:
          "Critical and important functions as identified by competent authority. Red team exercises against live production with TIBER-EU methodology",
        frequency: "annual",
        lastExecutionDate: ninetyDaysAgo,
        nextScheduledDate: oneYearFromNow,
        testerQualification: "competent_authority_approved",
        status: "active",
        findingsCount: 5,
        criticalFindings: 0,
        remediationStatus: "completed",
        tlptRequired: true,
        tlptLastDate: ninetyDaysAgo,
        regulatoryReference: "DORA Art. 26-27",
      },
      {
        orgProfileId,
        programName: "Semi-Annual Source Code Security Review",
        testType: "source_code_review",
        scope:
          "All critical application source code including authentication modules, payment processing, data handling, and cryptographic implementations",
        frequency: "semi_annual",
        lastExecutionDate: sixtyDaysAgo,
        nextScheduledDate: sixMonthsFromNow,
        testerQualification: "external_certified",
        status: "active",
        findingsCount: 15,
        criticalFindings: 0,
        remediationStatus: "verified",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Quarterly Scenario-Based Resilience Testing",
        testType: "scenario_based",
        scope:
          "Business continuity scenarios including ransomware attack, cloud provider outage, DDoS attack, insider threat, and supply chain compromise",
        frequency: "quarterly",
        lastExecutionDate: thirtyDaysAgo,
        nextScheduledDate: threeMonthsFromNow,
        testerQualification: "internal",
        status: "active",
        findingsCount: 6,
        criticalFindings: 0,
        remediationStatus: "in_progress",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Annual ICT Gap Analysis",
        testType: "gap_analysis",
        scope:
          "DORA compliance gap analysis covering ICT risk management framework, incident reporting, resilience testing, and third-party risk management",
        frequency: "annual",
        lastExecutionDate: oneHundredEightyDaysAgo,
        nextScheduledDate: sixMonthsFromNow,
        testerQualification: "external_certified",
        status: "active",
        findingsCount: 10,
        criticalFindings: 0,
        remediationStatus: "completed",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
      {
        orgProfileId,
        programName: "Quarterly Performance & Load Testing",
        testType: "performance_testing",
        scope:
          "API response times, transaction throughput, database performance under load, failover timing, and capacity planning validation",
        frequency: "quarterly",
        lastExecutionDate: thirtyDaysAgo,
        nextScheduledDate: threeMonthsFromNow,
        testerQualification: "internal",
        status: "active",
        findingsCount: 4,
        criticalFindings: 0,
        remediationStatus: "completed",
        tlptRequired: false,
        regulatoryReference: "DORA Art. 24-27",
      },
    ]);

    const fourtyFiveDaysAgo = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

    await db.insert(doraThirdPartyExitStrategies).values([
      {
        orgProfileId,
        providerName: "Amazon Web Services (AWS)",
        serviceType: "Cloud Infrastructure",
        criticality: "critical",
        exitPlanDocumented: true,
        exitPlanLastReview: thirtyDaysAgo,
        transitionPeriodDays: 180,
        alternativeProviders: [
          "Microsoft Azure",
          "Google Cloud Platform",
          "Oracle Cloud Infrastructure",
        ],
        dataPortabilityVerified: true,
        contractualExitClause: true,
        exitTestConducted: true,
        exitTestDate: sixtyDaysAgo,
        riskAssessment: "high",
        concentrationRisk: true,
        regulatoryReference: "DORA Art. 28",
      },
      {
        orgProfileId,
        providerName: "Microsoft Azure",
        serviceType: "Cloud Infrastructure & Identity",
        criticality: "important",
        exitPlanDocumented: true,
        exitPlanLastReview: sixtyDaysAgo,
        transitionPeriodDays: 120,
        alternativeProviders: ["Amazon Web Services", "Google Cloud Platform", "Okta"],
        dataPortabilityVerified: true,
        contractualExitClause: true,
        exitTestConducted: true,
        exitTestDate: ninetyDaysAgo,
        riskAssessment: "medium",
        concentrationRisk: false,
        regulatoryReference: "DORA Art. 28",
      },
      {
        orgProfileId,
        providerName: "Salesforce",
        serviceType: "CRM & Client Management",
        criticality: "important",
        exitPlanDocumented: true,
        exitPlanLastReview: ninetyDaysAgo,
        transitionPeriodDays: 90,
        alternativeProviders: ["HubSpot", "Microsoft Dynamics 365", "Zoho CRM"],
        dataPortabilityVerified: true,
        contractualExitClause: true,
        exitTestConducted: true,
        exitTestDate: oneHundredEightyDaysAgo,
        riskAssessment: "medium",
        concentrationRisk: false,
        regulatoryReference: "DORA Art. 28",
      },
      {
        orgProfileId,
        providerName: "Bloomberg L.P.",
        serviceType: "Market Data & Financial Analytics",
        criticality: "critical",
        exitPlanDocumented: true,
        exitPlanLastReview: fourtyFiveDaysAgo,
        transitionPeriodDays: 90,
        alternativeProviders: ["Refinitiv", "FactSet", "S&P Capital IQ"],
        dataPortabilityVerified: false,
        contractualExitClause: true,
        exitTestConducted: false,
        riskAssessment: "high",
        concentrationRisk: true,
        regulatoryReference: "DORA Art. 28",
      },
      {
        orgProfileId,
        providerName: "Refinitiv (LSEG)",
        serviceType: "Market Data & Transaction Monitoring",
        criticality: "important",
        exitPlanDocumented: true,
        exitPlanLastReview: sixtyDaysAgo,
        transitionPeriodDays: 60,
        alternativeProviders: ["Bloomberg", "ICE Data Services", "Morningstar"],
        dataPortabilityVerified: true,
        contractualExitClause: true,
        exitTestConducted: true,
        exitTestDate: ninetyDaysAgo,
        riskAssessment: "medium",
        concentrationRisk: false,
        regulatoryReference: "DORA Art. 28",
      },
      {
        orgProfileId,
        providerName: "Chainalysis Inc.",
        serviceType: "Blockchain Analytics & AML Compliance",
        criticality: "critical",
        exitPlanDocumented: true,
        exitPlanLastReview: thirtyDaysAgo,
        transitionPeriodDays: 120,
        alternativeProviders: ["Elliptic", "TRM Labs", "CipherTrace"],
        dataPortabilityVerified: true,
        contractualExitClause: true,
        exitTestConducted: false,
        riskAssessment: "high",
        concentrationRisk: false,
        regulatoryReference: "DORA Art. 28",
      },
    ]);

    logger.info(
      "[DORA Resilience Seed] Successfully seeded DORA resilience testing program (8 entries) and exit strategies (6 entries)",
    );
  } catch (error) {
    logger.error("[DORA Resilience Seed] Error seeding DORA resilience data:", error);
  }
}
