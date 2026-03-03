/**
 * Seed data for Regulatory Alerts
 * Sample regulatory updates for GDPR, MiCA, SOC 2, and ISO 27001
 */

import { db } from "../db";
import { regulatoryAlerts, type InsertRegulatoryAlert } from "@shared/schema";
import { logger } from "../logger";

const sampleRegulatoryAlerts: InsertRegulatoryAlert[] = [
  // GDPR Updates
  {
    regulation: "gdpr",
    title: "EDPB Issues Updated Guidelines on Data Transfers Following Schrems II",
    summary: "The European Data Protection Board has released comprehensive guidance on international data transfers, providing new recommendations for Standard Contractual Clauses (SCCs) and Transfer Impact Assessments (TIAs). Organizations must conduct thorough assessments of recipient country data protection laws and implement supplementary measures where necessary.",
    impactLevel: "high",
    effectiveDate: new Date("2026-02-01"),
    sourceUrl: "https://edpb.europa.eu/news/news_en",
  },
  {
    regulation: "gdpr",
    title: "Record GDPR Fine: €1.2B Penalty for Cross-Border Data Processing Violations",
    summary: "A major tech company has been fined €1.2 billion for systematic violations of GDPR data transfer requirements. The decision sets a precedent for processing EU citizen data in third countries without adequate safeguards. Supervisory authorities emphasize the importance of proper legal bases for data transfers.",
    impactLevel: "critical",
    effectiveDate: new Date("2025-12-15"),
    sourceUrl: "https://edpb.europa.eu/news/news_en",
  },
  {
    regulation: "gdpr",
    title: "New GDPR Enforcement Guidance on Cookie Consent Requirements",
    summary: "European data protection authorities have harmonized their approach to cookie consent enforcement. The guidance clarifies that pre-ticked checkboxes and bundled consent do not constitute valid consent. Organizations have 90 days to update their cookie banners and consent management platforms.",
    impactLevel: "medium",
    effectiveDate: new Date("2026-03-15"),
    sourceUrl: "https://cnil.fr/en/news",
  },
  
  // MiCA Updates
  {
    regulation: "mica",
    title: "MiCA Implementation: Final Technical Standards for Crypto-Asset Service Providers",
    summary: "The European Securities and Markets Authority (ESMA) has published final regulatory technical standards for MiCA implementation. CASPs must comply with new capital requirements, custody rules, and market abuse prevention measures by June 2026. Early preparation is strongly recommended.",
    impactLevel: "critical",
    effectiveDate: new Date("2026-06-30"),
    sourceUrl: "https://www.esma.europa.eu/press-news/esma-news",
  },
  {
    regulation: "mica",
    title: "MiCA Stablecoin Reserve Requirements: Detailed Guidance Released",
    summary: "New guidance clarifies reserve asset requirements for e-money token and asset-referenced token issuers under MiCA. Issuers must maintain highly liquid, low-risk reserve assets and submit monthly attestation reports. Third-party auditors must verify reserves quarterly.",
    impactLevel: "high",
    effectiveDate: new Date("2026-01-15"),
    sourceUrl: "https://www.eba.europa.eu/news",
  },
  {
    regulation: "mica",
    title: "Cross-Border CASP Licensing Under MiCA Passporting Rules",
    summary: "ESMA provides clarity on the passporting regime for crypto-asset service providers operating across EU member states. Single authorization in one member state allows services throughout the EU, with host country notification requirements within 20 business days.",
    impactLevel: "medium",
    effectiveDate: new Date("2026-04-01"),
    sourceUrl: "https://www.esma.europa.eu/press-news/esma-news",
  },
  
  // SOC 2 Updates
  {
    regulation: "soc2",
    title: "AICPA Updates SOC 2 Trust Services Criteria for AI Systems",
    summary: "The American Institute of Certified Public Accountants has released updated guidance for SOC 2 examinations covering AI and machine learning systems. New criteria address model governance, training data integrity, algorithmic bias detection, and automated decision-making transparency.",
    impactLevel: "high",
    effectiveDate: new Date("2026-01-01"),
    sourceUrl: "https://www.aicpa.org/resources/article/soc-2",
  },
  {
    regulation: "soc2",
    title: "Enhanced SOC 2 Reporting Requirements for Cloud Service Providers",
    summary: "Updated SOC 2 examination requirements now include specific controls for multi-tenant cloud environments, including tenant isolation verification, shared responsibility matrix documentation, and incident notification timelines. Auditors will assess control effectiveness using revised testing procedures.",
    impactLevel: "medium",
    effectiveDate: new Date("2025-12-01"),
    sourceUrl: "https://www.aicpa.org/resources/article/soc-2",
  },
  {
    regulation: "soc2",
    title: "SOC 2 + HIPAA Combined Reporting Framework Updated",
    summary: "The combined SOC 2 + HIPAA reporting framework has been enhanced to address overlapping security requirements more efficiently. Organizations in healthcare can now streamline their compliance programs with unified control mapping and consolidated audit procedures.",
    impactLevel: "low",
    effectiveDate: new Date("2026-02-28"),
    sourceUrl: "https://www.aicpa.org/resources/article/soc-2",
  },
  
  // ISO 27001 Updates
  {
    regulation: "iso_27001",
    title: "ISO 27001:2022 Transition Deadline Approaching - Action Required",
    summary: "Organizations certified to ISO 27001:2013 must transition to the 2022 version by October 2025. Key changes include 11 new controls covering threat intelligence, cloud security, ICT readiness for business continuity, and physical security monitoring. Begin gap assessment immediately.",
    impactLevel: "critical",
    effectiveDate: new Date("2025-10-31"),
    sourceUrl: "https://www.iso.org/standard/27001",
  },
  {
    regulation: "iso_27001",
    title: "New ISO 27001 Controls for Supply Chain Security",
    summary: "ISO has released supplementary guidance on Annex A controls for information security in supplier relationships. Organizations must document security requirements for suppliers, establish supplier risk assessment processes, and implement continuous monitoring of third-party security posture.",
    impactLevel: "high",
    effectiveDate: new Date("2026-01-15"),
    sourceUrl: "https://www.iso.org/news",
  },
  {
    regulation: "iso_27001",
    title: "ISO 27701 Privacy Extension: Integration Best Practices",
    summary: "New guidance on integrating ISO 27701 (Privacy Information Management) with ISO 27001 helps organizations build comprehensive information security and privacy management systems. The guidance provides mapping to GDPR and other privacy regulations.",
    impactLevel: "medium",
    effectiveDate: new Date("2026-03-01"),
    sourceUrl: "https://www.iso.org/news",
  },
  
  // DORA Updates
  {
    regulation: "dora",
    title: "DORA Compliance: ICT Risk Management Framework Requirements",
    summary: "Financial entities must implement comprehensive ICT risk management frameworks under DORA by January 2025. Requirements include third-party risk assessment, incident classification and reporting, digital operational resilience testing, and threat-led penetration testing for significant entities.",
    impactLevel: "critical",
    effectiveDate: new Date("2025-01-17"),
    sourceUrl: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
  },
  {
    regulation: "dora",
    title: "DORA Third-Party ICT Provider Register Requirements",
    summary: "Financial entities must maintain a register of all third-party ICT providers, including contractual arrangements, criticality assessments, and concentration risk analysis. The register must be updated annually and made available to supervisory authorities upon request.",
    impactLevel: "high",
    effectiveDate: new Date("2025-01-17"),
    sourceUrl: "https://www.eba.europa.eu/regulation-and-policy/operational-resilience",
  },
  
  // Security & Cybersecurity
  {
    regulation: "security",
    title: "NIST Cybersecurity Framework 2.0: Updated Implementation Guidance",
    summary: "NIST has released version 2.0 of the Cybersecurity Framework with expanded guidance on governance, supply chain risk, and cyber risk communication. The new GOVERN function emphasizes board-level accountability and integration with enterprise risk management.",
    impactLevel: "high",
    effectiveDate: new Date("2024-02-26"),
    sourceUrl: "https://www.nist.gov/cyberframework",
  },
  
  // Data Protection
  {
    regulation: "data_protection",
    title: "Cross-Border Data Transfer Mechanisms: Comparative Analysis",
    summary: "A comprehensive guide comparing data transfer mechanisms across jurisdictions, including EU SCCs, APEC CBPR, and bilateral agreements. Organizations with global operations should evaluate which mechanisms provide the most efficient compliance pathways.",
    impactLevel: "medium",
    effectiveDate: new Date("2025-11-01"),
    sourceUrl: "https://iapp.org/news/privacy-perspectives",
  },
];

export async function seedRegulatoryAlerts(): Promise<{ seeded: number; skipped: number }> {
  logger.info("[Seed] Starting regulatory alerts seeding...");
  let seeded = 0;
  let skipped = 0;

  for (const alert of sampleRegulatoryAlerts) {
    try {
      // Check if similar alert already exists (by title)
      const existing = await db.query.regulatoryAlerts.findFirst({
        where: (ra, { eq }) => eq(ra.title, alert.title),
      });

      if (existing) {
        logger.info(`[Seed] Alert already exists: ${alert.title.substring(0, 40)}...`);
        skipped++;
        continue;
      }

      await db.insert(regulatoryAlerts).values(alert);
      logger.info(`[Seed] Created alert: ${alert.title.substring(0, 40)}...`);
      seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed alert: ${alert.title}`, error);
    }
  }

  logger.info(`[Seed] Regulatory alerts seeding complete. Seeded: ${seeded}, Skipped: ${skipped}`);
  return { seeded, skipped };
}
