import { ControlDefinition } from "./types";

export const HIPAA_CONTROLS: ControlDefinition[] = [
  // Administrative Safeguards - §164.308
  {
    id: "HIPAA-164.308.1",
    name: "Security Management Process",
    description:
      "Implement policies and procedures to prevent, detect, contain, and correct security violations.",
    objective: "Establish a comprehensive security management framework.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(1)",
  },
  {
    id: "HIPAA-164.308.2",
    name: "Risk Analysis",
    description:
      "Conduct an accurate and thorough assessment of the potential risks and vulnerabilities to the confidentiality, integrity, and availability of ePHI.",
    objective: "Identify and document risks to electronic protected health information.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(1)(ii)(A)",
  },
  {
    id: "HIPAA-164.308.3",
    name: "Risk Management",
    description:
      "Implement security measures sufficient to reduce risks and vulnerabilities to a reasonable and appropriate level.",
    objective: "Mitigate identified risks to ePHI.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(1)(ii)(B)",
  },
  {
    id: "HIPAA-164.308.4",
    name: "Sanction Policy",
    description:
      "Apply appropriate sanctions against workforce members who fail to comply with security policies and procedures.",
    objective: "Enforce security policies through disciplinary measures.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(1)(ii)(C)",
  },
  {
    id: "HIPAA-164.308.5",
    name: "Information System Activity Review",
    description: "Implement procedures to regularly review records of information system activity.",
    objective: "Monitor and audit system access and activity.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(1)(ii)(D)",
  },
  {
    id: "HIPAA-164.308.6",
    name: "Assigned Security Responsibility",
    description:
      "Identify the security official responsible for the development and implementation of security policies.",
    objective: "Designate security leadership and accountability.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(2)",
  },
  {
    id: "HIPAA-164.308.7",
    name: "Workforce Security",
    description:
      "Implement policies and procedures to ensure that all workforce members have appropriate access to ePHI.",
    objective: "Control workforce access to protected health information.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(3)",
  },
  {
    id: "HIPAA-164.308.8",
    name: "Workforce Clearance Procedure",
    description:
      "Implement procedures to determine that the access of a workforce member to ePHI is appropriate.",
    objective: "Verify workforce authorization for ePHI access.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(3)(ii)(B)",
  },
  {
    id: "HIPAA-164.308.9",
    name: "Termination Procedures",
    description:
      "Implement procedures for terminating access to ePHI when employment ends or access is no longer needed.",
    objective: "Promptly revoke access upon employment changes.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(3)(ii)(C)",
  },
  {
    id: "HIPAA-164.308.10",
    name: "Security Awareness Training",
    description: "Implement a security awareness and training program for all workforce members.",
    objective: "Educate workforce on security policies and threats.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(5)",
  },
  {
    id: "HIPAA-164.308.11",
    name: "Security Incident Procedures",
    description: "Implement policies and procedures to address security incidents.",
    objective: "Establish incident response capabilities.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(6)",
  },
  {
    id: "HIPAA-164.308.12",
    name: "Contingency Plan",
    description:
      "Establish and implement policies and procedures for responding to an emergency that damages systems containing ePHI.",
    objective: "Plan for recovery from disasters and emergencies.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)",
  },
  {
    id: "HIPAA-164.308.13",
    name: "Authorization and Supervision",
    description:
      "Implement procedures for the authorization and/or supervision of workforce members who work with ePHI.",
    objective: "Ensure proper oversight of ePHI access.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(3)(ii)(A)",
  },
  {
    id: "HIPAA-164.308.14",
    name: "Information Access Management",
    description:
      "Implement policies and procedures for authorizing access to ePHI that are consistent with the minimum necessary standard.",
    objective: "Manage ePHI access authorization processes.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(4)",
  },
  {
    id: "HIPAA-164.308.15",
    name: "Access Authorization",
    description:
      "Implement policies and procedures for granting access to ePHI, such as through workstations, transactions, programs, or processes.",
    objective: "Define access authorization procedures.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(4)(ii)(B)",
  },
  {
    id: "HIPAA-164.308.16",
    name: "Access Establishment and Modification",
    description:
      "Implement policies and procedures that, based upon the entity's access authorization policies, establish, document, review, and modify a user's right of access to a workstation, transaction, program, or process.",
    objective: "Manage user access lifecycle.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(4)(ii)(C)",
  },
  {
    id: "HIPAA-164.308.17",
    name: "Security Reminders",
    description: "Periodic security updates and reminders for workforce members.",
    objective: "Reinforce security awareness continuously.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(5)(ii)(A)",
  },
  {
    id: "HIPAA-164.308.18",
    name: "Protection from Malicious Software",
    description: "Procedures for guarding against, detecting, and reporting malicious software.",
    objective: "Protect systems from malware threats.",
    category: "technical",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(5)(ii)(B)",
  },
  {
    id: "HIPAA-164.308.19",
    name: "Log-in Monitoring",
    description: "Procedures for monitoring log-in attempts and reporting discrepancies.",
    objective: "Detect unauthorized access attempts.",
    category: "technical",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(5)(ii)(C)",
  },
  {
    id: "HIPAA-164.308.20",
    name: "Password Management",
    description: "Procedures for creating, changing, and safeguarding passwords.",
    objective: "Implement secure password practices.",
    category: "technical",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(5)(ii)(D)",
  },
  {
    id: "HIPAA-164.308.21",
    name: "Incident Response and Reporting",
    description:
      "Identify and respond to suspected or known security incidents; mitigate, to the extent practicable, harmful effects of security incidents that are known to the covered entity.",
    objective: "Establish incident response procedures.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(6)(ii)",
  },
  {
    id: "HIPAA-164.308.22",
    name: "Data Backup Plan",
    description:
      "Establish and implement procedures to create and maintain retrievable exact copies of ePHI.",
    objective: "Ensure ePHI recoverability.",
    category: "technical",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)(ii)(A)",
  },
  {
    id: "HIPAA-164.308.23",
    name: "Disaster Recovery Plan",
    description: "Establish and implement procedures to restore any loss of data.",
    objective: "Enable data restoration after disasters.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)(ii)(B)",
  },
  {
    id: "HIPAA-164.308.24",
    name: "Emergency Mode Operation Plan",
    description:
      "Establish and implement procedures to enable continuation of critical business processes for protection of ePHI while operating in emergency mode.",
    objective: "Maintain ePHI protection during emergencies.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)(ii)(C)",
  },
  {
    id: "HIPAA-164.308.25",
    name: "Testing and Revision Procedures",
    description: "Implement procedures for periodic testing and revision of contingency plans.",
    objective: "Validate and update contingency plans.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)(ii)(D)",
  },
  {
    id: "HIPAA-164.308.26",
    name: "Applications and Data Criticality Analysis",
    description:
      "Assess the relative criticality of specific applications and data in support of other contingency plan components.",
    objective: "Prioritize systems and data for recovery.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(7)(ii)(E)",
  },
  {
    id: "HIPAA-164.308.27",
    name: "Evaluation",
    description:
      "Perform a periodic technical and nontechnical evaluation to establish the extent to which security policies and procedures meet the requirements of the Security Rule.",
    objective: "Assess compliance with HIPAA requirements.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(a)(8)",
  },
  {
    id: "HIPAA-164.308.28",
    name: "Business Associate Contracts",
    description:
      "A covered entity may permit a business associate to create, receive, maintain, or transmit ePHI on the covered entity's behalf only if the covered entity obtains satisfactory assurances.",
    objective: "Ensure BA compliance through contracts.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(b)(1)",
  },
  {
    id: "HIPAA-164.308.29",
    name: "Written Contract or Agreement",
    description:
      "Document the satisfactory assurances required through a written contract or other arrangement with the business associate.",
    objective: "Formalize BA security requirements.",
    category: "organizational",
    domain: "Administrative Safeguards",
    ref: "§164.308(b)(4)",
  },

  // Physical Safeguards - §164.310
  {
    id: "HIPAA-164.310.1",
    name: "Facility Access Controls",
    description:
      "Implement policies and procedures to limit physical access to electronic information systems and the facility.",
    objective: "Restrict physical access to systems containing ePHI.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(1)",
  },
  {
    id: "HIPAA-164.310.2",
    name: "Contingency Operations",
    description:
      "Establish procedures that allow facility access in support of restoration of lost data under the disaster recovery plan.",
    objective: "Enable emergency physical access for recovery.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(i)",
  },
  {
    id: "HIPAA-164.310.3",
    name: "Facility Security Plan",
    description:
      "Implement policies and procedures to safeguard the facility and equipment from unauthorized physical access and environmental hazards.",
    objective: "Document and implement physical security measures.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(ii)",
  },
  {
    id: "HIPAA-164.310.4",
    name: "Access Control and Validation",
    description:
      "Implement procedures to control and validate a person's access to facilities based on their role or function.",
    objective: "Validate authorization for physical access.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(iii)",
  },
  {
    id: "HIPAA-164.310.5",
    name: "Maintenance Records",
    description:
      "Implement policies and procedures to document repairs and modifications to the physical components of a facility.",
    objective: "Track physical modifications to facilities.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(iv)",
  },
  {
    id: "HIPAA-164.310.6",
    name: "Workstation Use",
    description:
      "Implement policies and procedures that specify proper functions to be performed and manner of those functions.",
    objective: "Define acceptable workstation use practices.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(b)",
  },
  {
    id: "HIPAA-164.310.7",
    name: "Workstation Security",
    description:
      "Implement physical safeguards for all workstations that access ePHI to restrict access to authorized users.",
    objective: "Physically secure workstations accessing ePHI.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(c)",
  },
  {
    id: "HIPAA-164.310.8",
    name: "Device and Media Controls",
    description:
      "Implement policies and procedures that govern the receipt and removal of hardware and electronic media.",
    objective: "Control movement of devices containing ePHI.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(d)(1)",
  },
  {
    id: "HIPAA-164.310.9",
    name: "Disposal",
    description:
      "Implement policies and procedures to address the final disposition of ePHI and/or the hardware or electronic media on which it is stored.",
    objective: "Securely dispose of ePHI media.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(d)(2)(i)",
  },
  {
    id: "HIPAA-164.310.10",
    name: "Media Re-use",
    description:
      "Implement procedures for removal of ePHI from electronic media before the media are made available for re-use.",
    objective: "Sanitize media before reuse.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(d)(2)(ii)",
  },
  {
    id: "HIPAA-164.310.11",
    name: "Accountability",
    description:
      "Maintain a record of the movements of hardware and electronic media and any person responsible therefore.",
    objective: "Track custody of ePHI-containing devices.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(d)(2)(iii)",
  },
  {
    id: "HIPAA-164.310.12",
    name: "Data Backup and Storage",
    description:
      "Create a retrievable, exact copy of ePHI, when needed, before movement of equipment.",
    objective: "Backup ePHI before device relocation.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(d)(2)(iv)",
  },
  {
    id: "HIPAA-164.310.13",
    name: "Environmental Controls",
    description:
      "Implement controls to protect systems containing ePHI from environmental hazards such as fire, flood, and extreme temperatures.",
    objective: "Protect ePHI systems from environmental threats.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(ii)",
  },
  {
    id: "HIPAA-164.310.14",
    name: "Visitor Access Controls",
    description:
      "Implement procedures to control and monitor visitor access to facilities containing ePHI systems.",
    objective: "Manage and track visitor access.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(iii)",
  },
  {
    id: "HIPAA-164.310.15",
    name: "Secure Areas Designation",
    description:
      "Identify and designate secure areas where ePHI is processed or stored with appropriate physical barriers.",
    objective: "Define and protect secure processing areas.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(1)",
  },
  {
    id: "HIPAA-164.310.16",
    name: "Physical Access Logging",
    description:
      "Maintain logs of physical access to facilities and areas containing ePHI systems.",
    objective: "Audit physical access to sensitive areas.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(a)(2)(iv)",
  },
  {
    id: "HIPAA-164.310.17",
    name: "Mobile Device Physical Security",
    description: "Implement physical safeguards for mobile devices that access or store ePHI.",
    objective: "Protect mobile devices containing ePHI.",
    category: "physical",
    domain: "Physical Safeguards",
    ref: "§164.310(c)",
  },

  // Technical Safeguards - §164.312
  {
    id: "HIPAA-164.312.1",
    name: "Access Control - Unique User ID",
    description: "Assign a unique name and/or number for identifying and tracking user identity.",
    objective: "Enable individual accountability through unique identification.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(2)(i)",
  },
  {
    id: "HIPAA-164.312.2",
    name: "Emergency Access Procedure",
    description: "Establish procedures for obtaining necessary ePHI during an emergency.",
    objective: "Enable authorized access during emergencies.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(2)(ii)",
  },
  {
    id: "HIPAA-164.312.3",
    name: "Automatic Logoff",
    description:
      "Implement electronic procedures that terminate an electronic session after a predetermined time of inactivity.",
    objective: "Prevent unauthorized access from unattended sessions.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(2)(iii)",
  },
  {
    id: "HIPAA-164.312.4",
    name: "Encryption and Decryption",
    description: "Implement a mechanism to encrypt and decrypt ePHI.",
    objective: "Protect ePHI through encryption.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(2)(iv)",
  },
  {
    id: "HIPAA-164.312.5",
    name: "Audit Controls",
    description:
      "Implement hardware, software, and/or procedural mechanisms that record and examine activity in systems containing ePHI.",
    objective: "Enable detection and investigation of ePHI access.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(b)",
  },
  {
    id: "HIPAA-164.312.6",
    name: "Integrity Controls",
    description:
      "Implement policies and procedures to protect ePHI from improper alteration or destruction.",
    objective: "Ensure ePHI integrity is maintained.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(c)(1)",
  },
  {
    id: "HIPAA-164.312.7",
    name: "Authentication",
    description:
      "Implement procedures to verify that a person or entity seeking access to ePHI is the one claimed.",
    objective: "Verify user identity before granting ePHI access.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(d)",
  },
  {
    id: "HIPAA-164.312.8",
    name: "Transmission Security",
    description:
      "Implement technical security measures to guard against unauthorized access to ePHI transmitted over networks.",
    objective: "Protect ePHI during electronic transmission.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(e)(1)",
  },
  {
    id: "HIPAA-164.312.9",
    name: "Integrity Controls - Transmission",
    description:
      "Implement security measures to ensure that electronically transmitted ePHI is not improperly modified.",
    objective: "Verify integrity of transmitted ePHI.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(e)(2)(i)",
  },
  {
    id: "HIPAA-164.312.10",
    name: "Encryption - Transmission",
    description: "Implement a mechanism to encrypt ePHI whenever deemed appropriate.",
    objective: "Encrypt ePHI in transit.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(e)(2)(ii)",
  },
  {
    id: "HIPAA-164.312.11",
    name: "Access Control - General",
    description:
      "Implement technical policies and procedures for electronic information systems that maintain ePHI to allow access only to those persons or software programs that have been granted access rights.",
    objective: "Restrict ePHI access to authorized entities.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(1)",
  },
  {
    id: "HIPAA-164.312.12",
    name: "Mechanism to Authenticate ePHI",
    description:
      "Implement electronic mechanisms to corroborate that ePHI has not been altered or destroyed in an unauthorized manner.",
    objective: "Verify ePHI authenticity and integrity.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(c)(2)",
  },
  {
    id: "HIPAA-164.312.13",
    name: "Multi-Factor Authentication",
    description:
      "Implement multi-factor authentication for remote access to systems containing ePHI.",
    objective: "Strengthen authentication for remote access.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(d)",
  },
  {
    id: "HIPAA-164.312.14",
    name: "Audit Log Retention",
    description:
      "Maintain audit logs for a minimum period to support security investigations and compliance verification.",
    objective: "Preserve audit evidence for required periods.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(b)",
  },
  {
    id: "HIPAA-164.312.15",
    name: "Audit Log Protection",
    description: "Protect audit logs from unauthorized modification, deletion, or destruction.",
    objective: "Ensure audit log integrity.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(b)",
  },
  {
    id: "HIPAA-164.312.16",
    name: "Network Segmentation",
    description:
      "Implement network segmentation to isolate systems containing ePHI from other network segments.",
    objective: "Reduce ePHI exposure through network isolation.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(e)(1)",
  },
  {
    id: "HIPAA-164.312.17",
    name: "Intrusion Detection",
    description:
      "Implement intrusion detection and prevention systems to identify and block unauthorized access attempts.",
    objective: "Detect and prevent network intrusions.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(b)",
  },
  {
    id: "HIPAA-164.312.18",
    name: "Encryption Key Management",
    description:
      "Implement procedures for the secure generation, distribution, storage, and destruction of encryption keys.",
    objective: "Manage encryption keys securely.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(a)(2)(iv)",
  },
  {
    id: "HIPAA-164.312.19",
    name: "Database Activity Monitoring",
    description: "Monitor database activity to detect unauthorized access or manipulation of ePHI.",
    objective: "Audit database-level access to ePHI.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(b)",
  },
  {
    id: "HIPAA-164.312.20",
    name: "Wireless Network Security",
    description:
      "Implement security measures for wireless networks used to transmit or access ePHI.",
    objective: "Secure wireless communications of ePHI.",
    category: "technical",
    domain: "Technical Safeguards",
    ref: "§164.312(e)(1)",
  },

  // Organizational Requirements - §164.314
  {
    id: "HIPAA-164.314.1",
    name: "Business Associate Contracts - Requirements",
    description:
      "The contract between a covered entity and a business associate must meet the applicable requirements.",
    objective: "Establish compliant BA agreements.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(1)",
  },
  {
    id: "HIPAA-164.314.2",
    name: "BA Contract - Permitted Uses",
    description:
      "The contract must establish the permitted and required uses and disclosures of PHI by the business associate.",
    objective: "Define BA PHI use limitations.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(A)",
  },
  {
    id: "HIPAA-164.314.3",
    name: "BA Contract - Disclosure Prohibition",
    description:
      "The contract must provide that the business associate will not use or further disclose PHI other than as permitted or required by the contract.",
    objective: "Restrict unauthorized BA disclosures.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(B)",
  },
  {
    id: "HIPAA-164.314.4",
    name: "BA Contract - Safeguards",
    description:
      "The contract must require the business associate to use appropriate safeguards to prevent unauthorized use or disclosure of PHI.",
    objective: "Require BA security controls.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(C)",
  },
  {
    id: "HIPAA-164.314.5",
    name: "BA Contract - Reporting",
    description:
      "The contract must require the business associate to report to the covered entity any security incident of which it becomes aware.",
    objective: "Mandate BA incident reporting.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(C)",
  },
  {
    id: "HIPAA-164.314.6",
    name: "BA Contract - Subcontractor Assurances",
    description:
      "Ensure that any subcontractors that create, receive, maintain, or transmit PHI on behalf of the business associate agree to the same restrictions and conditions.",
    objective: "Extend protections to subcontractors.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(D)",
  },
  {
    id: "HIPAA-164.314.7",
    name: "BA Contract - Access Rights",
    description:
      "Authorize access to PHI for covered entity to determine BA compliance with contract.",
    objective: "Enable compliance verification.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(E)",
  },
  {
    id: "HIPAA-164.314.8",
    name: "BA Contract - Termination",
    description:
      "The contract must provide for termination of the contract if the business associate violates a material term.",
    objective: "Establish termination provisions.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(i)(F)",
  },
  {
    id: "HIPAA-164.314.9",
    name: "BA Contract - PHI Return/Destruction",
    description:
      "At termination, return or destroy all PHI received from, or created or received by the business associate on behalf of, the covered entity.",
    objective: "Ensure PHI disposition at contract end.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(2)(ii)",
  },
  {
    id: "HIPAA-164.314.10",
    name: "Group Health Plan Requirements",
    description:
      "A group health plan must ensure that plan documents provide that the plan sponsor will implement appropriate safeguards.",
    objective: "Establish group health plan compliance.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(b)",
  },
  {
    id: "HIPAA-164.314.11",
    name: "BA Due Diligence",
    description:
      "Conduct due diligence assessment of business associate security capabilities before entering into agreements.",
    objective: "Verify BA security competence.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(1)",
  },
  {
    id: "HIPAA-164.314.12",
    name: "BA Agreement Inventory",
    description: "Maintain an inventory of all business associate agreements and their status.",
    objective: "Track all BA relationships.",
    category: "organizational",
    domain: "Organizational Requirements",
    ref: "§164.314(a)(1)",
  },

  // Policies and Procedures - §164.316
  {
    id: "HIPAA-164.316.1",
    name: "Policies and Procedures",
    description:
      "Implement reasonable and appropriate policies and procedures to comply with the standards, implementation specifications, or other requirements of the Security Rule.",
    objective: "Establish comprehensive security policies.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(a)",
  },
  {
    id: "HIPAA-164.316.2",
    name: "Documentation",
    description:
      "Maintain the policies and procedures implemented to comply with the Security Rule in written form.",
    objective: "Document all security policies.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(1)",
  },
  {
    id: "HIPAA-164.316.3",
    name: "Retention Period",
    description:
      "Retain the documentation required for 6 years from the date of its creation or the date when it last was in effect, whichever is later.",
    objective: "Preserve compliance documentation.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(i)",
  },
  {
    id: "HIPAA-164.316.4",
    name: "Availability",
    description:
      "Make documentation available to those persons responsible for implementing the procedures to which the documentation pertains.",
    objective: "Ensure policy accessibility.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(ii)",
  },
  {
    id: "HIPAA-164.316.5",
    name: "Updates",
    description:
      "Review documentation periodically and update as needed in response to environmental or operational changes affecting the security of ePHI.",
    objective: "Maintain current documentation.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(iii)",
  },
  {
    id: "HIPAA-164.316.6",
    name: "Security Rule Documentation",
    description:
      "If an action, activity, or assessment is required to be documented, maintain a written record of the action, activity, or assessment.",
    objective: "Document required security activities.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(1)(ii)",
  },
  {
    id: "HIPAA-164.316.7",
    name: "Policy Version Control",
    description:
      "Implement version control for all policies and procedures to track changes over time.",
    objective: "Maintain policy change history.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(iii)",
  },
  {
    id: "HIPAA-164.316.8",
    name: "Policy Review Schedule",
    description:
      "Establish a regular schedule for reviewing and updating security policies and procedures.",
    objective: "Ensure policies remain current.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(iii)",
  },
  {
    id: "HIPAA-164.316.9",
    name: "Policy Acknowledgment",
    description:
      "Require workforce members to acknowledge receipt and understanding of applicable policies and procedures.",
    objective: "Confirm workforce policy awareness.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(b)(2)(ii)",
  },
  {
    id: "HIPAA-164.316.10",
    name: "Procedure Documentation",
    description: "Document detailed procedures for implementing security policies and controls.",
    objective: "Provide implementation guidance.",
    category: "organizational",
    domain: "Policies and Procedures",
    ref: "§164.316(a)",
  },

  // Breach Notification - §164.400-410
  {
    id: "HIPAA-164.400.1",
    name: "Breach Definition and Assessment",
    description:
      "Establish process to assess whether acquisition, access, use, or disclosure of PHI is a breach requiring notification.",
    objective: "Systematically evaluate incidents for breach notification.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.402",
  },
  {
    id: "HIPAA-164.400.2",
    name: "Individual Breach Notification",
    description:
      "Notify affected individuals within 60 days of discovering a breach of unsecured PHI.",
    objective: "Provide timely notification to affected individuals.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.404",
  },
  {
    id: "HIPAA-164.400.3",
    name: "Media Breach Notification",
    description:
      "If a breach affects more than 500 residents of a state, notify prominent media outlets.",
    objective: "Provide public notification for large breaches.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.406",
  },
  {
    id: "HIPAA-164.400.4",
    name: "Secretary Breach Notification",
    description: "Notify the Secretary of HHS of breaches of unsecured PHI.",
    objective: "Report breaches to federal authorities.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.408",
  },
  {
    id: "HIPAA-164.400.5",
    name: "Breach Notification Content",
    description:
      "Include in breach notifications the nature of breach, types of information, steps individuals should take, and entity contact information.",
    objective: "Provide complete breach notification content.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.404(c)",
  },
  {
    id: "HIPAA-164.400.6",
    name: "Business Associate Breach Notification",
    description: "Business associates must notify covered entities of breaches within 60 days.",
    objective: "Ensure timely BA-to-CE breach communication.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.410",
  },
  {
    id: "HIPAA-164.400.7",
    name: "Breach Documentation",
    description:
      "Maintain documentation of all breach assessments, notifications, and related correspondence.",
    objective: "Document breach notification compliance.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.530(j)",
  },
  {
    id: "HIPAA-164.400.8",
    name: "Substitute Notice Procedures",
    description:
      "Provide substitute notice through website, media, or other means when contact information is insufficient.",
    objective: "Enable notification when direct contact not possible.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.404(d)(2)",
  },
  {
    id: "HIPAA-164.400.9",
    name: "Risk Assessment for Breach Determination",
    description:
      "Perform and document a risk assessment considering the nature and extent of PHI involved, unauthorized person who used the PHI, whether PHI was acquired or viewed, and extent to which risk to PHI has been mitigated.",
    objective: "Determine breach notification requirement systematically.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.402(2)",
  },
  {
    id: "HIPAA-164.400.10",
    name: "Breach Notification Timeliness",
    description:
      "Notify individuals without unreasonable delay and in no case later than 60 days following discovery.",
    objective: "Meet breach notification deadlines.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.404(b)",
  },
  {
    id: "HIPAA-164.400.11",
    name: "Annual Breach Report to HHS",
    description:
      "For breaches affecting fewer than 500 individuals, submit an annual log to the Secretary of HHS.",
    objective: "Report smaller breaches annually.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.408(c)",
  },
  {
    id: "HIPAA-164.400.12",
    name: "Urgent Breach Notification",
    description: "Notify HHS within 60 days for breaches affecting 500 or more individuals.",
    objective: "Report large breaches promptly.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.408(b)",
  },
  {
    id: "HIPAA-164.400.13",
    name: "Breach Investigation Procedures",
    description:
      "Establish procedures for investigating potential breaches, including evidence collection and analysis.",
    objective: "Enable thorough breach investigations.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.402",
  },
  {
    id: "HIPAA-164.400.14",
    name: "Notification Method Requirements",
    description:
      "Notifications must be provided via first-class mail or, if agreed upon, by email.",
    objective: "Use appropriate notification methods.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.404(d)(1)",
  },
  {
    id: "HIPAA-164.400.15",
    name: "Law Enforcement Delay",
    description:
      "Delay notification if law enforcement determines it would impede investigation or cause damage to national security.",
    objective: "Accommodate law enforcement needs.",
    category: "organizational",
    domain: "Breach Notification",
    ref: "§164.412",
  },

  // Uses and Disclosures - §164.502
  {
    id: "HIPAA-164.502.1",
    name: "Uses and Disclosures - Treatment",
    description: "A covered entity may use or disclose PHI for its own treatment activities.",
    objective: "Enable PHI use for patient care.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(a)(1)(ii)",
  },
  {
    id: "HIPAA-164.502.2",
    name: "Uses and Disclosures - Payment",
    description: "A covered entity may use or disclose PHI for its own payment activities.",
    objective: "Enable PHI use for payment and billing.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(a)(1)(ii)",
  },
  {
    id: "HIPAA-164.502.3",
    name: "Uses and Disclosures - Healthcare Operations",
    description: "A covered entity may use or disclose PHI for its own healthcare operations.",
    objective: "Enable PHI use for quality improvement and operations.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(a)(1)(ii)",
  },
  {
    id: "HIPAA-164.502.4",
    name: "Minimum Necessary Standard",
    description:
      "When using or disclosing PHI, make reasonable efforts to limit PHI to the minimum necessary.",
    objective: "Limit PHI exposure to necessary amounts.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(b)",
  },
  {
    id: "HIPAA-164.502.5",
    name: "Authorization Requirements",
    description:
      "Obtain valid authorization before using or disclosing PHI for purposes not permitted without authorization.",
    objective: "Obtain consent for non-TPO disclosures.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.508",
  },
  {
    id: "HIPAA-164.502.6",
    name: "De-identification Standard",
    description:
      "Health information that does not identify an individual and cannot reasonably be used to identify an individual is not PHI.",
    objective: "Enable use of de-identified data.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(d)",
  },
  {
    id: "HIPAA-164.502.7",
    name: "Limited Data Set",
    description:
      "A limited data set may be used or disclosed for research, public health, or health care operations with a data use agreement.",
    objective: "Enable limited data sharing with protections.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.514(e)",
  },
  {
    id: "HIPAA-164.502.8",
    name: "Disclosures to Personal Representatives",
    description: "Treat personal representatives as the individual for purposes of HIPAA.",
    objective: "Enable authorized representative access.",
    category: "organizational",
    domain: "Uses and Disclosures",
    ref: "§164.502(g)",
  },

  // Notice of Privacy Practices - §164.520
  {
    id: "HIPAA-164.520.1",
    name: "Notice of Privacy Practices",
    description:
      "Provide individuals with adequate notice of the uses and disclosures of PHI and individual rights.",
    objective: "Inform patients of privacy practices.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520",
  },
  {
    id: "HIPAA-164.520.2",
    name: "NPP Content Requirements",
    description:
      "Notice must include description of uses and disclosures, individual rights, covered entity duties, and contact information.",
    objective: "Include all required elements in privacy notice.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520(b)",
  },
  {
    id: "HIPAA-164.520.3",
    name: "NPP Distribution",
    description:
      "Provide notice to individuals at first service delivery and make notice available at service delivery site.",
    objective: "Distribute privacy notice to all patients.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520(c)",
  },
  {
    id: "HIPAA-164.520.4",
    name: "NPP Acknowledgment",
    description:
      "Make a good faith effort to obtain a written acknowledgment of receipt of the notice.",
    objective: "Document patient receipt of privacy notice.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520(c)(2)(ii)",
  },
  {
    id: "HIPAA-164.520.5",
    name: "NPP Updates",
    description:
      "Promptly revise the notice when there is a material change to uses, disclosures, rights, or other items.",
    objective: "Maintain current privacy notice.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520(b)(3)",
  },
  {
    id: "HIPAA-164.520.6",
    name: "NPP Electronic Distribution",
    description:
      "If covered entity maintains a website, prominently post the notice on the website.",
    objective: "Provide online access to privacy notice.",
    category: "organizational",
    domain: "Notice of Privacy Practices",
    ref: "§164.520(c)(3)(i)",
  },

  // Access to PHI - §164.524
  {
    id: "HIPAA-164.524.1",
    name: "Right of Access - Request Processing",
    description:
      "Provide individuals the right to inspect and obtain a copy of their PHI in a designated record set.",
    objective: "Enable patient access to their health records.",
    category: "technical",
    domain: "Access to PHI",
    ref: "§164.524(a)",
  },
  {
    id: "HIPAA-164.524.2",
    name: "Access Timeline",
    description:
      "Act on a request for access no later than 30 days after receipt, with one 30-day extension if needed.",
    objective: "Respond to access requests within required timeframes.",
    category: "organizational",
    domain: "Access to PHI",
    ref: "§164.524(b)(2)",
  },
  {
    id: "HIPAA-164.524.3",
    name: "Access Form and Format",
    description:
      "Provide the PHI in the form and format requested by the individual if readily producible.",
    objective: "Provide records in patient-preferred format.",
    category: "technical",
    domain: "Access to PHI",
    ref: "§164.524(c)(2)",
  },
  {
    id: "HIPAA-164.524.4",
    name: "Access Fees",
    description:
      "Fees for copies may not exceed the reasonable, cost-based fee for labor, supplies, and postage.",
    objective: "Limit fees to reasonable costs.",
    category: "organizational",
    domain: "Access to PHI",
    ref: "§164.524(c)(4)",
  },
  {
    id: "HIPAA-164.524.5",
    name: "Access Denial Grounds",
    description:
      "Document and communicate grounds for denial, such as psychotherapy notes or information compiled for legal proceedings.",
    objective: "Apply access denials appropriately.",
    category: "organizational",
    domain: "Access to PHI",
    ref: "§164.524(a)(2-3)",
  },
  {
    id: "HIPAA-164.524.6",
    name: "Access Review Rights",
    description:
      "For reviewable denials, provide access to a licensed healthcare professional for review.",
    objective: "Enable appeal of access denials.",
    category: "organizational",
    domain: "Access to PHI",
    ref: "§164.524(a)(4)",
  },
  {
    id: "HIPAA-164.524.7",
    name: "Third Party Access Requests",
    description:
      "Transmit PHI directly to a person designated by the individual if request is clear, conspicuous, and specific.",
    objective: "Enable directed access to third parties.",
    category: "technical",
    domain: "Access to PHI",
    ref: "§164.524(c)(3)",
  },

  // Amendment of PHI - §164.526
  {
    id: "HIPAA-164.526.1",
    name: "Right to Amendment",
    description: "Permit individuals to request amendment of PHI in a designated record set.",
    objective: "Enable patients to request corrections to their records.",
    category: "organizational",
    domain: "Amendment of PHI",
    ref: "§164.526(a)",
  },
  {
    id: "HIPAA-164.526.2",
    name: "Amendment Timeline",
    description:
      "Act on an amendment request no later than 60 days after receipt, with one 30-day extension if needed.",
    objective: "Respond to amendment requests timely.",
    category: "organizational",
    domain: "Amendment of PHI",
    ref: "§164.526(b)(2)",
  },
  {
    id: "HIPAA-164.526.3",
    name: "Amendment Denial Rights",
    description: "If amendment is denied, permit individual to submit a statement of disagreement.",
    objective: "Enable patient response to amendment denials.",
    category: "organizational",
    domain: "Amendment of PHI",
    ref: "§164.526(d)",
  },
  {
    id: "HIPAA-164.526.4",
    name: "Amendment Notification",
    description:
      "If an amendment is accepted, make reasonable efforts to inform persons who the covered entity knows have received the PHI.",
    objective: "Distribute amendments to recipients.",
    category: "organizational",
    domain: "Amendment of PHI",
    ref: "§164.526(c)(3)",
  },

  // Accounting of Disclosures - §164.528
  {
    id: "HIPAA-164.528.1",
    name: "Right to Accounting of Disclosures",
    description:
      "Provide individuals the right to receive an accounting of disclosures of PHI made by the covered entity.",
    objective: "Track and report PHI disclosures.",
    category: "technical",
    domain: "Accounting of Disclosures",
    ref: "§164.528(a)",
  },
  {
    id: "HIPAA-164.528.2",
    name: "Accounting Content",
    description:
      "Accounting must include date, name of recipient, address, and description of PHI disclosed and purpose.",
    objective: "Provide complete disclosure information.",
    category: "technical",
    domain: "Accounting of Disclosures",
    ref: "§164.528(b)",
  },
  {
    id: "HIPAA-164.528.3",
    name: "Accounting Timeline",
    description:
      "Provide the accounting within 60 days of request, with one 30-day extension if needed.",
    objective: "Deliver accounting within required timeframe.",
    category: "organizational",
    domain: "Accounting of Disclosures",
    ref: "§164.528(c)(1)",
  },
  {
    id: "HIPAA-164.528.4",
    name: "Accounting Period",
    description:
      "Accounting must cover disclosures made during the six years prior to the request.",
    objective: "Provide comprehensive disclosure history.",
    category: "organizational",
    domain: "Accounting of Disclosures",
    ref: "§164.528(a)(1)",
  },
  {
    id: "HIPAA-164.528.5",
    name: "Disclosure Tracking System",
    description:
      "Implement a system to track disclosures that are subject to accounting requirements.",
    objective: "Enable disclosure tracking automation.",
    category: "technical",
    domain: "Accounting of Disclosures",
    ref: "§164.528(a)",
  },

  // Administrative Requirements - §164.530
  {
    id: "HIPAA-164.530.1",
    name: "Personnel Designations",
    description:
      "Designate a privacy official and a contact person responsible for receiving complaints.",
    objective: "Assign privacy leadership.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(a)",
  },
  {
    id: "HIPAA-164.530.2",
    name: "Training",
    description:
      "Train all members of the workforce on the policies and procedures necessary for them to perform their functions.",
    objective: "Educate workforce on privacy requirements.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(b)",
  },
  {
    id: "HIPAA-164.530.3",
    name: "Safeguards",
    description:
      "Have in place appropriate administrative, technical, and physical safeguards to protect the privacy of PHI.",
    objective: "Implement privacy protections.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(c)",
  },
  {
    id: "HIPAA-164.530.4",
    name: "Complaints",
    description:
      "Provide a process for individuals to make complaints concerning the covered entity's policies and procedures or its compliance with such policies and procedures.",
    objective: "Enable privacy complaint handling.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(d)",
  },
  {
    id: "HIPAA-164.530.5",
    name: "Sanctions",
    description:
      "Apply appropriate sanctions against members of the workforce who fail to comply with privacy policies and procedures.",
    objective: "Enforce privacy compliance.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(e)",
  },
  {
    id: "HIPAA-164.530.6",
    name: "Mitigation",
    description:
      "Mitigate, to the extent practicable, any harmful effect that is known to the covered entity of a use or disclosure in violation of its policies and procedures.",
    objective: "Minimize harm from privacy violations.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(f)",
  },
  {
    id: "HIPAA-164.530.7",
    name: "Refraining from Intimidating or Retaliatory Acts",
    description:
      "Not intimidate, threaten, coerce, discriminate against, or take other retaliatory action against any individual for exercising any right or participating in any process under the Privacy Rule.",
    objective: "Protect individuals from retaliation.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(g)",
  },
  {
    id: "HIPAA-164.530.8",
    name: "Waiver of Rights Prohibition",
    description:
      "Not require individuals to waive their rights under the Privacy Rule as a condition of treatment, payment, enrollment, or eligibility for benefits.",
    objective: "Preserve individual privacy rights.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(h)",
  },
  {
    id: "HIPAA-164.530.9",
    name: "Documentation Retention",
    description:
      "Retain required documentation for six years from the date of creation or the date when it last was in effect.",
    objective: "Preserve compliance records.",
    category: "organizational",
    domain: "Administrative Requirements",
    ref: "§164.530(j)",
  },
];
