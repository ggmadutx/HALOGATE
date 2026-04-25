/**
 * Trust Center Seed Data
 *
 * Seeds trust_center_sections and trust_center_documents tables
 * with HONEST data reflecting Halogate's current state as a new company.
 *
 * Per our Authenticity & Integrity Policy:
 * - We do not lie, embellish, or mislead
 * - No fake certifications or audit claims
 * - "Architected to meet" not "certified"
 * - Honest about being a new company building toward compliance
 */

import { db } from "../db";
import {
  trustCenterSections,
  trustCenterDocuments,
  trustCenterCertifications,
  trustCenterFaqs,
  type InsertTrustCenterSection,
  type InsertTrustCenterDocument,
  type InsertTrustCenterCertification,
  type InsertTrustCenterFaq,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const TRUST_CENTER_SECTIONS: Omit<
  InsertTrustCenterSection,
  "id" | "orgProfileId" | "createdAt" | "updatedAt"
>[] = [
  {
    heroTitle: "Security & Transparency",
    heroSubtitle:
      "Halogate is a new company building enterprise-grade compliance infrastructure for Web3. We believe in radical transparency about our security practices and where we are on our compliance journey.",
    heroImageUrl: null,
    showCertifications: true,
    showDocuments: true,
    showFaqs: true,
    showContactForm: true,
    customStyles: {
      primaryColor: "#2563eb",
      accentColor: "#7c3aed",
    },
  },
];

const TRUST_CENTER_DOCUMENTS: Omit<
  InsertTrustCenterDocument,
  "id" | "orgProfileId" | "createdAt" | "updatedAt"
>[] = [
  {
    title: "Security Practices Overview",
    description:
      "How we build and operate Halogate with security in mind. Covers our approach to infrastructure, data protection, access control, and monitoring.",
    category: "security",
    fileName: "security-practices.pdf",
    fileUrl: null,
    fileSize: 145000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 1,
  },
  {
    title: "Privacy Policy",
    description:
      "Our privacy policy explaining how we collect, use, and protect personal data. Written to align with GDPR and CCPA requirements.",
    category: "privacy",
    fileName: "privacy-policy.pdf",
    fileUrl: null,
    fileSize: 98000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 2,
  },
  {
    title: "Terms of Service",
    description: "Standard terms governing use of the Halogate platform.",
    category: "legal",
    fileName: "terms-of-service.pdf",
    fileUrl: null,
    fileSize: 67000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 3,
  },
  {
    title: "Data Processing Agreement Template",
    description:
      "Our standard DPA template for customers who require data processing terms under GDPR Article 28. Available for review and negotiation.",
    category: "legal",
    fileName: "dpa-template.pdf",
    fileUrl: null,
    fileSize: 89000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 4,
  },
  {
    title: "Platform Architecture Overview",
    description:
      "Technical overview of how Halogate is built, including our approach to multi-tenancy, data isolation, and security controls.",
    category: "security",
    fileName: "architecture-overview.pdf",
    fileUrl: null,
    fileSize: 156000,
    accessLevel: "customer_only",
    downloadCount: 0,
    displayOrder: 5,
  },
  {
    title: "Compliance Roadmap",
    description:
      "Our timeline for pursuing formal certifications including SOC 2 Type II and ISO 27001. Updated quarterly.",
    category: "compliance",
    fileName: "compliance-roadmap.pdf",
    fileUrl: null,
    fileSize: 78000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 6,
  },
  {
    title: "Sub-Processor List",
    description:
      "Current list of third-party services we use to deliver the Halogate platform, including their purposes and data locations.",
    category: "privacy",
    fileName: "sub-processors.pdf",
    fileUrl: null,
    fileSize: 45000,
    accessLevel: "public",
    downloadCount: 0,
    displayOrder: 7,
  },
];

const TRUST_CENTER_CERTIFICATIONS: Omit<
  InsertTrustCenterCertification,
  "id" | "orgProfileId" | "createdAt" | "updatedAt"
>[] = [
  {
    name: "SOC 2 Type II (Roadmap)",
    issuer: "Target: 2026",
    description:
      "Platform architected to meet SOC 2 requirements. We are building toward formal audit - not yet certified.",
    badgeUrl: null,
    certificateUrl: null,
    issuedAt: null,
    expiresAt: null,
    status: "pending",
    displayOrder: 1,
    isPublic: true,
  },
  {
    name: "ISO 27001 (Roadmap)",
    issuer: "Target: Post-SOC 2",
    description:
      "Information security management system designed to ISO 27001:2022 standards. Formal certification planned after SOC 2.",
    badgeUrl: null,
    certificateUrl: null,
    issuedAt: null,
    expiresAt: null,
    status: "pending",
    displayOrder: 2,
    isPublic: true,
  },
  {
    name: "GDPR Alignment",
    issuer: "Self-Assessment",
    description:
      "Privacy practices designed to meet GDPR requirements. We offer DPAs and support data subject rights. Not externally validated.",
    badgeUrl: null,
    certificateUrl: null,
    issuedAt: null,
    expiresAt: null,
    status: "pending",
    displayOrder: 3,
    isPublic: true,
  },
  {
    name: "MiCA Readiness",
    issuer: "Self-Assessment",
    description:
      "Platform features designed to help customers meet MiCA requirements. We are not ourselves a regulated CASP.",
    badgeUrl: null,
    certificateUrl: null,
    issuedAt: null,
    expiresAt: null,
    status: "pending",
    displayOrder: 4,
    isPublic: true,
  },
];

const TRUST_CENTER_FAQS: Omit<
  InsertTrustCenterFaq,
  "id" | "orgProfileId" | "createdAt" | "updatedAt"
>[] = [
  {
    question: "Is Halogate SOC 2 certified?",
    answer:
      "Not yet. We are a new company and have architected our platform to meet SOC 2 requirements. We plan to pursue formal SOC 2 Type II certification in 2026 as we grow. We are happy to discuss our security practices in detail.",
    category: "security",
    displayOrder: 1,
    isPublic: true,
  },
  {
    question: "How does Halogate protect customer data?",
    answer:
      "We implement encryption at rest and in transit, role-based access control, audit logging, and data isolation between tenants. Enterprise customers can use our BYOK (Bring Your Own Key) feature to maintain their own encryption keys.",
    category: "security",
    displayOrder: 2,
    isPublic: true,
  },
  {
    question: "Is Halogate GDPR compliant?",
    answer:
      "We have designed our platform and practices to align with GDPR requirements, including offering DPAs, supporting data subject rights, and maintaining processing records. However, we have not undergone external GDPR validation. We are committed to data protection and privacy.",
    category: "privacy",
    displayOrder: 3,
    isPublic: true,
  },
  {
    question: "How can Halogate help with MiCA compliance?",
    answer:
      "Halogate provides tools for crypto-asset service providers to manage their compliance programs, including controls mapping, policy management, and regulatory tracking. We help you prepare for MiCA - we are not ourselves a regulated entity providing compliance guarantees.",
    category: "compliance",
    displayOrder: 4,
    isPublic: true,
  },
  {
    question: "Where is customer data stored?",
    answer:
      "Customer data is stored in cloud infrastructure. We can provide details about our hosting and sub-processors upon request.",
    category: "privacy",
    displayOrder: 5,
    isPublic: true,
  },
  {
    question: "Does Halogate conduct penetration testing?",
    answer:
      "We plan to engage third-party penetration testers as part of our security program. As a new company, we have not yet completed a formal pentest. We are focused on building secure-by-design practices from day one.",
    category: "security",
    displayOrder: 6,
    isPublic: true,
  },
  {
    question: "What support does Halogate offer?",
    answer:
      "We are a small team, which means you get direct access to people who built the product. Support is prioritized by impact. We do not make specific SLA commitments at this stage, but we are responsive and care deeply about customer success.",
    category: "operations",
    displayOrder: 7,
    isPublic: true,
  },
  {
    question: "How do I report a security concern?",
    answer:
      "Please email security@halogate.io with any security concerns. We take all reports seriously and will respond promptly.",
    category: "security",
    displayOrder: 8,
    isPublic: true,
  },
];

export async function seedTrustCenter(): Promise<{
  sections: { seeded: number; skipped: number };
  documents: { seeded: number; skipped: number };
  certifications: { seeded: number; skipped: number };
  faqs: { seeded: number; skipped: number };
}> {
  const results = {
    sections: { seeded: 0, skipped: 0 },
    documents: { seeded: 0, skipped: 0 },
    certifications: { seeded: 0, skipped: 0 },
    faqs: { seeded: 0, skipped: 0 },
  };

  logger.info("[Trust Center] Starting seed process...");

  // Seed sections
  for (const section of TRUST_CENTER_SECTIONS) {
    try {
      const existing = await db
        .select()
        .from(trustCenterSections)
        .where(eq(trustCenterSections.heroTitle, section.heroTitle || ""))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(trustCenterSections).values({
          ...section,
          orgProfileId: null,
        });
        results.sections.seeded++;
      } else {
        results.sections.skipped++;
      }
    } catch (error: any) {
      logger.error(`[Trust Center] Failed to seed section:`, error.message);
    }
  }

  // Seed documents
  for (const doc of TRUST_CENTER_DOCUMENTS) {
    try {
      const existing = await db
        .select()
        .from(trustCenterDocuments)
        .where(eq(trustCenterDocuments.title, doc.title))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(trustCenterDocuments).values({
          ...doc,
          orgProfileId: null,
        });
        results.documents.seeded++;
      } else {
        results.documents.skipped++;
      }
    } catch (error: any) {
      logger.error(`[Trust Center] Failed to seed document "${doc.title}":`, error.message);
    }
  }

  // Seed certifications
  for (const cert of TRUST_CENTER_CERTIFICATIONS) {
    try {
      const existing = await db
        .select()
        .from(trustCenterCertifications)
        .where(eq(trustCenterCertifications.name, cert.name))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(trustCenterCertifications).values({
          ...cert,
          orgProfileId: null,
        });
        results.certifications.seeded++;
      } else {
        results.certifications.skipped++;
      }
    } catch (error: any) {
      logger.error(`[Trust Center] Failed to seed certification "${cert.name}":`, error.message);
    }
  }

  // Seed FAQs
  for (const faq of TRUST_CENTER_FAQS) {
    try {
      const existing = await db
        .select()
        .from(trustCenterFaqs)
        .where(eq(trustCenterFaqs.question, faq.question))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(trustCenterFaqs).values({
          ...faq,
          orgProfileId: null,
        });
        results.faqs.seeded++;
      } else {
        results.faqs.skipped++;
      }
    } catch (error: any) {
      logger.error(`[Trust Center] Failed to seed FAQ:`, error.message);
    }
  }

  logger.info(`[Trust Center] Seed complete:
  - Sections: ${results.sections.seeded} seeded, ${results.sections.skipped} skipped
  - Documents: ${results.documents.seeded} seeded, ${results.documents.skipped} skipped
  - Certifications: ${results.certifications.seeded} seeded, ${results.certifications.skipped} skipped
  - FAQs: ${results.faqs.seeded} seeded, ${results.faqs.skipped} skipped`);

  return results;
}
