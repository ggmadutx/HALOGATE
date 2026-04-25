import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  FileText,
  Users,
  UserCheck,
  ClipboardList,
  CheckCircle,
  AlertTriangle,
  Clock,
  Target,
  Building2,
  Scale,
  Key,
  Lock,
  Eye,
  Landmark,
  BookOpen,
  GraduationCap,
  DollarSign,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Server,
  Network,
  Search,
  AlertCircle,
  TrendingUp,
  Briefcase,
  Award,
  Layers,
  Settings,
  FileCheck,
  FolderOpen,
  Wallet,
  MonitorCheck,
  XCircle,
} from "lucide-react";

type Priority = "critical" | "high" | "medium";

interface ExamProcedure {
  id: string;
  domain: string;
  title: string;
  occReference: string;
  description: string;
  evidenceRequired: string[];
  frequency: string;
  responsibleRole: string;
  priority: Priority;
}

interface EvidenceArtifact {
  name: string;
  description: string;
  format: string;
  frequency: string;
  retention: string;
  responsible: string;
  templateAvailable: boolean;
}

interface ReadinessItem {
  id: string;
  domain: string;
  requirement: string;
  checked: boolean;
}

const INTERPRETIVE_LETTERS = [
  {
    id: "IL 1170",
    year: 2020,
    title: "Authority to Provide Cryptocurrency Custody Services",
    description: "Confirms national banks and federal savings associations may",
  },
  {
    id: "IL 1172",
    year: 2020,
    title: "Authority to Hold Stablecoin Reserves",
    description: "Permits banks to hold reserves backing stablecoins",
  },
  {
    id: "IL 1174",
    year: 2021,
    title: "Authority to Use Distributed Ledger Technology for Payment Activities",
    description: "Permits banks to use independent node verification networks",
  },
  {
    id: "IL 1179",
    year: 2021,
    title: "Authority to Use Independent Node Verification Networks (INVN)",
    description: "Permits banks to use distributed ledger technology for",
  },
  {
    id: "IL 1183",
    year: 2023,
    title: "Reaffirmation with Supervisory Non-Objection Process",
    description: "Reaffirms bank authority for crypto activities with enhanced",
  },
  {
    id: "IL 1184",
    year: 2024,
    title: "Public Blockchain Networks for Payment Activities",
    description: "Strengthens and clarifies authority for banks to use",
  },
  {
    id: "IL 1186",
    year: 2025,
    title: "Bank Authority to Hold Crypto for Network Fee Payments",
    description: "Confirms national banks may acquire and hold cryptocurrency",
  },
  {
    id: "IL 1188",
    year: 2025,
    title: "Riskless Principal Cryptocurrency Transactions",
    description: "Authorizes national banks to execute cryptocurrency buy/sell transactions",
  },
];

const INSTITUTION_TYPES = [
  { name: "National Banks", description: "OCC-chartered commercial banks with federal charter" },
  { name: "Federal Savings Associations", description: "OCC-supervised thrift institutions" },
  {
    name: "State-Chartered Trust Companies",
    description: "Trust companies operating under state charter with OCC",
  },
  {
    name: "OCC-Supervised Entities",
    description: "Other entities under OCC supervisory jurisdiction",
  },
];

const RACI_DOMAINS = [
  "Trust & Fiduciary",
  "BSA/AML",
  "Key Management",
  "Safety & Soundness",
  "Heightened Standards",
  "Third-Party Risk",
  "IT & Cybersecurity",
  "Consumer Protection",
];

const STAKEHOLDER_ROLES = [
  { role: "Chief Compliance Officer (CCO)", raci: ["A", "R", "C", "C", "R", "C", "C", "R"] },
  { role: "Chief Risk Officer (CRO)", raci: ["C", "C", "C", "R", "A", "R", "C", "C"] },
  {
    role: "Chief Information Security Officer (CISO)",
    raci: ["C", "C", "A", "C", "C", "C", "R", "I"],
  },
  { role: "Chief Technology Officer (CTO)", raci: ["C", "I", "R", "C", "C", "C", "A", "I"] },
  { role: "BSA/AML Officer", raci: ["I", "A", "I", "C", "C", "I", "I", "C"] },
  { role: "Trust Department Head", raci: ["R", "C", "C", "C", "C", "I", "I", "C"] },
  { role: "Internal Audit Director", raci: ["C", "C", "C", "C", "R", "C", "C", "C"] },
  { role: "External Audit Liaison", raci: ["I", "I", "I", "I", "C", "I", "I", "I"] },
  { role: "Legal Counsel", raci: ["C", "C", "I", "C", "C", "R", "I", "A"] },
  { role: "Operations Manager", raci: ["C", "C", "R", "C", "I", "C", "C", "C"] },
];

const ESCALATION_LEVELS = [
  {
    severity: "Critical",
    timeframe: "Immediate",
    escalateTo: "Board of Directors / CEO",
    examples: "Key compromise, major breach, regulatory enforcement action",
  },
  {
    severity: "High",
    timeframe: "Within 4 hours",
    escalateTo: "Digital Asset Committee Chair / CRO",
    examples: "Significant control failure, suspicious large transactions, vendor outage",
  },
  {
    severity: "Medium",
    timeframe: "Within 24 hours",
    escalateTo: "CCO / Department Head",
    examples: "Control gap identified, policy deviation, audit finding",
  },
  {
    severity: "Low",
    timeframe: "Within 1 week",
    escalateTo: "Team Lead / Manager",
    examples: "Documentation gap, training overdue, minor process deviation",
  },
];

const STAFFING_TIERS = [
  {
    tier: "Small Institution",
    assetRange: "< $1B assets",
    teamSize: "4-6 dedicated staff",
    roles: [
      {
        title: "Digital Asset Compliance Manager",
        count: "1",
        description: "Leads the program, primary OCC liaison",
        required: true,
        certifications: "CAMS, CCCP, or CBCP",
        salaryRange: "$120K - $160K",
      },
      {
        title: "Crypto Operations Analyst",
        count: "1",
        description: "Daily custody operations and reconciliation",
        required: true,
        certifications: "CCA or equivalent blockchain certification",
        salaryRange: "$85K - $120K",
      },
      {
        title: "Key Management Specialist",
        count: "1",
        description: "HSM administration, key ceremonies, MPC operations",
        required: true,
        certifications: "CISSP, CCSP, or vendor HSM certification",
        salaryRange: "$110K - $150K",
      },
      {
        title: "BSA/AML Crypto Analyst",
        count: "1",
        description: "On-chain transaction monitoring, SAR filing",
        required: true,
        certifications: "CAMS, CFE",
        salaryRange: "$90K - $130K",
      },
      {
        title: "Blockchain Engineer",
        count: "0-1",
        description: "Node infrastructure, smart contract integration",
        required: false,
        certifications: "Relevant blockchain developer certification",
        salaryRange: "$130K - $180K",
      },
      {
        title: "Smart Contract Auditor",
        count: "0-1",
        description: "Contract review and security assessment",
        required: false,
        certifications: "Smart contract audit certification",
        salaryRange: "$140K - $200K",
      },
    ],
  },
  {
    tier: "Mid-Size Institution",
    assetRange: "$1B - $50B assets",
    teamSize: "8-15 staff",
    roles: [
      {
        title: "Head of Digital Asset Compliance",
        count: "1",
        description: "Senior leadership, board reporting, regulatory strategy",
        required: true,
        certifications: "CAMS, JD preferred, 10+ years compliance",
        salaryRange: "$180K - $250K",
      },
      {
        title: "Digital Asset Compliance Officers",
        count: "2-3",
        description: "Policy enforcement, examination support, control testing",
        required: true,
        certifications: "CAMS, CCCP",
        salaryRange: "$110K - $150K",
      },
      {
        title: "Crypto Operations Team",
        count: "2-3",
        description: "Custody operations, settlement, reconciliation",
        required: true,
        certifications: "CCA, operations certifications",
        salaryRange: "$90K - $130K",
      },
      {
        title: "Key Management & Security",
        count: "2",
        description: "HSM management, MPC operations, key ceremony oversight",
        required: true,
        certifications: "CISSP, CCSP, HSM vendor certs",
        salaryRange: "$120K - $170K",
      },
      {
        title: "BSA/AML Crypto Team",
        count: "2-3",
        description: "Transaction monitoring, SAR, OFAC screening",
        required: true,
        certifications: "CAMS, CFE",
        salaryRange: "$95K - $140K",
      },
      {
        title: "Internal Audit - Digital Assets",
        count: "1-2",
        description: "Audit program execution, finding remediation tracking",
        required: true,
        certifications: "CIA, CISA",
        salaryRange: "$120K - $160K",
      },
      {
        title: "Legal - Digital Assets",
        count: "1",
        description: "Regulatory interpretation, contract review, fiduciary analysis",
        required: true,
        certifications: "JD, bar admission",
        salaryRange: "$160K - $220K",
      },
    ],
  },
  {
    tier: "Large Institution",
    assetRange: "$50B+ assets",
    teamSize: "20-40+ staff",
    roles: [
      {
        title: "VP/SVP Digital Asset Compliance",
        count: "1",
        description: "Executive oversight, board presentation, regulatory relationships",
        required: true,
        certifications: "JD, CAMS, 15+ years experience",
        salaryRange: "$250K - $400K+",
      },
      {
        title: "Compliance Team",
        count: "5-8",
        description: "Full compliance lifecycle management",
        required: true,
        certifications: "CAMS, CCCP, CFE",
        salaryRange: "$110K - $180K",
      },
      {
        title: "Operations Team",
        count: "5-8",
        description: "24/7 custody operations, global settlement support",
        required: true,
        certifications: "Operations and blockchain certifications",
        salaryRange: "$90K - $150K",
      },
      {
        title: "Security & Key Management",
        count: "3-5",
        description: "Enterprise key management, HSM fleet, MPC governance",
        required: true,
        certifications: "CISSP, CCSP, CISM",
        salaryRange: "$130K - $200K",
      },
      {
        title: "BSA/AML Team",
        count: "4-6",
        description: "Enterprise-scale transaction monitoring, regulatory reporting",
        required: true,
        certifications: "CAMS, CFE, ACFCS",
        salaryRange: "$100K - $160K",
      },
      {
        title: "Internal Audit",
        count: "2-4",
        description: "Continuous audit program, SOX-equivalent testing",
        required: true,
        certifications: "CIA, CISA, CPA",
        salaryRange: "$130K - $180K",
      },
      {
        title: "Legal Team",
        count: "2-3",
        description: "Multi-jurisdiction legal support, regulatory filings",
        required: true,
        certifications: "JD, bar admission, fintech specialization",
        salaryRange: "$180K - $300K",
      },
      {
        title: "Risk Management",
        count: "2-3",
        description: "Quantitative risk modeling, stress testing, scenario analysis",
        required: true,
        certifications: "FRM, PRM, CFA",
        salaryRange: "$140K - $220K",
      },
    ],
  },
];

const EXAM_PROCEDURES: ExamProcedure[] = [
  {
    id: "TF-01",
    domain: "Trust & Fiduciary Operations",
    title: "Fiduciary Duty Assessment",
    occReference: "12 CFR Part 9.5",
    description: "Evaluate whether the institution exercises the same degree",
    evidenceRequired: [
      "Fiduciary policy documentation",
      "Account administration procedures",
      "Asset segregation records",
    ],
    frequency: "Annually",
    responsibleRole: "Trust Department Head",
    priority: "critical",
  },
  {
    id: "TF-02",
    domain: "Trust & Fiduciary Operations",
    title: "Prudent Investor Standard Review",
    occReference: "12 CFR Part 9.9",
    description: "Assess whether digital asset investment and custody decisions",
    evidenceRequired: [
      "Investment policy statements",
      "Due diligence reports for supported assets",
      "Risk assessment documentation",
    ],
    frequency: "Annually",
    responsibleRole: "Trust Department Head",
    priority: "critical",
  },
  {
    id: "TF-03",
    domain: "Trust & Fiduciary Operations",
    title: "Account Segregation Verification",
    occReference: "12 CFR Part 9.10",
    description: "Verify",
    evidenceRequired: [
      "Wallet architecture documentation",
      "On-chain segregation evidence",
      "Reconciliation reports",
    ],
    frequency: "Quarterly",
    responsibleRole: "Operations Manager",
    priority: "critical",
  },
  {
    id: "TF-04",
    domain: "Trust & Fiduciary Operations",
    title: "Fee Structure Compliance",
    occReference: "12 CFR Part 9.15",
    description: "Review fee schedules for digital asset custody services",
    evidenceRequired: ["Fee schedules", "Client disclosures", "Fee calculation methodology"],
    frequency: "Annually",
    responsibleRole: "CCO",
    priority: "medium",
  },
  {
    id: "TF-05",
    domain: "Trust & Fiduciary Operations",
    title: "Annual Fiduciary Audit",
    occReference: "12 CFR Part 9.9(b)",
    description: "Conduct annual audit of all fiduciary activities related",
    evidenceRequired: ["Audit plan", "Audit report", "Remediation tracking"],
    frequency: "Annually",
    responsibleRole: "Internal Audit Director",
    priority: "critical",
  },
  {
    id: "TF-06",
    domain: "Trust & Fiduciary Operations",
    title: "Recordkeeping and Retention",
    occReference: "12 CFR Part 9.8",
    description: "Maintain complete and accurate records of all digital",
    evidenceRequired: [
      "Record retention policy",
      "Transaction logs",
      "Blockchain transaction records",
    ],
    frequency: "Ongoing",
    responsibleRole: "Operations Manager",
    priority: "high",
  },
  {
    id: "TF-07",
    domain: "Trust & Fiduciary Operations",
    title: "Conflicts of Interest Review",
    occReference: "12 CFR Part 9.12",
    description: "Identify",
    evidenceRequired: ["Conflicts policy", "Disclosure records", "Review committee minutes"],
    frequency: "Quarterly",
    responsibleRole: "CCO",
    priority: "high",
  },
  {
    id: "TF-08",
    domain: "Trust & Fiduciary Operations",
    title: "Self-Dealing Prohibition Compliance",
    occReference: "12 CFR Part 9.12(a)",
    description: "Ensure no self-dealing or prohibited transactions occur in",
    evidenceRequired: ["Transaction review logs", "Self-dealing policy", "Exception reports"],
    frequency: "Quarterly",
    responsibleRole: "CCO",
    priority: "critical",
  },

  {
    id: "BSA-01",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Customer Due Diligence for Crypto Clients",
    occReference: "31 CFR 1020.210",
    description: "Implement enhanced CDD procedures for customers utilizing digital",
    evidenceRequired: [
      "CDD procedures",
      "Customer risk rating methodology",
      "Enhanced due diligence records",
    ],
    frequency: "At onboarding / Ongoing",
    responsibleRole: "BSA/AML Officer",
    priority: "critical",
  },
  {
    id: "BSA-02",
    domain: "BSA/AML & Sanctions Compliance",
    title: "On-Chain Transaction Monitoring",
    occReference: "BSA/AML Examination Manual",
    description: "Monitor on-chain transactions for suspicious patterns including structuring,",
    evidenceRequired: [
      "Monitoring system documentation",
      "Alert investigation records",
      "Tuning reports",
    ],
    frequency: "Ongoing / Daily",
    responsibleRole: "BSA/AML Officer",
    priority: "critical",
  },
  {
    id: "BSA-03",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Suspicious Activity Reporting (SAR)",
    occReference: "31 CFR 1020.320",
    description: "File SARs for suspicious digital asset transactions",
    evidenceRequired: [
      "SAR filing records",
      "Investigation case files",
      "SAR narrative quality reviews",
    ],
    frequency: "As needed / Monthly review",
    responsibleRole: "BSA/AML Officer",
    priority: "critical",
  },
  {
    id: "BSA-04",
    domain: "BSA/AML & Sanctions Compliance",
    title: "OFAC Sanctions Screening",
    occReference: "31 CFR Part 501",
    description: "Screen all wallet addresses and counterparties against OFAC",
    evidenceRequired: [
      "Screening tool documentation",
      "Match/false positive logs",
      "Sanctions policy",
    ],
    frequency: "Real-time / Daily",
    responsibleRole: "BSA/AML Officer",
    priority: "critical",
  },
  {
    id: "BSA-05",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Travel Rule Compliance",
    occReference: "FATF Recommendation 16",
    description: "Implement Travel Rule requirements for crypto transfers exceeding",
    evidenceRequired: [
      "Travel Rule procedures",
      "VASP verification records",
      "Compliance technology documentation",
    ],
    frequency: "Per transaction",
    responsibleRole: "BSA/AML Officer",
    priority: "high",
  },
  {
    id: "BSA-06",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Currency Transaction Reporting",
    occReference: "31 CFR 1010.311",
    description: "File CTRs for crypto-to-fiat or fiat-to-crypto transactions exceeding",
    evidenceRequired: ["CTR filing records", "Aggregation procedures", "Threshold monitoring logs"],
    frequency: "Per transaction",
    responsibleRole: "BSA/AML Officer",
    priority: "high",
  },
  {
    id: "BSA-07",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Customer Risk Rating",
    occReference: "BSA/AML Examination Manual",
    description: "Assign and periodically update risk ratings for digital",
    evidenceRequired: ["Risk rating model", "Rating review records", "High-risk customer list"],
    frequency: "Annually / Event-driven",
    responsibleRole: "BSA/AML Officer",
    priority: "high",
  },
  {
    id: "BSA-08",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Independent BSA/AML Testing",
    occReference: "12 CFR 21.21",
    description: "Conduct independent testing of BSA/AML program specific to",
    evidenceRequired: ["Testing plan", "Testing report", "Remediation tracking"],
    frequency: "Annually",
    responsibleRole: "Internal Audit Director",
    priority: "high",
  },
  {
    id: "BSA-09",
    domain: "BSA/AML & Sanctions Compliance",
    title: "Blockchain Analytics Integration",
    occReference: "OCC Bulletin 2023-17",
    description: "Validate blockchain analytics tools used for monitoring, ensure",
    evidenceRequired: ["Vendor assessment", "Tool validation report", "Coverage gap analysis"],
    frequency: "Semi-annually",
    responsibleRole: "BSA/AML Officer",
    priority: "high",
  },

  {
    id: "KM-01",
    domain: "Key Management & Cryptographic Security",
    title: "Key Generation Ceremony",
    occReference: "NIST SP 800-57 Part 1",
    description: "Conduct formal key generation ceremonies with proper witness",
    evidenceRequired: [
      "Ceremony script",
      "Witness sign-off sheets",
      "Entropy source documentation",
      "Video/photo evidence",
    ],
    frequency: "Per key generation event",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "KM-02",
    domain: "Key Management & Cryptographic Security",
    title: "HSM Configuration and Management",
    occReference: "NIST SP 800-57 Part 2",
    description: "Maintain hardware security modules with proper configuration, firmware",
    evidenceRequired: [
      "HSM inventory",
      "Configuration baselines",
      "Access logs",
      "Firmware update records",
    ],
    frequency: "Monthly",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "KM-03",
    domain: "Key Management & Cryptographic Security",
    title: "MPC Key Share Management",
    occReference: "NIST SP 800-57",
    description: "Manage multi-party computation key shares with proper distribution,",
    evidenceRequired: [
      "MPC architecture documentation",
      "Share distribution records",
      "Recovery test results",
    ],
    frequency: "Quarterly",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "KM-04",
    domain: "Key Management & Cryptographic Security",
    title: "Cold Storage Procedures",
    occReference: "NIST SP 800-57 Part 1 Rev 5",
    description: "Maintain air-gapped cold storage with proper physical security,",
    evidenceRequired: [
      "Cold storage procedures",
      "Access logs",
      "Movement authorization records",
      "Physical security audit",
    ],
    frequency: "Per access event / Quarterly audit",
    responsibleRole: "Operations Manager",
    priority: "critical",
  },
  {
    id: "KM-05",
    domain: "Key Management & Cryptographic Security",
    title: "Key Rotation and Lifecycle",
    occReference: "NIST SP 800-57 Part 1",
    description: "Implement key rotation schedules",
    evidenceRequired: [
      "Key rotation policy",
      "Rotation execution records",
      "Lifecycle tracking documentation",
    ],
    frequency: "Per rotation schedule",
    responsibleRole: "CISO",
    priority: "high",
  },
  {
    id: "KM-06",
    domain: "Key Management & Cryptographic Security",
    title: "Disaster Recovery for Private Keys",
    occReference: "NIST SP 800-34",
    description: "Maintain and test disaster recovery procedures specific to",
    evidenceRequired: [
      "DR plan for key recovery",
      "Test results",
      "Geographic distribution records",
      "Recovery time objectives",
    ],
    frequency: "Semi-annually",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "KM-07",
    domain: "Key Management & Cryptographic Security",
    title: "Multi-Signature Governance",
    occReference: "OCC Custody Handbook",
    description: "Implement and govern multi-signature schemes with proper quorum",
    evidenceRequired: [
      "Multi-sig policy",
      "Signer authorization records",
      "Quorum configuration documentation",
    ],
    frequency: "Quarterly review",
    responsibleRole: "Operations Manager",
    priority: "high",
  },
  {
    id: "KM-08",
    domain: "Key Management & Cryptographic Security",
    title: "Air-Gapped Signing Procedures",
    occReference: "NIST SP 800-57",
    description: "Maintain and audit air-gapped transaction signing procedures with",
    evidenceRequired: [
      "Signing procedures",
      "Transaction authorization logs",
      "Air-gap verification records",
    ],
    frequency: "Per signing event / Monthly audit",
    responsibleRole: "Operations Manager",
    priority: "high",
  },
  {
    id: "KM-09",
    domain: "Key Management & Cryptographic Security",
    title: "Cryptographic Algorithm Review",
    occReference: "NIST SP 800-131A",
    description: "Review and validate cryptographic algorithms used in custody",
    evidenceRequired: [
      "Algorithm inventory",
      "NIST compliance assessment",
      "Migration plan for deprecated algorithms",
    ],
    frequency: "Annually",
    responsibleRole: "CTO",
    priority: "high",
  },

  {
    id: "SS-01",
    domain: "Safety & Soundness",
    title: "Capital Adequacy Assessment",
    occReference: "12 CFR Part 3",
    description: "Assess capital adequacy specifically for digital asset custody",
    evidenceRequired: [
      "Capital adequacy analysis",
      "Risk-weighted asset calculations",
      "Stress test results",
    ],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "SS-02",
    domain: "Safety & Soundness",
    title: "Liquidity Risk Management",
    occReference: "OCC Bulletin 2010-1",
    description: "Evaluate liquidity risk associated with digital asset custody",
    evidenceRequired: [
      "Liquidity risk assessment",
      "Cash flow projections",
      "Contingency funding plan",
    ],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "high",
  },
  {
    id: "SS-03",
    domain: "Safety & Soundness",
    title: "Operational Risk Assessment",
    occReference: "OCC Bulletin 2019-45",
    description: "Conduct operational risk assessment for all digital asset",
    evidenceRequired: [
      "Risk assessment report",
      "Risk register",
      "Control effectiveness ratings",
      "Loss event data",
    ],
    frequency: "Annually",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "SS-04",
    domain: "Safety & Soundness",
    title: "Business Continuity Planning",
    occReference: "OCC Bulletin 2023-17",
    description: "Maintain and test business continuity and disaster recovery",
    evidenceRequired: [
      "BCP/DR plan",
      "Test results",
      "Recovery time achievements",
      "Communication plan",
    ],
    frequency: "Semi-annually",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "SS-05",
    domain: "Safety & Soundness",
    title: "Insurance Coverage Review",
    occReference: "OCC Custody Handbook",
    description: "Evaluate insurance coverage adequacy for digital asset custody",
    evidenceRequired: [
      "Insurance policy documentation",
      "Coverage gap analysis",
      "Broker assessment",
    ],
    frequency: "Annually",
    responsibleRole: "CRO",
    priority: "high",
  },
  {
    id: "SS-06",
    domain: "Safety & Soundness",
    title: "Earnings Impact Analysis",
    occReference: "OCC Examination Handbook",
    description: "Analyze the impact of digital asset custody activities",
    evidenceRequired: ["Revenue analysis", "Cost allocation", "Profitability assessment"],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "medium",
  },
  {
    id: "SS-07",
    domain: "Safety & Soundness",
    title: "Concentration Risk Assessment",
    occReference: "OCC Bulletin 2020-11",
    description: "Evaluate concentration risk in digital asset types, client",
    evidenceRequired: [
      "Concentration analysis",
      "Diversification metrics",
      "Limit monitoring reports",
    ],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "high",
  },

  {
    id: "HS-01",
    domain: "OCC Heightened Standards",
    title: "Risk Governance Framework",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Establish and maintain a risk governance framework",
    evidenceRequired: [
      "Governance framework document",
      "Organizational charts",
      "Charter documents",
    ],
    frequency: "Annually",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "HS-02",
    domain: "OCC Heightened Standards",
    title: "Front-Line Unit Accountability",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Ensure front-line units managing digital assets have clear",
    evidenceRequired: ["Role descriptions", "Accountability matrices", "Performance metrics"],
    frequency: "Annually",
    responsibleRole: "Operations Manager",
    priority: "high",
  },
  {
    id: "HS-03",
    domain: "OCC Heightened Standards",
    title: "Independent Risk Management",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Maintain independent risk management function with authority to",
    evidenceRequired: [
      "Independence documentation",
      "Challenge function records",
      "Escalation logs",
    ],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "HS-04",
    domain: "OCC Heightened Standards",
    title: "Internal Audit Coverage",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Ensure internal audit provides coverage of digital asset",
    evidenceRequired: ["Audit plan", "Audit reports", "Auditor qualification records"],
    frequency: "Annually",
    responsibleRole: "Internal Audit Director",
    priority: "high",
  },
  {
    id: "HS-05",
    domain: "OCC Heightened Standards",
    title: "Talent Management",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Recruit, retain, and develop staff with appropriate digital",
    evidenceRequired: [
      "Staffing plan",
      "Training records",
      "Certification tracking",
      "Succession plan",
    ],
    frequency: "Annually",
    responsibleRole: "CCO",
    priority: "high",
  },
  {
    id: "HS-06",
    domain: "OCC Heightened Standards",
    title: "Risk Appetite Statement",
    occReference: "12 CFR Part 30 Appendix D",
    description: "Define and maintain board-approved risk appetite statement covering",
    evidenceRequired: [
      "Risk appetite statement",
      "Board approval minutes",
      "Limit monitoring reports",
    ],
    frequency: "Annually / Event-driven",
    responsibleRole: "CRO",
    priority: "critical",
  },

  {
    id: "TP-01",
    domain: "Third-Party Risk Management",
    title: "Sub-Custodian Due Diligence",
    occReference: "OCC Bulletin 2023-17",
    description: "Conduct due diligence on any sub-custodians used for",
    evidenceRequired: [
      "Due diligence report",
      "SOC 2 reports",
      "Financial statements",
      "Insurance documentation",
    ],
    frequency: "At onboarding / Annually",
    responsibleRole: "CRO",
    priority: "critical",
  },
  {
    id: "TP-02",
    domain: "Third-Party Risk Management",
    title: "MPC Provider Assessment",
    occReference: "OCC Bulletin 2023-17",
    description: "Assess multi-party computation technology providers for security, reliability,",
    evidenceRequired: ["Technology assessment", "Security audit reports", "SLA documentation"],
    frequency: "Annually",
    responsibleRole: "CTO",
    priority: "critical",
  },
  {
    id: "TP-03",
    domain: "Third-Party Risk Management",
    title: "Blockchain Infrastructure Vendor Review",
    occReference: "OCC Bulletin 2023-17",
    description: "Evaluate vendors blockchain node infrastructure, RPC services, and",
    evidenceRequired: ["Vendor assessment", "SLA performance reports", "Incident history"],
    frequency: "Annually",
    responsibleRole: "CTO",
    priority: "high",
  },
  {
    id: "TP-04",
    domain: "Third-Party Risk Management",
    title: "Oracle and Data Feed Providers",
    occReference: "OCC Bulletin 2023-17",
    description: "Assess reliability and security of price oracle and",
    evidenceRequired: ["Provider assessment", "Data quality reports", "Failover documentation"],
    frequency: "Semi-annually",
    responsibleRole: "CTO",
    priority: "high",
  },
  {
    id: "TP-05",
    domain: "Third-Party Risk Management",
    title: "Ongoing Monitoring Program",
    occReference: "OCC Bulletin 2023-17",
    description: "Implement ongoing monitoring of all critical third-party relationships",
    evidenceRequired: ["Monitoring framework", "Performance scorecards", "Issue tracking logs"],
    frequency: "Quarterly",
    responsibleRole: "CRO",
    priority: "high",
  },
  {
    id: "TP-06",
    domain: "Third-Party Risk Management",
    title: "Concentration Risk in Vendors",
    occReference: "OCC Bulletin 2023-17",
    description: "Evaluate",
    evidenceRequired: [
      "Concentration analysis",
      "Alternative provider assessment",
      "Contingency plans",
    ],
    frequency: "Annually",
    responsibleRole: "CRO",
    priority: "high",
  },
  {
    id: "TP-07",
    domain: "Third-Party Risk Management",
    title: "Contract and SLA Management",
    occReference: "OCC Bulletin 2023-17",
    description: "Maintain contracts with appropriate terms, SLAs, and termination",
    evidenceRequired: [
      "Contract inventory",
      "SLA tracking",
      "Renewal schedule",
      "Termination provisions",
    ],
    frequency: "Annually / At renewal",
    responsibleRole: "Legal Counsel",
    priority: "medium",
  },

  {
    id: "IT-01",
    domain: "Information Technology & Cybersecurity",
    title: "Blockchain Node Security",
    occReference: "FFIEC IT Handbook",
    description: "Secure blockchain node infrastructure with proper hardening, patching,",
    evidenceRequired: [
      "Node hardening standards",
      "Patch management records",
      "Vulnerability scan results",
    ],
    frequency: "Monthly",
    responsibleRole: "CTO",
    priority: "critical",
  },
  {
    id: "IT-02",
    domain: "Information Technology & Cybersecurity",
    title: "Wallet Infrastructure Hardening",
    occReference: "FFIEC IT Handbook",
    description: "Implement security controls for all wallet infrastructure including",
    evidenceRequired: [
      "Wallet security architecture",
      "Hardening checklists",
      "Access control documentation",
    ],
    frequency: "Quarterly",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "IT-03",
    domain: "Information Technology & Cybersecurity",
    title: "Penetration Testing",
    occReference: "FFIEC CAT",
    description: "Conduct regular penetration testing of custody infrastructure",
    evidenceRequired: ["Penetration test reports", "Remediation tracking", "Retest results"],
    frequency: "Annually / After major changes",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "IT-04",
    domain: "Information Technology & Cybersecurity",
    title: "Crypto-Specific Incident Response",
    occReference: "FFIEC IT Handbook",
    description: "Maintain and test incident response procedures for crypto-specific",
    evidenceRequired: ["IR procedures", "Tabletop exercise results", "Post-incident reviews"],
    frequency: "Semi-annually",
    responsibleRole: "CISO",
    priority: "critical",
  },
  {
    id: "IT-05",
    domain: "Information Technology & Cybersecurity",
    title: "Network Segmentation",
    occReference: "FFIEC IT Handbook",
    description: "Implement network segmentation isolating custody systems from general",
    evidenceRequired: [
      "Network architecture diagrams",
      "Segmentation testing results",
      "Firewall rule reviews",
    ],
    frequency: "Quarterly",
    responsibleRole: "CTO",
    priority: "high",
  },
  {
    id: "IT-06",
    domain: "Information Technology & Cybersecurity",
    title: "Vulnerability Management",
    occReference: "FFIEC IT Handbook",
    description: "Maintain vulnerability management program covering all custody-related systems",
    evidenceRequired: ["Vulnerability scan reports", "Remediation SLAs", "Exception documentation"],
    frequency: "Monthly",
    responsibleRole: "CISO",
    priority: "high",
  },
  {
    id: "IT-07",
    domain: "Information Technology & Cybersecurity",
    title: "Change Management for Custody Systems",
    occReference: "FFIEC IT Handbook",
    description: "Implement formal change management for all custody technology",
    evidenceRequired: [
      "Change management policy",
      "Change records",
      "CAB meeting minutes",
      "Rollback documentation",
    ],
    frequency: "Per change",
    responsibleRole: "CTO",
    priority: "high",
  },

  {
    id: "CP-01",
    domain: "Consumer Protection & Disclosures",
    title: "Customer Disclosure Requirements",
    occReference: "12 CFR Part 9.18",
    description: "Provide disclosures to customers about digital asset custody",
    evidenceRequired: [
      "Disclosure documents",
      "Delivery confirmation records",
      "Annual update records",
    ],
    frequency: "At onboarding / Annually",
    responsibleRole: "CCO",
    priority: "critical",
  },
  {
    id: "CP-02",
    domain: "Consumer Protection & Disclosures",
    title: "Fee Transparency",
    occReference: "12 CFR Part 9.15",
    description: "Ensure all fees related to digital asset custody",
    evidenceRequired: ["Fee schedule", "Fee change notifications", "Client acknowledgment records"],
    frequency: "At onboarding / Per change",
    responsibleRole: "CCO",
    priority: "high",
  },
  {
    id: "CP-03",
    domain: "Consumer Protection & Disclosures",
    title: "Risk Disclosures for Digital Assets",
    occReference: "OCC Custody Handbook",
    description: "Provide specific risk disclosures covering digital asset volatility,",
    evidenceRequired: [
      "Risk disclosure documents",
      "Client acknowledgment records",
      "Update tracking",
    ],
    frequency: "At onboarding / Annually",
    responsibleRole: "Legal Counsel",
    priority: "high",
  },
  {
    id: "CP-04",
    domain: "Consumer Protection & Disclosures",
    title: "Complaint Handling Procedures",
    occReference: "12 CFR Part 9",
    description: "Maintain complaint handling procedures specific to digital asset",
    evidenceRequired: [
      "Complaint policy",
      "Complaint log",
      "Resolution documentation",
      "Trend analysis",
    ],
    frequency: "Ongoing / Quarterly review",
    responsibleRole: "CCO",
    priority: "high",
  },
  {
    id: "CP-05",
    domain: "Consumer Protection & Disclosures",
    title: "Account Statement Accuracy",
    occReference: "12 CFR Part 9.10",
    description: "Ensure account statements accurately reflect digital asset holdings,",
    evidenceRequired: [
      "Statement samples",
      "Reconciliation reports",
      "Pricing source documentation",
    ],
    frequency: "Per statement cycle",
    responsibleRole: "Operations Manager",
    priority: "high",
  },
];

const CONTROL_FRAMEWORKS = [
  {
    name: "OCC Interpretive Letters",
    count: 18,
    description: "Controls mapped to IL 1170, 1179, 1183, 1184,",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    name: "OCC Custody Handbook",
    count: 18,
    description: "Comptroller's Handbook - Asset Management controls",
    color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    name: "12 CFR Part 9",
    count: 18,
    description: "Federal trust regulations for national banks",
    color: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    name: "OCC Heightened Standards",
    count: 15,
    description: "12 CFR Part 30 Appendix D governance standards",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    name: "OCC Safety & Soundness",
    count: 20,
    description: "Safety and soundness examination standards",
    color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    name: "NIST 800-57",
    count: 20,
    description: "Key management recommendations and cryptographic standards",
    color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
];

const EVIDENCE_CATEGORIES: { category: string; artifacts: EvidenceArtifact[] }[] = [
  {
    category: "Policies & Procedures",
    artifacts: [
      {
        name: "Digital Asset Custody Policy",
        description: "Master policy governing all digital asset custody activities",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: true,
      },
      {
        name: "Key Management Policy",
        description: "policy for cryptographic key lifecycle management",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "BSA/AML Program for Digital Assets",
        description: "BSA/AML program specific to cryptocurrency activities",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "BSA/AML Officer",
        templateAvailable: true,
      },
      {
        name: "Information Security Policy - Crypto Operations",
        description: "Security policy covering blockchain and custody infrastructure",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Third-Party Risk Management Policy",
        description: "Policy for managing vendors in the digital asset",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: true,
      },
      {
        name: "Business Continuity Plan - Digital Assets",
        description: "BCP specific to cryptocurrency custody operations",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: true,
      },
      {
        name: "Incident Response Plan - Crypto Events",
        description: "IR plan for crypto-specific incidents including key compromise",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Customer Onboarding Procedures",
        description: "CDD/KYC procedures for digital asset custody clients",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "BSA/AML Officer",
        templateAvailable: true,
      },
      {
        name: "Transaction Monitoring Procedures",
        description: "On-chain and off-chain transaction monitoring procedures",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "BSA/AML Officer",
        templateAvailable: true,
      },
      {
        name: "Wallet Operations Manual",
        description: "Standard operating procedures for wallet management",
        format: "PDF/DOCX",
        frequency: "Quarterly review",
        retention: "7 years",
        responsible: "Operations Manager",
        templateAvailable: true,
      },
      {
        name: "Key Ceremony Procedures",
        description: "Step-by-step procedures for key generation and recovery ceremonies",
        format: "PDF/DOCX",
        frequency: "Per ceremony",
        retention: "Permanent",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Asset Listing and Delisting Policy",
        description: "Criteria and process for supporting new digital assets",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: true,
      },
      {
        name: "Risk Appetite Statement - Digital Assets",
        description: "Board-approved risk appetite for digital asset activities",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: true,
      },
      {
        name: "Change Management Policy",
        description: "Change management for custody technology and processes",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CTO",
        templateAvailable: true,
      },
      {
        name: "Customer Disclosure Package",
        description: "Complete set of customer-facing risk and service disclosures",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "Legal Counsel",
        templateAvailable: true,
      },
      {
        name: "Fee Schedule Documentation",
        description: "Detailed fee schedules and calculation methodologies",
        format: "PDF/DOCX",
        frequency: "Annual review",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: false,
      },
    ],
  },
  {
    category: "Board & Committee Minutes",
    artifacts: [
      {
        name: "Board Resolution - Digital Asset Authority",
        description: "Board resolution authorizing digital asset custody activities",
        format: "PDF",
        frequency: "At program launch",
        retention: "Permanent",
        responsible: "Legal Counsel",
        templateAvailable: true,
      },
      {
        name: "Digital Asset Committee Meeting Minutes",
        description: "Minutes from monthly Digital Asset Committee meetings",
        format: "PDF",
        frequency: "Monthly",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: true,
      },
      {
        name: "Board Quarterly Reports",
        description: "Quarterly reports to the board on digital asset",
        format: "PDF/PPTX",
        frequency: "Quarterly",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: true,
      },
      {
        name: "Risk Committee Minutes",
        description: "Risk committee discussions related to digital asset activities",
        format: "PDF",
        frequency: "Monthly",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: false,
      },
    ],
  },
  {
    category: "Risk Assessments",
    artifacts: [
      {
        name: "Enterprise Risk Assessment - Digital Assets",
        description: "risk assessment covering all digital asset activities",
        format: "PDF/XLSX",
        frequency: "Annually",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: true,
      },
      {
        name: "BSA/AML Risk Assessment - Crypto",
        description: "BSA/AML risk assessment specific to cryptocurrency services",
        format: "PDF/XLSX",
        frequency: "Annually",
        retention: "7 years",
        responsible: "BSA/AML Officer",
        templateAvailable: true,
      },
      {
        name: "IT Risk Assessment - Custody Infrastructure",
        description: "Technology risk assessment for custody systems and blockchain",
        format: "PDF/XLSX",
        frequency: "Annually",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Third-Party Risk Assessments",
        description: "Individual risk assessments for critical custody vendors",
        format: "PDF/XLSX",
        frequency: "Annually per vendor",
        retention: "7 years",
        responsible: "CRO",
        templateAvailable: true,
      },
    ],
  },
  {
    category: "Key Ceremony Records",
    artifacts: [
      {
        name: "Key Generation Ceremony Logs",
        description: "Complete records of key generation ceremonies with witness",
        format: "PDF + Video",
        frequency: "Per ceremony",
        retention: "Permanent",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Key Shard Distribution Records",
        description: "Records of key shard distribution to authorized custodians",
        format: "PDF",
        frequency: "Per distribution",
        retention: "Permanent",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "HSM Audit Logs",
        description: "Hardware security module access and operation logs",
        format: "LOG/CSV",
        frequency: "Continuous",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: false,
      },
    ],
  },
  {
    category: "Transaction Monitoring Reports",
    artifacts: [
      {
        name: "Daily Transaction Monitoring Summary",
        description: "Daily summary of monitored on-chain and off-chain transactions",
        format: "PDF/CSV",
        frequency: "Daily",
        retention: "5 years",
        responsible: "BSA/AML Officer",
        templateAvailable: false,
      },
      {
        name: "SAR Filing Records",
        description: "Complete SAR filing records with supporting investigation files",
        format: "PDF",
        frequency: "As needed",
        retention: "5 years post-filing",
        responsible: "BSA/AML Officer",
        templateAvailable: true,
      },
      {
        name: "OFAC Screening Logs",
        description: "Wallet address and counterparty sanctions screening results",
        format: "CSV/LOG",
        frequency: "Per transaction",
        retention: "5 years",
        responsible: "BSA/AML Officer",
        templateAvailable: false,
      },
    ],
  },
  {
    category: "Audit Reports",
    artifacts: [
      {
        name: "Internal Audit - Digital Asset Custody",
        description: "Annual internal audit report covering digital asset custody",
        format: "PDF",
        frequency: "Annually",
        retention: "7 years",
        responsible: "Internal Audit Director",
        templateAvailable: true,
      },
      {
        name: "External Audit / SOC 2 Report",
        description: "External audit or SOC 2 Type II report for custody",
        format: "PDF",
        frequency: "Annually",
        retention: "7 years",
        responsible: "External Audit Liaison",
        templateAvailable: false,
      },
      {
        name: "Penetration Test Reports",
        description: "Results of penetration testing on custody infrastructure",
        format: "PDF",
        frequency: "Annually",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: false,
      },
    ],
  },
  {
    category: "Training Records",
    artifacts: [
      {
        name: "Staff Training Completion Records",
        description: "Documentation of completed training for all digital asset",
        format: "PDF/XLSX",
        frequency: "Per training event",
        retention: "7 years",
        responsible: "CCO",
        templateAvailable: true,
      },
      {
        name: "Certification Tracking",
        description: "Tracking of professional certifications for key personnel",
        format: "XLSX",
        frequency: "Quarterly",
        retention: "Duration of employment + 3 years",
        responsible: "CCO",
        templateAvailable: true,
      },
    ],
  },
  {
    category: "Incident Reports",
    artifacts: [
      {
        name: "Security Incident Reports",
        description: "Documentation of security incidents affecting custody operations",
        format: "PDF",
        frequency: "Per incident",
        retention: "7 years",
        responsible: "CISO",
        templateAvailable: true,
      },
      {
        name: "Near-Miss Reports",
        description: "Documentation of near-miss events and lessons learned",
        format: "PDF",
        frequency: "Per event",
        retention: "5 years",
        responsible: "Operations Manager",
        templateAvailable: true,
      },
    ],
  },
  {
    category: "Vendor Assessments",
    artifacts: [
      {
        name: "Vendor Due Diligence Reports",
        description: "due diligence on custody technology and service vendors",
        format: "PDF/XLSX",
        frequency: "At onboarding / Annually",
        retention: "Duration of relationship + 5 years",
        responsible: "CRO",
        templateAvailable: true,
      },
      {
        name: "Vendor Performance Scorecards",
        description: "Ongoing performance tracking for critical vendors",
        format: "XLSX",
        frequency: "Quarterly",
        retention: "Duration of relationship + 3 years",
        responsible: "CRO",
        templateAvailable: true,
      },
    ],
  },
  {
    category: "Customer Disclosures",
    artifacts: [
      {
        name: "Customer Risk Disclosures",
        description: "Risk disclosures provided to customers for digital asset",
        format: "PDF",
        frequency: "At onboarding / Annually",
        retention: "Duration of relationship + 7 years",
        responsible: "Legal Counsel",
        templateAvailable: true,
      },
      {
        name: "Fee Disclosure Acknowledgments",
        description: "Signed acknowledgments of fee schedules by customers",
        format: "PDF",
        frequency: "At onboarding / Per change",
        retention: "Duration of relationship + 7 years",
        responsible: "CCO",
        templateAvailable: false,
      },
    ],
  },
];

const IMPLEMENTATION_PHASES = [
  {
    phase: 1,
    name: "Foundation",
    weeks: "Weeks 1-4",
    description: "Establish governance foundation and secure organizational commitment",
    milestones: [
      "Board resolution approved",
      "Digital Asset Committee formed",
      "Key personnel identified/hired",
      "OCC pre-filing meeting scheduled",
    ],
    deliverables: [
      "Board resolution document",
      "Committee charter",
      "Staffing plan",
      "Pre-filing meeting agenda",
    ],
    responsible: "CEO, Board, CCO",
    dependencies: "Board availability, budget approval",
    costRange: "$50K - $150K",
    progress: 100,
  },
  {
    phase: 2,
    name: "Framework Design",
    weeks: "Weeks 5-10",
    description: "Design compliance and operational framework",
    milestones: [
      "Policy framework drafted",
      "Control mapping completed",
      "Vendor shortlist finalized",
      "BSA/AML program designed",
    ],
    deliverables: [
      "Policy manual draft",
      "Control matrix",
      "Vendor evaluation matrix",
      "BSA/AML program document",
      "Risk assessment framework",
    ],
    responsible: "CCO, CRO, CISO, Legal",
    dependencies: "Phase 1 completion, legal review",
    costRange: "$100K - $300K",
    progress: 67,
  },
  {
    phase: 3,
    name: "Infrastructure Build",
    weeks: "Weeks 11-18",
    description: "Deploy technology and build operational capabilities",
    milestones: [
      "Custody technology deployed",
      "Key management operational",
      "Monitoring systems live",
      "Staff training complete",
    ],
    deliverables: [
      "Technology deployment documentation",
      "Key management SOP",
      "Monitoring runbook",
      "Training completion records",
    ],
    responsible: "CTO, CISO, Operations Manager",
    dependencies: "Phase 2 completion, vendor contracts signed",
    costRange: "$500K - $2M",
    progress: 33,
  },
  {
    phase: 4,
    name: "Testing & Validation",
    weeks: "Weeks 19-26",
    description: "Test all controls and validate operational readiness",
    milestones: [
      "Control testing complete",
      "Tabletop exercises conducted",
      "Key ceremony dry runs successful",
      "Internal audit engagement",
    ],
    deliverables: [
      "Control testing results",
      "Tabletop exercise reports",
      "Key ceremony documentation",
      "Internal audit plan",
    ],
    responsible: "Internal Audit Director, CCO, CISO",
    dependencies: "Phase 3 completion",
    costRange: "$150K - $400K",
    progress: 0,
  },
  {
    phase: 5,
    name: "Pre-Examination Prep",
    weeks: "Weeks 27-32",
    description: "Package evidence and prepare for OCC examination",
    milestones: [
      "Evidence package assembled",
      "Gap remediation complete",
      "Mock examination passed",
      "OCC filing submitted",
    ],
    deliverables: [
      "Evidence package",
      "Gap remediation report",
      "Mock exam results",
      "OCC filing documents",
    ],
    responsible: "CCO, External Audit Liaison, Legal",
    dependencies: "Phase 4 completion, all gaps remediated",
    costRange: "$100K - $250K",
    progress: 0,
  },
  {
    phase: 6,
    name: "Go-Live & Continuous",
    weeks: "Weeks 33+",
    description: "Launch services and establish continuous compliance program",
    milestones: [
      "Custody services launched",
      "Ongoing monitoring active",
      "First quarterly report delivered",
      "Continuous improvement cycle established",
    ],
    deliverables: [
      "Launch documentation",
      "Monitoring dashboards",
      "Quarterly board report",
      "Improvement roadmap",
    ],
    responsible: "All stakeholders",
    dependencies: "OCC non-objection received",
    costRange: "$200K - $500K annually",
    progress: 0,
  },
];

const READINESS_DOMAINS: { domain: string; items: { id: string; requirement: string }[] }[] = [
  {
    domain: "Trust & Fiduciary Operations",
    items: [
      { id: "r-tf-1", requirement: "Fiduciary duty policies documented and board-approved" },
      { id: "r-tf-2", requirement: "Client asset segregation procedures implemented" },
      { id: "r-tf-3", requirement: "Fee structure compliant with 12 CFR Part 9" },
      { id: "r-tf-4", requirement: "Annual fiduciary audit plan established" },
      { id: "r-tf-5", requirement: "Conflicts of interest policy in place" },
    ],
  },
  {
    domain: "BSA/AML & Sanctions",
    items: [
      { id: "r-bsa-1", requirement: "Enhanced CDD procedures for crypto clients documented" },
      { id: "r-bsa-2", requirement: "On-chain transaction monitoring system operational" },
      { id: "r-bsa-3", requirement: "SAR filing procedures established for crypto activities" },
      { id: "r-bsa-4", requirement: "OFAC screening covers wallet addresses and counterparties" },
      { id: "r-bsa-5", requirement: "Travel Rule compliance mechanism implemented" },
      { id: "r-bsa-6", requirement: "Independent BSA testing scheduled" },
    ],
  },
  {
    domain: "Key Management & Cryptography",
    items: [
      { id: "r-km-1", requirement: "Key generation ceremony procedures documented" },
      { id: "r-km-2", requirement: "HSM infrastructure deployed and configured" },
      { id: "r-km-3", requirement: "MPC or multi-sig governance framework established" },
      { id: "r-km-4", requirement: "Key disaster recovery plan tested" },
      { id: "r-km-5", requirement: "Air-gapped signing procedures documented" },
      { id: "r-km-6", requirement: "Key rotation schedule defined and implemented" },
    ],
  },
  {
    domain: "Safety & Soundness",
    items: [
      { id: "r-ss-1", requirement: "Capital adequacy analysis completed for digital assets" },
      { id: "r-ss-2", requirement: "Operational risk assessment documented" },
      { id: "r-ss-3", requirement: "BCP/DR plan includes digital asset custody scenarios" },
      { id: "r-ss-4", requirement: "Insurance coverage reviewed and adequate" },
      { id: "r-ss-5", requirement: "Concentration risk limits established" },
    ],
  },
  {
    domain: "OCC Heightened Standards",
    items: [
      { id: "r-hs-1", requirement: "Risk governance framework covers digital assets" },
      { id: "r-hs-2", requirement: "Front-line accountability matrix documented" },
      { id: "r-hs-3", requirement: "Independent risk management function established" },
      {
        id: "r-hs-4",
        requirement: "Board-approved risk appetite statement includes digital assets",
      },
    ],
  },
  {
    domain: "Third-Party Risk",
    items: [
      { id: "r-tp-1", requirement: "Sub-custodian due diligence completed" },
      { id: "r-tp-2", requirement: "MPC/technology provider assessments current" },
      { id: "r-tp-3", requirement: "Vendor ongoing monitoring program active" },
      { id: "r-tp-4", requirement: "Concentration risk in vendors evaluated" },
    ],
  },
  {
    domain: "IT & Cybersecurity",
    items: [
      { id: "r-it-1", requirement: "Blockchain node infrastructure secured and hardened" },
      { id: "r-it-2", requirement: "Wallet infrastructure security controls implemented" },
      { id: "r-it-3", requirement: "Penetration testing completed on custody systems" },
      { id: "r-it-4", requirement: "Crypto-specific incident response plan tested" },
      { id: "r-it-5", requirement: "Network segmentation isolates custody systems" },
    ],
  },
  {
    domain: "Consumer Protection",
    items: [
      { id: "r-cp-1", requirement: "Customer disclosure package complete" },
      { id: "r-cp-2", requirement: "Fee transparency requirements met" },
      { id: "r-cp-3", requirement: "Risk disclosures cover digital asset specifics" },
      { id: "r-cp-4", requirement: "Complaint handling procedures established" },
    ],
  },
];

function PriorityBadge({ priority }: { priority: Priority }) {
  const config = {
    critical: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    high: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    medium: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  };
  return (
    <Badge
      variant="outline"
      className={`${config[priority]} text-xs`}
      data-testid={`badge-priority-${priority}`}
    >
      {" "}
      {priority}
    </Badge>
  );
}

function RaciCell({ value }: { value: string }) {
  const colors: Record<string, string> = {
    R: "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold",
    A: "bg-red-500/10 text-red-600 dark:text-red-400 font-semibold",
    C: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    I: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs ${colors[value] || ""}`}
    >
      {" "}
      {value}
    </span>
  );
}

export default function OccCryptoCustodyAuditProgram() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const readinessStats = useMemo(() => {
    const domainStats = READINESS_DOMAINS.map((domain) => {
      const total = domain.items.length;
      const checked = domain.items.filter((item) => checkedItems[item.id]).length;
      const percentage = total > 0 ? Math.round((checked / total) * 100) : 0;
      return { domain: domain.domain, total, checked, percentage };
    });
    const totalItems = domainStats.reduce((sum, d) => sum + d.total, 0);
    const totalChecked = domainStats.reduce((sum, d) => sum + d.checked, 0);
    const overallPercentage = totalItems > 0 ? Math.round((totalChecked / totalItems) * 100) : 0;
    return { domainStats, overallPercentage };
  }, [checkedItems]);

  const examDomains = useMemo(() => {
    const domains: Record<string, ExamProcedure[]> = {};
    EXAM_PROCEDURES.forEach((proc) => {
      if (!domains[proc.domain]) domains[proc.domain] = [];
      domains[proc.domain].push(proc);
    });
    return domains;
  }, []);

  const {
    data: examEvidence = [],
    isLoading: examLoading,
    isError: examError,
  } = useQuery<any[]>({
    queryKey: ["/api/occ/examination-evidence"],
  });
  const { data: examStats } = useQuery<any>({
    queryKey: ["/api/occ/examination-evidence/stats"],
  });
  const {
    data: supervisoryActions = [],
    isLoading: supervisoryLoading,
    isError: supervisoryError,
  } = useQuery<any[]>({
    queryKey: ["/api/occ/supervisory-actions"],
  });
  const { data: supervisoryStats } = useQuery<any>({
    queryKey: ["/api/occ/supervisory-actions/stats"],
  });
  const {
    data: ilCompliance = [],
    isLoading: ilLoading,
    isError: ilError,
  } = useQuery<any[]>({
    queryKey: ["/api/occ/il-compliance"],
  });
  const { data: ilStats } = useQuery<any>({
    queryKey: ["/api/occ/il-compliance/stats"],
  });

  const getExamStatusVariant = (status: string) => {
    const s = status?.toLowerCase().replace(/\s/g, "_");
    if (["completed", "closed", "active", "approved"].includes(s)) return "default";
    if (["in_progress", "open", "under_review"].includes(s)) return "secondary";
    if (["critical", "escalated"].includes(s)) return "destructive";
    return "outline";
  };

  const getSeverityVariant = (
    severity: string,
  ): "destructive" | "default" | "secondary" | "outline" => {
    const s = severity?.toLowerCase();
    if (s === "critical") return "destructive";
    if (s === "high") return "default";
    if (s === "medium") return "secondary";
    return "outline";
  };

  const getStatusColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-600 dark:text-green-400";
    if (percentage >= 40) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 70) return "[&>div]:bg-green-500";
    if (percentage >= 40) return "[&>div]:bg-yellow-500";
    return "[&>div]:bg-red-500";
  };

  return (
    <div
      className="min-h-screen p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6"
      data-testid="page-occ-crypto-custody-audit"
    >
      {" "}
      <div className="space-y-4">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-back"
            asChild
            aria-label="Go back"
          >
            <Link href="/">
              {" "}
              <ArrowLeft className="h-5 w-5" />{" "}
            </Link>
          </Button>{" "}
          <div>
            {" "}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {" "}
              <Badge
                variant="outline"
                className="bg-teal-500/10 text-teal-500 border-teal-500/20"
                data-testid="badge-program-label"
              >
                {" "}
                OCC Compliance Program
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-teal-500/10 text-teal-500 border-teal-500/20"
                data-testid="badge-version"
              >
                {" "}
                2026
              </Badge>{" "}
            </div>{" "}
            <h1
              className="text-2xl md:text-4xl font-bold tracking-tight"
              data-testid="text-page-title"
            >
              {" "}
              OCC Crypto Custody Audit Program
            </h1>{" "}
            <p
              className="text-muted-foreground max-w-3xl text-lg"
              data-testid="text-page-description"
            >
              examination readiness program
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center gap-3">
          {" "}
          <Button variant="outline" size="sm" data-testid="button-see-pricing" asChild>
            <Link href="/pricing">
              {" "}
              See Full Pricing <ArrowRight className="h-3 w-3 ml-1" />{" "}
            </Link>
          </Button>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-4">
          {" "}
          <Card className="flex-1 min-w-[140px]" data-testid="card-stat-frameworks">
            {" "}
            <CardContent className="p-4 text-center">
              {" "}
              <div className="text-2xl font-bold" data-testid="text-stat-frameworks">
                6
              </div>{" "}
              <div className="text-xs text-muted-foreground">OCC Frameworks</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="flex-1 min-w-[140px]" data-testid="card-stat-controls">
            {" "}
            <CardContent className="p-4 text-center">
              {" "}
              <div className="text-2xl font-bold" data-testid="text-stat-controls">
                127
              </div>{" "}
              <div className="text-xs text-muted-foreground">Controls Mapped</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="flex-1 min-w-[140px]" data-testid="card-stat-domains">
            {" "}
            <CardContent className="p-4 text-center">
              {" "}
              <div className="text-2xl font-bold" data-testid="text-stat-domains">
                8
              </div>{" "}
              <div className="text-xs text-muted-foreground">Exam Domains</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="flex-1 min-w-[140px]" data-testid="card-stat-procedures">
            {" "}
            <CardContent className="p-4 text-center">
              {" "}
              <div className="text-2xl font-bold" data-testid="text-stat-procedures">
                {EXAM_PROCEDURES.length}
              </div>{" "}
              <div className="text-xs text-muted-foreground">Procedures</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
      {/* Pricing & Engagement Options */}
      <Card
        className="border-indigo-500/20 bg-gradient-to-r from-indigo-500/5 to-transparent"
        data-testid="card-pricing-engagement"
      >
        {" "}
        <CardContent className="p-6 md:p-8">
          {" "}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {" "}
            <DollarSign className="h-5 w-5 text-indigo-500" />{" "}
            <h2 className="text-xl font-bold">Engagement Options</h2>{" "}
          </div>{" "}
          <p className="text-sm text-muted-foreground mb-6 max-w-2xl">
            From initial readiness assessment to full
          </p>{" "}
          <div className="grid md:grid-cols-3 gap-4">
            {" "}
            {/* Assessment Tier */}
            <div
              className="p-5 rounded-lg border bg-card space-y-3"
              data-testid="card-tier-assessment"
            >
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <Badge variant="outline" className="text-xs">
                  Explore
                </Badge>{" "}
                <span className="text-xs text-muted-foreground">One-time</span>{" "}
              </div>{" "}
              <div>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-price-assessment">
                  $35,000
                </div>{" "}
                <div className="text-xs text-muted-foreground">90-day access</div>{" "}
              </div>{" "}
              <h3 className="font-semibold">Readiness Assessment</h3>{" "}
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Gap analysis across all 127 controls
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Board-ready PDF assessment report
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Domain-by-domain readiness scoring
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  OCC Interpretive Letter mapping
                </li>{" "}
              </ul>{" "}
              <Button
                variant="outline"
                className="w-full mt-2"
                data-testid="button-tier-assessment"
                asChild
              >
                <Link href="/consultation?tier=occ-assessment">
                  {" "}
                  Start Assessment <ArrowRight className="h-4 w-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
            {/* Standalone Program Tier */}
            <div
              className="p-5 rounded-lg border-2 border-indigo-500/40 bg-card space-y-3 relative"
              data-testid="card-tier-standalone"
            >
              {" "}
              <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white border-0">
                Recommended
              </Badge>{" "}
              <div className="flex items-center justify-between gap-2 pt-1">
                {" "}
                <Badge variant="outline" className="text-xs">
                  Full Program
                </Badge>{" "}
                <span className="text-xs text-muted-foreground">Annual</span>{" "}
              </div>{" "}
              <div>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-price-standalone">
                  $175,000
                </div>{" "}
                <div className="text-xs text-muted-foreground">per year</div>{" "}
              </div>{" "}
              <h3 className="font-semibold">Standalone Program</h3>{" "}
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Evidence tracking & remediation workflows
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Policy templates for all 8 domains
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Examiner evidence package export (PDF)
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Quarterly board reporting packages
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />5 examiner
                  portal seats (read-only)
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  25 users, CSV/Excel/API export
                </li>{" "}
              </ul>{" "}
              <Button
                className="w-full mt-2 bg-indigo-600 text-white border-0"
                data-testid="button-tier-standalone"
                asChild
              >
                <Link href="/consultation?tier=occ-standalone">
                  {" "}
                  Contact Sales <ArrowRight className="h-4 w-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
            {/* Enterprise Add-on Tier */}
            <div className="p-5 rounded-lg border bg-card space-y-3" data-testid="card-tier-addon">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <Badge variant="outline" className="text-xs">
                  Add-on
                </Badge>{" "}
                <span className="text-xs text-muted-foreground">Annual</span>{" "}
              </div>{" "}
              <div>
                {" "}
                <div className="text-2xl font-bold" data-testid="text-price-addon">
                  +$85,000
                </div>{" "}
                <div className="text-xs text-muted-foreground">
                  on Enterprise ($96K/yr base)
                </div>{" "}
              </div>{" "}
              <h3 className="font-semibold">Enterprise + OCC</h3>{" "}
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Full Halogate Enterprise platform
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  OCC program + 75 other frameworks
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Cross-framework control mapping
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  API for GRC integration (Archer, ServiceNow)
                </li>{" "}
                <li className="flex items-start gap-1.5">
                  <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-indigo-500" />
                  Multi-entity bank holding support
                </li>{" "}
              </ul>{" "}
              <Button
                variant="outline"
                className="w-full mt-2"
                data-testid="button-tier-addon"
                asChild
              >
                <Link href="/consultation?tier=occ-addon">
                  {" "}
                  Contact Sales <ArrowRight className="h-4 w-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <p className="text-xs text-muted-foreground text-center mt-4">
            Most banks start with the Assessment to
          </p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Tabs defaultValue="overview" data-testid="tabs-main">
        {" "}
        <TabsList className="flex flex-wrap h-auto gap-1" data-testid="tabs-list">
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            {" "}
            <BookOpen className="h-4 w-4 mr-1.5" /> Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="governance" data-testid="tab-governance">
            {" "}
            <Users className="h-4 w-4 mr-1.5" /> Governance
          </TabsTrigger>{" "}
          <TabsTrigger value="staffing" data-testid="tab-staffing">
            {" "}
            <UserCheck className="h-4 w-4 mr-1.5" /> Staffing
          </TabsTrigger>{" "}
          <TabsTrigger value="procedures" data-testid="tab-procedures">
            {" "}
            <ClipboardList className="h-4 w-4 mr-1.5" /> Procedures
          </TabsTrigger>{" "}
          <TabsTrigger value="controls" data-testid="tab-controls">
            {" "}
            <Shield className="h-4 w-4 mr-1.5" /> Controls
          </TabsTrigger>{" "}
          <TabsTrigger value="evidence" data-testid="tab-evidence">
            {" "}
            <FolderOpen className="h-4 w-4 mr-1.5" /> Evidence
          </TabsTrigger>{" "}
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            {" "}
            <Calendar className="h-4 w-4 mr-1.5" /> Timeline
          </TabsTrigger>{" "}
          <TabsTrigger value="readiness" data-testid="tab-readiness">
            {" "}
            <Target className="h-4 w-4 mr-1.5" /> Readiness
          </TabsTrigger>{" "}
          <TabsTrigger value="examinations" data-testid="tab-examinations">
            {" "}
            <FileCheck className="w-4 h-4 mr-1" /> Examinations
          </TabsTrigger>{" "}
          <TabsTrigger value="supervisory" data-testid="tab-supervisory">
            {" "}
            <AlertCircle className="w-4 h-4 mr-1" /> Supervisory Actions
          </TabsTrigger>{" "}
          <TabsTrigger value="il-compliance" data-testid="tab-il-compliance">
            {" "}
            <BookOpen className="w-4 h-4 mr-1" /> IL Compliance
          </TabsTrigger>{" "}
        </TabsList>{" "}
        {/* TAB 1: Program Overview */}
        <TabsContent value="overview" className="space-y-6 mt-6" data-testid="content-overview">
          {" "}
          <Card data-testid="card-scope">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-teal-500" /> Program Scope
              </CardTitle>{" "}
              <CardDescription>What this audit program covers</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <p className="text-sm text-muted-foreground">
                The OCC Crypto Custody Audit Program provides
              </p>{" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                <Card data-testid="card-objective-readiness">
                  {" "}
                  <CardContent className="p-4 space-y-2">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <ShieldCheck className="h-5 w-5 text-teal-500" />{" "}
                      <span className="font-medium text-sm">Examination Readiness</span>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">Prepare for OCC safety</p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-objective-compliance">
                  {" "}
                  <CardContent className="p-4 space-y-2">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <MonitorCheck className="h-5 w-5 text-teal-500" />{" "}
                      <span className="font-medium text-sm">Continuous Compliance</span>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">
                      Establish ongoing monitoring
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-objective-evidence">
                  {" "}
                  <CardContent className="p-4 space-y-2">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <FileCheck className="h-5 w-5 text-teal-500" />{" "}
                      <span className="font-medium text-sm">Evidence Defensibility</span>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">
                      Create tamper-evident, cryptographically anchored evidence that
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-scope-delineation">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Scale className="h-5 w-5 text-teal-500" /> Scope & Responsibilities
              </CardTitle>{" "}
              <CardDescription>What the platform delivers vs</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid md:grid-cols-2 gap-6">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    {" "}
                    <CheckCircle className="h-4 w-4 text-teal-500" /> What Halogate Provides
                  </h4>{" "}
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    {" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>
                        Examination readiness framework with 127 controls mapped to OCC guidance
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>Policy and procedure templates for all 8 examination domains</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>
                        Automated gap analysis, readiness scoring, and board-ready reporting
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>
                        Evidence collection workflows and examiner-ready export packages
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>Regulatory change monitoring as OCC guidance evolves</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>Remediation workflow and task tracking with RACI assignment</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>
                        Staffing models, committee structures, and governance templates
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" />{" "}
                      <span>Read-only examiner portal for controlled evidence sharing</span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="space-y-3">
                  {" "}
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-muted-foreground" /> What Your Institution Owns
                  </h4>{" "}
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    {" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>
                        Legal counsel and regulatory opinions (we are not a law firm)
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>Custody technology and infrastructure implementation</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>OCC charter applications and regulatory filings</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>Internal audit execution and attestation</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>Hiring and staffing decisions for compliance roles</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>Board and committee approvals and governance decisions</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>Third-party vendor selection for custody services</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <XCircle className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />{" "}
                      <span>
                        Examination conduct itself (we prepare you, the OCC examines you)
                      </span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              <div className="mt-4 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                {" "}
                <span className="font-medium">In short:</span> Halogate is your examination
                readiness platform, not your examiner, lawyer, or custodian. We give you the
                framework, templates, workflows, and evidence infrastructure. Your institution makes
                the decisions, implements the technology, and runs the operations.
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-interpretive-letters">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5 text-teal-500" /> OCC Interpretive Letters
              </CardTitle>{" "}
              <CardDescription>Applicable regulatory guidance</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Accordion type="multiple" data-testid="accordion-letters">
                {" "}
                {INTERPRETIVE_LETTERS.map((letter) => (
                  <AccordionItem
                    key={letter.id}
                    value={letter.id}
                    data-testid={`accordion-item-${letter.id.replace(/\s/g, "-")}`}
                  >
                    {" "}
                    <AccordionTrigger
                      data-testid={`accordion-trigger-${letter.id.replace(/\s/g, "-")}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3 text-left">
                        {" "}
                        <Badge
                          variant="outline"
                          className="bg-teal-500/10 text-teal-500 border-teal-500/20 shrink-0"
                        >
                          {" "}
                          {letter.id}
                        </Badge>{" "}
                        <span className="text-sm font-medium">{letter.title}</span>{" "}
                        <Badge variant="outline" className="text-xs shrink-0">
                          {letter.year}
                        </Badge>{" "}
                      </div>
                    </AccordionTrigger>{" "}
                    <AccordionContent>
                      {" "}
                      <p className="text-sm text-muted-foreground pl-2">
                        {letter.description}
                      </p>{" "}
                    </AccordionContent>{" "}
                  </AccordionItem>
                ))}
              </Accordion>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-institution-types">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5 text-teal-500" /> Eligible Institution Types
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {" "}
                {INSTITUTION_TYPES.map((inst) => (
                  <div
                    key={inst.name}
                    className="flex items-start gap-3 p-3 rounded-md border"
                    data-testid={`text-institution-${inst.name.replace(/\s/g, "-")}`}
                  >
                    {" "}
                    <Landmark className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-sm">{inst.name}</div>{" "}
                      <div className="text-xs text-muted-foreground">{inst.description}</div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-regulatory-references">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Scale className="h-5 w-5 text-teal-500" /> Key Regulatory References
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3">
              {" "}
              {[
                {
                  ref: "OCC Comptroller's Handbook - Trust Operations",
                  desc: "guidance on fiduciary activities and trust department oversight",
                },
                {
                  ref: "OCC Comptroller's Handbook - Asset Management",
                  desc: "Custody and safekeeping examination procedures",
                },
                {
                  ref: "OCC Comptroller's Handbook - Information Technology",
                  desc: "IT risk management and cybersecurity standards",
                },
                {
                  ref: "12 CFR Part 9 - Fiduciary Activities",
                  desc: "Federal regulations governing trust activities of national banks",
                },
                {
                  ref: "12 CFR Part 30 Appendix D - Heightened Standards",
                  desc: "Risk governance standards for large institutions",
                },
                {
                  ref: "NIST SP 800-57 - Key Management",
                  desc: "Recommendations for cryptographic key management",
                },
              ].map((item) => (
                <div key={item.ref} className="flex items-start gap-2 text-sm">
                  {" "}
                  <BookOpen className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />{" "}
                  <div>
                    {" "}
                    <span className="font-medium">{item.ref}</span>{" "}
                    <span className="text-muted-foreground"> -- {item.desc}</span>{" "}
                  </div>{" "}
                </div>
              ))}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-risk-appetite">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-teal-500" /> Risk Appetite Statement Template
              </CardTitle>{" "}
              <CardDescription>Board-approved risk appetite language</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="p-4 rounded-md border bg-muted/30 text-sm italic text-muted-foreground leading-relaxed">
                {" "}
                "[Institution Name] maintains a [conservative/moderate] risk appetite for digital
                asset custody activities. The institution will only custody digital assets that have
                been individually approved through the Digital Asset Committee's asset listing
                process and that are supported by adequate regulatory clarity. The institution
                accepts operational, technology, and compliance risks associated with digital asset
                custody only when such risks are within established limits, supported by appropriate
                controls, and approved by the Board of Directors. The institution will not engage in
                proprietary trading of digital assets or provide leveraged custody services."
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 2: Governance & Stakeholders */}
        <TabsContent value="governance" className="space-y-6 mt-6" data-testid="content-governance">
          {" "}
          <Card data-testid="card-board-responsibilities">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Landmark className="h-5 w-5 text-teal-500" /> Board of Directors Responsibilities
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3">
              {" "}
              {[
                {
                  title: "Fiduciary Oversight",
                  desc: "Approve and oversee the institution's fiduciary duty obligations for digital asset custody, with 12 CFR Part 9.",
                },
                {
                  title: "Risk Appetite Approval",
                  desc: "Review and approve the risk appetite statement for digital asset activities at least annually and upon material changes.",
                },
                {
                  title: "Quarterly Reporting",
                  desc: "Receive and review quarterly reports from the Digital Asset Committee on program status, risk metrics, and regulatory developments.",
                },
                {
                  title: "Board Resolutions",
                  desc: "Adopt formal resolutions authorizing digital asset custody activities before program launch and for material changes.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 p-3 rounded-md border">
                  {" "}
                  <CheckCircle className="h-4 w-4 text-teal-500 mt-0.5 shrink-0" />{" "}
                  <div>
                    {" "}
                    <div className="font-medium text-sm">{item.title}</div>{" "}
                    <div className="text-xs text-muted-foreground">{item.desc}</div>{" "}
                  </div>{" "}
                </div>
              ))}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-digital-asset-committee">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5 text-teal-500" /> Digital Asset Committee
              </CardTitle>{" "}
              <CardDescription>New governance body banks must establish</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium">Charter Requirements</h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Define scope of authority
                      over digital asset activities
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Establish decision-making
                      authority and escalation thresholds
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Document reporting
                      obligations to the Board
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Define quorum requirements
                      and voting procedures
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium">Required Membership</h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> CCO (Chair or Co-Chair)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> CRO
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> CISO
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> CTO
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> BSA/AML Officer
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Trust Department Head
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Legal Counsel
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap gap-3 pt-2">
                {" "}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {" "}
                  <Clock className="h-3 w-3" /> Meeting Cadence: Monthly minimum
                </div>{" "}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {" "}
                  <FileText className="h-3 w-3" /> Reporting: Quarterly to Board
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-raci-matrix">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ClipboardList className="h-5 w-5 text-teal-500" /> RACI Matrix by Audit Domain
              </CardTitle>{" "}
              <CardDescription>R = Responsible, A = Accountable, C =</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="overflow-x-auto">
                {" "}
                <Table data-testid="table-raci">
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead className="min-w-[200px]">Role</TableHead>{" "}
                      {RACI_DOMAINS.map((d) => (
                        <TableHead key={d} className="text-center text-xs min-w-[80px]">
                          {d}
                        </TableHead>
                      ))}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {STAKEHOLDER_ROLES.map((s) => (
                      <TableRow
                        key={s.role}
                        data-testid={`row-raci-${s.role.split("(")[0].trim().replace(/\s/g, "-")}`}
                      >
                        {" "}
                        <TableCell className="text-xs font-medium">{s.role}</TableCell>{" "}
                        {s.raci.map((value, i) => (
                          <TableCell key={i} className="text-center">
                            {" "}
                            <RaciCell value={value} />{" "}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-governance-calendar">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5 text-teal-500" /> Governance Calendar
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {" "}
                <div className="p-4 rounded-md border space-y-2">
                  {" "}
                  <div className="font-medium text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-teal-500" /> Quarterly
                  </div>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li>Board of Directors report on digital asset program</li>{" "}
                    <li>Risk appetite statement review</li> <li>Capital adequacy assessment</li>{" "}
                    <li>Concentration risk review</li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border space-y-2">
                  {" "}
                  <div className="font-medium text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-teal-500" /> Monthly
                  </div>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li>Digital Asset Committee meeting</li> <li>BSA/AML monitoring summary</li>{" "}
                    <li>Key management status review</li> <li>Vendor performance review</li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="p-4 rounded-md border space-y-2">
                  {" "}
                  <div className="font-medium text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-teal-500" /> Weekly
                  </div>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li>Operational status review</li> <li>Incident and alert review</li>{" "}
                    <li>Transaction monitoring alert triage</li> <li>Open issue tracking</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-escalation-matrix">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertCircle className="h-5 w-5 text-teal-500" /> Escalation Matrix
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Table data-testid="table-escalation">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Severity</TableHead> <TableHead>Timeframe</TableHead>{" "}
                    <TableHead>Escalate To</TableHead> <TableHead>Examples</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {ESCALATION_LEVELS.map((level) => (
                    <TableRow key={level.severity} data-testid={`row-escalation-${level.severity}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={
                            level.severity === "Critical"
                              ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"
                              : level.severity === "High"
                                ? "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20"
                                : level.severity === "Medium"
                                  ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"
                                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          }
                        >
                          {level.severity}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="text-sm">{level.timeframe}</TableCell>{" "}
                      <TableCell className="text-sm font-medium">{level.escalateTo}</TableCell>{" "}
                      <TableCell className="text-xs text-muted-foreground">
                        {level.examples}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-board-resolutions">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5 text-teal-500" /> Required Board Resolutions
              </CardTitle>{" "}
              <CardDescription>Resolutions needed before program launch</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-2">
                {" "}
                {[
                  "Resolution authorizing digital asset custody activities",
                  "Resolution establishing the Digital Asset Committee with charter",
                  "Resolution approving the risk appetite statement for digital assets",
                  "Resolution approving initial staffing plan and budget allocation",
                  "Resolution approving engagement with OCC for pre-filing consultation",
                  "Resolution approving third-party vendor contracts for custody technology",
                ].map((res, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 text-sm">
                    {" "}
                    <div className="w-6 h-6 rounded-md bg-teal-500/10 flex items-center justify-center text-xs text-teal-500 font-medium shrink-0">
                      {i + 1}
                    </div>{" "}
                    <span>{res}</span>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 3: Personnel & Staffing */}
        <TabsContent value="staffing" className="space-y-6 mt-6" data-testid="content-staffing">
          {" "}
          {STAFFING_TIERS.map((tier) => (
            <Card key={tier.tier} data-testid={`card-staffing-${tier.tier.replace(/\s/g, "-")}`}>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Users className="h-5 w-5 text-teal-500" /> {tier.tier}
                </CardTitle>{" "}
                <CardDescription>
                  {tier.assetRange} -- Team of {tier.teamSize}
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Table data-testid={`table-staffing-${tier.tier.replace(/\s/g, "-")}`}>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Role</TableHead>{" "}
                      <TableHead className="text-center">Count</TableHead>{" "}
                      <TableHead>Description</TableHead> <TableHead>Certifications</TableHead>{" "}
                      <TableHead>Salary Range</TableHead>{" "}
                      <TableHead className="text-center">Required</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {tier.roles.map((role) => (
                      <TableRow
                        key={role.title}
                        data-testid={`row-role-${role.title.replace(/\s/g, "-")}`}
                      >
                        {" "}
                        <TableCell className="font-medium text-sm">{role.title}</TableCell>{" "}
                        <TableCell className="text-center text-sm">{role.count}</TableCell>{" "}
                        <TableCell className="text-xs text-muted-foreground max-w-[200px]">
                          {role.description}
                        </TableCell>{" "}
                        <TableCell className="text-xs text-muted-foreground">
                          {role.certifications}
                        </TableCell>{" "}
                        <TableCell className="text-sm whitespace-nowrap">
                          {role.salaryRange}
                        </TableCell>{" "}
                        <TableCell className="text-center">
                          {" "}
                          {role.required ? (
                            <Badge
                              variant="outline"
                              className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs"
                            >
                              Required
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              Optional
                            </Badge>
                          )}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </CardContent>{" "}
            </Card>
          ))}
          <Card data-testid="card-training-requirements">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <GraduationCap className="h-5 w-5 text-teal-500" /> Training Requirements
              </CardTitle>{" "}
              <CardDescription>
                Ongoing education and certification maintenance
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium">Required Training (All Staff)</h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Blockchain fundamentals and
                      digital asset taxonomy (Annual)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> OCC regulatory requirements
                      for crypto custody (Annual)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> BSA/AML compliance for
                      digital assets (Annual)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Information security
                      awareness - crypto focus (Quarterly)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Incident response and
                      escalation procedures (Semi-annually)
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium">Role-Specific Training</h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Key ceremony procedures and
                      HSM operations (Key Management staff)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Blockchain analytics and
                      chain analysis (BSA/AML staff)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Smart contract security
                      fundamentals (Technical staff)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Regulatory examination
                      preparation (Compliance staff)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Fiduciary duties in digital
                      asset context (Trust staff)
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-outsourcing">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Briefcase className="h-5 w-5 text-teal-500" /> Outsourcing Considerations
              </CardTitle>{" "}
              <CardDescription>What can be outsourced vs</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    {" "}
                    <Lock className="h-4 w-4 text-red-500" /> Must Be In-House
                  </h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Fiduciary
                      decision-making{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> BSA/AML Officer role and
                      SAR filing decisions
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Board and committee
                      governance
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Key management policy and
                      ceremony oversight
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Risk appetite and strategic
                      decisions
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Regulatory reporting and
                      OCC communications
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    {" "}
                    <ExternalLink className="h-4 w-4 text-green-500" /> Can Be Outsourced
                  </h4>{" "}
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Blockchain analytics and
                      transaction monitoring tools
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Penetration testing and
                      security assessments
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> External audit and SOC 2
                      examination
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Custody technology
                      infrastructure (with proper oversight)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Legal advisory (specialized
                      crypto counsel)
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-3 w-3 mt-0.5 shrink-0" /> Training program delivery
                    </li>{" "}
                  </ul>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 4: Examination Procedures */}
        <TabsContent value="procedures" className="space-y-6 mt-6" data-testid="content-procedures">
          {" "}
          <Card data-testid="card-procedures-summary">
            {" "}
            <CardContent className="p-4">
              {" "}
              <div className="flex flex-wrap items-center gap-4">
                {" "}
                <div className="text-sm">
                  {" "}
                  <span className="font-medium">{EXAM_PROCEDURES.length} procedures</span>{" "}
                  <span className="text-muted-foreground"> across </span>{" "}
                  <span className="font-medium">
                    {Object.keys(examDomains).length} domains
                  </span>{" "}
                </div>{" "}
                <div className="flex flex-wrap gap-2">
                  {" "}
                  <Badge
                    variant="outline"
                    className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 text-xs"
                  >
                    {" "}
                    {EXAM_PROCEDURES.filter((p) => p.priority === "critical").length} Critical
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20 text-xs"
                  >
                    {" "}
                    {EXAM_PROCEDURES.filter((p) => p.priority === "high").length} High
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20 text-xs"
                  >
                    {" "}
                    {EXAM_PROCEDURES.filter((p) => p.priority === "medium").length} Medium
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Accordion type="multiple" data-testid="accordion-procedures">
            {" "}
            {Object.entries(examDomains).map(([domain, procedures]) => (
              <AccordionItem
                key={domain}
                value={domain}
                data-testid={`accordion-domain-${domain.replace(/\s/g, "-")}`}
              >
                {" "}
                <AccordionTrigger
                  data-testid={`accordion-trigger-domain-${domain.replace(/\s/g, "-")}`}
                >
                  {" "}
                  <div className="flex items-center gap-3 text-left">
                    {" "}
                    <Badge
                      variant="outline"
                      className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs shrink-0"
                    >
                      {" "}
                      {procedures.length}
                    </Badge>{" "}
                    <span className="text-sm font-medium">{domain}</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent className="space-y-3 pt-2">
                  {" "}
                  {procedures.map((proc) => (
                    <Card key={proc.id} data-testid={`card-procedure-${proc.id}`}>
                      {" "}
                      <CardContent className="p-4 space-y-3">
                        {" "}
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge variant="outline" className="text-xs font-mono">
                              {proc.id}
                            </Badge>{" "}
                            <span className="text-sm font-medium">{proc.title}</span>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <PriorityBadge priority={proc.priority} />{" "}
                            <Badge variant="outline" className="text-xs">
                              {proc.frequency}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground">{proc.description}</p>{" "}
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          {" "}
                          <span className="flex items-center gap-1">
                            <Scale className="h-3 w-3" /> {proc.occReference}
                          </span>{" "}
                          <span className="flex items-center gap-1">
                            <UserCheck className="h-3 w-3" /> {proc.responsibleRole}
                          </span>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="text-xs font-medium mb-1">Evidence Required:</div>{" "}
                          <div className="flex flex-wrap gap-1">
                            {" "}
                            {proc.evidenceRequired.map((ev) => (
                              <Badge key={ev} variant="outline" className="text-xs">
                                {ev}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>
                  ))}
                </AccordionContent>{" "}
              </AccordionItem>
            ))}
          </Accordion>{" "}
        </TabsContent>{" "}
        {/* TAB 5: Controls & Assessments */}
        <TabsContent value="controls" className="space-y-6 mt-6" data-testid="content-controls">
          {" "}
          <Card data-testid="card-controls-summary">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5 text-teal-500" /> OCC Control Frameworks
              </CardTitle>{" "}
              <CardDescription>109 controls mapped</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {" "}
                {CONTROL_FRAMEWORKS.map((fw) => (
                  <Card key={fw.name} data-testid={`card-framework-${fw.name.replace(/\s/g, "-")}`}>
                    {" "}
                    <CardContent className="p-4 space-y-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-sm font-medium">{fw.name}</span>{" "}
                        <Badge variant="outline" className={`${fw.color} text-xs`}>
                          {fw.count}
                        </Badge>{" "}
                      </div>{" "}
                      <p className="text-xs text-muted-foreground">{fw.description}</p>{" "}
                    </CardContent>{" "}
                  </Card>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-cross-mapped">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Layers className="h-5 w-5 text-teal-500" /> Cross-Mapped Frameworks
              </CardTitle>{" "}
              <CardDescription>
                Additional frameworks integrated into the control
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3">
              {" "}
              <div className="flex flex-wrap gap-3">
                {" "}
                <div className="flex items-center gap-2 p-3 rounded-md border flex-1 min-w-[200px]">
                  {" "}
                  <Shield className="h-5 w-5 text-blue-500" />{" "}
                  <div>
                    {" "}
                    <div className="text-sm font-medium">BSA/AML</div>{" "}
                    <div className="text-xs text-muted-foreground">
                      Bank Secrecy Act and Anti-Money Laundering requirements
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center gap-2 p-3 rounded-md border flex-1 min-w-[200px]">
                  {" "}
                  <Server className="h-5 w-5 text-indigo-500" />{" "}
                  <div>
                    {" "}
                    <div className="text-sm font-medium">FFIEC IT Handbook</div>{" "}
                    <div className="text-xs text-muted-foreground">
                      Federal Financial Institutions Examination Council IT standards
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-assessment-status">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <TrendingUp className="h-5 w-5 text-teal-500" /> Assessment Status Tracking
              </CardTitle>{" "}
              <CardDescription>Control assessment lifecycle and gap analysis</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {" "}
                {[
                  { status: "Not Assessed", count: 42, color: "bg-muted text-muted-foreground" },
                  {
                    status: "In Progress",
                    count: 28,
                    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                  },
                  {
                    status: "Compliant",
                    count: 31,
                    color: "bg-green-500/10 text-green-600 dark:text-green-400",
                  },
                  {
                    status: "Non-Compliant",
                    count: 5,
                    color: "bg-red-500/10 text-red-600 dark:text-red-400",
                  },
                  { status: "N/A", count: 3, color: "bg-muted text-muted-foreground" },
                ].map((item) => (
                  <div
                    key={item.status}
                    className="text-center p-3 rounded-md border"
                    data-testid={`text-status-${item.status.replace(/\s/g, "-")}`}
                  >
                    {" "}
                    <div className="text-xl font-bold">{item.count}</div>{" "}
                    <Badge variant="outline" className={`${item.color} text-xs mt-1`}>
                      {item.status}
                    </Badge>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Button data-testid="link-controls-library" asChild>
                  <Link href="/controls-library">
                    {" "}
                    <ExternalLink className="h-4 w-4 mr-2" /> View Full Controls Library
                  </Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 6: Evidence & Artifacts */}
        <TabsContent value="evidence" className="space-y-6 mt-6" data-testid="content-evidence">
          {" "}
          <Card data-testid="card-evidence-summary">
            {" "}
            <CardContent className="p-4">
              {" "}
              <div className="flex flex-wrap items-center gap-4">
                {" "}
                <div className="text-sm">
                  {" "}
                  <span className="font-medium">
                    {" "}
                    {EVIDENCE_CATEGORIES.reduce((sum, cat) => sum + cat.artifacts.length, 0)}{" "}
                    evidence artifacts
                  </span>{" "}
                  <span className="text-muted-foreground"> across </span>{" "}
                  <span className="font-medium">{EVIDENCE_CATEGORIES.length} categories</span>{" "}
                </div>{" "}
                <Badge
                  variant="outline"
                  className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs"
                >
                  {" "}
                  {EVIDENCE_CATEGORIES.reduce(
                    (sum, cat) => sum + cat.artifacts.filter((a) => a.templateAvailable).length,
                    0,
                  )}{" "}
                  templates available
                </Badge>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Accordion type="multiple" data-testid="accordion-evidence">
            {" "}
            {EVIDENCE_CATEGORIES.map((cat) => (
              <AccordionItem
                key={cat.category}
                value={cat.category}
                data-testid={`accordion-evidence-${cat.category.replace(/\s/g, "-")}`}
              >
                {" "}
                <AccordionTrigger
                  data-testid={`accordion-trigger-evidence-${cat.category.replace(/\s/g, "-")}`}
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Badge
                      variant="outline"
                      className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs shrink-0"
                    >
                      {" "}
                      {cat.artifacts.length}
                    </Badge>{" "}
                    <span className="text-sm font-medium">{cat.category}</span>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent>
                  {" "}
                  <div className="overflow-x-auto">
                    {" "}
                    <Table data-testid={`table-evidence-${cat.category.replace(/\s/g, "-")}`}>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Document</TableHead> <TableHead>Format</TableHead>{" "}
                          <TableHead>Frequency</TableHead> <TableHead>Retention</TableHead>{" "}
                          <TableHead>Owner</TableHead>{" "}
                          <TableHead className="text-center">Template</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {cat.artifacts.map((artifact) => (
                          <TableRow
                            key={artifact.name}
                            data-testid={`row-artifact-${artifact.name.replace(/\s/g, "-")}`}
                          >
                            {" "}
                            <TableCell>
                              {" "}
                              <div className="text-sm font-medium">{artifact.name}</div>{" "}
                              <div className="text-xs text-muted-foreground max-w-[300px]">
                                {artifact.description}
                              </div>{" "}
                            </TableCell>{" "}
                            <TableCell className="text-xs">{artifact.format}</TableCell>{" "}
                            <TableCell className="text-xs">{artifact.frequency}</TableCell>{" "}
                            <TableCell className="text-xs">{artifact.retention}</TableCell>{" "}
                            <TableCell className="text-xs">{artifact.responsible}</TableCell>{" "}
                            <TableCell className="text-center">
                              {" "}
                              {artifact.templateAvailable ? (
                                <Badge
                                  variant="outline"
                                  className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20 text-xs"
                                >
                                  Available
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs text-muted-foreground">
                                  --
                                </Badge>
                              )}
                            </TableCell>{" "}
                          </TableRow>
                        ))}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>
            ))}
          </Accordion>{" "}
        </TabsContent>{" "}
        {/* TAB 7: Implementation Timeline */}
        <TabsContent value="timeline" className="space-y-6 mt-6" data-testid="content-timeline">
          {" "}
          <Card data-testid="card-timeline-overview">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5 text-teal-500" /> Implementation Timeline
              </CardTitle>{" "}
              <CardDescription>6-9 month phased implementation plan</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex flex-wrap gap-3">
                {" "}
                <div className="text-sm">
                  <span className="font-medium">6 phases</span>{" "}
                  <span className="text-muted-foreground">spanning</span>{" "}
                  <span className="font-medium">33+ weeks</span>
                </div>{" "}
                <div className="text-sm text-muted-foreground">
                  Estimated total investment:{" "}
                  <span className="font-medium text-foreground">$1.1M - $3.6M</span>
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {IMPLEMENTATION_PHASES.map((phase) => (
            <Card key={phase.phase} data-testid={`card-phase-${phase.phase}`}>
              {" "}
              <CardHeader>
                {" "}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {" "}
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {" "}
                    <div className="w-8 h-8 rounded-md bg-teal-500/10 flex items-center justify-center text-sm text-teal-500 font-bold shrink-0">
                      {" "}
                      {phase.phase}
                    </div>{" "}
                    {phase.name}
                  </CardTitle>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge
                      variant="outline"
                      className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs"
                    >
                      {phase.weeks}
                    </Badge>{" "}
                    <Badge variant="outline" className="text-xs">
                      {phase.costRange}
                    </Badge>{" "}
                  </div>{" "}
                </div>{" "}
                <CardDescription>{phase.description}</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <h4 className="text-sm font-medium">Milestones</h4>{" "}
                    <ul className="space-y-1">
                      {" "}
                      {phase.milestones.map((m) => (
                        <li
                          key={m}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          {" "}
                          <CheckCircle className="h-3 w-3 mt-0.5 shrink-0 text-teal-500" /> {m}
                        </li>
                      ))}
                    </ul>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <h4 className="text-sm font-medium">Key Deliverables</h4>{" "}
                    <ul className="space-y-1">
                      {" "}
                      {phase.deliverables.map((d) => (
                        <li
                          key={d}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          {" "}
                          <FileText className="h-3 w-3 mt-0.5 shrink-0" /> {d}
                        </li>
                      ))}
                    </ul>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                  {" "}
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {phase.responsible}
                  </span>{" "}
                  <span className="flex items-center gap-1">
                    <ArrowRight className="h-3 w-3" /> Dependencies: {phase.dependencies}
                  </span>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </TabsContent>{" "}
        {/* TAB 8: Readiness Assessment */}
        <TabsContent value="readiness" className="space-y-6 mt-6" data-testid="content-readiness">
          {" "}
          <Card data-testid="card-readiness-overall">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-teal-500" /> Overall Readiness Score
              </CardTitle>{" "}
              <CardDescription>
                Self-assessment across all 8 examination domains
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div
                  className={`text-4xl font-bold ${getStatusColor(readinessStats.overallPercentage)}`}
                  data-testid="text-readiness-score"
                >
                  {" "}
                  {readinessStats.overallPercentage}%
                </div>{" "}
                <div className="flex-1">
                  {" "}
                  <Progress
                    value={readinessStats.overallPercentage}
                    className={`h-3 ${getProgressColor(readinessStats.overallPercentage)}`}
                    data-testid="progress-overall-readiness"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap gap-3 text-xs">
                {" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-red-500" /> Below 40% - Not Ready
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-yellow-500" /> 40-70% - In Progress
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-green-500" /> Above 70% - Ready
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {" "}
            {readinessStats.domainStats.map((stat) => (
              <Card
                key={stat.domain}
                data-testid={`card-domain-readiness-${stat.domain.replace(/\s/g, "-")}`}
              >
                {" "}
                <CardContent className="p-4 space-y-2">
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <span className="text-xs font-medium truncate">{stat.domain}</span>{" "}
                    <span className={`text-sm font-bold ${getStatusColor(stat.percentage)}`}>
                      {" "}
                      {stat.percentage}%
                    </span>{" "}
                  </div>{" "}
                  <Progress
                    value={stat.percentage}
                    className={`h-2 ${getProgressColor(stat.percentage)}`}
                    data-testid={`progress-domain-${stat.domain.replace(/\s/g, "-")}`}
                  />{" "}
                  <div className="text-xs text-muted-foreground">
                    {stat.checked}/{stat.total} complete
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          <Accordion
            type="multiple"
            defaultValue={READINESS_DOMAINS.map((d) => d.domain)}
            data-testid="accordion-readiness"
          >
            {" "}
            {READINESS_DOMAINS.map((domain) => (
              <AccordionItem
                key={domain.domain}
                value={domain.domain}
                data-testid={`accordion-readiness-${domain.domain.replace(/\s/g, "-")}`}
              >
                {" "}
                <AccordionTrigger
                  data-testid={`accordion-trigger-readiness-${domain.domain.replace(/\s/g, "-")}`}
                >
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <span className="text-sm font-medium">{domain.domain}</span>{" "}
                    <Badge variant="outline" className="text-xs">
                      {" "}
                      {domain.items.filter((i) => checkedItems[i.id]).length}/{domain.items.length}
                    </Badge>{" "}
                  </div>
                </AccordionTrigger>{" "}
                <AccordionContent>
                  {" "}
                  <div className="space-y-2 pt-2">
                    {" "}
                    {domain.items.map((item) => (
                      <div key={item.id} className="flex items-start gap-3 p-2 rounded-md border">
                        {" "}
                        <Checkbox
                          id={item.id}
                          checked={!!checkedItems[item.id]}
                          onCheckedChange={() => toggleItem(item.id)}
                          data-testid={`checkbox-${item.id}`}
                        />{" "}
                        <label
                          htmlFor={item.id}
                          className={`text-sm cursor-pointer ${checkedItems[item.id] ? "line-through text-muted-foreground" : ""}`}
                          data-testid={`label-${item.id}`}
                        >
                          {" "}
                          {item.requirement}
                        </label>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </AccordionContent>{" "}
              </AccordionItem>
            ))}
          </Accordion>{" "}
          <Card className="border-indigo-500/20" data-testid="card-readiness-cta">
            {" "}
            <CardContent className="p-6 space-y-4">
              {" "}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <h3 className="text-lg font-semibold">Ready to close the compliance gap?</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    Start with a $35K Readiness Assessment or
                  </p>{" "}
                </div>{" "}
                <div className="flex flex-wrap gap-3">
                  {" "}
                  <Button variant="outline" data-testid="button-cta-assessment" asChild>
                    <Link href="/consultation?tier=occ-assessment"> Start Assessment</Link>
                  </Button>{" "}
                  <Button
                    className="bg-indigo-600 text-white border-0"
                    data-testid="button-cta-program"
                    asChild
                  >
                    <Link href="/consultation?tier=occ-standalone">
                      {" "}
                      Get the Full Program <ArrowRight className="h-4 w-4 ml-2" />{" "}
                    </Link>
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap gap-6 text-xs text-muted-foreground pt-3 border-t">
                {" "}
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3 w-3" /> Board-ready PDF exports
                </span>{" "}
                <span className="flex items-center gap-1.5">
                  <Eye className="h-3 w-3" /> Examiner portal access
                </span>{" "}
                <span className="flex items-center gap-1.5">
                  <FolderOpen className="h-3 w-3" /> CSV/Excel/API data export
                </span>{" "}
                <span className="flex items-center gap-1.5">
                  <Shield className="h-3 w-3" /> 7-year data retention
                </span>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 9: Examinations */}
        <TabsContent
          value="examinations"
          className="space-y-6 mt-6"
          data-testid="content-examinations"
        >
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {" "}
            <Card data-testid="card-exam-stat-total">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-exam-total-count">
                  {examStats?.totalExams ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Total Exams</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-exam-stat-completed">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-green-600 dark:text-green-400"
                  data-testid="text-exam-completed-count"
                >
                  {examStats?.completed ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Completed</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-exam-stat-mras">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-orange-600 dark:text-orange-400"
                  data-testid="text-exam-mras-count"
                >
                  {examStats?.totalMras ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">MRAs</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-exam-stat-mrias">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-red-600 dark:text-red-400"
                  data-testid="text-exam-mrias-count"
                >
                  {examStats?.totalMrias ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">MRIAs</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-exam-stat-rating">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-exam-rating">
                  {examStats?.averageRating ?? "N/A"}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Avg Rating</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileCheck className="h-5 w-5 text-teal-500" /> Examination Evidence
              </CardTitle>{" "}
              <CardDescription>All OCC examination evidence records</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {examLoading ? (
                <div className="space-y-3" data-testid="skeleton-exam-loading">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {" "}
                  <Table data-testid="table-exam-evidence">
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Reference</TableHead> <TableHead>Type</TableHead>{" "}
                        <TableHead>Cycle</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead className="text-center">Findings</TableHead>{" "}
                        <TableHead className="text-center">MRAs</TableHead>{" "}
                        <TableHead className="text-center">MRIAs</TableHead>{" "}
                        <TableHead>Rating</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {examEvidence.map((exam: any, idx: number) => (
                        <TableRow key={exam.id ?? idx} data-testid={`row-exam-${exam.id ?? idx}`}>
                          {" "}
                          <TableCell className="font-medium text-sm">
                            {exam.examReference}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {exam.examType}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-sm">{exam.examCycle}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant={getExamStatusVariant(exam.status)}
                              className="text-xs"
                              data-testid={`badge-exam-status-${exam.id ?? idx}`}
                            >
                              {" "}
                              {exam.status}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-center text-sm">
                            {exam.findingsCount ?? 0}
                          </TableCell>{" "}
                          <TableCell className="text-center text-sm">
                            {exam.mraCount ?? 0}
                          </TableCell>{" "}
                          <TableCell className="text-center text-sm">
                            {exam.mriaCount ?? 0}
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            {exam.overallRating ?? "—"}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                      {examEvidence.length === 0 && (
                        <TableRow>
                          {" "}
                          <TableCell
                            colSpan={8}
                            className="text-center text-sm text-muted-foreground py-8"
                            data-testid="text-no-examinations"
                          >
                            {" "}
                            No examination evidence records found.
                          </TableCell>{" "}
                        </TableRow>
                      )}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 10: Supervisory Actions */}
        <TabsContent
          value="supervisory"
          className="space-y-6 mt-6"
          data-testid="content-supervisory"
        >
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {" "}
            <Card data-testid="card-supervisory-stat-total">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-supervisory-total-count">
                  {supervisoryStats?.total ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Total Actions</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-supervisory-stat-open">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-orange-600 dark:text-orange-400"
                  data-testid="text-supervisory-open-count"
                >
                  {supervisoryStats?.open ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Open</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-supervisory-stat-overdue">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-red-600 dark:text-red-400"
                  data-testid="text-supervisory-overdue-count"
                >
                  {supervisoryStats?.overdue ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Overdue</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <AlertCircle className="h-5 w-5 text-teal-500" /> Supervisory Actions
              </CardTitle>{" "}
              <CardDescription>Regulatory supervisory actions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {supervisoryLoading ? (
                <div className="space-y-3" data-testid="skeleton-supervisory-loading">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {" "}
                  <Table data-testid="table-supervisory-actions">
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Reference</TableHead> <TableHead>Type</TableHead>{" "}
                        <TableHead>Title</TableHead> <TableHead>Severity</TableHead>{" "}
                        <TableHead>Status</TableHead> <TableHead>Due Date</TableHead>{" "}
                        <TableHead>Owner</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {supervisoryActions.map((action: any, idx: number) => (
                        <TableRow
                          key={action.id ?? idx}
                          data-testid={`row-supervisory-${action.id ?? idx}`}
                        >
                          {" "}
                          <TableCell className="font-medium text-sm">
                            {action.actionReference}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {action.actionType}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-sm max-w-[200px] truncate">
                            {action.title}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant={getSeverityVariant(action.severity)}
                              className="text-xs"
                              data-testid={`badge-severity-${action.id ?? idx}`}
                            >
                              {" "}
                              {action.severity}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant={getExamStatusVariant(action.status)}
                              className="text-xs"
                              data-testid={`badge-supervisory-status-${action.id ?? idx}`}
                            >
                              {" "}
                              {action.status}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-sm whitespace-nowrap">
                            {" "}
                            {action.dueDate ? new Date(action.dueDate).toLocaleDateString() : "—"}
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            {action.assignedOwner ?? "—"}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                      {supervisoryActions.length === 0 && (
                        <TableRow>
                          {" "}
                          <TableCell
                            colSpan={7}
                            className="text-center text-sm text-muted-foreground py-8"
                            data-testid="text-no-supervisory-actions"
                          >
                            {" "}
                            No supervisory actions found.
                          </TableCell>{" "}
                        </TableRow>
                      )}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        {/* TAB 11: IL Compliance */}
        <TabsContent
          value="il-compliance"
          className="space-y-6 mt-6"
          data-testid="content-il-compliance"
        >
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {" "}
            <Card data-testid="card-il-stat-total">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-il-total-count">
                  {ilStats?.totalILs ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">ILs Tracked</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-il-stat-active">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div
                  className="text-2xl font-bold text-green-600 dark:text-green-400"
                  data-testid="text-il-active-count"
                >
                  {ilStats?.active ?? 0}
                </div>{" "}
                <div className="text-xs text-muted-foreground">Active</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-il-stat-bsa-aml">
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <div className="text-2xl font-bold" data-testid="text-il-bsa-aml-count">
                  {ilStats?.bsaAmlComplianceRate ?? "N/A"}
                  {typeof ilStats?.bsaAmlComplianceRate === "number" ? "%" : ""}
                </div>{" "}
                <div className="text-xs text-muted-foreground">BSA/AML Compliance</div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <BookOpen className="h-5 w-5 text-teal-500" /> IL Compliance Tracking
              </CardTitle>{" "}
              <CardDescription>Interpretive Letter compliance status</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {ilLoading ? (
                <div className="space-y-3" data-testid="skeleton-il-loading">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {" "}
                  <Table data-testid="table-il-compliance">
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Letter Code</TableHead> <TableHead>Title</TableHead>{" "}
                        <TableHead>Activity Type</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead className="text-center">BSA/AML</TableHead>{" "}
                        <TableHead>Last Review</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {ilCompliance.map((il: any, idx: number) => (
                        <TableRow key={il.id ?? idx} data-testid={`row-il-${il.id ?? idx}`}>
                          {" "}
                          <TableCell className="font-medium text-sm">
                            {il.letterCode}
                          </TableCell>{" "}
                          <TableCell className="text-sm max-w-[200px] truncate">
                            {il.letterTitle}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="outline" className="text-xs">
                              {il.activityType}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant={getExamStatusVariant(il.status)}
                              className="text-xs"
                              data-testid={`badge-il-status-${il.id ?? idx}`}
                            >
                              {" "}
                              {il.status}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            {il.bsaAmlCompliance ? (
                              <CheckCircle
                                className="h-4 w-4 text-green-500 mx-auto"
                                data-testid={`icon-bsa-check-${il.id ?? idx}`}
                              />
                            ) : (
                              <XCircle
                                className="h-4 w-4 text-red-500 mx-auto"
                                data-testid={`icon-bsa-x-${il.id ?? idx}`}
                              />
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-sm whitespace-nowrap">
                            {" "}
                            {il.lastReviewDate
                              ? new Date(il.lastReviewDate).toLocaleDateString()
                              : "—"}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                      {ilCompliance.length === 0 && (
                        <TableRow>
                          {" "}
                          <TableCell
                            colSpan={6}
                            className="text-center text-sm text-muted-foreground py-8"
                            data-testid="text-no-il-compliance"
                          >
                            {" "}
                            No IL compliance records found.
                          </TableCell>{" "}
                        </TableRow>
                      )}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
