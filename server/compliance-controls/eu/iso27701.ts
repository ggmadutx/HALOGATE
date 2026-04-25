import { ControlDefinition } from "./types";

export const ISO27701_CONTROLS: ControlDefinition[] = [
  // Clause 5: PIMS-specific requirements for ISO 27001
  // 5.2 Context of the organization
  {
    id: "ISO27701-5.2.1",
    name: "Understanding the Organization and Its Context",
    description:
      "The organization shall determine external and internal issues relevant to its purpose that affect its ability to achieve the intended outcomes of its PIMS, including privacy legislation, regulations, and contractual requirements.",
    objective:
      "Ensure the organization understands its privacy context and environment to establish an effective PIMS.",
    category: "organizational",
    domain: "Context of the Organization",
    ref: "Clause 5.2.1",
  },
  {
    id: "ISO27701-5.2.2",
    name: "Understanding Needs and Expectations of Interested Parties",
    description:
      "The organization shall determine interested parties relevant to the PIMS, their requirements including privacy requirements, and which requirements will be addressed through the PIMS.",
    objective:
      "Identify and address stakeholder privacy expectations including data subjects, regulators, and business partners.",
    category: "organizational",
    domain: "Context of the Organization",
    ref: "Clause 5.2.2",
  },
  {
    id: "ISO27701-5.2.3",
    name: "Determining the Scope of the PIMS",
    description:
      "The organization shall determine the boundaries and applicability of the PIMS including types of PII processed, processing activities, and organizational functions covered.",
    objective: "Define clear boundaries for the privacy information management system scope.",
    category: "organizational",
    domain: "Context of the Organization",
    ref: "Clause 5.2.3",
  },
  {
    id: "ISO27701-5.2.4",
    name: "Privacy Information Management System",
    description:
      "The organization shall establish, implement, maintain, and continually improve a PIMS including the processes needed and their interactions for PII protection.",
    objective:
      "Establish a comprehensive system for managing privacy information throughout the organization.",
    category: "organizational",
    domain: "Context of the Organization",
    ref: "Clause 5.2.4",
  },

  // 5.3 Leadership
  {
    id: "ISO27701-5.3.1",
    name: "Leadership and Commitment for PIMS",
    description:
      "Top management shall demonstrate leadership and commitment to the PIMS by ensuring privacy policy and objectives are established, integrating PIMS requirements into business processes, and ensuring resources are available.",
    objective:
      "Ensure executive leadership actively supports and drives privacy management initiatives.",
    category: "organizational",
    domain: "Leadership",
    ref: "Clause 5.3.1",
  },
  {
    id: "ISO27701-5.3.2",
    name: "Privacy Policy Establishment",
    description:
      "Top management shall establish a privacy policy appropriate to the organization's purpose, providing a framework for setting privacy objectives and including commitments to satisfy applicable privacy requirements.",
    objective: "Define organizational privacy commitments and direction through formal policy.",
    category: "organizational",
    domain: "Leadership",
    ref: "Clause 5.3.2",
  },
  {
    id: "ISO27701-5.3.3",
    name: "Organizational Roles, Responsibilities and Authorities",
    description:
      "Top management shall ensure responsibilities and authorities for roles relevant to privacy are assigned and communicated, including appointment of a Data Protection Officer where required.",
    objective: "Establish clear accountability for privacy management across the organization.",
    category: "organizational",
    domain: "Leadership",
    ref: "Clause 5.3.3",
  },

  // 5.4 Planning
  {
    id: "ISO27701-5.4.1",
    name: "Actions to Address Privacy Risks and Opportunities",
    description:
      "The organization shall determine risks and opportunities related to PII processing that need to be addressed to ensure the PIMS achieves intended outcomes and prevents undesired effects.",
    objective: "Proactively identify and manage privacy risks and opportunities.",
    category: "organizational",
    domain: "Planning",
    ref: "Clause 5.4.1",
  },
  {
    id: "ISO27701-5.4.2",
    name: "Privacy Objectives and Planning",
    description:
      "The organization shall establish privacy objectives at relevant functions and levels, which are consistent with privacy policy, measurable, and take into account applicable privacy requirements.",
    objective:
      "Set measurable privacy goals that align with organizational strategy and compliance requirements.",
    category: "organizational",
    domain: "Planning",
    ref: "Clause 5.4.2",
  },

  // 5.5 Support
  {
    id: "ISO27701-5.5.1",
    name: "Resources for PIMS",
    description:
      "The organization shall determine and provide the resources needed for the establishment, implementation, maintenance, and continual improvement of the PIMS.",
    objective: "Ensure adequate resources are allocated to support effective privacy management.",
    category: "organizational",
    domain: "Support",
    ref: "Clause 5.5.1",
  },
  {
    id: "ISO27701-5.5.2",
    name: "Privacy Competence",
    description:
      "The organization shall determine necessary competence of persons doing work under its control that affects privacy, ensure these persons are competent through education, training, or experience.",
    objective: "Develop and maintain staff competency in privacy protection practices.",
    category: "organizational",
    domain: "Support",
    ref: "Clause 5.5.2",
  },
  {
    id: "ISO27701-5.5.3",
    name: "Privacy Awareness",
    description:
      "Persons doing work under the organization's control shall be aware of the privacy policy, their contribution to PIMS effectiveness, and implications of not conforming with PIMS requirements.",
    objective: "Foster organization-wide awareness of privacy responsibilities and obligations.",
    category: "organizational",
    domain: "Support",
    ref: "Clause 5.5.3",
  },
  {
    id: "ISO27701-5.5.4",
    name: "Communication",
    description:
      "The organization shall determine internal and external communications relevant to the PIMS including what to communicate, when, with whom, and how, particularly regarding privacy incidents.",
    objective: "Establish effective privacy communication channels internally and externally.",
    category: "organizational",
    domain: "Support",
    ref: "Clause 5.5.4",
  },
  {
    id: "ISO27701-5.5.5",
    name: "Documented Information",
    description:
      "The organization's PIMS shall include documented information required by ISO 27701 and determined as necessary for PIMS effectiveness, including privacy policies, procedures, and records.",
    objective: "Maintain comprehensive documentation supporting the privacy management system.",
    category: "organizational",
    domain: "Support",
    ref: "Clause 5.5.5",
  },

  // 5.6 Operation
  {
    id: "ISO27701-5.6.1",
    name: "Operational Planning and Control",
    description:
      "The organization shall plan, implement, and control processes needed to meet PIMS requirements, including privacy impact assessments, by establishing criteria for processes and implementing control.",
    objective: "Ensure privacy requirements are effectively implemented in operational processes.",
    category: "organizational",
    domain: "Operation",
    ref: "Clause 5.6.1",
  },
  {
    id: "ISO27701-5.6.2",
    name: "Privacy Risk Assessment",
    description:
      "The organization shall perform privacy risk assessments at planned intervals or when significant changes are proposed, applying the risk assessment process and retaining documented information.",
    objective: "Systematically identify and evaluate privacy risks to PII and data subjects.",
    category: "organizational",
    domain: "Operation",
    ref: "Clause 5.6.2",
  },
  {
    id: "ISO27701-5.6.3",
    name: "Privacy Risk Treatment",
    description:
      "The organization shall implement a privacy risk treatment plan and retain documented information of the results, including selected treatment options and implemented controls.",
    objective: "Address identified privacy risks through appropriate treatment measures.",
    category: "organizational",
    domain: "Operation",
    ref: "Clause 5.6.3",
  },

  // 5.7 Performance Evaluation
  {
    id: "ISO27701-5.7.1",
    name: "Monitoring, Measurement, Analysis and Evaluation",
    description:
      "The organization shall determine what needs to be monitored and measured regarding privacy performance, methods for monitoring and measurement, and when results shall be analyzed.",
    objective: "Track and evaluate privacy management system performance through defined metrics.",
    category: "organizational",
    domain: "Performance Evaluation",
    ref: "Clause 5.7.1",
  },
  {
    id: "ISO27701-5.7.2",
    name: "Internal Audit for PIMS",
    description:
      "The organization shall conduct internal audits at planned intervals to provide information on whether the PIMS conforms to requirements and is effectively implemented and maintained.",
    objective: "Verify PIMS effectiveness and compliance through regular internal audits.",
    category: "organizational",
    domain: "Performance Evaluation",
    ref: "Clause 5.7.2",
  },
  {
    id: "ISO27701-5.7.3",
    name: "Management Review",
    description:
      "Top management shall review the organization's PIMS at planned intervals to ensure its continuing suitability, adequacy, and effectiveness, considering audit results and privacy performance.",
    objective: "Ensure ongoing executive oversight and continuous improvement of the PIMS.",
    category: "organizational",
    domain: "Performance Evaluation",
    ref: "Clause 5.7.3",
  },

  // 5.8 Improvement
  {
    id: "ISO27701-5.8.1",
    name: "Nonconformity and Corrective Action",
    description:
      "When a privacy nonconformity occurs, the organization shall react to it, take action to control and correct it, deal with consequences, and evaluate the need for corrective action.",
    objective:
      "Address privacy incidents and nonconformities through systematic corrective action.",
    category: "organizational",
    domain: "Improvement",
    ref: "Clause 5.8.1",
  },
  {
    id: "ISO27701-5.8.2",
    name: "Continual Improvement",
    description:
      "The organization shall continually improve the suitability, adequacy, and effectiveness of the PIMS through policy review, objective achievement, and incorporation of lessons learned.",
    objective: "Drive ongoing enhancement of privacy management practices and controls.",
    category: "organizational",
    domain: "Improvement",
    ref: "Clause 5.8.2",
  },

  // Clause 6: PII Controller Guidance
  {
    id: "ISO27701-6.2.1",
    name: "Conditions for Collection and Processing",
    description:
      "PII controllers shall identify and document the legal basis for PII processing, ensuring processing is limited to identified lawful purposes with documented justification.",
    objective: "Establish and maintain lawful basis for all PII processing activities.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.2.1",
  },
  {
    id: "ISO27701-6.3.1",
    name: "Purpose Identification and Documentation",
    description:
      "The organization shall identify and document the specific purposes for which PII is processed, ensuring purposes are explicit and legitimate.",
    objective: "Clearly define and record the purposes for all PII processing operations.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.3.1",
  },
  {
    id: "ISO27701-6.3.2",
    name: "Purpose Limitation",
    description:
      "The organization shall ensure PII is not processed for purposes other than those identified, unless further processing is compatible with original purposes.",
    objective: "Restrict PII use to specified, legitimate purposes preventing scope creep.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.3.2",
  },
  {
    id: "ISO27701-6.4.1",
    name: "Collection Limitation",
    description:
      "The organization shall limit the collection of PII to what is necessary in relation to the identified purposes, implementing data minimization principles.",
    objective: "Minimize PII collection to only what is necessary for stated purposes.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.4.1",
  },
  {
    id: "ISO27701-6.5.1",
    name: "PII Retention and Disposal",
    description:
      "The organization shall not retain PII longer than necessary for the identified purposes, implementing retention schedules and secure disposal procedures.",
    objective: "Manage PII lifecycle through defined retention and secure disposal practices.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.5.1",
  },
  {
    id: "ISO27701-6.6.1",
    name: "Data Subject Rights Processes",
    description:
      "The organization shall implement processes to respond to data subject requests including access, rectification, erasure, restriction, and data portability within required timeframes.",
    objective: "Enable data subjects to exercise their privacy rights effectively.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.6.1",
  },
  {
    id: "ISO27701-6.7.1",
    name: "Privacy Notice and Transparency",
    description:
      "The organization shall provide clear and accessible information to data subjects about PII processing including purposes, legal basis, recipients, and data subject rights.",
    objective:
      "Maintain transparency about PII processing practices through effective privacy notices.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.7.1",
  },
  {
    id: "ISO27701-6.8.1",
    name: "Consent Management",
    description:
      "Where consent is the legal basis for processing, the organization shall obtain valid consent that is freely given, specific, informed, and unambiguous with documented evidence.",
    objective: "Implement robust consent mechanisms that meet regulatory requirements.",
    category: "organizational",
    domain: "PII Controller Guidance",
    ref: "Clause 6.8.1",
  },

  // Clause 7: PII Processor Guidance
  {
    id: "ISO27701-7.2.1",
    name: "Customer Agreement Compliance",
    description:
      "The PII processor shall ensure that PII is processed only in accordance with documented instructions from the customer and applicable legal requirements.",
    objective: "Process PII strictly according to controller instructions and agreements.",
    category: "organizational",
    domain: "PII Processor Guidance",
    ref: "Clause 7.2.1",
  },
  {
    id: "ISO27701-7.2.2",
    name: "Processing Purpose Restrictions",
    description:
      "The PII processor shall ensure that PII processed on behalf of a customer is not processed for any purpose other than as documented in the customer's instructions.",
    objective: "Prevent unauthorized processing beyond agreed-upon purposes.",
    category: "organizational",
    domain: "PII Processor Guidance",
    ref: "Clause 7.2.2",
  },
  {
    id: "ISO27701-7.3.1",
    name: "Sub-Processor Authorization",
    description:
      "The PII processor shall not engage another processor without prior written authorization from the customer, ensuring sub-processors meet equivalent data protection obligations.",
    objective:
      "Control sub-processor engagement with proper authorization and contractual safeguards.",
    category: "organizational",
    domain: "PII Processor Guidance",
    ref: "Clause 7.3.1",
  },
  {
    id: "ISO27701-7.4.1",
    name: "Processor Return and Deletion",
    description:
      "The PII processor shall provide the ability to return and/or delete PII upon termination of the contract, following customer instructions and applicable requirements.",
    objective: "Ensure proper handling of PII at the end of processing relationships.",
    category: "technical",
    domain: "PII Processor Guidance",
    ref: "Clause 7.4.1",
  },
  {
    id: "ISO27701-7.5.1",
    name: "Cross-Border Transfer Controls",
    description:
      "The PII processor shall inform the customer of the basis for international PII transfers and provide appropriate safeguards as required.",
    objective:
      "Manage international data transfers with appropriate legal mechanisms and safeguards.",
    category: "organizational",
    domain: "PII Processor Guidance",
    ref: "Clause 7.5.1",
  },

  // Annex A: Controller Controls (A.7.2 - A.7.5)
  // A.7.2 Conditions for Collection and Processing
  {
    id: "ISO27701-A.7.2.1",
    name: "Identify and Document Purpose",
    description:
      "Implement controls to identify and document the specific purposes for which the PII is collected, ensuring documented purposes are available before collection.",
    objective: "Establish clear documentation of processing purposes prior to PII collection.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.1",
  },
  {
    id: "ISO27701-A.7.2.2",
    name: "Identify Lawful Basis",
    description:
      "Implement controls to determine, document, and comply with the relevant lawful basis for PII processing, including legal obligations and legitimate interests assessment.",
    objective: "Ensure all processing activities have a documented lawful basis.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.2",
  },
  {
    id: "ISO27701-A.7.2.3",
    name: "Determine When and How Consent Obtained",
    description:
      "Implement controls to determine when consent is required for PII processing and obtain valid consent with appropriate mechanisms for withdrawal.",
    objective: "Manage consent lifecycle from collection through withdrawal.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.3",
  },
  {
    id: "ISO27701-A.7.2.4",
    name: "Obtain and Record Consent",
    description:
      "Implement technical and organizational controls to obtain, record, and maintain consent records demonstrating valid consent was obtained.",
    objective: "Create auditable evidence of consent for all consent-based processing.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.4",
  },
  {
    id: "ISO27701-A.7.2.5",
    name: "Privacy Impact Assessment",
    description:
      "Implement controls to conduct privacy impact assessments for new or significantly changed PII processing activities, particularly high-risk processing.",
    objective:
      "Systematically evaluate privacy risks before implementing new processing activities.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.5",
  },
  {
    id: "ISO27701-A.7.2.6",
    name: "Contracts with PII Processors",
    description:
      "Implement controls to ensure contracts with PII processors include appropriate data protection obligations and processing instructions.",
    objective: "Establish binding contractual requirements for all processor relationships.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.6",
  },
  {
    id: "ISO27701-A.7.2.7",
    name: "Joint PII Controller",
    description:
      "Implement controls to determine and document respective roles and responsibilities when two or more controllers jointly determine PII processing purposes.",
    objective:
      "Clarify accountability when multiple controllers share processing responsibilities.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.7",
  },
  {
    id: "ISO27701-A.7.2.8",
    name: "Records Related to Processing PII",
    description:
      "Implement controls to maintain records of processing activities including purposes, data categories, recipients, transfers, and retention periods.",
    objective: "Maintain comprehensive records of processing activities for accountability.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.2.8",
  },

  // A.7.3 Obligations to PII Principals
  {
    id: "ISO27701-A.7.3.1",
    name: "Determining and Fulfilling Obligations",
    description:
      "Implement controls to determine and fulfill obligations to PII principals under applicable legislation, including providing required information and honoring requests.",
    objective: "Meet all regulatory and legal obligations to data subjects.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.1",
  },
  {
    id: "ISO27701-A.7.3.2",
    name: "Determining Information for PII Principals",
    description:
      "Implement controls to determine what information to provide to PII principals about processing, including transparent and accessible privacy notices.",
    objective: "Provide clear and complete information to data subjects about PII processing.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.2",
  },
  {
    id: "ISO27701-A.7.3.3",
    name: "Providing Information to PII Principals",
    description:
      "Implement controls to provide required information to PII principals in clear, accessible language at appropriate times during the data lifecycle.",
    objective: "Deliver privacy information effectively and in a timely manner.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.3",
  },
  {
    id: "ISO27701-A.7.3.4",
    name: "Provide Mechanism to Modify or Withdraw Consent",
    description:
      "Implement controls enabling PII principals to modify or withdraw consent easily, with clear processes and no detriment to the individual.",
    objective: "Enable easy consent management by data subjects.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.4",
  },
  {
    id: "ISO27701-A.7.3.5",
    name: "Provide Mechanism to Object to Processing",
    description:
      "Implement controls enabling PII principals to object to PII processing with clear procedures for handling objections.",
    objective: "Provide accessible mechanisms for data subjects to object to processing.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.5",
  },
  {
    id: "ISO27701-A.7.3.6",
    name: "Access, Correction and Erasure",
    description:
      "Implement controls enabling PII principals to access their PII, request corrections to inaccurate data, and request erasure where applicable.",
    objective: "Fulfill data subject access, rectification, and erasure rights.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.6",
  },
  {
    id: "ISO27701-A.7.3.7",
    name: "PII Principals' Obligations",
    description:
      "Implement controls to inform PII principals of their obligations regarding provision of accurate and complete PII where required.",
    objective: "Communicate data subject responsibilities for data accuracy.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.7",
  },
  {
    id: "ISO27701-A.7.3.8",
    name: "Automated Decision-Making",
    description:
      "Implement controls to identify automated decision-making processes, provide information to PII principals, and enable objection and human intervention.",
    objective: "Manage automated processing with appropriate transparency and safeguards.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.3.8",
  },

  // A.7.4 Privacy by Design and Default
  {
    id: "ISO27701-A.7.4.1",
    name: "Limit Collection",
    description:
      "Implement controls to limit PII collection to what is necessary and proportionate for the identified processing purposes.",
    objective: "Apply data minimization at the point of collection.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.1",
  },
  {
    id: "ISO27701-A.7.4.2",
    name: "Limit Processing",
    description:
      "Implement controls to limit PII processing to what is adequate, relevant, and necessary for identified purposes.",
    objective: "Ensure processing activities adhere to minimization principles.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.2",
  },
  {
    id: "ISO27701-A.7.4.3",
    name: "Accuracy and Quality",
    description:
      "Implement controls to ensure PII is accurate and up-to-date, with processes for validation and correction.",
    objective: "Maintain data quality and accuracy throughout the data lifecycle.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.3",
  },
  {
    id: "ISO27701-A.7.4.4",
    name: "PII Minimization Objectives",
    description:
      "Implement controls to define and document PII minimization objectives including collection, storage, and access limitations.",
    objective: "Establish measurable objectives for data minimization practices.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.4",
  },
  {
    id: "ISO27701-A.7.4.5",
    name: "PII De-identification and Deletion",
    description:
      "Implement controls to de-identify or delete PII when it is no longer needed for identified purposes or upon reaching retention limits.",
    objective:
      "Apply appropriate data lifecycle management through de-identification and deletion.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.5",
  },
  {
    id: "ISO27701-A.7.4.6",
    name: "Temporary Files",
    description:
      "Implement controls to ensure temporary files containing PII are disposed of within a specified period in accordance with documented procedures.",
    objective: "Manage temporary data storage with appropriate controls and timely disposal.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.6",
  },
  {
    id: "ISO27701-A.7.4.7",
    name: "Retention",
    description:
      "Implement controls to not retain PII longer than necessary for identified purposes, with documented retention periods and disposal procedures.",
    objective: "Enforce retention limits through systematic lifecycle management.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.7",
  },
  {
    id: "ISO27701-A.7.4.8",
    name: "Disposal",
    description:
      "Implement controls to securely dispose of or anonymize PII that is no longer required, using appropriate methods for the sensitivity of the data.",
    objective: "Ensure secure and irreversible disposal of PII no longer needed.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.8",
  },
  {
    id: "ISO27701-A.7.4.9",
    name: "PII Transmission Controls",
    description:
      "Implement controls to protect PII during transmission including encryption and secure protocols appropriate to the sensitivity of data.",
    objective: "Secure PII in transit through appropriate technical safeguards.",
    category: "technical",
    domain: "Annex A - Controller Controls",
    ref: "A.7.4.9",
  },

  // A.7.5 PII Sharing, Transfer, and Disclosure
  {
    id: "ISO27701-A.7.5.1",
    name: "Identify Basis for PII Transfer",
    description:
      "Implement controls to identify and document the legal and contractual basis for transferring PII to third parties or across jurisdictions.",
    objective: "Establish legitimate basis for all PII transfers and disclosures.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.5.1",
  },
  {
    id: "ISO27701-A.7.5.2",
    name: "Countries and Organizations to Which PII Can Be Transferred",
    description:
      "Implement controls to identify and document countries and organizations to which PII may be transferred, with appropriate adequacy assessments.",
    objective: "Control and document authorized destinations for PII transfers.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.5.2",
  },
  {
    id: "ISO27701-A.7.5.3",
    name: "Records of PII Disclosure to Third Parties",
    description:
      "Implement controls to maintain records of PII disclosures to third parties including recipient identity, date, and data categories disclosed.",
    objective: "Maintain audit trail of all third-party PII disclosures.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.5.3",
  },
  {
    id: "ISO27701-A.7.5.4",
    name: "Notification of PII Disclosure Requests",
    description:
      "Implement controls to notify PII principals of legally mandated disclosures where permitted and to document such disclosures appropriately.",
    objective: "Maintain transparency about legal disclosure requirements.",
    category: "organizational",
    domain: "Annex A - Controller Controls",
    ref: "A.7.5.4",
  },

  // Annex B: Processor Controls (B.8.2 - B.8.5)
  // B.8.2 Conditions for Collection and Processing
  {
    id: "ISO27701-B.8.2.1",
    name: "Customer Agreement",
    description:
      "Implement controls to ensure PII processing is governed by a documented agreement specifying the subject matter, nature, purposes, and obligations of processing.",
    objective: "Establish clear contractual frameworks for all processing relationships.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.1",
  },
  {
    id: "ISO27701-B.8.2.2",
    name: "Organization's Purposes",
    description:
      "Implement controls to ensure PII obtained for processing on behalf of a customer is not processed for the organization's own purposes without authorization.",
    objective: "Prevent unauthorized use of customer PII for processor's own purposes.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.2",
  },
  {
    id: "ISO27701-B.8.2.3",
    name: "Marketing and Advertising Use",
    description:
      "Implement controls to ensure PII is not used for marketing or advertising purposes without obtaining appropriate authorization from the customer.",
    objective: "Restrict marketing use of PII to authorized activities only.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.3",
  },
  {
    id: "ISO27701-B.8.2.4",
    name: "Infringing Instruction",
    description:
      "Implement controls to identify and respond to customer instructions that may infringe applicable legislation, notifying the customer appropriately.",
    objective: "Detect and address potentially unlawful processing instructions.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.4",
  },
  {
    id: "ISO27701-B.8.2.5",
    name: "Customer Obligations",
    description:
      "Implement controls to inform and assist customers in meeting their obligations including legal basis, data subject rights, and breach notification.",
    objective: "Support controller compliance through processor assistance and transparency.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.5",
  },
  {
    id: "ISO27701-B.8.2.6",
    name: "Records Related to Processing PII",
    description:
      "Implement controls to maintain and make available records demonstrating compliance with processing obligations and customer instructions.",
    objective: "Provide accountability through comprehensive processing records.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.2.6",
  },

  // B.8.3 Obligations to PII Principals
  {
    id: "ISO27701-B.8.3.1",
    name: "Obligations to PII Principals",
    description:
      "Implement controls to assist the customer in fulfilling obligations to PII principals including handling data subject requests and providing required information.",
    objective: "Enable controller to meet data subject obligations through processor support.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.3.1",
  },

  // B.8.4 Privacy by Design and Default for Processors
  {
    id: "ISO27701-B.8.4.1",
    name: "Temporary Files",
    description:
      "Implement controls to ensure temporary files created during processing are managed securely and disposed of in accordance with documented procedures.",
    objective: "Apply appropriate controls to temporary processing data.",
    category: "technical",
    domain: "Annex B - Processor Controls",
    ref: "B.8.4.1",
  },
  {
    id: "ISO27701-B.8.4.2",
    name: "Return, Transfer or Disposal of PII",
    description:
      "Implement controls to return, transfer, or securely dispose of PII at the end of the contract according to customer instructions and applicable requirements.",
    objective: "Ensure proper data handling at contract termination.",
    category: "technical",
    domain: "Annex B - Processor Controls",
    ref: "B.8.4.2",
  },
  {
    id: "ISO27701-B.8.4.3",
    name: "PII Transmission Controls",
    description:
      "Implement controls to protect PII during transmission using encryption and secure protocols appropriate to the sensitivity of data being processed.",
    objective: "Secure PII in transit during processing operations.",
    category: "technical",
    domain: "Annex B - Processor Controls",
    ref: "B.8.4.3",
  },

  // B.8.5 PII Sharing, Transfer, and Disclosure for Processors
  {
    id: "ISO27701-B.8.5.1",
    name: "Basis for PII Transfer Between Jurisdictions",
    description:
      "Implement controls to inform the customer about the basis for cross-border transfers and obtain authorization before transferring PII to another jurisdiction.",
    objective: "Manage international transfers with customer awareness and authorization.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.1",
  },
  {
    id: "ISO27701-B.8.5.2",
    name: "Countries and Organizations to Which PII Can Be Transferred",
    description:
      "Implement controls to specify countries and organizations to which PII may be transferred and obtain customer authorization for such transfers.",
    objective: "Control international transfer destinations with appropriate authorization.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.2",
  },
  {
    id: "ISO27701-B.8.5.3",
    name: "Records of PII Disclosure to Third Parties",
    description:
      "Implement controls to maintain records of PII disclosures to third parties and provide such records to the customer upon request.",
    objective: "Maintain transparency about third-party disclosures.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.3",
  },
  {
    id: "ISO27701-B.8.5.4",
    name: "Notification of PII Disclosure Requests",
    description:
      "Implement controls to notify the customer of any legally mandated disclosure of PII before disclosure unless prohibited by law.",
    objective: "Keep controllers informed about legal disclosure requirements.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.4",
  },
  {
    id: "ISO27701-B.8.5.5",
    name: "Legally Binding PII Disclosures",
    description:
      "Implement controls to manage responses to legally binding requests for PII disclosure, documenting requests and responses appropriately.",
    objective: "Handle legal disclosure requests with appropriate process and documentation.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.5",
  },
  {
    id: "ISO27701-B.8.5.6",
    name: "Disclosure of Sub-Contractors",
    description:
      "Implement controls to disclose any use of sub-contractors for PII processing to the customer before engaging the sub-contractor.",
    objective: "Maintain transparency about sub-processor relationships.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.6",
  },
  {
    id: "ISO27701-B.8.5.7",
    name: "Engagement of Sub-Contractor",
    description:
      "Implement controls to only engage sub-contractors for PII processing with appropriate authorization and contractual obligations equivalent to those imposed on the processor.",
    objective: "Ensure sub-processor relationships include appropriate privacy safeguards.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.7",
  },
  {
    id: "ISO27701-B.8.5.8",
    name: "Change of Sub-Contractor",
    description:
      "Implement controls to inform the customer in advance of intended changes concerning addition or replacement of sub-contractors processing PII.",
    objective: "Provide notice and opportunity to object to sub-processor changes.",
    category: "organizational",
    domain: "Annex B - Processor Controls",
    ref: "B.8.5.8",
  },
];
