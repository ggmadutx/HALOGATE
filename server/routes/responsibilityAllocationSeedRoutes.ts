import type { Express, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { logger } from "../logger";
import { db } from "../db";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "./shared/middleware";
import {
  responsibilityMatrices,
  responsibilityMatrixEntries,
  contractTemplates,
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

export function registerResponsibilityAllocationSeedRoutes(app: Express) {
  app.post(
    "/api/responsibility-allocation/seed",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = (req.user as any)?.claims?.metadata?.orgProfileId;
        if (!orgProfileId) {
          return res.status(401).json({ error: "orgProfileId is required" });
        }

        const existingMatrices = await db
          .select()
          .from(responsibilityMatrices)
          .where(eq(responsibilityMatrices.orgProfileId, orgProfileId))
          .limit(1);
        if (existingMatrices.length > 0) {
          return res.json({
            message: "Responsibility allocation data already exists for this organization",
            seeded: false,
          });
        }

        const [micaMatrix] = await db
          .insert(responsibilityMatrices)
          .values({
            orgProfileId,
            title: "MiCA CASP-Operator Responsibility Matrix",
            description:
              "Comprehensive RACI matrix mapping MiCA regulatory obligations between the CASP entity, technology operator, and national competent authority.",
            framework: "mica",
            scope: "full",
            status: "active",
            version: "1.0",
            parties: [
              {
                id: "casp",
                name: "CASP Entity",
                role: "Regulated Service Provider",
                type: "internal",
              },
              {
                id: "tech_operator",
                name: "Technology Operator",
                role: "Infrastructure Provider",
                type: "external",
              },
              {
                id: "nca",
                name: "National Competent Authority",
                role: "Supervisor",
                type: "regulator",
              },
            ],
          })
          .returning();

        const [gdprMatrix] = await db
          .insert(responsibilityMatrices)
          .values({
            orgProfileId,
            title: "GDPR Controller-Processor Responsibility Matrix",
            description:
              "RACI matrix defining data protection responsibilities between the data controller, data processor, and supervisory authority under GDPR.",
            framework: "gdpr",
            scope: "data_processing",
            status: "active",
            version: "1.0",
            parties: [
              { id: "controller", name: "Data Controller", role: "Controller", type: "internal" },
              { id: "processor", name: "Data Processor", role: "Processor", type: "external" },
              {
                id: "dpa",
                name: "Data Protection Authority",
                role: "Supervisor",
                type: "regulator",
              },
            ],
          })
          .returning();

        const [soc2Matrix] = await db
          .insert(responsibilityMatrices)
          .values({
            orgProfileId,
            title: "SOC 2 Vendor Management Responsibility Matrix",
            description:
              "RACI matrix for SOC 2 trust service criteria responsibilities across the service organization, sub-service organizations, and external auditors.",
            framework: "soc2",
            scope: "security",
            status: "draft",
            version: "1.0",
            parties: [
              { id: "org", name: "Organization", role: "Service Organization", type: "internal" },
              {
                id: "vendor",
                name: "Service Provider",
                role: "Sub-service Organization",
                type: "external",
              },
              { id: "auditor", name: "External Auditor", role: "Assessor", type: "external" },
            ],
          })
          .returning();

        const micaEntries = [
          {
            orgProfileId,
            matrixId: micaMatrix.id,
            obligationTitle: "Asset Custody & Safekeeping",
            obligationRef: "Art. 75",
            responsibleParty: "casp",
            accountableParty: "casp",
            consultedParties: ["tech_operator"],
            informedParties: ["nca"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: micaMatrix.id,
            obligationTitle: "Segregation of Client Assets",
            obligationRef: "Art. 70(2)",
            responsibleParty: "casp",
            accountableParty: "casp",
            consultedParties: ["tech_operator", "nca"],
            informedParties: [] as string[],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: micaMatrix.id,
            obligationTitle: "Infrastructure Availability",
            obligationRef: "Art. 68",
            responsibleParty: "tech_operator",
            accountableParty: "casp",
            consultedParties: [] as string[],
            informedParties: ["nca"],
            implementationStatus: "in_progress",
          },
          {
            orgProfileId,
            matrixId: micaMatrix.id,
            obligationTitle: "Incident Reporting to NCA",
            obligationRef: "Art. 77",
            responsibleParty: "casp",
            accountableParty: "casp",
            consultedParties: ["tech_operator"],
            informedParties: ["nca"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: micaMatrix.id,
            obligationTitle: "Key Management Procedures",
            obligationRef: "Art. 75(4)",
            responsibleParty: "tech_operator",
            accountableParty: "casp",
            consultedParties: ["casp"],
            informedParties: ["nca"],
            implementationStatus: "in_progress",
          },
        ];

        const gdprEntries = [
          {
            orgProfileId,
            matrixId: gdprMatrix.id,
            obligationTitle: "Determining Processing Purposes",
            obligationRef: "Art. 5(1)(b)",
            responsibleParty: "controller",
            accountableParty: "controller",
            consultedParties: ["processor"],
            informedParties: ["dpa"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: gdprMatrix.id,
            obligationTitle: "Data Security Measures",
            obligationRef: "Art. 32",
            responsibleParty: "processor",
            accountableParty: "controller",
            consultedParties: ["controller"],
            informedParties: ["dpa"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: gdprMatrix.id,
            obligationTitle: "Data Subject Access Requests",
            obligationRef: "Art. 15",
            responsibleParty: "controller",
            accountableParty: "controller",
            consultedParties: ["processor"],
            informedParties: [] as string[],
            implementationStatus: "in_progress",
          },
          {
            orgProfileId,
            matrixId: gdprMatrix.id,
            obligationTitle: "Breach Notification",
            obligationRef: "Art. 33-34",
            responsibleParty: "processor",
            accountableParty: "controller",
            consultedParties: [] as string[],
            informedParties: ["dpa"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: gdprMatrix.id,
            obligationTitle: "DPIA Conduct",
            obligationRef: "Art. 35",
            responsibleParty: "controller",
            accountableParty: "controller",
            consultedParties: ["processor", "dpa"],
            informedParties: [] as string[],
            implementationStatus: "not_started",
          },
        ];

        const soc2Entries = [
          {
            orgProfileId,
            matrixId: soc2Matrix.id,
            obligationTitle: "Access Control Policy",
            obligationRef: "CC6.1",
            responsibleParty: "org",
            accountableParty: "org",
            consultedParties: ["vendor"],
            informedParties: ["auditor"],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: soc2Matrix.id,
            obligationTitle: "Change Management",
            obligationRef: "CC8.1",
            responsibleParty: "org",
            accountableParty: "org",
            consultedParties: ["vendor"],
            informedParties: ["auditor"],
            implementationStatus: "in_progress",
          },
          {
            orgProfileId,
            matrixId: soc2Matrix.id,
            obligationTitle: "Vendor Risk Assessment",
            obligationRef: "CC9.2",
            responsibleParty: "org",
            accountableParty: "org",
            consultedParties: ["vendor", "auditor"],
            informedParties: [] as string[],
            implementationStatus: "implemented",
          },
          {
            orgProfileId,
            matrixId: soc2Matrix.id,
            obligationTitle: "Incident Response",
            obligationRef: "CC7.3-4",
            responsibleParty: "vendor",
            accountableParty: "org",
            consultedParties: [] as string[],
            informedParties: ["auditor"],
            implementationStatus: "in_progress",
          },
          {
            orgProfileId,
            matrixId: soc2Matrix.id,
            obligationTitle: "System Monitoring",
            obligationRef: "CC7.1-2",
            responsibleParty: "vendor",
            accountableParty: "org",
            consultedParties: ["org"],
            informedParties: ["auditor"],
            implementationStatus: "not_started",
          },
        ];

        await db
          .insert(responsibilityMatrixEntries)
          .values([...micaEntries, ...gdprEntries, ...soc2Entries]);

        const contractTemplatesSeed = [
          {
            orgProfileId,
            templateName: "CASP-Operator Service Agreement",
            templateType: "casp_operator",
            framework: "mica",
            description:
              "Service agreement template between a Crypto-Asset Service Provider and its technology/infrastructure operator under MiCA regulations.",
            version: "1.0",
            status: "active",
            clauses: [
              {
                id: "clause-1",
                title: "Custody Obligations",
                text: "The Operator shall maintain segregated custody of all client crypto-assets in accordance with MiCA Article 75. All assets must be held in dedicated wallets with documented key management procedures.",
                isRequired: true,
                regulatoryRef: "MiCA Art. 75",
              },
              {
                id: "clause-2",
                title: "Key Management",
                text: "Private key generation, storage, and usage shall follow industry best practices including HSM-based storage. Key ceremony procedures must be documented and witnessed by authorized personnel.",
                isRequired: true,
                regulatoryRef: "MiCA Art. 75(4)",
              },
              {
                id: "clause-3",
                title: "Incident Reporting",
                text: "Any security incident, unauthorized access, or operational disruption must be reported to the CASP within 4 hours. The CASP retains responsibility for NCA notification within regulatory timelines.",
                isRequired: true,
                regulatoryRef: "MiCA Art. 77",
              },
              {
                id: "clause-4",
                title: "Exit Provisions",
                text: "Upon termination, all client assets must be transferred within 30 business days. The Operator shall provide full data export and transition assistance for a minimum of 90 days.",
                isRequired: true,
                regulatoryRef: "MiCA Art. 73",
              },
              {
                id: "clause-5",
                title: "Audit Rights",
                text: "The CASP and its appointed auditors shall have unrestricted access to audit the Operator's systems, processes, and controls. Audits may be conducted annually or upon material incident.",
                isRequired: true,
                regulatoryRef: "MiCA Art. 68",
              },
              {
                id: "clause-6",
                title: "Liability Allocation",
                text: "The CASP remains ultimately liable to clients for all custodied assets. The Operator shall maintain professional indemnity insurance covering operational losses and security breaches.",
                isRequired: false,
                regulatoryRef: "MiCA Art. 75(7)",
              },
            ],
          },
          {
            orgProfileId,
            templateName: "GDPR Data Processing Agreement",
            templateType: "data_processing",
            framework: "gdpr",
            description:
              "Standard data processing agreement template compliant with GDPR Article 28 requirements for controller-processor relationships.",
            version: "1.0",
            status: "active",
            clauses: [
              {
                id: "clause-1",
                title: "Processing Scope & Purpose",
                text: "The Processor shall process personal data only on documented instructions from the Controller. The scope, nature, and purpose of processing are defined in Annex A to this agreement.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 28(3)(a)",
              },
              {
                id: "clause-2",
                title: "Security Measures",
                text: "The Processor shall implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk. These measures are detailed in Annex B and subject to annual review.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 32",
              },
              {
                id: "clause-3",
                title: "Sub-Processing",
                text: "The Processor shall not engage another processor without prior specific or general written authorization of the Controller. Current sub-processors are listed in Annex C with 30-day change notification.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 28(2)",
              },
              {
                id: "clause-4",
                title: "Breach Notification",
                text: "The Processor shall notify the Controller without undue delay after becoming aware of a personal data breach. Notification shall include the nature of the breach and recommended mitigation measures.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 33",
              },
              {
                id: "clause-5",
                title: "DSAR Assistance",
                text: "The Processor shall assist the Controller in responding to data subject access requests. Technical measures shall enable automated extraction and portability of personal data upon request.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 28(3)(e)",
              },
              {
                id: "clause-6",
                title: "Data Deletion",
                text: "Upon termination of processing services, the Processor shall delete or return all personal data and certify destruction. Backup copies shall be purged within 90 days of termination.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 28(3)(g)",
              },
            ],
          },
          {
            orgProfileId,
            templateName: "Outsourcing Agreement",
            templateType: "outsourcing",
            framework: "general",
            description:
              "General-purpose outsourcing agreement template for critical and important business functions with regulatory compliance provisions.",
            version: "1.0",
            status: "active",
            clauses: [
              {
                id: "clause-1",
                title: "Service Scope & Deliverables",
                text: "The Service Provider shall deliver the services described in the Service Level Agreement attached as Schedule 1. Any material changes to service scope require written amendment to this agreement.",
                isRequired: true,
                regulatoryRef: "DORA Art. 30(2)",
              },
              {
                id: "clause-2",
                title: "Performance Metrics & SLAs",
                text: "Service levels, key performance indicators, and remedies for non-performance are defined in Schedule 2. Monthly performance reports shall be provided with quarterly business reviews.",
                isRequired: true,
                regulatoryRef: "DORA Art. 30(3)",
              },
              {
                id: "clause-3",
                title: "Audit Rights",
                text: "The Organization and its regulators shall have the right to audit the Service Provider's operations, controls, and compliance. The Service Provider shall cooperate fully with all audit activities.",
                isRequired: true,
                regulatoryRef: "DORA Art. 28(8)",
              },
              {
                id: "clause-4",
                title: "Exit Planning",
                text: "A documented exit plan shall be maintained and tested annually. The Service Provider shall provide transition assistance for a minimum period of 6 months following termination notice.",
                isRequired: true,
                regulatoryRef: "DORA Art. 28(7)",
              },
              {
                id: "clause-5",
                title: "Business Continuity",
                text: "The Service Provider shall maintain and test business continuity and disaster recovery plans. Recovery time objectives shall not exceed those specified in Schedule 2.",
                isRequired: true,
                regulatoryRef: "DORA Art. 11",
              },
              {
                id: "clause-6",
                title: "Confidentiality",
                text: "All confidential information exchanged under this agreement shall be protected in accordance with industry standards. Non-disclosure obligations survive termination for a period of 5 years.",
                isRequired: false,
                regulatoryRef: "General",
              },
            ],
          },
          {
            orgProfileId,
            templateName: "Joint Controller Agreement",
            templateType: "joint_controller",
            framework: "gdpr",
            description:
              "Agreement template for joint controller arrangements under GDPR Article 26, defining respective responsibilities for data protection compliance.",
            version: "1.0",
            status: "draft",
            clauses: [
              {
                id: "clause-1",
                title: "Roles & Responsibilities",
                text: "The parties jointly determine the purposes and means of processing personal data as described in this agreement. Each party's specific responsibilities are allocated in Schedule A.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 26(1)",
              },
              {
                id: "clause-2",
                title: "Legal Basis for Processing",
                text: "Each party shall ensure a valid legal basis exists for its processing activities. The parties shall coordinate to ensure consistent and transparent communication of legal bases to data subjects.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 6",
              },
              {
                id: "clause-3",
                title: "Data Subject Rights",
                text: "The parties shall designate a single contact point for data subject requests. Each party shall assist the other in fulfilling data subject rights within the required timeframes.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 26(1)",
              },
              {
                id: "clause-4",
                title: "Contact Point",
                text: "The designated contact point for data subjects is identified in Schedule B. All data subject communications shall be routed through this contact point and forwarded to the relevant party within 48 hours.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 26(1)",
              },
              {
                id: "clause-5",
                title: "Liability",
                text: "Each party shall be liable for damages caused by processing that infringes this agreement or applicable data protection law. Joint and several liability applies to data subjects regardless of internal allocation.",
                isRequired: true,
                regulatoryRef: "GDPR Art. 82",
              },
            ],
          },
        ];

        await db.insert(contractTemplates).values(contractTemplatesSeed);

        await logAuditEvent(
          req,
          "SEED",
          "responsibility_allocation",
          null,
          "Seeded responsibility matrices, entries, and contract templates",
        );

        res.json({
          message: "Responsibility allocation data seeded successfully",
          seeded: true,
          counts: {
            responsibilityMatrices: 3,
            responsibilityMatrixEntries: 15,
            contractTemplates: contractTemplatesSeed.length,
          },
        });
      } catch (error) {
        logger.error("Error seeding responsibility allocation data:", error);
        res.status(500).json({ error: "Failed to seed responsibility allocation data" });
      }
    }),
  );
}
