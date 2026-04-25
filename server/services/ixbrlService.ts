import { storage } from "../storage";
import { type IxbrlWhitePaper, type InsertIxbrlValidationResult } from "@shared/schema";
import { TenantEnforcement } from "../security/tenantEnforcement";
import { forensicLedgerService } from "./forensicLedgerService";
import crypto from "crypto";

interface WhitePaperContent {
  projectName?: string;
  issuerName?: string;
  issuerAddress?: string;
  cryptoAssetType?: string;
  tokenSymbol?: string;
  totalSupply?: string;
  consensus?: string;
  rights?: string[];
  risks?: string[];
  fees?: string[];
  redemption?: string;
  complaintsProcedure?: string;
  environmentalImpact?: string;
}

interface ValidationRule {
  ruleId: string;
  ruleName: string;
  validate: (content: WhitePaperContent) => {
    status: "pass" | "fail" | "warning";
    message: string;
    elementPath?: string;
  };
}

const ESMA_TAXONOMY_RULES: ValidationRule[] = [
  {
    ruleId: "ESMA-CASP-001",
    ruleName: "Project/Issuer Name Required",
    validate: (content) => {
      if (!content.projectName && !content.issuerName) {
        return {
          status: "fail",
          message: "White paper must include project name or issuer legal name",
          elementPath: "/whitePaper/issuer/name",
        };
      }
      return { status: "pass", message: "Project/Issuer name present" };
    },
  },
  {
    ruleId: "ESMA-CASP-002",
    ruleName: "Issuer Address Required",
    validate: (content) => {
      if (!content.issuerAddress) {
        return {
          status: "fail",
          message: "Registered office address of the issuer is required under MiCA Article 6",
          elementPath: "/whitePaper/issuer/address",
        };
      }
      return { status: "pass", message: "Issuer address provided" };
    },
  },
  {
    ruleId: "ESMA-CASP-003",
    ruleName: "Crypto-Asset Type Classification",
    validate: (content) => {
      const validTypes = ["utility_token", "asset_referenced_token", "e_money_token", "other"];
      if (!content.cryptoAssetType || !validTypes.includes(content.cryptoAssetType)) {
        return {
          status: "fail",
          message:
            "Crypto-asset must be classified according to MiCA taxonomy (ART, EMT, utility token, or other)",
          elementPath: "/whitePaper/cryptoAsset/type",
        };
      }
      return { status: "pass", message: "Valid crypto-asset classification" };
    },
  },
  {
    ruleId: "ESMA-CASP-004",
    ruleName: "Token Symbol Format",
    validate: (content) => {
      if (!content.tokenSymbol) {
        return {
          status: "warning",
          message: "Token symbol is recommended for identification",
          elementPath: "/whitePaper/cryptoAsset/symbol",
        };
      }
      if (content.tokenSymbol.length > 10) {
        return {
          status: "warning",
          message: "Token symbol exceeds recommended length of 10 characters",
        };
      }
      return { status: "pass", message: "Token symbol format valid" };
    },
  },
  {
    ruleId: "ESMA-CASP-005",
    ruleName: "Total Supply Disclosure",
    validate: (content) => {
      if (!content.totalSupply) {
        return {
          status: "fail",
          message:
            "Maximum supply or issuance schedule must be disclosed under MiCA Article 6(1)(d)",
          elementPath: "/whitePaper/cryptoAsset/supply",
        };
      }
      return { status: "pass", message: "Total supply disclosed" };
    },
  },
  {
    ruleId: "ESMA-CASP-006",
    ruleName: "Consensus Mechanism Description",
    validate: (content) => {
      if (!content.consensus) {
        return {
          status: "fail",
          message: "Description of consensus mechanism required under MiCA Article 6(1)(g)",
          elementPath: "/whitePaper/technology/consensus",
        };
      }
      return { status: "pass", message: "Consensus mechanism described" };
    },
  },
  {
    ruleId: "ESMA-CASP-007",
    ruleName: "Rights Description",
    validate: (content) => {
      if (!content.rights || content.rights.length === 0) {
        return {
          status: "fail",
          message:
            "Rights attached to the crypto-asset must be described under MiCA Article 6(1)(e)",
          elementPath: "/whitePaper/rights",
        };
      }
      return { status: "pass", message: "Rights properly described" };
    },
  },
  {
    ruleId: "ESMA-CASP-008",
    ruleName: "Risk Disclosure",
    validate: (content) => {
      if (!content.risks || content.risks.length === 0) {
        return {
          status: "fail",
          message: "Material risks must be disclosed under MiCA Article 6(1)(l)",
          elementPath: "/whitePaper/risks",
        };
      }
      if (content.risks.length < 3) {
        return {
          status: "warning",
          message:
            "Risk disclosure may be insufficient - consider adding more comprehensive risk factors",
          elementPath: "/whitePaper/risks",
        };
      }
      return { status: "pass", message: "Risk disclosure adequate" };
    },
  },
  {
    ruleId: "ESMA-CASP-009",
    ruleName: "Fee Structure Disclosure",
    validate: (content) => {
      if (!content.fees || content.fees.length === 0) {
        return {
          status: "warning",
          message: "Fee structure disclosure is recommended for transparency",
          elementPath: "/whitePaper/fees",
        };
      }
      return { status: "pass", message: "Fee structure disclosed" };
    },
  },
  {
    ruleId: "ESMA-CASP-010",
    ruleName: "Redemption Rights",
    validate: (content) => {
      if (!content.redemption) {
        return {
          status: "fail",
          message: "Redemption rights and procedures must be described under MiCA Article 6(1)(k)",
          elementPath: "/whitePaper/redemption",
        };
      }
      return { status: "pass", message: "Redemption rights described" };
    },
  },
  {
    ruleId: "ESMA-CASP-011",
    ruleName: "Complaints Procedure",
    validate: (content) => {
      if (!content.complaintsProcedure) {
        return {
          status: "fail",
          message: "Complaints handling procedure required under MiCA Article 6(1)(o)",
          elementPath: "/whitePaper/complaints",
        };
      }
      return { status: "pass", message: "Complaints procedure described" };
    },
  },
  {
    ruleId: "ESMA-CASP-012",
    ruleName: "Environmental Impact Disclosure",
    validate: (content) => {
      if (!content.environmentalImpact) {
        return {
          status: "warning",
          message:
            "Environmental and climate impact disclosure recommended under MiCA Article 6(1)(j)",
          elementPath: "/whitePaper/environmental",
        };
      }
      return { status: "pass", message: "Environmental impact disclosed" };
    },
  },
];

const NCA_CODES: Record<string, { name: string; country: string; submissionEndpoint: string }> = {
  "FR-AMF": {
    name: "Autorité des marchés financiers",
    country: "France",
    submissionEndpoint: "https://api.amf-france.org/mica/submit",
  },
  "DE-BAFIN": {
    name: "Bundesanstalt für Finanzdienstleistungsaufsicht",
    country: "Germany",
    submissionEndpoint: "https://portal.bafin.de/mica/api/submit",
  },
  "IT-CONSOB": {
    name: "Commissione Nazionale per le Società e la Borsa",
    country: "Italy",
    submissionEndpoint: "https://www.consob.it/api/mica/submit",
  },
  "ES-CNMV": {
    name: "Comisión Nacional del Mercado de Valores",
    country: "Spain",
    submissionEndpoint: "https://cnmv.es/api/mica/submit",
  },
  "NL-AFM": {
    name: "Autoriteit Financiële Markten",
    country: "Netherlands",
    submissionEndpoint: "https://afm.nl/api/mica/submit",
  },
  "BE-FSMA": {
    name: "Financial Services and Markets Authority",
    country: "Belgium",
    submissionEndpoint: "https://fsma.be/api/mica/submit",
  },
  "PT-CMVM": {
    name: "Comissão do Mercado de Valores Mobiliários",
    country: "Portugal",
    submissionEndpoint: "https://cmvm.pt/api/mica/submit",
  },
  "IE-CBI": {
    name: "Central Bank of Ireland",
    country: "Ireland",
    submissionEndpoint: "https://centralbank.ie/api/mica/submit",
  },
  "LU-CSSF": {
    name: "Commission de Surveillance du Secteur Financier",
    country: "Luxembourg",
    submissionEndpoint: "https://cssf.lu/api/mica/submit",
  },
  "MT-MFSA": {
    name: "Malta Financial Services Authority",
    country: "Malta",
    submissionEndpoint: "https://mfsa.mt/api/mica/submit",
  },
};

export class IxbrlService {
  private generateId(): string {
    return `ixbrl-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  }

  async validateAgainstEsmaTaxonomy(
    whitePaperId: string,
    orgProfileId: string,
    role: string,
  ): Promise<{
    passed: number;
    failed: number;
    warnings: number;
    results: InsertIxbrlValidationResult[];
  }> {
    TenantEnforcement.validateContext(orgProfileId, role, "admin");
    const whitePaper = await storage.getIxbrlWhitePaper(whitePaperId, orgProfileId);
    if (!whitePaper) {
      throw new Error(`White paper ${whitePaperId} not found`);
    }

    // Rule 6: Hard-fail if white paper does not belong to the tenant
    if (String(whitePaper.organizationId) !== orgProfileId) {
      TenantEnforcement.handleViolation(orgProfileId, "cross-tenant white-paper access");
    }

    await storage.updateIxbrlWhitePaper(whitePaperId, orgProfileId, { status: "validating" });
    await storage.deleteIxbrlValidationResults(whitePaperId, orgProfileId);

    const content = (whitePaper.contentJson || {}) as WhitePaperContent;
    const results: InsertIxbrlValidationResult[] = [];
    let passed = 0;
    let failed = 0;
    let warnings = 0;

    for (const rule of ESMA_TAXONOMY_RULES) {
      const validationResult = rule.validate(content);

      const result: InsertIxbrlValidationResult = {
        whitePaperId,
        ruleId: rule.ruleId,
        ruleName: rule.ruleName,
        status: validationResult.status,
        message: validationResult.message,
        elementPath: validationResult.elementPath,
      };

      await storage.createIxbrlValidationResult({ ...result, orgProfileId });
      results.push(result);

      if (validationResult.status === "pass") passed++;
      else if (validationResult.status === "fail") failed++;
      else warnings++;
    }

    const newStatus = failed === 0 ? "validated" : "draft";
    const validationErrors = results.filter((r) => r.status === "fail" || r.status === "warning");

    await storage.updateIxbrlWhitePaper(whitePaperId, orgProfileId, {
      status: newStatus,
      validationErrors,
    });

    const resultsAndStats = { passed, failed, warnings, results };

    await forensicLedgerService.logAgentDecision(
      "IxbrlComplianceAgent",
      "VALIDATE_ESMA_TAXONOMY",
      { whitePaperId, ...resultsAndStats },
      orgProfileId,
      { confidence: 1.0, logicBranch: "taxonomical_validation" },
    );

    return resultsAndStats;
  }

  async generateIxbrlDocument(
    whitePaperId: string,
    orgProfileId: string,
    role: string,
  ): Promise<string> {
    TenantEnforcement.validateContext(orgProfileId, role, "admin");
    const whitePaper = await storage.getIxbrlWhitePaper(whitePaperId, orgProfileId);
    if (!whitePaper) {
      throw new Error(`White paper ${whitePaperId} not found`);
    }

    // Rule 6: Hard-fail if white paper does not belong to the tenant
    if (String(whitePaper.organizationId) !== orgProfileId) {
      TenantEnforcement.handleViolation(orgProfileId, "cross-tenant white-paper generation");
    }

    const content = (whitePaper.contentJson || {}) as WhitePaperContent;
    const timestamp = new Date().toISOString();
    const documentHash = crypto.createHash("sha256").update(JSON.stringify(content)).digest("hex");

    const ixbrlDocument = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
      xmlns:link="http://www.xbrl.org/2003/linkbase"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:xbrli="http://www.xbrl.org/2003/instance"
      xmlns:esma-casp="http://www.esma.europa.eu/taxonomy/2024/casp"
      xmlns:mica="http://www.esma.europa.eu/taxonomy/2024/mica">
<head>
  <meta charset="UTF-8"/>
  <title>MiCA White Paper - ${content.projectName || content.issuerName || "Unnamed Project"}</title>
  <link rel="stylesheet" href="https://www.esma.europa.eu/mica/styles/whitepaper.css"/>
</head>
<body>
  <ix:header>
    <ix:hidden>
      <ix:context id="ctx">
        <xbrli:entity>
          <xbrli:identifier scheme="http://www.lei.org">${this.generateId()}</xbrli:identifier>
        </xbrli:entity>
        <xbrli:period>
          <xbrli:instant>${timestamp.split("T")[0]}</xbrli:instant>
        </xbrli:period>
      </ix:context>
      <ix:unit id="shares">
        <xbrli:measure>esma-casp:shares</xbrli:measure>
      </ix:unit>
    </ix:hidden>
    <ix:resources>
      <link:schemaRef xlink:type="simple" xlink:href="https://www.esma.europa.eu/taxonomy/2024/esma-casp.xsd"/>
    </ix:resources>
  </ix:header>

  <section id="issuer-information">
    <h1>1. Issuer Information</h1>
    <p><ix:nonFraction contextRef="ctx" name="mica:IssuerName" format="ixt:fixed-empty">${content.issuerName || ""}</ix:nonFraction></p>
    <p><ix:nonFraction contextRef="ctx" name="mica:IssuerAddress" format="ixt:fixed-empty">${content.issuerAddress || ""}</ix:nonFraction></p>
  </section>

  <section id="crypto-asset">
    <h1>2. Crypto-Asset Description</h1>
    <p>Project Name: <ix:nonFraction contextRef="ctx" name="mica:ProjectName" format="ixt:fixed-empty">${content.projectName || ""}</ix:nonFraction></p>
    <p>Token Symbol: <ix:nonFraction contextRef="ctx" name="mica:TokenSymbol" format="ixt:fixed-empty">${content.tokenSymbol || ""}</ix:nonFraction></p>
    <p>Asset Type: <ix:nonFraction contextRef="ctx" name="mica:CryptoAssetType" format="ixt:fixed-empty">${content.cryptoAssetType || ""}</ix:nonFraction></p>
    <p>Total Supply: <ix:nonFraction contextRef="ctx" name="mica:TotalSupply" unitRef="shares" format="ixt:num-dot-decimal">${content.totalSupply || "0"}</ix:nonFraction></p>
  </section>

  <section id="technology">
    <h1>3. Technology</h1>
    <p>Consensus Mechanism: <ix:nonFraction contextRef="ctx" name="mica:ConsensusMechanism" format="ixt:fixed-empty">${content.consensus || ""}</ix:nonFraction></p>
  </section>

  <section id="rights">
    <h1>4. Rights Attached</h1>
    <ul>
      ${(content.rights || []).map((r) => `<li><ix:nonFraction contextRef="ctx" name="mica:Right" format="ixt:fixed-empty">${r}</ix:nonFraction></li>`).join("\n      ")}
    </ul>
  </section>

  <section id="risks">
    <h1>5. Risk Disclosure</h1>
    <ul>
      ${(content.risks || []).map((r) => `<li><ix:nonFraction contextRef="ctx" name="mica:Risk" format="ixt:fixed-empty">${r}</ix:nonFraction></li>`).join("\n      ")}
    </ul>
  </section>

  <section id="fees">
    <h1>6. Fee Structure</h1>
    <ul>
      ${(content.fees || []).map((f) => `<li><ix:nonFraction contextRef="ctx" name="mica:Fee" format="ixt:fixed-empty">${f}</ix:nonFraction></li>`).join("\n      ")}
    </ul>
  </section>

  <section id="redemption">
    <h1>7. Redemption Rights</h1>
    <p><ix:nonFraction contextRef="ctx" name="mica:RedemptionRights" format="ixt:fixed-empty">${content.redemption || ""}</ix:nonFraction></p>
  </section>

  <section id="complaints">
    <h1>8. Complaints Procedure</h1>
    <p><ix:nonFraction contextRef="ctx" name="mica:ComplaintsProcedure" format="ixt:fixed-empty">${content.complaintsProcedure || ""}</ix:nonFraction></p>
  </section>

  <section id="environmental">
    <h1>9. Environmental Impact</h1>
    <p><ix:nonFraction contextRef="ctx" name="mica:EnvironmentalImpact" format="ixt:fixed-empty">${content.environmentalImpact || ""}</ix:nonFraction></p>
  </section>

  <footer>
    <p>Document Hash: ${documentHash}</p>
    <p>Generated: ${timestamp}</p>
    <p>ESMA Version: ${whitePaper.esmaVersion}</p>
    <p>Taxonomy: ${whitePaper.taxonomyVersion}</p>
  </footer>
</body>
</html>`;

    await storage.updateIxbrlWhitePaper(whitePaperId, orgProfileId, { ixbrlDocument });

    await forensicLedgerService.logAgentDecision(
      "IxbrlComplianceAgent",
      "GENERATE_IXBRL_DOCUMENT",
      { whitePaperId, documentHash },
      orgProfileId,
      { confidence: 0.99, logicBranch: "ixbrl_rendering" },
    );

    return ixbrlDocument;
  }

  async submitToNca(
    whitePaperId: string,
    ncaCode: string,
    orgProfileId: string,
    role: string,
  ): Promise<{
    success: boolean;
    submissionRef: string;
    nca: (typeof NCA_CODES)[string];
    timestamp: string;
  }> {
    TenantEnforcement.validateContext(orgProfileId, role, "admin");
    const whitePaper = await storage.getIxbrlWhitePaper(whitePaperId, orgProfileId);
    if (!whitePaper) {
      throw new Error(`White paper ${whitePaperId} not found`);
    }

    // Rule 6: Hard-fail if white paper does not belong to the tenant
    if (String(whitePaper.organizationId) !== orgProfileId) {
      TenantEnforcement.handleViolation(orgProfileId, "cross-tenant NCA submission attempt");
    }

    if (whitePaper.status !== "validated") {
      throw new Error(
        `White paper must be validated before submission. Current status: ${whitePaper.status}`,
      );
    }

    const nca = NCA_CODES[ncaCode];
    if (!nca) {
      throw new Error(
        `Invalid NCA code: ${ncaCode}. Valid codes: ${Object.keys(NCA_CODES).join(", ")}`,
      );
    }

    const submissionRef = `${ncaCode}-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const timestamp = new Date().toISOString();

    await storage.updateIxbrlWhitePaper(whitePaperId, orgProfileId, {
      status: "submitted",
      submittedAt: new Date(),
      ncaCode,
      ncaSubmissionRef: submissionRef,
    });

    const result = {
      success: true,
      submissionRef,
      nca,
      timestamp,
    };

    await forensicLedgerService.logAgentDecision(
      "IxbrlComplianceAgent",
      "SUBMIT_TO_NCA",
      { whitePaperId, ncaCode, submissionRef },
      orgProfileId,
      { confidence: 1.0, logicBranch: "regulatory_submission" },
    );

    return result;
  }

  getNcaCodes(): typeof NCA_CODES {
    return NCA_CODES;
  }

  getEsmaTaxonomyRules(): Array<{ ruleId: string; ruleName: string }> {
    return ESMA_TAXONOMY_RULES.map((r) => ({ ruleId: r.ruleId, ruleName: r.ruleName }));
  }

  getEsmaTaxonomyNodes(): {
    version: string;
    lastUpdated: string;
    namespace: string;
    nodes: Array<{
      nodeId: string;
      name: string;
      description: string;
      dataType: string;
      parentNodeId: string | null;
      micaArticle: string;
      required: boolean;
    }>;
  } {
    return {
      version: "ESMA-ESEF-2024",
      lastUpdated: "2024-12-01",
      namespace: "http://www.esma.europa.eu/taxonomy/2024/casp",
      nodes: [
        {
          nodeId: "mica:IssuerInformation",
          name: "Issuer Information",
          description: "Information about the crypto-asset issuer",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(a)",
          required: true,
        },
        {
          nodeId: "mica:IssuerName",
          name: "Issuer Legal Name",
          description: "Full legal name of the crypto-asset issuer",
          dataType: "string",
          parentNodeId: "mica:IssuerInformation",
          micaArticle: "Article 6(1)(a)",
          required: true,
        },
        {
          nodeId: "mica:IssuerAddress",
          name: "Issuer Registered Address",
          description: "Registered office address of the issuer",
          dataType: "string",
          parentNodeId: "mica:IssuerInformation",
          micaArticle: "Article 6(1)(b)",
          required: true,
        },
        {
          nodeId: "mica:IssuerLEI",
          name: "Legal Entity Identifier",
          description: "LEI code of the issuer if available",
          dataType: "string",
          parentNodeId: "mica:IssuerInformation",
          micaArticle: "Article 6(1)(a)",
          required: false,
        },
        {
          nodeId: "mica:CryptoAssetDetails",
          name: "Crypto-Asset Details",
          description: "Technical and descriptive information about the crypto-asset",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(c)",
          required: true,
        },
        {
          nodeId: "mica:ProjectName",
          name: "Project Name",
          description: "Name of the crypto-asset project",
          dataType: "string",
          parentNodeId: "mica:CryptoAssetDetails",
          micaArticle: "Article 6(1)(c)",
          required: true,
        },
        {
          nodeId: "mica:TokenSymbol",
          name: "Token Symbol",
          description: "Trading symbol of the crypto-asset",
          dataType: "string",
          parentNodeId: "mica:CryptoAssetDetails",
          micaArticle: "Article 6(1)(c)",
          required: true,
        },
        {
          nodeId: "mica:CryptoAssetType",
          name: "Asset Classification",
          description: "MiCA classification of the crypto-asset",
          dataType: "enum",
          parentNodeId: "mica:CryptoAssetDetails",
          micaArticle: "Article 3(1)",
          required: true,
        },
        {
          nodeId: "mica:TotalSupply",
          name: "Total Supply",
          description: "Maximum number of tokens or issuance schedule",
          dataType: "numeric",
          parentNodeId: "mica:CryptoAssetDetails",
          micaArticle: "Article 6(1)(d)",
          required: true,
        },
        {
          nodeId: "mica:TechnologyDetails",
          name: "Technology Information",
          description: "Technical specifications of the distributed ledger",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(g)",
          required: true,
        },
        {
          nodeId: "mica:ConsensusMechanism",
          name: "Consensus Mechanism",
          description: "Description of the consensus protocol used",
          dataType: "string",
          parentNodeId: "mica:TechnologyDetails",
          micaArticle: "Article 6(1)(g)",
          required: true,
        },
        {
          nodeId: "mica:BlockchainProtocol",
          name: "Blockchain Protocol",
          description: "Name and version of the blockchain protocol",
          dataType: "string",
          parentNodeId: "mica:TechnologyDetails",
          micaArticle: "Article 6(1)(g)",
          required: false,
        },
        {
          nodeId: "mica:Rights",
          name: "Rights Attached",
          description: "Rights and obligations attached to the crypto-asset",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(e)",
          required: true,
        },
        {
          nodeId: "mica:VotingRights",
          name: "Voting Rights",
          description: "Governance or voting rights if applicable",
          dataType: "string",
          parentNodeId: "mica:Rights",
          micaArticle: "Article 6(1)(e)",
          required: false,
        },
        {
          nodeId: "mica:OwnershipRights",
          name: "Ownership Rights",
          description: "Ownership claims or entitlements",
          dataType: "string",
          parentNodeId: "mica:Rights",
          micaArticle: "Article 6(1)(e)",
          required: false,
        },
        {
          nodeId: "mica:RiskDisclosure",
          name: "Risk Disclosure",
          description: "Material risks associated with the crypto-asset",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(l)",
          required: true,
        },
        {
          nodeId: "mica:MarketRisk",
          name: "Market Risk",
          description: "Risks related to price volatility and market conditions",
          dataType: "string",
          parentNodeId: "mica:RiskDisclosure",
          micaArticle: "Article 6(1)(l)",
          required: true,
        },
        {
          nodeId: "mica:TechnologyRisk",
          name: "Technology Risk",
          description: "Risks related to technology failure or security",
          dataType: "string",
          parentNodeId: "mica:RiskDisclosure",
          micaArticle: "Article 6(1)(l)",
          required: true,
        },
        {
          nodeId: "mica:RegulatoryRisk",
          name: "Regulatory Risk",
          description: "Risks related to regulatory changes",
          dataType: "string",
          parentNodeId: "mica:RiskDisclosure",
          micaArticle: "Article 6(1)(l)",
          required: true,
        },
        {
          nodeId: "mica:RedemptionRights",
          name: "Redemption Rights",
          description: "Conditions and procedures for redemption",
          dataType: "string",
          parentNodeId: null,
          micaArticle: "Article 6(1)(k)",
          required: true,
        },
        {
          nodeId: "mica:FeeStructure",
          name: "Fee Structure",
          description: "All fees associated with the crypto-asset",
          dataType: "container",
          parentNodeId: null,
          micaArticle: "Article 6(1)(m)",
          required: false,
        },
        {
          nodeId: "mica:ComplaintsProcedure",
          name: "Complaints Procedure",
          description: "Procedure for handling complaints",
          dataType: "string",
          parentNodeId: null,
          micaArticle: "Article 6(1)(o)",
          required: true,
        },
        {
          nodeId: "mica:EnvironmentalImpact",
          name: "Environmental Impact",
          description: "Environmental and climate-related impacts",
          dataType: "string",
          parentNodeId: null,
          micaArticle: "Article 6(1)(j)",
          required: false,
        },
      ],
    };
  }
}

export const ixbrlService = new IxbrlService();
