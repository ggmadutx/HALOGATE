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

interface ISOControlRef {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryName: string;
  priority: "high" | "medium" | "low";
  recommendedActions: string;
}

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

const ISO_27001_CONTROL_REFS: ISOControlRef[] = [
  // A.5 - Organizational Controls (37 controls)
  {
    id: "A.5.1",
    name: "Policies for information security",
    description:
      "Information security policy and topic-specific policies shall be defined, approved by management, published, communicated to and acknowledged by relevant personnel and relevant interested parties, and reviewed at planned intervals and if significant changes occur.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Review and update policies annually",
  },
  {
    id: "A.5.2",
    name: "Information security roles and responsibilities",
    description: "Information security roles and responsibilities shall be defined and allocated.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Document RACI matrix for all security roles",
  },
  {
    id: "A.5.3",
    name: "Segregation of duties",
    description: "Conflicting duties and conflicting areas of responsibility shall be segregated.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Implement role-based access controls with duty segregation",
  },
  {
    id: "A.5.4",
    name: "Management responsibilities",
    description:
      "Management shall require all personnel to apply information security in accordance with the established information security policy, topic-specific policies and procedures of the organization.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Conduct management security awareness sessions",
  },
  {
    id: "A.5.5",
    name: "Contact with authorities",
    description: "The organization shall establish and maintain contact with relevant authorities.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Maintain updated contact list for regulatory bodies",
  },
  {
    id: "A.5.6",
    name: "Contact with special interest groups",
    description:
      "The organization shall establish and maintain contact with special interest groups or other specialist security forums and professional associations.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "low",
    recommendedActions: "Join relevant industry security forums and ISACs",
  },
  {
    id: "A.5.7",
    name: "Threat intelligence",
    description:
      "Information relating to information security threats shall be collected and analysed to produce threat intelligence.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Implement threat intelligence platform and subscribe to feeds",
  },
  {
    id: "A.5.8",
    name: "Information security in project management",
    description: "Information security shall be integrated into project management.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Add security gates to project lifecycle methodology",
  },
  {
    id: "A.5.9",
    name: "Inventory of information and other associated assets",
    description:
      "An inventory of information and other associated assets, including owners, shall be developed and maintained.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Maintain asset inventory with regular reconciliation",
  },
  {
    id: "A.5.10",
    name: "Acceptable use of information and other associated assets",
    description:
      "Rules for the acceptable use of information and other associated assets shall be identified, documented and implemented.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Review acceptable use policy annually",
  },
  {
    id: "A.5.11",
    name: "Return of assets",
    description:
      "Personnel and other interested parties as appropriate shall return all the organization's assets in their possession upon change or termination of their employment, contract or agreement.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Implement offboarding checklist with asset return verification",
  },
  {
    id: "A.5.12",
    name: "Classification of information",
    description:
      "Information shall be classified according to the information security needs of the organization based on confidentiality, integrity, availability and relevant interested party requirements.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Apply data classification labels across all systems",
  },
  {
    id: "A.5.13",
    name: "Labelling of information",
    description:
      "An appropriate set of procedures for information labelling shall be developed and implemented in accordance with the information classification scheme adopted by the organization.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Deploy automated labelling tools",
  },
  {
    id: "A.5.14",
    name: "Information transfer",
    description:
      "Information transfer rules, procedures, or agreements shall be in place for all types of transfer facilities within the organization and between the organization and other parties.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Document and enforce data transfer procedures",
  },
  {
    id: "A.5.15",
    name: "Access control",
    description:
      "Rules to control physical and logical access to information and other associated assets shall be established and implemented based on business and information security requirements.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Review access control policy and enforce least privilege",
  },
  {
    id: "A.5.16",
    name: "Identity management",
    description: "The full life cycle of identities shall be managed.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Implement identity lifecycle management with automated provisioning",
  },
  {
    id: "A.5.17",
    name: "Authentication information",
    description:
      "Allocation and management of authentication information shall be controlled by a management process including advising personnel on appropriate handling of authentication information.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Enforce MFA and password complexity requirements",
  },
  {
    id: "A.5.18",
    name: "Access rights",
    description:
      "Access rights to information and other associated assets shall be provisioned, reviewed, modified and removed in accordance with the organization's topic-specific policy on and rules for access control.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Implement quarterly access reviews and recertification",
  },
  {
    id: "A.5.19",
    name: "Information security in supplier relationships",
    description:
      "Processes and procedures shall be defined and implemented to manage the information security risks associated with the use of supplier's products or services.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Establish vendor security assessment program",
  },
  {
    id: "A.5.20",
    name: "Addressing information security within supplier agreements",
    description:
      "Relevant information security requirements shall be established and agreed with each supplier based on the type of supplier relationship.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Include security clauses in all vendor contracts",
  },
  {
    id: "A.5.21",
    name: "Managing information security in the ICT supply chain",
    description:
      "Processes and procedures shall be defined and implemented to manage the information security risks associated with the ICT products and services supply chain.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Develop ICT supply chain risk management framework",
  },
  {
    id: "A.5.22",
    name: "Monitoring, review and change management of supplier services",
    description:
      "The organization shall regularly monitor, review, evaluate and manage change in supplier information security practices and service delivery.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Implement supplier performance monitoring program",
  },
  {
    id: "A.5.23",
    name: "Information security for use of cloud services",
    description:
      "Processes for acquisition, use, management and exit from cloud services shall be established in accordance with the organization's information security requirements.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Develop cloud security policy and shared responsibility matrix",
  },
  {
    id: "A.5.24",
    name: "Information security incident management planning and preparation",
    description:
      "The organization shall plan and prepare for managing information security incidents by defining, establishing and communicating information security incident management processes, roles and responsibilities.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Review and test incident response plan quarterly",
  },
  {
    id: "A.5.25",
    name: "Assessment and decision on information security events",
    description:
      "The organization shall assess information security events and decide if they are to be categorized as information security incidents.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Document event triage and classification criteria",
  },
  {
    id: "A.5.26",
    name: "Response to information security incidents",
    description:
      "Information security incidents shall be responded to in accordance with the documented procedures.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Conduct incident response tabletop exercises",
  },
  {
    id: "A.5.27",
    name: "Learning from information security incidents",
    description:
      "Knowledge gained from information security incidents shall be used to strengthen and improve the information security controls.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Implement post-incident review process with lessons learned",
  },
  {
    id: "A.5.28",
    name: "Collection of evidence",
    description:
      "The organization shall establish and implement procedures for the identification, collection, acquisition and preservation of evidence related to information security events.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Develop digital forensics and evidence handling procedures",
  },
  {
    id: "A.5.29",
    name: "Information security during disruption",
    description:
      "The organization shall plan how to maintain information security at an appropriate level during disruption.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Integrate security into business continuity plans",
  },
  {
    id: "A.5.30",
    name: "ICT readiness for business continuity",
    description:
      "ICT readiness shall be planned, implemented, maintained and tested based on business continuity objectives and ICT continuity requirements.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Develop and test ICT disaster recovery plans",
  },
  {
    id: "A.5.31",
    name: "Legal, statutory, regulatory and contractual requirements",
    description:
      "Legal, statutory, regulatory and contractual requirements relevant to information security and the organization's approach to meet these requirements shall be identified, documented and kept up to date.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Maintain regulatory requirements register",
  },
  {
    id: "A.5.32",
    name: "Intellectual property rights",
    description:
      "The organization shall implement appropriate procedures to protect intellectual property rights.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Review IP protection measures and license compliance",
  },
  {
    id: "A.5.33",
    name: "Protection of records",
    description:
      "Records shall be protected from loss, destruction, falsification, unauthorized access and unauthorized release.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Implement records retention and protection policy",
  },
  {
    id: "A.5.34",
    name: "Privacy and protection of PII",
    description:
      "The organization shall identify and meet the requirements regarding the preservation of privacy and protection of PII as applicable according to applicable laws and regulations and contractual requirements.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Maintain PII processing register and privacy impact assessments",
  },
  {
    id: "A.5.35",
    name: "Independent review of information security",
    description:
      "The organization's approach to managing information security and its implementation including people, processes and technologies shall be reviewed independently at planned intervals, or when significant changes occur.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "high",
    recommendedActions: "Schedule independent security review or audit",
  },
  {
    id: "A.5.36",
    name: "Compliance with policies, rules and standards for information security",
    description:
      "Compliance with the organization's established information security policy, topic-specific policies, rules and standards shall be regularly reviewed.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Implement compliance monitoring and reporting",
  },
  {
    id: "A.5.37",
    name: "Documented operating procedures",
    description:
      "Operating procedures for information processing facilities shall be documented and made available to personnel who need them.",
    category: "A.5",
    categoryName: "Organizational Controls",
    priority: "medium",
    recommendedActions: "Review and update operating procedures regularly",
  },

  // A.6 - People Controls (8 controls)
  {
    id: "A.6.1",
    name: "Screening",
    description:
      "Background verification checks on all candidates to become personnel shall be carried out prior to joining the organization and on an ongoing basis taking into account applicable laws, regulations and ethics and be proportional to the business requirements, the classification of the information to be accessed and the perceived risks.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Maintain screening procedures for all new hires",
  },
  {
    id: "A.6.2",
    name: "Terms and conditions of employment",
    description:
      "The employment contractual agreements shall state the personnel's and the organization's responsibilities for information security.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Include security clauses in employment contracts",
  },
  {
    id: "A.6.3",
    name: "Information security awareness, education and training",
    description:
      "Personnel of the organization and relevant interested parties shall receive appropriate information security awareness, education and training and regular updates of the organization's information security policy, topic-specific policies and procedures, as relevant for their job function.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Conduct annual security awareness training",
  },
  {
    id: "A.6.4",
    name: "Disciplinary process",
    description:
      "A disciplinary process shall be formalized and communicated to take actions against personnel and other relevant interested parties who have committed an information security policy violation.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "medium",
    recommendedActions: "Document and communicate disciplinary procedures",
  },
  {
    id: "A.6.5",
    name: "Responsibilities after termination or change of employment",
    description:
      "Information security responsibilities and duties that remain valid after termination or change of employment shall be defined, enforced and communicated to relevant personnel and other interested parties.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "medium",
    recommendedActions: "Include post-employment obligations in agreements",
  },
  {
    id: "A.6.6",
    name: "Confidentiality or non-disclosure agreements",
    description:
      "Confidentiality or non-disclosure agreements reflecting the organization's needs for the protection of information shall be identified, documented, regularly reviewed and signed by personnel and other relevant interested parties.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Review NDA templates annually",
  },
  {
    id: "A.6.7",
    name: "Remote working",
    description:
      "Security measures shall be implemented when personnel are working remotely to protect information accessed, processed or stored outside the organization's premises.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Implement remote working security policy with VPN and endpoint controls",
  },
  {
    id: "A.6.8",
    name: "Information security event reporting",
    description:
      "The organization shall provide a mechanism for personnel to report observed or suspected information security events through appropriate channels in a timely manner.",
    category: "A.6",
    categoryName: "People Controls",
    priority: "high",
    recommendedActions: "Maintain incident reporting procedures and training",
  },

  // A.7 - Physical Controls (14 controls)
  {
    id: "A.7.1",
    name: "Physical security perimeters",
    description:
      "Security perimeters shall be defined and used to protect areas that contain information and other associated assets.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Review physical security perimeter controls",
  },
  {
    id: "A.7.2",
    name: "Physical entry",
    description: "Secure areas shall be protected by appropriate entry controls and access points.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Maintain access control systems for secure areas",
  },
  {
    id: "A.7.3",
    name: "Securing offices, rooms and facilities",
    description:
      "Physical security for offices, rooms and facilities shall be designed and implemented.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Conduct physical security assessments",
  },
  {
    id: "A.7.4",
    name: "Physical security monitoring",
    description: "Premises shall be continuously monitored for unauthorized physical access.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Install and monitor CCTV and intrusion detection systems",
  },
  {
    id: "A.7.5",
    name: "Protecting against physical and environmental threats",
    description:
      "Protection against physical and environmental threats, such as natural disasters and other intentional or unintentional physical threats to infrastructure shall be designed and implemented.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Implement environmental controls and disaster preparedness",
  },
  {
    id: "A.7.6",
    name: "Working in secure areas",
    description: "Security measures for working in secure areas shall be designed and implemented.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Document and enforce secure area working procedures",
  },
  {
    id: "A.7.7",
    name: "Clear desk and clear screen",
    description:
      "Clear desk rules for papers and removable storage media and clear screen rules for information processing facilities shall be defined and appropriately enforced.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "low",
    recommendedActions: "Implement clear desk and screen lock policies",
  },
  {
    id: "A.7.8",
    name: "Equipment siting and protection",
    description: "Equipment shall be sited securely and protected.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Review equipment placement and protection measures",
  },
  {
    id: "A.7.9",
    name: "Security of assets off-premises",
    description: "Off-site assets shall be protected.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Implement mobile device management and asset tracking",
  },
  {
    id: "A.7.10",
    name: "Storage media",
    description:
      "Storage media shall be managed through their life cycle of acquisition, use, transportation and disposal in accordance with the organization's classification scheme and handling requirements.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Implement media handling and disposal procedures",
  },
  {
    id: "A.7.11",
    name: "Supporting utilities",
    description:
      "Information processing facilities shall be protected from power failures and other disruptions caused by failures in supporting utilities.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Maintain UPS systems and backup power",
  },
  {
    id: "A.7.12",
    name: "Cabling security",
    description:
      "Cables carrying power, data or supporting information services shall be protected from interception, interference or damage.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Secure network and power cabling infrastructure",
  },
  {
    id: "A.7.13",
    name: "Equipment maintenance",
    description:
      "Equipment shall be maintained correctly to ensure availability, integrity and confidentiality of information.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "medium",
    recommendedActions: "Maintain equipment service schedules",
  },
  {
    id: "A.7.14",
    name: "Secure disposal or re-use of equipment",
    description:
      "Items of equipment containing storage media shall be verified to ensure that any sensitive data and licensed software has been removed or securely overwritten prior to disposal or re-use.",
    category: "A.7",
    categoryName: "Physical Controls",
    priority: "high",
    recommendedActions: "Document equipment disposal and data wiping procedures",
  },

  // A.8 - Technological Controls (34 controls)
  {
    id: "A.8.1",
    name: "User endpoint devices",
    description:
      "Information stored on, processed by or accessible via user endpoint devices shall be protected.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Deploy endpoint protection and mobile device management",
  },
  {
    id: "A.8.2",
    name: "Privileged access rights",
    description:
      "The allocation and use of privileged access rights shall be restricted and managed.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement privileged access management solution",
  },
  {
    id: "A.8.3",
    name: "Information access restriction",
    description:
      "Access to information and other associated assets shall be restricted in accordance with the established topic-specific policy on access control.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Enforce role-based access controls",
  },
  {
    id: "A.8.4",
    name: "Access to source code",
    description:
      "Read and write access to source code, development tools and software libraries shall be appropriately managed.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement source code access controls and code review",
  },
  {
    id: "A.8.5",
    name: "Secure authentication",
    description:
      "Secure authentication technologies and procedures shall be established and implemented based on information access restrictions and the topic-specific policy on access control.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Enforce MFA across all critical systems",
  },
  {
    id: "A.8.6",
    name: "Capacity management",
    description:
      "The use of resources shall be monitored and adjusted in line with current and expected capacity requirements.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Implement capacity monitoring and alerting",
  },
  {
    id: "A.8.7",
    name: "Protection against malware",
    description:
      "Protection against malware shall be implemented and supported by appropriate user awareness.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Deploy and maintain anti-malware solutions",
  },
  {
    id: "A.8.8",
    name: "Management of technical vulnerabilities",
    description:
      "Information about technical vulnerabilities of information systems in use shall be obtained, the organization's exposure to such vulnerabilities shall be evaluated and appropriate measures shall be taken.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement vulnerability scanning and patch management program",
  },
  {
    id: "A.8.9",
    name: "Configuration management",
    description:
      "Configurations, including security configurations, of hardware, software, services and networks shall be established, documented, implemented, monitored and reviewed.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Develop configuration baselines and change management",
  },
  {
    id: "A.8.10",
    name: "Information deletion",
    description:
      "Information stored in information systems, devices or in any other storage media shall be deleted when no longer required.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Implement data retention and deletion schedules",
  },
  {
    id: "A.8.11",
    name: "Data masking",
    description:
      "Data masking shall be used in accordance with the organization's topic-specific policy on access control and other related topic-specific policies, and business requirements, taking applicable legislation into consideration.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Implement data masking for non-production environments",
  },
  {
    id: "A.8.12",
    name: "Data leakage prevention",
    description:
      "Data leakage prevention measures shall be applied to systems, networks and any other devices that process, store or transmit sensitive information.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Deploy DLP solution for email, endpoint and network",
  },
  {
    id: "A.8.13",
    name: "Information backup",
    description:
      "Backup copies of information, software and systems shall be maintained and regularly tested in accordance with the agreed topic-specific policy on backup.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Test backup restoration procedures quarterly",
  },
  {
    id: "A.8.14",
    name: "Redundancy of information processing facilities",
    description:
      "Information processing facilities shall be implemented with redundancy sufficient to meet availability requirements.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Review redundancy architecture and failover procedures",
  },
  {
    id: "A.8.15",
    name: "Logging",
    description:
      "Logs that record activities, exceptions, faults and other relevant events shall be produced, stored, protected and analysed.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Centralize logging and implement log monitoring",
  },
  {
    id: "A.8.16",
    name: "Monitoring activities",
    description:
      "Networks, systems and applications shall be monitored for anomalous behaviour and appropriate actions taken to evaluate potential information security incidents.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement SIEM and security monitoring",
  },
  {
    id: "A.8.17",
    name: "Clock synchronization",
    description:
      "The clocks of information processing systems used by the organization shall be synchronized to approved time sources.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "low",
    recommendedActions: "Configure NTP synchronization across all systems",
  },
  {
    id: "A.8.18",
    name: "Use of privileged utility programs",
    description:
      "The use of utility programs that might be capable of overriding system and application controls shall be restricted and tightly controlled.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Restrict and audit privileged utility usage",
  },
  {
    id: "A.8.19",
    name: "Installation of software on operational systems",
    description:
      "Procedures and measures shall be implemented to securely manage software installation on operational systems.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Implement software installation approval process",
  },
  {
    id: "A.8.20",
    name: "Networks security",
    description:
      "Networks and network devices shall be secured, managed and controlled to protect information in systems and applications.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Review network segmentation and firewall rules",
  },
  {
    id: "A.8.21",
    name: "Security of network services",
    description:
      "Security mechanisms, service levels and service requirements of network services shall be identified, implemented and monitored.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Define and monitor network service SLAs",
  },
  {
    id: "A.8.22",
    name: "Segregation of networks",
    description:
      "Groups of information services, users and information systems shall be segregated in the organization's networks.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement network segmentation and VLANs",
  },
  {
    id: "A.8.23",
    name: "Web filtering",
    description:
      "Access to external websites shall be managed to reduce exposure to malicious content.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Deploy web content filtering solution",
  },
  {
    id: "A.8.24",
    name: "Use of cryptography",
    description:
      "Rules for the effective use of cryptography, including cryptographic key management, shall be defined and implemented.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Review cryptographic standards and key management",
  },
  {
    id: "A.8.25",
    name: "Secure development life cycle",
    description:
      "Rules for the secure development of software and systems shall be established and applied.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Integrate security into SDLC with SAST/DAST tools",
  },
  {
    id: "A.8.26",
    name: "Application security requirements",
    description:
      "Information security requirements shall be identified, specified and approved when developing or acquiring applications.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Define security requirements for all applications",
  },
  {
    id: "A.8.27",
    name: "Secure system architecture and engineering principles",
    description:
      "Principles for engineering secure systems shall be established, documented, maintained and applied to any information system development activities.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Document and enforce secure architecture principles",
  },
  {
    id: "A.8.28",
    name: "Secure coding",
    description: "Secure coding principles shall be applied to software development.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement secure coding standards and code review",
  },
  {
    id: "A.8.29",
    name: "Security testing in development and acceptance",
    description:
      "Security testing processes shall be defined and implemented in the development life cycle.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Implement automated security testing in CI/CD pipeline",
  },
  {
    id: "A.8.30",
    name: "Outsourced development",
    description:
      "The organization shall direct, monitor and review the activities related to outsourced system development.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Establish outsourced development security requirements",
  },
  {
    id: "A.8.31",
    name: "Separation of development, test and production environments",
    description: "Development, testing and production environments shall be separated and secured.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Enforce environment separation with access controls",
  },
  {
    id: "A.8.32",
    name: "Change management",
    description:
      "Changes to information processing facilities and information systems shall be subject to change management procedures.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "high",
    recommendedActions: "Follow change management procedures for all changes",
  },
  {
    id: "A.8.33",
    name: "Test information",
    description: "Test information shall be appropriately selected, protected and managed.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Use anonymized or synthetic data for testing",
  },
  {
    id: "A.8.34",
    name: "Protection of information systems during audit testing",
    description:
      "Audit tests and other assurance activities involving assessment of operational systems shall be planned and agreed between the tester and appropriate management.",
    category: "A.8",
    categoryName: "Technological Controls",
    priority: "medium",
    recommendedActions: "Define audit testing procedures and controls",
  },
];

async function fetchDynamicControls(orgProfileId: string | null): Promise<ISOControl[]> {
  const dbControls = await db
    .select({
      controlId: complianceControls.controlId,
      implementationStatus: complianceControls.implementationStatus,
    })
    .from(complianceControls)
    .where(eq(complianceControls.framework, "ISO 27001:2022"));

  const statusMap = new Map<string, string>();
  for (const row of dbControls) {
    const shortId = row.controlId.replace("ISO27001-", "");
    statusMap.set(shortId, row.implementationStatus || "not_started");
  }

  const controlIds = ISO_27001_CONTROL_REFS.map((c) => c.id);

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
    logger.warn("[ISOGapAnalysis] Could not fetch evidence counts, defaulting to 0:", err);
  }

  return ISO_27001_CONTROL_REFS.map((ref) => ({
    ...ref,
    status: mapDbStatus(statusMap.get(ref.id) || null),
    evidenceCount: evidenceCountMap.get(ref.id) || 0,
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

export function registerIsoGapAnalysisRoutes(app: Express): void {
  logger.info("[Routes] Registering ISO 27001 gap analysis routes");

  app.get(
    "/api/iso-gap-analysis/summary",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const summary = computeSummary(controls);
        res.json(summary);
      } catch (error) {
        logger.error("[ISOGapAnalysis] Failed to get summary:", error);
        res.status(500).json({ error: "Failed to retrieve ISO gap analysis summary" });
      }
    }),
  );

  app.get(
    "/api/iso-gap-analysis/controls",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const categories = groupByCategory(controls);
        res.json({ categories });
      } catch (error) {
        logger.error("[ISOGapAnalysis] Failed to get controls:", error);
        res.status(500).json({ error: "Failed to retrieve ISO gap analysis controls" });
      }
    }),
  );

  app.patch(
    "/api/iso-gap-analysis/controls/:controlId/status",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlId } = req.params;
        const { status } = req.body;

        const validStatuses = ["implemented", "partial", "not_implemented", "not_applicable"];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({ error: "Invalid status" });
        }

        const ref = ISO_27001_CONTROL_REFS.find((c) => c.id === controlId);
        if (!ref) {
          return res.status(404).json({ error: "Control not found" });
        }

        const dbControlId = `ISO27001-${controlId}`;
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
              eq(complianceControls.framework, "ISO 27001:2022"),
            ),
          );

        const orgProfileId = getOrgProfileId(req);
        const controls = await fetchDynamicControls(orgProfileId);
        const updatedControl = controls.find((c) => c.id === controlId);

        res.json({
          success: true,
          control: updatedControl || { ...ref, status, evidenceCount: 0 },
        });
      } catch (error) {
        logger.error("[ISOGapAnalysis] Failed to update control status:", error);
        res.status(500).json({ error: "Failed to update control status" });
      }
    }),
  );
}
