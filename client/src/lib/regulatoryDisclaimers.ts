/**
 * Regulatory Disclaimers and Tier Configuration
 * This file centralizes the legal language required for document exports
 * based on the target jurisdiction and document type.
 */

export type RegulatoryTier = "A" | "A+" | "B" | "C";

export interface DisclaimerContent {
  version: string;
  tier: RegulatoryTier;
  title: string;
  summary: string;
  fullText: string;
  attestationStatement: string;
}

export const REGULATORY_DISCLAIMERS: Record<string, DisclaimerContent> = {
  "eu-ai-act-fria": {
    version: "2026.1-EU-AI",
    tier: "A+",
    title: "EU AI Act Fundamental Rights Impact Assessment (Art. 27)",
    summary:
      "Mandatory filing for high-risk AI systems in the EU. Exporting this document creates a record of regulatory submission intent.",
    fullText: `
      IMPORTANT LEGAL NOTICE: You are about to export a Fundamental Rights Impact Assessment (FRIA) as defined under Article 27 of the EU AI Act.
      
      1. REGULATORY SUBMISSION: This document is intended for submission to European Market Surveillance Authorities. Any inaccuracies, omissions, or misrepresentations in this filing may result in administrative fines of up to €35,000,000 or 7% of total worldwide annual turnover, whichever is higher.
      
      2. COUNSEL REVIEW: By proceeding, you attest that this document has been reviewed and approved by Qualified Legal Counsel with expertise in EU Digital Law.
      
      3. CONTINUOUS COMPLIANCE: The approval of this export does not exempt the provider from ongoing monitoring and reporting obligations under Title IV of the AI Act.
      
      4. DATA INTEGRITY: A cryptographic hash of this document at the time of export is recorded on the Halogate Compliance Ledger for tamper-proof evidence in future audits.
    `,
    attestationStatement:
      "I, the undersigned, confirm that I am authorized to export this FRIA and that it has been reviewed by legal counsel for accuracy and compliance with EU AI Act Art. 27.",
  },
  "tx-traiga": {
    version: "2026.1-TX-AI",
    tier: "A",
    title: "Texas TRAIGA Accountability Report",
    summary:
      "Mandatory filing for AI systems deployed in Texas. Failure to file accurately may lead to Civil Investigative Demands (CIDs).",
    fullText: `
      LEGAL DISCLOSURE: This report is generated to satisfy the requirements of the Texas Responsible AI Governance Act (TRAIGA).
      
      1. CIVIL LIABILITY: Inaccurate filings may be used as evidence in civil proceedings brought by the Texas Attorney General under the Deceptive Trade Practices Act (DTPA).
      
      2. RECORD RETENTION: Texas law requires the maintenance of this assessment for a minimum of three years from the date of the last material change to the AI system.
      
      3. HALOGATE ROLE: Halogate provides the technical framework for this assessment; however, the legal validity and factual accuracy remain the sole responsibility of the reporting entity.
    `,
    attestationStatement:
      "I certify that this TRAIGA report is complete and accurate to the best of my knowledge and is intended for official filing with the State of Texas.",
  },
  "ndpa-car": {
    version: "2026.1-NG-CAR",
    tier: "A",
    title: "Nigeria NDPA Compliance Audit Return",
    summary: "Mandatory filing to the NDPC. Requires countersignature from a licensed DPCO.",
    fullText: `
      NOTICE OF COMPLIANCE FILING: This document constitutes a Compliance Audit Return under the Nigeria Data Protection Act (NDPA).
      
      1. DPCO REQUIREMENT: This return must be filed via a licensed Data Protection Compliance Organization (DPCO). Exporting this document without licensed oversight may invalidate the filing.
      
      2. PENALTIES: Failure to file an annual return or filing false information is a violation of the NDPA and may result in enforcement actions by the NDPC.
      
      3. SOVEREIGNTY: Data processing locations identified in this report must comply with Nigerian data residency requirements for sensitive personal data.
    `,
    attestationStatement:
      "I confirm that this CAR has been prepared in coordination with our DPCO and reflects our actual processing activities as of the reporting date.",
  },
  "saudi-pdpl": {
    version: "2026.1-SA-PDPL",
    tier: "B",
    title: "Saudi Arabia PDPL Assessment",
    summary:
      "Mandatory-on-demand assessment for KSA processing. Failure to produce this during an SDAIA audit carries significant risk.",
    fullText: `
      REGULATORY ADVISORY (KSA): This assessment is maintained to demonstrate compliance with the Saudi Personal Data Protection Law (PDPL).
      
      1. ON-DEMAND PRODUCTION: This document must be producible immediately upon request by the Saudi Data and AI Authority (SDAIA).
      
      2. LOCAL REPRESENTATION: Non-KSA entities must ensure they have a designated representative in the Kingdom to facilitate regulatory communications.
      
      3. TRANSFER COMPLIANCE: If this assessment covers cross-border transfers, it must be updated whenever there is a change in the recipient's level of protection.
    `,
    attestationStatement:
      "I acknowledge that this PDPL assessment is a primary record of our compliance in the Kingdom of Saudi Arabia and must be produced upon SDAIA request.",
  },
  "gdpr-dpia": {
    version: "2026.1-GDPR-DPIA",
    tier: "B",
    title: "GDPR Data Protection Impact Assessment (Art. 35)",
    summary:
      "Mandatory-on-demand for high-risk processing. Documenting the DPO's opinion is a hard requirement.",
    fullText: `
      LEGAL NOTICE (GDPR): This DPIA is produced under Article 35 of the General Data Protection Regulation.
      
      1. DPO OPINION: This document must reflect the formal opinion of the Data Protection Officer. Exporting without DPO sign-off is a procedural violation.
      
      2. RESIDUAL RISK: Processing may not commence if residual risks remain high without prior consultation with the Supervisory Authority (Art. 36).
      
      3. TRANSPARENCY: A summary of this DPIA may be required to be made public or provided to data subjects upon request.
    `,
    attestationStatement:
      "I confirm that our Data Protection Officer has reviewed this DPIA and their opinion is accurately reflected in the final document.",
  },
};

export const getDisclaimer = (assessmentType: string): DisclaimerContent => {
  return (
    REGULATORY_DISCLAIMERS[assessmentType] || {
      version: "2026.1-GENERIC",
      tier: "C",
      title: "Standard Compliance Export",
      summary: "Standard export for internal review and evidence purposes.",
      fullText:
        "This document is exported for internal compliance and auditing purposes. While every effort is made to ensure accuracy, this document does not constitute legal advice. Users should consult with legal counsel before submitting this document to any regulatory body.",
      attestationStatement:
        "I confirm that I am authorized to export this document for compliance purposes.",
    }
  );
};
