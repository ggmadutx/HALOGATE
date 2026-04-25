export interface DSARStep {
  step: number;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error" | "requires_review";
  description: string;
  data?: any;
  error?: string;
}

export interface DSARRequest {
  id: string;
  requestorName: string;
  requestorEmail: string;
  requestType: "access" | "deletion" | "correction" | "portability" | "restriction";
  jurisdiction: string;
  submittedAt: string;
  deadline: string;
  status: string;
}

export interface DiscoveredData {
  system: string;
  dataTypes: string[];
  recordCount: number;
  status: "found" | "processing" | "redacted";
}

export const DEMO_STEPS: DSARStep[] = [
  {
    step: 1,
    name: "Request Intake",
    status: "pending",
    description: "Capture and validate data subject request",
  },
  {
    step: 2,
    name: "Identity Verification",
    status: "pending",
    description: "Verify requestor identity using multi-factor authentication",
  },
  {
    step: 3,
    name: "Data Discovery",
    status: "pending",
    description: "Scan connected systems for data subject's PII",
  },
  {
    step: 4,
    name: "Data Aggregation",
    status: "pending",
    description: "Collect and normalize data from all sources",
  },
  {
    step: 5,
    name: "Review & Redaction",
    status: "pending",
    description: "Apply redaction rules for third-party data",
  },
  {
    step: 6,
    name: "Response Delivery",
    status: "pending",
    description: "Generate secure response package and deliver",
  },
];

export const REQUEST_TYPES = [
  {
    id: "access",
    name: "Access Request",
    description: "Right to access personal data",
    deadline: "30 days",
    regulation: "GDPR Art. 15",
  },
  {
    id: "deletion",
    name: "Deletion Request",
    description: "Right to erasure",
    deadline: "30 days",
    regulation: "GDPR Art. 17",
  },
  {
    id: "correction",
    name: "Rectification Request",
    description: "Right to correct inaccurate data",
    deadline: "30 days",
    regulation: "GDPR Art. 16",
  },
  {
    id: "portability",
    name: "Data Portability",
    description: "Right to data portability",
    deadline: "30 days",
    regulation: "GDPR Art. 20",
  },
  {
    id: "restriction",
    name: "Processing Restriction",
    description: "Right to restrict processing",
    deadline: "30 days",
    regulation: "GDPR Art. 18",
  },
];

export const JURISDICTIONS = [
  { id: "gdpr", name: "EU/EEA (GDPR)", deadline: 30, color: "bg-blue-500/10 text-blue-700" },
  {
    id: "ccpa",
    name: "California (CCPA/CPRA)",
    deadline: 45,
    color: "bg-yellow-500/10 text-yellow-700",
  },
  { id: "lgpd", name: "Brazil (LGPD)", deadline: 15, color: "bg-green-500/10 text-green-700" },
  { id: "pipeda", name: "Canada (PIPEDA)", deadline: 30, color: "bg-red-500/10 text-red-700" },
  {
    id: "popia",
    name: "South Africa (POPIA)",
    deadline: 30,
    color: "bg-orange-500/10 text-orange-700",
  },
  { id: "ndpa", name: "Nigeria (NDPA)", deadline: 30, color: "bg-teal-500/10 text-teal-700" },
  { id: "ke-dpa", name: "Kenya (KE-DPA)", deadline: 30, color: "bg-amber-500/10 text-amber-700" },
  { id: "gh-dpa", name: "Ghana (GH-DPA)", deadline: 30, color: "bg-lime-500/10 text-lime-700" },
];

export const CONNECTED_SYSTEMS = [
  {
    id: "crm",
    name: "Salesforce CRM",
    icon: "CRM",
    dataTypes: ["Contact Info", "Communication History", "Preferences"],
  },
  {
    id: "erp",
    name: "SAP ERP",
    icon: "ERP",
    dataTypes: ["Employment Records", "Payroll", "Benefits"],
  },
  {
    id: "marketing",
    name: "HubSpot",
    icon: "MKT",
    dataTypes: ["Email Campaigns", "Tracking Data", "Form Submissions"],
  },
  {
    id: "support",
    name: "Zendesk",
    icon: "SUP",
    dataTypes: ["Support Tickets", "Chat Logs", "Feedback"],
  },
  {
    id: "analytics",
    name: "Google Analytics",
    icon: "ANA",
    dataTypes: ["Web Activity", "Device Info", "Location"],
  },
  {
    id: "database",
    name: "PostgreSQL",
    icon: "DB",
    dataTypes: ["User Profiles", "Transactions", "Preferences"],
  },
];
