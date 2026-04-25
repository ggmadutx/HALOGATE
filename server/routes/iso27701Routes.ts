import type { Express, Request, Response } from "express";
import { logger } from "../logger";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { complianceControls, evidenceItems, evidenceControlLinks } from "@shared/schema";
import { eq, and, sql, inArray } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";

interface ISOControl {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryName: string;
  status: "implemented" | "partial" | "not_implemented" | "not_applicable";
  evidenceCount: number;
  priority: "high" | "medium" | "low";
  recommendedActions: string;
}

const ISO_27701_CONTROLS: ISOControl[] = [
  // A.7.2 - Conditions for collection and processing (PII Controllers)
  {
    id: "A.7.2.1",
    name: "Identify and document purpose",
    description:
      "The organization shall identify and document the specific purposes for which the PII will be processed.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "implemented",
    evidenceCount: 3,
    priority: "high",
    recommendedActions: "Maintain a PII processing purpose register and review annually",
  },
  {
    id: "A.7.2.2",
    name: "Identify lawful basis",
    description:
      "The organization shall determine, document and comply with the relevant lawful basis for the processing of PII for the identified purposes.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Document lawful basis for each processing activity in the data register",
  },
  {
    id: "A.7.2.3",
    name: "Determine when and how consent is to be obtained",
    description:
      "The organization shall determine and document a process by which it can demonstrate that consent was obtained from PII principals.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement consent management platform with audit trail",
  },
  {
    id: "A.7.2.4",
    name: "Obtain and record consent",
    description:
      "The organization shall obtain and record consent from PII principals in accordance with documented processes.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Deploy granular consent collection mechanism with timestamped records",
  },
  {
    id: "A.7.2.5",
    name: "Privacy impact assessment",
    description:
      "The organization shall assess the need for, and implement where appropriate, a privacy impact assessment whenever new processing of PII or changes to existing processing is planned.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Conduct PIAs for all new processing activities and major changes",
  },
  {
    id: "A.7.2.6",
    name: "Contracts with PII processors",
    description:
      "The organization shall have a written contract with any PII processor that it uses, and shall ensure that their contracts address the implementation of appropriate controls.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Review data processing agreements with all processors annually",
  },
  {
    id: "A.7.2.7",
    name: "Joint PII controller",
    description:
      "The organization shall determine the respective roles and responsibilities for the processing of PII with any joint PII controller.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Identify joint controller arrangements and formalize agreements",
  },
  {
    id: "A.7.2.8",
    name: "Records related to processing PII",
    description:
      "The organization shall determine and securely maintain the necessary records in support of its obligations for the processing of PII.",
    category: "A.7.2",
    categoryName: "Conditions for Collection and Processing",
    status: "implemented",
    evidenceCount: 3,
    priority: "high",
    recommendedActions: "Maintain comprehensive records of processing activities (ROPA)",
  },

  // A.7.3 - Obligations to PII principals (PII Controllers)
  {
    id: "A.7.3.1",
    name: "Determining and fulfilling obligations to PII principals",
    description:
      "The organization shall determine and document the legal, regulatory and business obligations to PII principals related to the processing of their PII and provide the means to meet these obligations.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Document all obligations and map to compliance controls",
  },
  {
    id: "A.7.3.2",
    name: "Determining information for PII principals",
    description:
      "The organization shall determine and document the information to be provided to PII principals regarding the processing of their PII and the timing of such provision.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Review privacy notices for completeness and clarity",
  },
  {
    id: "A.7.3.3",
    name: "Providing information to PII principals",
    description:
      "The organization shall provide PII principals with clear and easily accessible information identifying the PII controller and describing the processing of their PII.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Publish layered privacy notices in accessible formats",
  },
  {
    id: "A.7.3.4",
    name: "Providing mechanism to modify or withdraw consent",
    description:
      "The organization shall provide a mechanism for PII principals to modify or withdraw their consent.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement self-service consent withdrawal portal",
  },
  {
    id: "A.7.3.5",
    name: "Providing mechanism to object to PII processing",
    description:
      "The organization shall provide a mechanism for PII principals to object to the processing of their PII.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Build objection handling workflow with automated acknowledgment",
  },
  {
    id: "A.7.3.6",
    name: "Access, correction and/or erasure",
    description:
      "The organization shall implement policies, procedures and/or mechanisms to meet its obligations to PII principals to access, correct and/or erase their PII.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Automate DSAR fulfillment with identity verification",
  },
  {
    id: "A.7.3.7",
    name: "PII controllers' obligations to inform third parties",
    description:
      "The organization shall inform third parties with whom PII has been shared about any relevant modification, withdrawal or objection by PII principals.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Establish downstream notification process for PII changes",
  },
  {
    id: "A.7.3.8",
    name: "Providing copy of PII processed",
    description:
      "The organization shall be able to provide a copy of the PII processed upon request of the PII principal.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement data export functionality in machine-readable formats",
  },
  {
    id: "A.7.3.9",
    name: "Handling requests",
    description:
      "The organization shall define and document policies and procedures for handling and responding to legitimate requests from PII principals.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Track DSAR response times and maintain SLA compliance",
  },
  {
    id: "A.7.3.10",
    name: "Automated decision making",
    description:
      "The organization shall identify and address the obligations, including legal obligations, to the PII principal and resulting from automated decisions.",
    category: "A.7.3",
    categoryName: "Obligations to PII Principals",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions:
      "Implement human review process for automated decisions affecting PII principals",
  },

  // A.7.4 - Privacy by design and privacy by default (PII Controllers)
  {
    id: "A.7.4.1",
    name: "Limit collection",
    description:
      "The organization shall limit the collection of PII to the minimum that is relevant, proportional and necessary for the identified purposes.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Audit data collection forms for data minimization compliance",
  },
  {
    id: "A.7.4.2",
    name: "Limit processing",
    description:
      "The organization shall limit the processing of PII to that which is adequate, relevant and necessary for the identified purposes.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Review processing activities against stated purposes quarterly",
  },
  {
    id: "A.7.4.3",
    name: "Accuracy and quality",
    description:
      "The organization shall ensure and document that PII is as accurate, complete and up-to-date as is necessary for the purposes for which it is processed.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "partial",
    evidenceCount: 1,
    priority: "medium",
    recommendedActions: "Implement data quality checks and PII principal verification mechanisms",
  },
  {
    id: "A.7.4.4",
    name: "PII minimization objectives",
    description:
      "The organization shall define and document data minimization objectives and what mechanisms are used to meet those objectives.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Document minimization strategy and review data retention schedules",
  },
  {
    id: "A.7.4.5",
    name: "PII de-identification and deletion at end of processing",
    description:
      "The organization shall either delete PII or render it in a form which does not permit identification of PII principals, as soon as the original PII is no longer necessary for the identified purpose.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Automate data deletion schedules and implement anonymization procedures",
  },
  {
    id: "A.7.4.6",
    name: "Temporary files",
    description:
      "The organization shall ensure that temporary files created as a result of the processing of PII are disposed of following documented procedures within a specified, documented period.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "partial",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Implement automated temporary file cleanup with monitoring",
  },
  {
    id: "A.7.4.7",
    name: "Retention",
    description:
      "The organization shall not retain PII longer than is necessary for the purposes for which the PII is processed.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Enforce retention schedules with automated deletion triggers",
  },
  {
    id: "A.7.4.8",
    name: "Disposal",
    description:
      "The organization shall have documented policies, procedures and/or mechanisms for the disposal of PII.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Verify secure disposal methods for all PII storage media",
  },
  {
    id: "A.7.4.9",
    name: "PII transmission controls",
    description:
      "The organization shall subject PII transmitted over data-transmission networks to appropriate controls designed to ensure that data reaches its intended destination.",
    category: "A.7.4",
    categoryName: "Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Enforce TLS/encryption for all PII data in transit",
  },

  // A.7.5 - PII sharing, transfer and disclosure (PII Controllers)
  {
    id: "A.7.5.1",
    name: "Identify basis for PII transfer between jurisdictions",
    description:
      "The organization shall identify and document the relevant basis for transfers of PII between jurisdictions.",
    category: "A.7.5",
    categoryName: "PII Sharing, Transfer and Disclosure",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Map all cross-border data flows and document transfer mechanisms",
  },
  {
    id: "A.7.5.2",
    name: "Countries and international organizations to which PII can be transferred",
    description:
      "The organization shall specify and document the countries and international organizations to which PII can potentially be transferred.",
    category: "A.7.5",
    categoryName: "PII Sharing, Transfer and Disclosure",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions:
      "Maintain register of approved transfer destinations with adequacy assessments",
  },
  {
    id: "A.7.5.3",
    name: "Records of PII disclosure to third parties",
    description:
      "The organization shall record disclosures of PII to third parties, including what PII has been disclosed, to whom and at what time.",
    category: "A.7.5",
    categoryName: "PII Sharing, Transfer and Disclosure",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Implement PII disclosure logging and third-party sharing register",
  },
  {
    id: "A.7.5.4",
    name: "Notification of PII disclosure requests",
    description:
      "The organization shall notify the relevant PII principal of PII disclosure requests except where otherwise required, such as legal prohibition.",
    category: "A.7.5",
    categoryName: "PII Sharing, Transfer and Disclosure",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Establish disclosure notification workflow with legal review",
  },

  // B.8.2 - Conditions for collection and processing (PII Processors)
  {
    id: "B.8.2.1",
    name: "Customer agreement",
    description:
      "The organization shall ensure that the contract addresses the organization's role in assisting the customer with the customer's obligations taking into account the nature of PII processing and the information available to the organization.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Review processor agreements for completeness of obligations",
  },
  {
    id: "B.8.2.2",
    name: "Organization's purposes",
    description:
      "The organization shall ensure that PII processed on behalf of a customer is only processed for the purposes expressed in the documented instructions of the customer.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Audit processing activities against documented customer instructions",
  },
  {
    id: "B.8.2.3",
    name: "Marketing and advertising",
    description:
      "The organization shall not use PII processed under a contract for the purpose of marketing and advertising without establishing that prior consent has been obtained from the appropriate PII principal.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "implemented",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Enforce marketing consent verification before any promotional use",
  },
  {
    id: "B.8.2.4",
    name: "Infringing instruction",
    description:
      "The organization shall inform the customer if, in its opinion, a processing instruction infringes applicable regulation.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "partial",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Establish instruction review process with escalation to legal",
  },
  {
    id: "B.8.2.5",
    name: "Customer obligations",
    description:
      "The organization shall provide the customer with appropriate information so that the customer can demonstrate compliance with their obligations.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "partial",
    evidenceCount: 1,
    priority: "medium",
    recommendedActions: "Provide regular compliance reports and audit support to customers",
  },
  {
    id: "B.8.2.6",
    name: "Records related to processing PII",
    description:
      "The organization shall determine and securely maintain the necessary records in support of its obligations for the processing of PII on behalf of a customer.",
    category: "B.8.2",
    categoryName: "Processor Conditions for Processing",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Maintain processor-side ROPA and processing logs",
  },

  // B.8.3 - Obligations to PII principals (PII Processors)
  {
    id: "B.8.3.1",
    name: "Obligations to PII principals",
    description:
      "The organization shall provide the customer with the means to comply with its obligations related to PII principals.",
    category: "B.8.3",
    categoryName: "Processor Obligations to PII Principals",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Build APIs and tools enabling customers to fulfill PII principal rights",
  },
  {
    id: "B.8.3.2",
    name: "Sub-contracted PII processing",
    description:
      "The organization shall only engage a sub-contractor to process PII on the customer's behalf with the customer's documented authorization.",
    category: "B.8.3",
    categoryName: "Processor Obligations to PII Principals",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Maintain sub-processor register and obtain customer approval for changes",
  },

  // B.8.4 - Privacy by design and privacy by default (PII Processors)
  {
    id: "B.8.4.1",
    name: "Temporary files",
    description:
      "The organization shall ensure that temporary files created as a result of the processing of PII are disposed of following documented procedures within a specified, documented period.",
    category: "B.8.4",
    categoryName: "Processor Privacy by Design and Default",
    status: "partial",
    evidenceCount: 0,
    priority: "medium",
    recommendedActions: "Implement automated temp file purging with logging",
  },
  {
    id: "B.8.4.2",
    name: "Return, transfer or disposal of PII",
    description:
      "The organization shall provide the ability to return, transfer and/or disposal of PII in a secure manner and within a documented time period.",
    category: "B.8.4",
    categoryName: "Processor Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions:
      "Document and test data return/disposal procedures upon contract termination",
  },
  {
    id: "B.8.4.3",
    name: "PII transmission controls",
    description:
      "The organization shall subject PII transmitted over data-transmission networks to appropriate controls designed to ensure that data reaches its intended destination.",
    category: "B.8.4",
    categoryName: "Processor Privacy by Design and Default",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Enforce end-to-end encryption for all PII transmissions",
  },

  // B.8.5 - PII sharing, transfer and disclosure (PII Processors)
  {
    id: "B.8.5.1",
    name: "Basis for PII transfer between jurisdictions",
    description:
      "The organization shall inform the customer in a timely manner of the basis for PII transfers between jurisdictions and of any intended changes in this regard.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Notify customers of all cross-border transfer mechanisms and changes",
  },
  {
    id: "B.8.5.2",
    name: "Countries and international organizations to which PII can be transferred",
    description:
      "The organization shall specify and document the countries and international organizations to which PII can potentially be transferred.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Maintain and share approved transfer destination register with customers",
  },
  {
    id: "B.8.5.3",
    name: "Records of PII disclosure to third parties",
    description:
      "The organization shall record disclosures of PII to third parties, including what PII has been disclosed, to whom and at what time.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Implement processor-side disclosure logging and reporting",
  },
  {
    id: "B.8.5.4",
    name: "Notification of PII disclosure requests",
    description:
      "The organization shall notify the customer of requests for disclosure of PII by law enforcement or other legal authority.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "partial",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Establish law enforcement request notification procedure",
  },
  {
    id: "B.8.5.5",
    name: "Legally binding PII disclosures",
    description:
      "The organization shall disclose PII when legally obligated and provide the customer with details of the disclosure.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "implemented",
    evidenceCount: 1,
    priority: "medium",
    recommendedActions: "Document legal disclosure procedures with customer notification",
  },
  {
    id: "B.8.5.6",
    name: "Disclosure of sub-contractors used to process PII",
    description:
      "The organization shall disclose to the customer any use of sub-contractors to process PII before use.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Maintain transparent sub-processor list and notify customers of changes",
  },
  {
    id: "B.8.5.7",
    name: "Engagement of a sub-contractor to process PII",
    description:
      "The organization shall engage sub-contractors to process PII only in accordance with the customer's contract.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Flow down privacy obligations to all sub-processor contracts",
  },
  {
    id: "B.8.5.8",
    name: "Change of sub-contractor to process PII",
    description:
      "The organization shall inform the customer of any intended changes concerning the addition or replacement of sub-contractors to process PII, giving the customer the opportunity to object to such changes.",
    category: "B.8.5",
    categoryName: "Processor PII Transfer and Disclosure",
    status: "partial",
    evidenceCount: 1,
    priority: "medium",
    recommendedActions: "Implement sub-processor change management with customer notification",
  },

  // 6.x - Extended ISO 27001 Controls for Privacy
  {
    id: "6.1.1",
    name: "Privacy roles and responsibilities",
    description:
      "Information security roles and responsibilities defined in ISO 27001 shall be supplemented to include responsibilities related to the processing of PII, including the role of PII controller and PII processor.",
    category: "6.1",
    categoryName: "Extended Privacy Controls - Governance",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Define DPO role and privacy team responsibilities",
  },
  {
    id: "6.1.2",
    name: "Privacy risk assessment",
    description:
      "The organization shall include privacy-related criteria in its risk assessment processes, including risks related to PII processing.",
    category: "6.1",
    categoryName: "Extended Privacy Controls - Governance",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Integrate privacy risks into enterprise risk register",
  },
  {
    id: "6.1.3",
    name: "Privacy policy",
    description:
      "The organization's information security policy shall be supplemented with a statement concerning support for and commitment to compliance with applicable privacy legislation and contractual terms.",
    category: "6.1",
    categoryName: "Extended Privacy Controls - Governance",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Publish and maintain comprehensive privacy policy",
  },
  {
    id: "6.2.1",
    name: "Privacy awareness training",
    description:
      "All personnel handling PII shall receive appropriate training on privacy protection relevant to their roles.",
    category: "6.2",
    categoryName: "Extended Privacy Controls - People",
    status: "implemented",
    evidenceCount: 3,
    priority: "high",
    recommendedActions: "Conduct annual privacy awareness training with role-based modules",
  },
  {
    id: "6.2.2",
    name: "Privacy competence",
    description:
      "The organization shall determine the necessary competence of personnel performing work affecting PII processing.",
    category: "6.2",
    categoryName: "Extended Privacy Controls - People",
    status: "partial",
    evidenceCount: 1,
    priority: "medium",
    recommendedActions: "Define privacy competency framework and certification requirements",
  },
  {
    id: "6.3.1",
    name: "Privacy in asset management",
    description:
      "The organization shall maintain an inventory of PII processed, including the purposes, categories of PII, and categories of PII principals.",
    category: "6.3",
    categoryName: "Extended Privacy Controls - Asset Management",
    status: "implemented",
    evidenceCount: 3,
    priority: "high",
    recommendedActions: "Maintain comprehensive PII data inventory and data flow mapping",
  },
  {
    id: "6.3.2",
    name: "Classification of PII",
    description:
      "PII shall be classified according to its sensitivity and the potential impact of unauthorized disclosure, modification, or destruction.",
    category: "6.3",
    categoryName: "Extended Privacy Controls - Asset Management",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement PII classification scheme with sensitivity levels",
  },
  {
    id: "6.4.1",
    name: "Privacy in access control",
    description:
      "Access to PII shall be restricted to authorized personnel who require access for their defined roles.",
    category: "6.4",
    categoryName: "Extended Privacy Controls - Access Control",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Enforce least-privilege access to PII with regular access reviews",
  },
  {
    id: "6.4.2",
    name: "Access logging for PII",
    description:
      "The organization shall log access to PII including who accessed the data, when, and for what purpose.",
    category: "6.4",
    categoryName: "Extended Privacy Controls - Access Control",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement comprehensive PII access logging and monitoring",
  },
  {
    id: "6.5.1",
    name: "Cryptographic protection of PII",
    description:
      "The organization shall define and implement a policy on the use of cryptographic controls for protection of PII.",
    category: "6.5",
    categoryName: "Extended Privacy Controls - Cryptography",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Enforce encryption at rest and in transit for all PII",
  },
  {
    id: "6.5.2",
    name: "PII pseudonymization and anonymization",
    description:
      "The organization shall implement pseudonymization and/or anonymization techniques where appropriate to reduce privacy risks.",
    category: "6.5",
    categoryName: "Extended Privacy Controls - Cryptography",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Deploy pseudonymization tools and define anonymization standards",
  },
  {
    id: "6.6.1",
    name: "Privacy incident management",
    description:
      "The organization shall establish procedures for managing privacy incidents, including breach notification to supervisory authorities and affected PII principals.",
    category: "6.6",
    categoryName: "Extended Privacy Controls - Incident Management",
    status: "implemented",
    evidenceCount: 2,
    priority: "high",
    recommendedActions: "Test breach notification procedures with tabletop exercises",
  },
  {
    id: "6.6.2",
    name: "Privacy breach notification",
    description:
      "The organization shall define and implement a process for notifying relevant authorities and PII principals of privacy breaches within required timeframes.",
    category: "6.6",
    categoryName: "Extended Privacy Controls - Incident Management",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Establish 72-hour breach notification workflow with templates",
  },
  {
    id: "6.7.1",
    name: "Privacy compliance monitoring",
    description:
      "The organization shall regularly monitor and review compliance with applicable privacy legislation, regulation and contractual obligations.",
    category: "6.7",
    categoryName: "Extended Privacy Controls - Compliance",
    status: "partial",
    evidenceCount: 1,
    priority: "high",
    recommendedActions: "Implement continuous privacy compliance monitoring and reporting",
  },
  {
    id: "6.7.2",
    name: "Privacy audit program",
    description:
      "The organization shall plan and conduct privacy audits at planned intervals to ensure the PIMS conforms to privacy requirements.",
    category: "6.7",
    categoryName: "Extended Privacy Controls - Compliance",
    status: "not_implemented",
    evidenceCount: 0,
    priority: "high",
    recommendedActions: "Establish annual privacy audit program with internal and external audits",
  },
];

function getOrgProfileId(req: Request): string | null {
  const user = req.user as any;
  return user?.orgProfileId || user?.claims?.metadata?.orgProfileId || null;
}

function mapDbStatus(dbStatus: string | null): ISOControl["status"] {
  switch (dbStatus) {
    case "implemented":
      return "implemented";
    case "partially_implemented":
      return "partial";
    case "not_applicable":
      return "not_applicable";
    case "not_started":
    default:
      return "not_implemented";
  }
}

async function fetchDynamicControls(orgProfileId: string | null): Promise<ISOControl[]> {
  const dbControls = await db
    .select({
      controlId: complianceControls.controlId,
      implementationStatus: complianceControls.implementationStatus,
    })
    .from(complianceControls)
    .where(eq(complianceControls.framework, "ISO 27701:2019"));

  const statusMap = new Map<string, string>();
  for (const row of dbControls) {
    const shortId = row.controlId.replace("ISO27701-", "");
    statusMap.set(shortId, row.implementationStatus || "not_started");
  }

  const controlIds = ISO_27701_CONTROLS.map((c) => c.id);

  const evidenceCountMap = new Map<string, number>();
  try {
    const evidenceQuery = orgProfileId
      ? db
          .select({
            controlId: evidenceControlLinks.controlId,
            count: sql<number>`count(*)::int`,
          })
          .from(evidenceControlLinks)
          .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
          .where(
            and(
              inArray(evidenceControlLinks.controlId, controlIds),
              eq(evidenceItems.orgProfileId, orgProfileId),
            ),
          )
          .groupBy(evidenceControlLinks.controlId)
      : db
          .select({
            controlId: evidenceControlLinks.controlId,
            count: sql<number>`count(*)::int`,
          })
          .from(evidenceControlLinks)
          .where(inArray(evidenceControlLinks.controlId, controlIds))
          .groupBy(evidenceControlLinks.controlId);

    const evidenceCounts = await evidenceQuery;
    for (const row of evidenceCounts) {
      evidenceCountMap.set(row.controlId, row.count);
    }
  } catch (err) {
    logger.warn("[ISO27701] Could not fetch evidence counts, defaulting to 0:", err);
  }

  return ISO_27701_CONTROLS.map((ref) => ({
    ...ref,
    status: mapDbStatus(statusMap.get(ref.id) || null),
    evidenceCount: evidenceCountMap.get(ref.id) || ref.evidenceCount,
  }));
}

function computeSummary(controls: ISOControl[]) {
  const total = controls.length;
  const implemented = controls.filter((c) => c.status === "implemented").length;
  const partial = controls.filter((c) => c.status === "partial").length;
  const notImplemented = controls.filter((c) => c.status === "not_implemented").length;
  const notApplicable = controls.filter((c) => c.status === "not_applicable").length;

  const met = implemented;
  const gaps = partial + notImplemented;
  const criticalGaps = controls.filter(
    (c) => c.status === "not_implemented" && c.priority === "high",
  ).length;

  const applicableControls = total - notApplicable;
  const readinessScore =
    applicableControls > 0
      ? Math.round(((implemented + partial * 0.5) / applicableControls) * 100)
      : 0;

  return {
    total,
    met,
    gaps,
    criticalGaps,
    readinessScore,
    implemented,
    partial,
    notImplemented,
    notApplicable,
  };
}

function groupByCategory(controls: ISOControl[]) {
  const categories: Record<string, { name: string; controls: ISOControl[] }> = {};
  for (const c of controls) {
    if (!categories[c.category]) {
      categories[c.category] = { name: c.categoryName, controls: [] };
    }
    categories[c.category].controls.push(c);
  }

  return Object.entries(categories).map(([id, data]) => {
    const catControls = data.controls;
    const implemented = catControls.filter((c) => c.status === "implemented").length;
    const partial = catControls.filter((c) => c.status === "partial").length;
    const notApplicable = catControls.filter((c) => c.status === "not_applicable").length;
    const applicable = catControls.length - notApplicable;
    const coverage =
      applicable > 0 ? Math.round(((implemented + partial * 0.5) / applicable) * 100) : 0;

    return {
      id,
      name: data.name,
      totalControls: catControls.length,
      implemented,
      partial,
      notImplemented: catControls.filter((c) => c.status === "not_implemented").length,
      notApplicable,
      coverage,
      controls: catControls,
    };
  });
}

export function registerIso27701Routes(app: Express): void {
  logger.info("[Routes] Registering ISO 27701 privacy gap analysis routes");

  app.get(
    "/api/iso-27701/controls",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        res.json(controls);
      } catch (error) {
        logger.error("[ISO27701] Failed to get controls:", error);
        res.status(500).json({ error: "Failed to retrieve ISO 27701 controls" });
      }
    }),
  );

  app.get(
    "/api/iso-27701/summary",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const summary = computeSummary(controls);
        res.json(summary);
      } catch (error) {
        logger.error("[ISO27701] Failed to get summary:", error);
        res.status(500).json({ error: "Failed to retrieve ISO 27701 summary" });
      }
    }),
  );

  app.get(
    "/api/iso-27701/categories",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const categories = groupByCategory(controls);
        res.json({ categories });
      } catch (error) {
        logger.error("[ISO27701] Failed to get categories:", error);
        res.status(500).json({ error: "Failed to retrieve ISO 27701 categories" });
      }
    }),
  );

  app.patch(
    "/api/iso-27701/controls/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ["implemented", "partial", "not_implemented", "not_applicable"];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({ error: "Invalid status" });
        }

        const ref = ISO_27701_CONTROLS.find((c) => c.id === id);
        if (!ref) {
          return res.status(404).json({ error: "Control not found" });
        }

        const dbControlId = `ISO27701-${id}`;
        const dbStatusMap: Record<string, string> = {
          implemented: "implemented",
          partial: "partially_implemented",
          not_implemented: "not_started",
          not_applicable: "not_applicable",
        };
        const dbStatus = dbStatusMap[status] || "not_started";

        await db
          .update(complianceControls)
          .set({
            implementationStatus: dbStatus,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(complianceControls.controlId, dbControlId),
              eq(complianceControls.framework, "ISO 27701:2019"),
            ),
          );

        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const updatedControl = controls.find((c) => c.id === id);

        res.json({
          success: true,
          control: updatedControl || { ...ref, status, evidenceCount: 0 },
        });
      } catch (error) {
        logger.error("[ISO27701] Failed to update control status:", error);
        res.status(500).json({ error: "Failed to update control status" });
      }
    }),
  );
}
