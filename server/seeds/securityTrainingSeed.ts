import { db } from "../db";
import { trainingPrograms, trainingCompletions, orgProfiles } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export async function seedSecurityTrainingData(orgProfileId: string): Promise<void> {
  const existingPrograms = await db
    .select({ id: trainingPrograms.id })
    .from(trainingPrograms)
    .where(eq(trainingPrograms.orgProfileId, orgProfileId));

  if (existingPrograms.length > 0) {
    logger.info(
      `[SecurityTrainingSeed] Data already exists for org ${orgProfileId} (${existingPrograms.length} programs). Skipping.`,
    );
    return;
  }

  logger.info(`[SecurityTrainingSeed] Seeding security training data for org ${orgProfileId}...`);

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

  const programData = [
    {
      orgProfileId,
      title: "Information Security Awareness",
      description:
        "Comprehensive information security awareness training covering organizational security policies, acceptable use, password hygiene, and incident reporting procedures.",
      category: "security_awareness",
      targetRoles: ["all_staff"],
      regulatoryRequirement: "ISO 27001 A.6.3",
      frequency: "annual",
      durationMinutes: 60,
      passingScore: 80,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "GDPR & Privacy Fundamentals",
      description:
        "Training on GDPR principles, data subject rights, lawful bases for processing, cross-border data transfers, and privacy by design concepts.",
      category: "privacy",
      targetRoles: ["all_staff"],
      regulatoryRequirement: "GDPR",
      frequency: "annual",
      durationMinutes: 45,
      passingScore: 85,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Secure Development Practices",
      description:
        "OWASP Top 10, secure coding guidelines, code review best practices, dependency management, and vulnerability remediation workflows.",
      category: "secure_development",
      targetRoles: ["engineering"],
      regulatoryRequirement: "OWASP",
      frequency: "semi-annual",
      durationMinutes: 90,
      passingScore: 75,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Incident Response Procedures",
      description:
        "Incident detection, classification, containment, eradication, and recovery procedures. Includes breach notification requirements and post-mortem analysis.",
      category: "incident_response",
      targetRoles: ["security_team"],
      regulatoryRequirement: "ISO 27001",
      frequency: "quarterly",
      durationMinutes: 120,
      passingScore: 90,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Phishing Awareness",
      description:
        "Identifying phishing attempts, social engineering tactics, safe email practices, and reporting suspicious communications.",
      category: "security_awareness",
      targetRoles: ["all_staff"],
      regulatoryRequirement: null,
      frequency: "quarterly",
      durationMinutes: 30,
      passingScore: 80,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Crypto Asset Security",
      description:
        "Wallet security, key management, smart contract risks, DeFi protocols, and regulatory requirements under MiCA for crypto asset operations.",
      category: "crypto_security",
      targetRoles: ["operations"],
      regulatoryRequirement: "MiCA",
      frequency: "semi-annual",
      durationMinutes: 75,
      passingScore: 85,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Data Classification & Handling",
      description:
        "Understanding data classification levels (public, internal, confidential, restricted), proper handling procedures, storage requirements, and disposal methods.",
      category: "data_management",
      targetRoles: ["all_staff"],
      regulatoryRequirement: "ISO 27001",
      frequency: "annual",
      durationMinutes: 45,
      passingScore: 80,
      isRequired: true,
      isActive: true,
    },
    {
      orgProfileId,
      title: "Third-Party Risk Management",
      description:
        "Vendor assessment procedures, due diligence requirements, contract security clauses, ongoing monitoring, and supply chain risk management.",
      category: "risk_management",
      targetRoles: ["procurement"],
      regulatoryRequirement: "ISO 27001",
      frequency: "annual",
      durationMinutes: 60,
      passingScore: 80,
      isRequired: true,
      isActive: true,
    },
  ];

  const insertedPrograms = await db.insert(trainingPrograms).values(programData).returning();
  logger.info(`[SecurityTrainingSeed] Inserted ${insertedPrograms.length} training programs.`);

  const completionData = [
    {
      orgProfileId,
      programId: insertedPrograms[0].id,
      userName: "Alex Chen",
      userRole: "Software Engineer",
      userEmail: "alex.chen@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: sixtyDaysAgo,
      score: 92,
      passed: true,
      certificateRef: "CERT-ISA-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[0].id,
      userName: "Sarah Williams",
      userRole: "Compliance Officer",
      userEmail: "sarah.williams@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: seventyDaysAgo(),
      score: 98,
      passed: true,
      certificateRef: "CERT-ISA-2026-002",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[1].id,
      userName: "Marcus Johnson",
      userRole: "Data Protection Officer",
      userEmail: "marcus.johnson@halogate.io",
      assignedAt: sixtyDaysAgo,
      dueDate: thirtyDaysAgo,
      completedAt: thirtyDaysAgo,
      score: 95,
      passed: true,
      certificateRef: "CERT-GDPR-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[1].id,
      userName: "Emily Rodriguez",
      userRole: "Product Manager",
      userEmail: "emily.rodriguez@halogate.io",
      assignedAt: sixtyDaysAgo,
      dueDate: thirtyDaysAgo,
      completedAt: fourteenDaysAgo,
      score: 88,
      passed: true,
      certificateRef: "CERT-GDPR-2026-002",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[2].id,
      userName: "Alex Chen",
      userRole: "Software Engineer",
      userEmail: "alex.chen@halogate.io",
      assignedAt: thirtyDaysAgo,
      dueDate: thirtyDaysFromNow,
      completedAt: sevenDaysAgo,
      score: 87,
      passed: true,
      certificateRef: "CERT-SDP-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[2].id,
      userName: "David Park",
      userRole: "Senior Developer",
      userEmail: "david.park@halogate.io",
      assignedAt: thirtyDaysAgo,
      dueDate: thirtyDaysFromNow,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "assigned",
    },
    {
      orgProfileId,
      programId: insertedPrograms[3].id,
      userName: "Lisa Thompson",
      userRole: "Security Analyst",
      userEmail: "lisa.thompson@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: sixtyDaysAgo,
      score: 94,
      passed: true,
      certificateRef: "CERT-IRP-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[3].id,
      userName: "James Wilson",
      userRole: "Security Engineer",
      userEmail: "james.wilson@halogate.io",
      assignedAt: fourteenDaysAgo,
      dueDate: thirtyDaysFromNow,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "assigned",
    },
    {
      orgProfileId,
      programId: insertedPrograms[4].id,
      userName: "Sarah Williams",
      userRole: "Compliance Officer",
      userEmail: "sarah.williams@halogate.io",
      assignedAt: sixtyDaysAgo,
      dueDate: thirtyDaysAgo,
      completedAt: thirtyDaysAgo,
      score: 90,
      passed: true,
      certificateRef: "CERT-PA-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[4].id,
      userName: "Rachel Kim",
      userRole: "Marketing Specialist",
      userEmail: "rachel.kim@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "overdue",
    },
    {
      orgProfileId,
      programId: insertedPrograms[5].id,
      userName: "Marcus Johnson",
      userRole: "Data Protection Officer",
      userEmail: "marcus.johnson@halogate.io",
      assignedAt: thirtyDaysAgo,
      dueDate: sixtyDaysFromNow,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "assigned",
    },
    {
      orgProfileId,
      programId: insertedPrograms[5].id,
      userName: "Kevin Okafor",
      userRole: "Blockchain Operations",
      userEmail: "kevin.okafor@halogate.io",
      assignedAt: sixtyDaysAgo,
      dueDate: thirtyDaysAgo,
      completedAt: fourteenDaysAgo,
      score: 91,
      passed: true,
      certificateRef: "CERT-CAS-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[6].id,
      userName: "Emily Rodriguez",
      userRole: "Product Manager",
      userEmail: "emily.rodriguez@halogate.io",
      assignedAt: thirtyDaysAgo,
      dueDate: thirtyDaysFromNow,
      completedAt: sevenDaysAgo,
      score: 85,
      passed: true,
      certificateRef: "CERT-DCH-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[6].id,
      userName: "Tom Nguyen",
      userRole: "DevOps Engineer",
      userEmail: "tom.nguyen@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "overdue",
    },
    {
      orgProfileId,
      programId: insertedPrograms[7].id,
      userName: "Sarah Williams",
      userRole: "Compliance Officer",
      userEmail: "sarah.williams@halogate.io",
      assignedAt: sixtyDaysAgo,
      dueDate: thirtyDaysAgo,
      completedAt: fourteenDaysAgo,
      score: 93,
      passed: true,
      certificateRef: "CERT-TPRM-2026-001",
      status: "completed",
    },
    {
      orgProfileId,
      programId: insertedPrograms[7].id,
      userName: "Angela Martinez",
      userRole: "Procurement Lead",
      userEmail: "angela.martinez@halogate.io",
      assignedAt: fourteenDaysAgo,
      dueDate: sixtyDaysFromNow,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "assigned",
    },
    {
      orgProfileId,
      programId: insertedPrograms[0].id,
      userName: "Chris Taylor",
      userRole: "Finance Manager",
      userEmail: "chris.taylor@halogate.io",
      assignedAt: ninetyDaysAgo,
      dueDate: sixtyDaysAgo,
      completedAt: null,
      score: null,
      passed: null,
      certificateRef: null,
      status: "overdue",
    },
  ];

  await db.insert(trainingCompletions).values(completionData);
  logger.info(
    `[SecurityTrainingSeed] Inserted ${completionData.length} training completion records.`,
  );

  logger.info(
    `[SecurityTrainingSeed] Completed seeding security training data for org ${orgProfileId}.`,
  );
}

function seventyDaysAgo(): Date {
  return new Date(Date.now() - 70 * 24 * 60 * 60 * 1000);
}

export async function seedSecurityTraining(): Promise<void> {
  try {
    const existing = await db.select({ id: trainingPrograms.id }).from(trainingPrograms).limit(1);
    if (existing.length > 0) {
      logger.info("[SecurityTrainingSeed] Data already exists, skipping.");
      return;
    }
    const orgs = await db.select({ id: orgProfiles.id }).from(orgProfiles).limit(5);
    if (orgs.length === 0) {
      logger.warn("[SecurityTrainingSeed] No org profiles found, skipping seed.");
      return;
    }
    for (const org of orgs) {
      await seedSecurityTrainingData(org.id);
    }
  } catch (error: any) {
    logger.error("[SecurityTrainingSeed] Seed failed:", error.message);
  }
}
