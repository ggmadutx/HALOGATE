export interface ControlDefinition {
  id: string;
  name: string;
  description: string;
  objective: string;
  category: "organizational" | "technical" | "physical";
  domain: string;
  ref: string;
}

export const CCPA_CONTROLS: ControlDefinition[] = [
  // ============================================
  // CONSUMER RIGHTS - Right to Know
  // ============================================
  {
    id: "CCPA-RTK-01",
    name: "Right to Know - Categories of Personal Information",
    description:
      "Consumers have the right to request disclosure of the categories of personal information a business has collected about them. Per §1798.100(a), businesses must disclose categories collected, sources, purposes, third parties shared with, and specific pieces upon verifiable request.",
    objective:
      "Enable consumers to understand what categories of personal information have been collected about them and exercise transparency rights.",
    category: "organizational",
    domain: "Consumer Rights - Right to Know",
    ref: "§1798.100(a)",
  },
  {
    id: "CCPA-RTK-02",
    name: "Right to Know - Specific Pieces of Information",
    description:
      "Consumers may request the specific pieces of personal information collected about them. Per §1798.110(a)(5), businesses must provide the specific pieces of personal information collected in a portable, readily usable format upon verified request.",
    objective:
      "Provide consumers with access to their actual personal information data in a usable format.",
    category: "technical",
    domain: "Consumer Rights - Right to Know",
    ref: "§1798.110(a)(5)",
  },
  {
    id: "CCPA-RTK-03",
    name: "Right to Know - Sources of Personal Information",
    description:
      "Businesses must disclose the categories of sources from which personal information is collected. Per §1798.110(a)(2), consumers can request information about collection sources including direct collection, third-party data brokers, and publicly available sources.",
    objective:
      "Inform consumers about the origin of their personal information enabling informed consent decisions.",
    category: "organizational",
    domain: "Consumer Rights - Right to Know",
    ref: "§1798.110(a)(2)",
  },
  {
    id: "CCPA-RTK-04",
    name: "Right to Know - Business Purpose Disclosure",
    description:
      "Businesses must disclose the business or commercial purpose for collecting or selling personal information. Per §1798.110(a)(3), this includes operational purposes, service improvement, and marketing activities.",
    objective: "Ensure consumers understand why their personal information is being processed.",
    category: "organizational",
    domain: "Consumer Rights - Right to Know",
    ref: "§1798.110(a)(3)",
  },
  {
    id: "CCPA-RTK-05",
    name: "Right to Know - Third Party Sharing",
    description:
      "Businesses must disclose the categories of third parties with whom personal information is shared. Per §1798.110(a)(4), this includes service providers, contractors, and entities receiving sold or shared data.",
    objective: "Provide transparency about data sharing practices with external parties.",
    category: "organizational",
    domain: "Consumer Rights - Right to Know",
    ref: "§1798.110(a)(4)",
  },

  // ============================================
  // CONSUMER RIGHTS - Right to Delete
  // ============================================
  {
    id: "CCPA-DEL-01",
    name: "Right to Deletion Request Handling",
    description:
      "Consumers have the right to request deletion of their personal information. Per §1798.105(a), businesses must delete personal information collected from the consumer upon verifiable request and direct service providers to do the same.",
    objective:
      "Enable consumers to exercise control over their personal information through deletion rights.",
    category: "organizational",
    domain: "Consumer Rights - Right to Delete",
    ref: "§1798.105(a)",
  },
  {
    id: "CCPA-DEL-02",
    name: "Deletion Request Verification",
    description:
      "Businesses must implement processes to verify the identity of consumers making deletion requests. Per §1798.105 and CPPA regulations, verification must be reasonable and proportional to the sensitivity of data requested for deletion.",
    objective:
      "Prevent unauthorized deletion requests while enabling legitimate consumer rights exercise.",
    category: "technical",
    domain: "Consumer Rights - Right to Delete",
    ref: "§1798.105",
  },
  {
    id: "CCPA-DEL-03",
    name: "Service Provider Deletion Notification",
    description:
      "Businesses must notify service providers and contractors to delete consumer personal information upon request. Per §1798.105(c), businesses must direct all service providers to delete unless an exception applies.",
    objective: "Ensure deletion extends to all parties holding consumer personal information.",
    category: "organizational",
    domain: "Consumer Rights - Right to Delete",
    ref: "§1798.105(c)",
  },
  {
    id: "CCPA-DEL-04",
    name: "Deletion Exception Documentation",
    description:
      "Businesses must document and apply deletion exceptions appropriately. Per §1798.105(d), exceptions include legal compliance, security, debugging, free speech, and legitimate internal uses aligned with consumer expectations.",
    objective:
      "Properly apply deletion exceptions while maintaining compliance and consumer trust.",
    category: "organizational",
    domain: "Consumer Rights - Right to Delete",
    ref: "§1798.105(d)",
  },

  // ============================================
  // CONSUMER RIGHTS - Right to Opt-Out
  // ============================================
  {
    id: "CCPA-OPT-01",
    name: "Right to Opt-Out of Sale",
    description:
      "Consumers have the right to direct businesses not to sell their personal information. Per §1798.120(a), businesses must provide a clear mechanism for consumers to opt out of the sale of personal information.",
    objective:
      "Enable consumers to prevent the sale of their personal information to third parties.",
    category: "organizational",
    domain: "Consumer Rights - Right to Opt-Out",
    ref: "§1798.120(a)",
  },
  {
    id: "CCPA-OPT-02",
    name: "Right to Opt-Out of Sharing",
    description:
      "Consumers have the right to opt out of sharing personal information for cross-context behavioral advertising. Per §1798.120(a) as amended by CPRA, this includes targeted advertising across different websites or platforms.",
    objective:
      "Allow consumers to prevent use of their data for cross-context behavioral advertising.",
    category: "organizational",
    domain: "Consumer Rights - Right to Opt-Out",
    ref: "§1798.120(a)",
  },
  {
    id: "CCPA-OPT-03",
    name: "Do Not Sell or Share Link",
    description:
      "Businesses must provide a clear and conspicuous 'Do Not Sell or Share My Personal Information' link on their homepage. Per §1798.135(a)(1), this link must be easily accessible and functional.",
    objective: "Provide visible and accessible mechanism for consumers to exercise opt-out rights.",
    category: "technical",
    domain: "Consumer Rights - Right to Opt-Out",
    ref: "§1798.135(a)(1)",
  },
  {
    id: "CCPA-OPT-04",
    name: "Global Privacy Control Recognition",
    description:
      "Businesses must honor opt-out preference signals such as Global Privacy Control (GPC). Per §1798.135(b) and CPPA regulations, user-enabled privacy settings that signal opt-out must be treated as valid opt-out requests.",
    objective: "Enable automated opt-out through browser-based or device-level privacy signals.",
    category: "technical",
    domain: "Consumer Rights - Right to Opt-Out",
    ref: "§1798.135(b)",
  },
  {
    id: "CCPA-OPT-05",
    name: "Minor Consent for Sale",
    description:
      "Businesses must not sell personal information of consumers under 16 without affirmative authorization. Per §1798.120(c), opt-in consent is required for minors 13-16, and parental consent for those under 13.",
    objective: "Protect minors' personal information through enhanced consent requirements.",
    category: "organizational",
    domain: "Consumer Rights - Right to Opt-Out",
    ref: "§1798.120(c)",
  },

  // ============================================
  // CONSUMER RIGHTS - Right to Correct
  // ============================================
  {
    id: "CPRA-COR-01",
    name: "Right to Correction Request Handling",
    description:
      "Consumers have the right to request correction of inaccurate personal information. Per §1798.106(a), businesses must correct inaccurate personal information upon receiving a verifiable consumer request.",
    objective:
      "Enable consumers to maintain accuracy of their personal information held by businesses.",
    category: "organizational",
    domain: "Consumer Rights - Right to Correct",
    ref: "§1798.106(a)",
  },
  {
    id: "CPRA-COR-02",
    name: "Correction Verification Process",
    description:
      "Businesses must implement reasonable verification procedures for correction requests. Per CPPA regulations, the verification process must balance security with accessibility of the correction right.",
    objective: "Ensure only legitimate correction requests are processed while preventing fraud.",
    category: "technical",
    domain: "Consumer Rights - Right to Correct",
    ref: "§1798.106",
  },
  {
    id: "CPRA-COR-03",
    name: "Correction Service Provider Notification",
    description:
      "Businesses must instruct service providers to make corrections to consumer personal information. Per §1798.106(c), corrections must flow through to all parties holding the inaccurate data.",
    objective: "Ensure data accuracy across all systems and service providers.",
    category: "organizational",
    domain: "Consumer Rights - Right to Correct",
    ref: "§1798.106(c)",
  },

  // ============================================
  // CONSUMER RIGHTS - Right to Limit Use
  // ============================================
  {
    id: "CPRA-LIM-01",
    name: "Right to Limit Use of Sensitive Personal Information",
    description:
      "Consumers have the right to limit the use and disclosure of sensitive personal information. Per §1798.121(a), consumers can direct businesses to limit use to what is necessary for expected services.",
    objective:
      "Enable consumers to restrict processing of sensitive personal information beyond essential purposes.",
    category: "organizational",
    domain: "Consumer Rights - Limit Use",
    ref: "§1798.121(a)",
  },
  {
    id: "CPRA-LIM-02",
    name: "Limit My Sensitive Personal Information Link",
    description:
      "Businesses must provide a clear link titled 'Limit the Use of My Sensitive Personal Information' on their homepage. Per §1798.135(a)(2), this must be easily accessible and functional.",
    objective:
      "Provide visible mechanism for consumers to exercise rights regarding sensitive personal information.",
    category: "technical",
    domain: "Consumer Rights - Limit Use",
    ref: "§1798.135(a)(2)",
  },
  {
    id: "CPRA-LIM-03",
    name: "Sensitive Personal Information Processing Restrictions",
    description:
      "When a consumer exercises the right to limit use, businesses must only use sensitive personal information for purposes authorized under §1798.121(a). This includes providing requested services, security, fraud prevention, and legal compliance.",
    objective:
      "Restrict sensitive data processing to enumerated authorized purposes after consumer opt-out.",
    category: "technical",
    domain: "Consumer Rights - Limit Use",
    ref: "§1798.121(a)",
  },

  // ============================================
  // BUSINESS OBLIGATIONS - Notice Requirements
  // ============================================
  {
    id: "CCPA-NOT-01",
    name: "Privacy Notice at Collection",
    description:
      "Businesses must provide notice at or before the point of collection describing categories of personal information collected and purposes. Per §1798.100(b), notice must be clear, conspicuous, and accessible.",
    objective: "Inform consumers about data practices before or at the time of collection.",
    category: "organizational",
    domain: "Business Obligations - Notice",
    ref: "§1798.100(b)",
  },
  {
    id: "CCPA-NOT-02",
    name: "Privacy Policy Content Requirements",
    description:
      "Businesses must maintain a comprehensive privacy policy including categories of personal information collected, sources, purposes, consumer rights, and how to exercise them. Per §1798.130(a)(5), policies must be updated annually.",
    objective: "Provide comprehensive disclosure of privacy practices in an accessible format.",
    category: "organizational",
    domain: "Business Obligations - Notice",
    ref: "§1798.130(a)(5)",
  },
  {
    id: "CCPA-NOT-03",
    name: "Financial Incentive Notice",
    description:
      "Businesses offering financial incentives for collection, retention, or sale of personal information must provide notice. Per §1798.125(b)(2), notice must explain the material terms and how to opt-in.",
    objective:
      "Ensure transparency about financial incentive programs involving personal information.",
    category: "organizational",
    domain: "Business Obligations - Notice",
    ref: "§1798.125(b)(2)",
  },
  {
    id: "CPRA-NOT-04",
    name: "Retention Period Disclosure",
    description:
      "Businesses must disclose the length of time personal information will be retained for each category or purpose. Per §1798.100(a)(3), this applies to both collection notices and privacy policies.",
    objective: "Inform consumers how long their personal information will be stored.",
    category: "organizational",
    domain: "Business Obligations - Notice",
    ref: "§1798.100(a)(3)",
  },

  // ============================================
  // BUSINESS OBLIGATIONS - Service Provider Requirements
  // ============================================
  {
    id: "CCPA-SVC-01",
    name: "Service Provider Contractual Requirements",
    description:
      "Businesses must include specific contractual provisions with service providers prohibiting unauthorized use, retention, or disclosure of personal information. Per §1798.140(ag), contracts must restrict use to specified purposes.",
    objective:
      "Ensure service providers handle personal information only as contracted and authorized.",
    category: "organizational",
    domain: "Business Obligations - Service Providers",
    ref: "§1798.140(ag)",
  },
  {
    id: "CCPA-SVC-02",
    name: "Service Provider Compliance Monitoring",
    description:
      "Businesses must take reasonable steps to ensure service providers use personal information consistent with contractual obligations. Per §1798.100(d), this includes monitoring and audit rights.",
    objective: "Verify ongoing service provider compliance with CCPA requirements.",
    category: "organizational",
    domain: "Business Obligations - Service Providers",
    ref: "§1798.100(d)",
  },
  {
    id: "CPRA-SVC-03",
    name: "Contractor Compliance Requirements",
    description:
      "Contractors receiving personal information must be bound by written contracts with CCPA obligations. Per §1798.140(j), contractors have similar restrictions as service providers with additional prohibitions.",
    objective: "Extend CCPA compliance requirements to contractor relationships.",
    category: "organizational",
    domain: "Business Obligations - Service Providers",
    ref: "§1798.140(j)",
  },
  {
    id: "CPRA-SVC-04",
    name: "Third Party Data Use Restrictions",
    description:
      "Third parties receiving personal information through sale or sharing must comply with CCPA obligations. Per §1798.100(d), businesses must ensure third parties use data only for disclosed purposes.",
    objective: "Control downstream use of personal information by third party recipients.",
    category: "organizational",
    domain: "Business Obligations - Service Providers",
    ref: "§1798.100(d)",
  },

  // ============================================
  // SENSITIVE PERSONAL INFORMATION
  // ============================================
  {
    id: "CPRA-SPI-01",
    name: "Sensitive Personal Information Identification",
    description:
      "Businesses must identify and track sensitive personal information including social security numbers, financial account information, precise geolocation, race, religion, genetic data, biometric data, and health information. Per §1798.140(ae).",
    objective:
      "Accurately identify and classify sensitive personal information subject to enhanced protections.",
    category: "organizational",
    domain: "Sensitive Personal Information",
    ref: "§1798.140(ae)",
  },
  {
    id: "CPRA-SPI-02",
    name: "Sensitive Personal Information Use Limitations",
    description:
      "Sensitive personal information use must be limited unless reasonably necessary for expected services or specified exceptions apply. Per §1798.121(a), processing beyond necessary purposes requires consumer consent.",
    objective: "Restrict sensitive data processing to purposes aligned with consumer expectations.",
    category: "technical",
    domain: "Sensitive Personal Information",
    ref: "§1798.121(a)",
  },
  {
    id: "CPRA-SPI-03",
    name: "Sensitive Personal Information Notice",
    description:
      "Businesses must provide specific notice when collecting sensitive personal information including the categories and purposes. Per §1798.100(a), notice must clearly distinguish sensitive information collection.",
    objective: "Provide enhanced transparency for sensitive personal information collection.",
    category: "organizational",
    domain: "Sensitive Personal Information",
    ref: "§1798.100(a)",
  },
  {
    id: "CPRA-SPI-04",
    name: "Biometric Information Protections",
    description:
      "Biometric information requires specific protections as sensitive personal information. Per §1798.140(ae)(2), this includes fingerprints, faceprints, retina scans, and voice recordings for identification.",
    objective: "Apply enhanced protections to biometric data collection and processing.",
    category: "technical",
    domain: "Sensitive Personal Information",
    ref: "§1798.140(ae)(2)",
  },

  // ============================================
  // CPRA ENHANCEMENTS - Data Minimization
  // ============================================
  {
    id: "CPRA-MIN-01",
    name: "Data Collection Minimization",
    description:
      "Businesses must limit collection of personal information to what is reasonably necessary and proportionate for disclosed purposes. Per §1798.100(c), collection beyond stated purposes is prohibited.",
    objective: "Collect only the minimum personal information needed for disclosed purposes.",
    category: "organizational",
    domain: "CPRA - Data Minimization",
    ref: "§1798.100(c)",
  },
  {
    id: "CPRA-MIN-02",
    name: "Data Use Minimization",
    description:
      "Businesses must limit use, retention, and disclosure of personal information to what is reasonably necessary for disclosed purposes. Per §1798.100(c), secondary uses require notice and potential consent.",
    objective: "Restrict personal information processing to purposes disclosed to consumers.",
    category: "organizational",
    domain: "CPRA - Data Minimization",
    ref: "§1798.100(c)",
  },

  // ============================================
  // CPRA ENHANCEMENTS - Purpose Limitation
  // ============================================
  {
    id: "CPRA-PUR-01",
    name: "Purpose Specification",
    description:
      "Businesses must specify and disclose the purposes for which personal information is collected at or before collection. Per §1798.100(a)(1), purposes must be specific and not overly broad.",
    objective: "Ensure clear and specific purpose disclosure before data collection.",
    category: "organizational",
    domain: "CPRA - Purpose Limitation",
    ref: "§1798.100(a)(1)",
  },
  {
    id: "CPRA-PUR-02",
    name: "Secondary Use Restrictions",
    description:
      "Personal information cannot be used for purposes materially different from disclosed purposes without additional notice. Per §1798.100(a)(1), incompatible secondary uses require new disclosures.",
    objective: "Prevent unexpected or incompatible uses of personal information.",
    category: "organizational",
    domain: "CPRA - Purpose Limitation",
    ref: "§1798.100(a)(1)",
  },

  // ============================================
  // CPRA ENHANCEMENTS - Storage Limitation
  // ============================================
  {
    id: "CPRA-STO-01",
    name: "Retention Period Limits",
    description:
      "Personal information retention must not exceed what is reasonably necessary for disclosed purposes. Per §1798.100(a)(3), businesses must establish and disclose retention periods.",
    objective: "Limit storage duration of personal information to necessary timeframes.",
    category: "organizational",
    domain: "CPRA - Storage Limitation",
    ref: "§1798.100(a)(3)",
  },
  {
    id: "CPRA-STO-02",
    name: "Retention Schedule Implementation",
    description:
      "Businesses must implement data retention schedules aligned with disclosed retention periods. Per CPPA regulations, automated deletion should be implemented where feasible.",
    objective: "Operationalize storage limitation through systematic retention management.",
    category: "technical",
    domain: "CPRA - Storage Limitation",
    ref: "§1798.100(a)(3)",
  },
  {
    id: "CPRA-STO-03",
    name: "Retention Exception Documentation",
    description:
      "When retention exceeds standard periods for legal or compliance reasons, businesses must document the exception justification. Per CPPA regulations, extended retention must be defensible.",
    objective: "Justify and document any retention beyond disclosed periods.",
    category: "organizational",
    domain: "CPRA - Storage Limitation",
    ref: "§1798.100(a)(3)",
  },

  // ============================================
  // SECURITY REQUIREMENTS
  // ============================================
  {
    id: "CCPA-SEC-01",
    name: "Reasonable Security Measures",
    description:
      "Businesses must implement and maintain reasonable security procedures and practices to protect personal information. Per §1798.81.5(a), security must be appropriate to the nature of the information.",
    objective:
      "Protect personal information from unauthorized access, destruction, use, modification, or disclosure.",
    category: "technical",
    domain: "Security Requirements",
    ref: "§1798.81.5(a)",
  },
  {
    id: "CCPA-SEC-02",
    name: "Security Risk Assessment",
    description:
      "Businesses must assess and address security risks related to personal information processing. Per CPPA regulations, risk assessments should inform security measure implementation.",
    objective:
      "Identify and mitigate security risks to personal information through systematic assessment.",
    category: "organizational",
    domain: "Security Requirements",
    ref: "§1798.81.5",
  },
  {
    id: "CCPA-SEC-03",
    name: "Breach Notification Preparedness",
    description:
      "Businesses must maintain procedures to detect and respond to data breaches involving personal information. Per §1798.82, breaches affecting California residents require notification.",
    objective: "Enable timely breach detection, response, and notification to affected consumers.",
    category: "organizational",
    domain: "Security Requirements",
    ref: "§1798.82",
  },
  {
    id: "CCPA-SEC-04",
    name: "Encryption and Security Technologies",
    description:
      "Personal information should be protected using encryption and other security technologies appropriate to the data sensitivity. Per §1798.81.5(b), implementing recognized security frameworks provides safe harbor.",
    objective: "Apply technical safeguards proportionate to personal information sensitivity.",
    category: "technical",
    domain: "Security Requirements",
    ref: "§1798.81.5(b)",
  },
  {
    id: "CCPA-SEC-05",
    name: "Access Controls for Personal Information",
    description:
      "Businesses must implement access controls limiting personal information access to authorized personnel with legitimate need. Per §1798.81.5, this includes role-based access and authentication.",
    objective: "Restrict access to personal information based on business need and authorization.",
    category: "technical",
    domain: "Security Requirements",
    ref: "§1798.81.5",
  },

  // ============================================
  // CPPA REGULATIONS - Agency Compliance
  // ============================================
  {
    id: "CPPA-REG-01",
    name: "CPPA Regulation Compliance",
    description:
      "Businesses must comply with regulations issued by the California Privacy Protection Agency. Per §1798.185, CPPA regulations provide binding interpretations and additional requirements.",
    objective: "Ensure compliance with CPPA regulatory guidance and interpretations.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.185",
  },
  {
    id: "CPPA-REG-02",
    name: "Risk Assessment Requirements",
    description:
      "Businesses engaging in processing presenting significant risk to consumer privacy must conduct and submit risk assessments. Per §1798.185(a)(15), CPPA regulations specify assessment requirements.",
    objective: "Evaluate and document privacy risks for high-risk processing activities.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.185(a)(15)",
  },
  {
    id: "CPPA-REG-03",
    name: "Cybersecurity Audit Requirements",
    description:
      "Businesses processing personal information presenting significant security risks must perform annual cybersecurity audits. Per §1798.185(a)(15), audit scope and methodology are specified by CPPA regulations.",
    objective: "Validate security measures through independent cybersecurity assessment.",
    category: "technical",
    domain: "CPPA Regulations",
    ref: "§1798.185(a)(15)",
  },
  {
    id: "CPPA-REG-04",
    name: "Automated Decision-Making Disclosure",
    description:
      "Businesses must provide meaningful information about automated decision-making and profiling. Per §1798.185(a)(16), consumers have rights regarding logic involved and potential consequences.",
    objective: "Enable consumer understanding and rights regarding algorithmic processing.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.185(a)(16)",
  },
  {
    id: "CPPA-REG-05",
    name: "Opt-Out of Automated Decision-Making",
    description:
      "Consumers may have the right to opt out of automated decision-making technology. Per §1798.185(a)(16), businesses must implement mechanisms for exercising automated decision-making rights.",
    objective: "Provide consumer control over significant automated processing decisions.",
    category: "technical",
    domain: "CPPA Regulations",
    ref: "§1798.185(a)(16)",
  },
  {
    id: "CPPA-REG-06",
    name: "Consumer Request Response Timing",
    description:
      "Businesses must respond to verifiable consumer requests within 45 days, with potential 45-day extension. Per §1798.130(a)(2), responses must be substantive and in accessible format.",
    objective: "Ensure timely response to consumer rights requests.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.130(a)(2)",
  },
  {
    id: "CPPA-REG-07",
    name: "Consumer Request Methods",
    description:
      "Businesses must provide at least two methods for consumers to submit requests including toll-free telephone and website. Per §1798.130(a)(1), methods must be easily accessible.",
    objective: "Provide accessible and convenient channels for consumer rights exercise.",
    category: "technical",
    domain: "CPPA Regulations",
    ref: "§1798.130(a)(1)",
  },
  {
    id: "CPPA-REG-08",
    name: "Non-Discrimination Requirements",
    description:
      "Businesses cannot discriminate against consumers who exercise CCPA rights through denying goods, charging different prices, or providing different quality. Per §1798.125(a), exceptions exist for value differences.",
    objective: "Protect consumers from retaliation for exercising privacy rights.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.125(a)",
  },
  {
    id: "CPPA-REG-09",
    name: "Training and Awareness Requirements",
    description:
      "Personnel handling consumer inquiries and requests must be informed of CCPA requirements. Per §1798.130(a)(6), staff must be able to direct consumers to exercise their rights.",
    objective: "Ensure staff competency in handling CCPA consumer interactions.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.130(a)(6)",
  },
  {
    id: "CPPA-REG-10",
    name: "Record Keeping Requirements",
    description:
      "Businesses must maintain records of consumer requests and responses for 24 months. Per CPPA regulations, records demonstrate compliance and enable CPPA audit review.",
    objective: "Document consumer request handling for compliance verification.",
    category: "organizational",
    domain: "CPPA Regulations",
    ref: "§1798.185",
  },
];
