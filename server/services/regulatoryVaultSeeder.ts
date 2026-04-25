import { regulatoryRAGService } from "./regulatoryRAGService";
import { logger } from "../logger";
import { db } from "../db";
import { seedsStatus } from "@shared/schema";
import { eq } from "drizzle-orm";

/**
 * Regulatory Vault Seeder
 *
 * Pre-loads the semantic knowledge base with primary legal texts.
 * Ensures the platform has 'Authority' immediately upon deployment.
 */
class RegulatoryVaultSeeder {
  private readonly SEED_NAME = "regulatory-vault-sovereign-resilience-2026";

  /**
   * Seeds key regulations for the EU-US-Africa Bridge
   */
  public async seedVault() {
    // 0. Check if already seeded
    try {
      const existing = await db
        .select()
        .from(seedsStatus)
        .where(eq(seedsStatus.seedName, this.SEED_NAME))
        .limit(1);

      if (existing.length > 0 && existing[0].status === "completed") {
        logger.info(
          `[RegulatoryVaultSeeder] Vault already seeded (${existing[0].completedAt}). Skipping.`,
        );
        return;
      }

      logger.info("[RegulatoryVaultSeeder] Starting Sovereign Bridge seeding cycle...");

      // Record start
      const startTime = Date.now();
      await db
        .insert(seedsStatus)
        .values({
          seedName: this.SEED_NAME,
          status: "pending",
          startedAt: new Date(),
          batchName: "sovereign-finality-2026",
        })
        .onConflictDoUpdate({
          target: [seedsStatus.seedName],
          set: { status: "pending", startedAt: new Date() },
        });

      // 1. EU Pillar (MiCA, GDPR)
      await regulatoryRAGService.ingestRegulationFile(
        "EU-MiCA",
        `
        Article 59 - Authorisation of CASPs
        Crypto-asset services shall only be provided by legal persons or other undertakings that have been authorised as crypto-asset service providers in accordance with Article 63.
        
        Article 60 - Third-Country Access
        A third-country CASP may provide crypto-asset services to clients in the Union where it is registered in the register of third-country CASPs maintained by ESMA in accordance with Article 110.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "EU-GDPR",
        `
        Article 45 - Transfers on the basis of an adequacy decision
        A transfer of personal data to a third country or an international organisation may take place where the Commission has decided that the third country ensures an adequate level of protection.
      `,
      );

      // 2. US Pillar (FinCEN, Privacy, Security & Audit)
      await regulatoryRAGService.ingestRegulationFile(
        "US-FinCEN",
        `
        31 CFR Part 1022 - MSB Registration
        Each money services business must register with the Department of the Treasury. Registration is required regardless of whether the MSB is also a financial institution.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-CCPA",
        `
        Section 1798.100 - Consumer Right to Know
        A consumer shall have the right to request that a business that collects personal information about the consumer disclose to the consumer the categories of personal information it has collected.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-SOC2",
        `
        Common Criteria 6.1 - Logical Access Security
        The entity restricts logical access to relevant, current, and approved users.
        
        Common Criteria 7.1 - System Operations Monitoring
        The entity monitors system operations to help ensure that it meets its objectives.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-HIPAA-SECURITY",
        `
        §164.312 - Technical Safeguards
        Implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-HIPAA-PRIVACY",
        `
        §164.502 - Uses and disclosures of protected health information
        A covered entity or business associate may not use or disclose protected health information, except as permitted or required by this subpart.
        
        §164.524 - Access of individuals to protected health information
        Except as otherwise provided in this section, an individual has a right of access to inspect and obtain a copy of protected health information about the individual in a designated record set.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "GLOBAL-ISO27001",
        `
        Annex A.9 - Access Control
        To ensure authorized user access and to prevent unauthorized access to systems and services.
        
        Annex A.12 - Operations Security
        To ensure correct and secure operations of information processing facilities.
      `,
      );

      // 4. NIST Frameworks (CSF, 800-53, AI RMF)
      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-CSF",
        `
        PR.AC-1 - Access Control
        Identities and credentials are managed for authorized devices and users.
        
        DE.CM-1 - Detection Monitoring
        The network is monitored to detect potential cybersecurity events.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-800-53",
        `
        AC-2 - Account Management
        The organization manages information system accounts, including establishing, activating, modifying, reviewing, disabling, and removing accounts.
        
        AU-2 - Audit Events
        The organization determines that the information system is capable of auditing the following events: [Assignment: organization-defined auditable events].
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-AI-RMF-GOVERN",
        `
        GOVERN 1.1 - Accountability and transparency
        Organizational AI risk management culture is established and maintained.
        
        GOVERN 2.3 - Workforce and resource management
        Adequate resources are allocated for AI risk management and oversight.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-AI-RMF-MAP",
        `
        MAP 1.1 - AI System Context
        The AI system's intended purpose, personas, and potential impacts are identified and documented.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-AI-RMF-MEASURE",
        `
        MEASURE 1.1 - Trustworthiness Metrics
        Quantitative and qualitative indicators are used to assess the trustworthiness of the AI system.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NIST-AI-RMF-MANAGE",
        `
        MANAGE 1.1 - Risk Treatment (General)
        AI risks are prioritized and managed based on their potential impact and likelihood.
        
        MANAGE-GEN-AI - Generative AI Safeguards
        Implement content filtering and watermarking to mitigate hallucinations and deepfake injection risks. Require human-in-the-loop for high-impact generated content.
        
        MANAGE-PREDICTIVE - Predictive Model Drift
        Monitor models for semantic and statistical drift. Establish retraining triggers tied to fairness and accuracy degradation thresholds.
        
        MANAGE-CV - Computer Vision Privacy
        Apply differential privacy and face-blurring at the ingestion layer for public-space recognition systems. Validate recognition sets for demographic parity.
        
        MANAGE-NLP - NLP Toxicity & Bias
        Deploy adversarial testing for toxicity and socio-cultural bias in large language models. Maintain clear audit logs of model refusals.
        
        MANAGE-AUTONOMOUS - Safety-First Systems
        Implement 'kill-switch' mechanisms and fail-safe defaults for autonomous decision systems used in industrial or financial workflows.
      `,
      );

      // 5. Future Domain Horizons
      await regulatoryRAGService.ingestRegulationFile(
        "HORIZON-QUANTUM",
        `
        NIST PQC Standards (FIPS 203/204)
        Implementation of ML-KEM (formerly Kyber) for key encapsulation and ML-DSA (formerly Dilithium) for digital signatures is mandated for all sensitive data with a 10-year retention horizon.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "HORIZON-NEURAL",
        `
        Chilean Neurorights Law (Law No. 21.383)
        The first national law to protect 'Mental Privacy' and 'Personal Identity' from neural data intrusion. Establishes neural data as a unique category of sensitive personal information requiring explicit constitutional protection.
        
        IEEE/OECD BCI Guidelines
        Ethical safeguards for human-machine augmentation require non-invasive defaults and the 'Right to Disconnect' from neural-mesh interfaces.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "HORIZON-BIOMETRIC",
        `
        Biometric Sovereignty (EU/AF)
        Cross-border biometric data sharing requires multi-spectral liveness verification and strict data localization for raw biometric templates.
      `,
      );

      // 6. Audit Preparation & Readiness Workflow
      await regulatoryRAGService.ingestRegulationFile(
        "AUDIT-PREP",
        `
        Evidence Selection - SOC 2 Readiness
        To pass CC 6.1, prepare a population of all user additions/removals for the last quarter and samples of approval tickets for each.
        
        NIST to SOC 2 Mapping
        Implementing NIST AC-2 (Account Management) satisfies the majority of SOC 2 CC 6.1 requirements for user lifecycle management.
      `,
      );

      // 3. Africa Pillar (Nigeria, Mauritius, South Africa)
      await regulatoryRAGService.ingestRegulationFile(
        "AF-NG-SEC",
        `
        Rule 4.0 - VASP Licensing Nigeria
        Any person or entity who provides crypto-asset services in Nigeria must be registered with the SEC as a Virtual Asset Service Provider (VASP).
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "AF-MU-VAITOS",
        `
        Section 7 - Virtual Asset Service Licence
        No person shall carry on the business of a virtual asset service provider in Mauritius unless he holds a licence issued by the Financial Services Commission. Mauritius ensures EU GDPR adequacy.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "AF-ZA-FSCA",
        `
        Declaration 2022 - Financial Products
        Crypto assets are hereby declared as financial products for the purposes of the FAIS Act, requiring providers to obtain an FSP licence.
      `,
      );

      // 7. 2026 Resilience Pillars (Sovereign Bulletproofing)
      await regulatoryRAGService.ingestRegulationFile(
        "EU-AI-ACT",
        `
        Article 9 - Risk Management System
        A risk management system shall be established, implemented, maintained and documented in relation to high-risk AI systems. This includes identifying and analysing the known and foreseeable risks associated with each high-risk AI system to health, safety or fundamental rights.
        
        Article 14 - Human Oversight
        High-risk AI systems shall be designed and developed in such a way, including with appropriate human-machine interface tools, that they can be effectively overseen by natural persons during the period in which the AI system is in use.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "EU-PLATFORM-WORK",
        `
        Article 7 - Human Oversight of Algorithmic Management
        Member States shall ensure that platform work providers regularly monitor and evaluate the impact of individual decisions taken or supported by algorithmic management systems on working conditions.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "GLOBAL-CSRD",
        `
        ESRS S1 - Own Workforce
        The undertaking shall disclose its impact on its own workforce, including working conditions, equal treatment, and other work-related rights. This includes reporting on social factors and human rights due diligence.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "US-NLRA-AI",
        `
        GC Memo 23-02 - Electronic Monitoring
        The General Counsel will urge the Board to find that an employer violates the NLRA when it implements intrusive electronic monitoring and algorithmic management systems that, as a whole, would tend to interfere with or coerce employees in the exercise of their rights.
      `,
      );

      await regulatoryRAGService.ingestRegulationFile(
        "AF-NG-NDPA",
        `
        Section 34 - Data Protection Impact Assessment
        Where a processing of personal data is likely to result in a high risk to the rights and freedoms of a data subject, the data controller or data processor shall, prior to the processing, carry out an assessment of the impact of the envisaged processing operations.
      `,
      );

      // Record completion
      const duration = Date.now() - startTime;
      await db
        .update(seedsStatus)
        .set({
          status: "completed",
          completedAt: new Date(),
          duration: duration,
        })
        .where(eq(seedsStatus.seedName, this.SEED_NAME));

      logger.info("[RegulatoryVaultSeeder] Sovereign Bridge seeding cycle complete.");
    } catch (err) {
      logger.error("[RegulatoryVaultSeeder] Seeding failed", err);
      // Record failure if possible
      try {
        await db
          .update(seedsStatus)
          .set({
            status: "failed",
            errorMessage: err instanceof Error ? err.message : String(err),
          })
          .where(eq(seedsStatus.seedName, this.SEED_NAME));
      } catch (dbErr) {
        logger.error("[RegulatoryVaultSeeder] Failed to record failure in seedsStatus", dbErr);
      }
    }
  }
}

export const regulatoryVaultSeeder = new RegulatoryVaultSeeder();
