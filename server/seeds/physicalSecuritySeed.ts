import { db } from "../db";
import { physicalSecurityControls, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedPhysicalSecurityData(orgProfileId: string): Promise<void> {
  const existingControls = await db
    .select({ id: physicalSecurityControls.id })
    .from(physicalSecurityControls)
    .where(eq(physicalSecurityControls.orgProfileId, orgProfileId));

  if (existingControls.length > 0) {
    logger.info(
      `[PhysicalSecuritySeed] Data already exists for org ${orgProfileId} (${existingControls.length} controls). Skipping.`,
    );
    return;
  }

  logger.info(`[PhysicalSecuritySeed] Seeding physical security data for org ${orgProfileId}...`);

  const now = new Date();
  const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const controlData = [
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-001",
      controlTitle: "AWS Data Center Physical Security",
      isoControlMapping: "A.7.1",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS data centers are secured with multi-layered physical security perimeters including fencing, security guards, video surveillance, and intrusion detection systems.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Covers all AWS regions used by Halogate infrastructure.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-002",
      controlTitle: "AWS Multi-Factor Access Control",
      isoControlMapping: "A.7.2",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "Physical entry to AWS data centers requires multi-factor authentication including biometric verification, badge access, and security personnel verification.",
      certificationName: "ISO 27001",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "ISO 27001 Certificate Verification",
      status: "verified",
      notes: "Least-privilege access enforced. All visitor access logged and escorted.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-003",
      controlTitle: "AWS SOC 2 Type II - Office Security",
      isoControlMapping: "A.7.3",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS maintains strict physical security for offices, rooms, and facilities where information processing occurs, validated through SOC 2 Type II audits.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Includes server rooms, networking closets, and management offices.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-004",
      controlTitle: "AWS 24/7 CCTV & Monitoring",
      isoControlMapping: "A.7.4",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS data centers employ 24/7 CCTV monitoring, electronic intrusion detection, and round-the-clock security operations center (SOC) monitoring.",
      certificationName: "SOC 3",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 3 Public Report",
      status: "verified",
      notes:
        "Footage retained per AWS retention policy. Incident alerts trigger immediate response.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-005",
      controlTitle: "AWS Environmental Controls",
      isoControlMapping: "A.7.5",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS data centers include fire suppression systems, flood detection, seismic protection (where applicable), and climate control systems to protect against physical and environmental threats.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Automatic environmental monitoring with failover alerting.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-006",
      controlTitle: "AWS Clean Room Access Policies",
      isoControlMapping: "A.7.6",
      responsibilityModel: "provider",
      evidenceType: "policy",
      evidenceDescription:
        "AWS enforces strict clean room access policies for secure areas within data centers. Personnel must follow documented procedures for working in secure zones.",
      certificationName: "ISO 27001",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "ISO 27001 Certificate Verification",
      status: "verified",
      notes: "Restricted access zones require additional authorization and supervision.",
    },
    {
      orgProfileId,
      provider: "N/A",
      controlRef: "PSC-007",
      controlTitle: "Clear Desk and Clear Screen Policy",
      isoControlMapping: "A.7.7",
      responsibilityModel: "customer",
      evidenceType: "policy",
      evidenceDescription:
        "Customer responsibility to implement clear desk and clear screen policies for their own offices and workspaces. Halogate enforces screen lock policies and clean desk guidelines for all staff.",
      certificationName: null,
      certificationValidUntil: null,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "Internal Policy Audit",
      status: "verified",
      notes:
        "Halogate internal policy requires automatic screen lock after 5 minutes of inactivity.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-008",
      controlTitle: "AWS Rack Security",
      isoControlMapping: "A.7.8",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS equipment is sited in purpose-built, climate-controlled environments with rack-level physical security including locked cabinets and access logging.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Hot/cold aisle containment for optimal cooling and fire protection.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-009",
      controlTitle: "AWS Region Redundancy",
      isoControlMapping: "A.7.9",
      responsibilityModel: "shared",
      evidenceType: "architecture",
      evidenceDescription:
        "AWS provides multi-region and multi-AZ deployment capabilities. Customer is responsible for configuring cross-region replication and failover for off-premises asset protection.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "Architecture Review",
      status: "verified",
      notes: "Halogate uses eu-west-1 primary with eu-central-1 failover configuration.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-010",
      controlTitle: "AWS Media Destruction",
      isoControlMapping: "A.7.10",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS uses NIST 800-88 compliant media sanitization procedures. Storage media is decommissioned using techniques detailed in DoD 5220.22-M or degaussed and physically destroyed.",
      certificationName: "ISO 27001",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "ISO 27001 Certificate Verification",
      status: "verified",
      notes: "Certificate of destruction available upon request for dedicated tenancy customers.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-011",
      controlTitle: "AWS Power/Cooling Redundancy",
      isoControlMapping: "A.7.11",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS data centers feature fully redundant power systems including UPS, generators, and multiple utility feeds. Cooling systems are N+1 redundant.",
      certificationName: "SOC 3",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 3 Public Report",
      status: "verified",
      notes: "99.99% power availability SLA backed by redundant utility connections.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-012",
      controlTitle: "AWS Network Cabling",
      isoControlMapping: "A.7.12",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS data center cabling infrastructure is secured, labeled, and managed according to industry best practices. Physical network access points are locked and monitored.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Redundant fiber optic connections between facilities.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-013",
      controlTitle: "AWS Hardware Lifecycle",
      isoControlMapping: "A.7.13",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS manages the complete hardware lifecycle including procurement, deployment, maintenance, and decommissioning. Preventive maintenance schedules are maintained for all critical infrastructure.",
      certificationName: "ISO 27001",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "ISO 27001 Certificate Verification",
      status: "verified",
      notes: "Automated health monitoring triggers proactive replacement before failure.",
    },
    {
      orgProfileId,
      provider: "AWS",
      controlRef: "PSC-014",
      controlTitle: "AWS Secure Disposal (NIST 800-88)",
      isoControlMapping: "A.7.14",
      responsibilityModel: "provider",
      evidenceType: "certification",
      evidenceDescription:
        "AWS follows NIST 800-88 guidelines for secure disposal and re-use of equipment. All storage devices are cryptographically erased or physically destroyed before leaving AWS custody.",
      certificationName: "AWS SOC 2 Type II",
      certificationValidUntil: oneYearFromNow,
      lastVerifiedAt: thirtyDaysAgo,
      verificationMethod: "SOC 2 Report Review",
      status: "verified",
      notes: "Disposal process audited annually as part of SOC 2 Type II certification.",
    },
  ];

  await db.insert(physicalSecurityControls).values(controlData);
  logger.info(`[PhysicalSecuritySeed] Inserted ${controlData.length} physical security controls.`);

  logger.info(
    `[PhysicalSecuritySeed] Completed seeding physical security data for org ${orgProfileId}.`,
  );
}

export async function seedPhysicalSecurity(): Promise<void> {
  try {
    const existing = await db
      .select({ id: physicalSecurityControls.id })
      .from(physicalSecurityControls)
      .limit(1);
    if (existing.length > 0) {
      logger.info("[PhysicalSecuritySeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[PhysicalSecuritySeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedPhysicalSecurityData(org.id);
    }
  } catch (error: any) {
    logger.error("[PhysicalSecuritySeed] Seed failed:", error.message);
  }
}
