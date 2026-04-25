import { db } from "../db";
import { riskRegister, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedRiskAssessmentData(orgProfileId: string): Promise<void> {
  const existingRisks = await db
    .select({ id: riskRegister.id })
    .from(riskRegister)
    .where(eq(riskRegister.orgProfileId, orgProfileId));

  if (existingRisks.length > 0) {
    logger.info(
      `[RiskAssessmentSeed] Data already exists for org ${orgProfileId} (${existingRisks.length} risks). Skipping.`,
    );
    return;
  }

  logger.info(`[RiskAssessmentSeed] Seeding risk assessment data for org ${orgProfileId}...`);

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const riskData = [
    {
      orgProfileId,
      title: "Private Key Compromise",
      description:
        "Unauthorized access to private keys used for signing blockchain transactions, leading to asset theft or unauthorized operations.",
      assetOrProcess: "Key Management System",
      threatSource: "External Attacker / Insider Threat",
      vulnerability: "Insufficient key storage controls, lack of HSM usage",
      category: "Technical",
      likelihood: 4,
      impact: 5,
      inherentRiskScore: 20,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Implement HSM-backed key storage, enforce multi-signature requirements, enable real-time key usage monitoring.",
      treatmentOwner: "CISO",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 2,
      residualImpact: 5,
      residualRiskScore: 10,
      isoControlRef: "A.8.24",
      reviewFrequency: "monthly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Smart Contract Exploit",
      description:
        "Vulnerabilities in deployed smart contracts exploited by malicious actors, resulting in fund loss or protocol manipulation.",
      assetOrProcess: "Smart Contract Infrastructure",
      threatSource: "External Attacker",
      vulnerability: "Unaudited or insufficiently tested smart contract code",
      category: "Technical",
      likelihood: 3,
      impact: 5,
      inherentRiskScore: 15,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Mandatory third-party audit before deployment, implement formal verification, establish bug bounty program.",
      treatmentOwner: "Head of Engineering",
      treatmentDueDate: ninetyDaysFromNow,
      treatmentStatus: "planned",
      residualLikelihood: 2,
      residualImpact: 4,
      residualRiskScore: 8,
      isoControlRef: "A.8.25",
      reviewFrequency: "quarterly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Regulatory Non-Compliance (MiCA)",
      description:
        "Failure to comply with EU Markets in Crypto-Assets regulation, resulting in fines, operational restrictions, or license revocation.",
      assetOrProcess: "Compliance Program",
      threatSource: "Regulatory Authority",
      vulnerability: "Incomplete MiCA compliance framework and reporting capabilities",
      category: "Legal/Regulatory",
      likelihood: 3,
      impact: 4,
      inherentRiskScore: 12,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Engage external legal counsel for MiCA gap analysis, implement automated regulatory reporting, train compliance team.",
      treatmentOwner: "Chief Compliance Officer",
      treatmentDueDate: ninetyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 2,
      residualImpact: 3,
      residualRiskScore: 6,
      isoControlRef: "A.5.31",
      reviewFrequency: "quarterly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Third-Party Custody Failure",
      description:
        "Custodian provider experiences security breach, insolvency, or operational failure, jeopardizing held digital assets.",
      assetOrProcess: "Digital Asset Custody",
      threatSource: "Third-Party Service Provider",
      vulnerability: "Over-reliance on single custodian without diversification",
      category: "Financial",
      likelihood: 2,
      impact: 5,
      inherentRiskScore: 10,
      treatmentOption: "transfer",
      treatmentPlan:
        "Diversify across multiple licensed custodians, maintain insurance coverage, implement proof-of-reserves monitoring.",
      treatmentOwner: "CFO",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 1,
      residualImpact: 4,
      residualRiskScore: 4,
      isoControlRef: "A.5.19",
      reviewFrequency: "quarterly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Data Breach via API Vulnerability",
      description:
        "Exploitation of API endpoints exposing customer PII, wallet addresses, or transaction history to unauthorized parties.",
      assetOrProcess: "API Gateway",
      threatSource: "External Attacker",
      vulnerability: "Insufficient input validation, missing rate limiting, broken access controls",
      category: "Technical",
      likelihood: 4,
      impact: 4,
      inherentRiskScore: 16,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Deploy WAF, implement API rate limiting, conduct quarterly penetration testing, enforce OAuth 2.0 with PKCE.",
      treatmentOwner: "CISO",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 2,
      residualImpact: 3,
      residualRiskScore: 6,
      isoControlRef: "A.8.9",
      reviewFrequency: "monthly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Blockchain Fork Impact",
      description:
        "Network hard fork or chain reorganization causes transaction inconsistencies, replay attacks, or asset duplication issues.",
      assetOrProcess: "Blockchain Integration Layer",
      threatSource: "Network Event",
      vulnerability: "Insufficient fork detection and handling mechanisms",
      category: "Technical",
      likelihood: 2,
      impact: 3,
      inherentRiskScore: 6,
      treatmentOption: "accept",
      treatmentPlan:
        "Monitor chain health indicators, implement replay protection, maintain fork response playbook.",
      treatmentOwner: "Head of Engineering",
      treatmentStatus: "completed",
      riskAccepted: true,
      acceptedBy: "CTO",
      acceptedAt: thirtyDaysAgo,
      acceptanceCriteria:
        "Residual risk within tolerance; fork events are infrequent and managed via existing monitoring.",
      isoControlRef: "A.8.16",
      reviewFrequency: "semi-annual",
      lastReviewedAt: thirtyDaysAgo,
      status: "closed",
    },
    {
      orgProfileId,
      title: "AML/KYC Process Failure",
      description:
        "Deficiencies in anti-money laundering and know-your-customer processes leading to regulatory sanctions or facilitating illicit activity.",
      assetOrProcess: "Customer Onboarding",
      threatSource: "Regulatory Authority / Criminal Actors",
      vulnerability: "Manual KYC processes with insufficient screening coverage",
      category: "Legal/Regulatory",
      likelihood: 3,
      impact: 5,
      inherentRiskScore: 15,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Integrate automated identity verification (IDV) provider, implement transaction monitoring with ML-based anomaly detection.",
      treatmentOwner: "MLRO",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 2,
      residualImpact: 4,
      residualRiskScore: 8,
      isoControlRef: "A.5.15",
      reviewFrequency: "monthly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "DeFi Protocol Integration Risk",
      description:
        "Integration with third-party DeFi protocols introduces cascading risk from protocol exploits, liquidity crises, or oracle manipulation.",
      assetOrProcess: "DeFi Integration Layer",
      threatSource: "External Protocol Vulnerability",
      vulnerability: "Lack of protocol risk assessment framework and circuit breakers",
      category: "Financial",
      likelihood: 3,
      impact: 4,
      inherentRiskScore: 12,
      treatmentOption: "avoid",
      treatmentPlan:
        "Restrict integration to audited, top-tier protocols only. Implement exposure limits and automated circuit breakers.",
      treatmentOwner: "Head of Risk",
      treatmentDueDate: ninetyDaysFromNow,
      treatmentStatus: "planned",
      residualLikelihood: 1,
      residualImpact: 3,
      residualRiskScore: 3,
      isoControlRef: "A.5.21",
      reviewFrequency: "quarterly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Reputational Damage from Security Incident",
      description:
        "Public disclosure of a security breach or data leak erodes customer trust, impacts partnerships, and reduces market confidence.",
      assetOrProcess: "Brand & Public Relations",
      threatSource: "Media / Social Media",
      vulnerability: "Inadequate incident communication plan and PR response capabilities",
      category: "Reputational",
      likelihood: 2,
      impact: 4,
      inherentRiskScore: 8,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Develop crisis communication playbook, establish media response team, conduct tabletop exercises for public-facing incidents.",
      treatmentOwner: "Head of Communications",
      treatmentDueDate: ninetyDaysFromNow,
      treatmentStatus: "planned",
      residualLikelihood: 2,
      residualImpact: 3,
      residualRiskScore: 6,
      isoControlRef: "A.5.5",
      reviewFrequency: "semi-annual",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Insider Trading with Non-Public Blockchain Data",
      description:
        "Employees with access to unconfirmed transaction data or token listing information engage in front-running or insider trading.",
      assetOrProcess: "Trading Operations",
      threatSource: "Insider Threat",
      vulnerability: "Insufficient information barriers and trading surveillance",
      category: "Operational",
      likelihood: 2,
      impact: 5,
      inherentRiskScore: 10,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Implement Chinese walls, mandatory trade pre-clearance, deploy employee trading monitoring system.",
      treatmentOwner: "Chief Compliance Officer",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 1,
      residualImpact: 4,
      residualRiskScore: 4,
      isoControlRef: "A.5.10",
      reviewFrequency: "quarterly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Cloud Infrastructure Misconfiguration",
      description:
        "Misconfigured cloud resources (S3 buckets, security groups, IAM policies) expose sensitive data or enable unauthorized access.",
      assetOrProcess: "Cloud Infrastructure (AWS)",
      threatSource: "Human Error / Configuration Drift",
      vulnerability: "Lack of infrastructure-as-code enforcement and drift detection",
      category: "Operational",
      likelihood: 3,
      impact: 3,
      inherentRiskScore: 9,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Enforce Terraform/IaC for all deployments, deploy CSPM tool, conduct monthly configuration audits.",
      treatmentOwner: "DevOps Lead",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "in_progress",
      residualLikelihood: 1,
      residualImpact: 2,
      residualRiskScore: 2,
      isoControlRef: "A.8.9",
      reviewFrequency: "monthly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
    {
      orgProfileId,
      title: "Sanctions Screening Evasion",
      description:
        "Failure to detect sanctioned wallet addresses or entities, exposing the organization to OFAC/EU sanctions violations.",
      assetOrProcess: "Transaction Monitoring",
      threatSource: "Sanctioned Entity",
      vulnerability: "Incomplete sanctions list coverage and delayed screening updates",
      category: "Legal/Regulatory",
      likelihood: 2,
      impact: 5,
      inherentRiskScore: 10,
      treatmentOption: "mitigate",
      treatmentPlan:
        "Integrate real-time blockchain analytics provider (Chainalysis/Elliptic), automate wallet screening on every transaction.",
      treatmentOwner: "MLRO",
      treatmentDueDate: sixtyDaysFromNow,
      treatmentStatus: "planned",
      residualLikelihood: 1,
      residualImpact: 5,
      residualRiskScore: 5,
      isoControlRef: "A.5.31",
      reviewFrequency: "monthly",
      lastReviewedAt: thirtyDaysAgo,
      status: "open",
    },
  ];

  await db.insert(riskRegister).values(riskData);
  logger.info(`[RiskAssessmentSeed] Inserted ${riskData.length} risk register entries.`);

  logger.info(
    `[RiskAssessmentSeed] Completed seeding risk assessment data for org ${orgProfileId}.`,
  );
}

export async function seedRiskAssessment(): Promise<void> {
  try {
    const existingRisks = await db.select({ id: riskRegister.id }).from(riskRegister).limit(1);
    if (existingRisks.length > 0) {
      logger.info("[RiskAssessmentSeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[RiskAssessmentSeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedRiskAssessmentData(org.id);
    }
  } catch (error: any) {
    logger.error("[RiskAssessmentSeed] Seed failed:", error.message);
  }
}
