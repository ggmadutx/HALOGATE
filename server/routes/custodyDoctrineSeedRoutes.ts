import type { Express, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { db } from "../db";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "./shared/middleware";
import {
  custodyArrangements,
  outsourcingRegister,
  concentrationRiskAssessments,
} from "@shared/schema-custody";

async function logAuditEvent(
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | null,
  resourceName?: string | null,
  details?: unknown,
) {
  try {
    const user = req.user as any;
    const userId = user?.claims?.sub;
    const orgProfileId = user?.claims?.metadata?.orgProfileId || user?.orgProfileId;
    let userName: string | null = null;

    if (userId) {
      const dbUser = await storage.getUser(userId);
      userName = dbUser
        ? `${dbUser.firstName || ""} ${dbUser.lastName || ""}`.trim() || dbUser.email || null
        : null;
    }

    await storage.createAuditLog({
      orgProfileId: orgProfileId ? parseInt(orgProfileId, 10) : null,
      userId: userId || null,
      userName,
      action,
      resourceType,
      resourceId: resourceId || null,
      resourceName: resourceName || null,
      details: details || null,
      ipAddress: req.ip || req.headers["x-forwarded-for"]?.toString().split(",")[0] || null,
      userAgent: req.headers["user-agent"] || null,
    });
  } catch (error) {
    logger.error("Error logging audit event:", error);
  }
}

export function registerCustodyDoctrineSeedRoutes(app: Express) {
  app.post(
    "/api/custody-doctrine/seed",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(400).json({ error: "orgProfileId is required" });
        }

        const existingArrangements = await db
          .select()
          .from(custodyArrangements)
          .where(eq(custodyArrangements.orgProfileId, orgProfileId))
          .limit(1);
        const existingOutsourcing = await db
          .select()
          .from(outsourcingRegister)
          .where(eq(outsourcingRegister.orgProfileId, orgProfileId))
          .limit(1);
        const existingRisk = await db
          .select()
          .from(concentrationRiskAssessments)
          .where(eq(concentrationRiskAssessments.orgProfileId, orgProfileId))
          .limit(1);

        if (
          existingArrangements.length > 0 ||
          existingOutsourcing.length > 0 ||
          existingRisk.length > 0
        ) {
          return res.json({
            message: "Custody doctrine data already exists for this organization",
            seeded: false,
          });
        }

        const custodyArrangementsSeed = [
          {
            orgProfileId,
            vendorName: "Amazon Web Services (AWS)",
            assetName: "Customer Personal Data",
            assetType: "personal_data",
            description:
              "PII including names, emails, addresses, and financial identifiers stored in AWS RDS and S3 for customer account management and service delivery.",
            custodyModel: "third_party",
            criticality: "critical",
            dataClassification: "confidential",
            keyManagementModel: "provider_managed",
            keyStorageLocation: "AWS KMS (eu-west-1)",
            concentrationRiskScore: 78,
            concentrationRiskFactors: {
              singleProvider: true,
              regionConcentration: "EU",
              marketShare: "33%",
              substituteAvailability: "medium",
            },
            exitStrategyStatus: "documented",
            exitStrategyDocument: "EXIT-PLAN-AWS-2025-001",
            exitTransitionTimeline: "90 days",
            businessContinuityPlan:
              "Multi-region failover with Azure as secondary. RPO: 4 hours, RTO: 8 hours. Annual DR test conducted.",
            regulatoryFramework: "GDPR",
            regulatoryArticle: "Article 28 - Processor",
            regulatoryNotes:
              "Standard Contractual Clauses (SCCs) executed. AWS DPA signed. Annual Article 28 compliance audit scheduled.",
            supervisoryAuthority: "Irish Data Protection Commission",
            notificationRequired: true,
            notificationDeadlineDays: 72,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Fireblocks",
            assetName: "Digital Asset Cold Storage",
            assetType: "digital_assets",
            description:
              "Cryptocurrency and digital token reserves held in multi-signature cold storage wallets via Fireblocks institutional custody platform.",
            custodyModel: "hybrid",
            criticality: "critical",
            dataClassification: "secret",
            keyManagementModel: "multi_party_computation",
            keyStorageLocation: "Fireblocks MPC (distributed)",
            concentrationRiskScore: 65,
            concentrationRiskFactors: {
              singleProvider: true,
              technologyRisk: "MPC dependency",
              regulatoryChange: "MiCA custody requirements",
              substituteAvailability: "low",
            },
            exitStrategyStatus: "documented",
            exitStrategyDocument: "EXIT-PLAN-FIREBLOCKS-2025-002",
            exitTransitionTimeline: "60 days",
            businessContinuityPlan:
              "Secondary custody arrangement with BitGo. Key ceremony procedures documented. Quarterly cold-to-warm migration drills.",
            regulatoryFramework: "MiCA",
            regulatoryArticle: "Article 75 - Custody and administration of crypto-assets",
            regulatoryNotes:
              "Compliant with MiCA Title V custody requirements. Segregation of client assets verified quarterly.",
            supervisoryAuthority: "BaFin (Germany)",
            notificationRequired: true,
            notificationDeadlineDays: 30,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "On-Premise HSM Infrastructure",
            assetName: "Encryption Key Material",
            assetType: "cryptographic_keys",
            description:
              "Master encryption keys, TLS certificates, and signing keys stored in on-premise Hardware Security Modules (Thales Luna Network HSM 7).",
            custodyModel: "self_custody",
            criticality: "critical",
            dataClassification: "secret",
            keyManagementModel: "self_managed",
            keyStorageLocation: "On-premise HSM (Primary: DC-EU-01, DR: DC-EU-02)",
            concentrationRiskScore: 35,
            concentrationRiskFactors: {
              singleProvider: false,
              physicalSecurity: "Tier IV data center",
              keyPersonnelRisk: "3 authorized key custodians",
              substituteAvailability: "high",
            },
            exitStrategyStatus: "documented",
            exitStrategyDocument: "KEY-MGMT-BCP-2025-001",
            exitTransitionTimeline: "N/A - self custody",
            businessContinuityPlan:
              "Dual-HSM configuration with automatic failover. Key ceremony requires 3-of-5 quorum. Annual key rotation schedule.",
            regulatoryFramework: "ISO 27001",
            regulatoryArticle: "A.10.1 - Cryptographic controls",
            regulatoryNotes:
              "ISO 27001:2022 certified. FIPS 140-2 Level 3 validated HSMs. Annual penetration testing of key management infrastructure.",
            supervisoryAuthority: "Internal CISO Office",
            notificationRequired: false,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Epic Systems",
            assetName: "Patient Health Records",
            assetType: "health_data",
            description:
              "Protected Health Information (PHI) including patient medical records, lab results, and treatment histories managed in Epic EHR system.",
            custodyModel: "third_party",
            criticality: "critical",
            dataClassification: "secret",
            keyManagementModel: "provider_managed",
            keyStorageLocation: "Epic Hosted (US-Central)",
            concentrationRiskScore: 82,
            concentrationRiskFactors: {
              singleProvider: true,
              dataPortability: "limited interoperability",
              vendorLockIn: "high migration cost",
              marketDominance: "Epic holds 35% US market",
            },
            exitStrategyStatus: "draft",
            exitStrategyDocument: "EXIT-PLAN-EPIC-2025-DRAFT",
            exitTransitionTimeline: "180 days",
            businessContinuityPlan:
              "Epic provides 99.95% uptime SLA. Nightly HL7 FHIR exports to secondary data warehouse. Manual fallback procedures documented.",
            regulatoryFramework: "HIPAA",
            regulatoryArticle: "45 CFR 164.310 - Physical safeguards",
            regulatoryNotes:
              "BAA executed. Epic SOC 2 Type II report reviewed annually. HITRUST CSF certified environment.",
            supervisoryAuthority: "HHS Office for Civil Rights",
            notificationRequired: true,
            notificationDeadlineDays: 60,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Stripe",
            assetName: "Financial Transaction Logs",
            assetType: "financial_data",
            description:
              "Payment transaction records, card tokenization data, and billing histories processed through Stripe payment platform.",
            custodyModel: "third_party",
            criticality: "high",
            dataClassification: "confidential",
            keyManagementModel: "provider_managed",
            keyStorageLocation: "Stripe Infrastructure (multi-region)",
            concentrationRiskScore: 55,
            concentrationRiskFactors: {
              singleProvider: true,
              pciScope: "reduces PCI scope",
              regulatoryExposure: "PSD2 SCA requirements",
              substituteAvailability: "high",
            },
            exitStrategyStatus: "documented",
            exitStrategyDocument: "EXIT-PLAN-STRIPE-2025-003",
            exitTransitionTimeline: "45 days",
            businessContinuityPlan:
              "Stripe provides multi-region redundancy. Payment method tokens portable via PCI-compliant migration. Adyen as pre-qualified backup processor.",
            regulatoryFramework: "SOC 2",
            regulatoryArticle: "SOC 2 Type II - Processing Integrity",
            regulatoryNotes:
              "PCI DSS Level 1 certified. SOC 2 Type II attestation reviewed annually. PSD2 Strong Customer Authentication compliant.",
            supervisoryAuthority: "PCI Security Standards Council",
            notificationRequired: false,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "GitHub Enterprise",
            assetName: "Smart Contract Source Code",
            assetType: "source_code",
            description:
              "Proprietary smart contract source code, deployment scripts, and audit reports stored in GitHub Enterprise private repositories.",
            custodyModel: "self_custody",
            criticality: "high",
            dataClassification: "confidential",
            keyManagementModel: "self_managed",
            keyStorageLocation: "GitHub Enterprise Cloud (US)",
            concentrationRiskScore: 42,
            concentrationRiskFactors: {
              singleProvider: true,
              ipProtection: "critical IP exposure",
              gitPortability: "highly portable",
              substituteAvailability: "high",
            },
            exitStrategyStatus: "documented",
            exitStrategyDocument: "CODE-MIGRATION-PLAN-2025",
            exitTransitionTimeline: "14 days",
            businessContinuityPlan:
              "Daily automated git mirror to self-hosted GitLab. All repositories cloned locally on CI/CD servers. Code signing keys stored separately in HSM.",
            regulatoryFramework: "general",
            regulatoryArticle: "IP Protection & Trade Secrets",
            regulatoryNotes:
              "GitHub Enterprise SSO integration. Branch protection rules enforced. Quarterly access reviews. SBOM generation automated.",
            supervisoryAuthority: "Internal Engineering Office",
            notificationRequired: false,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Workday",
            assetName: "Employee HR Data",
            assetType: "employee_data",
            description:
              "Employee personal data including payroll, benefits, performance reviews, and organizational hierarchy managed in Workday HCM.",
            custodyModel: "third_party",
            criticality: "medium",
            dataClassification: "confidential",
            keyManagementModel: "provider_managed",
            keyStorageLocation: "Workday Cloud (EU)",
            concentrationRiskScore: 48,
            concentrationRiskFactors: {
              singleProvider: true,
              dataVolume: "2500 employee records",
              crossBorderTransfer: "EU-US transfers",
              substituteAvailability: "medium",
            },
            exitStrategyStatus: "draft",
            exitStrategyDocument: "EXIT-PLAN-WORKDAY-2025-DRAFT",
            exitTransitionTimeline: "120 days",
            businessContinuityPlan:
              "Workday provides 99.7% uptime SLA. Monthly data exports in CSV/XML format. SAP SuccessFactors evaluated as alternative.",
            regulatoryFramework: "GDPR",
            regulatoryArticle: "Article 30 - Records of processing activities",
            regulatoryNotes:
              "Workday DPA executed. EU data residency confirmed. Employee consent management integrated. Works council notification completed.",
            supervisoryAuthority: "CNIL (France)",
            notificationRequired: false,
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "HashiCorp Vault",
            assetName: "API Keys & Secrets",
            assetType: "secrets",
            description:
              "Application API keys, database credentials, service account tokens, and third-party integration secrets managed in HashiCorp Vault.",
            custodyModel: "self_custody",
            criticality: "high",
            dataClassification: "secret",
            keyManagementModel: "self_managed",
            keyStorageLocation: "HashiCorp Vault (self-hosted, HA cluster)",
            concentrationRiskScore: 30,
            concentrationRiskFactors: {
              singleProvider: false,
              selfHosted: true,
              haConfiguration: "3-node Raft cluster",
              substituteAvailability: "high",
            },
            exitStrategyStatus: "not_started",
            exitTransitionTimeline: "30 days",
            businessContinuityPlan:
              "Raft consensus with 3-node cluster. Automated unseal with AWS KMS auto-unseal. Daily encrypted snapshots to S3. Disaster recovery replication to secondary cluster.",
            regulatoryFramework: "ISO 27001",
            regulatoryArticle: "A.9.4 - System and application access control",
            regulatoryNotes:
              "Dynamic secrets with automatic rotation. Audit logging enabled. Namespace isolation per environment. Sentinel policies enforced.",
            supervisoryAuthority: "Internal Security Operations",
            notificationRequired: false,
            status: "active",
          },
        ];

        const outsourcingRegisterSeed = [
          {
            orgProfileId,
            vendorName: "Amazon Web Services (AWS)",
            functionName: "Cloud Infrastructure",
            functionDescription:
              "Core cloud computing infrastructure including compute (EC2/EKS), storage (S3/RDS), networking (VPC/CloudFront), and managed services for the entire application stack.",
            functionCategory: "it_infrastructure",
            criticality: "critical",
            isCriticalOrImportant: true,
            regulatoryClassification: "critical_ict_service",
            subOutsourcingAllowed: true,
            subOutsourcingDetails:
              "AWS may use sub-processors for specific services. Sub-processor list maintained at aws.amazon.com/compliance/sub-processors.",
            performanceMetrics: {
              uptimeSla: "99.99%",
              actualUptime: "99.997%",
              responseTime: "< 50ms p99",
              incidentCount: 2,
              mttr: "15 minutes",
              lastReviewDate: "2025-10-15",
            },
            supervisoryNotificationRequired: true,
            supervisoryAuthority: "BaFin / EBA",
            exitPlanStatus: "documented",
            exitPlanDocument: "CLOUD-EXIT-AWS-2025",
            exitTransitionDays: 180,
            businessContinuityPlan:
              "Multi-AZ deployment with cross-region DR. Azure as secondary cloud provider with terraform IaC portability.",
            concentrationRiskScore: 85,
            regulatoryFramework: "MiCA/DORA",
            regulatoryArticle: "DORA Article 28 - ICT third-party service providers",
            regulatoryNotes:
              "Classified as critical ICT third-party provider under DORA. Oversight framework established. Exit strategy tested annually.",
            contractReference: "AWS-MSA-2024-001",
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Snowflake",
            functionName: "Data Processing Services",
            functionDescription:
              "Cloud data warehouse for analytics, compliance reporting, and business intelligence processing of structured and semi-structured data.",
            functionCategory: "data_processing",
            criticality: "important",
            isCriticalOrImportant: true,
            regulatoryClassification: "important_outsourced_function",
            subOutsourcingAllowed: false,
            performanceMetrics: {
              uptimeSla: "99.9%",
              actualUptime: "99.95%",
              queryPerformance: "< 5s for 95th percentile",
              dataFreshness: "< 15 min lag",
              lastReviewDate: "2025-09-20",
            },
            supervisoryNotificationRequired: false,
            supervisoryAuthority: "CNIL (France)",
            exitPlanStatus: "draft",
            exitPlanDocument: "DATA-EXIT-SNOWFLAKE-DRAFT",
            exitTransitionDays: 90,
            businessContinuityPlan:
              "Data replicated to secondary warehouse (BigQuery). ETL pipelines version-controlled. Data format: Parquet/Iceberg for portability.",
            concentrationRiskScore: 52,
            regulatoryFramework: "GDPR",
            regulatoryArticle: "Article 28(3) - Processor requirements",
            regulatoryNotes:
              "DPA executed with EU SCCs. Data residency in EU (Frankfurt). Annual SOC 2 Type II review.",
            contractReference: "SNOW-ENT-2024-015",
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "CrowdStrike",
            functionName: "Security Operations Center",
            functionDescription:
              "Managed endpoint detection and response (EDR), threat intelligence, and 24/7 security monitoring across all corporate and production endpoints.",
            functionCategory: "security_operations",
            criticality: "critical",
            isCriticalOrImportant: true,
            regulatoryClassification: "critical_security_function",
            subOutsourcingAllowed: false,
            performanceMetrics: {
              uptimeSla: "99.99%",
              actualUptime: "99.99%",
              meanDetectionTime: "< 1 min",
              meanResponseTime: "< 10 min",
              falsePositiveRate: "< 2%",
              lastReviewDate: "2025-11-01",
            },
            supervisoryNotificationRequired: true,
            supervisoryAuthority: "BSI (Germany)",
            exitPlanStatus: "documented",
            exitPlanDocument: "SEC-EXIT-CS-2025",
            exitTransitionDays: 60,
            businessContinuityPlan:
              "SentinelOne as pre-qualified backup EDR. Agent deployment automation via MDM. Threat intel feeds from multiple sources.",
            concentrationRiskScore: 70,
            regulatoryFramework: "SOC 2",
            regulatoryArticle: "SOC 2 Type II - Security & Availability",
            regulatoryNotes:
              "FedRAMP authorized. SOC 2 Type II attested. ISO 27001 certified. DORA Article 28 compliant service provider.",
            contractReference: "CS-FALCON-2024-003",
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Stripe",
            functionName: "Payment Processing",
            functionDescription:
              "Payment gateway services including card processing, subscription billing, invoicing, and PSD2 Strong Customer Authentication for all customer transactions.",
            functionCategory: "data_processing",
            criticality: "important",
            isCriticalOrImportant: true,
            regulatoryClassification: "payment_service_provider",
            subOutsourcingAllowed: true,
            subOutsourcingDetails:
              "Stripe uses banking partners for settlement. Sub-processor notifications provided via dashboard.",
            performanceMetrics: {
              uptimeSla: "99.99%",
              actualUptime: "99.998%",
              transactionSuccessRate: "99.2%",
              averageSettlementTime: "2 business days",
              chargebackRate: "0.04%",
              lastReviewDate: "2025-10-30",
            },
            supervisoryNotificationRequired: false,
            supervisoryAuthority: "Central Bank of Ireland",
            exitPlanStatus: "documented",
            exitPlanDocument: "PAY-EXIT-STRIPE-2025",
            exitTransitionDays: 45,
            businessContinuityPlan:
              "Adyen as pre-qualified backup processor. Payment method tokens portable via PCI migration. Multi-PSP failover architecture.",
            concentrationRiskScore: 55,
            regulatoryFramework: "PCI DSS/SOC 2",
            regulatoryArticle: "PCI DSS v4.0 - Requirement 12.8",
            regulatoryNotes:
              "PCI DSS Level 1 Service Provider. SOC 2 Type II attested. PSD2 SCA compliant. E-money licensed in EU.",
            contractReference: "STRIPE-MSA-2024-007",
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Okta",
            functionName: "Identity & Access Management",
            functionDescription:
              "Enterprise identity provider for SSO, MFA, lifecycle management, and API access management across all internal and customer-facing applications.",
            functionCategory: "it_infrastructure",
            criticality: "critical",
            isCriticalOrImportant: true,
            regulatoryClassification: "critical_ict_service",
            subOutsourcingAllowed: false,
            performanceMetrics: {
              uptimeSla: "99.99%",
              actualUptime: "99.99%",
              authLatency: "< 200ms p95",
              mfaAdoptionRate: "98%",
              failedLoginRate: "< 0.5%",
              lastReviewDate: "2025-11-15",
            },
            supervisoryNotificationRequired: true,
            supervisoryAuthority: "BSI (Germany)",
            exitPlanStatus: "draft",
            exitPlanDocument: "IAM-EXIT-OKTA-DRAFT",
            exitTransitionDays: 120,
            businessContinuityPlan:
              "Azure AD as secondary IdP with SAML/OIDC federation. SCIM provisioning backup scripts maintained. Break-glass admin accounts on separate IdP.",
            concentrationRiskScore: 75,
            regulatoryFramework: "ISO 27001",
            regulatoryArticle: "A.9.1 - Access control policy",
            regulatoryNotes:
              "SOC 2 Type II attested. ISO 27001 certified. FedRAMP authorized. DORA-compliant ICT service provider.",
            contractReference: "OKTA-ENT-2024-012",
            status: "active",
          },
          {
            orgProfileId,
            vendorName: "Halogate",
            functionName: "Compliance Monitoring",
            functionDescription:
              "Automated compliance monitoring, regulatory intelligence, privacy program management, and audit evidence collection platform.",
            functionCategory: "compliance",
            criticality: "standard",
            isCriticalOrImportant: false,
            regulatoryClassification: "standard_outsourced_function",
            subOutsourcingAllowed: false,
            performanceMetrics: {
              uptimeSla: "99.9%",
              actualUptime: "99.92%",
              complianceCheckFrequency: "daily",
              alertDeliveryTime: "< 5 min",
              lastReviewDate: "2025-12-01",
            },
            supervisoryNotificationRequired: false,
            supervisoryAuthority: "Internal Compliance Office",
            exitPlanStatus: "not_started",
            exitTransitionDays: 60,
            businessContinuityPlan:
              "Compliance data exportable in standard formats (CSV, JSON, PDF). Manual compliance tracking spreadsheets maintained as fallback.",
            concentrationRiskScore: 25,
            regulatoryFramework: "general",
            regulatoryArticle: "Internal compliance policy",
            regulatoryNotes:
              "SOC 2 Type II in progress. GDPR-compliant data processing. EU data residency. Annual vendor assessment completed.",
            contractReference: "HG-SaaS-2025-001",
            status: "active",
          },
        ];

        const concentrationRiskSeed = [
          {
            orgProfileId,
            assessmentName: "Q4 2025 Annual Concentration Risk Assessment",
            assessmentDate: new Date("2025-10-15"),
            assessmentScope:
              "All critical and important outsourcing arrangements and custody providers",
            overallRiskScore: 62,
            overallRiskLevel: "medium",
            findings: [
              {
                id: "F-001",
                title: "AWS single-cloud dependency",
                severity: "high",
                description:
                  "85% of compute infrastructure hosted on AWS. Migration to multi-cloud architecture recommended.",
                status: "mitigating",
              },
              {
                id: "F-002",
                title: "Limited crypto custody alternatives",
                severity: "medium",
                description:
                  "Fireblocks is sole MPC custody provider. BitGo pre-qualified but not actively tested.",
                status: "monitoring",
              },
              {
                id: "F-003",
                title: "EU geographic concentration",
                severity: "low",
                description:
                  "92% of data processing occurs in EU-West region. DR site in EU-Central provides geographic diversity.",
                status: "accepted",
              },
            ],
            vendorConcentration: {
              totalVendors: 14,
              criticalVendors: 5,
              singlePointOfFailure: 2,
              herfindahlIndex: 0.18,
              topVendorShare: "AWS: 42%",
            },
            geographicConcentration: {
              primaryRegion: "EU-West (Ireland)",
              secondaryRegion: "EU-Central (Frankfurt)",
              usPresence: "Stripe, GitHub",
              asiaPacificPresence: "None",
            },
            singlePointsOfFailure: [
              {
                vendor: "AWS",
                function: "Cloud Infrastructure",
                impact: "Total platform outage",
                mitigation: "Azure DR environment",
              },
              {
                vendor: "Okta",
                function: "Identity Management",
                impact: "Authentication failure",
                mitigation: "Break-glass Azure AD accounts",
              },
            ],
            mitigationActions: [
              {
                id: "M-001",
                action: "Implement multi-cloud Kubernetes deployment",
                deadline: "2026-Q2",
                owner: "Platform Engineering",
                status: "in_progress",
                priority: "high",
              },
              {
                id: "M-002",
                action: "Activate BitGo as secondary custody provider",
                deadline: "2026-Q1",
                owner: "Treasury Operations",
                status: "planned",
                priority: "medium",
              },
              {
                id: "M-003",
                action: "Complete Azure AD integration as backup IdP",
                deadline: "2026-Q1",
                owner: "Security Operations",
                status: "in_progress",
                priority: "high",
              },
            ],
            nextReviewDate: new Date("2026-04-15"),
            assessedBy: "Chief Risk Officer",
            approvedBy: "Board Risk Committee",
            status: "approved",
          },
          {
            orgProfileId,
            assessmentName: "Q1 2026 Cloud Provider Concentration Review",
            assessmentDate: new Date("2026-01-10"),
            assessmentScope: "Cloud infrastructure and ICT service provider concentration analysis",
            overallRiskScore: 45,
            overallRiskLevel: "low",
            findings: [
              {
                id: "F-004",
                title: "Multi-cloud progress on track",
                severity: "low",
                description:
                  "Azure DR environment operational. 15% of non-critical workloads migrated. Terraform IaC ensures portability.",
                status: "mitigating",
              },
              {
                id: "F-005",
                title: "Snowflake data warehouse dependency",
                severity: "medium",
                description:
                  "BigQuery mirror established but queries not optimized. Full parity expected by Q2 2026.",
                status: "in_progress",
              },
            ],
            vendorConcentration: {
              totalVendors: 14,
              criticalVendors: 5,
              singlePointOfFailure: 1,
              herfindahlIndex: 0.15,
              topVendorShare: "AWS: 38% (down from 42%)",
            },
            geographicConcentration: {
              primaryRegion: "EU-West (Ireland)",
              secondaryRegion: "EU-Central (Frankfurt)",
              usPresence: "Stripe, GitHub",
              asiaPacificPresence: "AWS Singapore (DR testing)",
            },
            singlePointsOfFailure: [
              {
                vendor: "Okta",
                function: "Identity Management",
                impact: "Authentication failure",
                mitigation: "Azure AD backup operational, automated failover configured",
              },
            ],
            mitigationActions: [
              {
                id: "M-004",
                action: "Complete BigQuery query optimization",
                deadline: "2026-Q2",
                owner: "Data Engineering",
                status: "in_progress",
                priority: "medium",
              },
              {
                id: "M-005",
                action: "Test Okta-to-Azure AD automated failover",
                deadline: "2026-Q1",
                owner: "Security Operations",
                status: "planned",
                priority: "high",
              },
            ],
            nextReviewDate: new Date("2026-07-10"),
            assessedBy: "VP of Engineering",
            status: "draft",
          },
        ];

        await db.insert(custodyArrangements).values(custodyArrangementsSeed);
        await db.insert(outsourcingRegister).values(outsourcingRegisterSeed);
        await db.insert(concentrationRiskAssessments).values(concentrationRiskSeed);

        await logAuditEvent(
          req,
          "SEED",
          "custody_doctrine",
          null,
          "Seeded custody & outsourcing doctrine data",
        );

        res.json({
          message: "Custody doctrine data seeded successfully",
          seeded: true,
          counts: {
            custodyArrangements: custodyArrangementsSeed.length,
            outsourcingRegister: outsourcingRegisterSeed.length,
            concentrationRiskAssessments: concentrationRiskSeed.length,
          },
        });
      } catch (error) {
        logger.error("Error seeding custody doctrine data:", error);
        res.status(500).json({ error: "Failed to seed custody doctrine data" });
      }
    }),
  );
}
