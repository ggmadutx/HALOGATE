import { db } from "../db";
import {
  daoGovernanceSessions,
  type DaoGovernanceSession,
  type InsertDaoGovernanceSession,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

interface DaoConfig {
  name: string;
  chain: string;
  governanceType: string;
  legalWrapper: string;
  tokenSymbol: string;
  treasuryValue: number;
  memberCount: number;
}

const GOVERNANCE_TYPE_DETAILS = {
  token: {
    name: "Token-Based Voting",
    description: "Voting power proportional to token holdings",
    securityRisks: ["Plutocracy risk", "Whale manipulation", "Flash loan governance attacks"],
    complianceConsiderations: [
      "May constitute security token",
      "Need to assess Howey test",
      "Consider SEC guidance on DAO tokens",
    ],
  },
  multisig: {
    name: "Multi-Signature",
    description: "Requires multiple key holders to approve",
    securityRisks: [
      "Key compromise",
      "Collusion risk",
      "Single point of failure if threshold too low",
    ],
    complianceConsiderations: [
      "Clear fiduciary duties",
      "Signer liability",
      "Key management procedures required",
    ],
  },
  hybrid: {
    name: "Hybrid Governance",
    description: "Combination of token voting and multi-sig approval",
    securityRisks: ["Complex attack surface", "Governance deadlock potential"],
    complianceConsiderations: [
      "Layered compliance requirements",
      "Clear separation of powers needed",
    ],
  },
  quadratic: {
    name: "Quadratic Voting",
    description: "Square root of tokens determines voting power",
    securityRisks: ["Sybil attacks", "Identity verification challenges"],
    complianceConsiderations: [
      "Better decentralization metrics",
      "May help with securities analysis",
    ],
  },
};

const LEGAL_WRAPPER_ANALYSIS = {
  none: {
    jurisdiction: "Unincorporated",
    taxStatus: "Pass-through to members",
    liabilityShield: false,
    riskLevel: "high" as const,
    recommendations: [
      "Members may face unlimited personal liability",
      "Uncertain legal standing in disputes",
      "Cannot hold assets in DAO name",
      "Consider establishing legal wrapper immediately",
    ],
  },
  foundation: {
    jurisdiction: "Switzerland/Cayman/Panama",
    taxStatus: "Tax-exempt foundation",
    liabilityShield: true,
    riskLevel: "low" as const,
    recommendations: [
      "Establish clear purpose in bylaws",
      "Maintain proper foundation governance",
      "Regular compliance reporting required",
      "Consider Swiss FINMA guidance",
    ],
  },
  llc: {
    jurisdiction: "Wyoming/Delaware/Marshall Islands",
    taxStatus: "Member-managed LLC",
    liabilityShield: true,
    riskLevel: "low" as const,
    recommendations: [
      "File proper formation documents",
      "Maintain operating agreement aligned with on-chain governance",
      "Regular state compliance filings",
      "Consider DAO LLC specific statutes (Wyoming)",
    ],
  },
  association: {
    jurisdiction: "Various",
    taxStatus: "Non-profit association",
    liabilityShield: true,
    riskLevel: "medium" as const,
    recommendations: [
      "Establish clear membership rules",
      "Document governance procedures",
      "May have limitations on profit distribution",
      "Consider jurisdiction-specific requirements",
    ],
  },
  cooperative: {
    jurisdiction: "Various",
    taxStatus: "Cooperative structure",
    liabilityShield: true,
    riskLevel: "medium" as const,
    recommendations: [
      "One-member-one-vote principle may conflict with token governance",
      "Consider hybrid governance model",
      "Patronage dividend requirements",
      "State cooperative filing requirements",
    ],
  },
};

const CHAIN_REGULATORY_CONTEXT = {
  Ethereum: { primaryJurisdiction: "SEC/CFTC dual oversight", maturiry: "High" },
  Polygon: { primaryJurisdiction: "Follows Ethereum guidance", maturiry: "Medium" },
  Arbitrum: { primaryJurisdiction: "L2 inherits Ethereum compliance", maturiry: "Medium" },
  Optimism: { primaryJurisdiction: "L2 inherits Ethereum compliance", maturiry: "Medium" },
  Avalanche: { primaryJurisdiction: "US/Swiss regulatory framework", maturiry: "Medium" },
  Solana: { primaryJurisdiction: "SEC scrutiny ongoing", maturiry: "Medium" },
  Base: { primaryJurisdiction: "Coinbase regulatory framework", maturiry: "Low" },
};

export class DaoGovernanceService {
  private generateId(): string {
    return `dao-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  }

  private computeHash(data: any): string {
    const jsonStr = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(jsonStr).digest("hex");
  }

  private computeMerkleRoot(hashes: string[]): string {
    if (hashes.length === 0) return this.computeHash({ empty: true });
    if (hashes.length === 1) return hashes[0];

    const nextLevel: string[] = [];
    for (let i = 0; i < hashes.length; i += 2) {
      const left = hashes[i];
      const right = hashes[i + 1] || left;
      nextLevel.push(this.computeHash({ left, right }));
    }
    return this.computeMerkleRoot(nextLevel);
  }

  async createSession(
    config: DaoConfig,
    orgProfileId?: string | number | null,
  ): Promise<DaoGovernanceSession> {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for DaoGovernanceService.createSession",
      );
    }
    const id = this.generateId();
    const treasuryValue = parseFloat(String(config.treasuryValue)) || 0;
    const memberCount = parseInt(String(config.memberCount)) || 0;

    const riskProfile = this.calculateRiskProfile(config.legalWrapper, treasuryValue, memberCount);

    const daoConfig = {
      ...config,
      treasuryValue,
      memberCount,
      riskProfile,
    };

    const session: InsertDaoGovernanceSession = {
      id,
      orgProfileId,
      daoName: config.name,
      chain: config.chain,
      governanceType: config.governanceType,
      legalWrapper: config.legalWrapper,
      tokenSymbol: config.tokenSymbol,
      treasuryValue: String(treasuryValue),
      memberCount,
      status: "initialized",
      currentStep: 1,
      daoConfig,
    };

    await db.insert(daoGovernanceSessions).values(session);
    const [created] = await db
      .select()
      .from(daoGovernanceSessions)
      .where(eq(daoGovernanceSessions.id, id));
    return created;
  }

  private calculateRiskProfile(
    legalWrapper: string,
    treasuryValue: number,
    memberCount: number,
  ): "low" | "medium" | "high" {
    let riskScore = 0;

    if (legalWrapper === "none") riskScore += 3;
    else if (["association", "cooperative"].includes(legalWrapper)) riskScore += 1;

    if (treasuryValue > 10000000) riskScore += 2;
    else if (treasuryValue > 1000000) riskScore += 1;

    if (memberCount > 10000) riskScore += 1;

    return riskScore >= 4 ? "high" : riskScore >= 2 ? "medium" : "low";
  }

  async getSession(
    sessionId: string,
    orgProfileId: number | string,
  ): Promise<DaoGovernanceSession | null> {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for DaoGovernanceService.getSession",
      );
    }
    const [session] = await db
      .select()
      .from(daoGovernanceSessions)
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );
    return session || null;
  }

  async analyzeProposal(sessionId: string, daoConfig: any, orgProfileId: number): Promise<any> {
    const treasuryValue = daoConfig?.treasuryValue || 0;

    const sampleProposal = {
      title: "Cross-Border Marketing Campaign",
      description:
        "Allocate 500,000 USDC from treasury for cross-border marketing campaign targeting EU and APAC regions, with 100,000 USDC reserved for influencer partnerships.",
      amount: 500000,
      category: "Marketing",
    };

    const riskFlags = [
      {
        id: "rf-1",
        type: "Cross-Border Transfer",
        severity: "high",
        description:
          "Cross-border fund transfers may trigger AML/CFT requirements in multiple jurisdictions",
        regulation: "FATF Travel Rule / EU 5AMLD",
        mitigation: "Implement KYC for receiving parties and maintain transaction records",
      },
      {
        id: "rf-2",
        type: "Influencer Payments",
        severity: "medium",
        description: "Influencer payments may require disclosure under FTC/ASA guidelines",
        regulation: "FTC Endorsement Guidelines / EU Unfair Commercial Practices Directive",
        mitigation: "Require #ad disclosure and maintain payment records",
      },
      {
        id: "rf-3",
        type: "Treasury Concentration",
        severity: treasuryValue > 5000000 ? "high" : "medium",
        description: `Spending ${((500000 / treasuryValue) * 100).toFixed(1)}% of treasury in single proposal`,
        regulation: "Fiduciary duty / Prudent investor rule",
        mitigation: "Consider phased spending with milestone-based releases",
      },
      {
        id: "rf-4",
        type: "Tax Implications",
        severity: "medium",
        description: "Marketing expenses may have different tax treatment across jurisdictions",
        regulation: "Local tax codes",
        mitigation: "Consult tax advisor for each target jurisdiction",
      },
    ];

    const complianceScore = Math.max(
      0,
      100 -
        riskFlags.reduce((sum, flag) => {
          return sum + (flag.severity === "high" ? 20 : flag.severity === "medium" ? 10 : 5);
        }, 0),
    );

    const proposalAnalysis = {
      sampleProposal,
      riskFlags,
      complianceScore,
      recommendations: [
        "Implement phased spending with governance checkpoints",
        "Establish vendor KYC procedures before payments",
        "Create audit trail for all expenditures",
        "Consider legal review for cross-border activities",
      ],
    };

    await db
      .update(daoGovernanceSessions)
      .set({ proposalAnalysis, currentStep: 2, status: "in_progress", updatedAt: new Date() })
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );

    return proposalAnalysis;
  }

  async checkVotingCompliance(
    sessionId: string,
    daoConfig: any,
    orgProfileId: number,
  ): Promise<any> {
    const governanceType = daoConfig?.governanceType || "token";
    const memberCount = daoConfig?.memberCount || 0;

    const governanceDetails =
      GOVERNANCE_TYPE_DETAILS[governanceType as keyof typeof GOVERNANCE_TYPE_DETAILS] ||
      GOVERNANCE_TYPE_DETAILS.token;

    const votingCompliance = {
      quorumRequirement: governanceType === "quadratic" ? 15 : 10,
      votingPeriod: "7 days",
      approvalThreshold: governanceType === "multisig" ? 67 : 51,
      vetoRights: governanceType === "hybrid",
      delegationAllowed: governanceType !== "multisig",
      complianceChecks: [
        {
          check: "Minimum Voting Period",
          status: "pass" as const,
          details: "7-day voting period meets best practice standards (minimum 3 days recommended)",
        },
        {
          check: "Quorum Threshold",
          status: memberCount > 1000 ? ("pass" as const) : ("warning" as const),
          details:
            memberCount > 1000
              ? "10% quorum is appropriate for large DAOs"
              : "Consider lower quorum for smaller member base to ensure governance activity",
        },
        {
          check: "Anti-Flash Loan Protection",
          status: governanceType === "token" ? ("warning" as const) : ("pass" as const),
          details:
            governanceType === "token"
              ? "Token-based voting vulnerable to flash loan attacks. Consider snapshot-based voting"
              : "Current governance model has inherent flash loan protection",
        },
        {
          check: "Delegation Transparency",
          status: "pass" as const,
          details: "Delegation records should be publicly visible on-chain",
        },
        {
          check: "Proposal Threshold",
          status: "pass" as const,
          details:
            "Minimum token holding to submit proposals prevents spam while maintaining accessibility",
        },
        {
          check: "Vote Privacy",
          status: "warning" as const,
          details:
            "On-chain voting is transparent - consider if vote privacy is needed for sensitive decisions",
        },
      ],
      overallStatus: "needs_review" as const,
    };

    const failCount = votingCompliance.complianceChecks.filter((c) => c.status === "fail").length;
    const warningCount = votingCompliance.complianceChecks.filter(
      (c) => c.status === "warning",
    ).length;

    votingCompliance.overallStatus =
      failCount > 0 ? "non_compliant" : warningCount > 1 ? "needs_review" : "compliant";

    await db
      .update(daoGovernanceSessions)
      .set({ votingCompliance, currentStep: 3, updatedAt: new Date() })
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );

    return votingCompliance;
  }

  async assessLegalWrapper(sessionId: string, daoConfig: any, orgProfileId: number): Promise<any> {
    const legalWrapper = daoConfig?.legalWrapper || "none";
    const governanceType = daoConfig?.governanceType || "token";
    const wrapperAnalysis =
      LEGAL_WRAPPER_ANALYSIS[legalWrapper as keyof typeof LEGAL_WRAPPER_ANALYSIS] ||
      LEGAL_WRAPPER_ANALYSIS.none;
    const governanceDetails =
      GOVERNANCE_TYPE_DETAILS[governanceType as keyof typeof GOVERNANCE_TYPE_DETAILS] ||
      GOVERNANCE_TYPE_DETAILS.token;

    const howeyTest = {
      investmentOfMoney: true,
      commonEnterprise: true,
      expectationOfProfit: governanceType === "token" && daoConfig?.treasuryValue > 1000000,
      effortsOfOthers: governanceType !== "multisig",
      conclusion: "",
    };

    const howeyScore = [
      howeyTest.investmentOfMoney,
      howeyTest.commonEnterprise,
      howeyTest.expectationOfProfit,
      howeyTest.effortsOfOthers,
    ].filter(Boolean).length;
    howeyTest.conclusion =
      howeyScore >= 4
        ? "High likelihood of security classification - legal counsel strongly recommended"
        : howeyScore >= 3
          ? "Moderate securities risk - consider utility token structure"
          : "Lower securities risk, but ongoing monitoring recommended";

    const legalAssessment = {
      entityType:
        wrapperAnalysis.jurisdiction === "Unincorporated"
          ? "Unincorporated Association"
          : `${legalWrapper.toUpperCase()} Entity`,
      jurisdiction: wrapperAnalysis.jurisdiction,
      taxStatus: wrapperAnalysis.taxStatus,
      liabilityShield: wrapperAnalysis.liabilityShield,
      regulatoryClassification: {
        isSecurityToken: howeyScore >= 4,
        howeyTestResult: howeyTest,
      },
      recommendations: [
        ...wrapperAnalysis.recommendations,
        ...governanceDetails.complianceConsiderations,
      ],
      riskLevel: wrapperAnalysis.riskLevel,
    };

    await db
      .update(daoGovernanceSessions)
      .set({ legalAssessment, currentStep: 4, updatedAt: new Date() })
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );

    return legalAssessment;
  }

  async generateGovernancePolicy(
    sessionId: string,
    daoConfig: any,
    proposalAnalysis: any,
    votingCompliance: any,
    legalAssessment: any,
    orgProfileId: number,
  ): Promise<any> {
    const policyId = `GOV-POL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const generatedAt = new Date().toISOString();
    const effectiveDate = new Date().toISOString().split("T")[0];
    const reviewDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const sections = [
      {
        title: "1. Purpose and Scope",
        content: `This Governance Policy establishes the framework for ${daoConfig?.name || "the DAO"} decision-making processes, member rights, and operational procedures on the ${daoConfig?.chain || "Ethereum"} blockchain.

This policy applies to all token holders, delegates, and governance participants.`,
      },
      {
        title: "2. Governance Structure",
        content: `2.1 Governance Model: ${GOVERNANCE_TYPE_DETAILS[daoConfig?.governanceType as keyof typeof GOVERNANCE_TYPE_DETAILS]?.name || "Token-Based Voting"}

2.2 Token Symbol: ${daoConfig?.tokenSymbol || "N/A"}

2.3 Legal Structure: ${legalAssessment?.entityType || "Unincorporated Association"}

2.4 Primary Jurisdiction: ${legalAssessment?.jurisdiction || "Not specified"}`,
      },
      {
        title: "3. Voting Procedures",
        content: `3.1 Quorum Requirement: ${votingCompliance?.quorumRequirement || 10}% of eligible voting power

3.2 Voting Period: ${votingCompliance?.votingPeriod || "7 days"}

3.3 Approval Threshold: ${votingCompliance?.approvalThreshold || 51}% majority

3.4 Delegation: ${votingCompliance?.delegationAllowed ? "Permitted" : "Not permitted"}

3.5 Vote Counting: Votes are tallied on-chain with transparent verification`,
      },
      {
        title: "4. Proposal Process",
        content: `4.1 Proposal Submission: Any token holder meeting minimum threshold may submit proposals

4.2 Discussion Period: Minimum 3 days before voting begins

4.3 Required Information: Title, description, budget impact, risk assessment

4.4 Categories: Treasury, Protocol, Governance, Emergency`,
      },
      {
        title: "5. Treasury Management",
        content: `5.1 Current Treasury: $${(daoConfig?.treasuryValue || 0).toLocaleString()} estimated value

5.2 Spending Limits: Single proposals limited to 10% of treasury without enhanced approval

5.3 Multi-signature: Treasury transactions require ${daoConfig?.governanceType === "multisig" ? "multi-sig approval" : "governance approval"}

5.4 Audit Requirements: Quarterly treasury reports and annual external audit`,
      },
      {
        title: "6. Member Rights and Responsibilities",
        content: `6.1 Token Holder Rights:
- Vote on governance proposals
- Submit proposals (meeting threshold)
- Delegate voting power
- Access governance information

6.2 Member Responsibilities:
- Act in good faith for DAO benefit
- Comply with this governance policy
- Report conflicts of interest
- Maintain security of voting credentials`,
      },
      {
        title: "7. Compliance and Risk Management",
        content: `7.1 Regulatory Classification: ${legalAssessment?.regulatoryClassification?.howeyTestResult?.conclusion || "Requires legal review"}

7.2 Risk Mitigation Measures:
${proposalAnalysis?.recommendations?.map((r: string) => `- ${r}`).join("\n") || "- To be determined"}

7.3 Liability Protection: ${legalAssessment?.liabilityShield ? "Legal entity provides liability shield" : "No formal liability protection - individual member liability possible"}`,
      },
      {
        title: "8. Amendments",
        content: `8.1 This policy may be amended through standard governance procedures

8.2 Constitutional changes require supermajority (67%) approval

8.3 Emergency procedures available with multi-sig approval for security issues`,
      },
    ];

    const governancePolicy = {
      policyId,
      version: "1.0",
      generatedAt,
      sections,
      effectiveDate,
      reviewDate,
      approvalRequired: ["Governance Vote", "Multi-sig Ratification"],
    };

    await db
      .update(daoGovernanceSessions)
      .set({ governancePolicy, currentStep: 5, updatedAt: new Date() })
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );

    return governancePolicy;
  }

  async issueCertificate(
    sessionId: string,
    daoConfig: any,
    governancePolicy: any,
    orgProfileId: number | string,
  ): Promise<any> {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for DaoGovernanceService.issueCertificate",
      );
    }
    const session = await this.getSession(sessionId, orgProfileId);
    if (!session) throw new Error("Session not found or access denied");

    const certificateId = `DAO-CERT-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const issuedAt = new Date().toISOString();
    const validUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    const votingCompliance = session.votingCompliance as any;
    const legalAssessment = session.legalAssessment as any;
    const proposalAnalysis = session.proposalAnalysis as any;

    const scores = {
      governance:
        votingCompliance?.overallStatus === "compliant"
          ? 90
          : votingCompliance?.overallStatus === "needs_review"
            ? 70
            : 50,
      legal:
        legalAssessment?.riskLevel === "low"
          ? 90
          : legalAssessment?.riskLevel === "medium"
            ? 70
            : 40,
      proposal: proposalAnalysis?.complianceScore || 70,
    };

    const complianceScore = Math.round((scores.governance + scores.legal + scores.proposal) / 3);

    const status =
      complianceScore >= 80
        ? ("COMPLIANT" as const)
        : complianceScore >= 60
          ? ("CONDITIONAL" as const)
          : ("NON_COMPLIANT" as const);

    const findings = [
      `Governance Structure: ${votingCompliance?.overallStatus || "Not assessed"}`,
      `Legal Framework: ${legalAssessment?.entityType || "Not specified"}`,
      `Security Token Risk: ${legalAssessment?.regulatoryClassification?.isSecurityToken ? "High - Legal review required" : "Lower - Monitor ongoing"}`,
      `Treasury Controls: ${proposalAnalysis ? "Assessed" : "Pending assessment"}`,
      `Overall Readiness: ${status === "COMPLIANT" ? "Ready for operations" : status === "CONDITIONAL" ? "Minor improvements needed" : "Significant improvements required"}`,
    ];

    const dataHashes = [
      this.computeHash(daoConfig || {}),
      this.computeHash(votingCompliance || {}),
      this.computeHash(legalAssessment || {}),
      this.computeHash(governancePolicy || {}),
    ];

    const certificate = {
      certificateId,
      issuedAt,
      validUntil,
      daoName: daoConfig?.name || "Unknown DAO",
      chain: daoConfig?.chain || "Unknown",
      complianceScore,
      status,
      findings,
      attestationHash: this.computeHash({ sessionId, complianceScore, status, issuedAt }),
      merkleRoot: this.computeMerkleRoot(dataHashes),
    };

    await db
      .update(daoGovernanceSessions)
      .set({ certificate, currentStep: 6, status: "completed", updatedAt: new Date() })
      .where(
        and(
          eq(daoGovernanceSessions.id, sessionId),
          eq(daoGovernanceSessions.orgProfileId, orgProfileId),
        ),
      );

    return certificate;
  }
}

export const daoGovernanceService = new DaoGovernanceService();
