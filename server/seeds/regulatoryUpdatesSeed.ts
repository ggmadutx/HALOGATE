import { db } from "../db";
import { regulatoryUpdates } from "@shared/schema";
import { logger } from "../logger";
import { count } from "drizzle-orm";

const regulatoryUpdatesSeedData = [
  {
    regulation: "mica" as const,
    title: "MiCA Phase 2 Full Application: All CASP Provisions Now Enforceable",
    summary:
      "The Markets in Crypto-Assets Regulation (MiCA) is now fully applicable across all EU member states. All Crypto-Asset Service Providers must hold valid authorization, comply with capital requirements, implement custody segregation rules, and adhere to market abuse prevention frameworks. National Competent Authorities are actively reviewing applications.",
    fullContent:
      "As of December 30, 2024, all provisions of MiCA are enforceable. CASPs operating without proper authorization face enforcement action. Key requirements include minimum capital thresholds (EUR 50,000 to EUR 150,000 depending on service type), client asset segregation, governance arrangements including fit-and-proper assessments for management, complaints handling procedures, and mandatory AML/CFT compliance. The transition period for existing providers varies by member state.",
    sourceUrl: "https://www.esma.europa.eu/crypto-assets-and-related-products",
    publishedDate: new Date("2025-12-30"),
    effectiveDate: new Date("2025-12-30"),
    impactLevel: "critical" as const,
    regions: ["EU", "EEA"],
    tags: ["MiCA", "CASP", "authorization", "crypto-assets", "enforcement"],
    status: "new" as const,
  },
  {
    regulation: "mica" as const,
    title: "ESMA Final Report on MiCA Technical Standards for Market Abuse in Crypto",
    summary:
      "ESMA has published the final regulatory technical standards (RTS) on market abuse detection and prevention for crypto-asset markets under MiCA. CASPs and trading platforms must implement surveillance systems for insider dealing, market manipulation, and unlawful disclosure by Q2 2026.",
    fullContent:
      "The RTS detail requirements for order book surveillance, unusual trading pattern detection, cross-market monitoring obligations, and suspicious transaction reporting (STR) procedures. Trading platforms must maintain effective arrangements to detect and report market abuse. Penalties for non-compliance can reach up to EUR 5 million or 3% of annual turnover.",
    sourceUrl: "https://www.esma.europa.eu/press-news/esma-news",
    publishedDate: new Date("2026-01-15"),
    effectiveDate: new Date("2026-06-30"),
    impactLevel: "high" as const,
    regions: ["EU", "EEA"],
    tags: ["MiCA", "market-abuse", "ESMA", "RTS", "surveillance"],
    status: "new" as const,
  },
  {
    regulation: "mica" as const,
    title: "EBA Guidelines on Prudential Requirements for Stablecoin Issuers",
    summary:
      "The European Banking Authority has finalized guidelines on prudential requirements for issuers of asset-referenced tokens (ARTs) and e-money tokens (EMTs) under MiCA. Enhanced reserve management, liquidity buffers, and quarterly independent audits are mandated for significant stablecoin issuers.",
    fullContent:
      "Significant ART/EMT issuers must maintain a reserve of assets covering at least 100% of the value of tokens in circulation, with at least 60% held in bank deposits spread across multiple credit institutions. Liquidity stress testing must be conducted monthly. Wind-down plans must be maintained and tested annually. The EBA will directly supervise significant stablecoin issuers.",
    sourceUrl: "https://www.eba.europa.eu/regulation-and-policy/markets-in-crypto-assets-mica",
    publishedDate: new Date("2026-02-01"),
    effectiveDate: new Date("2026-03-31"),
    impactLevel: "high" as const,
    regions: ["EU", "EEA"],
    tags: ["MiCA", "EBA", "stablecoins", "reserves", "prudential"],
    status: "new" as const,
  },
  {
    regulation: "dora" as const,
    title: "DORA ICT Risk Management: ESAs Publish Level 2 Technical Standards",
    summary:
      "The European Supervisory Authorities have finalized the Level 2 regulatory and implementing technical standards under DORA. Financial entities must now implement comprehensive ICT risk management frameworks including threat-led penetration testing (TLPT) programs for significant entities.",
    fullContent:
      "The technical standards cover ICT risk management framework requirements, ICT-related incident classification and reporting, digital operational resilience testing methodology, and third-party ICT provider oversight. Significant financial entities must conduct TLPT at least every three years using qualified threat intelligence providers. ICT incident reports must be submitted to competent authorities within 4 hours of classification.",
    sourceUrl: "https://www.eba.europa.eu/regulation-and-policy/operational-resilience",
    publishedDate: new Date("2025-12-01"),
    effectiveDate: new Date("2026-01-17"),
    impactLevel: "critical" as const,
    regions: ["EU", "EEA"],
    tags: ["DORA", "ICT-risk", "TLPT", "incident-reporting", "financial-services"],
    status: "acknowledged" as const,
  },
  {
    regulation: "dora" as const,
    title: "DORA Third-Party ICT Provider Register: Mandatory Submission Deadline",
    summary:
      "Financial entities must submit their complete register of third-party ICT service providers to their competent authorities. The register must include all contractual arrangements, criticality assessments, exit strategies, and concentration risk analyses for ICT dependencies.",
    fullContent:
      "The Information Register must follow the standardized template published by the ESAs and include: identification of all ICT third-party providers, services provided, contractual duration, data processing locations, sub-outsourcing chains, criticality of the function supported, and concentration risk assessment. Entities must identify critical or important functions supported by third-party ICT providers and implement appropriate exit strategies.",
    sourceUrl: "https://www.esma.europa.eu/dora",
    publishedDate: new Date("2026-01-10"),
    effectiveDate: new Date("2026-04-15"),
    impactLevel: "high" as const,
    regions: ["EU", "EEA"],
    tags: ["DORA", "third-party", "ICT-register", "concentration-risk"],
    status: "new" as const,
  },
  {
    regulation: "dora" as const,
    title: "DORA Incident Reporting: Harmonized Template and Timelines Published",
    summary:
      "The ESAs have published the harmonized ICT incident reporting template and classification methodology. Major ICT-related incidents must be reported within strict timelines: initial notification within 4 hours, intermediate report within 72 hours, and final report within one month.",
    fullContent:
      "The classification criteria include: the number of clients/counterparts affected, duration of the incident, geographical spread, data losses, criticality of services affected, and economic impact. Financial entities must implement automated detection and classification systems. Cross-border incidents require simultaneous notification to all relevant competent authorities. The reporting framework integrates with existing NIS2 incident reporting where applicable.",
    sourceUrl:
      "https://www.eba.europa.eu/regulation-and-policy/operational-resilience/incident-reporting",
    publishedDate: new Date("2026-02-05"),
    effectiveDate: new Date("2026-04-01"),
    impactLevel: "high" as const,
    regions: ["EU", "EEA"],
    tags: ["DORA", "incident-reporting", "classification", "timelines"],
    status: "new" as const,
  },
  {
    regulation: "gdpr" as const,
    title: "EDPB Publishes Binding Decision on Meta Cross-Border Data Processing",
    summary:
      "The European Data Protection Board has adopted a binding decision resolving disputes between supervisory authorities on cross-border processing. The decision sets significant precedent for behavioral advertising, legitimate interest assessments, and controller-processor relationships across the EU.",
    fullContent:
      "The EDPB decision clarifies that behavioral advertising based on extensive profiling across services cannot rely solely on legitimate interest under Article 6(1)(f). Controllers must demonstrate specific, articulated benefits that outweigh the fundamental rights of data subjects. The decision also addresses the interplay between consent fatigue and freely given consent requirements, providing practical guidance for cookie consent implementations.",
    sourceUrl: "https://edpb.europa.eu/our-work-tools/consistency-findings/binding-decisions_en",
    publishedDate: new Date("2026-01-20"),
    effectiveDate: new Date("2026-01-20"),
    impactLevel: "critical" as const,
    regions: ["EU", "EEA"],
    tags: ["GDPR", "EDPB", "cross-border", "behavioral-advertising", "legitimate-interest"],
    status: "new" as const,
  },
  {
    regulation: "gdpr" as const,
    title: "EU-US Data Privacy Framework: Annual Adequacy Review Completed",
    summary:
      "The European Commission has completed its first annual review of the EU-US Data Privacy Framework. While the framework remains in place, the Commission has identified areas requiring improvement, including transparency of FISA Section 702 reviews and the Data Protection Review Court's operational effectiveness.",
    fullContent:
      "The review acknowledges progress in implementing the DPF but highlights concerns about the scope of bulk data collection, the accessibility of the Data Protection Review Court for EU citizens, and the need for enhanced cooperation between the FTC and EU supervisory authorities. Organizations relying on the DPF should monitor developments and maintain supplementary transfer impact assessments as contingency measures.",
    sourceUrl:
      "https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection_en",
    publishedDate: new Date("2025-11-15"),
    effectiveDate: new Date("2026-06-01"),
    impactLevel: "high" as const,
    regions: ["EU", "US"],
    tags: ["GDPR", "data-transfers", "DPF", "adequacy", "Schrems"],
    status: "new" as const,
  },
  {
    regulation: "gdpr" as const,
    title: "CNIL Record Fine: EUR 250M for Unlawful AI Training Data Processing",
    summary:
      "France's data protection authority CNIL has issued a record EUR 250 million fine against a major AI company for processing personal data from public internet sources to train large language models without valid legal basis. The decision establishes key precedent for AI training data governance under GDPR.",
    fullContent:
      "The CNIL found violations of Articles 5(1)(a) (lawfulness), 5(1)(b) (purpose limitation), 5(1)(c) (data minimization), 13 (transparency), and 14 (information to data subjects). The authority determined that scraping publicly available personal data for AI model training constitutes processing requiring a valid legal basis. The decision requires the company to implement technical measures to enable data subject rights for AI training data within 6 months.",
    sourceUrl: "https://www.cnil.fr/en/artificial-intelligence",
    publishedDate: new Date("2026-02-10"),
    effectiveDate: new Date("2026-02-10"),
    impactLevel: "critical" as const,
    regions: ["EU", "France"],
    tags: ["GDPR", "AI", "enforcement", "CNIL", "web-scraping", "training-data"],
    status: "new" as const,
  },
  {
    regulation: "iso_27001" as const,
    title: "ISO 27001:2022 Transition Deadline Passed: 2013 Certifications Withdrawn",
    summary:
      "The ISO 27001:2013 to 2022 transition deadline passed on October 31, 2025. All ISO 27001:2013 certifications were withdrawn as of that date. Organizations must now hold ISO 27001:2022 certification. No further extensions were granted.",
    fullContent:
      "Organizations must implement all 93 controls from the 2022 version's Annex A, including 11 new controls: Threat intelligence (A.5.7), ICT readiness for business continuity (A.5.30), Physical security monitoring (A.7.4), Configuration management (A.8.9), Information deletion (A.8.10), Data masking (A.8.11), Data leakage prevention (A.8.12), Monitoring activities (A.8.16), Web filtering (A.8.23), and Secure coding (A.8.28). Certification bodies are prioritizing transition audits.",
    sourceUrl: "https://www.iso.org/standard/27001",
    publishedDate: new Date("2025-10-01"),
    effectiveDate: new Date("2025-10-31"),
    impactLevel: "critical" as const,
    regions: ["Global"],
    tags: ["ISO-27001", "transition", "Annex-A", "certification"],
    status: "acknowledged" as const,
  },
  {
    regulation: "iso_27001" as const,
    title: "ISO 27001 Annex A: New Guidance on Cloud Security Controls Implementation",
    summary:
      "ISO has published supplementary guidance for implementing cloud-specific controls under ISO 27001:2022 Annex A. The guidance addresses multi-cloud environments, container security, serverless architecture, and shared responsibility models across major cloud providers.",
    fullContent:
      "The guidance maps ISO 27001:2022 controls to cloud service models (IaaS, PaaS, SaaS) and provides implementation examples for each. Key areas include: identity and access management in multi-cloud environments (A.5.15-5.18), cloud data classification and handling (A.5.12-5.13), secure development in cloud-native environments (A.8.25-8.28), and cloud provider management as part of supplier relationships (A.5.19-5.22).",
    sourceUrl: "https://www.iso.org/standard/27001",
    publishedDate: new Date("2026-01-05"),
    effectiveDate: new Date("2026-07-01"),
    impactLevel: "medium" as const,
    regions: ["Global"],
    tags: ["ISO-27001", "cloud-security", "Annex-A", "multi-cloud"],
    status: "new" as const,
  },
  {
    regulation: "financial" as const,
    title: "SEC Final Rule: Enhanced Cybersecurity Risk Management for Broker-Dealers",
    summary:
      "The U.S. Securities and Exchange Commission has adopted final rules requiring broker-dealers and investment advisers to implement comprehensive cybersecurity risk management programs, report significant incidents within 48 hours, and provide annual cybersecurity disclosures to clients.",
    fullContent:
      "The final rules require covered entities to: adopt written cybersecurity policies and procedures, conduct annual risk assessments, implement incident response plans, notify affected individuals within 30 days of a cybersecurity incident, and file confidential reports with the SEC for significant incidents. The rules also address third-party service provider oversight and include specific provisions for cloud computing arrangements. Compliance is required within 18 months for larger entities and 24 months for smaller entities.",
    sourceUrl: "https://www.sec.gov/rules/final",
    publishedDate: new Date("2026-01-25"),
    effectiveDate: new Date("2026-07-15"),
    impactLevel: "high" as const,
    regions: ["US"],
    tags: ["SEC", "cybersecurity", "broker-dealer", "incident-reporting", "risk-management"],
    status: "new" as const,
  },
  {
    regulation: "financial" as const,
    title: "SEC Staff Accounting Bulletin 122: Updated Digital Asset Custody Guidance",
    summary:
      "The SEC has issued SAB 122, updating guidance on how entities should account for obligations to safeguard crypto-assets held for platform users. The bulletin modifies the controversial SAB 121 requirements, providing a more practical framework for regulated custodians.",
    fullContent:
      "SAB 122 allows regulated banking entities and broker-dealers that meet specific conditions to avoid recording customer crypto-assets as liabilities on their balance sheets. Qualifying conditions include: maintaining appropriate segregation of client assets, implementing robust cybersecurity controls, carrying adequate insurance coverage, and demonstrating compliance with applicable prudential standards. The bulletin represents a significant shift from SAB 121 which had broad on-balance-sheet requirements.",
    sourceUrl: "https://www.sec.gov/interps/account",
    publishedDate: new Date("2026-02-15"),
    effectiveDate: new Date("2026-05-01"),
    impactLevel: "high" as const,
    regions: ["US"],
    tags: ["SEC", "SAB-121", "SAB-122", "digital-assets", "custody", "accounting"],
    status: "new" as const,
  },
  {
    regulation: "security" as const,
    title: "UK FCA PS24/16: Crypto Marketing Regulations Enforcement Update",
    summary:
      "The UK Financial Conduct Authority has published its enforcement approach for crypto-asset marketing regulations. Since October 2023, the FCA has taken action against over 450 non-compliant crypto promotions. New guidance clarifies requirements for risk warnings, cooling-off periods, and appropriateness assessments.",
    fullContent:
      "The FCA requires all crypto-asset promotions to include prominent risk warnings, be fair and not misleading, and include appropriate targeting mechanisms. Firms must implement 24-hour cooling-off periods for first-time investors, conduct appropriateness assessments, and maintain records of all promotions for 12 months. The FCA has expanded its enforcement team and is using AI-powered monitoring to detect non-compliant social media promotions.",
    sourceUrl: "https://www.fca.org.uk/publications/policy-statements",
    publishedDate: new Date("2026-01-08"),
    effectiveDate: new Date("2026-01-08"),
    impactLevel: "high" as const,
    regions: ["UK"],
    tags: ["FCA", "crypto", "marketing", "promotions", "enforcement"],
    status: "new" as const,
  },
  {
    regulation: "security" as const,
    title: "NIST Cybersecurity Framework 2.0: Sector-Specific Implementation Guides Released",
    summary:
      "NIST has released sector-specific implementation guides for the Cybersecurity Framework 2.0, covering financial services, healthcare, energy, and technology sectors. The guides provide detailed mapping to the new GOVERN function and supply chain risk management requirements.",
    fullContent:
      "The implementation guides provide sector-specific profiles mapping CSF 2.0 categories and subcategories to industry-specific regulatory requirements. Key additions include: board-level governance metrics and reporting templates, third-party risk management integration patterns, zero-trust architecture alignment guidance, and AI/ML security considerations. Organizations should use these guides to benchmark their cybersecurity posture and identify gaps.",
    sourceUrl: "https://www.nist.gov/cyberframework",
    publishedDate: new Date("2026-01-30"),
    effectiveDate: new Date("2026-01-30"),
    impactLevel: "medium" as const,
    regions: ["US", "Global"],
    tags: ["NIST", "CSF-2.0", "cybersecurity", "governance", "supply-chain"],
    status: "new" as const,
  },
  {
    regulation: "ai_governance" as const,
    title: "EU AI Act: Prohibited AI Practices Now Enforceable",
    summary:
      "The EU AI Act's provisions on prohibited AI practices are now in force. Organizations must ensure they do not deploy AI systems for social scoring, real-time biometric identification in public spaces (with limited exceptions), or subliminal manipulation techniques. Penalties reach up to EUR 35 million or 7% of global turnover.",
    fullContent:
      "Prohibited practices include: social scoring by public authorities, exploitation of vulnerabilities of specific groups, indiscriminate facial recognition database scraping, emotion recognition in workplaces and educational institutions, and biometric categorization based on sensitive attributes. Organizations must conduct AI system audits to identify and discontinue any prohibited practices. The AI Office has published guidance documents and a self-assessment questionnaire.",
    sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
    publishedDate: new Date("2025-02-02"),
    effectiveDate: new Date("2025-02-02"),
    impactLevel: "critical" as const,
    regions: ["EU", "EEA"],
    tags: ["AI-Act", "prohibited-practices", "social-scoring", "biometric"],
    status: "actioned" as const,
  },
  {
    regulation: "ai_governance" as const,
    title: "EU AI Act: High-Risk AI System Compliance Deadline Approaching",
    summary:
      "The compliance deadline for high-risk AI systems under the EU AI Act is approaching. Organizations deploying AI in areas such as critical infrastructure, education, employment, law enforcement, and essential services must implement conformity assessments, technical documentation, and human oversight mechanisms by August 2026.",
    fullContent:
      "High-risk AI systems must comply with: risk management system requirements (Art. 9), data governance obligations (Art. 10), technical documentation (Art. 11), record-keeping (Art. 12), transparency and information provision (Art. 13), human oversight (Art. 14), accuracy, robustness and cybersecurity (Art. 15). Organizations must register high-risk systems in the EU database and conduct conformity assessments. Notified bodies are now accepting applications for third-party conformity assessments.",
    sourceUrl: "https://artificialintelligenceact.eu/high-risk",
    publishedDate: new Date("2026-02-01"),
    effectiveDate: new Date("2026-08-02"),
    impactLevel: "high" as const,
    regions: ["EU", "EEA"],
    tags: ["AI-Act", "high-risk", "conformity-assessment", "compliance-deadline"],
    status: "new" as const,
  },
  {
    regulation: "blockchain" as const,
    title: "FATF Updated Guidance: Virtual Assets and VASPs Travel Rule Implementation",
    summary:
      "The Financial Action Task Force has published updated guidance on the implementation of the Travel Rule for virtual asset service providers. The guidance addresses cross-jurisdictional interoperability, sunrise issues, and technical standards for information sharing between VASPs.",
    fullContent:
      "The updated guidance emphasizes: mandatory originator and beneficiary information transmission for virtual asset transfers above USD/EUR 1,000, due diligence requirements for unhosted wallet transactions, interoperability standards for Travel Rule compliance solutions, and supervision expectations for jurisdictions. FATF will conduct follow-up assessments of member jurisdictions' implementation progress in 2026.",
    sourceUrl: "https://www.fatf-gafi.org/en/publications",
    publishedDate: new Date("2026-01-12"),
    effectiveDate: new Date("2026-06-30"),
    impactLevel: "high" as const,
    regions: ["Global"],
    tags: ["FATF", "travel-rule", "VASP", "AML", "virtual-assets"],
    status: "new" as const,
  },
  {
    regulation: "data_protection" as const,
    title: "Singapore PDPC: Revised Advisory Guidelines on AI and Data Protection",
    summary:
      "Singapore's Personal Data Protection Commission has released revised advisory guidelines addressing the intersection of AI systems and personal data protection under the PDPA. The guidelines provide practical guidance on notification, consent, and accountability for AI-driven processing.",
    fullContent:
      "The revised guidelines address: legitimate use of personal data for AI model training, transparency requirements for AI-driven decisions affecting individuals, accountability frameworks for AI systems, data protection impact assessments for high-risk AI deployments, and cross-border data transfer considerations for cloud-based AI services. The PDPC encourages organizations to adopt the Model AI Governance Framework alongside these guidelines.",
    sourceUrl: "https://www.pdpc.gov.sg/guidelines-and-consultation",
    publishedDate: new Date("2026-01-18"),
    effectiveDate: new Date("2026-04-01"),
    impactLevel: "medium" as const,
    regions: ["Singapore", "APAC"],
    tags: ["PDPA", "AI", "data-protection", "Singapore", "advisory"],
    status: "new" as const,
  },
  {
    regulation: "privacy" as const,
    title: "Brazil ANPD: Regulation on International Data Transfers Under LGPD",
    summary:
      "Brazil's National Data Protection Authority has published the final regulation on international data transfers under the LGPD. The regulation establishes mechanisms for adequacy decisions, standard contractual clauses, binding corporate rules, and specific consent for international transfers.",
    fullContent:
      "The regulation provides: adequacy assessment criteria aligned with GDPR standards, Brazilian standard contractual clauses (SCCs) template, binding corporate rules approval process, requirements for specific and informed consent for transfers, and provisions for data transfers to international organizations. Organizations transferring personal data outside Brazil must implement at least one approved transfer mechanism. The ANPD will publish its first adequacy decisions in Q2 2026.",
    sourceUrl: "https://www.gov.br/anpd/pt-br",
    publishedDate: new Date("2026-02-08"),
    effectiveDate: new Date("2026-08-01"),
    impactLevel: "medium" as const,
    regions: ["Brazil", "LATAM"],
    tags: ["LGPD", "data-transfers", "ANPD", "SCCs", "adequacy"],
    status: "new" as const,
  },
  {
    regulation: "hipaa" as const,
    title: "HHS HIPAA Security Rule Update: Mandatory Cybersecurity Requirements",
    summary:
      "The U.S. Department of Health and Human Services has finalized updates to the HIPAA Security Rule, making previously addressable specifications mandatory. All covered entities and business associates must implement MFA, encrypt ePHI at rest and in transit, and conduct annual penetration testing.",
    fullContent:
      "Key changes include: mandatory multi-factor authentication for all systems accessing ePHI, encryption requirements for all electronic protected health information (at rest and in transit), annual security risk assessments with documented remediation plans, mandatory 72-hour incident reporting to HHS, annual penetration testing and vulnerability scanning, and enhanced business associate agreement requirements for cloud service providers. Compliance deadline is 18 months after publication.",
    sourceUrl: "https://www.hhs.gov/hipaa/for-professionals/security/guidance",
    publishedDate: new Date("2026-01-22"),
    effectiveDate: new Date("2026-09-01"),
    impactLevel: "high" as const,
    regions: ["US"],
    tags: ["HIPAA", "cybersecurity", "MFA", "encryption", "healthcare"],
    status: "new" as const,
  },
];

export async function seedRegulatoryUpdatesOnStartup(): Promise<void> {
  try {
    const [result] = await db.select({ cnt: count() }).from(regulatoryUpdates);

    if (result.cnt > 0) {
      logger.info(
        `[Regulatory Updates Seed] Skipping - ${result.cnt} regulatory updates already exist`,
      );
      return;
    }

    logger.info("[Regulatory Updates Seed] Seeding comprehensive regulatory updates data...");

    for (const update of regulatoryUpdatesSeedData) {
      await db.insert(regulatoryUpdates).values(update);
    }

    logger.info(
      `[Regulatory Updates Seed] Successfully seeded ${regulatoryUpdatesSeedData.length} regulatory updates`,
    );
  } catch (error) {
    logger.error("[Regulatory Updates Seed] Error seeding regulatory updates:", error);
  }
}
