import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  BookOpen,
  FileText,
  Shield,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
  ArrowLeft,
  ArrowRight,
  Clock,
  Target,
  AlertCircle,
  Lock,
  Users,
  FileCheck,
  Database,
  Scale,
  Globe,
  Building2,
  Heart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface GuidanceResource {
  id: string;
  title: string;
  description: string;
  category: "technical" | "policy" | "operations" | "legal";
  frameworks: string[];
  url?: string;
  estimatedReadTime: string;
  content?: GuidanceContent;
}

interface GuidanceContent {
  overview: string;
  sections: {
    title: string;
    content: string;
    items?: string[];
  }[];
  keyTakeaways: string[];
  relatedResources?: string[];
}

const guidanceContents: Record<string, GuidanceContent> = {
  "crypto-shredding": {
    overview:
      "Cryptographic erasure (crypto-shredding) is a technique that enables GDPR-compliant data deletion on immutable blockchains. Instead of deleting data directly (impossible on-chain), you encrypt the data and then securely destroy the encryption keys, rendering the data permanently unreadable.",
    sections: [
      {
        title: "How It Works",
        content: "The process involves three key steps:",
        items: [
          "Encrypt all personal data before writing to the blockchain using strong encryption (AES-256-GCM)",
          "Store encryption keys in a secure, separate key management system (HSM or cloud KMS)",
          "When erasure is requested, permanently destroy the encryption keys",
        ],
      },
      {
        title: "Implementation Requirements",
        content: "To implement crypto-shredding effectively:",
        items: [
          "Use envelope encryption with a Data Encryption Key (DEK) for each data subject",
          "Wrap DEKs with a Key Encryption Key (KEK) stored in your KMS",
          "Maintain a key registry mapping data subject IDs to their DEKs",
          "Implement automated key rotation policies",
          "Document your key destruction procedures for audit purposes",
        ],
      },
      {
        title: "GDPR Compliance Considerations",
        content:
          "The ICO and EDPB have acknowledged crypto-shredding as a valid erasure method when:",
        items: [
          "The encryption is sufficiently strong that data cannot be recovered",
          "Key destruction is complete and verifiable",
          'You can demonstrate the data is "beyond any practical ability to access"',
          "You maintain audit logs of key destruction events",
        ],
      },
      {
        title: "Halogate Implementation",
        content: "Halogate provides built-in crypto-shredding capabilities:",
        items: [
          "Automatic DEK generation for each data subject",
          "AWS KMS integration for secure key storage",
          "One-click key destruction with audit trail",
          "Compliance certificates for DSAR responses",
        ],
      },
    ],
    keyTakeaways: [
      "Crypto-shredding makes GDPR compliance possible on immutable blockchains",
      "Always encrypt personal data before on-chain storage",
      "Use hardware-backed key management (HSM or cloud KMS)",
      "Document everything for regulatory audits",
    ],
    relatedResources: ["dsar-process", "data-retention-policy"],
  },
  "dsar-process": {
    overview:
      "A Data Subject Access Request (DSAR) is a right under GDPR Article 15 allowing individuals to request access to their personal data. Organizations must respond within 30 days with complete, accurate information about what data they hold.",
    sections: [
      {
        title: "Step 1: Receive and Log Request",
        content: "When a DSAR is received:",
        items: [
          "Log the request immediately with timestamp",
          "Assign a unique reference number",
          "Acknowledge receipt within 3 business days",
          "Note the 30-day deadline (extendable to 90 days for complex requests)",
        ],
      },
      {
        title: "Step 2: Verify Identity",
        content: "Before any data, verify the requester is who they claim to be:",
        items: [
          "Request government ID or other official documents",
          "For digital verification, use secure identity verification services",
          "Match verified identity against your records",
          "Document verification steps taken",
        ],
      },
      {
        title: "Step 3: Locate All Data",
        content: "Search all systems where personal data may be stored:",
        items: [
          "Primary databases and CRM systems",
          "Email and communication platforms",
          "Analytics and tracking systems",
          "Blockchain and on-chain data (if applicable)",
          "Third-party processors",
          "Backups and archives",
        ],
      },
      {
        title: "Step 4: Compile and Review Response",
        content: "Prepare a response including:",
        items: [
          "Categories of personal data processed",
          "Purposes of processing",
          "Recipients or categories of recipients",
          "Retention periods",
          "Source of data (if not collected directly)",
          "Any automated decision-making logic",
        ],
      },
      {
        title: "Step 5: Deliver Response",
        content: "Send the response securely:",
        items: [
          "Use encrypted channels or secure portals",
          "Provide data in a commonly used, machine-readable format",
          "Include information about their other rights",
          "Keep copy of response for compliance records",
        ],
      },
    ],
    keyTakeaways: [
      "Respond within 30 days (can extend to 90 for complex requests)",
      "Always verify identity before disclosing any data",
      "Search all systems including third-party processors",
      "Provide data in a portable, machine-readable format",
      "Document everything for regulatory audits",
    ],
    relatedResources: ["crypto-shredding", "privacy-policy-template"],
  },
  "api-security": {
    overview:
      "API security is critical for protecting sensitive compliance data. This guide covers essential security controls for RESTful APIs including authentication, authorization, rate limiting, .",
    sections: [
      {
        title: "Authentication with OAuth 2.0",
        content: "Implement robust authentication:",
        items: [
          "Use OAuth 2.0 with PKCE for public clients",
          "Implement short-lived access tokens (15-60 minutes)",
          "Use refresh tokens for extended sessions",
          "Store tokens securely (never in localStorage)",
          "Implement token revocation for logout/security events",
        ],
      },
      {
        title: "Authorization & Access Control",
        content: "Enforce principle of least privilege:",
        items: [
          "Implement Role-Based Access Control (RBAC)",
          "Use JWT claims for permission enforcement",
          "Validate authorization on every request",
          "Implement resource-level permissions",
          "Regular access reviews (quarterly recommended)",
        ],
      },
      {
        title: "Rate Limiting & Throttling",
        content: "Protect against abuse and DoS attacks:",
        items: [
          "Implement tiered rate limits by endpoint sensitivity",
          "Use sliding window algorithms for smooth limiting",
          "Return proper 429 status codes with Retry-After headers",
          "Consider different limits for authenticated vs anonymous requests",
          "Implement circuit breakers for downstream dependencies",
        ],
      },
      {
        title: "Input Validation",
        content: "Validate all incoming data:",
        items: [
          "Use schema validation (JSON Schema, Zod, Joi)",
          "Sanitize inputs to prevent injection attacks",
          "Validate content-type headers",
          "Limit request body sizes",
          "Reject unexpected fields (strict mode)",
        ],
      },
      {
        title: "Monitoring & Logging",
        content: "Maintain visibility into API usage:",
        items: [
          "Log all authentication events",
          "Track failed authorization attempts",
          "Monitor for anomalous patterns",
          "Implement real-time alerting for security events",
          "Retain logs per compliance requirements (SOC 2: 1 year)",
        ],
      },
    ],
    keyTakeaways: [
      "Use OAuth 2.0 with short-lived tokens",
      "Implement RBAC with regular access reviews",
      "Rate limit all endpoints appropriately",
      "Validate and sanitize all inputs",
      "Log everything for security and compliance",
    ],
    relatedResources: ["access-control-policy"],
  },
  "smart-contract-audit": {
    overview:
      "Smart contract audits are essential for blockchain projects to identify vulnerabilities before deployment. This guide covers the audit process, how to select auditors, and what to expect from the final report.",
    sections: [
      {
        title: "When to Audit",
        content: "Schedule audits at these key points:",
        items: [
          "Before mainnet deployment",
          "After significant code changes",
          "When handling user funds or sensitive data",
          "As part of MiCA/DORA compliance requirements",
          "Before token launches or major upgrades",
        ],
      },
      {
        title: "Selecting Auditors",
        content: "Choose reputable auditors based on:",
        items: [
          "Track record with similar protocols",
          "Published past audit reports",
          "Team expertise and certifications",
          "Response time and availability",
          "Clear pricing and scope definitions",
          "Consider multiple auditors for critical contracts",
        ],
      },
      {
        title: "Audit Process",
        content: "Typical audit workflow:",
        items: [
          "Initial scoping and code freeze",
          "Manual code review (primary phase)",
          "Automated analysis tools (Slither, Mythril)",
          "Findings report with severity ratings",
          "Fix verification (re-review after changes)",
          "Final report publication",
        ],
      },
      {
        title: "Understanding Severity Levels",
        content: "Auditors typically categorize findings as:",
        items: [
          "Critical: Direct fund loss or protocol takeover possible",
          "High: Significant financial risk or access control issues",
          "Medium: Indirect risks or edge case vulnerabilities",
          "Low: Best practice violations, gas optimizations",
          "Informational: Code quality suggestions",
        ],
      },
      {
        title: "Post-Audit Actions",
        content: "After receiving the audit report:",
        items: [
          "Address all Critical and High findings before launch",
          "Document Medium/Low findings with justification if not fixing",
          "Get fixes verified by the same auditors",
          "Publish the final audit report publicly",
          "Implement ongoing security monitoring",
        ],
      },
    ],
    keyTakeaways: [
      "Audit before every mainnet deployment",
      "Choose auditors with relevant experience",
      "Fix all Critical and High severity findings",
      "Publish audit reports for transparency",
      "Consider bug bounty programs post-launch",
    ],
    relatedResources: ["cold-storage-setup"],
  },
  "incident-response": {
    overview:
      "A robust incident response process is mandatory under DORA, GDPR, and SOC 2. This playbook covers incident classification, notification requirements, and escalation procedures.",
    sections: [
      {
        title: "Incident Classification",
        content: "Classify incidents by severity:",
        items: [
          "Critical (P1): Service outage, data breach, active exploitation",
          "High (P2): Significant degradation, potential data exposure",
          "Medium (P3): Partial impact, workarounds available",
          "Low (P4): Minor issues, no immediate impact",
        ],
      },
      {
        title: "DORA Notification Timelines",
        content: "EU financial entities must follow strict timelines:",
        items: [
          "4 hours: Initial notification for major incidents",
          "24 hours: Intermediate report with root cause analysis",
          "72 hours: Final report with remediation steps",
          "Report to competent authority and affected customers",
        ],
      },
      {
        title: "GDPR Breach Notification",
        content: "For personal data breaches:",
        items: [
          "72 hours: Report to supervisory authority",
          "Without undue delay: Notify affected individuals (if high risk)",
          "Document all breaches in internal register",
          "Include nature of breach, categories of data, likely consequences",
        ],
      },
      {
        title: "Escalation Matrix",
        content: "Define clear escalation paths:",
        items: [
          "P1: Immediate executive notification, all-hands response",
          "P2: On-call engineer + engineering lead within 30 min",
          "P3: On-call engineer, next business day escalation",
          "P4: Normal ticket queue, weekly review",
        ],
      },
      {
        title: "Post-Incident Review",
        content: "After resolution, conduct thorough review:",
        items: [
          "Timeline of events and actions taken",
          "Root cause analysis (5 Whys)",
          "What went well vs what needs improvement",
          "Preventive measures and action items",
          "Share learnings",
        ],
      },
    ],
    keyTakeaways: [
      "Classify incidents immediately by severity",
      "Meet DORA 4/24/72 hour reporting requirements",
      "Report GDPR breaches within 72 hours",
      "Conduct post-incident reviews for all P1/P2 incidents",
      "Maintain incident register for compliance audits",
    ],
    relatedResources: ["bcdr-policy"],
  },
  "aml-kyc": {
    overview:
      "Anti-Money Laundering (AML) and Know Your Customer (KYC) compliance is mandatory for digital asset service providers under MiCA, FinCEN regulations, and FATF recommendations.",
    sections: [
      {
        title: "KYC Provider Selection",
        content: "Choose a KYC provider that offers:",
        items: [
          "Global document coverage (180+ countries)",
          "Liveness detection for identity verification",
          "Sanctions and PEP screening",
          "API integration for seamless onboarding",
          "Configurable risk scoring",
          "Compliance with local regulations (EU, US, UK)",
        ],
      },
      {
        title: "Customer Due Diligence (CDD) Tiers",
        content: "Implement tiered verification:",
        items: [
          "Simplified DD: Low-value transactions, basic ID check",
          "Standard CDD: Government ID + proof of address",
          "Enhanced DD: Source of funds, enhanced monitoring for high-risk customers",
          "Ongoing DD: Continuous monitoring of transactions",
        ],
      },
      {
        title: "Transaction Monitoring",
        content: "Implement real-time AML monitoring:",
        items: [
          "Rule-based alerts for suspicious patterns",
          "Blockchain analytics for crypto transactions",
          "Velocity checks and unusual behavior detection",
          "Cross-reference against sanctions lists",
          "Machine learning for pattern recognition",
        ],
      },
      {
        title: "SAR Filing",
        content: "Suspicious Activity Reports must be filed:",
        items: [
          "Within 30 days of detection (FinCEN)",
          "Include all relevant transaction details",
          "Do not tip off the customer",
          "Maintain confidentiality of filing",
          "Retain records for 5 years minimum",
        ],
      },
      {
        title: "Travel Rule Compliance",
        content: "For crypto transfers above thresholds:",
        items: [
          "Collect originator and beneficiary information",
          "Use TRUST, Notabene, or similar protocols",
          "Verify counterparty VASP is compliant",
          "Reject transfers from non-compliant sources",
        ],
      },
    ],
    keyTakeaways: [
      "Implement tiered CDD based on risk level",
      "Screen against sanctions lists",
      "File SARs within 30 days of suspicious activity",
      "Implement Travel Rule for all qualifying transfers",
      "Maintain records for minimum 5 years",
    ],
    relatedResources: ["mica-authorization"],
  },
  "mica-authorization": {
    overview:
      "The Markets in Crypto-Assets Regulation (MiCA) requires Crypto-Asset Service Providers (CASPs) to obtain authorization from their home Member State competent authority before operating in the EU. This guide walks through the full authorization process.",
    sections: [
      {
        title: "Pre-Application Assessment",
        content: "Before applying, ensure your organization meets baseline requirements:",
        items: [
          "Establish a legal entity in an EU/EEA Member State",
          "Appoint qualified management body members with clean regulatory records",
          "Prepare minimum capital requirements (\u20ac50,000\u2013\u20ac150,000 depending on service type)",
          "Develop governance arrangements and internal control mechanisms",
          "Engage external legal counsel with MiCA expertise in the target jurisdiction",
        ],
      },
      {
        title: "Application Documentation",
        content: "Compile the required documentation package:",
        items: [
          "Programme of operations describing business model and services offered",
          "Organizational structure chart with roles and responsibilities",
          "Business continuity and ICT security policies (DORA-aligned)",
          "AML/CFT policies and procedures meeting AMLD requirements",
          "Proof of professional indemnity insurance or own funds coverage",
          "Description of complaint handling and conflict of interest procedures",
        ],
      },
      {
        title: "Competent Authority Review",
        content: "The NCA review process typically involves:",
        items: [
          "Completeness check within 25 working days of submission",
          "Substantive assessment within 40 working days (extendable by 20 days)",
          "Fit and proper assessment of management and shareholders",
          "Technical review of IT systems and cybersecurity measures",
          "Possible requests for additional information or clarification",
        ],
      },
      {
        title: "Post-Authorization Obligations",
        content: "Once authorized, CASPs must maintain ongoing compliance:",
        items: [
          "Notify NCA of any material changes to application information",
          "Submit regular prudential and statistical reports",
          "Maintain adequate own funds at all times",
          "Comply with conduct of business rules and client asset segregation",
          "Participate in regulatory reporting under ESMA supervisory framework",
        ],
      },
      {
        title: "EU Passporting",
        content: "Leverage MiCA passporting rights for cross-border operations:",
        items: [
          "Notify home NCA at least 40 working days before cross-border services",
          "Host NCA receives notification from home NCA within 5 working days",
          "No separate authorization needed in host Member States",
          "Must comply with local marketing and language requirements",
          "ESMA register of authorized CASPs provides public verification",
        ],
      },
    ],
    keyTakeaways: [
      "Establish EU legal entity and meet minimum capital requirements first",
      "Prepare documentation covering governance, AML, and ICT security",
      "NCA review takes approximately 65 working days end-to-end",
      "Post-authorization: maintain ongoing prudential and conduct obligations",
      "MiCA passport enables EU-wide operations from a single authorization",
    ],
    relatedResources: ["aml-kyc", "incident-response"],
  },
  "cold-storage-setup": {
    overview:
      "Cold storage is the foundation of secure digital asset custody. This guide covers hardware wallet setup, multi-signature configurations, HSM integration, and operational procedures for institutional-grade key management.",
    sections: [
      {
        title: "Architecture Design",
        content: "Design a robust cold storage architecture:",
        items: [
          "Air-gapped signing environment with no network connectivity",
          "Multi-signature wallets requiring M-of-N approvals (recommended: 3-of-5)",
          "Geographic distribution of key shares across secure facilities",
          "Hardware Security Modules (HSMs) for enterprise-grade key protection",
          "Separate hot, warm, and cold wallet tiers based on access frequency",
        ],
      },
      {
        title: "Key Generation Ceremony",
        content: "Conduct a formal key generation ceremony:",
        items: [
          "Use an air-gapped machine booted from verified live USB",
          "Generate entropy from multiple independent hardware sources",
          "Split seed phrases using Shamir Secret Sharing scheme",
          "Distribute shares to separate custodians in tamper-evident bags",
          "Record ceremony with video evidence for audit trail",
          "Destroy the air-gapped machine after ceremony completion",
        ],
      },
      {
        title: "Physical Security Controls",
        content: "Implement layered physical security:",
        items: [
          "Bank-grade vaults or safety deposit boxes for key storage",
          "Dual-control access requiring two authorized personnel",
          "24/7 CCTV monitoring with minimum 90-day retention",
          "Environmental controls: fire suppression, flood protection, temperature monitoring",
          "Quarterly physical security audits and access log reviews",
        ],
      },
      {
        title: "Operational Procedures",
        content: "Establish strict operational controls:",
        items: [
          "Document signing procedures with step-by-step checklists",
          "Implement time-locks and approval workflows for large transactions",
          "Regular key rotation schedule (annually for warm wallets)",
          "Documented disaster recovery and key reconstruction procedures",
          "Segregation of duties between transaction initiation and approval",
        ],
      },
      {
        title: "Regulatory Compliance",
        content: "Meet regulatory custody requirements:",
        items: [
          "MiCA Article 75: Adequate safeguarding arrangements for client assets",
          "NYDFS BitLicense: Specific custody and capital requirements",
          "SOC 2 Type II: Annual audit of custody controls",
          "Regular proof-of-reserves attestation for transparency",
          "Insurance coverage for custodied assets",
        ],
      },
    ],
    keyTakeaways: [
      "Use air-gapped, multi-signature architecture for maximum security",
      "Conduct formal key generation ceremonies with video evidence",
      "Distribute key shares geographically with dual-control access",
      "Document all procedures and maintain detailed audit trails",
      "Meet MiCA, NYDFS, and SOC 2 custody requirements",
    ],
    relatedResources: ["smart-contract-audit"],
  },
};

const guidanceResources: GuidanceResource[] = [
  {
    id: "crypto-shredding",
    title: "Crypto-Shredding for GDPR Compliance",
    description:
      "guide to implementing crypto-shredding (cryptographic erasure) for GDPR right to erasure compliance on immutable blockchains.",
    category: "technical",
    frameworks: ["GDPR"],
    url: "/guidance/crypto-shredding",
    estimatedReadTime: "15 min",
    content: guidanceContents["crypto-shredding"],
  },
  {
    id: "dsar-process",
    title: "Data Subject Access Request (DSAR) Process",
    description:
      "Step-by-step guide for handling DSARs including verification, data collection, 30-day response timeline, and format requirements.",
    category: "operations",
    frameworks: ["GDPR", "CCPA"],
    url: "/guidance/dsar-process",
    estimatedReadTime: "12 min",
    content: guidanceContents["dsar-process"],
  },
  {
    id: "api-security",
    title: "API Security Best Practices",
    description:
      "Security controls for APIs: OAuth 2.0, rate limiting, input validation, API key rotation, monitoring, and logging.",
    category: "technical",
    frameworks: ["SOC2", "ISO27001"],
    url: "/guidance/api-security",
    estimatedReadTime: "18 min",
    content: guidanceContents["api-security"],
  },
  {
    id: "smart-contract-audit",
    title: "Smart Contract Security Audit Requirements",
    description:
      "What to expect from a smart contract audit, how to select auditors, remediation process, and audit report interpretation.",
    category: "technical",
    frameworks: ["MiCA", "DORA"],
    url: "/guidance/smart-contract-audit",
    estimatedReadTime: "20 min",
    content: guidanceContents["smart-contract-audit"],
  },
  {
    id: "incident-response",
    title: "Incident Response Playbook",
    description:
      "Incident classification, notification timelines (DORA 4/24/72 hour rule), escalation procedures, post-mortem templates.",
    category: "operations",
    frameworks: ["DORA", "GDPR", "ISO27001"],
    url: "/guidance/incident-response",
    estimatedReadTime: "25 min",
    content: guidanceContents["incident-response"],
  },
  {
    id: "aml-kyc",
    title: "AML/KYC Implementation Guide",
    description:
      "guide to KYC provider selection, AML transaction monitoring, SAR filing, and Travel Rule compliance.",
    category: "operations",
    frameworks: ["FinCEN", "MiCA", "FATF"],
    url: "/guidance/aml-kyc",
    estimatedReadTime: "30 min",
    content: guidanceContents["aml-kyc"],
  },
  {
    id: "mica-authorization",
    title: "MiCA CASP Authorization Process",
    description:
      "Step-by-step guide to obtaining MiCA Crypto-Asset Service Provider authorization in the EU.",
    category: "legal",
    frameworks: ["MiCA"],
    estimatedReadTime: "35 min",
    content: guidanceContents["mica-authorization"],
  },
  {
    id: "cold-storage-setup",
    title: "Cold Storage Implementation",
    description:
      "Best practices for setting up cold storage wallets with multi-sig, HSM integration, and operational procedures.",
    category: "technical",
    frameworks: ["MiCA", "NYDFS"],
    estimatedReadTime: "22 min",
    content: guidanceContents["cold-storage-setup"],
  },
  {
    id: "privacy-policy-template",
    title: "Privacy Policy Template for Web3",
    description:
      "privacy policy template addressing blockchain-specific considerations, wallet addresses, and on-chain data.",
    category: "policy",
    frameworks: ["GDPR", "CCPA"],
    url: "/templates/privacy-policy",
    estimatedReadTime: "10 min",
  },
  {
    id: "access-control-policy",
    title: "Access Control Policy Template",
    description:
      "RBAC policy template covering least privilege, MFA requirements, quarterly access reviews, and JML process.",
    category: "policy",
    frameworks: ["SOC2", "ISO27001"],
    url: "/templates/access-control",
    estimatedReadTime: "8 min",
  },
  {
    id: "bcdr-policy",
    title: "Business Continuity & Disaster Recovery Policy",
    description:
      "BC/DR policy template with RTO/RPO definitions, backup procedures, failover processes, and annual testing requirements.",
    category: "policy",
    frameworks: ["DORA", "ISO22301", "SOC2"],
    url: "/templates/bcdr-policy",
    estimatedReadTime: "12 min",
  },
  {
    id: "data-retention-policy",
    title: "Data Retention and Deletion Policy",
    description:
      "Policy template defining retention periods, automated deletion, crypto-shredding for on-chain data.",
    category: "policy",
    frameworks: ["GDPR", "CCPA"],
    url: "/templates/data-retention",
    estimatedReadTime: "8 min",
  },
];

const categoryConfig = {
  technical: { label: "Technical", icon: Shield, color: "bg-blue-500" },
  policy: { label: "Policy", icon: FileText, color: "bg-purple-500" },
  operations: { label: "Operations", icon: CheckCircle2, color: "bg-green-500" },
  legal: { label: "Legal", icon: AlertTriangle, color: "bg-orange-500" },
};

function GuidanceDetail({ resource }: { resource: GuidanceResource }) {
  const content = resource.content;
  const categoryInfo = categoryConfig[resource.category];
  const CategoryIcon = categoryInfo.icon;

  if (!content) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        {" "}
        <Button variant="ghost" asChild className="mb-6 -ml-2" data-testid="button-back-to-guides">
          <Link href="/guidance">
            {" "}
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Guidance Hub
          </Link>
        </Button>{" "}
        <Card>
          {" "}
          <CardContent className="py-12 text-center">
            {" "}
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />{" "}
            <h2 className="text-xl font-semibold mb-2">Guide Details</h2>{" "}
            <p className="text-muted-foreground mb-4">This guide is currently being expanded</p>{" "}
            <Button variant="outline" asChild>
              <Link href="/guidance"> Browse Other Guides</Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      {" "}
      <Button variant="ghost" asChild className="mb-6 -ml-2" data-testid="button-back-to-guides">
        <Link href="/guidance">
          {" "}
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Guidance Hub
        </Link>
      </Button>{" "}
      <div className="mb-8">
        {" "}
        <div className="flex items-center gap-3 mb-4">
          {" "}
          <Badge variant="outline" className="flex items-center gap-1">
            {" "}
            <CategoryIcon className="w-3 h-3" /> {categoryInfo.label}
          </Badge>{" "}
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {" "}
            <Clock className="w-4 h-4" /> {resource.estimatedReadTime} read
          </div>{" "}
        </div>{" "}
        <h1 className="text-2xl font-bold mb-4" data-testid="text-guide-title">
          {resource.title}
        </h1>{" "}
        <div className="flex flex-wrap gap-2 mb-6">
          {" "}
          {resource.frameworks.map((fw) => (
            <Badge key={fw} variant="secondary">
              {fw}
            </Badge>
          ))}
        </div>{" "}
      </div>{" "}
      <Card className="mb-8">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <Target className="h-5 w-5" /> Overview
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-muted-foreground leading-relaxed">{content.overview}</p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="space-y-6 mb-8">
        {" "}
        {content.sections.map((section, idx) => (
          <Card key={idx}>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">{section.title}</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-muted-foreground mb-4">{section.content}</p>{" "}
              {section.items && (
                <ul className="space-y-2">
                  {" "}
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-2">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />{" "}
                      <span className="text-sm">{item}</span>{" "}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>{" "}
          </Card>
        ))}
      </div>{" "}
      <Card className="bg-primary/5 border-primary/20 mb-8">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            <FileCheck className="h-5 w-5 text-primary" /> Key Takeaways
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <ul className="space-y-3">
            {" "}
            {content.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-3">
                {" "}
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                  {" "}
                  {idx + 1}
                </div>{" "}
                <span className="text-sm font-medium">{takeaway}</span>{" "}
              </li>
            ))}
          </ul>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {content.relatedResources && content.relatedResources.length > 0 && (
        <div>
          {" "}
          <h3 className="text-lg font-semibold mb-4">Related Guides</h3>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            {content.relatedResources.map((relatedId) => {
              const related = guidanceResources.find((r) => r.id === relatedId);
              if (!related) return null;
              return (
                <Link key={relatedId} href={`/guidance/${relatedId}`}>
                  {" "}
                  <Card className="hover-elevate cursor-pointer">
                    {" "}
                    <CardContent className="p-4">
                      {" "}
                      <p className="font-medium text-sm mb-1">{related.title}</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        {related.estimatedReadTime}
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </Link>
              );
            })}
          </div>{" "}
        </div>
      )}
    </div>
  );
}

const publicGuides = [
  {
    id: "gdpr",
    title: "GDPR Compliance Guide",
    regulation: "General Data Protection Regulation",
    description: "Complete guide to EU's data protection law covering",
    href: "/guides/gdpr",
    icon: Globe,
    region: "European Union",
    effectiveDate: "May 25, 2018",
    keyTopics: ["Lawful Basis", "Data Subject Rights", "Breach Notification", "DPO Requirements"],
    maxPenalty: "\u20AC20M or 4% global revenue",
  },
  {
    id: "ccpa",
    title: "CCPA/CPRA Compliance Guide",
    regulation: "California Consumer Privacy Act & Privacy Rights Act",
    description: "Navigate California's landmark privacy laws with coverage of",
    href: "/guides/ccpa",
    icon: Building2,
    region: "California, USA",
    effectiveDate: "January 1, 2020 (CPRA: January 1, 2023)",
    keyTopics: ["Consumer Rights", "Opt-Out Requirements", "Sensitive Data", "Service Providers"],
    maxPenalty: "$7,500 per intentional violation",
  },
  {
    id: "hipaa",
    title: "HIPAA Compliance Guide",
    regulation: "Health Insurance Portability and Accountability Act",
    description: "Essential healthcare compliance guide covering protected health information,",
    href: "/guides/hipaa",
    icon: Heart,
    region: "United States",
    effectiveDate: "April 14, 2003 (Privacy Rule)",
    keyTopics: ["PHI Protection", "Security Rule", "Breach Notification", "Business Associates"],
    maxPenalty: "$1.5M per violation category/year",
  },
];

function PublicGuidanceView() {
  useEffect(() => {
    document.title = "Compliance Guides & Resources | Halogate";
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="public-guidance-page">
      {" "}
      <header
        className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm"
        data-testid="header-marketing"
      >
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 p-4">
          {" "}
          <Link href="/" data-testid="link-logo-home">
            {" "}
            <div className="flex items-center gap-3 cursor-pointer">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate logo"
                className="h-10 w-10 rounded-lg object-cover"
                data-testid="img-logo-header"
              />{" "}
              <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
            </div>{" "}
          </Link>{" "}
          <nav className="hidden md:flex items-center gap-6">
            {" "}
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-home"
            >
              {" "}
              Home
            </Link>{" "}
            <Link
              href="/pricing"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-pricing"
            >
              {" "}
              Pricing
            </Link>{" "}
            <Link
              href="/compliance-guide"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-testid="link-compliance-guide"
            >
              {" "}
              Compliance Guide
            </Link>{" "}
            <Link
              href="/guidance"
              className="text-sm font-medium text-foreground"
              data-testid="link-guidance-active"
            >
              {" "}
              Regulation Guides
            </Link>{" "}
          </nav>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <ThemeToggle />{" "}
            <Button asChild data-testid="button-get-started">
              <a href="/login">
                {" "}
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </a>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {" "}
        <div className="text-center mb-12">
          {" "}
          <Badge variant="secondary" className="mb-4" data-testid="badge-guides-category">
            {" "}
            <BookOpen className="w-3 h-3 mr-1" /> Compliance Resources
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="heading-guides-title"
          >
            {" "}
            Compliance Guides & Resources
          </h1>{" "}
          <p
            className="text-lg text-muted-foreground max-w-3xl mx-auto"
            data-testid="text-guides-description"
          >
            In-depth guides to help you understand
          </p>{" "}
        </div>{" "}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {" "}
          {publicGuides.map((guide) => {
            const Icon = guide.icon;
            return (
              <Card
                key={guide.id}
                className="hover-elevate flex flex-col"
                data-testid={`card-guide-${guide.id}`}
              >
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {" "}
                    <div className="p-2 rounded-lg bg-primary/10">
                      {" "}
                      <Icon className="w-5 h-5 text-primary" />{" "}
                    </div>{" "}
                    <Badge variant="outline" className="text-xs">
                      {" "}
                      {guide.region}
                    </Badge>{" "}
                  </div>{" "}
                  <CardTitle className="text-xl">{guide.title}</CardTitle>{" "}
                  <CardDescription className="text-sm"> {guide.regulation}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="flex-1 flex flex-col">
                  {" "}
                  <p className="text-sm text-muted-foreground mb-4"> {guide.description}</p>{" "}
                  <div className="space-y-3 mb-4">
                    {" "}
                    <div className="flex items-center gap-2 text-sm">
                      {" "}
                      <Scale className="w-4 h-4 text-muted-foreground" />{" "}
                      <span className="text-muted-foreground">Max Penalty:</span>{" "}
                      <span className="font-medium">{guide.maxPenalty}</span>{" "}
                    </div>{" "}
                    <div className="flex flex-wrap gap-1">
                      {" "}
                      {guide.keyTopics.map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
                          {" "}
                          {topic}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <div className="mt-auto pt-4 border-t">
                    {" "}
                    <Button
                      asChild
                      className="w-full"
                      data-testid={`button-view-${guide.id}-guide`}
                    >
                      <Link href={guide.href}>
                        {" "}
                        Read Full Guide
                        <ArrowRight className="ml-2 h-4 w-4" />{" "}
                      </Link>
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            );
          })}
        </div>{" "}
        <Card className="bg-primary/5 border-primary/20" data-testid="card-cta-section">
          {" "}
          <CardContent className="p-8 text-center">
            {" "}
            <Shield className="w-12 h-12 text-primary mx-auto mb-4" />{" "}
            <h2 className="text-2xl font-bold mb-2">Access the Full Compliance Guidance Hub</h2>{" "}
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Sign in to access technical guides,
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {" "}
              <Button size="lg" asChild data-testid="button-login-cta">
                <a href="/login">
                  {" "}
                  Sign In for Full Access
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </a>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-request-demo">
                <Link href="/request-demo"> Request Demo</Link>
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <section className="mt-16" data-testid="section-why-compliance">
          {" "}
          <h2 className="text-2xl font-bold text-center mb-8">Why Compliance Matters</h2>{" "}
          <div className="grid md:grid-cols-3 gap-6">
            {" "}
            <div className="text-center p-6">
              {" "}
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {" "}
                <Shield className="w-6 h-6 text-primary" />{" "}
              </div>{" "}
              <h3 className="font-semibold mb-2">Avoid Penalties</h3>{" "}
              <p className="text-sm text-muted-foreground">
                Non-compliance can result in significant fines,
              </p>{" "}
            </div>{" "}
            <div className="text-center p-6">
              {" "}
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {" "}
                <CheckCircle2 className="w-6 h-6 text-primary" />{" "}
              </div>{" "}
              <h3 className="font-semibold mb-2">Build Trust</h3>{" "}
              <p className="text-sm text-muted-foreground">
                Demonstrate commitment to privacy and security to
              </p>{" "}
            </div>{" "}
            <div className="text-center p-6">
              {" "}
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {" "}
                <FileText className="w-6 h-6 text-primary" />{" "}
              </div>{" "}
              <h3 className="font-semibold mb-2">Operations</h3>{" "}
              <p className="text-sm text-muted-foreground">
                Structured compliance programs improve data governance
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </main>{" "}
      <footer className="border-t py-8 mt-12" data-testid="footer-guidance-hub">
        {" "}
        <div className="max-w-7xl mx-auto px-4">
          {" "}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
            {" "}
            <Link href="/" className="flex items-center gap-2" data-testid="link-footer-logo">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate logo"
                className="h-8 w-8 rounded-lg object-cover"
              />{" "}
              <span className="font-semibold">Halogate</span>{" "}
            </Link>{" "}
            <nav
              className="flex flex-wrap items-center justify-center gap-6"
              data-testid="nav-footer"
            >
              {" "}
              <Link
                href="/"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-home"
              >
                Home
              </Link>{" "}
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-pricing"
              >
                Pricing
              </Link>{" "}
              <Link
                href="/security"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-security"
              >
                Security
              </Link>{" "}
              <Link
                href="/request-demo"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-demo"
              >
                Request Demo
              </Link>{" "}
            </nav>{" "}
          </div>{" "}
          <div className="text-center text-sm text-muted-foreground">
            {" "}
            <p>
              These guides are for informational purposes only and do not constitute legal advice.
            </p>{" "}
            <p className="mt-2">
              &copy; {new Date().getFullYear()} Halogate. All rights reserved.
            </p>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}

export default function ComplianceGuidanceHub() {
  const params = useParams();
  const topic = params.topic;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: user } = useQuery({ queryKey: ["/api/auth/user"] });

  if (!user && !topic) {
    return <PublicGuidanceView />;
  }

  if (topic) {
    const resource = guidanceResources.find(
      (r) => r.id === topic || r.url === `/guidance/${topic}`,
    );
    if (resource) {
      return <GuidanceDetail resource={resource} />;
    }
  }

  const filteredResources = guidanceResources.filter((resource) => {
    if (
      searchTerm &&
      !resource.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !resource.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    if (selectedCategory && resource.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {" "}
      <div className="mb-6">
        {" "}
        <h1 className="text-2xl font-bold mb-2">Compliance Guidance Hub</h1>{" "}
        <p className="text-muted-foreground">guides, templates, and best practices</p>{" "}
      </div>{" "}
      <div className="flex flex-wrap gap-3 mb-6">
        {" "}
        <div className="flex-1 min-w-[250px]">
          {" "}
          <div className="relative">
            {" "}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />{" "}
            <Input
              placeholder="Search guidance..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search-guidance"
            />{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex gap-2 flex-wrap">
          {" "}
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            data-testid="button-filter-all"
          >
            {" "}
            All
          </Button>{" "}
          {Object.entries(categoryConfig).map(([key, config]) => (
            <Button
              key={key}
              variant={selectedCategory === key ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(key)}
              data-testid={`button-filter-${key}`}
            >
              {" "}
              <config.icon className="w-4 h-4 mr-1" /> {config.label}
            </Button>
          ))}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {" "}
        {filteredResources.map((resource) => {
          const categoryInfo = categoryConfig[resource.category];
          const CategoryIcon = categoryInfo.icon;
          const hasContent = !!resource.content;

          return (
            <Card
              key={resource.id}
              className="flex flex-col"
              data-testid={`card-guide-${resource.id}`}
            >
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <div className="flex items-start justify-between gap-2 mb-2">
                  {" "}
                  <Badge variant="outline" className="flex items-center gap-1">
                    {" "}
                    <CategoryIcon className="w-3 h-3" /> {categoryInfo.label}
                  </Badge>{" "}
                  <span className="text-xs text-muted-foreground">
                    {resource.estimatedReadTime}
                  </span>{" "}
                </div>{" "}
                <CardTitle className="text-lg">{resource.title}</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="flex-1 flex flex-col">
                {" "}
                <CardDescription className="mb-4 flex-1">
                  {" "}
                  {resource.description}
                </CardDescription>{" "}
                <div className="flex flex-wrap gap-1 mb-3">
                  {" "}
                  {resource.frameworks.map((fw) => (
                    <Badge key={fw} variant="secondary" className="text-xs">
                      {" "}
                      {fw}
                    </Badge>
                  ))}
                </div>{" "}
                {hasContent ? (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    data-testid={`button-view-${resource.id}`}
                  >
                    <Link href={`/guidance/${resource.id}`}>
                      {" "}
                      <BookOpen className="w-3 h-3 mr-1" /> View Guide
                    </Link>
                  </Button>
                ) : resource.url?.startsWith("/templates") ? (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    data-testid={`button-view-${resource.id}`}
                  >
                    <Link href={resource.url}>
                      {" "}
                      <FileText className="w-3 h-3 mr-1" /> View Template
                    </Link>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    data-testid={`button-view-${resource.id}`}
                  >
                    <Link href={`/guidance/${resource.id}`}>
                      {" "}
                      <BookOpen className="w-3 h-3 mr-1" /> View Guide
                    </Link>
                  </Button>
                )}
              </CardContent>{" "}
            </Card>
          );
        })}
      </div>{" "}
      {filteredResources.length === 0 && (
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <p className="text-center text-muted-foreground">
              {" "}
              No guidance resources match your search
            </p>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base flex items-center gap-2">
              {" "}
              <BookOpen className="w-4 h-4" /> Request Custom Guidance
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-sm text-muted-foreground mb-3">
              Need guidance on a specific compliance topic
            </p>{" "}
            <Button variant="outline" size="sm" asChild>
              <Link href="/support"> Contact Support</Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base flex items-center gap-2">
              {" "}
              <ExternalLink className="w-4 h-4" /> Regulatory Resources
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-sm text-muted-foreground mb-3">
              Access official regulatory guidance
            </p>{" "}
            <Button variant="outline" size="sm" asChild>
              <Link href="/regulatory-intelligence"> View Resources</Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-base flex items-center gap-2">
              {" "}
              <FileText className="w-4 h-4" /> Template Library
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-sm text-muted-foreground mb-3">
              Browse our full library of policy templates
            </p>{" "}
            <Button variant="outline" size="sm" asChild>
              <Link href="/policy-workspace?tab=template-library"> View Templates</Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
