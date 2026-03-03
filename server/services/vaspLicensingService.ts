import { db } from "../db";
import { vaspLicensingSessions, type VaspLicensingSession, type InsertVaspLicensingSession } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

const JURISDICTION_DETAILS: Record<string, {
  name: string;
  region: string;
  regulator: string;
  framework: string;
  licenseTypes: string[];
  estimatedTimeline: string;
  complexity: "LOW" | "MEDIUM" | "HIGH" | "VERY HIGH";
  capitalRequirement: string;
  minimumCapital: number;
  currency: string;
  requiredDocuments: Array<{ id: string; name: string; category: string; required: boolean }>;
  amlRequirements: string[];
  fitProperRequirements: string[];
}> = {
  EU_MICA: {
    name: "EU/MiCA",
    region: "Europe",
    regulator: "National Competent Authority",
    framework: "Markets in Crypto-Assets Regulation (EU) 2023/1114",
    licenseTypes: ["CASP", "EMI", "ART Issuer"],
    estimatedTimeline: "6-12 months",
    complexity: "HIGH",
    capitalRequirement: "EUR 50,000 - 150,000",
    minimumCapital: 150000,
    currency: "EUR",
    requiredDocuments: [
      { id: "mica-1", name: "Business Plan (3 years)", category: "Corporate", required: true },
      { id: "mica-2", name: "Organizational Structure", category: "Corporate", required: true },
      { id: "mica-3", name: "AML/CFT Policy", category: "Compliance", required: true },
      { id: "mica-4", name: "Custody Arrangements", category: "Operations", required: true },
      { id: "mica-5", name: "IT Security Policy", category: "Technical", required: true },
      { id: "mica-6", name: "Business Continuity Plan", category: "Operations", required: true },
      { id: "mica-7", name: "Complaints Handling Procedure", category: "Operations", required: true },
      { id: "mica-8", name: "Conflicts of Interest Policy", category: "Governance", required: true },
      { id: "mica-9", name: "White Paper (if applicable)", category: "Regulatory", required: false },
      { id: "mica-10", name: "Capital Adequacy Documentation", category: "Financial", required: true },
    ],
    amlRequirements: ["FATF R.10-21 compliance", "Travel Rule implementation", "Enhanced due diligence for high-risk customers", "Transaction monitoring systems"],
    fitProperRequirements: ["Criminal background check", "Financial history review", "Professional qualifications", "Regulatory standing check"],
  },
  SG_MAS: {
    name: "Singapore/MAS",
    region: "Asia-Pacific",
    regulator: "Monetary Authority of Singapore",
    framework: "Payment Services Act 2019",
    licenseTypes: ["Standard Payment Institution", "Major Payment Institution"],
    estimatedTimeline: "4-6 months",
    complexity: "MEDIUM",
    capitalRequirement: "SGD 100,000 - 250,000",
    minimumCapital: 250000,
    currency: "SGD",
    requiredDocuments: [
      { id: "sg-1", name: "Application Form", category: "Regulatory", required: true },
      { id: "sg-2", name: "Business Plan", category: "Corporate", required: true },
      { id: "sg-3", name: "Risk Management Framework", category: "Compliance", required: true },
      { id: "sg-4", name: "AML/CFT Policies", category: "Compliance", required: true },
      { id: "sg-5", name: "Technology Risk Management", category: "Technical", required: true },
      { id: "sg-6", name: "Outsourcing Arrangements", category: "Operations", required: true },
      { id: "sg-7", name: "Customer Due Diligence Procedures", category: "Compliance", required: true },
      { id: "sg-8", name: "Financial Statements", category: "Financial", required: true },
    ],
    amlRequirements: ["MAS Notice PSN02 compliance", "FATF recommendations", "Travel Rule (SGD 1,500 threshold)", "Enhanced CDD for PEPs"],
    fitProperRequirements: ["Fit and Proper Declaration", "Police clearance certificate", "Educational credentials", "5-year employment history"],
  },
  UAE_VARA: {
    name: "UAE/VARA",
    region: "Middle East",
    regulator: "Virtual Assets Regulatory Authority",
    framework: "Virtual Asset Service Provider Framework",
    licenseTypes: ["VASP License", "Exchange License", "Broker-Dealer License"],
    estimatedTimeline: "3-6 months",
    complexity: "MEDIUM",
    capitalRequirement: "AED 500,000 - 2,000,000",
    minimumCapital: 2000000,
    currency: "AED",
    requiredDocuments: [
      { id: "uae-1", name: "VARA Application Form", category: "Regulatory", required: true },
      { id: "uae-2", name: "Certificate of Incorporation", category: "Corporate", required: true },
      { id: "uae-3", name: "Memorandum of Association", category: "Corporate", required: true },
      { id: "uae-4", name: "AML/CFT Framework", category: "Compliance", required: true },
      { id: "uae-5", name: "Technology Infrastructure Plan", category: "Technical", required: true },
      { id: "uae-6", name: "Proof of Capital", category: "Financial", required: true },
      { id: "uae-7", name: "Insurance Coverage", category: "Financial", required: true },
      { id: "uae-8", name: "Cybersecurity Framework", category: "Technical", required: true },
    ],
    amlRequirements: ["UAE AML Law compliance", "FATF Travel Rule", "Sanctions screening", "Transaction monitoring"],
    fitProperRequirements: ["Emirates ID verification", "Police clearance (UAE)", "Professional experience proof", "No bankruptcy record"],
  },
  UK_FCA: {
    name: "UK/FCA",
    region: "Europe",
    regulator: "Financial Conduct Authority",
    framework: "Money Laundering Regulations 2017 / Financial Services Act",
    licenseTypes: ["Cryptoasset Business Registration", "EMI Authorization"],
    estimatedTimeline: "6-9 months",
    complexity: "HIGH",
    capitalRequirement: "Based on activity",
    minimumCapital: 350000,
    currency: "GBP",
    requiredDocuments: [
      { id: "uk-1", name: "FCA Application Form", category: "Regulatory", required: true },
      { id: "uk-2", name: "Business Plan", category: "Corporate", required: true },
      { id: "uk-3", name: "Governance Map", category: "Governance", required: true },
      { id: "uk-4", name: "AML/CTF Risk Assessment", category: "Compliance", required: true },
      { id: "uk-5", name: "Customer Due Diligence Policy", category: "Compliance", required: true },
      { id: "uk-6", name: "Financial Crime Framework", category: "Compliance", required: true },
      { id: "uk-7", name: "Operational Resilience Framework", category: "Operations", required: true },
      { id: "uk-8", name: "SM&CR Arrangements", category: "Governance", required: true },
      { id: "uk-9", name: "Financial Projections", category: "Financial", required: true },
    ],
    amlRequirements: ["MLR 2017 compliance", "JMLSG Guidance adherence", "Enhanced customer due diligence", "Suspicious Activity Reporting"],
    fitProperRequirements: ["DBS check", "Financial probity check", "Regulatory references", "Competency assessment"],
  },
  HK_SFC: {
    name: "Hong Kong/SFC",
    region: "Asia-Pacific",
    regulator: "Securities and Futures Commission",
    framework: "Anti-Money Laundering and Counter-Terrorist Financing Ordinance",
    licenseTypes: ["VASP License", "Type 1 License (Securities)", "Type 7 License (Automated Trading)"],
    estimatedTimeline: "6-12 months",
    complexity: "HIGH",
    capitalRequirement: "HKD 5,000,000+",
    minimumCapital: 5000000,
    currency: "HKD",
    requiredDocuments: [
      { id: "hk-1", name: "SFC Application Form", category: "Regulatory", required: true },
      { id: "hk-2", name: "Business Plan", category: "Corporate", required: true },
      { id: "hk-3", name: "AML/CFT Policies", category: "Compliance", required: true },
      { id: "hk-4", name: "Internal Controls Documentation", category: "Governance", required: true },
      { id: "hk-5", name: "Custody Arrangements", category: "Operations", required: true },
      { id: "hk-6", name: "Risk Management Framework", category: "Compliance", required: true },
      { id: "hk-7", name: "Cybersecurity Measures", category: "Technical", required: true },
      { id: "hk-8", name: "Insurance Documentation", category: "Financial", required: true },
      { id: "hk-9", name: "Financial Resources Rules", category: "Financial", required: true },
    ],
    amlRequirements: ["AMLO compliance", "FATF recommendations", "Travel Rule (HKD 8,000 threshold)", "Ongoing monitoring"],
    fitProperRequirements: ["Criminal record check", "Financial status declaration", "Regulatory history", "Competency requirements"],
  },
  US_FINCEN: {
    name: "US/FinCEN",
    region: "Americas",
    regulator: "Financial Crimes Enforcement Network + State Regulators",
    framework: "Bank Secrecy Act / State Money Transmitter Laws",
    licenseTypes: ["MSB Registration", "State Money Transmitter Licenses", "BitLicense (NY)"],
    estimatedTimeline: "12-24 months (all states)",
    complexity: "VERY HIGH",
    capitalRequirement: "State-dependent ($25K - $5M)",
    minimumCapital: 5000000,
    currency: "USD",
    requiredDocuments: [
      { id: "us-1", name: "FinCEN MSB Registration", category: "Regulatory", required: true },
      { id: "us-2", name: "State MTL Applications (50 states)", category: "Regulatory", required: true },
      { id: "us-3", name: "BSA/AML Compliance Program", category: "Compliance", required: true },
      { id: "us-4", name: "OFAC Sanctions Program", category: "Compliance", required: true },
      { id: "us-5", name: "Surety Bonds (per state)", category: "Financial", required: true },
      { id: "us-6", name: "Audited Financial Statements", category: "Financial", required: true },
      { id: "us-7", name: "Cybersecurity Program", category: "Technical", required: true },
      { id: "us-8", name: "Business Continuity Plan", category: "Operations", required: true },
      { id: "us-9", name: "Consumer Protection Disclosures", category: "Compliance", required: true },
    ],
    amlRequirements: ["BSA compliance", "SAR filing", "CTR filing", "OFAC sanctions screening", "Customer Identification Program"],
    fitProperRequirements: ["FBI background check", "Credit check", "Personal financial statement", "Control person questionnaire"],
  },
  JP_JFSA: {
    name: "Japan/JFSA",
    region: "Asia-Pacific",
    regulator: "Japan Financial Services Agency",
    framework: "Payment Services Act / Financial Instruments and Exchange Act",
    licenseTypes: ["Crypto-Asset Exchange Service Provider", "Electronic Payment Service Provider"],
    estimatedTimeline: "6-9 months",
    complexity: "HIGH",
    capitalRequirement: "JPY 10,000,000+",
    minimumCapital: 10000000,
    currency: "JPY",
    requiredDocuments: [
      { id: "jp-1", name: "JFSA Registration Application", category: "Regulatory", required: true },
      { id: "jp-2", name: "Business Plan", category: "Corporate", required: true },
      { id: "jp-3", name: "AML/CFT Measures", category: "Compliance", required: true },
      { id: "jp-4", name: "User Protection Measures", category: "Compliance", required: true },
      { id: "jp-5", name: "Information Security Management", category: "Technical", required: true },
      { id: "jp-6", name: "Segregation of Customer Assets", category: "Operations", required: true },
      { id: "jp-7", name: "Internal Audit System", category: "Governance", required: true },
      { id: "jp-8", name: "Financial Statements", category: "Financial", required: true },
    ],
    amlRequirements: ["JAFIC guidelines compliance", "Travel Rule (JPY 100,000 threshold)", "Customer identification", "Transaction monitoring"],
    fitProperRequirements: ["Criminal record check", "No bankruptcy history", "Professional qualifications", "Fitness and propriety assessment"],
  },
  CH_FINMA: {
    name: "Switzerland/FINMA",
    region: "Europe",
    regulator: "Swiss Financial Market Supervisory Authority",
    framework: "Anti-Money Laundering Act / DLT Act",
    licenseTypes: ["FinTech License", "Banking License", "SRO Membership"],
    estimatedTimeline: "4-8 months",
    complexity: "MEDIUM",
    capitalRequirement: "CHF 300,000+",
    minimumCapital: 300000,
    currency: "CHF",
    requiredDocuments: [
      { id: "ch-1", name: "FINMA Application", category: "Regulatory", required: true },
      { id: "ch-2", name: "Business Plan", category: "Corporate", required: true },
      { id: "ch-3", name: "AML Program", category: "Compliance", required: true },
      { id: "ch-4", name: "Risk Management Framework", category: "Compliance", required: true },
      { id: "ch-5", name: "IT Security Concept", category: "Technical", required: true },
      { id: "ch-6", name: "Organizational Regulations", category: "Governance", required: true },
      { id: "ch-7", name: "Capital Adequacy Proof", category: "Financial", required: true },
      { id: "ch-8", name: "SRO Membership Application", category: "Regulatory", required: false },
    ],
    amlRequirements: ["AMLA compliance", "FINMA AML Ordinance", "SRO rules adherence", "Travel Rule (CHF 1,000 threshold)"],
    fitProperRequirements: ["Reputation assessment", "No criminal record", "Professional competence", "No conflicts of interest"],
  },
};

const CRYPTO_SERVICES = [
  { id: "exchange", name: "Crypto-to-Fiat Exchange", category: "Exchange" },
  { id: "crypto-crypto", name: "Crypto-to-Crypto Exchange", category: "Exchange" },
  { id: "custody", name: "Custodial Wallet Services", category: "Custody" },
  { id: "staking", name: "Staking Services", category: "DeFi" },
  { id: "lending", name: "Crypto Lending", category: "DeFi" },
  { id: "payment", name: "Crypto Payment Processing", category: "Payments" },
  { id: "issuance", name: "Token Issuance", category: "Issuance" },
  { id: "advisory", name: "Crypto Advisory Services", category: "Advisory" },
  { id: "portfolio", name: "Portfolio Management", category: "Advisory" },
  { id: "nft", name: "NFT Marketplace", category: "Exchange" },
];

export class VaspLicensingService {
  private generateId(): string {
    return `vasp-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  }

  private computeHash(data: any): string {
    const jsonStr = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash('sha256').update(jsonStr).digest('hex');
  }

  private computeMerkleRoot(hashes: string[]): string {
    if (hashes.length === 0) return crypto.createHash('sha256').update('empty').digest('hex');
    if (hashes.length === 1) return hashes[0];
    
    const nextLevel: string[] = [];
    for (let i = 0; i < hashes.length; i += 2) {
      const left = hashes[i];
      const right = hashes[i + 1] || left;
      nextLevel.push(crypto.createHash('sha256').update(left + right).digest('hex'));
    }
    return this.computeMerkleRoot(nextLevel);
  }

  async createSession(jurisdictions: string[], orgProfileId: number, entityName?: string, entityType?: string): Promise<VaspLicensingSession> {
    if (!orgProfileId) {
      orgProfileId = "demo-public-session";
    }
    const id = this.generateId();
    
    const targetJurisdictions = jurisdictions.map(jId => {
      const details = JURISDICTION_DETAILS[jId];
      return {
        id: jId,
        name: details?.name || jId,
        region: details?.region || "Unknown",
        regulator: details?.regulator || "Unknown",
        framework: details?.framework || "Unknown",
        licenseTypes: details?.licenseTypes || [],
        estimatedTimeline: details?.estimatedTimeline || "Unknown",
        complexity: details?.complexity || "MEDIUM",
        capitalRequirement: details?.capitalRequirement || "Unknown",
        selected: true,
      };
    });

    const session: InsertVaspLicensingSession = {
      id,
      orgProfileId,
      entityName: entityName || "Demo VASP Entity",
      entityType: entityType || "VASP",
      status: "jurisdictions_selected",
      targetJurisdictions,
    };

    await db.insert(vaspLicensingSessions).values(session);
    const [created] = await db.select().from(vaspLicensingSessions).where(eq(vaspLicensingSessions.id, id));
    return created;
  }

  async getSession(sessionId: string, orgProfileId: number): Promise<VaspLicensingSession | null> {
    if (!orgProfileId) {
      orgProfileId = "demo-public-session";
    }
    const [session] = await db.select().from(vaspLicensingSessions).where(
      and(eq(vaspLicensingSessions.id, sessionId), eq(vaspLicensingSessions.orgProfileId, orgProfileId))
    );
    return session || null;
  }

  generateServiceMapping(jurisdictions: string[]) {
    const services = CRYPTO_SERVICES.map(service => {
      const jurisdictionRequirements: Record<string, any> = {};
      
      jurisdictions.forEach(jId => {
        const details = JURISDICTION_DETAILS[jId];
        if (!details) return;
        
        const requiresLicense = ["exchange", "crypto-crypto", "custody", "payment", "issuance"].includes(service.id);
        jurisdictionRequirements[jId] = {
          required: requiresLicense,
          licenseType: requiresLicense ? details.licenseTypes[0] : "None",
          additionalRequirements: requiresLicense ? [
            `${details.name} registration required`,
            `Minimum capital: ${details.capitalRequirement}`,
            `Timeline: ${details.estimatedTimeline}`,
          ] : [],
        };
      });

      return {
        ...service,
        licensingRequired: Object.values(jurisdictionRequirements).some((r: any) => r.required),
        jurisdictionRequirements,
      };
    });

    return {
      services,
      riskClassification: services.filter(s => s.licensingRequired).length > 3 ? "HIGH" : "MEDIUM",
      totalServicesRequiringLicense: services.filter(s => s.licensingRequired).length,
    };
  }

  generateAmlAssessment(jurisdictions: string[]) {
    const maturityScores = {
      governance: 75 + Math.floor(Math.random() * 15),
      riskAssessment: 70 + Math.floor(Math.random() * 20),
      customerDueDiligence: 80 + Math.floor(Math.random() * 15),
      transactionMonitoring: 65 + Math.floor(Math.random() * 20),
      sanctionsScreening: 85 + Math.floor(Math.random() * 10),
      suspiciousActivityReporting: 70 + Math.floor(Math.random() * 20),
      recordKeeping: 90 + Math.floor(Math.random() * 8),
      training: 75 + Math.floor(Math.random() * 15),
    };

    const overallMaturity = Math.round(
      Object.values(maturityScores).reduce((a, b) => a + b, 0) / Object.keys(maturityScores).length
    );

    const maturityLevel = overallMaturity >= 85 ? "Advanced" :
      overallMaturity >= 70 ? "Intermediate" :
      overallMaturity >= 55 ? "Developing" : "Basic";

    const fatfGaps = [
      { recommendation: "R.15 - New Technologies", priority: "HIGH", remediation: "Implement enhanced risk assessment for virtual assets" },
      { recommendation: "R.16 - Wire Transfers (Travel Rule)", priority: "CRITICAL", remediation: "Deploy compliant Travel Rule solution" },
      { recommendation: "R.10 - Customer Due Diligence", priority: "MEDIUM", remediation: "Enhance ongoing monitoring procedures" },
    ].filter(() => Math.random() > 0.4);

    const jurisdictionSpecificGaps: Record<string, any> = {};
    jurisdictions.forEach(jId => {
      const details = JURISDICTION_DETAILS[jId];
      if (!details) return;

      const score = 65 + Math.floor(Math.random() * 25);
      jurisdictionSpecificGaps[jId] = {
        score,
        gaps: details.amlRequirements.filter(() => Math.random() > 0.6),
        recommendations: [
          `Review ${details.name} specific AML requirements`,
          `Update policies for ${details.regulator} expectations`,
        ],
      };
    });

    return {
      maturityScores,
      overallMaturity,
      maturityLevel,
      fatfCompliance: {
        score: overallMaturity,
        gaps: fatfGaps,
      },
      jurisdictionSpecificGaps,
    };
  }

  generateDocumentChecklist(jurisdictions: string[]) {
    const jurisdictionDocs: Record<string, any> = {};
    const priorityDocuments: any[] = [];
    let totalDocs = 0;
    let completedDocs = 0;

    jurisdictions.forEach(jId => {
      const details = JURISDICTION_DETAILS[jId];
      if (!details) return;

      const documents = details.requiredDocuments.map(doc => {
        const status = Math.random() > 0.6 ? "completed" : 
          Math.random() > 0.5 ? "in_progress" : "not_started";
        
        if (status === "completed") completedDocs++;
        totalDocs++;

        const deadline = new Date();
        deadline.setDate(deadline.getDate() + Math.floor(Math.random() * 90) + 30);

        if (status !== "completed" && doc.required) {
          priorityDocuments.push({
            name: doc.name,
            jurisdiction: details.name,
            dueDate: deadline.toISOString().split('T')[0],
            status,
          });
        }

        return {
          ...doc,
          status,
          deadline: deadline.toISOString().split('T')[0],
        };
      });

      const completed = documents.filter(d => d.status === "completed").length;
      const estimatedCompletion = new Date();
      estimatedCompletion.setMonth(estimatedCompletion.getMonth() + (details.complexity === "VERY HIGH" ? 12 : details.complexity === "HIGH" ? 9 : 6));

      jurisdictionDocs[jId] = {
        documents,
        completionPercentage: Math.round((completed / documents.length) * 100),
        estimatedCompletionDate: estimatedCompletion.toISOString().split('T')[0],
      };
    });

    return {
      jurisdictions: jurisdictionDocs,
      overallCompletion: totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0,
      priorityDocuments: priorityDocuments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 10),
    };
  }

  generateFitProperAssessment() {
    const directors = [
      { name: "Sarah Chen", role: "CEO", nationality: "Singapore", experience: "15 years fintech & banking" },
      { name: "Michael Torres", role: "CFO", nationality: "United States", experience: "12 years financial services" },
      { name: "Elena Kowalski", role: "CTO", nationality: "Germany", experience: "10 years blockchain technology" },
      { name: "James Wright", role: "CCO", nationality: "United Kingdom", experience: "8 years regulatory compliance" },
      { name: "Yuki Tanaka", role: "COO", nationality: "Japan", experience: "14 years operations management" },
    ].map((d, i) => ({
      id: `dir-${i + 1}`,
      ...d,
      qualifications: ["MBA", "Professional Certification", "Industry Accreditation"].filter(() => Math.random() > 0.3),
      checks: [
        { type: "Criminal Background", status: Math.random() > 0.1 ? "passed" : "pending" as const, date: new Date().toISOString().split('T')[0] },
        { type: "Financial History", status: Math.random() > 0.15 ? "passed" : "pending" as const, date: new Date().toISOString().split('T')[0] },
        { type: "Professional References", status: Math.random() > 0.2 ? "passed" : "pending" as const },
        { type: "Regulatory Standing", status: Math.random() > 0.1 ? "passed" : "pending" as const },
      ],
      overallStatus: "approved" as const,
    }));

    directors.forEach(d => {
      const failedChecks = d.checks.filter(c => c.status !== "passed").length;
      d.overallStatus = failedChecks === 0 ? "approved" : failedChecks < 2 ? "pending" : "rejected";
    });

    const shareholders = [
      { name: "Acme Capital Partners", type: "corporate" as const, ownership: 35 },
      { name: "Sarah Chen", type: "individual" as const, ownership: 20 },
      { name: "Digital Ventures Ltd", type: "corporate" as const, ownership: 25 },
      { name: "Michael Torres", type: "individual" as const, ownership: 10 },
      { name: "Strategic Investments AG", type: "corporate" as const, ownership: 10 },
    ].map((s, i) => ({
      id: `sh-${i + 1}`,
      ...s,
      ultimateBeneficialOwner: s.type === "individual" || Math.random() > 0.5,
      checks: [
        { type: "Source of Funds", status: Math.random() > 0.1 ? "passed" : "pending" as const },
        { type: "Sanctions Screening", status: "passed" as const },
        { type: "PEP Check", status: "passed" as const },
      ],
    }));

    const passedChecks = directors.filter(d => d.overallStatus === "approved").length;
    const pendingChecks = directors.flatMap(d => d.checks).filter(c => c.status === "pending").length;

    return {
      directors,
      shareholders,
      overallAssessment: {
        passRate: Math.round((passedChecks / directors.length) * 100),
        pendingChecks,
        riskFlags: pendingChecks > 3 ? ["Multiple pending background checks", "Enhanced due diligence recommended"] : [],
      },
    };
  }

  generateCapitalRequirements(jurisdictions: string[], currentCapitalUSD: number = 2000000) {
    const exchangeRates: Record<string, number> = {
      EUR: 0.92, SGD: 1.35, AED: 3.67, GBP: 0.79, HKD: 7.82, USD: 1.0, JPY: 149.5, CHF: 0.88,
    };

    const jurisdictionRequirements: Record<string, any> = {};
    let totalRequired = 0;

    jurisdictions.forEach(jId => {
      const details = JURISDICTION_DETAILS[jId];
      if (!details) return;

      const rate = exchangeRates[details.currency] || 1;
      const currentInLocal = currentCapitalUSD * rate;
      const gap = details.minimumCapital - currentInLocal;

      jurisdictionRequirements[jId] = {
        minimumCapital: details.minimumCapital,
        currency: details.currency,
        currentCapital: Math.round(currentInLocal),
        meetsRequirement: currentInLocal >= details.minimumCapital,
        gap: Math.max(0, Math.round(gap)),
        insuranceRequired: ["EU_MICA", "UAE_VARA", "HK_SFC"].includes(jId),
        insuranceAmount: ["EU_MICA", "UAE_VARA", "HK_SFC"].includes(jId) ? Math.round(details.minimumCapital * 0.5) : 0,
        additionalRequirements: [
          `Audited financial statements required`,
          `Ongoing capital adequacy monitoring`,
          details.complexity === "VERY HIGH" ? "Quarterly capital reports" : "Annual capital reports",
        ],
      };

      totalRequired += details.minimumCapital / rate;
    });

    const meetsAll = Object.values(jurisdictionRequirements).every((r: any) => r.meetsRequirement);
    const meetsSome = Object.values(jurisdictionRequirements).some((r: any) => r.meetsRequirement);

    return {
      jurisdictions: jurisdictionRequirements,
      totalRequiredCapital: Math.round(totalRequired),
      totalCurrentCapital: currentCapitalUSD,
      overallStatus: meetsAll ? "sufficient" : meetsSome ? "partial" : "insufficient",
      recommendations: meetsAll ? ["Capital requirements met for all jurisdictions"] : [
        "Consider phased jurisdiction rollout based on capital availability",
        "Explore capital raise options for full multi-jurisdiction coverage",
        "Prioritize jurisdictions with lower capital requirements for initial launch",
      ],
    };
  }

  generateRegulatoryTimeline(jurisdictions: string[]) {
    const today = new Date();
    const jurisdictionTimelines: Record<string, any> = {};
    const criticalMilestones: any[] = [];
    let latestEndDate = today;

    jurisdictions.forEach(jId => {
      const details = JURISDICTION_DETAILS[jId];
      if (!details) return;

      const complexityMonths = details.complexity === "VERY HIGH" ? 18 :
        details.complexity === "HIGH" ? 12 :
        details.complexity === "MEDIUM" ? 6 : 4;

      const phases = [
        { id: "prep", name: "Preparation & Documentation", duration: `${Math.ceil(complexityMonths * 0.3)} months` },
        { id: "submit", name: "Application Submission", duration: "1 month" },
        { id: "review", name: "Regulatory Review", duration: `${Math.ceil(complexityMonths * 0.4)} months` },
        { id: "remediation", name: "Query Resolution", duration: `${Math.ceil(complexityMonths * 0.2)} months` },
        { id: "approval", name: "Final Approval", duration: "1 month" },
      ];

      let currentDate = new Date(today);
      const calculatedPhases = phases.map((phase, index) => {
        const durationMonths = parseInt(phase.duration) || 1;
        const startDate = new Date(currentDate);
        currentDate.setMonth(currentDate.getMonth() + durationMonths);
        const endDate = new Date(currentDate);

        if (endDate > latestEndDate) latestEndDate = new Date(endDate);

        if (phase.id === "submit" || phase.id === "approval") {
          criticalMilestones.push({
            name: `${details.name} - ${phase.name}`,
            jurisdiction: jId,
            date: endDate.toISOString().split('T')[0],
            status: "pending",
          });
        }

        return {
          id: phase.id,
          name: phase.name,
          duration: phase.duration,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          status: "pending" as const,
          dependencies: index > 0 ? [phases[index - 1].id] : [],
        };
      });

      jurisdictionTimelines[jId] = {
        phases: calculatedPhases,
        totalDuration: `${complexityMonths} months`,
        criticalPath: calculatedPhases.map(p => p.id),
        estimatedCompletionDate: currentDate.toISOString().split('T')[0],
      };
    });

    return {
      jurisdictions: jurisdictionTimelines,
      overallTimeline: {
        startDate: today.toISOString().split('T')[0],
        estimatedEndDate: latestEndDate.toISOString().split('T')[0],
        criticalMilestones: criticalMilestones.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
      },
    };
  }

  async updateSession(sessionId: string, updates: Partial<InsertVaspLicensingSession>): Promise<VaspLicensingSession> {
    await db.update(vaspLicensingSessions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(vaspLicensingSessions.id, sessionId));
    
    return (await this.getSession(sessionId))!;
  }

  async generateReadinessReport(sessionId: string): Promise<any> {
    const session = await this.getSession(sessionId);
    if (!session) throw new Error("Session not found");

    const jurisdictions = (session.targetJurisdictions || []).map(j => j.id);
    
    const amlProgram = session.amlProgram || this.generateAmlAssessment(jurisdictions);
    const documentChecklist = session.documentChecklist || this.generateDocumentChecklist(jurisdictions);
    const fitProper = session.fitProperPersons || this.generateFitProperAssessment();
    const capital = session.capitalRequirements || this.generateCapitalRequirements(jurisdictions);
    const timeline = session.regulatoryTimeline || this.generateRegulatoryTimeline(jurisdictions);

    const jurisdictionScores: Record<string, any> = {};
    let totalScore = 0;

    jurisdictions.forEach(jId => {
      const amlScore = amlProgram.jurisdictionSpecificGaps?.[jId]?.score || amlProgram.overallMaturity || 70;
      const docScore = documentChecklist.jurisdictions?.[jId]?.completionPercentage || 50;
      const capitalScore = capital.jurisdictions?.[jId]?.meetsRequirement ? 100 : 50;
      const fitProperScore = fitProper.overallAssessment?.passRate || 80;

      const score = Math.round((amlScore * 0.3) + (docScore * 0.25) + (capitalScore * 0.25) + (fitProperScore * 0.2));
      totalScore += score;

      const priorityItems = [];
      if (docScore < 70) priorityItems.push("Complete required documentation");
      if (!capital.jurisdictions?.[jId]?.meetsRequirement) priorityItems.push("Address capital requirement gap");
      if (amlScore < 75) priorityItems.push("Strengthen AML program");

      jurisdictionScores[jId] = {
        score,
        status: score >= 80 ? "READY" : score >= 60 ? "CONDITIONAL" : "NOT_READY",
        priorityItems,
      };
    });

    const overallScore = Math.round(totalScore / jurisdictions.length);
    const status = overallScore >= 80 ? "READY" : overallScore >= 60 ? "CONDITIONAL" : "NOT_READY";

    const certificate = {
      certificateNumber: `VASP-CERT-${Date.now().toString(36).toUpperCase()}`,
      issuedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      overallScore,
      status,
      jurisdictionScores,
      summaryFindings: [
        `Multi-jurisdiction assessment covering ${jurisdictions.length} regulatory frameworks`,
        `Overall AML program maturity: ${amlProgram.maturityLevel}`,
        `Documentation completion: ${documentChecklist.overallCompletion}%`,
        `Capital adequacy: ${capital.overallStatus}`,
      ],
      nextSteps: status === "READY" ? [
        "Proceed with formal license applications",
        "Engage local legal counsel in each jurisdiction",
        "Schedule regulatory pre-submission meetings",
      ] : [
        "Address priority items in each jurisdiction",
        "Complete outstanding documentation",
        "Remediate identified AML gaps",
        "Ensure capital requirements are met",
      ],
      signatureHash: this.computeHash({ overallScore, jurisdictionScores, issuedAt: new Date().toISOString() }),
      merkleRoot: this.computeMerkleRoot([
        this.computeHash(amlProgram),
        this.computeHash(documentChecklist),
        this.computeHash(fitProper),
        this.computeHash(capital),
      ]),
    };

    await this.updateSession(sessionId, {
      amlProgram,
      documentChecklist,
      fitProperPersons: fitProper,
      capitalRequirements: capital,
      regulatoryTimeline: timeline,
      readinessScore: overallScore,
      certificate,
      certificateHash: certificate.signatureHash,
      status: "completed",
    });

    return {
      sessionId,
      certificate,
      amlProgram,
      documentChecklist,
      fitProperPersons: fitProper,
      capitalRequirements: capital,
      regulatoryTimeline: timeline,
    };
  }
}

export const vaspLicensingService = new VaspLicensingService();
