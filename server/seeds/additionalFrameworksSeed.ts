import { db } from "../db";
import { complianceFrameworks } from "@shared/schema";
import { logger } from "../logger";

export async function seedAdditionalFrameworks() {
  const frameworks = [
    {
      name: "ISO 27701",
      shortCode: "ISO27701",
      category: "privacy" as const,
      description:
        "Privacy Information Management System (PIMS) extension to ISO 27001. Provides guidance for establishing, implementing, maintaining, and continually improving a privacy-specific management system.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 9,
      controlCount: 49,
      isActive: true,
    },
    {
      name: "NIST CSF 2.0",
      shortCode: "NIST-CSF2",
      category: "security" as const,
      description:
        "NIST Cybersecurity Framework 2.0 providing voluntary guidance for managing cybersecurity risk. Includes six core functions: Govern, Identify, Protect, Detect, Respond, and Recover.",
      jurisdiction: "United States",
      blockchainRelevant: false,
      estimatedMonths: 6,
      controlCount: 106,
      isActive: true,
    },
    {
      name: "NIST 800-53",
      shortCode: "NIST-800-53",
      category: "security" as const,
      description:
        "Security and Privacy Controls for Information Systems and Organizations. Comprehensive catalog of security and privacy controls for federal information systems.",
      jurisdiction: "United States",
      blockchainRelevant: false,
      estimatedMonths: 12,
      controlCount: 1189,
      isActive: true,
    },
    {
      name: "CIS Controls v8",
      shortCode: "CIS-V8",
      category: "security" as const,
      description:
        "Center for Internet Security Controls Version 8. A prioritized set of 18 cybersecurity safeguards organized into Implementation Groups for defense against common cyber attacks.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 4,
      controlCount: 153,
      isActive: true,
    },
    {
      name: "COBIT 2019",
      shortCode: "COBIT2019",
      category: "operational" as const,
      description:
        "Control Objectives for Information and Related Technologies. IT governance and management framework aligning IT goals with business objectives.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 8,
      controlCount: 40,
      isActive: true,
    },
    {
      name: "CSA CCM v4",
      shortCode: "CSA-CCM4",
      category: "security" as const,
      description:
        "Cloud Security Alliance Cloud Controls Matrix v4. Cybersecurity control framework for cloud computing with 197 control objectives across 17 domains.",
      jurisdiction: "Global",
      blockchainRelevant: true,
      estimatedMonths: 6,
      controlCount: 197,
      isActive: true,
    },
    {
      name: "ISO 22301",
      shortCode: "ISO22301",
      category: "operational" as const,
      description:
        "Business Continuity Management Systems. Specifies requirements to implement, maintain, and improve a business continuity management system to protect against, reduce likelihood of, and ensure recovery from disruptive incidents.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 6,
      controlCount: 28,
      isActive: true,
    },
    {
      name: "ISO 31000",
      shortCode: "ISO31000",
      category: "operational" as const,
      description:
        "Risk Management Guidelines. Provides principles, framework, and process for managing risk. Applicable to any type of risk regardless of its nature.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 4,
      controlCount: 18,
      isActive: true,
    },
    {
      name: "GLBA",
      shortCode: "GLBA",
      category: "operational" as const,
      description:
        "Gramm-Leach-Bliley Act. US federal law requiring financial institutions to explain information-sharing practices and safeguard sensitive customer data.",
      jurisdiction: "United States",
      blockchainRelevant: true,
      estimatedMonths: 6,
      controlCount: 42,
      isActive: true,
    },
    {
      name: "COPPA",
      shortCode: "COPPA",
      category: "privacy" as const,
      description:
        "Children's Online Privacy Protection Act. US federal law imposing requirements on operators of websites or online services directed to children under 13.",
      jurisdiction: "United States",
      blockchainRelevant: false,
      estimatedMonths: 3,
      controlCount: 22,
      isActive: true,
    },
    {
      name: "HIPAA",
      shortCode: "HIPAA",
      category: "privacy" as const,
      description:
        "Health Insurance Portability and Accountability Act. US legislation providing data privacy and security provisions for safeguarding medical information.",
      jurisdiction: "United States",
      blockchainRelevant: false,
      estimatedMonths: 9,
      controlCount: 75,
      isActive: true,
    },
    {
      name: "FISMA",
      shortCode: "FISMA",
      category: "security" as const,
      description:
        "Federal Information Security Management Act. Requires federal agencies to develop, document, and implement information security programs.",
      jurisdiction: "United States",
      blockchainRelevant: false,
      estimatedMonths: 12,
      controlCount: 89,
      isActive: true,
    },
    {
      name: "APRA CPS 234",
      shortCode: "APRA-CPS234",
      category: "security" as const,
      description:
        "Australian Prudential Regulation Authority Information Security standard. Requires APRA-regulated entities to maintain information security capability commensurate with threats.",
      jurisdiction: "Australia",
      blockchainRelevant: true,
      estimatedMonths: 6,
      controlCount: 36,
      isActive: true,
    },
    {
      name: "MAS TRM",
      shortCode: "MAS-TRM",
      category: "security" as const,
      description:
        "Monetary Authority of Singapore Technology Risk Management Guidelines. Establishes risk management principles and best practices for technology risk governance.",
      jurisdiction: "Singapore",
      blockchainRelevant: true,
      estimatedMonths: 8,
      controlCount: 64,
      isActive: true,
    },
    {
      name: "CBDF",
      shortCode: "CBDF",
      category: "blockchain" as const,
      description:
        "Central Bank Digital Framework. International framework for CBDC issuance, distribution, and privacy controls. Covers digital currency governance and interoperability standards.",
      jurisdiction: "Global",
      blockchainRelevant: true,
      estimatedMonths: 12,
      controlCount: 58,
      isActive: true,
    },
    {
      name: "FATF Travel Rule",
      shortCode: "FATF-TRAVEL",
      category: "blockchain" as const,
      description:
        "FATF Recommendation 16 for Virtual Assets. Requires Virtual Asset Service Providers to share originator and beneficiary information for crypto transfers above threshold.",
      jurisdiction: "Global",
      blockchainRelevant: true,
      estimatedMonths: 6,
      controlCount: 32,
      isActive: true,
    },
    {
      name: "CASP-ESMA",
      shortCode: "CASP-ESMA",
      category: "blockchain" as const,
      description:
        "ESMA guidelines for Crypto-Asset Service Providers under MiCA. Detailed operational, prudential, and conduct requirements for CASPs operating in the EU.",
      jurisdiction: "European Union",
      blockchainRelevant: true,
      estimatedMonths: 10,
      controlCount: 72,
      isActive: true,
    },
    {
      name: "Basel III Digital Assets",
      shortCode: "BASEL3-DA",
      category: "operational" as const,
      description:
        "Basel Committee standards for prudential treatment of crypto-asset exposures. Covers capital requirements, risk weights, and exposure limits for banks holding digital assets.",
      jurisdiction: "Global",
      blockchainRelevant: true,
      estimatedMonths: 12,
      controlCount: 45,
      isActive: true,
    },
    {
      name: "SWIFT CSP",
      shortCode: "SWIFT-CSP",
      category: "security" as const,
      description:
        "SWIFT Customer Security Programme. Mandatory security controls for SWIFT network participants covering secure environment, access management, and detection capabilities.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 6,
      controlCount: 32,
      isActive: true,
    },
    {
      name: "AICPA SOC for Cybersecurity",
      shortCode: "SOC-CYBER",
      category: "security" as const,
      description:
        "AICPA System and Organization Controls for Cybersecurity. Framework for reporting on an organization's cybersecurity risk management program effectiveness.",
      jurisdiction: "Global",
      blockchainRelevant: false,
      estimatedMonths: 6,
      controlCount: 38,
      isActive: true,
    },
  ];

  let seeded = 0;
  for (const fw of frameworks) {
    try {
      await db.insert(complianceFrameworks).values(fw).onConflictDoNothing();
      seeded++;
    } catch (error: any) {
      logger.warn(`[AdditionalFrameworksSeed] Skipping ${fw.shortCode}: ${error.message}`);
    }
  }
  logger.info(
    `[AdditionalFrameworksSeed] Seeded ${seeded}/${frameworks.length} additional compliance frameworks`,
  );
}
