/**
 * APAC Regional Privacy Connectors
 *
 * Comprehensive compliance support for Asia-Pacific privacy regulations:
 * - PIPL (China) - Personal Information Protection Law
 * - PDPA (Singapore) - Personal Data Protection Act
 * - APPI (Japan) - Act on Protection of Personal Information
 * - Privacy Act 1988 (Australia)
 * - PDPA (Thailand) - Personal Data Protection Act
 */

import { nanoid } from "nanoid";

// ============================================================================
// COMMON TYPES
// ============================================================================

export type APACRegulation = "pipl" | "pdpa_sg" | "appi" | "privacy_act_au" | "pdpa_th";

export interface APACComplianceStatus {
  regulation: APACRegulation;
  overallScore: number;
  categories: APACComplianceCategory[];
  lastAssessmentDate: string;
  nextReviewDate: string;
  dpoAssigned: boolean;
  regulatorRegistrationStatus: "registered" | "pending" | "not_required" | "not_registered";
}

export interface APACComplianceCategory {
  id: string;
  name: string;
  localName: string;
  score: number;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  items: APACComplianceItem[];
}

export interface APACComplianceItem {
  id: string;
  article: string;
  requirement: string;
  localRequirement: string;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  evidence?: string;
  notes?: string;
}

export interface APACLegalBasis {
  id: string;
  regulation: APACRegulation;
  code: string;
  name: string;
  localName: string;
  article: string;
  description: string;
  localDescription: string;
  conditions: string[];
  examples: string[];
}

export interface APACDataSubjectRight {
  id: string;
  regulation: APACRegulation;
  code: string;
  name: string;
  localName: string;
  article: string;
  description: string;
  localDescription: string;
  slaDays: number;
  processingSteps: string[];
  requiredEvidence: string[];
}

export interface APACCrossBorderTransfer {
  id: string;
  regulation: APACRegulation;
  destinationCountry: string;
  legalMechanism: string;
  dataCategories: string[];
  processingPurposes: string[];
  recipientType: string;
  riskLevel: "low" | "medium" | "high" | "critical";
  securityAssessmentRequired: boolean;
  governmentApprovalRequired: boolean;
  approvalStatus: "approved" | "pending" | "rejected" | "review_required";
  validUntil?: string;
}

export interface APACBreachReport {
  id: string;
  regulation: APACRegulation;
  incidentId: string;
  reportType: "initial" | "followup" | "final";
  submissionDate: string;
  deadlineHours: number;
  organizationInfo: {
    name: string;
    registrationNumber: string;
    address: string;
    contactPerson: string;
    email: string;
    phone: string;
  };
  incidentDetails: {
    discoveryDate: string;
    occurrenceDate: string;
    nature: string;
    dataAffected: string[];
    individualsAffected: number;
    categories: string[];
    potentialConsequences: string[];
    measuresTaken: string[];
    notifiedIndividuals: boolean;
    notificationDate?: string;
  };
  riskAssessment: {
    riskLevel: "low" | "medium" | "high" | "critical";
    justification: string;
    impact: string;
  };
  status: "draft" | "submitted" | "acknowledged" | "closed";
}

// ============================================================================
// PIPL (CHINA) - Personal Information Protection Law
// ============================================================================

export const PIPL_LEGAL_BASES: APACLegalBasis[] = [
  {
    id: "pipl-lb-001",
    regulation: "pipl",
    code: "CONSENT",
    name: "Consent",
    localName: "同意",
    article: "Art. 13(1)",
    description: "Processing with the individual's consent",
    localDescription: "取得个人同意后处理个人信息",
    conditions: [
      "Must be informed, voluntary, and explicit",
      "Must be given for specific purposes",
      "Can be withdrawn at any time",
    ],
    examples: ["Marketing communications", "Non-essential analytics", "Third-party sharing"],
  },
  {
    id: "pipl-lb-002",
    regulation: "pipl",
    code: "CONTRACT",
    name: "Contract Performance",
    localName: "合同履行",
    article: "Art. 13(2)",
    description: "Necessary for entering into or performing a contract",
    localDescription: "为订立、履行合同所必需",
    conditions: ["Must be genuinely necessary", "Cannot be used as pretext for broader processing"],
    examples: ["Employment contracts", "Service delivery", "Customer account management"],
  },
  {
    id: "pipl-lb-003",
    regulation: "pipl",
    code: "LEGAL_OBLIGATION",
    name: "Legal Obligation",
    localName: "法定义务",
    article: "Art. 13(3)",
    description: "Necessary to perform statutory duties or obligations",
    localDescription: "为履行法定职责或者法定义务所必需",
    conditions: ["Must have clear legal basis", "Processing must be proportionate"],
    examples: ["Tax reporting", "Anti-money laundering", "Regulatory compliance"],
  },
  {
    id: "pipl-lb-004",
    regulation: "pipl",
    code: "PUBLIC_HEALTH",
    name: "Public Health Emergency",
    localName: "公共卫生事件",
    article: "Art. 13(4)",
    description: "Necessary for responding to public health emergencies",
    localDescription: "为应对突发公共卫生事件所必需",
    conditions: ["Must be genuine emergency", "Processing limited to emergency response"],
    examples: ["Epidemic prevention", "Disease tracking", "Health monitoring"],
  },
  {
    id: "pipl-lb-005",
    regulation: "pipl",
    code: "PUBLIC_INTEREST",
    name: "Public Interest",
    localName: "公共利益",
    article: "Art. 13(5)",
    description: "Processing for public interest activities like news reporting",
    localDescription: "为公共利益实施新闻报道、舆论监督等",
    conditions: ["Must be within reasonable scope", "Subject to proportionality"],
    examples: ["News reporting", "Public opinion supervision", "Academic research"],
  },
  {
    id: "pipl-lb-006",
    regulation: "pipl",
    code: "DISCLOSED_INFO",
    name: "Publicly Disclosed Information",
    localName: "已公开信息",
    article: "Art. 13(6)",
    description: "Processing information disclosed by the individual or lawfully disclosed",
    localDescription: "处理个人自行公开或其他已经合法公开的个人信息",
    conditions: [
      "Information must be lawfully disclosed",
      "Processing must be within reasonable scope",
    ],
    examples: ["Public profiles", "Published statements", "Court records"],
  },
  {
    id: "pipl-lb-007",
    regulation: "pipl",
    code: "OTHER_LEGAL",
    name: "Other Legal Provisions",
    localName: "其他法律规定",
    article: "Art. 13(7)",
    description: "Other circumstances provided by laws and regulations",
    localDescription: "法律、行政法规规定的其他情形",
    conditions: ["Must have explicit legal provision", "Subject to specific regulations"],
    examples: ["National security", "Criminal investigation", "State secrets"],
  },
];

export const PIPL_DATA_SUBJECT_RIGHTS: APACDataSubjectRight[] = [
  {
    id: "pipl-dsr-001",
    regulation: "pipl",
    code: "RIGHT_TO_KNOW",
    name: "Right to Know",
    localName: "知情权",
    article: "Art. 44",
    description: "Right to know about processing activities",
    localDescription: "知悉其个人信息被处理情况的权利",
    slaDays: 15,
    processingSteps: [
      "Receive request",
      "Verify identity",
      "Compile processing information",
      "Provide response",
    ],
    requiredEvidence: ["Request documentation", "Identity verification", "Response copy"],
  },
  {
    id: "pipl-dsr-002",
    regulation: "pipl",
    code: "RIGHT_TO_DECIDE",
    name: "Right to Decide",
    localName: "决定权",
    article: "Art. 44",
    description: "Right to make decisions about processing",
    localDescription: "对其个人信息的处理作出决定的权利",
    slaDays: 15,
    processingSteps: [
      "Receive request",
      "Assess feasibility",
      "Implement decision",
      "Confirm completion",
    ],
    requiredEvidence: ["Request documentation", "Processing records", "Confirmation"],
  },
  {
    id: "pipl-dsr-003",
    regulation: "pipl",
    code: "ACCESS",
    name: "Right of Access",
    localName: "查阅权",
    article: "Art. 45",
    description: "Right to access and copy personal information",
    localDescription: "查阅、复制其个人信息的权利",
    slaDays: 15,
    processingSteps: ["Receive request", "Verify identity", "Locate data", "Provide copy"],
    requiredEvidence: ["Request record", "Data export", "Delivery confirmation"],
  },
  {
    id: "pipl-dsr-004",
    regulation: "pipl",
    code: "PORTABILITY",
    name: "Data Portability",
    localName: "可携带权",
    article: "Art. 45",
    description: "Right to transfer personal information to another processor",
    localDescription: "个人请求将其个人信息转移至其指定的个人信息处理者",
    slaDays: 15,
    processingSteps: [
      "Receive request",
      "Verify recipient",
      "Prepare data export",
      "Execute transfer",
    ],
    requiredEvidence: ["Transfer request", "Recipient verification", "Transfer confirmation"],
  },
  {
    id: "pipl-dsr-005",
    regulation: "pipl",
    code: "CORRECTION",
    name: "Right to Correction",
    localName: "更正权",
    article: "Art. 46",
    description: "Right to request correction of inaccurate information",
    localDescription: "请求更正、补充其个人信息的权利",
    slaDays: 15,
    processingSteps: [
      "Receive request",
      "Verify accuracy claim",
      "Make corrections",
      "Confirm changes",
    ],
    requiredEvidence: ["Correction request", "Supporting documentation", "Change log"],
  },
  {
    id: "pipl-dsr-006",
    regulation: "pipl",
    code: "DELETION",
    name: "Right to Deletion",
    localName: "删除权",
    article: "Art. 47",
    description: "Right to request deletion of personal information",
    localDescription: "请求删除其个人信息的权利",
    slaDays: 15,
    processingSteps: [
      "Receive request",
      "Assess legal basis",
      "Execute deletion",
      "Confirm completion",
    ],
    requiredEvidence: ["Deletion request", "Legal basis review", "Deletion certificate"],
  },
  {
    id: "pipl-dsr-007",
    regulation: "pipl",
    code: "EXPLANATION",
    name: "Right to Explanation",
    localName: "解释权",
    article: "Art. 48",
    description: "Right to request explanation of processing rules",
    localDescription: "请求个人信息处理者对其个人信息处理规则进行解释说明的权利",
    slaDays: 15,
    processingSteps: ["Receive request", "Prepare explanation", "Provide detailed response"],
    requiredEvidence: ["Request record", "Explanation document"],
  },
  {
    id: "pipl-dsr-008",
    regulation: "pipl",
    code: "DECEASED_RIGHTS",
    name: "Rights of Deceased",
    localName: "逝者权利",
    article: "Art. 49",
    description: "Relatives' rights regarding deceased individuals' data",
    localDescription: "自然人死亡的，其近亲属可以行使相关权利",
    slaDays: 30,
    processingSteps: ["Receive request", "Verify relationship", "Verify death", "Process request"],
    requiredEvidence: ["Relationship proof", "Death certificate", "Request documentation"],
  },
];

export const PIPL_CROSS_BORDER_MECHANISMS = [
  {
    code: "SECURITY_ASSESSMENT",
    name: "CAC Security Assessment",
    localName: "安全评估",
    article: "Art. 38",
  },
  {
    code: "CERTIFICATION",
    name: "Personal Information Protection Certification",
    localName: "个人信息保护认证",
    article: "Art. 38",
  },
  {
    code: "STANDARD_CONTRACT",
    name: "Standard Contract",
    localName: "标准合同",
    article: "Art. 38",
  },
  {
    code: "LEGAL_PROVISION",
    name: "Other Legal Provisions",
    localName: "法律规定的其他条件",
    article: "Art. 38",
  },
];

export const PIPL_BREACH_DEADLINE_HOURS = 72;

// ============================================================================
// PDPA SINGAPORE - Personal Data Protection Act
// ============================================================================

export const PDPA_SG_LEGAL_BASES: APACLegalBasis[] = [
  {
    id: "pdpa-sg-lb-001",
    regulation: "pdpa_sg",
    code: "CONSENT",
    name: "Consent",
    localName: "Consent",
    article: "S.13",
    description: "Collection, use, or disclosure with the individual's consent",
    localDescription: "Individual has given consent for the collection, use or disclosure",
    conditions: [
      "Must be informed consent",
      "Must be given voluntarily",
      "Can be deemed consent in certain cases",
    ],
    examples: ["Marketing opt-in", "Service registration", "Newsletter subscription"],
  },
  {
    id: "pdpa-sg-lb-002",
    regulation: "pdpa_sg",
    code: "CONTRACTUAL_NECESSITY",
    name: "Contractual Necessity",
    localName: "Contractual Necessity",
    article: "S.15(1)",
    description: "Necessary for contract performance or negotiations",
    localDescription: "Reasonably necessary for the conclusion or performance of a contract",
    conditions: ["Must be genuinely necessary", "Limited to contract purpose"],
    examples: ["Employment processing", "Service delivery", "Customer relationship"],
  },
  {
    id: "pdpa-sg-lb-003",
    regulation: "pdpa_sg",
    code: "LEGAL_OBLIGATION",
    name: "Legal Requirement",
    localName: "Legal Requirement",
    article: "S.17",
    description: "Required or authorized by law",
    localDescription:
      "Collection, use, or disclosure is required or authorized under any written law",
    conditions: ["Clear statutory basis", "Proportionate processing"],
    examples: ["Tax reporting", "Regulatory compliance", "Court orders"],
  },
  {
    id: "pdpa-sg-lb-004",
    regulation: "pdpa_sg",
    code: "VITAL_INTERESTS",
    name: "Vital Interests",
    localName: "Vital Interests",
    article: "S.17(1)(a)",
    description: "Emergency affecting life, health, or safety",
    localDescription: "Necessary for any purpose clearly in the interests of the individual",
    conditions: ["Genuine emergency", "Cannot obtain consent in time"],
    examples: ["Medical emergencies", "Safety threats", "Disaster response"],
  },
  {
    id: "pdpa-sg-lb-005",
    regulation: "pdpa_sg",
    code: "LEGITIMATE_INTERESTS",
    name: "Legitimate Interests",
    localName: "Legitimate Interests",
    article: "S.17(1)(f)",
    description: "For a legitimate interest and meets notification requirements",
    localDescription: "Necessary for evaluative purposes or legitimate interests",
    conditions: ["Legitimate interest exists", "Balancing test performed", "Notification provided"],
    examples: ["Business improvement", "Internal analytics", "Fraud prevention"],
  },
  {
    id: "pdpa-sg-lb-006",
    regulation: "pdpa_sg",
    code: "BUSINESS_ASSET",
    name: "Business Asset Transaction",
    localName: "Business Asset Transaction",
    article: "S.17(2)",
    description: "Transfer as part of business asset transaction",
    localDescription: "Organisation involved in a prospective or actual business asset transaction",
    conditions: ["Legitimate transaction", "Reasonable for transaction"],
    examples: ["Mergers", "Acquisitions", "Business sales"],
  },
];

export const PDPA_SG_DATA_SUBJECT_RIGHTS: APACDataSubjectRight[] = [
  {
    id: "pdpa-sg-dsr-001",
    regulation: "pdpa_sg",
    code: "ACCESS",
    name: "Access Right",
    localName: "Access Right",
    article: "S.21",
    description: "Right to request access to personal data",
    localDescription:
      "Individual may request access to their personal data and information about its use",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Verify identity",
      "Locate data",
      "Provide access",
      "Inform of use/disclosure",
    ],
    requiredEvidence: [
      "Request record",
      "Identity verification",
      "Data provided",
      "Use disclosure",
    ],
  },
  {
    id: "pdpa-sg-dsr-002",
    regulation: "pdpa_sg",
    code: "CORRECTION",
    name: "Correction Right",
    localName: "Correction Right",
    article: "S.22",
    description: "Right to request correction of personal data",
    localDescription:
      "Individual may request correction of an error or omission in their personal data",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Verify claim",
      "Make corrections",
      "Notify third parties",
    ],
    requiredEvidence: [
      "Correction request",
      "Supporting evidence",
      "Correction log",
      "Third party notifications",
    ],
  },
  {
    id: "pdpa-sg-dsr-003",
    regulation: "pdpa_sg",
    code: "WITHDRAWAL",
    name: "Consent Withdrawal",
    localName: "Consent Withdrawal",
    article: "S.16",
    description: "Right to withdraw consent",
    localDescription: "Individual may withdraw consent at any time with reasonable notice",
    slaDays: 14,
    processingSteps: [
      "Receive withdrawal",
      "Verify identity",
      "Process withdrawal",
      "Confirm completion",
    ],
    requiredEvidence: ["Withdrawal record", "Processing log", "Confirmation"],
  },
  {
    id: "pdpa-sg-dsr-004",
    regulation: "pdpa_sg",
    code: "PORTABILITY",
    name: "Data Portability",
    localName: "Data Portability",
    article: "S.26F",
    description:
      "Right to receive data in commonly used format and transmit to another organisation",
    localDescription: "Individual may request data in commonly used machine-readable format",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Verify identity",
      "Prepare data export",
      "Transmit to recipient",
    ],
    requiredEvidence: ["Portability request", "Data export", "Transmission record"],
  },
];

export const PDPA_SG_BREACH_DEADLINE_HOURS = 72;

// ============================================================================
// APPI JAPAN - Act on Protection of Personal Information
// ============================================================================

export const APPI_LEGAL_BASES: APACLegalBasis[] = [
  {
    id: "appi-lb-001",
    regulation: "appi",
    code: "CONSENT",
    name: "Consent",
    localName: "同意",
    article: "Art. 18",
    description: "Processing with the individual's consent",
    localDescription: "あらかじめ本人の同意を得ないで個人情報を取り扱わないこと",
    conditions: ["Must be prior consent", "Must be explicit for sensitive data"],
    examples: ["Marketing", "Third-party transfers", "Purpose changes"],
  },
  {
    id: "appi-lb-002",
    regulation: "appi",
    code: "LEGAL_REQUIREMENT",
    name: "Legal Requirement",
    localName: "法令に基づく場合",
    article: "Art. 18(3)(i)",
    description: "Cases based on laws and regulations",
    localDescription: "法令に基づく場合",
    conditions: ["Clear legal basis", "Proportionate"],
    examples: ["Tax obligations", "Court orders", "Regulatory requirements"],
  },
  {
    id: "appi-lb-003",
    regulation: "appi",
    code: "LIFE_SAFETY",
    name: "Life or Safety",
    localName: "生命・身体・財産の保護",
    article: "Art. 18(3)(ii)",
    description: "Necessary for protecting life, body, or property",
    localDescription: "人の生命、身体又は財産の保護のために必要がある場合",
    conditions: ["Difficult to obtain consent", "Genuine necessity"],
    examples: ["Emergency medical care", "Disaster response", "Safety protection"],
  },
  {
    id: "appi-lb-004",
    regulation: "appi",
    code: "PUBLIC_HEALTH",
    name: "Public Health",
    localName: "公衆衛生・児童の健全育成",
    article: "Art. 18(3)(iii)",
    description: "Necessary for public health or child development",
    localDescription: "公衆衛生の向上又は児童の健全な育成の推進のために特に必要がある場合",
    conditions: ["Difficult to obtain consent", "Special necessity"],
    examples: ["Epidemic prevention", "Child welfare", "Public health research"],
  },
  {
    id: "appi-lb-005",
    regulation: "appi",
    code: "GOVERNMENT_COOPERATION",
    name: "Government Cooperation",
    localName: "国の機関等への協力",
    article: "Art. 18(3)(iv)",
    description: "Cooperation with government agencies in performing duties",
    localDescription:
      "国の機関若しくは地方公共団体又はその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合",
    conditions: ["Government request", "Would not be hindered by consent requirement"],
    examples: ["Criminal investigations", "Tax audits", "Administrative surveys"],
  },
];

export const APPI_DATA_SUBJECT_RIGHTS: APACDataSubjectRight[] = [
  {
    id: "appi-dsr-001",
    regulation: "appi",
    code: "DISCLOSURE",
    name: "Disclosure Request",
    localName: "開示請求",
    article: "Art. 33",
    description: "Right to request disclosure of retained personal data",
    localDescription: "本人は保有個人データの開示を請求することができる",
    slaDays: 14,
    processingSteps: ["Receive request", "Verify identity", "Locate data", "Provide disclosure"],
    requiredEvidence: ["Request record", "Identity verification", "Disclosure document"],
  },
  {
    id: "appi-dsr-002",
    regulation: "appi",
    code: "CORRECTION",
    name: "Correction Request",
    localName: "訂正等請求",
    article: "Art. 34",
    description: "Right to request correction, addition, or deletion",
    localDescription: "本人は保有個人データの訂正、追加又は削除を請求することができる",
    slaDays: 14,
    processingSteps: ["Receive request", "Verify claim", "Investigate", "Make corrections"],
    requiredEvidence: ["Request record", "Investigation results", "Correction log"],
  },
  {
    id: "appi-dsr-003",
    regulation: "appi",
    code: "SUSPENSION",
    name: "Suspension Request",
    localName: "利用停止等請求",
    article: "Art. 35",
    description: "Right to request suspension of use or erasure",
    localDescription: "本人は保有個人データの利用の停止又は消去を請求することができる",
    slaDays: 14,
    processingSteps: ["Receive request", "Assess grounds", "Execute suspension/erasure", "Confirm"],
    requiredEvidence: ["Request record", "Assessment documentation", "Execution confirmation"],
  },
  {
    id: "appi-dsr-004",
    regulation: "appi",
    code: "THIRD_PARTY_PROVISION_STOP",
    name: "Third Party Provision Suspension",
    localName: "第三者提供停止請求",
    article: "Art. 35(5)",
    description: "Right to request cessation of third-party provision",
    localDescription: "第三者への提供の停止を請求することができる",
    slaDays: 14,
    processingSteps: [
      "Receive request",
      "Review third-party transfers",
      "Stop provisions",
      "Confirm",
    ],
    requiredEvidence: ["Request record", "Transfer cessation log", "Third party notification"],
  },
  {
    id: "appi-dsr-005",
    regulation: "appi",
    code: "RECORDS_ACCESS",
    name: "Third Party Records Access",
    localName: "第三者提供記録の開示請求",
    article: "Art. 33(5)",
    description: "Right to access records of third-party provisions",
    localDescription: "第三者提供記録の開示を請求することができる",
    slaDays: 14,
    processingSteps: ["Receive request", "Compile records", "Provide disclosure"],
    requiredEvidence: ["Request record", "Transfer records provided"],
  },
];

export const APPI_BREACH_DEADLINE_HOURS = 72;

// ============================================================================
// PRIVACY ACT 1988 AUSTRALIA
// ============================================================================

export const PRIVACY_ACT_AU_LEGAL_BASES: APACLegalBasis[] = [
  {
    id: "au-lb-001",
    regulation: "privacy_act_au",
    code: "PRIMARY_PURPOSE",
    name: "Primary Purpose",
    localName: "Primary Purpose",
    article: "APP 6.1",
    description: "Collection and use for the primary purpose for which it was collected",
    localDescription:
      "Personal information may be used for the primary purpose for which it was collected",
    conditions: ["Purpose must be clear at collection", "Must be reasonably necessary"],
    examples: ["Service delivery", "Customer support", "Transaction processing"],
  },
  {
    id: "au-lb-002",
    regulation: "privacy_act_au",
    code: "RELATED_PURPOSE",
    name: "Related Secondary Purpose",
    localName: "Related Secondary Purpose",
    article: "APP 6.2(a)",
    description: "Use for a secondary purpose related to the primary purpose",
    localDescription: "Related purpose that the individual would reasonably expect",
    conditions: ["Must be reasonably expected", "Must be related to primary purpose"],
    examples: ["Account management", "Related product offerings", "Service improvements"],
  },
  {
    id: "au-lb-003",
    regulation: "privacy_act_au",
    code: "CONSENT",
    name: "Consent",
    localName: "Consent",
    article: "APP 6.2(b)",
    description: "Individual has consented to the use or disclosure",
    localDescription: "The individual has consented to the use or disclosure",
    conditions: ["Must be informed", "Must be voluntary", "Can be express or implied"],
    examples: ["Marketing opt-in", "Third-party sharing", "Research participation"],
  },
  {
    id: "au-lb-004",
    regulation: "privacy_act_au",
    code: "LEGAL_REQUIREMENT",
    name: "Required by Law",
    localName: "Required by Law",
    article: "APP 6.2(b)",
    description: "Use or disclosure is required or authorised by law",
    localDescription:
      "Required or authorised by or under an Australian law or court/tribunal order",
    conditions: ["Clear legal mandate", "Proportionate"],
    examples: ["Tax obligations", "Court orders", "Regulatory requirements"],
  },
  {
    id: "au-lb-005",
    regulation: "privacy_act_au",
    code: "ENFORCEMENT",
    name: "Enforcement Activities",
    localName: "Enforcement Activities",
    article: "APP 6.2(e)",
    description: "Reasonably necessary for enforcement activities by enforcement body",
    localDescription:
      "Reasonably necessary for enforcement related activities conducted by enforcement body",
    conditions: ["Enforcement body use", "Reasonably necessary"],
    examples: ["Criminal investigations", "Regulatory enforcement", "Surveillance"],
  },
  {
    id: "au-lb-006",
    regulation: "privacy_act_au",
    code: "HEALTH_SAFETY",
    name: "Serious Threat to Health/Safety",
    localName: "Serious Threat",
    article: "APP 6.2(c)",
    description: "Necessary to lessen or prevent a serious threat to health or safety",
    localDescription:
      "Reasonably necessary to lessen or prevent a serious threat to life, health or safety",
    conditions: ["Serious threat exists", "Reasonable necessity"],
    examples: ["Emergency response", "Health emergencies", "Safety risks"],
  },
];

export const PRIVACY_ACT_AU_DATA_SUBJECT_RIGHTS: APACDataSubjectRight[] = [
  {
    id: "au-dsr-001",
    regulation: "privacy_act_au",
    code: "ACCESS",
    name: "Access to Personal Information",
    localName: "Access Request",
    article: "APP 12",
    description: "Right to access personal information held about them",
    localDescription: "Individual may request access to personal information about them",
    slaDays: 30,
    processingSteps: ["Receive request", "Verify identity", "Locate data", "Provide access"],
    requiredEvidence: ["Request record", "Identity verification", "Data provided"],
  },
  {
    id: "au-dsr-002",
    regulation: "privacy_act_au",
    code: "CORRECTION",
    name: "Correction of Personal Information",
    localName: "Correction Request",
    article: "APP 13",
    description: "Right to request correction of inaccurate personal information",
    localDescription:
      "Individual may request correction if personal information is inaccurate, incomplete, or outdated",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Verify claim",
      "Make corrections or add statement",
      "Notify third parties",
    ],
    requiredEvidence: [
      "Correction request",
      "Assessment",
      "Correction log",
      "Third party notifications",
    ],
  },
  {
    id: "au-dsr-003",
    regulation: "privacy_act_au",
    code: "ANONYMITY",
    name: "Anonymity Option",
    localName: "Anonymity/Pseudonymity",
    article: "APP 2",
    description: "Right to deal anonymously or using a pseudonym where practicable",
    localDescription:
      "Individuals must have the option of not identifying themselves where practicable",
    slaDays: 0,
    processingSteps: ["Assess practicability", "Offer anonymous option", "Implement if requested"],
    requiredEvidence: ["Practicability assessment", "Option availability"],
  },
  {
    id: "au-dsr-004",
    regulation: "privacy_act_au",
    code: "COMPLAINT",
    name: "Right to Complain",
    localName: "Complaint Right",
    article: "APP 1.4(c)",
    description: "Right to complain about privacy handling",
    localDescription: "Individual may make a complaint about handling of personal information",
    slaDays: 30,
    processingSteps: ["Receive complaint", "Investigate", "Respond", "Escalate if needed"],
    requiredEvidence: ["Complaint record", "Investigation log", "Response documentation"],
  },
];

export const PRIVACY_ACT_AU_BREACH_DEADLINE_HOURS = 72; // "As soon as practicable" - generally 72 hours

// ============================================================================
// PDPA THAILAND - Personal Data Protection Act
// ============================================================================

export const PDPA_TH_LEGAL_BASES: APACLegalBasis[] = [
  {
    id: "pdpa-th-lb-001",
    regulation: "pdpa_th",
    code: "CONSENT",
    name: "Consent",
    localName: "ความยินยอม",
    article: "S.19",
    description: "Processing with the data subject's consent",
    localDescription: "การเก็บรวบรวมข้อมูลส่วนบุคคลจะต้องได้รับความยินยอมจากเจ้าของข้อมูล",
    conditions: [
      "Must be freely given",
      "Must be specific",
      "Must be informed",
      "Must be unambiguous",
    ],
    examples: ["Marketing communications", "Non-essential cookies", "Third-party sharing"],
  },
  {
    id: "pdpa-th-lb-002",
    regulation: "pdpa_th",
    code: "CONTRACT",
    name: "Contract Performance",
    localName: "การปฏิบัติตามสัญญา",
    article: "S.24(3)",
    description: "Necessary for contract performance or pre-contractual steps",
    localDescription: "จำเป็นเพื่อการปฏิบัติตามสัญญาหรือเพื่อดำเนินการก่อนการเข้าทำสัญญา",
    conditions: ["Genuinely necessary", "At request of data subject"],
    examples: ["Employment contracts", "Service agreements", "Customer transactions"],
  },
  {
    id: "pdpa-th-lb-003",
    regulation: "pdpa_th",
    code: "LEGAL_OBLIGATION",
    name: "Legal Obligation",
    localName: "หน้าที่ตามกฎหมาย",
    article: "S.24(4)",
    description: "Necessary for compliance with legal obligations",
    localDescription: "จำเป็นเพื่อการปฏิบัติตามกฎหมาย",
    conditions: ["Clear legal mandate", "Proportionate processing"],
    examples: ["Tax reporting", "Anti-money laundering", "Regulatory compliance"],
  },
  {
    id: "pdpa-th-lb-004",
    regulation: "pdpa_th",
    code: "VITAL_INTERESTS",
    name: "Vital Interests",
    localName: "ประโยชน์สำคัญยิ่งต่อชีวิต",
    article: "S.24(2)",
    description: "Necessary to prevent or suppress danger to life, body, or health",
    localDescription: "เพื่อป้องกันหรือระงับอันตรายต่อชีวิต ร่างกาย หรือสุขภาพ",
    conditions: ["Genuine danger", "Cannot obtain consent"],
    examples: ["Medical emergencies", "Disaster response", "Safety threats"],
  },
  {
    id: "pdpa-th-lb-005",
    regulation: "pdpa_th",
    code: "PUBLIC_INTEREST",
    name: "Public Interest",
    localName: "ประโยชน์สาธารณะ",
    article: "S.24(5)",
    description: "Necessary for public interest or exercise of official authority",
    localDescription: "จำเป็นเพื่อการดำเนินภารกิจเพื่อประโยชน์สาธารณะหรือการใช้อำนาจรัฐ",
    conditions: ["Clear public interest", "Proportionate"],
    examples: ["Public health", "Government services", "Statistical purposes"],
  },
  {
    id: "pdpa-th-lb-006",
    regulation: "pdpa_th",
    code: "LEGITIMATE_INTERESTS",
    name: "Legitimate Interests",
    localName: "ประโยชน์โดยชอบด้วยกฎหมาย",
    article: "S.24(6)",
    description: "Necessary for legitimate interests unless overridden by data subject rights",
    localDescription: "จำเป็นเพื่อประโยชน์โดยชอบด้วยกฎหมายของผู้ควบคุมข้อมูลส่วนบุคคล",
    conditions: [
      "Legitimate interest exists",
      "Balancing test performed",
      "Not overridden by data subject rights",
    ],
    examples: ["Fraud prevention", "Network security", "Direct marketing to existing customers"],
  },
];

export const PDPA_TH_DATA_SUBJECT_RIGHTS: APACDataSubjectRight[] = [
  {
    id: "pdpa-th-dsr-001",
    regulation: "pdpa_th",
    code: "ACCESS",
    name: "Right of Access",
    localName: "สิทธิในการเข้าถึง",
    article: "S.30",
    description: "Right to access and obtain a copy of personal data",
    localDescription: "สิทธิในการเข้าถึงและขอรับสำเนาข้อมูลส่วนบุคคล",
    slaDays: 30,
    processingSteps: ["Receive request", "Verify identity", "Locate data", "Provide copy"],
    requiredEvidence: ["Request record", "Identity verification", "Data export"],
  },
  {
    id: "pdpa-th-dsr-002",
    regulation: "pdpa_th",
    code: "PORTABILITY",
    name: "Data Portability",
    localName: "สิทธิในการโอนย้ายข้อมูล",
    article: "S.31",
    description: "Right to receive data in commonly used format and transmit to another controller",
    localDescription:
      "สิทธิในการได้รับข้อมูลในรูปแบบที่สามารถอ่านได้และโอนย้ายไปยังผู้ควบคุมข้อมูลรายอื่น",
    slaDays: 30,
    processingSteps: ["Receive request", "Prepare export", "Transmit to recipient"],
    requiredEvidence: ["Request record", "Data export", "Transfer confirmation"],
  },
  {
    id: "pdpa-th-dsr-003",
    regulation: "pdpa_th",
    code: "OBJECTION",
    name: "Right to Object",
    localName: "สิทธิในการคัดค้าน",
    article: "S.32",
    description: "Right to object to processing of personal data",
    localDescription: "สิทธิในการคัดค้านการเก็บรวบรวม ใช้ หรือเปิดเผยข้อมูลส่วนบุคคล",
    slaDays: 30,
    processingSteps: [
      "Receive objection",
      "Assess grounds",
      "Stop processing if valid",
      "Notify outcome",
    ],
    requiredEvidence: ["Objection record", "Assessment", "Processing cessation log"],
  },
  {
    id: "pdpa-th-dsr-004",
    regulation: "pdpa_th",
    code: "ERASURE",
    name: "Right to Erasure",
    localName: "สิทธิในการลบข้อมูล",
    article: "S.33",
    description: "Right to request erasure or anonymization of personal data",
    localDescription:
      "สิทธิในการขอให้ลบหรือทำลาย หรือทำให้ข้อมูลส่วนบุคคลเป็นข้อมูลที่ไม่สามารถระบุตัวบุคคล",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Assess legal basis",
      "Execute erasure",
      "Confirm completion",
    ],
    requiredEvidence: ["Erasure request", "Legal basis review", "Deletion certificate"],
  },
  {
    id: "pdpa-th-dsr-005",
    regulation: "pdpa_th",
    code: "RESTRICTION",
    name: "Right to Restrict",
    localName: "สิทธิในการระงับการใช้",
    article: "S.34",
    description: "Right to request restriction of processing",
    localDescription: "สิทธิในการขอให้ระงับการใช้ข้อมูลส่วนบุคคล",
    slaDays: 30,
    processingSteps: ["Receive request", "Apply restriction", "Mark data", "Notify when lifting"],
    requiredEvidence: ["Restriction request", "Restriction log", "Notification records"],
  },
  {
    id: "pdpa-th-dsr-006",
    regulation: "pdpa_th",
    code: "RECTIFICATION",
    name: "Right to Rectification",
    localName: "สิทธิในการแก้ไขข้อมูล",
    article: "S.35",
    description: "Right to request rectification of inaccurate personal data",
    localDescription: "สิทธิในการขอให้แก้ไขข้อมูลส่วนบุคคลให้ถูกต้อง",
    slaDays: 30,
    processingSteps: [
      "Receive request",
      "Verify accuracy claim",
      "Make corrections",
      "Notify third parties",
    ],
    requiredEvidence: ["Rectification request", "Verification", "Correction log"],
  },
  {
    id: "pdpa-th-dsr-007",
    regulation: "pdpa_th",
    code: "WITHDRAWAL",
    name: "Consent Withdrawal",
    localName: "สิทธิในการถอนความยินยอม",
    article: "S.19",
    description: "Right to withdraw consent at any time",
    localDescription: "สิทธิในการถอนความยินยอมเมื่อใดก็ได้",
    slaDays: 14,
    processingSteps: ["Receive withdrawal", "Process withdrawal", "Stop processing", "Confirm"],
    requiredEvidence: ["Withdrawal record", "Processing cessation", "Confirmation"],
  },
];

export const PDPA_TH_BREACH_DEADLINE_HOURS = 72;

// ============================================================================
// APAC CONNECTOR SERVICE
// ============================================================================

export const APACConnector = {
  // Get all legal bases for a regulation
  getLegalBases(regulation: APACRegulation): APACLegalBasis[] {
    switch (regulation) {
      case "pipl":
        return PIPL_LEGAL_BASES;
      case "pdpa_sg":
        return PDPA_SG_LEGAL_BASES;
      case "appi":
        return APPI_LEGAL_BASES;
      case "privacy_act_au":
        return PRIVACY_ACT_AU_LEGAL_BASES;
      case "pdpa_th":
        return PDPA_TH_LEGAL_BASES;
      default:
        return [];
    }
  },

  // Get all data subject rights for a regulation
  getDataSubjectRights(regulation: APACRegulation): APACDataSubjectRight[] {
    switch (regulation) {
      case "pipl":
        return PIPL_DATA_SUBJECT_RIGHTS;
      case "pdpa_sg":
        return PDPA_SG_DATA_SUBJECT_RIGHTS;
      case "appi":
        return APPI_DATA_SUBJECT_RIGHTS;
      case "privacy_act_au":
        return PRIVACY_ACT_AU_DATA_SUBJECT_RIGHTS;
      case "pdpa_th":
        return PDPA_TH_DATA_SUBJECT_RIGHTS;
      default:
        return [];
    }
  },

  // Get breach notification deadline
  getBreachDeadlineHours(regulation: APACRegulation): number {
    switch (regulation) {
      case "pipl":
        return PIPL_BREACH_DEADLINE_HOURS;
      case "pdpa_sg":
        return PDPA_SG_BREACH_DEADLINE_HOURS;
      case "appi":
        return APPI_BREACH_DEADLINE_HOURS;
      case "privacy_act_au":
        return PRIVACY_ACT_AU_BREACH_DEADLINE_HOURS;
      case "pdpa_th":
        return PDPA_TH_BREACH_DEADLINE_HOURS;
      default:
        return 72;
    }
  },

  // Get regulation metadata
  getRegulationInfo(regulation: APACRegulation) {
    const info = {
      pipl: {
        name: "Personal Information Protection Law",
        localName: "个人信息保护法",
        country: "China",
        countryCode: "CN",
        effectiveDate: "2021-11-01",
        regulator: "Cyberspace Administration of China (CAC)",
        regulatorLocal: "国家互联网信息办公室",
        website: "http://www.cac.gov.cn",
        currency: "CNY",
        maxFine: "50,000,000 CNY or 5% of annual revenue",
      },
      pdpa_sg: {
        name: "Personal Data Protection Act",
        localName: "Personal Data Protection Act",
        country: "Singapore",
        countryCode: "SG",
        effectiveDate: "2014-07-02",
        regulator: "Personal Data Protection Commission (PDPC)",
        regulatorLocal: "Personal Data Protection Commission",
        website: "https://www.pdpc.gov.sg",
        currency: "SGD",
        maxFine: "1,000,000 SGD",
      },
      appi: {
        name: "Act on Protection of Personal Information",
        localName: "個人情報保護法",
        country: "Japan",
        countryCode: "JP",
        effectiveDate: "2017-05-30",
        regulator: "Personal Information Protection Commission (PPC)",
        regulatorLocal: "個人情報保護委員会",
        website: "https://www.ppc.go.jp",
        currency: "JPY",
        maxFine: "100,000,000 JPY",
      },
      privacy_act_au: {
        name: "Privacy Act 1988",
        localName: "Privacy Act 1988",
        country: "Australia",
        countryCode: "AU",
        effectiveDate: "1989-01-01",
        regulator: "Office of the Australian Information Commissioner (OAIC)",
        regulatorLocal: "Office of the Australian Information Commissioner",
        website: "https://www.oaic.gov.au",
        currency: "AUD",
        maxFine: "50,000,000 AUD",
      },
      pdpa_th: {
        name: "Personal Data Protection Act",
        localName: "พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล",
        country: "Thailand",
        countryCode: "TH",
        effectiveDate: "2022-06-01",
        regulator: "Personal Data Protection Committee (PDPC)",
        regulatorLocal: "คณะกรรมการคุ้มครองข้อมูลส่วนบุคคล",
        website: "https://www.pdpc.or.th",
        currency: "THB",
        maxFine: "5,000,000 THB",
      },
    };
    return info[regulation];
  },

  // Create a DSAR for APAC regulations
  createDSAR(
    regulation: APACRegulation,
    data: {
      type: string;
      requesterName: string;
      requesterEmail: string;
      nationalId?: string;
      description: string;
    },
  ) {
    const rights = this.getDataSubjectRights(regulation);
    const rightInfo = rights.find((r) => r.code === data.type);
    const slaDays = rightInfo?.slaDays || 30;

    return {
      id: nanoid(16),
      ticketNumber: `${regulation.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      regulation,
      type: data.type,
      requesterName: data.requesterName,
      requesterEmail: data.requesterEmail,
      nationalId: data.nationalId,
      description: data.description,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + slaDays * 24 * 60 * 60 * 1000).toISOString(),
      slaDays,
      rightInfo,
    };
  },

  // Create a breach report
  createBreachReport(
    regulation: APACRegulation,
    incidentId: string,
    organizationInfo: any,
    incidentDetails: any,
  ) {
    const deadlineHours = this.getBreachDeadlineHours(regulation);
    const regInfo = this.getRegulationInfo(regulation);

    return {
      id: nanoid(16),
      regulation,
      incidentId,
      reportType: "initial" as const,
      submissionDate: new Date().toISOString(),
      deadlineHours,
      deadline: new Date(Date.now() + deadlineHours * 60 * 60 * 1000).toISOString(),
      organizationInfo,
      incidentDetails,
      regulatorInfo: {
        name: regInfo.regulator,
        localName: regInfo.regulatorLocal,
        website: regInfo.website,
      },
      status: "draft" as const,
    };
  },

  // Get cross-border transfer mechanisms for PIPL
  getPIPLCrossBorderMechanisms() {
    return PIPL_CROSS_BORDER_MECHANISMS;
  },

  // Get all supported regulations
  getSupportedRegulations() {
    return [
      { code: "pipl", name: "PIPL", country: "China", flag: "🇨🇳" },
      { code: "pdpa_sg", name: "PDPA", country: "Singapore", flag: "🇸🇬" },
      { code: "appi", name: "APPI", country: "Japan", flag: "🇯🇵" },
      { code: "privacy_act_au", name: "Privacy Act", country: "Australia", flag: "🇦🇺" },
      { code: "pdpa_th", name: "PDPA", country: "Thailand", flag: "🇹🇭" },
    ];
  },

  // Get compliance checklist for a regulation
  getComplianceChecklist(regulation: APACRegulation) {
    const commonItems = [
      { id: "privacy_notice", name: "Privacy Notice Published", required: true },
      { id: "legal_basis", name: "Legal Basis Documented", required: true },
      { id: "data_inventory", name: "Data Inventory Maintained", required: true },
      { id: "dsar_process", name: "DSAR Process Established", required: true },
      { id: "breach_procedure", name: "Breach Response Procedure", required: true },
      { id: "staff_training", name: "Staff Training Completed", required: true },
      { id: "vendor_assessment", name: "Vendor Assessments Done", required: true },
    ];

    const regulationSpecific: Record<APACRegulation, any[]> = {
      pipl: [
        {
          id: "pipl_dpo",
          name: "Personal Information Protection Officer Appointed",
          required: true,
        },
        { id: "pipl_pia", name: "Personal Information Impact Assessment", required: true },
        { id: "pipl_cross_border", name: "Cross-border Transfer Compliance", required: true },
        { id: "pipl_localization", name: "Data Localization Requirements Met", required: true },
        { id: "pipl_security", name: "Security Assessment for CAC", required: true },
      ],
      pdpa_sg: [
        { id: "pdpa_dpo", name: "Data Protection Officer Appointed", required: true },
        { id: "pdpa_dnc", name: "Do Not Call Registry Compliance", required: true },
        { id: "pdpa_retention", name: "Retention Limitation Compliance", required: true },
      ],
      appi: [
        { id: "appi_ppc_notification", name: "PPC Notification (if required)", required: false },
        { id: "appi_anonymization", name: "Anonymization Procedures", required: true },
        { id: "appi_third_party", name: "Third Party Transfer Records", required: true },
      ],
      privacy_act_au: [
        {
          id: "au_app_compliance",
          name: "Australian Privacy Principles Compliance",
          required: true,
        },
        { id: "au_ndb", name: "Notifiable Data Breaches Scheme Compliance", required: true },
        { id: "au_cross_border", name: "Cross-border Disclosure Compliance", required: true },
      ],
      pdpa_th: [
        { id: "th_dpo", name: "Data Protection Officer Appointed", required: true },
        { id: "th_consent", name: "Consent Management System", required: true },
        { id: "th_ropa", name: "Records of Processing Activities", required: true },
      ],
    };

    return [...commonItems, ...regulationSpecific[regulation]];
  },
};

// ============================================================================
// APAC TEMPLATES
// ============================================================================

export const APAC_POLICY_TEMPLATES = [
  // PIPL Templates
  {
    id: "pipl-privacy-notice",
    regulation: "pipl",
    name: "PIPL Privacy Notice",
    localName: "个人信息保护政策",
    category: "privacy_notice",
    language: "zh-CN",
  },
  {
    id: "pipl-consent-form",
    regulation: "pipl",
    name: "PIPL Consent Form",
    localName: "个人信息同意书",
    category: "consent",
    language: "zh-CN",
  },
  {
    id: "pipl-cross-border-policy",
    regulation: "pipl",
    name: "PIPL Cross-border Transfer Policy",
    localName: "跨境数据传输政策",
    category: "cross_border",
    language: "zh-CN",
  },
  {
    id: "pipl-data-retention",
    regulation: "pipl",
    name: "PIPL Data Retention Policy",
    localName: "数据保留政策",
    category: "retention",
    language: "zh-CN",
  },
  {
    id: "pipl-breach-response",
    regulation: "pipl",
    name: "PIPL Breach Response Plan",
    localName: "数据泄露应急预案",
    category: "breach",
    language: "zh-CN",
  },

  // PDPA Singapore Templates
  {
    id: "pdpa-sg-privacy-notice",
    regulation: "pdpa_sg",
    name: "PDPA Privacy Notice",
    localName: "Privacy Notice",
    category: "privacy_notice",
    language: "en",
  },
  {
    id: "pdpa-sg-consent-form",
    regulation: "pdpa_sg",
    name: "PDPA Consent Form",
    localName: "Consent Form",
    category: "consent",
    language: "en",
  },
  {
    id: "pdpa-sg-dpo-appointment",
    regulation: "pdpa_sg",
    name: "DPO Appointment Letter",
    localName: "DPO Appointment",
    category: "governance",
    language: "en",
  },
  {
    id: "pdpa-sg-data-protection-policy",
    regulation: "pdpa_sg",
    name: "Data Protection Policy",
    localName: "Data Protection Policy",
    category: "policy",
    language: "en",
  },
  {
    id: "pdpa-sg-dnc-compliance",
    regulation: "pdpa_sg",
    name: "Do Not Call Compliance",
    localName: "DNC Compliance",
    category: "marketing",
    language: "en",
  },

  // APPI Japan Templates
  {
    id: "appi-privacy-notice",
    regulation: "appi",
    name: "APPI Privacy Notice",
    localName: "プライバシーポリシー",
    category: "privacy_notice",
    language: "ja",
  },
  {
    id: "appi-consent-form",
    regulation: "appi",
    name: "APPI Consent Form",
    localName: "同意書",
    category: "consent",
    language: "ja",
  },
  {
    id: "appi-third-party-transfer",
    regulation: "appi",
    name: "Third Party Transfer Policy",
    localName: "第三者提供ポリシー",
    category: "third_party",
    language: "ja",
  },
  {
    id: "appi-anonymization",
    regulation: "appi",
    name: "Anonymization Guidelines",
    localName: "匿名加工情報ガイドライン",
    category: "anonymization",
    language: "ja",
  },
  {
    id: "appi-ppc-notification",
    regulation: "appi",
    name: "PPC Notification Template",
    localName: "PPC届出テンプレート",
    category: "regulatory",
    language: "ja",
  },

  // Privacy Act Australia Templates
  {
    id: "au-privacy-notice",
    regulation: "privacy_act_au",
    name: "APP Privacy Policy",
    localName: "Privacy Policy",
    category: "privacy_notice",
    language: "en",
  },
  {
    id: "au-collection-notice",
    regulation: "privacy_act_au",
    name: "Collection Notice",
    localName: "Collection Notice",
    category: "collection",
    language: "en",
  },
  {
    id: "au-ndb-procedure",
    regulation: "privacy_act_au",
    name: "Notifiable Data Breach Procedure",
    localName: "NDB Procedure",
    category: "breach",
    language: "en",
  },
  {
    id: "au-cross-border-disclosure",
    regulation: "privacy_act_au",
    name: "Cross-border Disclosure Policy",
    localName: "Cross-border Disclosure",
    category: "cross_border",
    language: "en",
  },
  {
    id: "au-complaint-handling",
    regulation: "privacy_act_au",
    name: "Privacy Complaint Handling",
    localName: "Complaint Handling",
    category: "complaints",
    language: "en",
  },

  // PDPA Thailand Templates
  {
    id: "pdpa-th-privacy-notice",
    regulation: "pdpa_th",
    name: "PDPA Privacy Notice",
    localName: "นโยบายคุ้มครองข้อมูลส่วนบุคคล",
    category: "privacy_notice",
    language: "th",
  },
  {
    id: "pdpa-th-consent-form",
    regulation: "pdpa_th",
    name: "PDPA Consent Form",
    localName: "แบบฟอร์มความยินยอม",
    category: "consent",
    language: "th",
  },
  {
    id: "pdpa-th-dpo-appointment",
    regulation: "pdpa_th",
    name: "DPO Appointment",
    localName: "การแต่งตั้ง DPO",
    category: "governance",
    language: "th",
  },
  {
    id: "pdpa-th-ropa",
    regulation: "pdpa_th",
    name: "Records of Processing Activities",
    localName: "บันทึกกิจกรรมการประมวลผล",
    category: "documentation",
    language: "th",
  },
  {
    id: "pdpa-th-breach-notification",
    regulation: "pdpa_th",
    name: "Breach Notification Template",
    localName: "แบบแจ้งเหตุข้อมูลรั่วไหล",
    category: "breach",
    language: "th",
  },
];

export const APAC_ASSESSMENT_TEMPLATES = [
  // PIPL Assessments
  {
    id: "pipl-pia",
    regulation: "pipl",
    name: "Personal Information Impact Assessment",
    localName: "个人信息影响评估",
    category: "impact_assessment",
  },
  {
    id: "pipl-security-assessment",
    regulation: "pipl",
    name: "CAC Security Assessment",
    localName: "安全评估报告",
    category: "security",
  },
  {
    id: "pipl-cross-border-assessment",
    regulation: "pipl",
    name: "Cross-border Transfer Assessment",
    localName: "跨境传输评估",
    category: "cross_border",
  },

  // PDPA Singapore Assessments
  {
    id: "pdpa-sg-dpia",
    regulation: "pdpa_sg",
    name: "Data Protection Impact Assessment",
    localName: "DPIA",
    category: "impact_assessment",
  },
  {
    id: "pdpa-sg-vendor-assessment",
    regulation: "pdpa_sg",
    name: "Vendor Assessment",
    localName: "Vendor Assessment",
    category: "vendor",
  },

  // APPI Assessments
  {
    id: "appi-pia",
    regulation: "appi",
    name: "Privacy Impact Assessment",
    localName: "個人情報影響評価",
    category: "impact_assessment",
  },
  {
    id: "appi-risk-assessment",
    regulation: "appi",
    name: "Personal Data Risk Assessment",
    localName: "リスクアセスメント",
    category: "risk",
  },

  // Privacy Act Australia Assessments
  {
    id: "au-pia",
    regulation: "privacy_act_au",
    name: "Privacy Impact Assessment",
    localName: "PIA",
    category: "impact_assessment",
  },
  {
    id: "au-breach-assessment",
    regulation: "privacy_act_au",
    name: "Eligible Data Breach Assessment",
    localName: "Breach Assessment",
    category: "breach",
  },

  // PDPA Thailand Assessments
  {
    id: "pdpa-th-dpia",
    regulation: "pdpa_th",
    name: "Data Protection Impact Assessment",
    localName: "การประเมินผลกระทบ",
    category: "impact_assessment",
  },
  {
    id: "pdpa-th-lia",
    regulation: "pdpa_th",
    name: "Legitimate Interest Assessment",
    localName: "การประเมินประโยชน์โดยชอบ",
    category: "legitimate_interest",
  },
];

export default APACConnector;
