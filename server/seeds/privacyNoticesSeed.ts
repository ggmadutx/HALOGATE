/**
 * Seed data for Privacy Notices
 * Sample privacy notices for a blockchain/crypto compliance platform
 */

import { db } from "../db";
import { privacyNotices, type InsertPrivacyNotice } from "@shared/schema";
import { logger } from "../logger";

const samplePrivacyNotices: InsertPrivacyNotice[] = [
  // 1. Main Website Privacy Policy
  {
    title: "Main Website Privacy Policy",
    description:
      "Comprehensive privacy policy governing the collection, use, and protection of personal data across our primary web platform. Covers all user interactions, account management, and data processing activities.",
    type: "privacy_policy",
    status: "published",
    version: "2.0",
    language: "en",
    content:
      "This Privacy Policy describes how we collect, use, process, and disclose your personal information when you visit our website, create an account, or use our blockchain compliance services. We are committed to protecting your privacy and ensuring the security of your personal data in accordance with GDPR, CCPA, and other applicable data protection regulations. Our lawful bases for processing include contract performance, legitimate interests, legal obligations, and consent where required.",
    effectiveDate: new Date("2025-06-01"),
    nextReviewDate: new Date("2026-06-01"),
    publishedLocations: ["https://halogate.io/privacy", "https://app.halogate.io/legal/privacy"],
    regulations: ["GDPR", "CCPA", "LGPD", "MiCA"],
  },
  // 2. Mobile App Privacy Policy
  {
    title: "Mobile App Privacy Policy",
    description:
      "Privacy notice specific to our iOS and Android mobile applications. Details mobile-specific data collection including device identifiers, push notifications, and location data where applicable.",
    type: "privacy_policy",
    status: "published",
    version: "1.1",
    language: "en",
    content:
      "This Mobile App Privacy Policy explains how our mobile applications collect and process your data. We collect device information, usage analytics, and optional location data to provide personalized compliance monitoring. Push notification preferences and biometric authentication data are processed locally on your device. We implement App Tracking Transparency (ATT) for iOS users and respect your privacy choices across all mobile platforms.",
    effectiveDate: new Date("2025-09-15"),
    nextReviewDate: new Date("2026-03-15"),
    publishedLocations: ["app://halogate/privacy", "https://halogate.io/mobile-privacy"],
    regulations: ["GDPR", "CCPA", "ePrivacy"],
  },
  // 3. Cookie Policy
  {
    title: "Cookie Policy",
    description:
      "Detailed explanation of cookies, web beacons, and similar tracking technologies used across our digital properties. Includes opt-out mechanisms and third-party cookie disclosures.",
    type: "cookie_notice",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "We use cookies and similar technologies to enhance your browsing experience, analyze site traffic, and personalize content. Essential cookies are required for basic functionality. Analytics cookies help us understand how visitors interact with our platform. Marketing cookies may be used with your consent to deliver relevant advertisements. You can manage your cookie preferences through our consent management platform or your browser settings.",
    effectiveDate: new Date("2025-01-01"),
    nextReviewDate: new Date("2026-01-01"),
    publishedLocations: ["https://halogate.io/cookies"],
    regulations: ["GDPR", "ePrivacy", "CCPA"],
  },
  // 4. Data Processing Agreement Template
  {
    title: "Data Processing Agreement Template",
    description:
      "Standard contractual template for data processing arrangements with enterprise clients. GDPR Article 28 compliant with provisions for international data transfers.",
    type: "data_processing",
    status: "published",
    version: "2.0",
    language: "en",
    content:
      "This Data Processing Agreement (DPA) establishes the terms under which we process personal data on behalf of our clients. As a data processor, we commit to processing data only upon documented instructions, implementing appropriate technical and organizational security measures, assisting with data subject rights requests, and providing audit cooperation. This DPA incorporates Standard Contractual Clauses for international transfers and includes provisions for sub-processor management.",
    effectiveDate: new Date("2025-03-01"),
    nextReviewDate: new Date("2026-03-01"),
    publishedLocations: ["https://halogate.io/legal/dpa"],
    regulations: ["GDPR", "UK GDPR", "SCCs"],
  },
  // 5. Customer Data Privacy Notice
  {
    title: "Customer Data Privacy Notice",
    description:
      "Privacy notice for B2B customers explaining how their organizational and employee data is processed within our compliance platform.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "This notice explains how we handle data provided by our enterprise customers. We process company information, authorized user details, and compliance documentation to deliver our services. Customer data is segregated using multi-tenant architecture with encryption at rest and in transit. We retain customer data for the duration of the service agreement plus any legally required retention period. Customers maintain ownership of their data and can export or delete it upon contract termination.",
    effectiveDate: new Date("2025-04-01"),
    nextReviewDate: new Date("2026-04-01"),
    publishedLocations: ["https://halogate.io/customer-privacy"],
    regulations: ["GDPR", "SOC 2", "ISO 27001"],
  },
  // 6. Employee Privacy Notice
  {
    title: "Employee Privacy Notice",
    description:
      "Internal privacy notice for company employees explaining the processing of HR data, workplace monitoring, and employee rights.",
    type: "privacy_policy",
    status: "published",
    version: "1.1",
    language: "en",
    content:
      "This Employee Privacy Notice describes how we collect and process personal data of our employees, contractors, and job applicants. We process employment data including contact information, payroll details, performance records, and benefits administration. Workplace systems may log access and usage for security purposes. Employees have rights to access, correct, and in some cases request deletion of their personal data. HR data is retained in accordance with legal requirements and legitimate business needs.",
    effectiveDate: new Date("2025-02-01"),
    nextReviewDate: new Date("2026-02-01"),
    publishedLocations: ["internal://hr-portal/privacy"],
    regulations: ["GDPR", "CCPA", "Local Labor Laws"],
  },
  // 7. Wallet Analytics Privacy Notice
  {
    title: "Wallet Analytics Privacy Notice",
    description:
      "Specialized privacy notice for blockchain wallet monitoring and analytics features. Explains on-chain data analysis and pseudonymous data processing.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "Our Wallet Analytics service processes publicly available blockchain transaction data to provide compliance insights. We analyze on-chain activity patterns, transaction flows, and wallet interactions using pseudonymous addresses. While blockchain addresses are pseudonymous, they may become personal data when linked to identified individuals. We implement privacy-preserving analytics techniques and provide transparency about our chain analysis methodologies. Users can request removal of any attribution linking their identity to wallet addresses.",
    effectiveDate: new Date("2025-08-01"),
    nextReviewDate: new Date("2026-02-01"),
    publishedLocations: [
      "https://halogate.io/wallet-privacy",
      "https://app.halogate.io/analytics/privacy",
    ],
    regulations: ["GDPR", "MiCA", "Travel Rule"],
  },
  // 8. Marketing Communications Privacy Notice
  {
    title: "Marketing Communications Privacy Notice",
    description:
      "Privacy disclosure for marketing emails, newsletters, and promotional communications. Includes subscription management and consent preferences.",
    type: "consent_notice",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "We may send you marketing communications about our products, services, and industry updates with your consent. You can manage your email preferences or unsubscribe at any time using the link in our emails. We track email opens and clicks to measure engagement and improve our communications. Your marketing preferences are stored separately from your service account and can be updated independently. We do not sell your contact information to third parties for their marketing purposes.",
    effectiveDate: new Date("2025-01-15"),
    nextReviewDate: new Date("2026-01-15"),
    publishedLocations: ["https://halogate.io/marketing-privacy"],
    regulations: ["GDPR", "CAN-SPAM", "CASL", "ePrivacy"],
  },
  // 9. Third-Party Data Sharing Notice
  {
    title: "Third-Party Data Sharing Notice",
    description:
      "Transparency notice detailing data sharing arrangements with third-party service providers, partners, and regulatory bodies.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "We share personal data with carefully selected third parties to operate our platform and deliver services. Categories of recipients include: cloud infrastructure providers (AWS for data hosting), payment processors (Stripe for billing), analytics services (Datadog for platform monitoring), AI services (OpenAI for AI features where enabled), security vendors (for threat detection), and regulatory authorities (for legal compliance). All third parties are contractually bound to protect your data and use it only for specified purposes. We maintain a public register of sub-processors at https://halogate.io/legal/subprocessors and conduct regular vendor security assessments. You will receive 30 days advance notice before we engage any new sub-processor, with the right to object based on data protection concerns.",
    effectiveDate: new Date("2025-01-07"),
    nextReviewDate: new Date("2025-07-01"),
    publishedLocations: [
      "https://halogate.io/legal/data-sharing",
      "https://app.halogate.io/legal/data-sharing",
    ],
    regulations: ["GDPR", "CCPA", "SOC 2"],
  },
  // 10. Blockchain Transaction Privacy Notice
  {
    title: "Blockchain Transaction Privacy Notice",
    description:
      "Specialized notice for blockchain-specific data processing including transaction monitoring, Travel Rule compliance, and on-chain attestations.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "This notice covers the processing of data related to blockchain transactions and crypto-asset operations. We process transaction data to fulfill regulatory obligations including Travel Rule (FATF Recommendation 16), MiCA reporting requirements, and anti-money laundering monitoring. Transaction records are retained for the legally mandated period (typically 5-7 years). On-chain attestations may be created to cryptographically prove compliance status without revealing underlying personal data. We implement zero-knowledge proofs where possible to minimize data exposure while maintaining regulatory compliance.",
    effectiveDate: new Date("2025-07-01"),
    nextReviewDate: new Date("2026-01-01"),
    publishedLocations: [
      "https://halogate.io/blockchain-privacy",
      "https://app.halogate.io/compliance/privacy",
    ],
    regulations: ["MiCA", "Travel Rule", "GDPR", "AMLD6"],
  },
  {
    title: "Nigeria Data Protection Privacy Notice (NDPA)",
    description:
      "Privacy notice compliant with the Nigeria Data Protection Act 2023. Covers processing of Nigerian data subjects' personal data including blockchain analytics, KYC verification, and transaction monitoring activities.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "This privacy notice is provided in compliance with the Nigeria Data Protection Act 2023 (NDPA) and regulations issued by the Nigeria Data Protection Commission (NDPC). We process personal data of Nigerian data subjects for Know Your Customer (KYC) verification, anti-money laundering compliance, transaction monitoring, and blockchain analytics services. Personal data is collected directly from data subjects during account registration and indirectly through authorized third-party verification providers. We rely on contractual necessity, legal obligation (CBN AML/CFT regulations), and consent as lawful bases for processing. Cross-border transfers are conducted with adequate safeguards as required by the NDPA. Data subjects may exercise their rights to access, rectification, erasure, and restriction by contacting our Data Protection Officer at dpo@halogate.io.",
    effectiveDate: new Date("2025-10-01"),
    nextReviewDate: new Date("2026-10-01"),
    publishedLocations: [
      "https://halogate.io/privacy/nigeria",
      "https://app.halogate.io/legal/ndpa",
    ],
    regulations: ["NDPA", "GDPR", "CBN AML/CFT"],
  },
  {
    title: "South Africa POPIA Privacy Notice",
    description:
      "Privacy notice compliant with the Protection of Personal Information Act (POPIA) for processing of South African data subjects' information through the Halogate compliance platform.",
    type: "privacy_policy",
    status: "published",
    version: "1.0",
    language: "en",
    content:
      "This privacy notice is issued in terms of the Protection of Personal Information Act 4 of 2013 (POPIA). As a responsible party, we process personal information of South African data subjects for compliance management, identity verification, and blockchain analytics services. Processing is conducted in accordance with the conditions for lawful processing set out in Chapter 3 of POPIA. Personal information is collected for the purposes of rendering our services, complying with FICA and FIC Act obligations, and preventing financial crime. Cross-border transfers comply with Section 72 of POPIA. Our Information Officer can be contacted at io@halogate.io for any data subject requests including access (Section 23), correction (Section 24), or deletion (Section 24) of personal information.",
    effectiveDate: new Date("2025-10-01"),
    nextReviewDate: new Date("2026-10-01"),
    publishedLocations: [
      "https://halogate.io/privacy/south-africa",
      "https://app.halogate.io/legal/popia",
    ],
    regulations: ["POPIA", "FICA", "GDPR"],
  },
  {
    title: "Kenya Data Protection Act Privacy Notice",
    description:
      "Privacy notice compliant with the Kenya Data Protection Act 2019 for processing of Kenyan data subjects' personal data.",
    type: "privacy_policy",
    status: "draft",
    version: "0.9",
    language: "en",
    content:
      "This privacy notice is prepared in accordance with the Data Protection Act, 2019 of Kenya. We process personal data of Kenyan data subjects in connection with our blockchain compliance and digital asset services. Processing is conducted under the supervision of the Office of the Data Protection Commissioner. This notice describes the categories of personal data we collect, the purposes for processing, the legal bases relied upon, and the rights available to data subjects under Kenyan law.",
    effectiveDate: new Date("2026-01-01"),
    nextReviewDate: new Date("2026-07-01"),
    publishedLocations: [],
    regulations: ["Kenya DPA", "GDPR"],
  },
];

export async function seedPrivacyNotices(): Promise<{ seeded: number; skipped: number }> {
  logger.info("[Seed] Starting privacy notices seeding...");
  let seeded = 0;
  let skipped = 0;

  for (const notice of samplePrivacyNotices) {
    try {
      // Check if similar notice already exists (by title)
      const existing = await db.query.privacyNotices.findFirst({
        where: (pn, { eq }) => eq(pn.title, notice.title),
      });

      if (existing) {
        logger.info(`[Seed] Notice already exists: ${notice.title.substring(0, 40)}...`);
        skipped++;
        continue;
      }

      await db.insert(privacyNotices).values(notice);
      logger.info(`[Seed] Created notice: ${notice.title.substring(0, 40)}...`);
      seeded++;
    } catch (error) {
      logger.error(`[Seed] Failed to seed notice: ${notice.title}`, error);
    }
  }

  logger.info(`[Seed] Privacy notices seeding complete. Seeded: ${seeded}, Skipped: ${skipped}`);
  return { seeded, skipped };
}
