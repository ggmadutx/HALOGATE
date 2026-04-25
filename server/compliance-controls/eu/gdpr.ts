import { ControlDefinition } from "./types";

export const GDPR_CONTROLS: ControlDefinition[] = [
  {
    id: "GDPR-Art5.1",
    name: "Lawfulness, Fairness, and Transparency",
    description:
      "Personal data shall be processed lawfully, fairly, and in a transparent manner in relation to the data subject.",
    objective:
      "Ensure all personal data processing is legally justified and transparent to data subjects.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(a)",
  },
  {
    id: "GDPR-Art5.2",
    name: "Purpose Limitation",
    description:
      "Personal data shall be collected for specified, explicit, and legitimate purposes and not further processed in a manner incompatible with those purposes.",
    objective: "Limit data collection and use to defined, legitimate purposes.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(b)",
  },
  {
    id: "GDPR-Art5.3",
    name: "Data Minimization",
    description:
      "Personal data shall be adequate, relevant, and limited to what is necessary in relation to the purposes for which they are processed.",
    objective: "Collect only the minimum personal data necessary for the stated purpose.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(c)",
  },
  {
    id: "GDPR-Art5.4",
    name: "Accuracy",
    description:
      "Personal data shall be accurate and, where necessary, kept up to date, with inaccurate data erased or rectified without delay.",
    objective: "Maintain accurate and current personal data.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(d)",
  },
  {
    id: "GDPR-Art5.5",
    name: "Storage Limitation",
    description:
      "Personal data shall be kept in a form which permits identification of data subjects for no longer than is necessary.",
    objective: "Limit retention of personal data to necessary periods.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(e)",
  },
  {
    id: "GDPR-Art5.6",
    name: "Integrity and Confidentiality",
    description:
      "Personal data shall be processed in a manner that ensures appropriate security, including protection against unauthorized processing, loss, or destruction.",
    objective: "Protect personal data through appropriate security measures.",
    category: "technical",
    domain: "Principles of Processing",
    ref: "Article 5(1)(f)",
  },
  {
    id: "GDPR-Art5.7",
    name: "Accountability",
    description:
      "The controller shall be responsible for, and be able to demonstrate compliance with, the data protection principles.",
    objective: "Maintain documentation and evidence of GDPR compliance.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(2)",
  },
  {
    id: "GDPR-Art5.8",
    name: "Fairness Assessment Procedure",
    description:
      "Implement procedures to assess whether data processing activities treat data subjects fairly and do not create unjustified adverse effects.",
    objective: "Evaluate and document fairness of processing activities.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(a)",
  },
  {
    id: "GDPR-Art5.9",
    name: "Purpose Documentation Register",
    description:
      "Maintain a register documenting the specific, explicit purposes for each data processing activity at the time of collection.",
    objective: "Create auditable records of declared processing purposes.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(b)",
  },
  {
    id: "GDPR-Art5.10",
    name: "Data Minimization Review",
    description:
      "Conduct periodic reviews to ensure collected data remains necessary and relevant for stated purposes.",
    objective: "Regularly validate data collection against minimization requirements.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(c)",
  },
  {
    id: "GDPR-Art5.11",
    name: "Accuracy Verification Procedures",
    description:
      "Establish procedures for verifying accuracy of personal data at collection and throughout the data lifecycle.",
    objective: "Implement systematic accuracy verification mechanisms.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(1)(d)",
  },
  {
    id: "GDPR-Art5.12",
    name: "Retention Schedule Implementation",
    description:
      "Implement automated and manual processes to enforce defined retention periods and trigger deletion or anonymization.",
    objective: "Operationalize retention schedules across all systems.",
    category: "technical",
    domain: "Principles of Processing",
    ref: "Article 5(1)(e)",
  },
  {
    id: "GDPR-Art5.13",
    name: "Accountability Evidence Framework",
    description:
      "Establish framework for generating, collecting, and maintaining evidence of compliance with all GDPR principles.",
    objective: "Create comprehensive accountability documentation system.",
    category: "organizational",
    domain: "Principles of Processing",
    ref: "Article 5(2)",
  },
  {
    id: "GDPR-Art6.1",
    name: "Lawful Basis Determination",
    description:
      "Processing shall only occur when at least one lawful basis applies: consent, contract, legal obligation, vital interests, public task, or legitimate interests.",
    objective: "Identify and document valid legal basis for all processing activities.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)",
  },
  {
    id: "GDPR-Art6.2",
    name: "Lawful Basis Documentation",
    description:
      "Organizations must document which lawful basis applies to each processing activity and maintain records.",
    objective: "Create and maintain records of lawful bases for processing.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)",
  },
  {
    id: "GDPR-Art6.3",
    name: "Legitimate Interest Assessment",
    description:
      "When relying on legitimate interests, a balancing test must be conducted weighing organizational interests against data subject rights.",
    objective: "Perform and document legitimate interest assessments.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)(f)",
  },
  {
    id: "GDPR-Art6.4",
    name: "Compatible Purpose Assessment",
    description:
      "Further processing for purposes other than collection must be assessed for compatibility with original purposes.",
    objective: "Evaluate compatibility of new processing purposes.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(4)",
  },
  {
    id: "GDPR-Art6.5",
    name: "Contract Necessity Assessment",
    description:
      "Document how processing is objectively necessary for performance of the contract rather than merely useful or beneficial.",
    objective: "Justify contract-based lawful basis with necessity analysis.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)(b)",
  },
  {
    id: "GDPR-Art6.6",
    name: "Legal Obligation Identification",
    description:
      "Identify and document the specific legal obligations requiring personal data processing, including the relevant laws and regulations.",
    objective: "Map processing activities to specific legal requirements.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)(c)",
  },
  {
    id: "GDPR-Art6.7",
    name: "Vital Interests Criteria",
    description:
      "Establish criteria and procedures for invoking vital interests as lawful basis, limited to life-threatening situations.",
    objective: "Define narrow conditions for vital interests processing.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)(d)",
  },
  {
    id: "GDPR-Art6.8",
    name: "Public Task Authorization",
    description:
      "Document the legal basis establishing the public task or official authority requiring the processing.",
    objective: "Validate public task processing against legal authorization.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)(e)",
  },
  {
    id: "GDPR-Art6.9",
    name: "Lawful Basis Change Procedure",
    description:
      "Establish procedures for reassessing and updating lawful basis when processing purposes or circumstances change.",
    objective: "Manage lawful basis changes systematically.",
    category: "organizational",
    domain: "Lawfulness of Processing",
    ref: "Article 6(1)",
  },
  {
    id: "GDPR-Art7.1",
    name: "Consent Management",
    description:
      "Where processing is based on consent, the controller shall be able to demonstrate that the data subject has consented.",
    objective: "Implement systems to capture, store, and demonstrate valid consent.",
    category: "organizational",
    domain: "Conditions for Consent",
    ref: "Article 7(1)",
  },
  {
    id: "GDPR-Art7.2",
    name: "Clear Consent Request",
    description:
      "If consent is given in a written declaration covering other matters, the request for consent shall be clearly distinguishable.",
    objective: "Present consent requests separately and clearly.",
    category: "organizational",
    domain: "Conditions for Consent",
    ref: "Article 7(2)",
  },
  {
    id: "GDPR-Art7.3",
    name: "Consent Withdrawal Mechanism",
    description:
      "The data subject shall have the right to withdraw consent at any time, which shall be as easy as giving consent.",
    objective: "Provide accessible mechanism for consent withdrawal.",
    category: "technical",
    domain: "Conditions for Consent",
    ref: "Article 7(3)",
  },
  {
    id: "GDPR-Art7.4",
    name: "Freely Given Consent Assessment",
    description:
      "When assessing whether consent is freely given, account shall be taken of whether performance is conditional on consent.",
    objective: "Ensure consent is not bundled with service provision.",
    category: "organizational",
    domain: "Conditions for Consent",
    ref: "Article 7(4)",
  },
  {
    id: "GDPR-Art8.1",
    name: "Child Consent Verification",
    description:
      "Implement age verification mechanisms and parental consent procedures for information society services offered to children.",
    objective: "Ensure valid consent for minors under applicable age threshold.",
    category: "technical",
    domain: "Child Consent",
    ref: "Article 8(1)",
  },
  {
    id: "GDPR-Art8.2",
    name: "Parental Authorization Verification",
    description:
      "Make reasonable efforts to verify parental responsibility and obtain verifiable parental consent for child data processing.",
    objective: "Validate parental consent for processing children's data.",
    category: "organizational",
    domain: "Child Consent",
    ref: "Article 8(2)",
  },
  {
    id: "GDPR-Art9.1",
    name: "Special Category Data Processing",
    description:
      "Prohibit processing of special category data unless specific exemptions apply and are documented.",
    objective: "Control processing of sensitive personal data.",
    category: "organizational",
    domain: "Special Category Data",
    ref: "Article 9(1)",
  },
  {
    id: "GDPR-Art9.2",
    name: "Special Category Exemption Documentation",
    description:
      "Document the specific exemption relied upon for each processing of special category data.",
    objective: "Justify special category processing with valid exemption.",
    category: "organizational",
    domain: "Special Category Data",
    ref: "Article 9(2)",
  },
  {
    id: "GDPR-Art10.1",
    name: "Criminal Data Processing Controls",
    description:
      "Implement controls ensuring criminal conviction data is processed only under official authority or with specific authorization.",
    objective: "Restrict criminal data processing to authorized circumstances.",
    category: "organizational",
    domain: "Criminal Data",
    ref: "Article 10",
  },
  {
    id: "GDPR-Art12.1",
    name: "Transparent Communication",
    description:
      "The controller shall take appropriate measures to provide information in a concise, transparent, intelligible, and easily accessible form.",
    objective: "Communicate privacy information in clear, accessible language.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(1)",
  },
  {
    id: "GDPR-Art12.2",
    name: "Request Response",
    description:
      "The controller shall facilitate the exercise of data subject rights and provide information on action taken without undue delay.",
    objective: "Respond to data subject requests within required timeframes.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(2)",
  },
  {
    id: "GDPR-Art12.3",
    name: "Response Timeline Compliance",
    description:
      "Information shall be provided within one month, extendable by two months for complex or numerous requests.",
    objective: "Meet statutory response deadlines for all requests.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(3)",
  },
  {
    id: "GDPR-Art12.4",
    name: "Request Rejection Protocol",
    description:
      "If the controller does not take action, it shall inform the data subject of reasons and right to complain.",
    objective: "Properly document and communicate request rejections.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(4)",
  },
  {
    id: "GDPR-Art12.5",
    name: "Free Response Provision",
    description:
      "Information provided and any communication shall be provided free of charge unless manifestly unfounded or excessive.",
    objective: "Provide responses without charge except in specified circumstances.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(5)",
  },
  {
    id: "GDPR-Art12.6",
    name: "Identity Verification Procedure",
    description:
      "Implement reasonable procedures to verify identity of data subjects making requests without collecting excessive additional data.",
    objective: "Balance identity verification with data minimization.",
    category: "organizational",
    domain: "Transparent Information",
    ref: "Article 12(6)",
  },
  {
    id: "GDPR-Art12.7",
    name: "Electronic Request Handling",
    description:
      "Where requests are made by electronic means, provide information by electronic means where possible unless otherwise requested.",
    objective: "Match response format to request channel.",
    category: "technical",
    domain: "Transparent Information",
    ref: "Article 12(3)",
  },
  {
    id: "GDPR-Art13.1",
    name: "Collection Notice - Controller Identity",
    description:
      "At the time of collection, provide the identity and contact details of the controller and DPO.",
    objective: "Include controller identification in all collection notices.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(1)",
  },
  {
    id: "GDPR-Art13.2",
    name: "Collection Notice - Purpose and Basis",
    description:
      "Provide information about purposes of processing, legal basis, and any legitimate interests pursued.",
    objective: "Clearly state processing purposes and legal basis at collection.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(1)(c-d)",
  },
  {
    id: "GDPR-Art13.3",
    name: "Collection Notice - Rights Information",
    description:
      "Provide information about data subject rights including access, rectification, erasure, and complaint rights.",
    objective: "Inform data subjects of their rights at the time of collection.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(2)",
  },
  {
    id: "GDPR-Art13.4",
    name: "Collection Notice - Recipients",
    description:
      "Inform data subjects of recipients or categories of recipients of their personal data at the time of collection.",
    objective: "Disclose data sharing practices at collection.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(1)(e)",
  },
  {
    id: "GDPR-Art13.5",
    name: "Collection Notice - International Transfers",
    description:
      "Inform data subjects of the intention to transfer data to third countries and applicable safeguards.",
    objective: "Disclose cross-border transfer intentions at collection.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(1)(f)",
  },
  {
    id: "GDPR-Art13.6",
    name: "Collection Notice - Retention Periods",
    description:
      "Provide information about retention periods or criteria used to determine retention at time of collection.",
    objective: "Inform data subjects of data retention practices.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(2)(a)",
  },
  {
    id: "GDPR-Art13.7",
    name: "Collection Notice - Automated Decisions",
    description:
      "Inform data subjects of automated decision-making including profiling, the logic involved, and significance.",
    objective: "Explain automated processing at collection.",
    category: "organizational",
    domain: "Information at Collection",
    ref: "Article 13(2)(f)",
  },
  {
    id: "GDPR-Art14.1",
    name: "Indirect Collection Notice",
    description:
      "When data is not obtained directly from the data subject, provide required information within a reasonable period.",
    objective: "Notify data subjects of indirect data collection.",
    category: "organizational",
    domain: "Information - Indirect Collection",
    ref: "Article 14(1)",
  },
  {
    id: "GDPR-Art14.2",
    name: "Indirect Collection - Source Disclosure",
    description:
      "Inform data subjects of the source of personal data and whether it came from publicly accessible sources.",
    objective: "Disclose data sources for indirect collection.",
    category: "organizational",
    domain: "Information - Indirect Collection",
    ref: "Article 14(2)(f)",
  },
  {
    id: "GDPR-Art14.3",
    name: "Indirect Collection - Timing",
    description:
      "Provide information within one month, at first communication, or before onward disclosure to another recipient.",
    objective: "Meet timing requirements for indirect collection notices.",
    category: "organizational",
    domain: "Information - Indirect Collection",
    ref: "Article 14(3)",
  },
  {
    id: "GDPR-Art14.4",
    name: "Indirect Collection - Exemptions",
    description:
      "Document when exemptions apply: data subject already informed, impossible, disproportionate effort, legal requirement, or professional secrecy.",
    objective: "Apply and document indirect collection notice exemptions.",
    category: "organizational",
    domain: "Information - Indirect Collection",
    ref: "Article 14(5)",
  },
  {
    id: "GDPR-Art15.1",
    name: "Access Request Fulfillment",
    description:
      "The data subject shall have the right to obtain confirmation of processing and access to the personal data and supplementary information.",
    objective: "Provide complete and accurate responses to access requests.",
    category: "technical",
    domain: "Right of Access",
    ref: "Article 15(1)",
  },
  {
    id: "GDPR-Art15.2",
    name: "Access - Processing Information",
    description:
      "Provide information about purposes, categories of data, recipients, retention periods, and data subject rights.",
    objective: "Include all required supplementary information in access responses.",
    category: "organizational",
    domain: "Right of Access",
    ref: "Article 15(1-2)",
  },
  {
    id: "GDPR-Art15.3",
    name: "Access - Copy Provision",
    description:
      "The controller shall provide a copy of the personal data undergoing processing, free of charge for the first copy.",
    objective: "Provide data copies in appropriate format.",
    category: "technical",
    domain: "Right of Access",
    ref: "Article 15(3)",
  },
  {
    id: "GDPR-Art15.4",
    name: "Access - Third Party Rights",
    description:
      "The right to obtain a copy shall not adversely affect the rights and freedoms of others.",
    objective: "Balance access rights with third-party protections.",
    category: "organizational",
    domain: "Right of Access",
    ref: "Article 15(4)",
  },
  {
    id: "GDPR-Art15.5",
    name: "Access - Data Location Mapping",
    description:
      "Maintain capability to locate and retrieve all personal data about a data subject across all systems.",
    objective: "Enable comprehensive data retrieval for access requests.",
    category: "technical",
    domain: "Right of Access",
    ref: "Article 15(1)",
  },
  {
    id: "GDPR-Art15.6",
    name: "Access - Format Selection",
    description:
      "Provide data in commonly used electronic formats when requests are made electronically.",
    objective: "Deliver access responses in accessible formats.",
    category: "technical",
    domain: "Right of Access",
    ref: "Article 15(3)",
  },
  {
    id: "GDPR-Art16.1",
    name: "Rectification Request Processing",
    description:
      "The data subject shall have the right to obtain rectification of inaccurate personal data without undue delay.",
    objective: "Correct inaccurate data promptly upon request.",
    category: "technical",
    domain: "Right to Rectification",
    ref: "Article 16",
  },
  {
    id: "GDPR-Art16.2",
    name: "Completion of Incomplete Data",
    description:
      "The data subject shall have the right to have incomplete personal data completed, including by means of a supplementary statement.",
    objective: "Enable completion of incomplete personal data.",
    category: "technical",
    domain: "Right to Rectification",
    ref: "Article 16",
  },
  {
    id: "GDPR-Art16.3",
    name: "Rectification Propagation",
    description:
      "Communicate rectifications to all recipients to whom the data was disclosed, unless impossible or disproportionate effort.",
    objective: "Ensure corrections are propagated to data recipients.",
    category: "technical",
    domain: "Right to Rectification",
    ref: "Article 19",
  },
  {
    id: "GDPR-Art17.1",
    name: "Erasure Request Processing",
    description:
      "The data subject shall have the right to obtain erasure of personal data without undue delay where specific grounds apply.",
    objective: "Delete personal data when erasure grounds are met.",
    category: "technical",
    domain: "Right to Erasure",
    ref: "Article 17(1)",
  },
  {
    id: "GDPR-Art17.2",
    name: "Erasure Ground Verification",
    description:
      "Verify that erasure grounds apply: consent withdrawn, data no longer necessary, objection, unlawful processing, legal obligation, or children's data.",
    objective: "Properly assess erasure requests against valid grounds.",
    category: "organizational",
    domain: "Right to Erasure",
    ref: "Article 17(1)",
  },
  {
    id: "GDPR-Art17.3",
    name: "Third-Party Notification of Erasure",
    description:
      "Where data has been made public, take reasonable steps to inform other controllers of the erasure request.",
    objective: "Notify downstream recipients of erasure requirements.",
    category: "technical",
    domain: "Right to Erasure",
    ref: "Article 17(2)",
  },
  {
    id: "GDPR-Art17.4",
    name: "Erasure Exemption Assessment",
    description:
      "Erasure does not apply where processing is necessary for legal claims, legal obligations, or public interest archiving.",
    objective: "Apply erasure exemptions appropriately.",
    category: "organizational",
    domain: "Right to Erasure",
    ref: "Article 17(3)",
  },
  {
    id: "GDPR-Art17.5",
    name: "Crypto-Shredding for Erasure",
    description:
      "Implement cryptographic erasure mechanisms for data that cannot be physically deleted, such as blockchain-stored data.",
    objective: "Enable erasure compliance through cryptographic techniques.",
    category: "technical",
    domain: "Right to Erasure",
    ref: "Article 17",
  },
  {
    id: "GDPR-Art17.6",
    name: "Backup and Archive Erasure",
    description:
      "Extend erasure to backup systems and archives within reasonable timeframes or apply suppression controls.",
    objective: "Address erasure in backup and archival systems.",
    category: "technical",
    domain: "Right to Erasure",
    ref: "Article 17(1)",
  },
  {
    id: "GDPR-Art18.1",
    name: "Restriction of Processing",
    description:
      "Enable data subjects to request restriction of processing while accuracy is contested or objection is pending.",
    objective: "Implement processing restriction capabilities.",
    category: "technical",
    domain: "Right to Restriction",
    ref: "Article 18(1)",
  },
  {
    id: "GDPR-Art18.2",
    name: "Restriction Technical Implementation",
    description:
      "Implement technical methods to restrict processing such as temporary move, removal from systems, or user-level blocking.",
    objective: "Apply technical measures to enforce restriction.",
    category: "technical",
    domain: "Right to Restriction",
    ref: "Article 18(2)",
  },
  {
    id: "GDPR-Art18.3",
    name: "Restriction Lifting Notification",
    description: "Inform the data subject before any restriction of processing is lifted.",
    objective: "Notify data subjects of restriction status changes.",
    category: "organizational",
    domain: "Right to Restriction",
    ref: "Article 18(3)",
  },
  {
    id: "GDPR-Art19.1",
    name: "Recipient Notification Obligation",
    description:
      "Communicate any rectification, erasure, or restriction to each recipient unless impossible or disproportionate effort.",
    objective: "Propagate data subject rights actions to recipients.",
    category: "organizational",
    domain: "Notification of Recipients",
    ref: "Article 19",
  },
  {
    id: "GDPR-Art19.2",
    name: "Recipient Disclosure",
    description: "Inform the data subject about recipients when requested.",
    objective: "Provide recipient information upon request.",
    category: "organizational",
    domain: "Notification of Recipients",
    ref: "Article 19",
  },
  {
    id: "GDPR-Art20.1",
    name: "Portability Request Processing",
    description:
      "The data subject shall have the right to receive personal data in a structured, commonly used, and machine-readable format.",
    objective: "Provide data in portable formats upon request.",
    category: "technical",
    domain: "Right to Data Portability",
    ref: "Article 20(1)",
  },
  {
    id: "GDPR-Art20.2",
    name: "Direct Transfer Facilitation",
    description:
      "The data subject shall have the right to have personal data transmitted directly to another controller where technically feasible.",
    objective: "Enable direct controller-to-controller data transfer.",
    category: "technical",
    domain: "Right to Data Portability",
    ref: "Article 20(2)",
  },
  {
    id: "GDPR-Art20.3",
    name: "Portability Scope Definition",
    description:
      "Portability applies only to data provided by the data subject, processed by automated means, based on consent or contract.",
    objective: "Apply portability rights to appropriate data scope.",
    category: "organizational",
    domain: "Right to Data Portability",
    ref: "Article 20",
  },
  {
    id: "GDPR-Art20.4",
    name: "Portability Format Standards",
    description:
      "Implement capability to export data in commonly used formats such as JSON, XML, or CSV.",
    objective: "Provide interoperable data export formats.",
    category: "technical",
    domain: "Right to Data Portability",
    ref: "Article 20(1)",
  },
  {
    id: "GDPR-Art21.1",
    name: "Right to Object Processing",
    description:
      "Enable data subjects to object to processing based on legitimate interests or public task at any time.",
    objective: "Implement objection handling procedures.",
    category: "organizational",
    domain: "Right to Object",
    ref: "Article 21(1)",
  },
  {
    id: "GDPR-Art21.2",
    name: "Compelling Grounds Assessment",
    description:
      "Assess whether compelling legitimate grounds override data subject interests when objection is raised.",
    objective: "Balance objection rights against organizational interests.",
    category: "organizational",
    domain: "Right to Object",
    ref: "Article 21(1)",
  },
  {
    id: "GDPR-Art21.3",
    name: "Direct Marketing Objection",
    description:
      "Cease processing for direct marketing purposes immediately upon objection without conditions.",
    objective: "Honor unconditional right to object to marketing.",
    category: "technical",
    domain: "Right to Object",
    ref: "Article 21(2)",
  },
  {
    id: "GDPR-Art21.4",
    name: "Objection Right Communication",
    description:
      "Explicitly bring the right to object to data subject attention at first communication and in privacy notice.",
    objective: "Ensure awareness of objection rights.",
    category: "organizational",
    domain: "Right to Object",
    ref: "Article 21(4)",
  },
  {
    id: "GDPR-Art22.1",
    name: "Automated Decision Rights",
    description:
      "Ensure data subjects are not subject to decisions based solely on automated processing with legal or significant effects.",
    objective: "Control automated decision-making with significant impact.",
    category: "technical",
    domain: "Automated Decision-Making",
    ref: "Article 22(1)",
  },
  {
    id: "GDPR-Art22.2",
    name: "Human Intervention Mechanism",
    description:
      "Implement the right to obtain human intervention, express point of view, and contest automated decisions.",
    objective: "Enable human review of automated decisions.",
    category: "organizational",
    domain: "Automated Decision-Making",
    ref: "Article 22(3)",
  },
  {
    id: "GDPR-Art22.3",
    name: "Automated Decision Exemptions",
    description:
      "Document when automated decisions are permitted: contract necessity, legal authorization, or explicit consent.",
    objective: "Apply automated decision exemptions appropriately.",
    category: "organizational",
    domain: "Automated Decision-Making",
    ref: "Article 22(2)",
  },
  {
    id: "GDPR-Art22.4",
    name: "Profiling Transparency",
    description:
      "Provide meaningful information about the logic involved in profiling and automated decision-making.",
    objective: "Explain algorithmic logic to data subjects.",
    category: "organizational",
    domain: "Automated Decision-Making",
    ref: "Article 22(1)",
  },
  {
    id: "GDPR-Art25.1",
    name: "Privacy by Design",
    description:
      "The controller shall implement appropriate technical and organizational measures designed to implement data protection principles.",
    objective: "Integrate privacy into system design and development.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.2",
    name: "Privacy by Default",
    description:
      "The controller shall implement measures to ensure only personal data necessary for each specific purpose is processed by default.",
    objective: "Configure systems to minimize data collection by default.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(2)",
  },
  {
    id: "GDPR-Art25.3",
    name: "Privacy Impact in Development",
    description:
      "Data protection shall be considered at the time of the determination of means for processing and at the time of processing itself.",
    objective: "Consider privacy throughout development lifecycle.",
    category: "organizational",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.4",
    name: "State of the Art Assessment",
    description:
      "Consider the state of the art, cost of implementation, and nature of processing when implementing privacy measures.",
    objective: "Apply current best practices proportionate to risk.",
    category: "organizational",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.5",
    name: "Certification Adherence",
    description:
      "An approved certification mechanism may be used as an element to demonstrate compliance with data protection by design requirements.",
    objective: "Leverage certifications to demonstrate design compliance.",
    category: "organizational",
    domain: "Data Protection by Design",
    ref: "Article 25(3)",
  },
  {
    id: "GDPR-Art25.6",
    name: "Default Data Access Restriction",
    description:
      "By default, personal data shall not be made accessible to an indefinite number of persons without human intervention.",
    objective: "Limit default data accessibility.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(2)",
  },
  {
    id: "GDPR-Art25.7",
    name: "Privacy Requirements Documentation",
    description:
      "Document privacy requirements as part of system specifications and development documentation.",
    objective: "Formalize privacy in development requirements.",
    category: "organizational",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.8",
    name: "Privacy Architecture Review",
    description:
      "Conduct architecture reviews to assess privacy implications before system deployment.",
    objective: "Evaluate privacy in system architecture.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.9",
    name: "Data Lifecycle Design",
    description:
      "Design systems with data lifecycle management including collection, use, storage, and deletion capabilities.",
    objective: "Build data lifecycle controls into systems.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art25.10",
    name: "Pseudonymization by Design",
    description:
      "Incorporate pseudonymization techniques into system design where processing does not require direct identification.",
    objective: "Design pseudonymization into processing systems.",
    category: "technical",
    domain: "Data Protection by Design",
    ref: "Article 25(1)",
  },
  {
    id: "GDPR-Art26.1",
    name: "Joint Controller Agreement",
    description:
      "Where two or more controllers jointly determine purposes and means, establish arrangement defining respective responsibilities.",
    objective: "Formalize joint controller relationships.",
    category: "organizational",
    domain: "Joint Controllers",
    ref: "Article 26(1)",
  },
  {
    id: "GDPR-Art26.2",
    name: "Joint Controller Data Subject Access",
    description:
      "Make the essence of joint controller arrangements available to data subjects regardless of internal allocation.",
    objective: "Ensure data subject access to joint controller information.",
    category: "organizational",
    domain: "Joint Controllers",
    ref: "Article 26(2)",
  },
  {
    id: "GDPR-Art27.1",
    name: "EU Representative Designation",
    description:
      "Controllers not established in the EU shall designate a representative in the EU unless exemptions apply.",
    objective: "Maintain EU representation for non-EU controllers.",
    category: "organizational",
    domain: "Representatives",
    ref: "Article 27(1)",
  },
  {
    id: "GDPR-Art28.1",
    name: "Processor Selection Due Diligence",
    description:
      "Use only processors providing sufficient guarantees to implement appropriate technical and organizational measures.",
    objective: "Vet processors for adequate data protection capabilities.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(1)",
  },
  {
    id: "GDPR-Art28.2",
    name: "Processor Contract Requirements",
    description:
      "Processing by a processor shall be governed by a contract stipulating subject matter, duration, nature, purpose, and obligations.",
    objective: "Formalize processor relationships with compliant contracts.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(3)",
  },
  {
    id: "GDPR-Art28.3",
    name: "Sub-Processor Authorization",
    description:
      "Processor shall not engage another processor without prior specific or general written authorization from the controller.",
    objective: "Control sub-processor engagement.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(2)",
  },
  {
    id: "GDPR-Art28.4",
    name: "Sub-Processor Contractual Obligations",
    description:
      "Impose same data protection obligations on sub-processors as in the contract between controller and processor.",
    objective: "Flow down processor obligations to sub-processors.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(4)",
  },
  {
    id: "GDPR-Art28.5",
    name: "Processor Audit Rights",
    description:
      "Ensure contractual right to conduct audits and inspections of processor data protection practices.",
    objective: "Maintain audit capability over processors.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(3)(h)",
  },
  {
    id: "GDPR-Art28.6",
    name: "Processor Assistance Obligation",
    description:
      "Require processors to assist with data subject requests, breach notifications, DPIAs, and prior consultation.",
    objective: "Ensure processor cooperation for compliance obligations.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(3)(e-f)",
  },
  {
    id: "GDPR-Art28.7",
    name: "Processor Data Deletion",
    description:
      "Require processor to delete or return all personal data at end of processing services.",
    objective: "Ensure data deletion at end of processor relationship.",
    category: "organizational",
    domain: "Processor Requirements",
    ref: "Article 28(3)(g)",
  },
  {
    id: "GDPR-Art28.8",
    name: "Processor Security Measures",
    description:
      "Require processor to implement appropriate security measures as specified in Article 32.",
    objective: "Extend security requirements to processors.",
    category: "technical",
    domain: "Processor Requirements",
    ref: "Article 28(3)(c)",
  },
  {
    id: "GDPR-Art29.1",
    name: "Authorized Processing Only",
    description:
      "Processor and persons acting under processor authority shall process data only on controller instructions.",
    objective: "Restrict processor processing to authorized activities.",
    category: "organizational",
    domain: "Processing Under Authority",
    ref: "Article 29",
  },
  {
    id: "GDPR-Art30.1",
    name: "Controller ROPA",
    description:
      "Maintain a record of processing activities under controller responsibility containing all required elements.",
    objective: "Document all processing activities as controller.",
    category: "organizational",
    domain: "Records of Processing",
    ref: "Article 30(1)",
  },
  {
    id: "GDPR-Art30.2",
    name: "Processor ROPA",
    description:
      "Maintain a record of categories of processing activities carried out on behalf of each controller.",
    objective: "Document processing activities as processor.",
    category: "organizational",
    domain: "Records of Processing",
    ref: "Article 30(2)",
  },
  {
    id: "GDPR-Art30.3",
    name: "ROPA Maintenance Procedures",
    description:
      "Establish procedures for regular review and update of processing activity records.",
    objective: "Keep processing records current and accurate.",
    category: "organizational",
    domain: "Records of Processing",
    ref: "Article 30(1)",
  },
  {
    id: "GDPR-Art30.4",
    name: "ROPA Required Elements",
    description:
      "Include all required elements: controller details, purposes, categories, recipients, transfers, retention, and security measures.",
    objective: "Ensure ROPA completeness.",
    category: "organizational",
    domain: "Records of Processing",
    ref: "Article 30(1)",
  },
  {
    id: "GDPR-Art30.5",
    name: "ROPA Availability to Authority",
    description:
      "Make records of processing activities available to the supervisory authority on request.",
    objective: "Enable supervisory authority access to records.",
    category: "organizational",
    domain: "Records of Processing",
    ref: "Article 30(4)",
  },
  {
    id: "GDPR-Art32.1",
    name: "Security Risk Assessment",
    description:
      "Implement appropriate security measures taking into account the risks of varying likelihood and severity for the rights and freedoms.",
    objective: "Conduct risk-based security assessments.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)",
  },
  {
    id: "GDPR-Art32.2",
    name: "Pseudonymization and Encryption",
    description:
      "Implement pseudonymization and encryption of personal data as appropriate security measures.",
    objective: "Apply data protection techniques to reduce breach impact.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(a)",
  },
  {
    id: "GDPR-Art32.3",
    name: "Confidentiality and Integrity",
    description:
      "Ensure ongoing confidentiality, integrity, availability, and resilience of processing systems and services.",
    objective: "Maintain security properties of processing systems.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(b)",
  },
  {
    id: "GDPR-Art32.4",
    name: "Recovery Capability",
    description:
      "Ensure ability to restore availability and access to personal data in a timely manner in the event of incident.",
    objective: "Implement backup and recovery mechanisms.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(c)",
  },
  {
    id: "GDPR-Art32.5",
    name: "Security Testing",
    description:
      "Implement a process for regularly testing, assessing, and evaluating the effectiveness of security measures.",
    objective: "Conduct regular security testing and assessment.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(d)",
  },
  {
    id: "GDPR-Art32.6",
    name: "Personnel Security",
    description:
      "Take steps to ensure that any person acting under the authority of the controller who has access to personal data processes only on instructions.",
    objective: "Ensure personnel follow data processing instructions.",
    category: "organizational",
    domain: "Security of Processing",
    ref: "Article 32(4)",
  },
  {
    id: "GDPR-Art32.7",
    name: "Processor Security Requirements",
    description:
      "The processor shall implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk.",
    objective: "Extend security requirements to processors.",
    category: "organizational",
    domain: "Security of Processing",
    ref: "Article 32(1)",
  },
  {
    id: "GDPR-Art32.8",
    name: "Security Documentation",
    description:
      "Document security measures, risk assessments, and testing results to demonstrate compliance.",
    objective: "Maintain records of security compliance.",
    category: "organizational",
    domain: "Security of Processing",
    ref: "Article 32",
  },
  {
    id: "GDPR-Art32.9",
    name: "Access Control Implementation",
    description:
      "Implement technical access controls to limit personal data access to authorized personnel only.",
    objective: "Restrict data access to authorized users.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(b)",
  },
  {
    id: "GDPR-Art32.10",
    name: "Encryption at Rest",
    description: "Implement encryption for personal data stored on systems and storage media.",
    objective: "Protect stored personal data through encryption.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(a)",
  },
  {
    id: "GDPR-Art32.11",
    name: "Encryption in Transit",
    description: "Implement encryption for personal data transmitted over networks.",
    objective: "Protect transmitted personal data through encryption.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(a)",
  },
  {
    id: "GDPR-Art32.12",
    name: "Security Monitoring",
    description:
      "Implement monitoring systems to detect unauthorized access or processing of personal data.",
    objective: "Detect security incidents affecting personal data.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(b)",
  },
  {
    id: "GDPR-Art32.13",
    name: "Vulnerability Management",
    description:
      "Implement vulnerability scanning and remediation processes for systems processing personal data.",
    objective: "Address security vulnerabilities systematically.",
    category: "technical",
    domain: "Security of Processing",
    ref: "Article 32(1)(d)",
  },
  {
    id: "GDPR-Art32.14",
    name: "Incident Response Procedures",
    description:
      "Establish and maintain incident response procedures for personal data security incidents.",
    objective: "Prepare for security incident handling.",
    category: "organizational",
    domain: "Security of Processing",
    ref: "Article 32(1)(c)",
  },
  {
    id: "GDPR-Art33.1",
    name: "Authority Breach Notification",
    description:
      "Notify the supervisory authority within 72 hours of becoming aware of a personal data breach likely to result in risk.",
    objective: "Report qualifying breaches to authorities within deadline.",
    category: "organizational",
    domain: "Breach Notification - Authority",
    ref: "Article 33(1)",
  },
  {
    id: "GDPR-Art33.2",
    name: "Breach Assessment Process",
    description:
      "Establish process to assess breaches and determine if notification thresholds are met.",
    objective: "Evaluate breaches against notification criteria.",
    category: "organizational",
    domain: "Breach Notification - Authority",
    ref: "Article 33(1)",
  },
  {
    id: "GDPR-Art33.3",
    name: "Breach Notification Content",
    description:
      "The notification shall describe the nature of the breach, categories affected, likely consequences, and measures taken.",
    objective: "Provide complete breach information to authorities.",
    category: "organizational",
    domain: "Breach Notification - Authority",
    ref: "Article 33(3)",
  },
  {
    id: "GDPR-Art33.4",
    name: "Breach Documentation",
    description:
      "Document all personal data breaches, comprising facts, effects, and remedial action taken.",
    objective: "Maintain comprehensive breach records.",
    category: "organizational",
    domain: "Breach Notification - Authority",
    ref: "Article 33(5)",
  },
  {
    id: "GDPR-Art33.5",
    name: "Processor Breach Notification",
    description:
      "Require processors to notify controller without undue delay after becoming aware of a personal data breach.",
    objective: "Ensure timely breach notification from processors.",
    category: "organizational",
    domain: "Breach Notification - Authority",
    ref: "Article 33(2)",
  },
  {
    id: "GDPR-Art34.1",
    name: "Data Subject Breach Notification",
    description:
      "When a breach is likely to result in a high risk to rights and freedoms, communicate to the data subject without undue delay.",
    objective: "Notify affected individuals of high-risk breaches.",
    category: "organizational",
    domain: "Breach Notification - Subject",
    ref: "Article 34(1)",
  },
  {
    id: "GDPR-Art34.2",
    name: "Subject Notification Content",
    description:
      "The communication shall describe in clear and plain language the nature of the breach and actions individuals should take.",
    objective: "Provide actionable information to affected individuals.",
    category: "organizational",
    domain: "Breach Notification - Subject",
    ref: "Article 34(2)",
  },
  {
    id: "GDPR-Art34.3",
    name: "Subject Notification Exemptions",
    description:
      "Assess whether exemptions apply: data encrypted, subsequent measures eliminating risk, or disproportionate effort.",
    objective: "Apply notification exemptions appropriately.",
    category: "organizational",
    domain: "Breach Notification - Subject",
    ref: "Article 34(3)",
  },
  {
    id: "GDPR-Art35.1",
    name: "DPIA Threshold Assessment",
    description:
      "Carry out a data protection impact assessment where processing is likely to result in a high risk to the rights and freedoms.",
    objective: "Identify processing requiring DPIA.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(1)",
  },
  {
    id: "GDPR-Art35.2",
    name: "DPIA Content Requirements",
    description:
      "The assessment shall contain a systematic description of operations, necessity assessment, risk assessment, and measures to address risks.",
    objective: "Conduct comprehensive impact assessments.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(7)",
  },
  {
    id: "GDPR-Art35.3",
    name: "DPIA for High-Risk Processing",
    description:
      "A DPIA is required for systematic and extensive profiling, large-scale special category processing, and systematic monitoring of public areas.",
    objective: "Conduct DPIAs for specified high-risk activities.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(3)",
  },
  {
    id: "GDPR-Art35.4",
    name: "DPO Consultation in DPIA",
    description:
      "The controller shall seek the advice of the data protection officer when carrying out a data protection impact assessment.",
    objective: "Involve DPO in impact assessment process.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(2)",
  },
  {
    id: "GDPR-Art35.5",
    name: "DPIA Risk Mitigation",
    description:
      "Where a DPIA indicates high risk, implement measures to mitigate that risk before proceeding with processing.",
    objective: "Address identified risks before processing begins.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(7)(d)",
  },
  {
    id: "GDPR-Art35.6",
    name: "DPIA Review and Update",
    description:
      "Review and update the DPIA where there is a change in the risk represented by processing operations.",
    objective: "Maintain current impact assessments.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(11)",
  },
  {
    id: "GDPR-Art35.7",
    name: "DPIA Methodology",
    description:
      "Establish consistent methodology for conducting DPIAs including risk identification, assessment, and mitigation approaches.",
    objective: "Apply standardized DPIA methodology.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(7)",
  },
  {
    id: "GDPR-Art35.8",
    name: "DPIA Data Subject Input",
    description:
      "Seek the views of data subjects or their representatives on the intended processing where appropriate.",
    objective: "Incorporate data subject perspectives in DPIA.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(9)",
  },
  {
    id: "GDPR-Art35.9",
    name: "DPIA Documentation",
    description:
      "Document DPIA process, findings, decisions, and outcomes for accountability purposes.",
    objective: "Maintain DPIA records for demonstration.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 35(7)",
  },
  {
    id: "GDPR-Art35.10",
    name: "DPIA Prior Consultation Trigger",
    description:
      "Identify when residual risk requires prior consultation with supervisory authority before processing.",
    objective: "Trigger prior consultation when required.",
    category: "organizational",
    domain: "Data Protection Impact Assessment",
    ref: "Article 36(1)",
  },
  {
    id: "GDPR-Art36.1",
    name: "Prior Consultation Process",
    description:
      "Consult the supervisory authority prior to processing where DPIA indicates high risk that cannot be mitigated.",
    objective: "Engage authority when risks cannot be adequately addressed.",
    category: "organizational",
    domain: "Prior Consultation",
    ref: "Article 36(1)",
  },
  {
    id: "GDPR-Art36.2",
    name: "Prior Consultation Information",
    description:
      "Provide all required information to supervisory authority including responsibilities, purposes, safeguards, and DPIA.",
    objective: "Submit complete prior consultation documentation.",
    category: "organizational",
    domain: "Prior Consultation",
    ref: "Article 36(3)",
  },
  {
    id: "GDPR-Art37.1",
    name: "DPO Designation",
    description:
      "Designate a data protection officer where required by processing nature, core activities, or public authority status.",
    objective: "Appoint DPO when mandatory.",
    category: "organizational",
    domain: "Data Protection Officer",
    ref: "Article 37(1)",
  },
  {
    id: "GDPR-Art37.2",
    name: "DPO Qualifications",
    description:
      "Ensure DPO is designated based on professional qualities, expert knowledge of data protection law and practices.",
    objective: "Appoint qualified DPO.",
    category: "organizational",
    domain: "Data Protection Officer",
    ref: "Article 37(5)",
  },
  {
    id: "GDPR-Art38.1",
    name: "DPO Resources",
    description:
      "Provide DPO with resources necessary to carry out tasks, maintain expert knowledge, and access to personal data operations.",
    objective: "Resource DPO adequately for role.",
    category: "organizational",
    domain: "Data Protection Officer",
    ref: "Article 38(2)",
  },
  {
    id: "GDPR-Art38.2",
    name: "DPO Independence",
    description:
      "Ensure DPO does not receive instructions regarding exercise of tasks and is not dismissed for performing duties.",
    objective: "Protect DPO independence.",
    category: "organizational",
    domain: "Data Protection Officer",
    ref: "Article 38(3)",
  },
  {
    id: "GDPR-Art39.1",
    name: "DPO Tasks",
    description:
      "Ensure DPO carries out statutory tasks: informing, monitoring compliance, advising on DPIA, cooperating with authority.",
    objective: "Define and support DPO responsibilities.",
    category: "organizational",
    domain: "Data Protection Officer",
    ref: "Article 39(1)",
  },
  {
    id: "GDPR-Art44.1",
    name: "Transfer Restriction Principle",
    description:
      "Transfer personal data to third countries only where adequate protection is ensured through approved mechanisms.",
    objective: "Control international data transfers.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 44",
  },
  {
    id: "GDPR-Art45.1",
    name: "Adequacy Decision Reliance",
    description:
      "Rely on adequacy decisions for transfers to countries with adequate level of protection recognized by Commission.",
    objective: "Leverage adequacy decisions for lawful transfers.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 45(1)",
  },
  {
    id: "GDPR-Art46.1",
    name: "Appropriate Safeguards for Transfers",
    description:
      "Implement appropriate safeguards for transfers in absence of adequacy decision: SCCs, BCRs, or approved mechanisms.",
    objective: "Apply approved transfer mechanisms.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 46(1)",
  },
  {
    id: "GDPR-Art46.2",
    name: "Standard Contractual Clauses",
    description:
      "Implement Commission-approved standard contractual clauses for international data transfers.",
    objective: "Use SCCs for controlled transfers.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 46(2)(c)",
  },
  {
    id: "GDPR-Art47.1",
    name: "Binding Corporate Rules",
    description:
      "Implement binding corporate rules for intra-group international transfers approved by supervisory authority.",
    objective: "Establish BCRs for group transfers.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 47(1)",
  },
  {
    id: "GDPR-Art49.1",
    name: "Transfer Derogations",
    description:
      "Apply derogations for specific situations: explicit consent, contract necessity, important public interest, vital interests, legal claims.",
    objective: "Use transfer derogations appropriately.",
    category: "organizational",
    domain: "International Transfers",
    ref: "Article 49(1)",
  },
];
