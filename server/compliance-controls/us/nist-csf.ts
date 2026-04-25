export interface ControlDefinition {
  id: string;
  name: string;
  description: string;
  objective: string;
  category: "organizational" | "technical" | "physical";
  domain: string;
  ref: string;
}

export const NIST_CSF_CONTROLS: ControlDefinition[] = [
  // ============================================
  // GOVERN (GV) - Governance Function
  // ============================================

  // GV.OC - Organizational Context
  {
    id: "NIST-CSF-GV.OC-01",
    name: "Organizational Mission Understanding",
    description:
      "The organizational mission is understood and informs cybersecurity risk management decisions. Leadership defines and communicates organizational objectives that guide cybersecurity strategy.",
    objective:
      "Ensure cybersecurity decisions align with organizational mission, objectives, and stakeholder expectations.",
    category: "organizational",
    domain: "GOVERN - Organizational Context",
    ref: "GV.OC-01",
  },
  {
    id: "NIST-CSF-GV.OC-02",
    name: "Internal Stakeholder Identification",
    description:
      "Internal stakeholders understand their roles and responsibilities relating to cybersecurity risk management. Clear accountability is established for security functions across the organization.",
    objective:
      "Define and communicate cybersecurity roles and responsibilities to all internal stakeholders.",
    category: "organizational",
    domain: "GOVERN - Organizational Context",
    ref: "GV.OC-02",
  },
  {
    id: "NIST-CSF-GV.OC-03",
    name: "Legal and Regulatory Requirements",
    description:
      "Legal, regulatory, and contractual requirements regarding cybersecurity are understood and managed. Compliance obligations are tracked and integrated into risk management processes.",
    objective:
      "Maintain awareness and compliance with all applicable cybersecurity legal and regulatory requirements.",
    category: "organizational",
    domain: "GOVERN - Organizational Context",
    ref: "GV.OC-03",
  },
  {
    id: "NIST-CSF-GV.OC-04",
    name: "Critical Objectives and Dependencies",
    description:
      "Critical objectives, capabilities, and services that stakeholders depend on or expect from the organization are understood and communicated across relevant parties.",
    objective: "Identify and protect critical business functions and stakeholder dependencies.",
    category: "organizational",
    domain: "GOVERN - Organizational Context",
    ref: "GV.OC-04",
  },
  {
    id: "NIST-CSF-GV.OC-05",
    name: "Outcomes and Priorities",
    description:
      "Outcomes, capabilities, and services that the organization depends on are understood and communicated. Dependencies on external parties are identified and managed.",
    objective:
      "Understand organizational dependencies and establish priorities for cybersecurity protection.",
    category: "organizational",
    domain: "GOVERN - Organizational Context",
    ref: "GV.OC-05",
  },

  // GV.RM - Risk Management Strategy
  {
    id: "NIST-CSF-GV.RM-01",
    name: "Risk Management Objectives",
    description:
      "Risk management objectives are established and agreed to by organizational stakeholders. A formal risk appetite and tolerance framework guides decision-making.",
    objective: "Establish clear risk management objectives aligned with organizational strategy.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-01",
  },
  {
    id: "NIST-CSF-GV.RM-02",
    name: "Risk Appetite Statement",
    description:
      "Risk appetite and risk tolerance statements are established, communicated, and maintained. These statements guide the level of risk the organization is willing to accept.",
    objective:
      "Define and communicate organizational risk appetite to enable consistent risk decisions.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-02",
  },
  {
    id: "NIST-CSF-GV.RM-03",
    name: "Strategic Risk Integration",
    description:
      "Cybersecurity risk management activities and outcomes are included in enterprise risk management processes. Cyber risks are elevated to board-level visibility.",
    objective: "Integrate cybersecurity risk management with enterprise-wide risk governance.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-03",
  },
  {
    id: "NIST-CSF-GV.RM-04",
    name: "Strategic Direction Alignment",
    description:
      "Strategic direction that describes appropriate risk response options is established and communicated. Risk treatment decisions are documented and justified.",
    objective:
      "Ensure risk response strategies align with organizational objectives and risk appetite.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-04",
  },

  // GV.RR - Roles, Responsibilities, and Authorities
  {
    id: "NIST-CSF-GV.RR-01",
    name: "Organizational Leadership Accountability",
    description:
      "Organizational leadership is responsible and accountable for cybersecurity risk and fosters a culture that is risk-aware, ethical, and continually improving.",
    objective: "Establish executive accountability for cybersecurity risk management.",
    category: "organizational",
    domain: "GOVERN - Roles and Responsibilities",
    ref: "GV.RR-01",
  },
  {
    id: "NIST-CSF-GV.RR-02",
    name: "Roles and Responsibilities Definition",
    description:
      "Roles, responsibilities, and authorities related to cybersecurity risk management are established, communicated, understood, and enforced across the organization.",
    objective: "Ensure clear ownership and accountability for cybersecurity activities.",
    category: "organizational",
    domain: "GOVERN - Roles and Responsibilities",
    ref: "GV.RR-02",
  },
  {
    id: "NIST-CSF-GV.RR-03",
    name: "Adequate Resources Allocation",
    description:
      "Adequate resources are allocated commensurate with the cybersecurity risk strategy, roles, responsibilities, and policies. Budget and staffing support security objectives.",
    objective: "Provide sufficient resources to implement and maintain cybersecurity controls.",
    category: "organizational",
    domain: "GOVERN - Roles and Responsibilities",
    ref: "GV.RR-03",
  },
  {
    id: "NIST-CSF-GV.RR-04",
    name: "Cybersecurity in HR Practices",
    description:
      "Cybersecurity is included in human resources practices including position descriptions, candidate screening, onboarding, performance management, and termination procedures.",
    objective: "Integrate cybersecurity requirements throughout the employee lifecycle.",
    category: "organizational",
    domain: "GOVERN - Roles and Responsibilities",
    ref: "GV.RR-04",
  },

  // GV.PO - Policy
  {
    id: "NIST-CSF-GV.PO-01",
    name: "Cybersecurity Policy Establishment",
    description:
      "Policy for managing cybersecurity risks is established based on organizational context, cybersecurity strategy, and priorities. Policies are documented and approved by leadership.",
    objective: "Establish formal cybersecurity policies aligned with organizational risk strategy.",
    category: "organizational",
    domain: "GOVERN - Policy",
    ref: "GV.PO-01",
  },
  {
    id: "NIST-CSF-GV.PO-02",
    name: "Policy Review and Update",
    description:
      "Cybersecurity policy is reviewed, updated, communicated, and enforced to reflect changes in requirements, threats, technology, and organizational mission.",
    objective:
      "Maintain current and effective cybersecurity policies through regular review cycles.",
    category: "organizational",
    domain: "GOVERN - Policy",
    ref: "GV.PO-02",
  },

  // GV.SC - Supply Chain Risk Management
  {
    id: "NIST-CSF-GV.SC-01",
    name: "Supply Chain Risk Management Program",
    description:
      "A cyber supply chain risk management program, strategy, objectives, policies, and processes are established and agreed to by organizational stakeholders.",
    objective:
      "Establish governance framework for managing cybersecurity risks in the supply chain.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-01",
  },
  {
    id: "NIST-CSF-GV.SC-02",
    name: "Supplier Assessment and Prioritization",
    description:
      "Cybersecurity roles and responsibilities for suppliers, customers, and partners are established, communicated, and coordinated internally and externally.",
    objective: "Define and communicate cybersecurity expectations across the supply chain.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-02",
  },
  {
    id: "NIST-CSF-GV.SC-03",
    name: "Supply Chain Security Requirements",
    description:
      "Cybersecurity supply chain risk management is integrated into cybersecurity and enterprise risk management, risk assessment, and improvement processes.",
    objective: "Embed supply chain risk considerations into overall risk management activities.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-03",
  },

  // ============================================
  // IDENTIFY (ID) - Identify Function
  // ============================================

  // ID.AM - Asset Management
  {
    id: "NIST-CSF-ID.AM-01",
    name: "Hardware Asset Inventory",
    description:
      "Inventories of hardware managed by the organization are maintained. Physical devices and systems are cataloged with ownership, location, and criticality information.",
    objective: "Maintain comprehensive visibility of all hardware assets within the organization.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-01",
  },
  {
    id: "NIST-CSF-ID.AM-02",
    name: "Software Asset Inventory",
    description:
      "Inventories of software, services, and systems managed by the organization are maintained. Applications and platforms are tracked with licensing and version information.",
    objective: "Maintain comprehensive visibility of all software assets and their configurations.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-02",
  },
  {
    id: "NIST-CSF-ID.AM-03",
    name: "Network Communication Mapping",
    description:
      "Representations of the organization's authorized network communication and internal and external network data flows are maintained.",
    objective: "Understand and document network architecture and data flow patterns.",
    category: "technical",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-03",
  },
  {
    id: "NIST-CSF-ID.AM-04",
    name: "External Service Provider Inventory",
    description:
      "Inventories of services provided by suppliers are maintained. Third-party services are documented with contracts, SLAs, and security requirements.",
    objective: "Track and manage external service dependencies and their security posture.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-04",
  },
  {
    id: "NIST-CSF-ID.AM-05",
    name: "Asset Prioritization",
    description:
      "Assets are prioritized based on classification, criticality, resources, and mission value. Protection efforts are focused on the most important assets.",
    objective: "Enable risk-based resource allocation through asset criticality assessment.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-05",
  },
  {
    id: "NIST-CSF-ID.AM-07",
    name: "Data Asset Inventory",
    description:
      "Inventories of data and corresponding metadata for designated data types are maintained. Data classification and handling requirements are documented.",
    objective: "Maintain visibility and control over organizational data assets.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-07",
  },
  {
    id: "NIST-CSF-ID.AM-08",
    name: "System Access Management",
    description:
      "Systems, hardware, software, and services are managed consistent with the organization's hardware, software, data, and content management policies.",
    objective:
      "Ensure consistent management of technology assets according to organizational policies.",
    category: "technical",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-08",
  },

  // ID.RA - Risk Assessment
  {
    id: "NIST-CSF-ID.RA-01",
    name: "Vulnerability Identification",
    description:
      "Vulnerabilities in assets are identified, validated, and recorded. Vulnerability scanning and assessment processes are established and maintained.",
    objective: "Systematically identify and document security vulnerabilities across all assets.",
    category: "technical",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-01",
  },
  {
    id: "NIST-CSF-ID.RA-02",
    name: "Threat Intelligence Integration",
    description:
      "Cyber threat intelligence is received from information sharing forums and sources. Threat information is analyzed and integrated into risk assessments.",
    objective: "Leverage threat intelligence to inform risk assessment and defensive strategies.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-02",
  },
  {
    id: "NIST-CSF-ID.RA-03",
    name: "Threat Identification",
    description:
      "Internal and external threats to the organization are identified and documented. Threat actors, capabilities, and likely attack vectors are analyzed.",
    objective: "Understand the threat landscape applicable to the organization.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-03",
  },
  {
    id: "NIST-CSF-ID.RA-04",
    name: "Impact Analysis",
    description:
      "Potential impacts and likelihoods of threats exploiting vulnerabilities are identified. Business impact analysis informs risk prioritization.",
    objective: "Assess and quantify potential business impacts from cybersecurity incidents.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-04",
  },
  {
    id: "NIST-CSF-ID.RA-05",
    name: "Risk Determination",
    description:
      "Threats, vulnerabilities, likelihoods, and impacts are used to understand inherent risk and inform risk response prioritization decisions.",
    objective: "Determine risk levels through systematic analysis of threats and vulnerabilities.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-05",
  },
  {
    id: "NIST-CSF-ID.RA-06",
    name: "Risk Response Selection",
    description:
      "Risk responses are chosen, prioritized, planned, tracked, and communicated. Response options include accept, avoid, mitigate, share, or transfer.",
    objective: "Select and implement appropriate risk treatment strategies.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-06",
  },

  // ID.IM - Improvement
  {
    id: "NIST-CSF-ID.IM-01",
    name: "Improvement Identification",
    description:
      "Improvements are identified from evaluations, security tests, exercises, and operational findings. Lessons learned feed continuous improvement processes.",
    objective: "Drive continuous improvement through systematic evaluation and learning.",
    category: "organizational",
    domain: "IDENTIFY - Improvement",
    ref: "ID.IM-01",
  },
  {
    id: "NIST-CSF-ID.IM-02",
    name: "Improvement Implementation",
    description:
      "Improvements are prioritized and implemented based on risk assessment, cost-benefit analysis, and resource availability.",
    objective: "Execute improvement initiatives to strengthen cybersecurity posture.",
    category: "organizational",
    domain: "IDENTIFY - Improvement",
    ref: "ID.IM-02",
  },

  // ============================================
  // PROTECT (PR) - Protect Function
  // ============================================

  // PR.AA - Identity Management, Authentication, and Access Control
  {
    id: "NIST-CSF-PR.AA-01",
    name: "Identity Management",
    description:
      "Identities and credentials for authorized users, services, and hardware are managed by the organization. Identity lifecycle processes are established.",
    objective:
      "Maintain effective identity management for all entities accessing organizational resources.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-01",
  },
  {
    id: "NIST-CSF-PR.AA-02",
    name: "Identity Proofing",
    description:
      "Identities are proofed and bound to credentials based on the context of interactions. Strong identity verification is required for high-risk access.",
    objective: "Ensure identities are verified appropriately before granting access credentials.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-02",
  },
  {
    id: "NIST-CSF-PR.AA-03",
    name: "User Authentication",
    description:
      "Users, services, and hardware are authenticated. Multi-factor authentication is implemented for privileged and remote access.",
    objective: "Verify identity of all entities before granting access to systems and data.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-03",
  },
  {
    id: "NIST-CSF-PR.AA-04",
    name: "Identity Assertions",
    description:
      "Identity assertions are protected from replay and other attacks. Tokens and credentials are secured during transmission and storage.",
    objective: "Protect authentication mechanisms from compromise and abuse.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-04",
  },
  {
    id: "NIST-CSF-PR.AA-05",
    name: "Access Permissions Management",
    description:
      "Access permissions, entitlements, and authorizations are defined and managed consistent with the principles of least privilege and separation of duties.",
    objective: "Implement least privilege access controls across all systems and data.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-05",
  },
  {
    id: "NIST-CSF-PR.AA-06",
    name: "Physical Access Management",
    description:
      "Physical access to assets is managed, monitored, and enforced commensurate with risk. Access controls protect facilities and equipment.",
    objective: "Control physical access to protect critical infrastructure and assets.",
    category: "physical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-06",
  },

  // PR.AT - Awareness and Training
  {
    id: "NIST-CSF-PR.AT-01",
    name: "Security Awareness Program",
    description:
      "Personnel are provided with awareness and training so that they possess the knowledge and skills to perform general tasks with cybersecurity risks in mind.",
    objective: "Build security awareness across all personnel to reduce human-factor risks.",
    category: "organizational",
    domain: "PROTECT - Awareness and Training",
    ref: "PR.AT-01",
  },
  {
    id: "NIST-CSF-PR.AT-02",
    name: "Specialized Role Training",
    description:
      "Individuals in specialized roles are provided with awareness and training so that they possess the knowledge and skills to perform relevant tasks.",
    objective: "Ensure personnel in security-sensitive roles have appropriate expertise.",
    category: "organizational",
    domain: "PROTECT - Awareness and Training",
    ref: "PR.AT-02",
  },

  // PR.DS - Data Security
  {
    id: "NIST-CSF-PR.DS-01",
    name: "Data-at-Rest Protection",
    description:
      "The confidentiality, integrity, and availability of data-at-rest are protected. Encryption and access controls secure stored data.",
    objective: "Protect sensitive data from unauthorized access while in storage.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-01",
  },
  {
    id: "NIST-CSF-PR.DS-02",
    name: "Data-in-Transit Protection",
    description:
      "The confidentiality, integrity, and availability of data-in-transit are protected. Encryption secures data during transmission.",
    objective: "Protect sensitive data from interception during network transmission.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-02",
  },
  {
    id: "NIST-CSF-PR.DS-10",
    name: "Data-in-Use Protection",
    description:
      "The confidentiality, integrity, and availability of data-in-use are protected. Memory protection and secure processing environments are implemented.",
    objective: "Protect sensitive data while being actively processed.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-10",
  },
  {
    id: "NIST-CSF-PR.DS-11",
    name: "Data Backup and Recovery",
    description:
      "Backups of data are created, protected, maintained, and tested. Recovery capabilities ensure business continuity.",
    objective: "Ensure data can be recovered following incidents or disasters.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-11",
  },

  // PR.PS - Platform Security
  {
    id: "NIST-CSF-PR.PS-01",
    name: "Configuration Management",
    description:
      "Configuration management practices are established and applied. Baseline configurations are documented and deviations are tracked.",
    objective: "Maintain secure and consistent system configurations across the environment.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-01",
  },
  {
    id: "NIST-CSF-PR.PS-02",
    name: "Software Maintenance",
    description:
      "Software is maintained, replaced, and removed commensurate with risk. Patches are applied and end-of-life software is retired.",
    objective: "Keep software current and secure through effective maintenance practices.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-02",
  },
  {
    id: "NIST-CSF-PR.PS-03",
    name: "Hardware Maintenance",
    description:
      "Hardware is maintained, replaced, and removed commensurate with risk. Physical assets are managed throughout their lifecycle.",
    objective: "Maintain hardware security and reliability through proper lifecycle management.",
    category: "physical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-03",
  },
  {
    id: "NIST-CSF-PR.PS-04",
    name: "Log Record Generation",
    description:
      "Log records are generated and made available for continuous monitoring. Logging configurations capture security-relevant events.",
    objective:
      "Enable security monitoring and incident investigation through comprehensive logging.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-04",
  },
  {
    id: "NIST-CSF-PR.PS-05",
    name: "Installation and Execution Controls",
    description:
      "Installation and execution of unauthorized software are prevented. Application whitelisting and code signing are implemented.",
    objective: "Prevent execution of malicious or unauthorized software on organizational systems.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-05",
  },
  {
    id: "NIST-CSF-PR.PS-06",
    name: "Secure Development Practices",
    description:
      "Secure software development practices are integrated into the development lifecycle. Security testing is performed throughout development.",
    objective: "Build security into software from the design phase through deployment.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-06",
  },

  // PR.IR - Technology Infrastructure Resilience
  {
    id: "NIST-CSF-PR.IR-01",
    name: "Network Protection",
    description:
      "Networks and environments are protected from unauthorized logical access and usage. Network segmentation and security controls are implemented.",
    objective: "Protect network infrastructure from unauthorized access and malicious activity.",
    category: "technical",
    domain: "PROTECT - Infrastructure Resilience",
    ref: "PR.IR-01",
  },
  {
    id: "NIST-CSF-PR.IR-02",
    name: "Technology Asset Protection",
    description:
      "Technology assets are protected from environmental threats. Physical and environmental controls safeguard infrastructure.",
    objective: "Protect technology infrastructure from environmental hazards and physical threats.",
    category: "physical",
    domain: "PROTECT - Infrastructure Resilience",
    ref: "PR.IR-02",
  },
  {
    id: "NIST-CSF-PR.IR-03",
    name: "Resilience Mechanisms",
    description:
      "Mechanisms are implemented to achieve resilience requirements in normal and adverse situations. Redundancy and failover capabilities are established.",
    objective: "Ensure technology infrastructure can withstand and recover from disruptions.",
    category: "technical",
    domain: "PROTECT - Infrastructure Resilience",
    ref: "PR.IR-03",
  },
  {
    id: "NIST-CSF-PR.IR-04",
    name: "Resource Adequacy",
    description:
      "Adequate resource capacity to ensure availability is maintained. Capacity planning prevents resource exhaustion.",
    objective:
      "Maintain sufficient resources to support operations during peak and adverse conditions.",
    category: "technical",
    domain: "PROTECT - Infrastructure Resilience",
    ref: "PR.IR-04",
  },

  // ============================================
  // DETECT (DE) - Detect Function
  // ============================================

  // DE.CM - Continuous Monitoring
  {
    id: "NIST-CSF-DE.CM-01",
    name: "Network Monitoring",
    description:
      "Networks and network services are monitored to find potentially adverse events. Network traffic analysis and intrusion detection are implemented.",
    objective: "Detect malicious network activity and anomalies through continuous monitoring.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-01",
  },
  {
    id: "NIST-CSF-DE.CM-02",
    name: "Physical Environment Monitoring",
    description:
      "The physical environment is monitored to find potentially adverse events. Physical security systems detect unauthorized access attempts.",
    objective: "Detect physical security incidents and environmental threats.",
    category: "physical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-02",
  },
  {
    id: "NIST-CSF-DE.CM-03",
    name: "Personnel Activity Monitoring",
    description:
      "Personnel activity is monitored to find potentially adverse events. User behavior analytics identify anomalous activities.",
    objective: "Detect insider threats and compromised accounts through activity monitoring.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-03",
  },
  {
    id: "NIST-CSF-DE.CM-06",
    name: "External Service Provider Monitoring",
    description:
      "External service provider activities are monitored to find potentially adverse events. Third-party access and actions are logged and reviewed.",
    objective:
      "Maintain visibility into external party activities affecting organizational security.",
    category: "organizational",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-06",
  },
  {
    id: "NIST-CSF-DE.CM-09",
    name: "Computing Hardware Monitoring",
    description:
      "Computing hardware and devices are monitored to find potentially adverse events. Endpoint detection and response capabilities are deployed.",
    objective: "Detect malicious activity and compromises on endpoint devices.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-09",
  },

  // DE.AE - Adverse Event Analysis
  {
    id: "NIST-CSF-DE.AE-02",
    name: "Event Correlation and Analysis",
    description:
      "Potentially adverse events are analyzed to better understand associated activities. Security information and event management correlates data sources.",
    objective: "Analyze security events to understand attack patterns and scope.",
    category: "technical",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-02",
  },
  {
    id: "NIST-CSF-DE.AE-03",
    name: "Information Correlation",
    description:
      "Information is correlated from multiple sources to identify threat patterns. Threat intelligence is integrated with event analysis.",
    objective: "Enhance detection accuracy through multi-source data correlation.",
    category: "technical",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-03",
  },
  {
    id: "NIST-CSF-DE.AE-04",
    name: "Impact Estimation",
    description:
      "The estimated impact and scope of adverse events are understood. Incident severity assessment guides response prioritization.",
    objective: "Assess incident impact to enable appropriate response escalation.",
    category: "organizational",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-04",
  },
  {
    id: "NIST-CSF-DE.AE-06",
    name: "Incident Alert Generation",
    description:
      "Information on adverse events is provided to authorized personnel and tools. Alerting mechanisms notify appropriate responders.",
    objective: "Ensure timely notification of security events to enable rapid response.",
    category: "technical",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-06",
  },
  {
    id: "NIST-CSF-DE.AE-07",
    name: "Cyber Threat Intelligence Integration",
    description:
      "Cyber threat intelligence and other contextual information are integrated into event analysis. External threat data enhances detection capabilities.",
    objective: "Leverage threat intelligence to improve detection of known attack patterns.",
    category: "technical",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-07",
  },
  {
    id: "NIST-CSF-DE.AE-08",
    name: "Incident Declaration",
    description:
      "Incidents are declared when adverse events meet defined incident criteria. Formal incident declaration triggers response procedures.",
    objective: "Ensure appropriate incidents are formally declared to initiate response.",
    category: "organizational",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-08",
  },

  // ============================================
  // RESPOND (RS) - Respond Function
  // ============================================

  // RS.MA - Incident Management
  {
    id: "NIST-CSF-RS.MA-01",
    name: "Incident Response Plan",
    description:
      "The incident response plan is executed in coordination with relevant third parties once an incident is declared. Response procedures are activated.",
    objective: "Execute coordinated incident response following established procedures.",
    category: "organizational",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-01",
  },
  {
    id: "NIST-CSF-RS.MA-02",
    name: "Incident Reporting",
    description:
      "Incident reports are triaged and validated. Incident documentation supports analysis and regulatory reporting requirements.",
    objective: "Document and validate incidents to support response and reporting.",
    category: "organizational",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-02",
  },
  {
    id: "NIST-CSF-RS.MA-03",
    name: "Incident Categorization",
    description:
      "Incidents are categorized and prioritized based on impact, scope, and urgency. Severity levels guide resource allocation.",
    objective: "Prioritize incident response efforts based on business impact.",
    category: "organizational",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-03",
  },
  {
    id: "NIST-CSF-RS.MA-04",
    name: "Incident Escalation",
    description:
      "Incidents are escalated or elevated as needed based on defined criteria. Escalation paths ensure appropriate authority and resources.",
    objective: "Ensure incidents receive appropriate management attention and resources.",
    category: "organizational",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-04",
  },
  {
    id: "NIST-CSF-RS.MA-05",
    name: "Incident Response Forensics",
    description:
      "The criteria for initiating incident response forensic activities are applied. Digital forensics preserve evidence and support investigation.",
    objective: "Preserve evidence and conduct forensic analysis when warranted.",
    category: "technical",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-05",
  },

  // RS.AN - Incident Analysis
  {
    id: "NIST-CSF-RS.AN-03",
    name: "Root Cause Analysis",
    description:
      "Analysis is performed to establish what has taken place during an incident and the root cause. Investigation identifies attack vectors and vulnerabilities.",
    objective: "Understand incident root causes to prevent recurrence.",
    category: "organizational",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-03",
  },
  {
    id: "NIST-CSF-RS.AN-06",
    name: "Containment Action Analysis",
    description:
      "Actions performed during the investigation are recorded. Containment activities and their effectiveness are documented.",
    objective: "Document response actions to support lessons learned and legal proceedings.",
    category: "organizational",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-06",
  },
  {
    id: "NIST-CSF-RS.AN-07",
    name: "Incident Data Collection",
    description:
      "Incident data and metadata are collected and their integrity and provenance are preserved. Chain of custody is maintained.",
    objective: "Collect and preserve incident evidence with integrity for analysis and legal use.",
    category: "technical",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-07",
  },
  {
    id: "NIST-CSF-RS.AN-08",
    name: "Eradication and Recovery Estimation",
    description:
      "The magnitude of an incident is estimated so the proper extent of eradication and recovery actions can be determined.",
    objective: "Scope incident impact to guide eradication and recovery planning.",
    category: "organizational",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-08",
  },

  // RS.CO - Incident Response Reporting and Communication
  {
    id: "NIST-CSF-RS.CO-02",
    name: "Internal Incident Reporting",
    description:
      "Internal and external stakeholders are notified of incidents as required. Communication plans ensure timely and appropriate notification.",
    objective: "Communicate incident information to stakeholders according to requirements.",
    category: "organizational",
    domain: "RESPOND - Incident Communication",
    ref: "RS.CO-02",
  },
  {
    id: "NIST-CSF-RS.CO-03",
    name: "Information Sharing",
    description:
      "Information is shared with designated internal and external stakeholders. Coordination with partners and authorities supports response.",
    objective: "Share incident information to enable coordinated response and community defense.",
    category: "organizational",
    domain: "RESPOND - Incident Communication",
    ref: "RS.CO-03",
  },

  // RS.MI - Incident Mitigation
  {
    id: "NIST-CSF-RS.MI-01",
    name: "Incident Containment",
    description:
      "Incidents are contained to prevent further damage. Isolation and containment actions limit incident scope.",
    objective: "Limit incident impact through rapid containment actions.",
    category: "technical",
    domain: "RESPOND - Incident Mitigation",
    ref: "RS.MI-01",
  },
  {
    id: "NIST-CSF-RS.MI-02",
    name: "Incident Eradication",
    description:
      "Incidents are eradicated through removal of malicious artifacts and remediation of vulnerabilities. Threat actors are expelled from the environment.",
    objective: "Remove threats and vulnerabilities to prevent incident recurrence.",
    category: "technical",
    domain: "RESPOND - Incident Mitigation",
    ref: "RS.MI-02",
  },

  // ============================================
  // RECOVER (RC) - Recover Function
  // ============================================

  // RC.RP - Incident Recovery Plan Execution
  {
    id: "NIST-CSF-RC.RP-01",
    name: "Recovery Plan Execution",
    description:
      "The recovery portion of the incident response plan is executed once the incident is contained. Business continuity procedures are activated.",
    objective: "Restore normal operations following incident containment.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-01",
  },
  {
    id: "NIST-CSF-RC.RP-02",
    name: "Recovery Action Selection",
    description:
      "Recovery actions are selected, scoped, prioritized, and performed. Restoration activities address critical functions first.",
    objective: "Prioritize recovery actions based on business criticality.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-02",
  },
  {
    id: "NIST-CSF-RC.RP-03",
    name: "Backup Integrity Verification",
    description:
      "The integrity of backups and other restoration assets is verified before using them for restoration. Clean backups are confirmed.",
    objective: "Ensure recovery uses uncompromised backup data.",
    category: "technical",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-03",
  },
  {
    id: "NIST-CSF-RC.RP-04",
    name: "Critical Function Restoration",
    description:
      "Critical mission functions and cybersecurity capabilities are considered to prioritize recovery. Business-critical systems are restored first.",
    objective: "Prioritize restoration of essential business functions.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-04",
  },
  {
    id: "NIST-CSF-RC.RP-05",
    name: "Recovery Verification",
    description:
      "The integrity of restored assets is verified and systems and services are restored. Post-recovery testing confirms functionality.",
    objective: "Confirm systems are fully functional and secure after restoration.",
    category: "technical",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-05",
  },
  {
    id: "NIST-CSF-RC.RP-06",
    name: "Recovery Conclusion Declaration",
    description:
      "The end of incident recovery is declared based on criteria and any residual issues are documented. Formal closure documents lessons learned.",
    objective: "Formally conclude recovery efforts and transition to normal operations.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-06",
  },

  // RC.CO - Recovery Communication
  {
    id: "NIST-CSF-RC.CO-03",
    name: "Recovery Status Communication",
    description:
      "Recovery activities and progress in restoring operational capabilities are communicated to designated internal and external stakeholders.",
    objective: "Keep stakeholders informed of recovery progress and timeline.",
    category: "organizational",
    domain: "RECOVER - Recovery Communication",
    ref: "RC.CO-03",
  },
  {
    id: "NIST-CSF-RC.CO-04",
    name: "Public Information Updates",
    description:
      "Public updates on incident recovery are shared using approved methods and messaging. Reputation management supports recovery.",
    objective: "Manage public communications during and after incident recovery.",
    category: "organizational",
    domain: "RECOVER - Recovery Communication",
    ref: "RC.CO-04",
  },

  // ============================================
  // ADDITIONAL GOVERN (GV) CONTROLS
  // ============================================

  // GV.OV - Oversight
  {
    id: "NIST-CSF-GV.OV-01",
    name: "Board-Level Cybersecurity Oversight",
    description:
      "The board of directors or equivalent governing body exercises oversight of cybersecurity risk management activities and outcomes through regular briefings and reporting.",
    objective: "Ensure executive and board-level visibility into cybersecurity posture and risk.",
    category: "organizational",
    domain: "GOVERN - Oversight",
    ref: "GV.OV-01",
  },
  {
    id: "NIST-CSF-GV.OV-02",
    name: "Cybersecurity Governance Committee",
    description:
      "A cybersecurity governance committee or steering group is established to provide cross-functional oversight, prioritize initiatives, and allocate resources.",
    objective: "Provide structured governance oversight for cybersecurity programs.",
    category: "organizational",
    domain: "GOVERN - Oversight",
    ref: "GV.OV-02",
  },
  {
    id: "NIST-CSF-GV.OV-03",
    name: "Performance Metrics and Reporting",
    description:
      "Cybersecurity performance metrics and key risk indicators are established, tracked, and reported to leadership on a regular cadence.",
    objective: "Enable data-driven cybersecurity governance through measurable outcomes.",
    category: "organizational",
    domain: "GOVERN - Oversight",
    ref: "GV.OV-03",
  },

  // Additional GV.PO - Policy Controls
  {
    id: "NIST-CSF-GV.PO-03",
    name: "Policy Exception Management",
    description:
      "A formal process is established to request, review, approve, and track exceptions to cybersecurity policies. Exceptions are time-bound and documented.",
    objective: "Manage policy exceptions consistently while maintaining accountability.",
    category: "organizational",
    domain: "GOVERN - Policy",
    ref: "GV.PO-03",
  },
  {
    id: "NIST-CSF-GV.PO-04",
    name: "Policy Awareness and Acknowledgment",
    description:
      "Personnel are required to acknowledge awareness and understanding of cybersecurity policies. Acknowledgment records are maintained for compliance purposes.",
    objective: "Ensure personnel understand and commit to cybersecurity policy requirements.",
    category: "organizational",
    domain: "GOVERN - Policy",
    ref: "GV.PO-04",
  },
  {
    id: "NIST-CSF-GV.PO-05",
    name: "Standards and Procedures Documentation",
    description:
      "Detailed standards, procedures, and guidelines are developed to operationalize cybersecurity policies. Documentation provides actionable implementation guidance.",
    objective: "Translate policies into actionable standards and procedures.",
    category: "organizational",
    domain: "GOVERN - Policy",
    ref: "GV.PO-05",
  },

  // Additional GV.SC - Supply Chain Controls
  {
    id: "NIST-CSF-GV.SC-04",
    name: "Supplier Cybersecurity Assessments",
    description:
      "Suppliers and third parties are assessed for cybersecurity risks before engagement and periodically thereafter. Assessment results inform risk-based decisions.",
    objective: "Evaluate supplier cybersecurity posture to inform partnership decisions.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-04",
  },
  {
    id: "NIST-CSF-GV.SC-05",
    name: "Contractual Security Requirements",
    description:
      "Cybersecurity requirements are included in contracts and service level agreements with suppliers. Contract terms address security controls, audit rights, and incident notification.",
    objective: "Establish enforceable cybersecurity obligations with third parties.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-05",
  },
  {
    id: "NIST-CSF-GV.SC-06",
    name: "Supply Chain Incident Response",
    description:
      "Procedures for responding to cybersecurity incidents originating from or affecting suppliers are established. Coordination mechanisms enable joint incident response.",
    objective: "Enable rapid response to supply chain cybersecurity incidents.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-06",
  },
  {
    id: "NIST-CSF-GV.SC-07",
    name: "Software Supply Chain Security",
    description:
      "The security of software supply chain is managed including software composition analysis, dependency tracking, and secure software acquisition practices.",
    objective: "Protect against software supply chain attacks and vulnerabilities.",
    category: "technical",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-07",
  },
  {
    id: "NIST-CSF-GV.SC-08",
    name: "Supply Chain Continuity Planning",
    description:
      "Business continuity considerations for critical suppliers are addressed. Alternative suppliers or contingency plans mitigate supply chain disruptions.",
    objective: "Ensure operational resilience against supply chain disruptions.",
    category: "organizational",
    domain: "GOVERN - Supply Chain Risk Management",
    ref: "GV.SC-08",
  },

  // Additional GV.RM - Risk Management Controls
  {
    id: "NIST-CSF-GV.RM-05",
    name: "Risk Communication and Consultation",
    description:
      "Cybersecurity risks are communicated and consulted on with relevant stakeholders. Risk information flows enable informed decision-making.",
    objective: "Enable stakeholder engagement in cybersecurity risk decisions.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-05",
  },
  {
    id: "NIST-CSF-GV.RM-06",
    name: "Risk Register Maintenance",
    description:
      "A risk register documenting identified cybersecurity risks, treatments, and status is maintained and regularly reviewed.",
    objective: "Maintain comprehensive visibility into cybersecurity risk portfolio.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-06",
  },
  {
    id: "NIST-CSF-GV.RM-07",
    name: "Emerging Risk Identification",
    description:
      "Processes are established to identify and assess emerging cybersecurity risks from new technologies, threat actors, and business changes.",
    objective: "Proactively identify new and evolving cybersecurity risks.",
    category: "organizational",
    domain: "GOVERN - Risk Management Strategy",
    ref: "GV.RM-07",
  },

  // ============================================
  // ADDITIONAL IDENTIFY (ID) CONTROLS
  // ============================================

  // ID.BE - Business Environment
  {
    id: "NIST-CSF-ID.BE-01",
    name: "Supply Chain Role Understanding",
    description:
      "The organization's role in the supply chain is identified and communicated. Dependencies and criticality to partners are understood.",
    objective: "Understand organizational position and responsibilities in the supply chain.",
    category: "organizational",
    domain: "IDENTIFY - Business Environment",
    ref: "ID.BE-01",
  },
  {
    id: "NIST-CSF-ID.BE-02",
    name: "Critical Infrastructure Sector",
    description:
      "The organization's place in critical infrastructure and its industry sector is identified. Sector-specific requirements and dependencies are understood.",
    objective: "Recognize sector-specific cybersecurity requirements and obligations.",
    category: "organizational",
    domain: "IDENTIFY - Business Environment",
    ref: "ID.BE-02",
  },
  {
    id: "NIST-CSF-ID.BE-03",
    name: "Mission Priorities",
    description:
      "Priorities for organizational mission, objectives, and activities are established and communicated. Cybersecurity supports business priorities.",
    objective: "Align cybersecurity activities with business mission and priorities.",
    category: "organizational",
    domain: "IDENTIFY - Business Environment",
    ref: "ID.BE-03",
  },
  {
    id: "NIST-CSF-ID.BE-04",
    name: "Critical Service Dependencies",
    description:
      "Dependencies and critical functions for delivery of critical services are established. Single points of failure are identified and addressed.",
    objective: "Understand dependencies that could impact critical service delivery.",
    category: "organizational",
    domain: "IDENTIFY - Business Environment",
    ref: "ID.BE-04",
  },
  {
    id: "NIST-CSF-ID.BE-05",
    name: "Resilience Requirements",
    description:
      "Resilience requirements to support delivery of critical services are established for all operating states including normal, under duress, and recovery.",
    objective: "Define resilience requirements for critical business functions.",
    category: "organizational",
    domain: "IDENTIFY - Business Environment",
    ref: "ID.BE-05",
  },

  // Additional ID.AM - Asset Management Controls
  {
    id: "NIST-CSF-ID.AM-06",
    name: "Cloud Asset Inventory",
    description:
      "Cloud-based assets including infrastructure, platforms, and services are inventoried and managed. Cloud security posture is continuously monitored.",
    objective: "Maintain visibility and control over cloud-based assets and services.",
    category: "technical",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-06",
  },
  {
    id: "NIST-CSF-ID.AM-09",
    name: "Asset Lifecycle Management",
    description:
      "Assets are managed through their entire lifecycle from acquisition through disposal. Secure disposal ensures data is properly sanitized.",
    objective: "Manage asset security throughout the complete asset lifecycle.",
    category: "organizational",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-09",
  },
  {
    id: "NIST-CSF-ID.AM-10",
    name: "Unauthorized Asset Detection",
    description:
      "Unauthorized hardware, software, and services are detected and managed. Shadow IT is identified and either approved or removed.",
    objective: "Identify and manage unauthorized technology assets.",
    category: "technical",
    domain: "IDENTIFY - Asset Management",
    ref: "ID.AM-10",
  },

  // Additional ID.RA - Risk Assessment Controls
  {
    id: "NIST-CSF-ID.RA-07",
    name: "Penetration Testing",
    description:
      "Penetration testing is performed to identify vulnerabilities that could be exploited by adversaries. Testing simulates real-world attack scenarios.",
    objective: "Identify exploitable vulnerabilities through simulated attack testing.",
    category: "technical",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-07",
  },
  {
    id: "NIST-CSF-ID.RA-08",
    name: "Security Architecture Review",
    description:
      "Security architecture is reviewed to identify design weaknesses and improvement opportunities. Architecture reviews inform risk assessment.",
    objective: "Identify architectural weaknesses that could introduce risk.",
    category: "technical",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-08",
  },
  {
    id: "NIST-CSF-ID.RA-09",
    name: "Continuous Risk Monitoring",
    description:
      "Risk assessment is conducted on a continuous basis through automated tools and processes. Risk posture is monitored in near real-time.",
    objective: "Maintain continuous visibility into cybersecurity risk posture.",
    category: "technical",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-09",
  },
  {
    id: "NIST-CSF-ID.RA-10",
    name: "Risk Scenario Analysis",
    description:
      "Risk scenarios are developed and analyzed to understand potential attack paths and impacts. Scenario analysis informs control prioritization.",
    objective: "Understand potential attack scenarios and their business impacts.",
    category: "organizational",
    domain: "IDENTIFY - Risk Assessment",
    ref: "ID.RA-10",
  },

  // Additional ID.IM - Improvement Controls
  {
    id: "NIST-CSF-ID.IM-03",
    name: "Lessons Learned Process",
    description:
      "Lessons learned from security incidents, exercises, and assessments are captured, analyzed, and used to improve security posture.",
    objective: "Systematically learn from security events to prevent recurrence.",
    category: "organizational",
    domain: "IDENTIFY - Improvement",
    ref: "ID.IM-03",
  },
  {
    id: "NIST-CSF-ID.IM-04",
    name: "Maturity Assessment",
    description:
      "Cybersecurity program maturity is assessed against industry frameworks and benchmarks. Assessment results guide improvement roadmaps.",
    objective: "Measure and improve cybersecurity program maturity over time.",
    category: "organizational",
    domain: "IDENTIFY - Improvement",
    ref: "ID.IM-04",
  },

  // ============================================
  // ADDITIONAL PROTECT (PR) CONTROLS
  // ============================================

  // Additional PR.AA - Access Control
  {
    id: "NIST-CSF-PR.AA-07",
    name: "Privileged Access Management",
    description:
      "Privileged access is managed through just-in-time provisioning, session recording, and enhanced monitoring. Administrative access is tightly controlled.",
    objective: "Control and monitor privileged access to reduce insider threat risk.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-07",
  },
  {
    id: "NIST-CSF-PR.AA-08",
    name: "Access Review and Recertification",
    description:
      "Access rights are reviewed periodically and recertified by appropriate managers. Excessive or orphaned access is identified and removed.",
    objective: "Ensure access rights remain appropriate through regular reviews.",
    category: "organizational",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-08",
  },
  {
    id: "NIST-CSF-PR.AA-09",
    name: "Remote Access Security",
    description:
      "Remote access to organizational resources is secured through VPN, zero trust architecture, or equivalent controls. Remote sessions are encrypted and monitored.",
    objective: "Secure remote access to protect against unauthorized access.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-09",
  },
  {
    id: "NIST-CSF-PR.AA-10",
    name: "Service Account Management",
    description:
      "Service accounts and non-human identities are managed with appropriate controls. Credentials are rotated and access is monitored.",
    objective: "Control and monitor non-human identities and service accounts.",
    category: "technical",
    domain: "PROTECT - Identity and Access Control",
    ref: "PR.AA-10",
  },

  // Additional PR.AT - Training Controls
  {
    id: "NIST-CSF-PR.AT-03",
    name: "Phishing Awareness Training",
    description:
      "Personnel receive training and simulated phishing exercises to recognize and report social engineering attacks. Metrics track improvement over time.",
    objective: "Build resilience against phishing and social engineering attacks.",
    category: "organizational",
    domain: "PROTECT - Awareness and Training",
    ref: "PR.AT-03",
  },
  {
    id: "NIST-CSF-PR.AT-04",
    name: "Secure Development Training",
    description:
      "Developers receive training on secure coding practices, common vulnerabilities, and security testing. Training covers language and framework-specific guidance.",
    objective: "Equip developers with knowledge to build secure software.",
    category: "organizational",
    domain: "PROTECT - Awareness and Training",
    ref: "PR.AT-04",
  },
  {
    id: "NIST-CSF-PR.AT-05",
    name: "Incident Response Training",
    description:
      "Personnel with incident response roles receive specialized training and participate in exercises. Training validates readiness and identifies improvement areas.",
    objective: "Prepare incident responders through training and exercises.",
    category: "organizational",
    domain: "PROTECT - Awareness and Training",
    ref: "PR.AT-05",
  },

  // Additional PR.DS - Data Security Controls
  {
    id: "NIST-CSF-PR.DS-03",
    name: "Data Classification",
    description:
      "Data is classified according to sensitivity and handling requirements. Classification labels guide protection and handling throughout the data lifecycle.",
    objective: "Enable appropriate data protection through classification.",
    category: "organizational",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-03",
  },
  {
    id: "NIST-CSF-PR.DS-04",
    name: "Data Loss Prevention",
    description:
      "Data loss prevention controls detect and prevent unauthorized data exfiltration. DLP policies protect sensitive data across endpoints, networks, and cloud.",
    objective: "Prevent unauthorized disclosure of sensitive data.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-04",
  },
  {
    id: "NIST-CSF-PR.DS-05",
    name: "Data Retention and Disposal",
    description:
      "Data retention schedules are established and enforced. Data is securely disposed when no longer needed, meeting regulatory and business requirements.",
    objective: "Manage data throughout its lifecycle including secure disposal.",
    category: "organizational",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-05",
  },
  {
    id: "NIST-CSF-PR.DS-06",
    name: "Cryptographic Key Management",
    description:
      "Cryptographic keys are generated, distributed, stored, rotated, and destroyed according to established procedures. Key management practices protect encrypted data.",
    objective: "Protect cryptographic keys throughout their lifecycle.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-06",
  },
  {
    id: "NIST-CSF-PR.DS-07",
    name: "Database Security",
    description:
      "Databases are secured through access controls, encryption, activity monitoring, and vulnerability management. Database security controls protect stored data.",
    objective: "Protect databases and the sensitive data they contain.",
    category: "technical",
    domain: "PROTECT - Data Security",
    ref: "PR.DS-07",
  },

  // Additional PR.PS - Platform Security Controls
  {
    id: "NIST-CSF-PR.PS-07",
    name: "Vulnerability Management",
    description:
      "A vulnerability management program identifies, prioritizes, and remediates vulnerabilities. Patch management addresses vulnerabilities in a timely manner.",
    objective: "Systematically identify and remediate security vulnerabilities.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-07",
  },
  {
    id: "NIST-CSF-PR.PS-08",
    name: "Endpoint Protection",
    description:
      "Endpoints are protected with anti-malware, host-based intrusion prevention, and other security controls. Endpoint security is centrally managed.",
    objective: "Protect endpoint devices from malware and attacks.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-08",
  },
  {
    id: "NIST-CSF-PR.PS-09",
    name: "Mobile Device Security",
    description:
      "Mobile devices accessing organizational resources are secured through MDM, containerization, and security policies. Mobile security is enforced before access.",
    objective: "Secure mobile devices and protect organizational data on mobile platforms.",
    category: "technical",
    domain: "PROTECT - Platform Security",
    ref: "PR.PS-09",
  },

  // ============================================
  // ADDITIONAL DETECT (DE) CONTROLS
  // ============================================

  // Additional DE.CM - Continuous Monitoring Controls
  {
    id: "NIST-CSF-DE.CM-04",
    name: "Malicious Code Detection",
    description:
      "Malicious code is detected through anti-malware, sandboxing, and behavioral analysis. Detection capabilities cover multiple attack vectors.",
    objective: "Detect malware and malicious code across the environment.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-04",
  },
  {
    id: "NIST-CSF-DE.CM-05",
    name: "Unauthorized Mobile Code Detection",
    description:
      "Unauthorized mobile code including scripts, macros, and browser-based code is detected. Mobile code execution is controlled and monitored.",
    objective: "Detect and control unauthorized mobile code execution.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-05",
  },
  {
    id: "NIST-CSF-DE.CM-07",
    name: "Unauthorized Access Detection",
    description:
      "Unauthorized access attempts and anomalous authentication activities are detected. Failed login attempts and impossible travel are monitored.",
    objective: "Detect unauthorized access attempts and compromised credentials.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-07",
  },
  {
    id: "NIST-CSF-DE.CM-08",
    name: "Vulnerability Scan Monitoring",
    description:
      "Vulnerability scans are performed regularly and results are monitored for new and critical vulnerabilities. Scan coverage and frequency are maintained.",
    objective: "Continuously identify new vulnerabilities through scanning.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-08",
  },
  {
    id: "NIST-CSF-DE.CM-10",
    name: "Cloud Environment Monitoring",
    description:
      "Cloud environments are monitored for security events, misconfigurations, and policy violations. Cloud-native security tools provide visibility.",
    objective: "Maintain security visibility in cloud environments.",
    category: "technical",
    domain: "DETECT - Continuous Monitoring",
    ref: "DE.CM-10",
  },

  // Additional DE.AE - Adverse Event Analysis
  {
    id: "NIST-CSF-DE.AE-05",
    name: "Baseline Deviation Detection",
    description:
      "Deviations from established baselines are detected through anomaly detection. Machine learning identifies unusual patterns indicating potential threats.",
    objective: "Detect anomalies that may indicate security incidents.",
    category: "technical",
    domain: "DETECT - Adverse Event Analysis",
    ref: "DE.AE-05",
  },

  // DE.DP - Detection Processes
  {
    id: "NIST-CSF-DE.DP-01",
    name: "Detection Role Assignment",
    description:
      "Roles and responsibilities for detection are well defined and assigned. Personnel understand their detection duties and escalation paths.",
    objective: "Ensure clear accountability for security event detection.",
    category: "organizational",
    domain: "DETECT - Detection Processes",
    ref: "DE.DP-01",
  },
  {
    id: "NIST-CSF-DE.DP-02",
    name: "Detection Compliance Verification",
    description:
      "Detection activities comply with all applicable requirements including legal, regulatory, and organizational. Privacy considerations are addressed.",
    objective: "Ensure detection activities meet compliance requirements.",
    category: "organizational",
    domain: "DETECT - Detection Processes",
    ref: "DE.DP-02",
  },
  {
    id: "NIST-CSF-DE.DP-03",
    name: "Detection Process Testing",
    description:
      "Detection processes are tested to ensure effective detection of security events. Testing validates detection rules and response procedures.",
    objective: "Validate detection effectiveness through regular testing.",
    category: "technical",
    domain: "DETECT - Detection Processes",
    ref: "DE.DP-03",
  },
  {
    id: "NIST-CSF-DE.DP-04",
    name: "Event Detection Communication",
    description:
      "Event detection information is communicated to appropriate parties including security operations and incident responders.",
    objective: "Ensure timely communication of detected security events.",
    category: "organizational",
    domain: "DETECT - Detection Processes",
    ref: "DE.DP-04",
  },
  {
    id: "NIST-CSF-DE.DP-05",
    name: "Detection Process Improvement",
    description:
      "Detection processes are continuously improved based on lessons learned, threat intelligence, and technology changes.",
    objective: "Continuously improve detection capabilities and coverage.",
    category: "organizational",
    domain: "DETECT - Detection Processes",
    ref: "DE.DP-05",
  },

  // ============================================
  // ADDITIONAL RESPOND (RS) CONTROLS
  // ============================================

  // Additional RS.MA - Incident Management
  {
    id: "NIST-CSF-RS.MA-06",
    name: "Incident Response Team Activation",
    description:
      "Incident response team activation criteria and procedures are established. Team members are notified and assembled based on incident type and severity.",
    objective: "Rapidly activate response teams when incidents occur.",
    category: "organizational",
    domain: "RESPOND - Incident Management",
    ref: "RS.MA-06",
  },

  // Additional RS.AN - Incident Analysis
  {
    id: "NIST-CSF-RS.AN-01",
    name: "Investigation Initiation",
    description:
      "Investigations are initiated for declared incidents following established procedures. Investigation scope and objectives are defined.",
    objective: "Systematically investigate security incidents.",
    category: "organizational",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-01",
  },
  {
    id: "NIST-CSF-RS.AN-02",
    name: "Incident Impact Assessment",
    description:
      "The impact of the incident is assessed including affected systems, data, and business operations. Impact assessment informs response prioritization.",
    objective: "Assess incident impact to guide response decisions.",
    category: "organizational",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-02",
  },
  {
    id: "NIST-CSF-RS.AN-04",
    name: "Attack Vector Analysis",
    description:
      "The attack vector and techniques used by threat actors are analyzed. Analysis informs defensive improvements and threat hunting.",
    objective: "Understand attack methods to improve defenses.",
    category: "technical",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-04",
  },
  {
    id: "NIST-CSF-RS.AN-05",
    name: "Indicator of Compromise Identification",
    description:
      "Indicators of compromise are identified and documented during incident analysis. IOCs are shared to enable detection of related activity.",
    objective: "Identify and share indicators to detect related threats.",
    category: "technical",
    domain: "RESPOND - Incident Analysis",
    ref: "RS.AN-05",
  },

  // Additional RS.CO - Communications
  {
    id: "NIST-CSF-RS.CO-01",
    name: "Communication Plan Activation",
    description:
      "Incident communication plans are activated including stakeholder notification lists, messaging templates, and communication channels.",
    objective: "Execute structured communications during incident response.",
    category: "organizational",
    domain: "RESPOND - Incident Communication",
    ref: "RS.CO-01",
  },
  {
    id: "NIST-CSF-RS.CO-04",
    name: "Regulatory Notification",
    description:
      "Regulatory authorities are notified of incidents as required by law. Notification timelines and content requirements are met.",
    objective: "Meet regulatory incident notification requirements.",
    category: "organizational",
    domain: "RESPOND - Incident Communication",
    ref: "RS.CO-04",
  },
  {
    id: "NIST-CSF-RS.CO-05",
    name: "Customer Notification",
    description:
      "Affected customers and data subjects are notified of incidents as required. Notification includes incident details and recommended actions.",
    objective: "Notify affected parties of security incidents appropriately.",
    category: "organizational",
    domain: "RESPOND - Incident Communication",
    ref: "RS.CO-05",
  },

  // Additional RS.MI - Mitigation
  {
    id: "NIST-CSF-RS.MI-03",
    name: "Newly Identified Vulnerability Mitigation",
    description:
      "Newly identified vulnerabilities are mitigated or accepted as risks. Emergency patching procedures address critical vulnerabilities.",
    objective: "Rapidly address vulnerabilities discovered during incidents.",
    category: "technical",
    domain: "RESPOND - Incident Mitigation",
    ref: "RS.MI-03",
  },

  // ============================================
  // ADDITIONAL RECOVER (RC) CONTROLS
  // ============================================

  // Additional RC.RP - Recovery Planning
  {
    id: "NIST-CSF-RC.RP-07",
    name: "Recovery Testing and Exercises",
    description:
      "Recovery plans are tested through exercises including tabletop exercises, functional tests, and full-scale drills. Testing validates recovery capabilities.",
    objective: "Validate recovery capabilities through regular testing.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-07",
  },
  {
    id: "NIST-CSF-RC.RP-08",
    name: "Recovery Time Objectives",
    description:
      "Recovery time objectives and recovery point objectives are established for critical systems. RTO and RPO guide recovery prioritization.",
    objective: "Define and achieve recovery time targets for critical systems.",
    category: "organizational",
    domain: "RECOVER - Recovery Planning",
    ref: "RC.RP-08",
  },

  // RC.IM - Recovery Improvements
  {
    id: "NIST-CSF-RC.IM-01",
    name: "Recovery Plan Updates",
    description:
      "Recovery plans are updated to incorporate lessons learned from incidents and exercises. Plan improvements address identified gaps.",
    objective: "Continuously improve recovery plans based on experience.",
    category: "organizational",
    domain: "RECOVER - Recovery Improvements",
    ref: "RC.IM-01",
  },
  {
    id: "NIST-CSF-RC.IM-02",
    name: "Recovery Strategy Updates",
    description:
      "Recovery strategies are updated based on changes to threats, technology, and business requirements. Strategies remain aligned with business needs.",
    objective: "Maintain current and effective recovery strategies.",
    category: "organizational",
    domain: "RECOVER - Recovery Improvements",
    ref: "RC.IM-02",
  },
  {
    id: "NIST-CSF-RC.IM-03",
    name: "Post-Incident Review",
    description:
      "Post-incident reviews are conducted to identify what went well, what could be improved, and actions to prevent recurrence.",
    objective: "Learn from incidents to prevent future occurrences.",
    category: "organizational",
    domain: "RECOVER - Recovery Improvements",
    ref: "RC.IM-03",
  },

  // Additional RC.CO - Recovery Communication
  {
    id: "NIST-CSF-RC.CO-01",
    name: "Recovery Communication Plan",
    description:
      "Communication plans for recovery are established including stakeholder notification, progress updates, and resumption announcements.",
    objective: "Communicate effectively throughout the recovery process.",
    category: "organizational",
    domain: "RECOVER - Recovery Communication",
    ref: "RC.CO-01",
  },
  {
    id: "NIST-CSF-RC.CO-02",
    name: "Reputation Management",
    description:
      "Reputation management activities are performed during and after recovery. Public relations and customer communications restore confidence.",
    objective: "Protect organizational reputation during and after incidents.",
    category: "organizational",
    domain: "RECOVER - Recovery Communication",
    ref: "RC.CO-02",
  },
];
