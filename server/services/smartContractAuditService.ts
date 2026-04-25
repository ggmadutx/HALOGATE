import { db } from "../db";
import {
  smartContractAuditSessions,
  type SmartContractAuditSession,
  type InsertSmartContractAuditSession,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

interface SecurityFinding {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  category: string;
  description: string;
  line?: number;
  code?: string;
  recommendation?: string;
}

interface PrivacyFinding {
  id: string;
  type: string;
  risk: string;
  description: string;
  mitigation: string;
  gdprRelevant: boolean;
}

const SECURITY_PATTERNS = {
  solidity: {
    reentrancy: {
      pattern: /\.call\{value:/,
      title: "Potential Reentrancy Vulnerability",
      severity: "critical" as const,
      category: "Reentrancy",
      description:
        "External call with value transfer detected. If state changes occur after this call, the contract may be vulnerable to reentrancy attacks.",
      recommendation:
        "Use the checks-effects-interactions pattern. Update state before making external calls, or use ReentrancyGuard from OpenZeppelin.",
    },
    uncheckedTransfer: {
      pattern: /transfer\(/,
      title: "Unchecked Transfer Return Value",
      severity: "medium" as const,
      category: "Error Handling",
      description:
        "Transfer call detected. While transfer() reverts on failure, consider using SafeTransfer for ERC20 tokens.",
      recommendation:
        "For ETH transfers, transfer() is generally safe. For ERC20, use SafeERC20 library.",
    },
    integerOverflow: {
      pattern: /\+\+|\+=|--|-=/,
      title: "Potential Integer Overflow/Underflow",
      severity: "low" as const,
      category: "Arithmetic",
      description:
        "Arithmetic operations detected. Solidity 0.8+ has built-in overflow checks, but unchecked blocks should be reviewed.",
      recommendation:
        "Verify Solidity version is 0.8.0 or higher for automatic overflow protection.",
    },
    txOrigin: {
      pattern: /tx\.origin/,
      title: "Use of tx.origin for Authorization",
      severity: "high" as const,
      category: "Access Control",
      description:
        "tx.origin used for authorization. This is vulnerable to phishing attacks where a malicious contract calls your contract.",
      recommendation: "Use msg.sender instead of tx.origin for authorization checks.",
    },
    publicMappingPII: {
      pattern: /public\s+mapping.*\b(name|email|address|phone|ssn|id)\b/i,
      title: "Public Mapping May Expose PII",
      severity: "high" as const,
      category: "Privacy",
      description:
        "Public mapping with potentially sensitive field names detected. On-chain data is publicly visible.",
      recommendation:
        "Store PII off-chain or use encryption/hashing. Consider using privacy-preserving techniques.",
    },
    eventLoggingPII: {
      pattern: /emit\s+\w+\(.*\b(name|email|address|phone)\b/i,
      title: "Event May Log PII",
      severity: "medium" as const,
      category: "Privacy",
      description:
        "Event emission with potentially sensitive data. Events are permanently stored on-chain and publicly visible.",
      recommendation:
        "Avoid logging PII in events. Use indexed parameters only for non-sensitive search keys.",
    },
    noAccessControl: {
      pattern: /function\s+\w+\s*\([^)]*\)\s+external(?!\s+only)/i,
      title: "External Function Without Access Control",
      severity: "medium" as const,
      category: "Access Control",
      description:
        "External function without apparent access control modifier. Verify if unrestricted access is intended.",
      recommendation: "Add access control modifiers (onlyOwner, onlyAdmin) to sensitive functions.",
    },
    hardcodedAddress: {
      pattern: /0x[a-fA-F0-9]{40}/,
      title: "Hardcoded Address Detected",
      severity: "info" as const,
      category: "Best Practices",
      description:
        "Hardcoded Ethereum address found. Consider using configuration patterns for flexibility.",
      recommendation:
        "Use constructor parameters or admin-settable addresses for better upgradability.",
    },
    selfDestruct: {
      pattern: /selfdestruct/,
      title: "Selfdestruct Usage",
      severity: "high" as const,
      category: "Security",
      description:
        "selfdestruct can permanently destroy the contract and send all funds to specified address.",
      recommendation: "Ensure selfdestruct is protected with multi-sig or time-lock mechanisms.",
    },
    delegateCall: {
      pattern: /delegatecall/,
      title: "Delegatecall Usage",
      severity: "high" as const,
      category: "Security",
      description:
        "delegatecall executes code in the context of the calling contract. Malicious targets can corrupt state.",
      recommendation:
        "Only delegatecall to trusted, verified contracts. Consider using proxy patterns carefully.",
    },
  },
  vyper: {
    reentrancy: {
      pattern: /send\(|raw_call\(/,
      title: "Potential Reentrancy in Vyper",
      severity: "high" as const,
      category: "Reentrancy",
      description:
        "External call detected. Vyper has some built-in reentrancy protection but cross-function reentrancy is possible.",
      recommendation: "Use @nonreentrant decorator on functions with external calls.",
    },
  },
  rust: {
    unsafeBlock: {
      pattern: /unsafe\s*\{/,
      title: "Unsafe Block Detected",
      severity: "medium" as const,
      category: "Memory Safety",
      description: "Unsafe Rust block bypasses safety guarantees. Requires careful review.",
      recommendation: "Minimize unsafe code and document invariants that must be maintained.",
    },
  },
};

const PRIVACY_PATTERNS = [
  {
    pattern: /\b(name|email|phone|ssn|dob|address)\b/i,
    type: "PII Storage",
    risk: "high",
    description: "Potential personally identifiable information stored on-chain",
    mitigation: "Use off-chain storage with on-chain hash references",
    gdprRelevant: true,
  },
  {
    pattern: /emit\s+\w+/,
    type: "Event Logging",
    risk: "medium",
    description: "Events are permanently stored and publicly visible",
    mitigation: "Ensure no sensitive data in event parameters",
    gdprRelevant: true,
  },
  {
    pattern: /public\s+(mapping|struct)/,
    type: "Public Data Structure",
    risk: "medium",
    description: "Public data structures expose all stored data",
    mitigation: "Use private storage with getter functions that enforce access control",
    gdprRelevant: true,
  },
  {
    pattern: /\bbalance\b/i,
    type: "Financial Data",
    risk: "low",
    description: "Balance information is publicly visible",
    mitigation: "Consider privacy-preserving balance mechanisms if required",
    gdprRelevant: false,
  },
];

const CWE_MAPPINGS: Record<string, { cweid: string; owasp: string }> = {
  Reentrancy: { cweid: "CWE-841", owasp: "A01:2021-Broken Access Control" },
  "Access Control": { cweid: "CWE-284", owasp: "A01:2021-Broken Access Control" },
  Arithmetic: { cweid: "CWE-190", owasp: "A03:2021-Injection" },
  "Error Handling": { cweid: "CWE-755", owasp: "A05:2021-Security Misconfiguration" },
  Privacy: { cweid: "CWE-359", owasp: "A02:2021-Cryptographic Failures" },
  "Best Practices": { cweid: "CWE-710", owasp: "A04:2021-Insecure Design" },
  Security: { cweid: "CWE-749", owasp: "A07:2021-Identification and Authentication Failures" },
  "Memory Safety": { cweid: "CWE-119", owasp: "A06:2021-Vulnerable and Outdated Components" },
};

export class SmartContractAuditService {
  private generateId(): string {
    return `sca-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  }

  private computeHash(data: any): string {
    const jsonStr = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(jsonStr).digest("hex");
  }

  async createSession(
    contractName: string,
    language: string,
    contractCode: string,
    orgProfileId: number | string,
  ): Promise<SmartContractAuditSession> {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for SmartContractAuditService.createSession",
      );
    }
    const id = this.generateId();

    const session: InsertSmartContractAuditSession = {
      id,
      orgProfileId,
      contractName,
      language,
      contractCode,
      status: "initialized",
      currentStep: 1,
    };

    await db.insert(smartContractAuditSessions).values(session);
    const [created] = await db
      .select()
      .from(smartContractAuditSessions)
      .where(eq(smartContractAuditSessions.id, id));
    return created;
  }

  async getSession(
    sessionId: string,
    orgProfileId: number | string,
  ): Promise<SmartContractAuditSession | null> {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for SmartContractAuditService.getSession",
      );
    }
    const [session] = await db
      .select()
      .from(smartContractAuditSessions)
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );
    return session || null;
  }

  async runStaticAnalysis(
    sessionId: string,
    contractCode: string,
    language: string,
    orgProfileId: number,
  ): Promise<any> {
    const startTime = Date.now();
    const findings: SecurityFinding[] = [];
    const lines = contractCode.split("\n");

    const patterns =
      SECURITY_PATTERNS[language as keyof typeof SECURITY_PATTERNS] || SECURITY_PATTERNS.solidity;

    Object.entries(patterns).forEach(([key, check]) => {
      lines.forEach((line, lineNum) => {
        if (check.pattern.test(line)) {
          findings.push({
            id: `${key}-${lineNum}`,
            title: check.title,
            severity: check.severity,
            category: check.category,
            description: check.description,
            line: lineNum + 1,
            code: line.trim(),
            recommendation: check.recommendation,
          });
        }
      });
    });

    const summary = {
      critical: findings.filter((f) => f.severity === "critical").length,
      high: findings.filter((f) => f.severity === "high").length,
      medium: findings.filter((f) => f.severity === "medium").length,
      low: findings.filter((f) => f.severity === "low").length,
      info: findings.filter((f) => f.severity === "info").length,
      total: findings.length,
    };

    const staticAnalysis = {
      findings,
      summary,
      scanDuration: Date.now() - startTime,
    };

    await db
      .update(smartContractAuditSessions)
      .set({ staticAnalysis, currentStep: 2, status: "in_progress", updatedAt: new Date() })
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );

    return staticAnalysis;
  }

  async runPrivacyImpactScan(
    sessionId: string,
    contractCode: string,
    orgProfileId: number,
  ): Promise<any> {
    const findings: PrivacyFinding[] = [];
    const lines = contractCode.split("\n");

    PRIVACY_PATTERNS.forEach((pattern, idx) => {
      lines.forEach((line, lineNum) => {
        if (pattern.pattern.test(line)) {
          const existingFinding = findings.find((f) => f.type === pattern.type);
          if (!existingFinding) {
            findings.push({
              id: `privacy-${idx}-${lineNum}`,
              type: pattern.type,
              risk: pattern.risk,
              description: `${pattern.description} (line ${lineNum + 1})`,
              mitigation: pattern.mitigation,
              gdprRelevant: pattern.gdprRelevant,
            });
          }
        }
      });
    });

    const highRiskCount = findings.filter((f) => f.risk === "high").length;
    const piiExposureRisk = highRiskCount > 2 ? "high" : highRiskCount > 0 ? "medium" : "low";

    const privacyImpact = {
      findings,
      piiExposureRisk,
      dataRetentionIssues:
        findings.filter((f) => f.type === "Event Logging").length > 0
          ? ["Events create permanent, immutable records"]
          : [],
      consentMechanisms: [],
      overallRisk:
        piiExposureRisk === "high"
          ? "Requires immediate attention"
          : piiExposureRisk === "medium"
            ? "Review recommended"
            : "Low risk",
    };

    await db
      .update(smartContractAuditSessions)
      .set({ privacyImpact, currentStep: 3, updatedAt: new Date() })
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );

    return privacyImpact;
  }

  async classifyVulnerabilities(
    sessionId: string,
    staticAnalysis: any,
    privacyImpact: any,
    orgProfileId: number,
  ): Promise<any> {
    const allFindings = [
      ...(staticAnalysis?.findings || []),
      ...(privacyImpact?.findings || []).map((f: any) => ({
        ...f,
        severity: f.risk,
        category: "Privacy",
      })),
    ];

    const classifications = allFindings.map((finding: any, idx: number) => {
      const mapping = CWE_MAPPINGS[finding.category] || { cweid: "CWE-000", owasp: "Unknown" };
      const severityScore = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };

      return {
        findingId: finding.id || `finding-${idx}`,
        cweid: mapping.cweid,
        owasp: mapping.owasp,
        severity: finding.severity,
        exploitability:
          finding.severity === "critical"
            ? "Easy"
            : finding.severity === "high"
              ? "Moderate"
              : "Difficult",
        impact: finding.severity === "critical" || finding.severity === "high" ? "High" : "Medium",
        priority: severityScore[finding.severity as keyof typeof severityScore] || 0,
      };
    });

    classifications.sort((a, b) => b.priority - a.priority);

    const riskMatrix = {
      critical: classifications.filter((c) => c.severity === "critical").map((c) => c.findingId),
      high: classifications.filter((c) => c.severity === "high").map((c) => c.findingId),
      medium: classifications.filter((c) => c.severity === "medium").map((c) => c.findingId),
      low: classifications
        .filter((c) => c.severity === "low" || c.severity === "info")
        .map((c) => c.findingId),
    };

    const totalScore = classifications.reduce((sum, c) => sum + c.priority, 0);
    const maxPossibleScore = classifications.length * 4;
    const overallRiskScore =
      maxPossibleScore > 0 ? Math.round((1 - totalScore / maxPossibleScore) * 100) : 100;

    const vulnerabilityClassification = {
      classifications,
      riskMatrix,
      overallRiskScore,
    };

    await db
      .update(smartContractAuditSessions)
      .set({ vulnerabilityClassification, currentStep: 4, updatedAt: new Date() })
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );

    return vulnerabilityClassification;
  }

  async generateRemediationRoadmap(
    sessionId: string,
    vulnerabilityClassification: any,
    contractName: string,
    orgProfileId: number,
  ): Promise<any> {
    const classifications = vulnerabilityClassification?.classifications || [];

    const phases = [
      {
        id: "phase-1",
        name: "Critical Security Fixes",
        priority: 1,
        findings: classifications
          .filter((c: any) => c.severity === "critical")
          .map((c: any) => c.findingId),
        estimatedEffort: "1-2 days",
        recommendations: [
          {
            title: "Implement Reentrancy Guard",
            description: "Add OpenZeppelin ReentrancyGuard to all functions with external calls",
            codeExample: `import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract ${contractName} is ReentrancyGuard {
    function withdraw(uint256 amount) external nonReentrant {
        // Safe implementation
    }
}`,
          },
        ],
      },
      {
        id: "phase-2",
        name: "High Priority Remediations",
        priority: 2,
        findings: classifications
          .filter((c: any) => c.severity === "high")
          .map((c: any) => c.findingId),
        estimatedEffort: "2-3 days",
        recommendations: [
          {
            title: "Replace tx.origin with msg.sender",
            description: "Update all authorization checks to use msg.sender instead of tx.origin",
            codeExample: `require(msg.sender == owner, "Not authorized");`,
          },
          {
            title: "Add Access Control",
            description: "Implement role-based access control for sensitive functions",
            codeExample: `import "@openzeppelin/contracts/access/Ownable.sol";`,
          },
        ],
      },
      {
        id: "phase-3",
        name: "Privacy Enhancements",
        priority: 3,
        findings: classifications
          .filter((c: any) => c.cweid === "CWE-359")
          .map((c: any) => c.findingId),
        estimatedEffort: "3-5 days",
        recommendations: [
          {
            title: "Move PII Off-Chain",
            description: "Store only hashes of sensitive data on-chain with off-chain storage",
            codeExample: `mapping(address => bytes32) public userDataHash; // Store hash, not data`,
          },
        ],
      },
      {
        id: "phase-4",
        name: "Best Practice Improvements",
        priority: 4,
        findings: classifications
          .filter((c: any) => c.severity === "medium" || c.severity === "low")
          .map((c: any) => c.findingId),
        estimatedEffort: "1-2 days",
        recommendations: [
          {
            title: "Add Comprehensive Testing",
            description: "Achieve 100% test coverage for all security-critical functions",
          },
        ],
      },
    ].filter((phase) => phase.findings.length > 0);

    const quickWins = classifications
      .filter((c: any) => c.severity === "low" || c.severity === "info")
      .slice(0, 3)
      .map((c: any) => c.findingId);

    const remediationRoadmap = {
      phases,
      estimatedTotalEffort: phases.length > 2 ? "1-2 weeks" : "3-5 days",
      quickWins,
    };

    await db
      .update(smartContractAuditSessions)
      .set({ remediationRoadmap, currentStep: 5, updatedAt: new Date() })
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );

    return remediationRoadmap;
  }

  async generateAuditPack(
    sessionId: string,
    contractName: string,
    language: string,
    staticAnalysis: any,
    privacyImpact: any,
    vulnerabilityClassification: any,
    remediationRoadmap: any,
    orgProfileId: number,
  ): Promise<any> {
    const packId = `AUDIT-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const generatedAt = new Date().toISOString();

    const summary = staticAnalysis?.summary || {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      total: 0,
    };
    const securityScore = vulnerabilityClassification?.overallRiskScore || 100;

    const executiveSummary = `Smart Contract Audit Preparation Pack for ${contractName}

Security Assessment Score: ${securityScore}/100

This audit preparation pack provides a comprehensive security assessment of the ${contractName} smart contract written in ${language}. 

Key Findings:
- ${summary.critical} Critical issues requiring immediate attention
- ${summary.high} High severity vulnerabilities identified
- ${summary.medium} Medium severity issues for review
- ${summary.low + (summary.info || 0)} Low/Informational findings

Privacy Impact: ${privacyImpact?.overallRisk || "Assessment pending"}

Recommendation: ${securityScore >= 80 ? "Contract is suitable for audit engagement" : securityScore >= 60 ? "Address critical issues before formal audit" : "Significant remediation required before audit"}`;

    const sections = [
      {
        title: "1. Executive Summary",
        content: executiveSummary,
      },
      {
        title: "2. Security Findings",
        content: JSON.stringify(staticAnalysis?.findings || [], null, 2),
      },
      {
        title: "3. Privacy Impact Assessment",
        content: `PII Exposure Risk: ${privacyImpact?.piiExposureRisk || "N/A"}\n\nFindings:\n${JSON.stringify(privacyImpact?.findings || [], null, 2)}`,
      },
      {
        title: "4. Vulnerability Classification",
        content: `Risk Matrix:\n${JSON.stringify(vulnerabilityClassification?.riskMatrix || {}, null, 2)}`,
      },
      {
        title: "5. Remediation Roadmap",
        content: `Estimated Total Effort: ${remediationRoadmap?.estimatedTotalEffort || "N/A"}\n\nPhases:\n${JSON.stringify(remediationRoadmap?.phases || [], null, 2)}`,
      },
      {
        title: "6. Recommendations",
        content:
          "1. Address all critical and high severity findings before engaging auditors\n2. Implement comprehensive test coverage\n3. Consider formal verification for critical functions\n4. Document all state-changing functions\n5. Establish incident response procedures",
      },
    ];

    const attestation = {
      hash: this.computeHash({
        contractName,
        staticAnalysis,
        privacyImpact,
        vulnerabilityClassification,
      }),
      timestamp: generatedAt,
      version: "1.0.0",
    };

    const auditPack = {
      packId,
      generatedAt,
      contractName,
      language,
      executiveSummary,
      securityScore,
      findingsCount: {
        critical: summary.critical,
        high: summary.high,
        medium: summary.medium,
        low: summary.low,
      },
      sections,
      recommendations: [
        "Complete remediation of critical and high severity findings",
        "Increase test coverage to 100%",
        "Add NatSpec documentation to all public functions",
        "Consider implementing upgradeability pattern",
        "Engage professional auditors after internal review",
      ],
      attestation,
    };

    await db
      .update(smartContractAuditSessions)
      .set({ auditPack, currentStep: 6, status: "completed", updatedAt: new Date() })
      .where(
        and(
          eq(smartContractAuditSessions.id, sessionId),
          eq(smartContractAuditSessions.orgProfileId, orgProfileId),
        ),
      );

    return auditPack;
  }
}

export const smartContractAuditService = new SmartContractAuditService();
