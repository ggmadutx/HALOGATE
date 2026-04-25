/**
 * DPDPA (Digital Personal Data Protection Act 2023) Regional Connector
 *
 * India's Digital Personal Data Protection Act compliance service
 * Provides DPBI reporting, DSAR handling, consent management,
 * and comprehensive Hindi/English template library.
 */

import crypto from "crypto";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface DPDPAComplianceStatus {
  overallScore: number;
  categories: DPDPAComplianceCategory[];
  lastAssessmentDate: string;
  nextReviewDate: string;
  consentManagerRegistered: boolean;
  significantDataFiduciary: boolean;
  dpbiRegistrationStatus: "registered" | "pending" | "not_required" | "not_registered";
}

export interface DPDPAComplianceCategory {
  id: string;
  name: string;
  nameHi: string;
  score: number;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  items: DPDPAComplianceItem[];
}

export interface DPDPAComplianceItem {
  id: string;
  section: string;
  requirement: string;
  requirementHi: string;
  status: "compliant" | "partial" | "non_compliant" | "not_assessed";
  evidence?: string;
  notes?: string;
}

export interface DPDPALegalBasis {
  id: string;
  code: string;
  name: string;
  nameHi: string;
  section: string;
  description: string;
  descriptionHi: string;
  conditions: string[];
  conditionsHi: string[];
  examples: string[];
  examplesHi: string[];
}

export interface DPDPADataPrincipalRight {
  id: string;
  code: string;
  name: string;
  nameHi: string;
  section: string;
  description: string;
  descriptionHi: string;
  slaDays: number;
  processingSteps: string[];
  processingStepsHi: string[];
  requiredEvidence: string[];
}

export interface DPBIBreachReport {
  id: string;
  incidentId: string;
  reportType: "initial" | "followup" | "final";
  submissionDate: string;
  deadline72h: string;
  organizationInfo: {
    legalName: string;
    cin: string;
    registeredAddress: string;
    contactPerson: string;
    email: string;
    phone: string;
  };
  dpoInfo: {
    name: string;
    email: string;
    phone: string;
  };
  incidentDetails: {
    detectionDate: string;
    occurrenceDate: string;
    incidentNature: string;
    dataAffected: string[];
    principalsAffected: number;
    principalCategories: string[];
    potentialConsequences: string[];
    measuresTaken: string[];
    principalNotification: boolean;
    principalNotificationDate?: string;
  };
  riskAssessment: {
    riskLevel: "low" | "medium" | "high" | "critical";
    riskJustification: string;
    principalImpact: string;
  };
  status: "draft" | "submitted" | "acknowledged" | "closed";
}

export interface DPDPACrossBorderTransfer {
  id: string;
  destinationCountry: string;
  isNotifiedCountry: boolean;
  notificationDate?: string;
  dataCategories: string[];
  processingPurposes: string[];
  recipientType: string;
  contractualSafeguards: string[];
  riskLevel: "low" | "medium" | "high";
  approvalStatus: "approved" | "pending" | "rejected" | "review_required";
  validUntil?: string;
}

export interface SignificantDataFiduciary {
  id: string;
  orgId: string;
  designationDate: string;
  criteria: string[];
  additionalObligations: string[];
  dpoDetails: {
    name: string;
    basedInIndia: boolean;
    contactDetails: string;
  };
  auditorDetails: {
    name: string;
    registrationNumber: string;
    lastAuditDate: string;
  };
  dpiaRequired: boolean;
  lastDPIADate?: string;
}

export interface ConsentManagerInfo {
  id: string;
  orgId: string;
  registeredWithDPBI: boolean;
  registrationNumber?: string;
  registrationDate?: string;
  interoperabilityEnabled: boolean;
  consentRecordRetention: string;
  grievanceOfficer: {
    name: string;
    email: string;
    phone: string;
  };
}

// ============================================================================
// LEGAL BASIS MAPPING (Section 4-7)
// ============================================================================

export const DPDPA_LEGAL_BASES: DPDPALegalBasis[] = [
  {
    id: "dpdpa-lb-001",
    code: "CONSENT",
    name: "Consent",
    nameHi: "सहमति",
    section: "Section 6",
    description:
      "Processing with free, specific, informed, unconditional and unambiguous consent of the Data Principal",
    descriptionHi:
      "डेटा प्रधान की स्वतंत्र, विशिष्ट, सूचित, बिना शर्त और स्पष्ट सहमति से प्रसंस्करण",
    conditions: [
      "Must be free - not obtained through coercion or deception",
      "Must be specific to the stated purpose",
      "Must be informed through clear notice",
      "Must be unconditional - no bundled consent",
      "Must be unambiguous through clear affirmative action",
      "Can be withdrawn at any time with ease",
    ],
    conditionsHi: [
      "स्वतंत्र होना चाहिए - जबरदस्ती या धोखे से प्राप्त नहीं",
      "बताए गए उद्देश्य के लिए विशिष्ट होना चाहिए",
      "स्पष्ट नोटिस के माध्यम से सूचित होना चाहिए",
      "बिना शर्त होना चाहिए - कोई बंडल सहमति नहीं",
      "स्पष्ट सकारात्मक कार्रवाई के माध्यम से असंदिग्ध होना चाहिए",
      "किसी भी समय आसानी से वापस लिया जा सकता है",
    ],
    examples: [
      "Marketing communications",
      "Data sharing with third parties",
      "Profiling activities",
    ],
    examplesHi: ["विपणन संचार", "तृतीय पक्षों के साथ डेटा साझाकरण", "प्रोफाइलिंग गतिविधियां"],
  },
  {
    id: "dpdpa-lb-002",
    code: "CERTAIN_LEGITIMATE_USES",
    name: "Certain Legitimate Uses",
    nameHi: "कुछ वैध उपयोग",
    section: "Section 7",
    description: "Processing for certain legitimate uses specified in the Act without consent",
    descriptionHi: "अधिनियम में निर्दिष्ट कुछ वैध उपयोगों के लिए बिना सहमति के प्रसंस्करण",
    conditions: [
      "Must fall within specified legitimate uses",
      "Processing must be necessary for the stated purpose",
      "Data Principal must have voluntarily provided data",
      "Must not conflict with Data Principal rights",
    ],
    conditionsHi: [
      "निर्दिष्ट वैध उपयोगों के अंतर्गत आना चाहिए",
      "बताए गए उद्देश्य के लिए प्रसंस्करण आवश्यक होना चाहिए",
      "डेटा प्रधान ने स्वेच्छा से डेटा प्रदान किया होना चाहिए",
      "डेटा प्रधान अधिकारों के साथ विरोध नहीं होना चाहिए",
    ],
    examples: ["Voluntary data provision for specified purpose", "Performance of State functions"],
    examplesHi: ["निर्दिष्ट उद्देश्य के लिए स्वैच्छिक डेटा प्रावधान", "राज्य कार्यों का निष्पादन"],
  },
  {
    id: "dpdpa-lb-003",
    code: "STATE_FUNCTIONS",
    name: "Performance of State Functions",
    nameHi: "राज्य कार्यों का निष्पादन",
    section: "Section 7(a)",
    description:
      "Processing by the State for performance of functions under law or provision of services/benefits",
    descriptionHi:
      "कानून के तहत कार्यों के निष्पादन या सेवाओं/लाभों के प्रावधान के लिए राज्य द्वारा प्रसंस्करण",
    conditions: [
      "Must be performed by or for the State",
      "Must relate to functions authorized by law",
      "Must be for providing services, benefits, subsidies, licenses, or certificates",
    ],
    conditionsHi: [
      "राज्य द्वारा या राज्य के लिए किया जाना चाहिए",
      "कानून द्वारा अधिकृत कार्यों से संबंधित होना चाहिए",
      "सेवाएं, लाभ, सब्सिडी, लाइसेंस, या प्रमाण पत्र प्रदान करने के लिए होना चाहिए",
    ],
    examples: ["Government benefit distribution", "License issuance", "Tax administration"],
    examplesHi: ["सरकारी लाभ वितरण", "लाइसेंस जारी करना", "कर प्रशासन"],
  },
  {
    id: "dpdpa-lb-004",
    code: "LEGAL_OBLIGATION",
    name: "Compliance with Law",
    nameHi: "कानून का अनुपालन",
    section: "Section 7(b)",
    description: "Processing for compliance with any law in force in India",
    descriptionHi: "भारत में लागू किसी भी कानून के अनुपालन के लिए प्रसंस्करण",
    conditions: [
      "Legal obligation must be clearly identified",
      "Processing must be necessary for compliance",
      "Scope limited to what law requires",
    ],
    conditionsHi: [
      "कानूनी दायित्व स्पष्ट रूप से पहचाना जाना चाहिए",
      "अनुपालन के लिए प्रसंस्करण आवश्यक होना चाहिए",
      "कानून की आवश्यकता तक सीमित दायरा",
    ],
    examples: ["Tax compliance", "Regulatory reporting", "Court orders"],
    examplesHi: ["कर अनुपालन", "नियामक रिपोर्टिंग", "न्यायालय आदेश"],
  },
  {
    id: "dpdpa-lb-005",
    code: "LEGAL_PROCEEDINGS",
    name: "Compliance with Court Orders/Judgments",
    nameHi: "न्यायालय आदेशों/निर्णयों का अनुपालन",
    section: "Section 7(c)",
    description:
      "Processing for compliance with judgments, decrees, or orders of courts or tribunals",
    descriptionHi:
      "न्यायालयों या न्यायाधिकरणों के निर्णयों, आदेशों या फैसलों के अनुपालन के लिए प्रसंस्करण",
    conditions: [
      "Must be pursuant to valid court/tribunal order",
      "Processing limited to what order requires",
      "Applicable to all courts and tribunals in India",
    ],
    conditionsHi: [
      "वैध न्यायालय/न्यायाधिकरण आदेश के अनुसार होना चाहिए",
      "आदेश की आवश्यकता तक सीमित प्रसंस्करण",
      "भारत में सभी न्यायालयों और न्यायाधिकरणों पर लागू",
    ],
    examples: ["Discovery orders", "Asset disclosure", "Witness protection"],
    examplesHi: ["खोज आदेश", "संपत्ति प्रकटीकरण", "गवाह संरक्षण"],
  },
  {
    id: "dpdpa-lb-006",
    code: "EMPLOYMENT",
    name: "Employment Purpose",
    nameHi: "रोजगार उद्देश्य",
    section: "Section 7(d)",
    description: "Processing for employment-related purposes including recruitment and termination",
    descriptionHi: "भर्ती और समाप्ति सहित रोजगार संबंधित उद्देश्यों के लिए प्रसंस्करण",
    conditions: [
      "Must be in context of employment relationship",
      "Covers recruitment to termination lifecycle",
      "Must be for legitimate employment purposes",
      "Should not override fundamental rights",
    ],
    conditionsHi: [
      "रोजगार संबंध के संदर्भ में होना चाहिए",
      "भर्ती से समाप्ति तक के जीवनचक्र को कवर करता है",
      "वैध रोजगार उद्देश्यों के लिए होना चाहिए",
      "मौलिक अधिकारों को ओवरराइड नहीं करना चाहिए",
    ],
    examples: ["Recruitment", "HR records", "Payroll", "Performance management", "Exit processing"],
    examplesHi: [
      "भर्ती",
      "मानव संसाधन रिकॉर्ड",
      "वेतन पर्ची",
      "प्रदर्शन प्रबंधन",
      "निकास प्रसंस्करण",
    ],
  },
  {
    id: "dpdpa-lb-007",
    code: "EMERGENCY",
    name: "Medical Emergency/Public Health",
    nameHi: "चिकित्सा आपातकाल/सार्वजनिक स्वास्थ्य",
    section: "Section 7(e)",
    description:
      "Processing to respond to medical emergencies, threats to life/health, or public health emergencies",
    descriptionHi:
      "चिकित्सा आपात स्थितियों, जीवन/स्वास्थ्य के लिए खतरों, या सार्वजनिक स्वास्थ्य आपात स्थितियों का जवाब देने के लिए प्रसंस्करण",
    conditions: [
      "Must be genuine emergency situation",
      "Processing necessary to protect life or health",
      "Includes epidemic/outbreak scenarios",
      "Limited to emergency response period",
    ],
    conditionsHi: [
      "वास्तविक आपातकालीन स्थिति होनी चाहिए",
      "जीवन या स्वास्थ्य की रक्षा के लिए प्रसंस्करण आवश्यक",
      "महामारी/प्रकोप परिदृश्य शामिल हैं",
      "आपातकालीन प्रतिक्रिया अवधि तक सीमित",
    ],
    examples: ["Medical emergency treatment", "Pandemic response", "Disaster relief"],
    examplesHi: ["चिकित्सा आपातकालीन उपचार", "महामारी प्रतिक्रिया", "आपदा राहत"],
  },
  {
    id: "dpdpa-lb-008",
    code: "SAFETY_SECURITY",
    name: "Safety and Security",
    nameHi: "सुरक्षा और संरक्षा",
    section: "Section 7(f)",
    description:
      "Processing for safety and security purposes including prevention of unlawful activities",
    descriptionHi:
      "गैरकानूनी गतिविधियों की रोकथाम सहित सुरक्षा और संरक्षा उद्देश्यों के लिए प्रसंस्करण",
    conditions: [
      "Must be for ensuring safety of individuals",
      "Can include security of premises",
      "Must be proportionate to the threat",
      "Cannot be used for general surveillance",
    ],
    conditionsHi: [
      "व्यक्तियों की सुरक्षा सुनिश्चित करने के लिए होना चाहिए",
      "परिसर की सुरक्षा शामिल हो सकती है",
      "खतरे के अनुपात में होना चाहिए",
      "सामान्य निगरानी के लिए उपयोग नहीं किया जा सकता",
    ],
    examples: ["CCTV monitoring", "Access control", "Fraud prevention"],
    examplesHi: ["सीसीटीवी निगरानी", "पहुंच नियंत्रण", "धोखाधड़ी रोकथाम"],
  },
];

// ============================================================================
// DATA PRINCIPAL RIGHTS (Sections 11-14)
// ============================================================================

export const DPDPA_DATA_PRINCIPAL_RIGHTS: DPDPADataPrincipalRight[] = [
  {
    id: "dpdpa-right-001",
    code: "ACCESS",
    name: "Right to Access Information",
    nameHi: "सूचना तक पहुंच का अधिकार",
    section: "Section 11",
    description:
      "Right to obtain summary of personal data being processed, processing activities, and identities of Data Fiduciaries/Processors",
    descriptionHi:
      "प्रसंस्करित व्यक्तिगत डेटा का सारांश, प्रसंस्करण गतिविधियां, और डेटा प्रत्ययी/प्रोसेसर की पहचान प्राप्त करने का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Verify identity of Data Principal",
      "Compile summary of personal data processed",
      "List all processing activities undertaken",
      "Identify all Data Fiduciaries and Data Processors involved",
      "Provide information about data shared with third parties",
      "Deliver summary in clear, accessible format",
    ],
    processingStepsHi: [
      "डेटा प्रधान की पहचान सत्यापित करें",
      "प्रसंस्करित व्यक्तिगत डेटा का सारांश संकलित करें",
      "की गई सभी प्रसंस्करण गतिविधियों की सूची बनाएं",
      "सभी शामिल डेटा प्रत्ययी और डेटा प्रोसेसर की पहचान करें",
      "तृतीय पक्षों के साथ साझा किए गए डेटा के बारे में जानकारी प्रदान करें",
      "स्पष्ट, सुलभ प्रारूप में सारांश प्रदान करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Data inventory search",
      "Processing logs",
      "Response documentation",
    ],
  },
  {
    id: "dpdpa-right-002",
    code: "CORRECTION",
    name: "Right to Correction",
    nameHi: "सुधार का अधिकार",
    section: "Section 12(1)",
    description: "Right to request correction of inaccurate or misleading personal data",
    descriptionHi: "गलत या भ्रामक व्यक्तिगत डेटा के सुधार का अनुरोध करने का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Verify identity of Data Principal",
      "Review the correction request",
      "Assess accuracy of current data",
      "Make necessary corrections",
      "Notify Data Processors of corrections",
      "Confirm completion to Data Principal",
    ],
    processingStepsHi: [
      "डेटा प्रधान की पहचान सत्यापित करें",
      "सुधार अनुरोध की समीक्षा करें",
      "वर्तमान डेटा की सटीकता का आकलन करें",
      "आवश्यक सुधार करें",
      "सुधारों के बारे में डेटा प्रोसेसर को सूचित करें",
      "डेटा प्रधान को पूर्णता की पुष्टि करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Original data records",
      "Correction justification",
      "Updated records",
      "Notification logs",
    ],
  },
  {
    id: "dpdpa-right-003",
    code: "COMPLETION",
    name: "Right to Completion",
    nameHi: "पूर्णता का अधिकार",
    section: "Section 12(1)",
    description: "Right to request completion of incomplete personal data",
    descriptionHi: "अपूर्ण व्यक्तिगत डेटा को पूरा करने का अनुरोध करने का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Verify identity of Data Principal",
      "Review completion request",
      "Identify missing data elements",
      "Add supplementary information",
      "Update all relevant systems",
      "Confirm completion to Data Principal",
    ],
    processingStepsHi: [
      "डेटा प्रधान की पहचान सत्यापित करें",
      "पूर्णता अनुरोध की समीक्षा करें",
      "गुम डेटा तत्वों की पहचान करें",
      "पूरक जानकारी जोड़ें",
      "सभी संबंधित प्रणालियों को अपडेट करें",
      "डेटा प्रधान को पूर्णता की पुष्टि करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Original incomplete records",
      "Supplementary data",
      "Updated records",
    ],
  },
  {
    id: "dpdpa-right-004",
    code: "UPDATE",
    name: "Right to Update",
    nameHi: "अद्यतन का अधिकार",
    section: "Section 12(1)",
    description: "Right to request updating of outdated personal data",
    descriptionHi: "पुराने व्यक्तिगत डेटा को अपडेट करने का अनुरोध करने का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Verify identity of Data Principal",
      "Review update request",
      "Verify new data provided",
      "Update records across all systems",
      "Notify Data Processors of updates",
      "Confirm update to Data Principal",
    ],
    processingStepsHi: [
      "डेटा प्रधान की पहचान सत्यापित करें",
      "अद्यतन अनुरोध की समीक्षा करें",
      "प्रदान किए गए नए डेटा को सत्यापित करें",
      "सभी प्रणालियों में रिकॉर्ड अपडेट करें",
      "अपडेट के बारे में डेटा प्रोसेसर को सूचित करें",
      "डेटा प्रधान को अद्यतन की पुष्टि करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Current records",
      "Updated information",
      "Change logs",
    ],
  },
  {
    id: "dpdpa-right-005",
    code: "ERASURE",
    name: "Right to Erasure",
    nameHi: "मिटाने का अधिकार",
    section: "Section 12(2)",
    description:
      "Right to request erasure of personal data no longer necessary for the specified purpose",
    descriptionHi:
      "निर्दिष्ट उद्देश्य के लिए आवश्यक न होने पर व्यक्तिगत डेटा मिटाने का अनुरोध करने का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Verify identity of Data Principal",
      "Review erasure request",
      "Check for legal retention requirements",
      "Identify all locations of data",
      "Execute secure erasure",
      "Notify Data Processors to erase",
      "Generate Certificate of Erasure",
      "Confirm erasure to Data Principal",
    ],
    processingStepsHi: [
      "डेटा प्रधान की पहचान सत्यापित करें",
      "मिटाने के अनुरोध की समीक्षा करें",
      "कानूनी प्रतिधारण आवश्यकताओं की जांच करें",
      "डेटा के सभी स्थानों की पहचान करें",
      "सुरक्षित रूप से मिटाना निष्पादित करें",
      "मिटाने के लिए डेटा प्रोसेसर को सूचित करें",
      "मिटाने का प्रमाण पत्र जनरेट करें",
      "डेटा प्रधान को मिटाने की पुष्टि करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Erasure request",
      "Retention check",
      "Erasure logs",
      "Destruction certificate",
    ],
  },
  {
    id: "dpdpa-right-006",
    code: "GRIEVANCE",
    name: "Right of Grievance Redressal",
    nameHi: "शिकायत निवारण का अधिकार",
    section: "Section 13",
    description:
      "Right to have readily available means of grievance redressal in respect of any act or omission of Data Fiduciary",
    descriptionHi:
      "डेटा प्रत्ययी के किसी भी कार्य या चूक के संबंध में शिकायत निवारण के आसानी से उपलब्ध साधनों का अधिकार",
    slaDays: 30,
    processingSteps: [
      "Receive and acknowledge grievance",
      "Assign to Grievance Officer",
      "Investigate the complaint",
      "Prepare response with findings",
      "Take corrective action if required",
      "Communicate resolution to Data Principal",
      "If unsatisfied, inform about right to approach DPBI",
    ],
    processingStepsHi: [
      "शिकायत प्राप्त करें और स्वीकार करें",
      "शिकायत अधिकारी को सौंपें",
      "शिकायत की जांच करें",
      "निष्कर्षों के साथ प्रतिक्रिया तैयार करें",
      "यदि आवश्यक हो तो सुधारात्मक कार्रवाई करें",
      "डेटा प्रधान को समाधान की सूचना दें",
      "यदि असंतुष्ट हैं, तो डीपीबीआई से संपर्क करने के अधिकार के बारे में सूचित करें",
    ],
    requiredEvidence: [
      "Grievance details",
      "Investigation records",
      "Resolution documentation",
      "Communication logs",
    ],
  },
  {
    id: "dpdpa-right-007",
    code: "NOMINATION",
    name: "Right to Nominate",
    nameHi: "नामांकन का अधिकार",
    section: "Section 14",
    description:
      "Right to nominate another individual to exercise rights in case of death or incapacity of Data Principal",
    descriptionHi:
      "डेटा प्रधान की मृत्यु या अक्षमता के मामले में अधिकारों का प्रयोग करने के लिए किसी अन्य व्यक्ति को नामांकित करने का अधिकार",
    slaDays: 15,
    processingSteps: [
      "Receive nomination request",
      "Verify identity of Data Principal",
      "Validate nominee details",
      "Record nomination in secure system",
      "Provide confirmation to Data Principal",
      "Establish process for nominee verification upon activation",
    ],
    processingStepsHi: [
      "नामांकन अनुरोध प्राप्त करें",
      "डेटा प्रधान की पहचान सत्यापित करें",
      "नामांकित व्यक्ति के विवरण को मान्य करें",
      "सुरक्षित प्रणाली में नामांकन रिकॉर्ड करें",
      "डेटा प्रधान को पुष्टि प्रदान करें",
      "सक्रियण पर नामांकित सत्यापन के लिए प्रक्रिया स्थापित करें",
    ],
    requiredEvidence: [
      "Identity verification",
      "Nominee details",
      "Nomination form",
      "Registration confirmation",
    ],
  },
];

// ============================================================================
// COMPLIANCE CHECKLIST
// ============================================================================

export const DPDPA_COMPLIANCE_CHECKLIST = [
  {
    id: "dpdpa-check-001",
    category: "Notice & Consent",
    categoryHi: "नोटिस और सहमति",
    items: [
      {
        id: "c1",
        item: "Clear notice provided before data collection",
        itemHi: "डेटा संग्रह से पहले स्पष्ट नोटिस प्रदान किया गया",
        section: "Section 5",
        required: true,
      },
      {
        id: "c2",
        item: "Consent obtained is free, specific, informed, unconditional",
        itemHi: "प्राप्त सहमति स्वतंत्र, विशिष्ट, सूचित, बिना शर्त है",
        section: "Section 6",
        required: true,
      },
      {
        id: "c3",
        item: "Consent can be withdrawn as easily as given",
        itemHi: "सहमति उतनी ही आसानी से वापस ली जा सकती है जितनी आसानी से दी गई",
        section: "Section 6(4)",
        required: true,
      },
      {
        id: "c4",
        item: "Notice available in English and any scheduled language",
        itemHi: "अंग्रेजी और किसी भी अनुसूचित भाषा में नोटिस उपलब्ध",
        section: "Section 5(2)",
        required: true,
      },
    ],
  },
  {
    id: "dpdpa-check-002",
    category: "Data Fiduciary Obligations",
    categoryHi: "डेटा प्रत्ययी दायित्व",
    items: [
      {
        id: "d1",
        item: "Implemented reasonable security safeguards",
        itemHi: "उचित सुरक्षा सुरक्षा उपाय लागू किए गए",
        section: "Section 8(4)",
        required: true,
      },
      {
        id: "d2",
        item: "Data breach notification to DPBI within 72 hours",
        itemHi: "72 घंटों के भीतर डीपीबीआई को डेटा उल्लंघन सूचना",
        section: "Section 8(6)",
        required: true,
      },
      {
        id: "d3",
        item: "Data retention limited to purpose fulfillment",
        itemHi: "डेटा प्रतिधारण उद्देश्य पूर्ति तक सीमित",
        section: "Section 8(7)",
        required: true,
      },
      {
        id: "d4",
        item: "Data erasure upon withdrawal of consent or purpose completion",
        itemHi: "सहमति वापसी या उद्देश्य पूर्ण होने पर डेटा मिटाना",
        section: "Section 8(7)",
        required: true,
      },
      {
        id: "d5",
        item: "Grievance redressal mechanism in place",
        itemHi: "शिकायत निवारण तंत्र मौजूद",
        section: "Section 8(10)",
        required: true,
      },
    ],
  },
  {
    id: "dpdpa-check-003",
    category: "Significant Data Fiduciary",
    categoryHi: "महत्वपूर्ण डेटा प्रत्ययी",
    items: [
      {
        id: "s1",
        item: "Appointed Data Protection Officer based in India",
        itemHi: "भारत में स्थित डेटा संरक्षण अधिकारी नियुक्त",
        section: "Section 10(2)(a)",
        required: false,
      },
      {
        id: "s2",
        item: "Appointed independent Data Auditor",
        itemHi: "स्वतंत्र डेटा लेखा परीक्षक नियुक्त",
        section: "Section 10(2)(b)",
        required: false,
      },
      {
        id: "s3",
        item: "Conducted Data Protection Impact Assessment",
        itemHi: "डेटा संरक्षण प्रभाव मूल्यांकन आयोजित",
        section: "Section 10(2)(c)",
        required: false,
      },
      {
        id: "s4",
        item: "Periodic audits conducted",
        itemHi: "आवधिक लेखा परीक्षा आयोजित",
        section: "Section 10(2)(d)",
        required: false,
      },
    ],
  },
  {
    id: "dpdpa-check-004",
    category: "Cross-Border Transfer",
    categoryHi: "सीमा पार स्थानांतरण",
    items: [
      {
        id: "t1",
        item: "Transfers only to notified countries/territories",
        itemHi: "केवल अधिसूचित देशों/क्षेत्रों में स्थानांतरण",
        section: "Section 16(1)",
        required: true,
      },
      {
        id: "t2",
        item: "Restriction compliance for specific data categories",
        itemHi: "विशिष्ट डेटा श्रेणियों के लिए प्रतिबंध अनुपालन",
        section: "Section 16(2)",
        required: true,
      },
    ],
  },
  {
    id: "dpdpa-check-005",
    category: "Children's Data",
    categoryHi: "बच्चों का डेटा",
    items: [
      {
        id: "ch1",
        item: "Verifiable parental consent for children under 18",
        itemHi: "18 वर्ष से कम आयु के बच्चों के लिए सत्यापन योग्य माता-पिता की सहमति",
        section: "Section 9(1)",
        required: true,
      },
      {
        id: "ch2",
        item: "No tracking/behavioral monitoring of children",
        itemHi: "बच्चों की कोई ट्रैकिंग/व्यवहार निगरानी नहीं",
        section: "Section 9(2)",
        required: true,
      },
      {
        id: "ch3",
        item: "No targeted advertising to children",
        itemHi: "बच्चों के लिए कोई लक्षित विज्ञापन नहीं",
        section: "Section 9(2)",
        required: true,
      },
    ],
  },
  {
    id: "dpdpa-check-006",
    category: "Data Principal Rights",
    categoryHi: "डेटा प्रधान अधिकार",
    items: [
      {
        id: "r1",
        item: "Process to handle access requests within 30 days",
        itemHi: "30 दिनों के भीतर पहुंच अनुरोधों को संभालने की प्रक्रिया",
        section: "Section 11",
        required: true,
      },
      {
        id: "r2",
        item: "Process for correction/erasure requests",
        itemHi: "सुधार/मिटाने के अनुरोधों के लिए प्रक्रिया",
        section: "Section 12",
        required: true,
      },
      {
        id: "r3",
        item: "Grievance redressal mechanism accessible",
        itemHi: "शिकायत निवारण तंत्र सुलभ",
        section: "Section 13",
        required: true,
      },
      {
        id: "r4",
        item: "Nomination process available",
        itemHi: "नामांकन प्रक्रिया उपलब्ध",
        section: "Section 14",
        required: true,
      },
    ],
  },
];

// ============================================================================
// DPDPA TEMPLATE LIBRARY
// ============================================================================

export const DPDPA_TEMPLATES = {
  policies: [
    {
      id: "dpdpa-pol-001",
      name: "DPDPA Privacy Policy",
      nameHi: "डीपीडीपीए गोपनीयता नीति",
      category: "Core Policy",
      description:
        "Comprehensive privacy policy compliant with India's Digital Personal Data Protection Act 2023",
      sections: [
        "Purpose",
        "Scope",
        "Legal Bases",
        "Data Principal Rights",
        "Data Fiduciary Obligations",
        "Cross-Border Transfers",
        "Children's Data",
      ],
    },
    {
      id: "dpdpa-pol-002",
      name: "Data Processing Notice",
      nameHi: "डेटा प्रसंस्करण नोटिस",
      category: "Notice",
      description:
        "Standard notice template for informing Data Principals about processing activities per Section 5",
      sections: [
        "Identity of Data Fiduciary",
        "Personal Data Collected",
        "Purpose of Processing",
        "Rights of Data Principal",
        "Grievance Officer Details",
      ],
    },
    {
      id: "dpdpa-pol-003",
      name: "Consent Collection Procedure",
      nameHi: "सहमति संग्रह प्रक्रिया",
      category: "Procedure",
      description: "Procedure for collecting valid consent per Section 6 requirements",
      sections: [
        "Consent Requirements",
        "Collection Methods",
        "Documentation",
        "Withdrawal Process",
        "Record Keeping",
      ],
    },
    {
      id: "dpdpa-pol-004",
      name: "Data Principal Rights Response Procedure",
      nameHi: "डेटा प्रधान अधिकार प्रतिक्रिया प्रक्रिया",
      category: "Procedure",
      description: "Procedure for responding to Data Principal requests within statutory timelines",
      sections: [
        "Request Types",
        "Verification Process",
        "Response Timelines",
        "Escalation",
        "Documentation",
      ],
    },
    {
      id: "dpdpa-pol-005",
      name: "Data Breach Response Plan",
      nameHi: "डेटा उल्लंघन प्रतिक्रिया योजना",
      category: "Incident Response",
      description: "Comprehensive breach response plan including DPBI notification within 72 hours",
      sections: [
        "Detection",
        "Assessment",
        "Containment",
        "DPBI Notification",
        "Data Principal Notification",
        "Remediation",
      ],
    },
    {
      id: "dpdpa-pol-006",
      name: "Children's Data Protection Policy",
      nameHi: "बच्चों का डेटा संरक्षण नीति",
      category: "Special Category",
      description: "Policy for processing personal data of children under 18 per Section 9",
      sections: [
        "Age Verification",
        "Parental Consent",
        "Prohibited Activities",
        "Data Minimization",
        "Retention Limits",
      ],
    },
    {
      id: "dpdpa-pol-007",
      name: "Cross-Border Transfer Policy",
      nameHi: "सीमा पार स्थानांतरण नीति",
      category: "Transfer",
      description: "Policy governing transfers of personal data outside India per Section 16",
      sections: [
        "Permitted Transfers",
        "Notified Countries",
        "Restricted Data",
        "Contractual Safeguards",
        "Documentation",
      ],
    },
    {
      id: "dpdpa-pol-008",
      name: "Significant Data Fiduciary Compliance Policy",
      nameHi: "महत्वपूर्ण डेटा प्रत्ययी अनुपालन नीति",
      category: "Governance",
      description: "Additional obligations policy for Significant Data Fiduciaries per Section 10",
      sections: ["DPO Requirements", "Audit Requirements", "DPIA Process", "Reporting Obligations"],
    },
    {
      id: "dpdpa-pol-009",
      name: "Consent Manager Integration Policy",
      nameHi: "सहमति प्रबंधक एकीकरण नीति",
      category: "Technology",
      description: "Policy for integration with registered Consent Managers per Section 6(7)",
      sections: ["Registration Verification", "Interoperability", "Data Sharing", "Audit Trail"],
    },
    {
      id: "dpdpa-pol-010",
      name: "Grievance Redressal Policy",
      nameHi: "शिकायत निवारण नीति",
      category: "Governance",
      description: "Policy for handling Data Principal grievances per Section 8(10) and Section 13",
      sections: [
        "Grievance Officer",
        "Submission Channels",
        "Response Timeline",
        "Escalation to DPBI",
      ],
    },
  ],
  assessments: [
    {
      id: "dpdpa-assess-001",
      name: "DPDPA Compliance Assessment",
      nameHi: "डीपीडीपीए अनुपालन मूल्यांकन",
      category: "Compliance",
      description: "Comprehensive assessment against all DPDPA requirements",
      sections: [
        "Notice & Consent",
        "Data Fiduciary Obligations",
        "Data Principal Rights",
        "Cross-Border Transfers",
        "Special Categories",
      ],
    },
    {
      id: "dpdpa-assess-002",
      name: "Data Protection Impact Assessment (DPIA)",
      nameHi: "डेटा संरक्षण प्रभाव मूल्यांकन",
      category: "Impact Assessment",
      description: "DPIA template for Significant Data Fiduciaries per Section 10(2)(c)",
      sections: [
        "Processing Description",
        "Necessity Assessment",
        "Risk Identification",
        "Mitigation Measures",
        "Approval",
      ],
    },
    {
      id: "dpdpa-assess-003",
      name: "Consent Validity Assessment",
      nameHi: "सहमति वैधता मूल्यांकन",
      category: "Consent",
      description: "Assessment to verify consent meets DPDPA requirements",
      sections: [
        "Freely Given",
        "Specific",
        "Informed",
        "Unconditional",
        "Unambiguous",
        "Withdrawable",
      ],
    },
    {
      id: "dpdpa-assess-004",
      name: "Cross-Border Transfer Assessment",
      nameHi: "सीमा पार स्थानांतरण मूल्यांकन",
      category: "Transfer",
      description: "Assessment for transfers to countries outside India",
      sections: [
        "Destination Country",
        "Notification Status",
        "Data Categories",
        "Safeguards",
        "Risk Level",
      ],
    },
    {
      id: "dpdpa-assess-005",
      name: "Children's Data Processing Assessment",
      nameHi: "बच्चों का डेटा प्रसंस्करण मूल्यांकन",
      category: "Special Category",
      description: "Assessment for processing children's personal data",
      sections: [
        "Age Verification Method",
        "Parental Consent Process",
        "Tracking/Monitoring Check",
        "Advertising Check",
      ],
    },
    {
      id: "dpdpa-assess-006",
      name: "Significant Data Fiduciary Assessment",
      nameHi: "महत्वपूर्ण डेटा प्रत्ययी मूल्यांकन",
      category: "Classification",
      description:
        "Assessment to determine if organization qualifies as Significant Data Fiduciary",
      sections: [
        "Volume of Data",
        "Sensitivity of Data",
        "Risk to Rights",
        "State Security Impact",
        "Electoral Impact",
      ],
    },
  ],
};

// ============================================================================
// DPDPA CONNECTOR CLASS
// ============================================================================

export class DPDPAConnector {
  static getLegalBases(): DPDPALegalBasis[] {
    return DPDPA_LEGAL_BASES;
  }

  static getDataPrincipalRights(): DPDPADataPrincipalRight[] {
    return DPDPA_DATA_PRINCIPAL_RIGHTS;
  }

  static getComplianceChecklist() {
    return DPDPA_COMPLIANCE_CHECKLIST;
  }

  static getTemplates() {
    return DPDPA_TEMPLATES;
  }

  static createDSAR(request: {
    type: string;
    requesterName: string;
    requesterEmail: string;
    aadhaarLast4?: string;
    panCard?: string;
    description: string;
  }) {
    const rightInfo = DPDPA_DATA_PRINCIPAL_RIGHTS.find(
      (r) => r.code === request.type.toUpperCase(),
    );
    const slaDays = rightInfo?.slaDays || 30;

    return {
      ticketNumber: `DPDPA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4)}`,
      type: request.type,
      requesterName: request.requesterName,
      requesterEmail: request.requesterEmail,
      aadhaarLast4: request.aadhaarLast4,
      panCard: request.panCard,
      description: request.description,
      status: "pending",
      createdAt: new Date().toISOString(),
      deadline: new Date(Date.now() + slaDays * 24 * 60 * 60 * 1000).toISOString(),
      slaDays,
      rightInfo,
    };
  }

  static createBreachReport(incident: {
    incidentId: string;
    orgInfo: DPBIBreachReport["organizationInfo"];
    dpoInfo: DPBIBreachReport["dpoInfo"];
    details: DPBIBreachReport["incidentDetails"];
    riskAssessment: DPBIBreachReport["riskAssessment"];
  }): DPBIBreachReport {
    return {
      id: `DPBI-BR-${Date.now().toString(36).toUpperCase()}`,
      incidentId: incident.incidentId,
      reportType: "initial",
      submissionDate: new Date().toISOString(),
      deadline72h: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      organizationInfo: incident.orgInfo,
      dpoInfo: incident.dpoInfo,
      incidentDetails: incident.details,
      riskAssessment: incident.riskAssessment,
      status: "draft",
    };
  }

  static getComplianceScore(assessments: DPDPAComplianceItem[]): number {
    if (assessments.length === 0) return 0;

    const scores: number[] = assessments.map((a) => {
      switch (a.status) {
        case "compliant":
          return 100;
        case "partial":
          return 50;
        case "non_compliant":
          return 0;
        default:
          return 0;
      }
    });

    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  static getBreachDeadline(): { deadline: Date; hoursRemaining: number } {
    const deadline = new Date(Date.now() + 72 * 60 * 60 * 1000);
    return {
      deadline,
      hoursRemaining: 72,
    };
  }

  static validateCrossBorderTransfer(
    destinationCountry: string,
    isNotified: boolean,
  ): {
    allowed: boolean;
    reason: string;
    additionalRequirements?: string[];
  } {
    if (isNotified) {
      return {
        allowed: true,
        reason: "Transfer to notified country is permitted under Section 16(1)",
        additionalRequirements: ["Maintain transfer records", "Ensure contractual safeguards"],
      };
    }

    return {
      allowed: false,
      reason: "Transfer to non-notified country is restricted under Section 16",
      additionalRequirements: ["Await government notification", "Consider data localization"],
    };
  }

  static isSignificantDataFiduciary(criteria: {
    volumeOfData: "high" | "medium" | "low";
    sensitivityOfData: "high" | "medium" | "low";
    riskToRights: "high" | "medium" | "low";
    stateSecurityRisk: boolean;
    electoralDemocracyRisk: boolean;
  }): { isSignificant: boolean; reasons: string[] } {
    const reasons: string[] = [];
    let isSignificant = false;

    if (criteria.volumeOfData === "high") {
      reasons.push("Processes high volume of personal data");
      isSignificant = true;
    }
    if (criteria.sensitivityOfData === "high") {
      reasons.push("Processes sensitive categories of personal data");
      isSignificant = true;
    }
    if (criteria.riskToRights === "high") {
      reasons.push("Processing poses significant risk to Data Principal rights");
      isSignificant = true;
    }
    if (criteria.stateSecurityRisk) {
      reasons.push("Processing may affect sovereignty and security of State");
      isSignificant = true;
    }
    if (criteria.electoralDemocracyRisk) {
      reasons.push("Processing may affect electoral democracy");
      isSignificant = true;
    }

    return { isSignificant, reasons };
  }
}

// ============================================================================
// COMMUNICATION TEMPLATES
// ============================================================================

export const DPDPA_COMMUNICATION_TEMPLATES = {
  dsarAcknowledgment: {
    subject: "Acknowledgment of Your Data Principal Request",
    subjectHi: "आपके डेटा प्रधान अनुरोध की पावती",
    body: `Dear {requesterName},

We acknowledge receipt of your request under the Digital Personal Data Protection Act, 2023.

Request Details:
- Ticket Number: {ticketNumber}
- Request Type: {requestType}
- Date Received: {dateReceived}
- Expected Response By: {deadline}

We will process your request within the statutory timeline of {slaDays} days. You will be notified of the outcome.

If you have any questions, please contact our Grievance Officer at {grievanceEmail}.

Regards,
{organizationName}`,
    bodyHi: `प्रिय {requesterName},

हम डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत आपके अनुरोध की प्राप्ति स्वीकार करते हैं।

अनुरोध विवरण:
- टिकट नंबर: {ticketNumber}
- अनुरोध प्रकार: {requestType}
- प्राप्त तिथि: {dateReceived}
- अपेक्षित प्रतिक्रिया: {deadline}

हम {slaDays} दिनों की वैधानिक समयसीमा के भीतर आपके अनुरोध को संसाधित करेंगे। आपको परिणाम की सूचना दी जाएगी।

यदि आपके कोई प्रश्न हैं, तो कृपया हमारे शिकायत अधिकारी से {grievanceEmail} पर संपर्क करें।

सादर,
{organizationName}`,
  },
  breachNotification: {
    subject: "Important: Data Security Incident Notification",
    subjectHi: "महत्वपूर्ण: डेटा सुरक्षा घटना सूचना",
    body: `Dear Data Principal,

We are writing to inform you about a data security incident that may have affected your personal data.

Incident Summary:
- Date Discovered: {detectionDate}
- Nature of Incident: {incidentNature}
- Data Categories Affected: {dataCategories}

Steps We Have Taken:
{measuresTaken}

Recommended Actions:
{recommendations}

We have reported this incident to the Data Protection Board of India as required under Section 8(6) of the DPDPA.

If you have concerns or questions, please contact our Grievance Officer at {grievanceEmail}.

We sincerely apologize for any inconvenience caused.

Regards,
{organizationName}`,
    bodyHi: `प्रिय डेटा प्रधान,

हम आपको एक डेटा सुरक्षा घटना के बारे में सूचित करने के लिए लिख रहे हैं जिसने आपके व्यक्तिगत डेटा को प्रभावित किया हो सकता है।

घटना सारांश:
- खोज तिथि: {detectionDate}
- घटना की प्रकृति: {incidentNature}
- प्रभावित डेटा श्रेणियां: {dataCategories}

हमारे द्वारा उठाए गए कदम:
{measuresTaken}

अनुशंसित कार्रवाई:
{recommendations}

हमने डीपीडीपीए की धारा 8(6) के अनुसार आवश्यकतानुसार इस घटना की रिपोर्ट डेटा संरक्षण बोर्ड ऑफ इंडिया को की है।

यदि आपकी कोई चिंता या प्रश्न हैं, तो कृपया हमारे शिकायत अधिकारी से {grievanceEmail} पर संपर्क करें।

किसी भी असुविधा के लिए हम ईमानदारी से क्षमा चाहते हैं।

सादर,
{organizationName}`,
  },
  consentRequest: {
    subject: "Consent Request for Processing Your Personal Data",
    subjectHi: "आपके व्यक्तिगत डेटा के प्रसंस्करण के लिए सहमति अनुरोध",
    body: `Dear {requesterName},

We request your consent to process your personal data for the following purposes:

Purpose(s): {purposes}

Data Categories: {dataCategories}

Under the Digital Personal Data Protection Act, 2023, you have the right to:
- Withdraw consent at any time
- Access information about your data
- Request correction or erasure of your data
- File grievances with our Grievance Officer

To provide consent, please click: {consentLink}

If you have questions, contact us at {contactEmail}.

Regards,
{organizationName}`,
    bodyHi: `प्रिय {requesterName},

हम निम्नलिखित उद्देश्यों के लिए आपके व्यक्तिगत डेटा को संसाधित करने के लिए आपकी सहमति का अनुरोध करते हैं:

उद्देश्य: {purposes}

डेटा श्रेणियां: {dataCategories}

डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत, आपको अधिकार है:
- किसी भी समय सहमति वापस लेना
- अपने डेटा के बारे में जानकारी प्राप्त करना
- अपने डेटा में सुधार या मिटाने का अनुरोध करना
- हमारे शिकायत अधिकारी के पास शिकायत दर्ज करना

सहमति प्रदान करने के लिए, कृपया क्लिक करें: {consentLink}

यदि आपके प्रश्न हैं, तो हमसे {contactEmail} पर संपर्क करें।

सादर,
{organizationName}`,
  },
};
