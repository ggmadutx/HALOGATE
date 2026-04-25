import { ControlDefinition } from "./types";

export const ISO27001_CONTROLS: ControlDefinition[] = [
  {
    id: "ISO27001-A.5.1",
    name: "Policies for Information Security",
    description:
      "Management direction for information security shall be established through documented policies that are approved, published, and communicated to employees and relevant external parties.",
    objective:
      "Provide management direction and support for information security in accordance with business requirements and relevant laws and regulations.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.1",
  },
  {
    id: "ISO27001-A.5.2",
    name: "Information Security Roles",
    description:
      "Information security roles and responsibilities shall be defined and allocated to appropriate personnel with clear accountabilities.",
    objective: "Ensure clear ownership and accountability for information security activities.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.2",
  },
  {
    id: "ISO27001-A.5.3",
    name: "Segregation of Duties",
    description:
      "Conflicting duties and areas of responsibility shall be segregated to reduce opportunities for unauthorized modification or misuse.",
    objective: "Reduce the risk of fraud and errors through separation of critical functions.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.3",
  },
  {
    id: "ISO27001-A.5.4",
    name: "Management Responsibilities",
    description:
      "Management shall require all personnel to apply information security in accordance with established policies and procedures.",
    objective: "Ensure management actively supports and enforces security requirements.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.4",
  },
  {
    id: "ISO27001-A.5.5",
    name: "Contact with Authorities",
    description:
      "Appropriate contacts with relevant authorities shall be maintained for incident reporting and coordination.",
    objective: "Facilitate timely communication with law enforcement and regulatory bodies.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.5",
  },
  {
    id: "ISO27001-A.5.6",
    name: "Contact with Special Interest Groups",
    description:
      "Appropriate contacts with special interest groups or security forums shall be maintained for threat intelligence.",
    objective:
      "Stay informed about security threats and best practices through industry collaboration.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.6",
  },
  {
    id: "ISO27001-A.5.7",
    name: "Threat Intelligence",
    description:
      "Information relating to information security threats shall be collected and analyzed to produce threat intelligence.",
    objective:
      "Enable proactive threat identification and response through intelligence gathering.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.7",
  },
  {
    id: "ISO27001-A.5.8",
    name: "Security in Project Management",
    description:
      "Information security shall be integrated into project management regardless of the type of project.",
    objective: "Ensure security requirements are addressed throughout project lifecycles.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.8",
  },
  {
    id: "ISO27001-A.5.9",
    name: "Inventory of Information",
    description:
      "An inventory of information and other associated assets shall be developed and maintained.",
    objective: "Enable proper protection by knowing what assets exist and their value.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.9",
  },
  {
    id: "ISO27001-A.5.10",
    name: "Acceptable Use of Information",
    description:
      "Rules for the acceptable use of information and other associated assets shall be identified and documented.",
    objective:
      "Ensure personnel understand permitted and prohibited uses of organizational assets.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.10",
  },
  {
    id: "ISO27001-A.5.11",
    name: "Return of Assets",
    description:
      "Personnel and other interested parties shall return all organizational assets upon change or termination of employment.",
    objective: "Prevent loss of organizational assets when relationships end.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.11",
  },
  {
    id: "ISO27001-A.5.12",
    name: "Classification of Information",
    description:
      "Information shall be classified according to the information security needs of the organization.",
    objective: "Ensure information receives an appropriate level of protection.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.12",
  },
  {
    id: "ISO27001-A.5.13",
    name: "Labelling of Information",
    description:
      "An appropriate set of procedures for labelling information shall be developed in accordance with classification scheme.",
    objective: "Enable users to recognize and handle information appropriately.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.13",
  },
  {
    id: "ISO27001-A.5.14",
    name: "Information Transfer",
    description:
      "Information transfer rules, procedures, or agreements shall be in place for all types of transfer within and outside the organization.",
    objective: "Maintain information security during transfer activities.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.14",
  },
  {
    id: "ISO27001-A.5.15",
    name: "Access Control",
    description:
      "Rules to control physical and logical access to information shall be established based on business and security requirements.",
    objective: "Ensure authorized access and prevent unauthorized access to information.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.15",
  },
  {
    id: "ISO27001-A.5.16",
    name: "Identity Management",
    description: "The full lifecycle of identities shall be managed.",
    objective: "Ensure unique identification and appropriate identity lifecycle management.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.16",
  },
  {
    id: "ISO27001-A.5.17",
    name: "Authentication Information",
    description:
      "Allocation and management of authentication information shall be controlled by a management process.",
    objective: "Protect authentication credentials throughout their lifecycle.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.17",
  },
  {
    id: "ISO27001-A.5.18",
    name: "Access Rights",
    description:
      "Access rights to information and other associated assets shall be provisioned, reviewed, modified, and removed.",
    objective: "Ensure access rights remain appropriate and are properly managed.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.18",
  },
  {
    id: "ISO27001-A.5.19",
    name: "Information Security in Supplier Relationships",
    description:
      "Processes for managing information security risks associated with use of suppliers shall be defined and implemented.",
    objective: "Protect organizational assets accessible by suppliers.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.19",
  },
  {
    id: "ISO27001-A.5.20",
    name: "Addressing Security in Supplier Agreements",
    description:
      "Relevant information security requirements shall be established and agreed with each supplier.",
    objective: "Contractually bind suppliers to information security requirements.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.20",
  },
  {
    id: "ISO27001-A.5.21",
    name: "Managing Security in ICT Supply Chain",
    description:
      "Processes for managing information security risks associated with the ICT products and services supply chain shall be defined.",
    objective: "Address security risks inherent in ICT supply chains.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.21",
  },
  {
    id: "ISO27001-A.5.22",
    name: "Monitoring of Supplier Services",
    description:
      "The organization shall regularly monitor, review, and audit supplier service delivery.",
    objective: "Ensure suppliers maintain agreed security requirements.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.22",
  },
  {
    id: "ISO27001-A.5.23",
    name: "Security for Cloud Services",
    description:
      "Processes for acquisition, use, management, and exit from cloud services shall be established.",
    objective: "Appropriately manage security aspects of cloud service usage.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.23",
  },
  {
    id: "ISO27001-A.5.24",
    name: "Security Incident Management Planning",
    description:
      "The organization shall plan and prepare for managing information security incidents.",
    objective: "Enable effective and consistent incident response.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.24",
  },
  {
    id: "ISO27001-A.5.25",
    name: "Assessment and Decision on Security Events",
    description:
      "The organization shall assess information security events and decide if they should be categorized as incidents.",
    objective: "Ensure appropriate triage and categorization of security events.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.25",
  },
  {
    id: "ISO27001-A.5.26",
    name: "Response to Security Incidents",
    description:
      "Information security incidents shall be responded to in accordance with documented procedures.",
    objective: "Ensure consistent and effective incident response.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.26",
  },
  {
    id: "ISO27001-A.5.27",
    name: "Learning from Security Incidents",
    description: "Knowledge gained from security incidents shall be used to strengthen controls.",
    objective: "Improve security posture through incident lessons learned.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.27",
  },
  {
    id: "ISO27001-A.5.28",
    name: "Collection of Evidence",
    description:
      "The organization shall establish procedures for identification, collection, and preservation of evidence.",
    objective: "Enable effective investigation and potential legal action.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.28",
  },
  {
    id: "ISO27001-A.5.29",
    name: "Security During Disruption",
    description:
      "The organization shall plan how to maintain security at an appropriate level during disruption.",
    objective: "Maintain security controls during business continuity events.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.29",
  },
  {
    id: "ISO27001-A.5.30",
    name: "ICT Readiness for Business Continuity",
    description:
      "ICT readiness shall be planned, implemented, maintained, and tested based on business continuity objectives.",
    objective: "Ensure ICT systems can support business continuity.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.30",
  },
  {
    id: "ISO27001-A.5.31",
    name: "Legal and Regulatory Requirements",
    description:
      "Legal, statutory, regulatory, and contractual requirements shall be identified and documented.",
    objective: "Ensure awareness and compliance with applicable requirements.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.31",
  },
  {
    id: "ISO27001-A.5.32",
    name: "Intellectual Property Rights",
    description:
      "The organization shall implement appropriate procedures to ensure compliance with intellectual property requirements.",
    objective: "Protect intellectual property and respect third-party rights.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.32",
  },
  {
    id: "ISO27001-A.5.33",
    name: "Protection of Records",
    description:
      "Records shall be protected from loss, destruction, falsification, and unauthorized access.",
    objective: "Maintain integrity and availability of organizational records.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.33",
  },
  {
    id: "ISO27001-A.5.34",
    name: "Privacy and Protection of PII",
    description:
      "The organization shall identify and meet requirements for privacy and protection of personally identifiable information.",
    objective: "Ensure compliance with privacy laws and regulations.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.34",
  },
  {
    id: "ISO27001-A.5.35",
    name: "Independent Review of Security",
    description:
      "The organization's approach to managing information security shall be reviewed independently at planned intervals.",
    objective: "Obtain objective assurance on security management effectiveness.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.35",
  },
  {
    id: "ISO27001-A.5.36",
    name: "Compliance with Security Policies",
    description:
      "Compliance with information security policy, standards, and rules shall be regularly reviewed.",
    objective: "Ensure adherence to established security requirements.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.36",
  },
  {
    id: "ISO27001-A.5.37",
    name: "Documented Operating Procedures",
    description:
      "Operating procedures for information processing facilities shall be documented and made available.",
    objective: "Ensure consistent and correct operation of processing facilities.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "A.5.37",
  },
  {
    id: "ISO27001-A.6.1",
    name: "Screening",
    description:
      "Background verification checks on all candidates for employment shall be carried out in accordance with laws and ethics.",
    objective: "Reduce risk of hiring individuals who pose security threats.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.1",
  },
  {
    id: "ISO27001-A.6.2",
    name: "Terms and Conditions of Employment",
    description:
      "Employment contractual agreements shall state the employee's and organization's responsibilities for information security.",
    objective: "Establish clear security expectations and obligations.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.2",
  },
  {
    id: "ISO27001-A.6.3",
    name: "Security Awareness Training",
    description:
      "Personnel and relevant interested parties shall receive appropriate security awareness education and training.",
    objective: "Ensure personnel are competent in security responsibilities.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.3",
  },
  {
    id: "ISO27001-A.6.4",
    name: "Disciplinary Process",
    description:
      "A disciplinary process shall be formalized and communicated to take action against personnel who have committed security violations.",
    objective: "Deter security violations through enforced consequences.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.4",
  },
  {
    id: "ISO27001-A.6.5",
    name: "Responsibilities After Termination",
    description:
      "Information security responsibilities that remain valid after termination or change of employment shall be defined and enforced.",
    objective: "Maintain confidentiality obligations beyond employment.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.5",
  },
  {
    id: "ISO27001-A.6.6",
    name: "Confidentiality Agreements",
    description:
      "Confidentiality or non-disclosure agreements reflecting needs for protection of information shall be identified and signed.",
    objective: "Legally bind personnel to confidentiality requirements.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.6",
  },
  {
    id: "ISO27001-A.6.7",
    name: "Remote Working",
    description:
      "Security measures shall be implemented when personnel are working remotely to protect information.",
    objective: "Extend security controls to remote working environments.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.7",
  },
  {
    id: "ISO27001-A.6.8",
    name: "Information Security Event Reporting",
    description:
      "The organization shall provide a mechanism for personnel to report observed security events through appropriate channels.",
    objective: "Enable timely detection of security events through user reporting.",
    category: "organizational",
    domain: "People Controls",
    ref: "A.6.8",
  },
  {
    id: "ISO27001-A.7.1",
    name: "Physical Security Perimeters",
    description:
      "Security perimeters shall be defined and used to protect areas containing information and information processing facilities.",
    objective: "Establish physical boundaries for security zones.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.1",
  },
  {
    id: "ISO27001-A.7.2",
    name: "Physical Entry",
    description:
      "Secure areas shall be protected by appropriate entry controls to ensure only authorized personnel are allowed access.",
    objective: "Control access to sensitive physical areas.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.2",
  },
  {
    id: "ISO27001-A.7.3",
    name: "Securing Offices and Facilities",
    description:
      "Physical security for offices, rooms, and facilities shall be designed and implemented.",
    objective: "Protect work areas from unauthorized access.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.3",
  },
  {
    id: "ISO27001-A.7.4",
    name: "Physical Security Monitoring",
    description: "Premises shall be continuously monitored for unauthorized physical access.",
    objective: "Detect unauthorized physical access attempts.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.4",
  },
  {
    id: "ISO27001-A.7.5",
    name: "Protecting Against Physical Threats",
    description:
      "Protection against physical and environmental threats such as natural disasters and malicious attack shall be designed.",
    objective: "Reduce risk from environmental and physical threats.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.5",
  },
  {
    id: "ISO27001-A.7.6",
    name: "Working in Secure Areas",
    description: "Security measures for working in secure areas shall be designed and implemented.",
    objective: "Maintain security when working in sensitive areas.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.6",
  },
  {
    id: "ISO27001-A.7.7",
    name: "Clear Desk and Clear Screen",
    description:
      "Clear desk rules for papers and removable storage media and clear screen rules shall be defined and enforced.",
    objective: "Reduce risk of unauthorized access to information left unattended.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.7",
  },
  {
    id: "ISO27001-A.7.8",
    name: "Equipment Siting and Protection",
    description:
      "Equipment shall be sited and protected to reduce risks from environmental threats and unauthorized access.",
    objective: "Physically protect information processing equipment.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.8",
  },
  {
    id: "ISO27001-A.7.9",
    name: "Security of Assets Off-Premises",
    description:
      "Off-site assets shall be protected taking into account the different risks of working outside organization premises.",
    objective: "Extend protection to assets used outside controlled areas.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.9",
  },
  {
    id: "ISO27001-A.7.10",
    name: "Storage Media",
    description:
      "Storage media shall be managed through their lifecycle including acquisition, use, transportation, and disposal.",
    objective: "Protect information throughout the media lifecycle.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.10",
  },
  {
    id: "ISO27001-A.7.11",
    name: "Supporting Utilities",
    description:
      "Information processing facilities shall be protected from power failures and other disruptions caused by failures in utilities.",
    objective: "Ensure continuous operation of critical systems.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.11",
  },
  {
    id: "ISO27001-A.7.12",
    name: "Cabling Security",
    description:
      "Cables carrying power or data or supporting information services shall be protected from interception or damage.",
    objective: "Protect communications infrastructure from tampering.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.12",
  },
  {
    id: "ISO27001-A.7.13",
    name: "Equipment Maintenance",
    description:
      "Equipment shall be maintained correctly to ensure availability, integrity, and continued operation.",
    objective: "Maintain equipment in proper working condition.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.13",
  },
  {
    id: "ISO27001-A.7.14",
    name: "Secure Disposal of Equipment",
    description:
      "Items of equipment containing storage media shall be verified to ensure sensitive data has been removed or overwritten.",
    objective: "Prevent data recovery from disposed equipment.",
    category: "physical",
    domain: "Physical Controls",
    ref: "A.7.14",
  },
  {
    id: "ISO27001-A.8.1",
    name: "User Endpoint Devices",
    description:
      "Information stored on, processed by, or accessible via user endpoint devices shall be protected.",
    objective: "Secure laptops, mobile devices, and other endpoints.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.1",
  },
  {
    id: "ISO27001-A.8.2",
    name: "Privileged Access Rights",
    description:
      "The allocation and use of privileged access rights shall be restricted and managed.",
    objective: "Control and monitor use of administrative privileges.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.2",
  },
  {
    id: "ISO27001-A.8.3",
    name: "Information Access Restriction",
    description:
      "Access to information and application system functions shall be restricted in accordance with access control policy.",
    objective: "Enforce least privilege access to information.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.3",
  },
  {
    id: "ISO27001-A.8.4",
    name: "Access to Source Code",
    description:
      "Read and write access to source code, development tools, and software libraries shall be appropriately managed.",
    objective: "Protect intellectual property and prevent unauthorized changes.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.4",
  },
  {
    id: "ISO27001-A.8.5",
    name: "Secure Authentication",
    description:
      "Secure authentication technologies and procedures shall be implemented based on access restrictions.",
    objective: "Verify user identity before granting access.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.5",
  },
  {
    id: "ISO27001-A.8.6",
    name: "Capacity Management",
    description:
      "The use of resources shall be monitored and adjusted and projections made of future capacity requirements.",
    objective: "Ensure adequate capacity for business needs.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.6",
  },
  {
    id: "ISO27001-A.8.7",
    name: "Protection Against Malware",
    description:
      "Protection against malware shall be implemented and supported by appropriate user awareness.",
    objective: "Prevent and detect malicious software.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.7",
  },
  {
    id: "ISO27001-A.8.8",
    name: "Management of Technical Vulnerabilities",
    description:
      "Information about technical vulnerabilities of information systems shall be obtained and appropriate measures taken.",
    objective: "Identify and remediate technical vulnerabilities.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.8",
  },
  {
    id: "ISO27001-A.8.9",
    name: "Configuration Management",
    description:
      "Configurations including security configurations of hardware, software, services, and networks shall be established and managed.",
    objective: "Maintain secure and consistent system configurations.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.9",
  },
  {
    id: "ISO27001-A.8.10",
    name: "Information Deletion",
    description:
      "Information stored in systems, devices, or other storage media shall be deleted when no longer required.",
    objective: "Ensure timely deletion of unnecessary information.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.10",
  },
  {
    id: "ISO27001-A.8.11",
    name: "Data Masking",
    description:
      "Data masking shall be used in accordance with access policies to limit exposure of sensitive information.",
    objective: "Protect sensitive data through obfuscation techniques.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.11",
  },
  {
    id: "ISO27001-A.8.12",
    name: "Data Leakage Prevention",
    description:
      "Data leakage prevention measures shall be applied to systems, networks, and devices that process sensitive information.",
    objective: "Prevent unauthorized disclosure of sensitive data.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.12",
  },
  {
    id: "ISO27001-A.8.13",
    name: "Information Backup",
    description:
      "Backup copies of information, software, and systems shall be maintained and regularly tested.",
    objective: "Enable recovery of information and systems.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.13",
  },
  {
    id: "ISO27001-A.8.14",
    name: "Redundancy of Processing Facilities",
    description:
      "Information processing facilities shall be implemented with redundancy sufficient to meet availability requirements.",
    objective: "Ensure system availability through redundancy.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.14",
  },
  {
    id: "ISO27001-A.8.15",
    name: "Logging",
    description:
      "Logs that record activities, exceptions, faults, and other relevant events shall be produced and protected.",
    objective: "Enable detection and investigation of security events.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.15",
  },
  {
    id: "ISO27001-A.8.16",
    name: "Monitoring Activities",
    description: "Networks, systems, and applications shall be monitored for anomalous behavior.",
    objective: "Detect potential security incidents through monitoring.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.16",
  },
  {
    id: "ISO27001-A.8.17",
    name: "Clock Synchronization",
    description:
      "The clocks of all relevant information processing systems shall be synchronized to an approved time source.",
    objective: "Enable accurate correlation of events across systems.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.17",
  },
  {
    id: "ISO27001-A.8.18",
    name: "Use of Privileged Utility Programs",
    description:
      "The use of utility programs that can override system and application controls shall be restricted and controlled.",
    objective: "Prevent misuse of system utilities.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.18",
  },
  {
    id: "ISO27001-A.8.19",
    name: "Installation of Software on Operational Systems",
    description:
      "Procedures shall be implemented to securely manage software installation on operational systems.",
    objective: "Control changes to production environments.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.19",
  },
  {
    id: "ISO27001-A.8.20",
    name: "Networks Security",
    description:
      "Networks and network devices shall be secured, managed, and controlled to protect information.",
    objective: "Protect information in transit and network infrastructure.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.20",
  },
  {
    id: "ISO27001-A.8.21",
    name: "Security of Network Services",
    description:
      "Security mechanisms, service levels, and management requirements of all network services shall be identified and managed.",
    objective: "Ensure network services meet security requirements.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.21",
  },
  {
    id: "ISO27001-A.8.22",
    name: "Segregation of Networks",
    description:
      "Groups of information services, users, and information systems shall be segregated in networks.",
    objective: "Limit spread of security incidents through segmentation.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.22",
  },
  {
    id: "ISO27001-A.8.23",
    name: "Web Filtering",
    description:
      "Access to external websites shall be managed to reduce exposure to malicious content.",
    objective: "Prevent access to malicious or inappropriate web content.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.23",
  },
  {
    id: "ISO27001-A.8.24",
    name: "Use of Cryptography",
    description: "Rules for the effective use of cryptography shall be defined and implemented.",
    objective: "Protect confidentiality and integrity through encryption.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.24",
  },
  {
    id: "ISO27001-A.8.25",
    name: "Secure Development Life Cycle",
    description:
      "Rules for the secure development of software and systems shall be established and applied.",
    objective: "Build security into development processes.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.25",
  },
  {
    id: "ISO27001-A.8.26",
    name: "Application Security Requirements",
    description:
      "Information security requirements shall be identified, specified, and approved when developing applications.",
    objective: "Define security requirements for application development.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.26",
  },
  {
    id: "ISO27001-A.8.27",
    name: "Secure System Architecture",
    description:
      "Principles for secure systems engineering shall be established and applied in information system development.",
    objective: "Apply security architecture principles consistently.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.27",
  },
  {
    id: "ISO27001-A.8.28",
    name: "Secure Coding",
    description: "Secure coding principles shall be applied to software development.",
    objective: "Prevent introduction of vulnerabilities through coding practices.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.28",
  },
  {
    id: "ISO27001-A.8.29",
    name: "Security Testing in Development",
    description:
      "Security testing processes shall be defined and implemented in the development lifecycle.",
    objective: "Identify vulnerabilities before deployment.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.29",
  },
  {
    id: "ISO27001-A.8.30",
    name: "Outsourced Development",
    description:
      "The organization shall direct, monitor, and review activities related to outsourced system development.",
    objective: "Maintain security oversight of outsourced development.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.30",
  },
  {
    id: "ISO27001-A.8.31",
    name: "Separation of Development, Test, and Production",
    description:
      "Development, testing, and production environments shall be separated to reduce risks.",
    objective: "Prevent unauthorized changes to production systems.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.31",
  },
  {
    id: "ISO27001-A.8.32",
    name: "Change Management",
    description:
      "Changes to information processing facilities and information systems shall be subject to change management procedures.",
    objective: "Control changes to minimize security impact.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.32",
  },
  {
    id: "ISO27001-A.8.33",
    name: "Test Information",
    description: "Test information shall be appropriately selected, protected, and managed.",
    objective: "Protect sensitive data used in testing.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.33",
  },
  {
    id: "ISO27001-A.8.34",
    name: "Protection of Information Systems During Audit Testing",
    description:
      "Audit tests and activities involving verification of operational systems shall be planned and agreed.",
    objective: "Minimize disruption from security audits.",
    category: "technical",
    domain: "Technological Controls",
    ref: "A.8.34",
  },

  // Extended Organizational Controls - Governance & Compliance
  {
    id: "ISO27001-EXT-5.38",
    name: "Security Governance Committee",
    description:
      "A security governance committee shall be established with defined membership, meeting frequency, and decision-making authority to oversee the information security program.",
    objective: "Ensure executive-level oversight and strategic direction for information security.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.38",
  },
  {
    id: "ISO27001-EXT-5.39",
    name: "Risk Appetite Statement",
    description:
      "The organization shall define and document its risk appetite for information security risks, including tolerance levels for different risk categories.",
    objective: "Provide clear guidance for risk-based decision making.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.39",
  },
  {
    id: "ISO27001-EXT-5.40",
    name: "Security Metrics and KPIs",
    description:
      "Key performance indicators and metrics for information security shall be defined, measured, and reported to management at planned intervals.",
    objective: "Enable data-driven security management and continuous improvement.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.40",
  },
  {
    id: "ISO27001-EXT-5.41",
    name: "Security Budget Management",
    description:
      "Adequate budget shall be allocated for information security activities, with processes for tracking expenditure and demonstrating return on investment.",
    objective: "Ensure sufficient resources are available for security initiatives.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.41",
  },
  {
    id: "ISO27001-EXT-5.42",
    name: "Regulatory Change Management",
    description:
      "Processes shall be established to identify, assess, and respond to changes in applicable laws, regulations, and contractual requirements.",
    objective: "Maintain ongoing compliance with evolving regulatory landscape.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.42",
  },
  {
    id: "ISO27001-EXT-5.43",
    name: "Third-Party Risk Tiering",
    description:
      "Suppliers and third parties shall be classified into risk tiers based on access to systems, data sensitivity, and criticality to operations.",
    objective: "Apply proportionate controls based on third-party risk levels.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.43",
  },
  {
    id: "ISO27001-EXT-5.44",
    name: "Security Exception Management",
    description:
      "A formal process shall be established for requesting, approving, documenting, and periodically reviewing security policy exceptions.",
    objective: "Manage deviations from security requirements in a controlled manner.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.44",
  },
  {
    id: "ISO27001-EXT-5.45",
    name: "Data Retention Compliance",
    description:
      "Data retention schedules shall be defined for all information categories, with automated controls to enforce retention periods and deletion requirements.",
    objective:
      "Ensure compliance with legal retention requirements and data minimization principles.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.45",
  },
  {
    id: "ISO27001-EXT-5.46",
    name: "Cross-Border Data Transfer Controls",
    description:
      "Appropriate safeguards shall be implemented for international data transfers including legal mechanisms, encryption, and transfer impact assessments.",
    objective: "Ensure lawful and secure cross-border data flows.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.46",
  },
  {
    id: "ISO27001-EXT-5.47",
    name: "Security Awareness Measurement",
    description:
      "The effectiveness of security awareness programs shall be measured through phishing simulations, assessments, and behavioral metrics.",
    objective: "Validate and improve security awareness program effectiveness.",
    category: "organizational",
    domain: "Organizational Controls",
    ref: "EXT-5.47",
  },

  // Extended People Controls - Training, Awareness, and Contractor Management
  {
    id: "ISO27001-EXT-6.9",
    name: "Role-Based Security Training",
    description:
      "Specialized security training shall be provided based on job roles, including enhanced training for privileged users, developers, and administrators.",
    objective: "Ensure personnel have role-appropriate security competencies.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.9",
  },
  {
    id: "ISO27001-EXT-6.10",
    name: "Security Champion Program",
    description:
      "A network of security champions shall be established across business units to promote security awareness and serve as local security contacts.",
    objective: "Embed security culture throughout the organization.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.10",
  },
  {
    id: "ISO27001-EXT-6.11",
    name: "Contractor Security Management",
    description:
      "Contractors and temporary workers shall be subject to appropriate screening, security agreements, and access controls commensurate with their access requirements.",
    objective: "Manage security risks from non-permanent personnel.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.11",
  },
  {
    id: "ISO27001-EXT-6.12",
    name: "Insider Threat Program",
    description:
      "Controls shall be implemented to detect, prevent, and respond to insider threats including behavioral monitoring and access anomaly detection.",
    objective: "Mitigate risks from malicious or negligent insiders.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.12",
  },
  {
    id: "ISO27001-EXT-6.13",
    name: "Security Onboarding Process",
    description:
      "New personnel shall complete security onboarding including policy acknowledgment, initial training, and account provisioning before accessing systems.",
    objective: "Ensure new personnel understand security requirements from day one.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.13",
  },
  {
    id: "ISO27001-EXT-6.14",
    name: "Security Exit Process",
    description:
      "A formal security exit process shall be followed for departing personnel including access revocation, asset return, and knowledge transfer.",
    objective: "Prevent security exposures during employment transitions.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.14",
  },
  {
    id: "ISO27001-EXT-6.15",
    name: "Phishing Awareness Training",
    description:
      "Regular phishing simulation exercises and targeted training shall be conducted to improve personnel ability to recognize and report social engineering attacks.",
    objective: "Build resilience against phishing and social engineering attacks.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.15",
  },
  {
    id: "ISO27001-EXT-6.16",
    name: "Privileged User Training",
    description:
      "Personnel with privileged access shall receive enhanced training on secure administration practices, attack techniques, and incident recognition.",
    objective: "Ensure privileged users understand heightened security responsibilities.",
    category: "organizational",
    domain: "People Controls",
    ref: "EXT-6.16",
  },

  // Extended Physical Controls - Environmental Protection and Equipment Security
  {
    id: "ISO27001-EXT-7.15",
    name: "Environmental Monitoring Systems",
    description:
      "Automated environmental monitoring shall be implemented for temperature, humidity, water detection, and air quality in data processing facilities.",
    objective: "Enable early detection of environmental threats.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.15",
  },
  {
    id: "ISO27001-EXT-7.16",
    name: "Fire Suppression Systems",
    description:
      "Appropriate fire detection and suppression systems shall be installed in areas containing critical information processing equipment.",
    objective: "Protect information processing facilities from fire damage.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.16",
  },
  {
    id: "ISO27001-EXT-7.17",
    name: "Physical Access Logging",
    description:
      "Access to secure areas shall be logged with sufficient detail to support investigation and shall be retained in accordance with legal requirements.",
    objective: "Maintain audit trail of physical access to sensitive areas.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.17",
  },
  {
    id: "ISO27001-EXT-7.18",
    name: "Visitor Management",
    description:
      "Visitors to secure areas shall be registered, escorted, and their access limited to authorized areas with appropriate supervision.",
    objective: "Control and monitor visitor access to facilities.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.18",
  },
  {
    id: "ISO27001-EXT-7.19",
    name: "Delivery and Loading Areas",
    description:
      "Delivery and loading areas shall be controlled and isolated from information processing facilities to prevent unauthorized access.",
    objective: "Prevent unauthorized access through delivery areas.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.19",
  },
  {
    id: "ISO27001-EXT-7.20",
    name: "Uninterruptible Power Supply",
    description:
      "Critical information processing facilities shall be protected by uninterruptible power supplies and backup power generation where appropriate.",
    objective: "Ensure continuous power supply to critical systems.",
    category: "physical",
    domain: "Physical Controls",
    ref: "EXT-7.20",
  },

  // Extended Technological Controls - Cryptography, Development, and Network Security
  {
    id: "ISO27001-EXT-8.35",
    name: "Cryptographic Key Management",
    description:
      "Comprehensive key management procedures shall be implemented covering key generation, distribution, storage, rotation, and destruction.",
    objective: "Ensure cryptographic keys are protected throughout their lifecycle.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.35",
  },
  {
    id: "ISO27001-EXT-8.36",
    name: "Certificate Management",
    description:
      "Digital certificates shall be managed through their lifecycle including issuance, renewal, revocation, and expiration monitoring.",
    objective: "Maintain valid and trusted digital certificates.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.36",
  },
  {
    id: "ISO27001-EXT-8.37",
    name: "Encryption at Rest",
    description:
      "Sensitive data shall be encrypted when stored on servers, databases, storage systems, and removable media using approved algorithms.",
    objective: "Protect stored data from unauthorized access.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.37",
  },
  {
    id: "ISO27001-EXT-8.38",
    name: "Encryption in Transit",
    description:
      "Data in transit shall be protected using encryption including TLS for web traffic, encrypted connections for remote access, and secure file transfer protocols.",
    objective: "Protect data during transmission across networks.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.38",
  },
  {
    id: "ISO27001-EXT-8.39",
    name: "API Security",
    description:
      "Application programming interfaces shall be secured through authentication, authorization, rate limiting, input validation, and encryption.",
    objective: "Protect APIs from abuse and exploitation.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.39",
  },
  {
    id: "ISO27001-EXT-8.40",
    name: "Container Security",
    description:
      "Container technologies shall be secured through image scanning, runtime protection, network policies, and secure orchestration configurations.",
    objective: "Secure containerized applications and infrastructure.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.40",
  },
  {
    id: "ISO27001-EXT-8.41",
    name: "Cloud Security Configuration",
    description:
      "Cloud services shall be configured securely following cloud security best practices and the shared responsibility model.",
    objective: "Maintain security in cloud environments.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.41",
  },
  {
    id: "ISO27001-EXT-8.42",
    name: "Zero Trust Architecture",
    description:
      "Zero trust principles shall be applied requiring verification of all access requests regardless of network location.",
    objective: "Reduce implicit trust and improve access security.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.42",
  },
  {
    id: "ISO27001-EXT-8.43",
    name: "Security Information and Event Management",
    description:
      "A SIEM solution shall be implemented to collect, correlate, and analyze security events across systems and applications.",
    objective: "Enable comprehensive security monitoring and threat detection.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.43",
  },
  {
    id: "ISO27001-EXT-8.44",
    name: "Vulnerability Scanning",
    description:
      "Automated vulnerability scanning shall be performed regularly on systems, applications, and network infrastructure with results tracked to remediation.",
    objective: "Continuously identify and address security vulnerabilities.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.44",
  },
  {
    id: "ISO27001-EXT-8.45",
    name: "Penetration Testing",
    description:
      "Regular penetration testing shall be conducted by qualified personnel to identify exploitable vulnerabilities in systems and applications.",
    objective: "Validate security controls through adversarial testing.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.45",
  },
  {
    id: "ISO27001-EXT-8.46",
    name: "Intrusion Detection and Prevention",
    description:
      "Intrusion detection and prevention systems shall be deployed to monitor network traffic and system activities for malicious behavior.",
    objective: "Detect and prevent network-based attacks.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.46",
  },
  {
    id: "ISO27001-EXT-8.47",
    name: "Security Orchestration and Automation",
    description:
      "Security orchestration, automation, and response capabilities shall be implemented to improve incident response efficiency.",
    objective: "Accelerate detection and response through automation.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.47",
  },
  {
    id: "ISO27001-EXT-8.48",
    name: "Mobile Device Management",
    description:
      "Mobile devices accessing organizational resources shall be managed through MDM solutions enforcing security policies and enabling remote wipe.",
    objective: "Secure mobile devices and protect organizational data.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.48",
  },
  {
    id: "ISO27001-EXT-8.49",
    name: "Secure Software Supply Chain",
    description:
      "Controls shall be implemented to verify the integrity and security of third-party software components and dependencies.",
    objective: "Prevent supply chain attacks through software dependencies.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.49",
  },
  {
    id: "ISO27001-EXT-8.50",
    name: "Database Security",
    description:
      "Database security controls shall be implemented including access controls, encryption, activity monitoring, and regular security assessments.",
    objective: "Protect databases containing sensitive information.",
    category: "technical",
    domain: "Technological Controls",
    ref: "EXT-8.50",
  },
];
