/**
 * Statute Registry Service
 *
 * Queryable store of regulatory statute text. Enables controls to cite actual
 * section language rather than bare references, and powers the defense narrative
 * service ("Under NDPA §25(1)(a), the lawful basis is...").
 *
 * On first use, seeds the DB with key sections from NDPA, GDPR, HIPAA,
 * Kenya DPA, and POPIA. Subsequent calls hit the DB directly.
 */

import { withPlatformContext } from "../db";
import { statutes, type InsertStatute, type Statute } from "@shared/schema";
import { eq, and, like, or, sql } from "drizzle-orm";
import { logger } from "../logger";

// ---------------------------------------------------------------------------
// Query helpers
// ---------------------------------------------------------------------------

export async function findStatuteByRef(
  sectionNumber: string,
  frameworkId?: string,
): Promise<Statute | null> {
  return await withPlatformContext(async (tx) => {
    const conditions = frameworkId
      ? and(eq(statutes.frameworkId, frameworkId), eq(statutes.sectionNumber, sectionNumber))
      : eq(statutes.sectionNumber, sectionNumber);
    const [row] = await tx.select().from(statutes).where(conditions).limit(1);
    return row ?? null;
  });
}

export async function getStatutesByFramework(frameworkId: string): Promise<Statute[]> {
  return await withPlatformContext(async (tx) => {
    return await tx.select().from(statutes).where(eq(statutes.frameworkId, frameworkId));
  });
}

export async function searchStatutes(query: string, jurisdiction?: string): Promise<Statute[]> {
  return await withPlatformContext(async (tx) => {
    const pattern = `%${query}%`;
    const textMatch = or(
      like(statutes.sectionText, pattern),
      like(statutes.sectionTitle, pattern),
      like(statutes.sectionNumber, pattern),
    );
    const conditions = jurisdiction
      ? and(textMatch, eq(statutes.jurisdiction, jurisdiction))
      : textMatch;
    return await tx.select().from(statutes).where(conditions).limit(20);
  });
}

export async function getStatutesByTag(tag: string, frameworkId?: string): Promise<Statute[]> {
  return await withPlatformContext(async (tx) => {
    const tagCondition = sql`${statutes.tags} @> ${JSON.stringify([tag])}::jsonb`;
    const conditions = frameworkId
      ? and(tagCondition, eq(statutes.frameworkId, frameworkId))
      : tagCondition;
    return await tx.select().from(statutes).where(conditions).limit(30);
  });
}

export async function getCrossBorderStatutes(frameworkId?: string): Promise<Statute[]> {
  return await withPlatformContext(async (tx) => {
    const conditions = frameworkId
      ? and(eq(statutes.crossBorderRelevant, true), eq(statutes.frameworkId, frameworkId))
      : eq(statutes.crossBorderRelevant, true);
    return await tx.select().from(statutes).where(conditions);
  });
}

// ---------------------------------------------------------------------------
// Seed data — key sections cited most often in compliance analysis
// ---------------------------------------------------------------------------

const SEED_STATUTES: InsertStatute[] = [
  // ── NDPA (Nigeria Data Protection Act 2023) ──────────────────────────────
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§25(1)(a)",
    sectionTitle: "Lawful Basis — Consent",
    sectionText:
      "A data controller or data processor shall process personal data only if at least one of the following conditions is met: (a) the data subject has given consent to the processing of his or her personal data for one or more specific purposes.",
    tags: ["lawful_basis", "consent"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§25(1)(b)",
    sectionTitle: "Lawful Basis — Contract",
    sectionText:
      "A data controller or data processor shall process personal data only if at least one of the following conditions is met: (b) processing is necessary for the performance of a contract to which the data subject is party or in order to take steps at the request of the data subject prior to entering into a contract.",
    tags: ["lawful_basis", "contract"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§25(1)(f)",
    sectionTitle: "Lawful Basis — Legitimate Interest",
    sectionText:
      "A data controller or data processor shall process personal data only if at least one of the following conditions is met: (f) processing is necessary for the purposes of the legitimate interests pursued by the controller or by a third party, except where such interests are overridden by the interests or fundamental rights and freedoms of the data subject.",
    tags: ["lawful_basis", "legitimate_interest"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§28",
    sectionTitle: "Records of Processing Activities",
    sectionText:
      "Every data controller or data processor shall maintain a record of the processing activities for which it is responsible, containing all of the following information: (a) the name and contact details of the data controller or data processor; (b) the purposes of the processing; (c) a description of the categories of data subjects and personal data; (d) the categories of recipients to whom the personal data has been or will be disclosed; (e) where applicable, transfers of personal data to a third country or an international organisation; (f) where possible, the envisaged time limits for erasure of the different categories of personal data; (g) where possible, a general description of the technical and organisational security measures.",
    tags: ["records_of_processing", "accountability"],
    crossBorderRelevant: true,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§29",
    sectionTitle: "Data Protection Impact Assessment",
    sectionText:
      "Where a type of processing is likely to result in a high risk to the rights and freedoms of natural persons, the data controller shall, prior to the processing, carry out an assessment of the impact of the envisaged processing operations on the protection of personal data. A single assessment may address a set of similar processing operations that present similar high risks.",
    tags: ["dpia", "risk_assessment"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§31",
    sectionTitle: "Designation of Data Protection Officer",
    sectionText:
      "A data controller or data processor shall designate a data protection officer where: (a) the processing is carried out by a public authority or body; (b) the core activities of the data controller or data processor consist of processing operations which, by virtue of their nature, scope or purposes, require regular and systematic monitoring of data subjects on a large scale; or (c) the core activities of the data controller or data processor consist of processing on a large scale of special categories of personal data or personal data relating to criminal convictions and offences.",
    tags: ["dpo", "organisational"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§34",
    sectionTitle: "Right of Access",
    sectionText:
      "The data subject shall have the right to obtain from the data controller confirmation as to whether or not personal data concerning him or her is being processed, and, where that is the case, access to the personal data and specified information regarding the processing.",
    tags: ["data_subject_rights", "access_right"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§38",
    sectionTitle: "Breach Notification to NITDA",
    sectionText:
      "In the event of a personal data breach, the data controller shall without undue delay, and where feasible, not later than 72 hours after having become aware of it, notify the personal data breach to the Nigeria Data Protection Commission (NDPC), unless the personal data breach is unlikely to result in a risk to the rights and freedoms of natural persons.",
    tags: ["breach_notification", "incident_response"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "NG",
    frameworkId: "NDPA",
    statuteCode: "NDPA 2023",
    sectionNumber: "§43",
    sectionTitle: "Cross-Border Data Transfers",
    sectionText:
      "A transfer of personal data to a country or territory outside Nigeria or to an international organisation may take place where the Commission has decided that the third country or international organisation in question ensures an adequate level of protection. In the absence of an adequacy decision, a data controller or data processor may transfer personal data to a third country or an international organisation only if the data controller or data processor has provided appropriate safeguards, and on condition that enforceable data subject rights and effective legal remedies for data subjects are available.",
    tags: ["cross_border_transfer", "adequacy", "sccs"],
    crossBorderRelevant: true,
  },

  // ── GDPR (EU General Data Protection Regulation 2016/679) ─────────────────
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 5(1)",
    sectionTitle: "Principles Relating to Processing",
    sectionText:
      "Personal data shall be: (a) processed lawfully, fairly and in a transparent manner in relation to the data subject ('lawfulness, fairness and transparency'); (b) collected for specified, explicit and legitimate purposes and not further processed in a manner that is incompatible with those purposes ('purpose limitation'); (c) adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed ('data minimisation'); (d) accurate and, where necessary, kept up to date ('accuracy'); (e) kept in a form which permits identification of data subjects for no longer than is necessary ('storage limitation'); (f) processed in a manner that ensures appropriate security of the personal data ('integrity and confidentiality').",
    tags: ["data_principles", "accountability"],
    crossBorderRelevant: true,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 6(1)(a)",
    sectionTitle: "Lawful Basis — Consent",
    sectionText:
      "Processing shall be lawful only if and to the extent that at least one of the following applies: (a) the data subject has given consent to the processing of his or her personal data for one or more specific purposes.",
    tags: ["lawful_basis", "consent"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 6(1)(f)",
    sectionTitle: "Lawful Basis — Legitimate Interests",
    sectionText:
      "Processing shall be lawful only if and to the extent that at least one of the following applies: (f) processing is necessary for the purposes of the legitimate interests pursued by the controller or by a third party, except where such interests are overridden by the interests or fundamental rights and freedoms of the data subject which require protection of personal data, in particular where the data subject is a child.",
    tags: ["lawful_basis", "legitimate_interest"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 25",
    sectionTitle: "Data Protection by Design and by Default",
    sectionText:
      "Taking into account the state of the art, the cost of implementation and the nature, scope, context and purposes of processing as well as the risks of varying likelihood and gravity for rights and freedoms of natural persons posed by the processing, the controller shall, both at the time of the determination of the means for processing and at the time of the processing itself, implement appropriate technical and organisational measures, such as pseudonymisation, which are designed to implement data-protection principles, such as data minimisation, in an effective manner and to integrate the necessary safeguards into the processing.",
    tags: ["privacy_by_design", "technical_measures"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 30",
    sectionTitle: "Records of Processing Activities",
    sectionText:
      "Each controller and, where applicable, the controller's representative, shall maintain a record of processing activities under its responsibility. That record shall contain all of the following information: (a) the name and contact details of the controller and, where applicable, the joint controller, the controller's representative and the data protection officer; (b) the purposes of the processing; (c) a description of the categories of data subjects and of the categories of personal data; (d) the categories of recipients to whom the personal data have been or will be disclosed; (e) where applicable, transfers of personal data to a third country or an international organisation.",
    tags: ["records_of_processing", "accountability"],
    crossBorderRelevant: true,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 32",
    sectionTitle: "Security of Processing",
    sectionText:
      "Taking into account the state of the art, the costs of implementation and the nature, scope, context and purposes of processing as well as the risk of varying likelihood and gravity for the rights and freedoms of natural persons, the controller and the processor shall implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk, including as appropriate: (a) the pseudonymisation and encryption of personal data; (b) the ability to ensure the ongoing confidentiality, integrity, availability and resilience of processing systems and services; (c) the ability to restore the availability and access to personal data in a timely manner in the event of a physical or technical incident; (d) a process for regularly testing, assessing and evaluating the effectiveness of technical and organisational measures.",
    tags: ["security", "encryption", "technical_measures"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 33",
    sectionTitle: "Notification of Breach to Supervisory Authority",
    sectionText:
      "In the case of a personal data breach, the controller shall without undue delay and, where feasible, not later than 72 hours after having become aware of it, notify the personal data breach to the supervisory authority competent in accordance with Article 55, unless the personal data breach is unlikely to result in a risk to the rights and freedoms of natural persons.",
    tags: ["breach_notification", "incident_response"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 35",
    sectionTitle: "Data Protection Impact Assessment",
    sectionText:
      "Where a type of processing in particular using new technologies, and taking into account the nature, scope, context and purposes of the processing, is likely to result in a high risk to the rights and freedoms of natural persons, the controller shall, prior to the processing, carry out an assessment of the impact of the envisaged processing operations on the protection of personal data.",
    tags: ["dpia", "risk_assessment"],
    crossBorderRelevant: false,
    aiGovernanceRelevant: true,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 37(1)",
    sectionTitle: "Designation of Data Protection Officer",
    sectionText:
      "The controller and the processor shall designate a data protection officer in any case where: (a) the processing is carried out by a public authority or body; (b) the core activities of the controller or the processor consist of processing operations which, by virtue of their nature, their scope and/or their purposes, require regular and systematic monitoring of data subjects on a large scale; or (c) the core activities of the controller or the processor consist of processing on a large scale of special categories of data.",
    tags: ["dpo", "organisational"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 44",
    sectionTitle: "General Principle for Transfers",
    sectionText:
      "Any transfer of personal data which are undergoing processing or are intended for processing after transfer to a third country or to an international organisation shall take place only if, subject to the other provisions of this Regulation, the conditions laid down in this Chapter are complied with by the controller and processor, including for onward transfers of personal data from the third country or an international organisation to another third country or to another international organisation.",
    tags: ["cross_border_transfer", "international_transfers"],
    crossBorderRelevant: true,
  },
  {
    jurisdiction: "EU",
    frameworkId: "GDPR",
    statuteCode: "GDPR 2016/679",
    sectionNumber: "Art. 46(2)(c)",
    sectionTitle: "Standard Contractual Clauses",
    sectionText:
      "In the absence of a decision pursuant to Article 45(3), a controller or processor may transfer personal data to a third country or an international organisation only if the controller or processor has provided appropriate safeguards, and on condition that enforceable data subject rights and effective legal remedies for data subjects are available. The appropriate safeguards may be provided for, without requiring any specific authorisation from a supervisory authority, by: (c) standard data protection clauses adopted by the Commission in accordance with the examination procedure referred to in Article 93(2).",
    tags: ["cross_border_transfer", "sccs", "adequacy"],
    crossBorderRelevant: true,
  },

  // ── HIPAA (45 CFR Part 164) ──────────────────────────────────────────────
  {
    jurisdiction: "US-HHS",
    frameworkId: "HIPAA",
    statuteCode: "45 CFR 164",
    sectionNumber: "§164.308(a)(1)",
    sectionTitle: "Security Management Process",
    sectionText:
      "Implement policies and procedures to prevent, detect, contain, and correct security violations. Risk Analysis (Required): Conduct an accurate and thorough assessment of the potential risks and vulnerabilities to the confidentiality, integrity, and availability of electronic protected health information held by the covered entity or business associate. Risk Management (Required): Implement security measures sufficient to reduce risks and vulnerabilities to a reasonable and appropriate level. Sanction Policy (Required): Apply appropriate sanctions against workforce members who fail to comply with the security policies and procedures of the covered entity or business associate. Information System Activity Review (Required): Implement procedures to regularly review records of information system activity, such as audit logs, access reports, and security incident tracking reports.",
    tags: ["risk_assessment", "security_management"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "US-HHS",
    frameworkId: "HIPAA",
    statuteCode: "45 CFR 164",
    sectionNumber: "§164.308(a)(6)",
    sectionTitle: "Security Incident Procedures",
    sectionText:
      "Implement policies and procedures to address security incidents. Response and Reporting (Required): Identify and respond to suspected or known security incidents; mitigate, to the extent practicable, harmful effects of security incidents that are known to the covered entity or business associate; and document security incidents and their outcomes.",
    tags: ["incident_response", "breach_notification"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "US-HHS",
    frameworkId: "HIPAA",
    statuteCode: "45 CFR 164",
    sectionNumber: "§164.312(a)(1)",
    sectionTitle: "Access Control",
    sectionText:
      "Implement technical policies and procedures for electronic information systems that maintain electronic protected health information to allow access only to those persons or software programs that have been granted access rights as specified in §164.308(a)(4). Unique User Identification (Required): Assign a unique name and/or number for identifying and tracking user identity. Emergency Access Procedure (Required): Establish (and implement as needed) procedures for obtaining necessary electronic protected health information during an emergency. Automatic Logoff (Addressable): Implement electronic procedures that terminate an electronic session after a predetermined time of inactivity. Encryption and Decryption (Addressable): Implement a mechanism to encrypt and decrypt electronic protected health information.",
    tags: ["access_control", "encryption", "technical_controls"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "US-HHS",
    frameworkId: "HIPAA",
    statuteCode: "45 CFR 164",
    sectionNumber: "§164.312(b)",
    sectionTitle: "Audit Controls",
    sectionText:
      "Implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information.",
    tags: ["audit_controls", "logging", "monitoring"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "US-HHS",
    frameworkId: "HIPAA",
    statuteCode: "45 CFR 164",
    sectionNumber: "§164.312(e)(2)(ii)",
    sectionTitle: "Encryption of ePHI in Transit",
    sectionText:
      "Implement a mechanism to encrypt electronic protected health information whenever deemed appropriate. Encryption in transit (Addressable): Implement security measures to guard against unauthorized access to electronic protected health information that is being transmitted over an electronic communications network.",
    tags: ["encryption", "technical_controls", "data_in_transit"],
    crossBorderRelevant: false,
  },

  // ── Kenya Data Protection Act 2019 ───────────────────────────────────────
  {
    jurisdiction: "KE",
    frameworkId: "KE-DPA",
    statuteCode: "Kenya DPA 2019",
    sectionNumber: "§32",
    sectionTitle: "Lawful Processing — Consent",
    sectionText:
      "A data controller or data processor shall process personal data in accordance with the right to privacy of the data subject in a lawful, fair and transparent manner. Personal data may be processed if: (a) the data subject has given consent to the processing of their personal data for a specific purpose; (b) processing is necessary for the performance of a contract to which the data subject is party; (c) processing is necessary for compliance with a legal obligation to which the data controller is subject; (d) processing is necessary to protect the vital interests of the data subject or of another natural person; or (e) processing is necessary for the performance of a task carried out in the public interest.",
    tags: ["lawful_basis", "consent"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "KE",
    frameworkId: "KE-DPA",
    statuteCode: "Kenya DPA 2019",
    sectionNumber: "§41",
    sectionTitle: "Security of Personal Data",
    sectionText:
      "A data controller or data processor shall implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk to the rights and freedoms of data subjects arising from processing, including as appropriate: (a) pseudonymisation and encryption of personal data; (b) the ability to ensure the ongoing confidentiality, integrity, availability and resilience of processing systems and services; (c) the ability to restore the availability and access to personal data in a timely manner in the event of a physical or technical incident; and (d) a process for regularly testing, assessing and evaluating the effectiveness of technical and organisational measures for ensuring the security of the processing.",
    tags: ["security", "encryption", "technical_measures"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "KE",
    frameworkId: "KE-DPA",
    statuteCode: "Kenya DPA 2019",
    sectionNumber: "§43",
    sectionTitle: "Notification of Personal Data Breach",
    sectionText:
      "In the case of a personal data breach, the data controller shall, without undue delay and where feasible not later than 72 hours after becoming aware of it, notify the Office of the Data Protection Commissioner of the breach. Where notification is not made within 72 hours, it shall be accompanied by the reasons for the delay. The notification shall describe the nature of the personal data breach including, where possible, the categories and approximate number of data subjects concerned and the categories and approximate number of personal data records concerned.",
    tags: ["breach_notification", "incident_response"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "KE",
    frameworkId: "KE-DPA",
    statuteCode: "Kenya DPA 2019",
    sectionNumber: "§48",
    sectionTitle: "Cross-Border Data Transfers",
    sectionText:
      "A data controller or data processor shall not transfer personal data outside Kenya unless such a transfer is to a country that provides an adequate level of protection for the rights and freedoms of data subjects in relation to the processing of personal data. The Data Commissioner may make an adequacy decision or authorise the transfer where appropriate safeguards are in place, including binding corporate rules, standard contractual clauses, codes of conduct approved by the Commissioner, or certification mechanisms.",
    tags: ["cross_border_transfer", "adequacy", "sccs"],
    crossBorderRelevant: true,
  },

  // ── POPIA (South Africa Protection of Personal Information Act 2013) ─────
  {
    jurisdiction: "ZA",
    frameworkId: "POPIA",
    statuteCode: "POPIA Act 4 of 2013",
    sectionNumber: "§11(1)(a)",
    sectionTitle: "Grounds for Lawful Processing — Consent",
    sectionText:
      "Personal information may only be processed if: (a) the data subject or a competent person where the data subject is a child consents to the processing.",
    tags: ["lawful_basis", "consent"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "ZA",
    frameworkId: "POPIA",
    statuteCode: "POPIA Act 4 of 2013",
    sectionNumber: "§19",
    sectionTitle: "Security Measures",
    sectionText:
      "A responsible party must secure the integrity and confidentiality of personal information in its possession or under its control by taking appropriate, reasonable technical and organisational measures to prevent: (a) loss of, damage to or unauthorised destruction of personal information; and (b) unlawful access to or processing of personal information. To give effect to this, the responsible party must take reasonable measures to: (i) identify all reasonably foreseeable internal and external risks to personal information in its possession or under its control; (ii) establish and maintain appropriate safeguards against the risks identified; (iii) regularly verify that the safeguards are effectively implemented; and (iv) ensure that the safeguards are continually updated in response to new risks.",
    tags: ["security", "risk_assessment", "technical_measures"],
    crossBorderRelevant: false,
  },
  {
    jurisdiction: "ZA",
    frameworkId: "POPIA",
    statuteCode: "POPIA Act 4 of 2013",
    sectionNumber: "§72",
    sectionTitle: "Transfer of Personal Information Outside Republic",
    sectionText:
      "A responsible party in the Republic may not transfer personal information about a data subject to a third party who is in a foreign country unless: (a) the third party who is the recipient of the information is subject to a law, binding corporate rules or binding agreement which provides an adequate level of protection; (b) the data subject consents to the transfer; (c) the transfer is necessary for the performance of a contract between the data subject and the responsible party; (d) the transfer is necessary for the conclusion or performance of a contract concluded in the interest of the data subject between the responsible party and a third party; (e) the transfer is for the benefit of the data subject; or (f) the responsible party is unable to obtain the consent of the data subject and the transfer would not be against the interests of the data subject.",
    tags: ["cross_border_transfer", "adequacy"],
    crossBorderRelevant: true,
  },
];

// ---------------------------------------------------------------------------
// Seeding
// ---------------------------------------------------------------------------

let seeded = false;

export async function ensureStatutesSeed(): Promise<void> {
  if (seeded) return;
  return await withPlatformContext(async (tx) => {
    try {
      const [existing] = await tx.select({ id: statutes.id }).from(statutes).limit(1);
      if (existing) {
        seeded = true;
        return;
      }
      await tx.insert(statutes).values(SEED_STATUTES).onConflictDoNothing();
      seeded = true;
      logger.info(`[StatuteRegistry] Seeded ${SEED_STATUTES.length} statute sections`);
    } catch (err: any) {
      logger.warn(`[StatuteRegistry] Seed failed (table may not exist yet): ${err?.message}`);
    }
  });
}

export { SEED_STATUTES };
