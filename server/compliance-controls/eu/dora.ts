import { ControlDefinition } from "./types";

export const DORA_CONTROLS: ControlDefinition[] = [
  {
    id: "DORA-Art5.1",
    name: "ICT Risk Management Framework Establishment",
    description:
      "Financial entities shall establish and maintain a sound, comprehensive, and well-documented ICT risk management framework.",
    objective: "Create comprehensive ICT risk management program.",
    category: "organizational",
    domain: "ICT Risk Management Framework",
    ref: "Article 5",
  },
  {
    id: "DORA-Art5.2",
    name: "Framework Governance",
    description:
      "The ICT risk management framework shall be integrated into the overall risk management framework and strategy.",
    objective: "Integrate ICT risk with enterprise risk management.",
    category: "organizational",
    domain: "ICT Risk Management Framework",
    ref: "Article 5",
  },
  {
    id: "DORA-Art5.3",
    name: "Framework Documentation",
    description:
      "The ICT risk management framework shall be documented and reviewed at least annually.",
    objective: "Maintain current ICT risk documentation.",
    category: "organizational",
    domain: "ICT Risk Management Framework",
    ref: "Article 5",
  },
  {
    id: "DORA-Art6.1",
    name: "ICT Systems and Protocols",
    description:
      "Financial entities shall use and maintain updated ICT systems, protocols, and tools that are appropriate for operations.",
    objective: "Maintain appropriate ICT infrastructure.",
    category: "technical",
    domain: "ICT Systems and Tools",
    ref: "Article 6",
  },
  {
    id: "DORA-Art6.2",
    name: "ICT Asset Management",
    description:
      "Financial entities shall identify, classify, and document all ICT assets and their interdependencies.",
    objective: "Inventory and classify ICT assets.",
    category: "technical",
    domain: "ICT Systems and Tools",
    ref: "Article 6",
  },
  {
    id: "DORA-Art7.1",
    name: "Critical Function Identification",
    description:
      "Financial entities shall identify all information assets supporting critical or important functions.",
    objective: "Map information assets to critical functions.",
    category: "technical",
    domain: "ICT Systems Identification",
    ref: "Article 7",
  },
  {
    id: "DORA-Art7.2",
    name: "ICT Third-Party Mapping",
    description:
      "Financial entities shall map ICT third-party providers supporting critical or important functions.",
    objective: "Document third-party ICT dependencies.",
    category: "organizational",
    domain: "ICT Systems Identification",
    ref: "Article 7",
  },
  {
    id: "DORA-Art8.1",
    name: "ICT Security Policies",
    description:
      "Financial entities shall establish and implement ICT security policies, standards, procedures, and tools.",
    objective: "Implement comprehensive ICT security.",
    category: "technical",
    domain: "Protection and Prevention",
    ref: "Article 8",
  },
  {
    id: "DORA-Art8.2",
    name: "Network Security Controls",
    description:
      "Financial entities shall ensure network and infrastructure security through appropriate technical measures.",
    objective: "Protect network infrastructure.",
    category: "technical",
    domain: "Protection and Prevention",
    ref: "Article 8",
  },
  {
    id: "DORA-Art8.3",
    name: "Access Control Mechanisms",
    description:
      "Financial entities shall implement appropriate access control policies, including identity verification and authentication.",
    objective: "Control access to ICT systems.",
    category: "technical",
    domain: "Protection and Prevention",
    ref: "Article 8",
  },
  {
    id: "DORA-Art9.1",
    name: "Anomaly Detection",
    description:
      "Financial entities shall have in place mechanisms to promptly detect anomalous activities and ICT-related incidents.",
    objective: "Detect ICT security anomalies.",
    category: "technical",
    domain: "Detection",
    ref: "Article 9",
  },
  {
    id: "DORA-Art9.2",
    name: "Detection Testing",
    description:
      "Detection mechanisms shall be regularly tested to identify weaknesses, deficiencies, and gaps.",
    objective: "Validate detection capability effectiveness.",
    category: "technical",
    domain: "Detection",
    ref: "Article 9",
  },
  {
    id: "DORA-Art10.1",
    name: "ICT Incident Response",
    description:
      "Financial entities shall establish and implement ICT-related incident management processes.",
    objective: "Respond effectively to ICT incidents.",
    category: "technical",
    domain: "Response and Recovery",
    ref: "Article 10",
  },
  {
    id: "DORA-Art10.2",
    name: "Communication Plans",
    description:
      "Financial entities shall have communication plans for internal and external communication during incidents.",
    objective: "Enable effective incident communication.",
    category: "organizational",
    domain: "Response and Recovery",
    ref: "Article 10",
  },
  {
    id: "DORA-Art11.1",
    name: "ICT Backup Policy",
    description:
      "Financial entities shall establish and implement a backup policy specifying scope, frequency, and secure storage.",
    objective: "Implement comprehensive backup procedures.",
    category: "technical",
    domain: "Backup Policies",
    ref: "Article 11",
  },
  {
    id: "DORA-Art11.2",
    name: "Backup Testing",
    description:
      "Financial entities shall periodically test backup procedures and restoration processes.",
    objective: "Validate backup and recovery capability.",
    category: "technical",
    domain: "Backup Policies",
    ref: "Article 11",
  },
  {
    id: "DORA-Art12.1",
    name: "Lessons Learned Process",
    description:
      "Financial entities shall have processes in place to learn from ICT-related incidents.",
    objective: "Improve from incident experience.",
    category: "organizational",
    domain: "Learning and Evolving",
    ref: "Article 12",
  },
  {
    id: "DORA-Art12.2",
    name: "Post-Incident Reviews",
    description:
      "Financial entities shall conduct post-incident reviews after major ICT-related incidents.",
    objective: "Analyze incidents for improvement.",
    category: "organizational",
    domain: "Learning and Evolving",
    ref: "Article 12",
  },
  {
    id: "DORA-Art13.1",
    name: "Staff Awareness",
    description:
      "Financial entities shall have communication plans to raise staff awareness of ICT security.",
    objective: "Build ICT security culture.",
    category: "organizational",
    domain: "Communication",
    ref: "Article 13",
  },
  {
    id: "DORA-Art17.1",
    name: "Incident Classification Framework",
    description:
      "Financial entities shall classify ICT-related incidents based on specified criteria.",
    objective: "Categorize incidents consistently.",
    category: "organizational",
    domain: "ICT Incident Classification",
    ref: "Article 17",
  },
  {
    id: "DORA-Art17.2",
    name: "Classification Criteria",
    description:
      "Classification shall consider the number of clients affected, duration, geographical spread, and data losses.",
    objective: "Apply incident classification criteria.",
    category: "organizational",
    domain: "ICT Incident Classification",
    ref: "Article 17",
  },
  {
    id: "DORA-Art19.1",
    name: "Major Incident Reporting",
    description:
      "Financial entities shall report major ICT-related incidents to the competent authority.",
    objective: "Report major incidents to regulators.",
    category: "organizational",
    domain: "Incident Reporting",
    ref: "Article 19",
  },
  {
    id: "DORA-Art19.2",
    name: "Incident Report Content",
    description:
      "Initial notifications and reports shall contain specified information on the incident and remediation.",
    objective: "Provide complete incident information.",
    category: "organizational",
    domain: "Incident Reporting",
    ref: "Article 19",
  },
  {
    id: "DORA-Art24.1",
    name: "Digital Resilience Testing Programme",
    description:
      "Financial entities shall establish a digital operational resilience testing programme.",
    objective: "Implement comprehensive resilience testing.",
    category: "technical",
    domain: "Digital Resilience Testing",
    ref: "Article 24",
  },
  {
    id: "DORA-Art24.2",
    name: "Testing Scope",
    description:
      "Testing shall include vulnerability assessments, network security assessments, and gap analyses.",
    objective: "Cover all critical systems in testing.",
    category: "technical",
    domain: "Digital Resilience Testing",
    ref: "Article 24",
  },
  {
    id: "DORA-Art26.1",
    name: "TLPT Requirements",
    description:
      "Significant financial entities shall carry out threat-led penetration testing at least every 3 years.",
    objective: "Conduct advanced penetration testing.",
    category: "technical",
    domain: "Threat-Led Penetration Testing",
    ref: "Article 26",
  },
  {
    id: "DORA-Art26.2",
    name: "TLPT Scope",
    description:
      "TLPT shall cover critical or important functions and be performed on live production systems.",
    objective: "Test production systems with realistic threats.",
    category: "technical",
    domain: "Threat-Led Penetration Testing",
    ref: "Article 26",
  },
  {
    id: "DORA-Art28.1",
    name: "ICT Third-Party Risk Policy",
    description:
      "Financial entities shall adopt and regularly review a policy on ICT third-party risk management.",
    objective: "Establish third-party ICT risk governance.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },
  {
    id: "DORA-Art28.2",
    name: "Pre-Contract Due Diligence",
    description:
      "Financial entities shall carry out appropriate due diligence before entering into ICT service contracts.",
    objective: "Assess ICT providers before engagement.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },
  {
    id: "DORA-Art28.3",
    name: "Contractual Requirements",
    description:
      "Contracts with ICT third-party providers shall include specified provisions on security and access.",
    objective: "Include mandatory provisions in ICT contracts.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },
  {
    id: "DORA-Art28.4",
    name: "Ongoing Monitoring",
    description:
      "Financial entities shall monitor the performance of ICT third-party providers on an ongoing basis.",
    objective: "Continuously monitor ICT provider performance.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },

  // Additional ICT Risk Management Details
  {
    id: "DORA-Art5.4",
    name: "ICT Risk Appetite",
    description:
      "Financial entities shall define and regularly update their ICT risk appetite in line with overall risk appetite and tolerance levels.",
    objective: "Establish clear ICT risk tolerance boundaries.",
    category: "organizational",
    domain: "ICT Risk Management Framework",
    ref: "Article 5",
  },
  {
    id: "DORA-Art5.5",
    name: "ICT Risk Assessment Methodology",
    description:
      "Financial entities shall establish a formal methodology for ICT risk identification, measurement, and management with quantifiable metrics.",
    objective: "Implement structured ICT risk assessment.",
    category: "organizational",
    domain: "ICT Risk Management Framework",
    ref: "Article 5",
  },
  {
    id: "DORA-Art8.4",
    name: "Encryption Standards",
    description:
      "Financial entities shall implement encryption controls for data at rest and in transit using cryptographic techniques appropriate to the data classification.",
    objective: "Protect data confidentiality through encryption.",
    category: "technical",
    domain: "Protection and Prevention",
    ref: "Article 8",
  },
  {
    id: "DORA-Art8.5",
    name: "Patch Management",
    description:
      "Financial entities shall maintain documented procedures for timely application of security patches and updates to ICT systems.",
    objective: "Reduce vulnerabilities through systematic patching.",
    category: "technical",
    domain: "Protection and Prevention",
    ref: "Article 8",
  },

  // Additional Resilience Testing Requirements
  {
    id: "DORA-Art24.3",
    name: "Testing Frequency",
    description:
      "Critical ICT systems shall be tested for vulnerabilities and resilience at least annually, with high-risk systems tested more frequently.",
    objective: "Maintain regular testing cadence.",
    category: "technical",
    domain: "Digital Resilience Testing",
    ref: "Article 24",
  },
  {
    id: "DORA-Art24.4",
    name: "Testing Independence",
    description:
      "Resilience testing shall be conducted by qualified independent testers, either internal or external, with appropriate expertise.",
    objective: "Ensure objective testing through independence.",
    category: "organizational",
    domain: "Digital Resilience Testing",
    ref: "Article 24",
  },
  {
    id: "DORA-Art25.1",
    name: "Scenario-Based Testing",
    description:
      "Financial entities shall conduct scenario-based testing simulating realistic cyber threat scenarios and severe but plausible operational disruptions.",
    objective: "Validate resilience against realistic threats.",
    category: "technical",
    domain: "Digital Resilience Testing",
    ref: "Article 25",
  },

  // Additional Third-Party Risk Details
  {
    id: "DORA-Art28.5",
    name: "Concentration Risk Assessment",
    description:
      "Financial entities shall assess and manage concentration risks arising from ICT services provided by the same or closely connected providers.",
    objective: "Mitigate third-party concentration risks.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },
  {
    id: "DORA-Art28.6",
    name: "Exit Strategy Requirements",
    description:
      "Financial entities shall develop and maintain exit strategies for ICT third-party relationships including migration and transition plans.",
    objective: "Enable orderly transition from ICT providers.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 28",
  },
  {
    id: "DORA-Art29.1",
    name: "Subcontracting Oversight",
    description:
      "Financial entities shall ensure ICT third-party contracts include provisions for oversight and approval of subcontracting of critical functions.",
    objective: "Maintain visibility over ICT supply chain.",
    category: "organizational",
    domain: "Third-Party Risk Management",
    ref: "Article 29",
  },
];
