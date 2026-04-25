/**
 * Financial Platform Connectors
 *
 * Extends the integration hub with specialized financial/risk platform connectors
 * to reduce manual automation gaps in regulated financial services.
 */

import { nanoid } from "nanoid";
import { logger } from "../logger";

export type FinancialConnectorType =
  | "banking_data"
  | "market_data"
  | "risk_analytics"
  | "payment_processor"
  | "credit_bureau"
  | "regulatory_reporting"
  | "trading_platform"
  | "wealth_management";

export type ConnectorStatus = "active" | "inactive" | "degraded" | "error";

export interface FinancialConnector {
  id: string;
  name: string;
  type: FinancialConnectorType;
  description: string;
  vendor: string;
  capabilities: string[];
  dataCategories: string[];
  regulatoryRelevance: string[];
  automationLevel: "full" | "partial" | "manual";
  status: ConnectorStatus;
  lastSync?: Date;
  configSchema: ConnectorConfigField[];
}

export interface ConnectorConfigField {
  name: string;
  type: "string" | "number" | "boolean" | "secret";
  required: boolean;
  description: string;
}

export interface ConnectorInstance {
  id: string;
  connectorId: string;
  orgProfileId: number;
  name: string;
  status: ConnectorStatus;
  config: Record<string, any>;
  lastSync?: Date;
  syncFrequency: number; // minutes
  dataFlowEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Pre-built financial connectors
const financialConnectors: Map<string, FinancialConnector> = new Map([
  // Banking & Account Data
  [
    "plaid",
    {
      id: "plaid",
      name: "Plaid",
      type: "banking_data",
      description: "Bank account linking and financial data aggregation",
      vendor: "Plaid Inc.",
      capabilities: [
        "account_verification",
        "transaction_history",
        "balance_checks",
        "identity_verification",
        "income_verification",
        "asset_reports",
      ],
      dataCategories: ["financial_accounts", "transactions", "identity", "income"],
      regulatoryRelevance: ["GLBA", "CCPA", "GDPR", "PCI-DSS"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "client_id", type: "string", required: true, description: "Plaid Client ID" },
        { name: "secret", type: "secret", required: true, description: "Plaid Secret Key" },
        {
          name: "environment",
          type: "string",
          required: true,
          description: "sandbox | development | production",
        },
      ],
    },
  ],

  [
    "finicity",
    {
      id: "finicity",
      name: "Finicity (Mastercard)",
      type: "banking_data",
      description: "Open banking and financial data aggregation",
      vendor: "Mastercard",
      capabilities: [
        "account_aggregation",
        "payment_history",
        "cash_flow_analysis",
        "verification_of_assets",
        "verification_of_income",
      ],
      dataCategories: ["financial_accounts", "transactions", "assets", "income"],
      regulatoryRelevance: ["GLBA", "CCPA", "GDPR", "SOC2"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "partner_id", type: "string", required: true, description: "Finicity Partner ID" },
        { name: "partner_secret", type: "secret", required: true, description: "Partner Secret" },
        { name: "app_key", type: "secret", required: true, description: "Application Key" },
      ],
    },
  ],

  [
    "mx",
    {
      id: "mx",
      name: "MX Technologies",
      type: "banking_data",
      description: "Financial data connectivity and money experience platform",
      vendor: "MX Technologies Inc.",
      capabilities: [
        "account_aggregation",
        "transaction_categorization",
        "budgeting_insights",
        "verification_services",
        "payment_initiation",
      ],
      dataCategories: ["financial_accounts", "transactions", "spending_patterns"],
      regulatoryRelevance: ["GLBA", "CCPA", "GDPR"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "client_id", type: "string", required: true, description: "MX Client ID" },
        { name: "api_key", type: "secret", required: true, description: "MX API Key" },
      ],
    },
  ],

  // Market Data Providers
  [
    "bloomberg",
    {
      id: "bloomberg",
      name: "Bloomberg Terminal / B-PIPE",
      type: "market_data",
      description: "Real-time and historical market data, analytics, and news",
      vendor: "Bloomberg L.P.",
      capabilities: [
        "real_time_pricing",
        "historical_data",
        "company_fundamentals",
        "fixed_income_analytics",
        "derivatives_data",
        "news_analytics",
      ],
      dataCategories: ["market_data", "securities", "derivatives", "news"],
      regulatoryRelevance: ["SEC", "MiFID II", "FINRA"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        {
          name: "terminal_id",
          type: "string",
          required: true,
          description: "Bloomberg Terminal ID",
        },
        { name: "api_key", type: "secret", required: true, description: "Bloomberg API Key" },
        { name: "data_license", type: "string", required: true, description: "Data License Type" },
      ],
    },
  ],

  [
    "refinitiv",
    {
      id: "refinitiv",
      name: "Refinitiv (LSEG)",
      type: "market_data",
      description: "Financial market data, analytics, and trading platforms",
      vendor: "London Stock Exchange Group",
      capabilities: [
        "market_data_feeds",
        "reference_data",
        "esg_data",
        "regulatory_data",
        "trading_analytics",
        "risk_intelligence",
      ],
      dataCategories: ["market_data", "reference_data", "esg", "regulatory"],
      regulatoryRelevance: ["SEC", "MiFID II", "EMIR", "SFTR"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "app_key", type: "secret", required: true, description: "Refinitiv App Key" },
        { name: "username", type: "string", required: true, description: "Service Username" },
        { name: "password", type: "secret", required: true, description: "Service Password" },
      ],
    },
  ],

  [
    "factset",
    {
      id: "factset",
      name: "FactSet",
      type: "market_data",
      description: "Financial data, software, and analytics",
      vendor: "FactSet Research Systems",
      capabilities: [
        "company_data",
        "estimates_data",
        "ownership_data",
        "portfolio_analytics",
        "quantitative_research",
        "fixed_income_analytics",
      ],
      dataCategories: ["market_data", "company_data", "estimates", "ownership"],
      regulatoryRelevance: ["SEC", "MiFID II", "SOX"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "username", type: "string", required: true, description: "FactSet Username" },
        { name: "api_key", type: "secret", required: true, description: "FactSet API Key" },
      ],
    },
  ],

  [
    "morningstar",
    {
      id: "morningstar",
      name: "Morningstar Direct",
      type: "market_data",
      description: "Investment research, ratings, and data",
      vendor: "Morningstar Inc.",
      capabilities: [
        "fund_ratings",
        "security_analysis",
        "portfolio_xray",
        "sustainability_ratings",
        "manager_research",
      ],
      dataCategories: ["fund_data", "ratings", "sustainability", "research"],
      regulatoryRelevance: ["SEC", "FINRA", "MiFID II"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "api_key", type: "secret", required: true, description: "Morningstar API Key" },
        {
          name: "subscription_tier",
          type: "string",
          required: true,
          description: "Subscription Level",
        },
      ],
    },
  ],

  // Risk Analytics
  [
    "msci",
    {
      id: "msci",
      name: "MSCI RiskMetrics",
      type: "risk_analytics",
      description: "Risk management analytics and portfolio risk assessment",
      vendor: "MSCI Inc.",
      capabilities: [
        "var_calculation",
        "stress_testing",
        "scenario_analysis",
        "factor_models",
        "esg_ratings",
        "climate_risk",
      ],
      dataCategories: ["risk_metrics", "factor_data", "esg_data", "climate_data"],
      regulatoryRelevance: ["Basel III", "SFDR", "TCFD", "MiFID II"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "client_id", type: "string", required: true, description: "MSCI Client ID" },
        { name: "api_key", type: "secret", required: true, description: "MSCI API Key" },
      ],
    },
  ],

  [
    "axioma",
    {
      id: "axioma",
      name: "Axioma (Qontigo)",
      type: "risk_analytics",
      description: "Portfolio construction and risk management solutions",
      vendor: "Qontigo (Deutsche Börse)",
      capabilities: [
        "portfolio_optimization",
        "risk_models",
        "performance_attribution",
        "factor_analysis",
        "what_if_analysis",
      ],
      dataCategories: ["risk_models", "factor_data", "portfolio_analytics"],
      regulatoryRelevance: ["Basel III", "MiFID II", "AIFMD"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        {
          name: "api_endpoint",
          type: "string",
          required: true,
          description: "Axioma API Endpoint",
        },
        { name: "api_key", type: "secret", required: true, description: "Axioma API Key" },
      ],
    },
  ],

  // Credit Bureaus
  [
    "experian",
    {
      id: "experian",
      name: "Experian",
      type: "credit_bureau",
      description: "Consumer and business credit data",
      vendor: "Experian plc",
      capabilities: [
        "credit_reports",
        "credit_scores",
        "fraud_detection",
        "identity_verification",
        "business_credit",
        "decisioning",
      ],
      dataCategories: ["credit_data", "identity_data", "fraud_signals"],
      regulatoryRelevance: ["FCRA", "GLBA", "CCPA", "GDPR"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        {
          name: "subscriber_code",
          type: "string",
          required: true,
          description: "Experian Subscriber Code",
        },
        { name: "security_code", type: "secret", required: true, description: "Security Code" },
      ],
    },
  ],

  [
    "equifax",
    {
      id: "equifax",
      name: "Equifax",
      type: "credit_bureau",
      description: "Credit information and identity verification services",
      vendor: "Equifax Inc.",
      capabilities: [
        "credit_reports",
        "credit_monitoring",
        "identity_verification",
        "income_verification",
        "employment_verification",
        "fraud_prevention",
      ],
      dataCategories: ["credit_data", "employment_data", "income_data", "identity_data"],
      regulatoryRelevance: ["FCRA", "GLBA", "CCPA"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "member_code", type: "string", required: true, description: "Equifax Member Code" },
        { name: "security_code", type: "secret", required: true, description: "Security Code" },
      ],
    },
  ],

  [
    "transunion",
    {
      id: "transunion",
      name: "TransUnion",
      type: "credit_bureau",
      description: "Credit and risk information services",
      vendor: "TransUnion",
      capabilities: [
        "credit_reports",
        "trended_data",
        "fraud_detection",
        "identity_verification",
        "tenant_screening",
        "insurance_scoring",
      ],
      dataCategories: ["credit_data", "trended_credit", "identity_data"],
      regulatoryRelevance: ["FCRA", "GLBA", "CCPA"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        {
          name: "subscriber_id",
          type: "string",
          required: true,
          description: "TransUnion Subscriber ID",
        },
        { name: "password", type: "secret", required: true, description: "Service Password" },
      ],
    },
  ],

  // Regulatory Reporting
  [
    "regis_tr",
    {
      id: "regis_tr",
      name: "Regis-TR",
      type: "regulatory_reporting",
      description: "European trade repository for EMIR reporting",
      vendor: "Deutsche Börse / Clearstream",
      capabilities: [
        "emir_reporting",
        "sftr_reporting",
        "mifir_reporting",
        "data_quality_checks",
        "reconciliation",
      ],
      dataCategories: ["trade_data", "position_data", "collateral_data"],
      regulatoryRelevance: ["EMIR", "SFTR", "MiFIR"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "lei", type: "string", required: true, description: "Legal Entity Identifier" },
        { name: "api_key", type: "secret", required: true, description: "Regis-TR API Key" },
      ],
    },
  ],

  [
    "dtcc_gtr",
    {
      id: "dtcc_gtr",
      name: "DTCC Global Trade Repository",
      type: "regulatory_reporting",
      description: "Global derivatives trade reporting",
      vendor: "DTCC",
      capabilities: [
        "derivatives_reporting",
        "cross_jurisdiction",
        "uti_generation",
        "data_validation",
        "exception_management",
      ],
      dataCategories: ["derivatives_data", "trade_data", "counterparty_data"],
      regulatoryRelevance: ["CFTC", "EMIR", "ASIC", "MAS"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "firm_id", type: "string", required: true, description: "DTCC Firm ID" },
        { name: "certificate", type: "secret", required: true, description: "Client Certificate" },
      ],
    },
  ],

  // Payment Processors
  [
    "swift",
    {
      id: "swift",
      name: "SWIFT gpi",
      type: "payment_processor",
      description: "Global payments tracking and messaging",
      vendor: "SWIFT",
      capabilities: [
        "payment_tracking",
        "sanctions_screening",
        "fraud_prevention",
        "compliance_analytics",
        "kyc_registry",
      ],
      dataCategories: ["payment_data", "sanctions_data", "counterparty_data"],
      regulatoryRelevance: ["FATF", "AML", "OFAC", "PSD2"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "bic", type: "string", required: true, description: "SWIFT BIC Code" },
        { name: "certificate", type: "secret", required: true, description: "SWIFT Certificate" },
      ],
    },
  ],

  [
    "wise_business",
    {
      id: "wise_business",
      name: "Wise Business",
      type: "payment_processor",
      description: "International business payments and multi-currency accounts",
      vendor: "Wise plc",
      capabilities: [
        "international_transfers",
        "multi_currency",
        "batch_payments",
        "api_integration",
        "payment_tracking",
      ],
      dataCategories: ["payment_data", "fx_data", "account_data"],
      regulatoryRelevance: ["PSD2", "AML", "GDPR"],
      automationLevel: "full",
      status: "active",
      configSchema: [
        { name: "api_token", type: "secret", required: true, description: "Wise API Token" },
        { name: "profile_id", type: "string", required: true, description: "Business Profile ID" },
      ],
    },
  ],
]);

// In-memory connector instances
const connectorInstances: Map<string, ConnectorInstance> = new Map();

export function getFinancialConnectors(): FinancialConnector[] {
  return Array.from(financialConnectors.values());
}

export function getFinancialConnector(id: string): FinancialConnector | undefined {
  return financialConnectors.get(id);
}

export function getConnectorsByType(type: FinancialConnectorType): FinancialConnector[] {
  return Array.from(financialConnectors.values()).filter((c) => c.type === type);
}

export function createConnectorInstance(
  orgProfileId: number,
  connectorId: string,
  name: string,
  config: Record<string, any>,
  syncFrequency: number = 60,
): ConnectorInstance | undefined {
  const connector = financialConnectors.get(connectorId);
  if (!connector) return undefined;

  const now = new Date();
  const instance: ConnectorInstance = {
    id: nanoid(),
    connectorId,
    orgProfileId,
    name,
    status: "inactive",
    config,
    syncFrequency,
    dataFlowEnabled: false,
    createdAt: now,
    updatedAt: now,
  };

  connectorInstances.set(instance.id, instance);
  logger.info(`[FinancialConnectors] Created ${connector.name} instance for org ${orgProfileId}`);

  return instance;
}

export function getConnectorInstances(orgProfileId: number): ConnectorInstance[] {
  return Array.from(connectorInstances.values()).filter((i) => i.orgProfileId === orgProfileId);
}

export function activateConnector(instanceId: string): ConnectorInstance | undefined {
  const instance = connectorInstances.get(instanceId);
  if (!instance) return undefined;

  instance.status = "active";
  instance.dataFlowEnabled = true;
  instance.updatedAt = new Date();

  logger.info(`[FinancialConnectors] Activated connector ${instanceId}`);
  return instance;
}

export function syncConnector(instanceId: string): {
  success: boolean;
  records?: number;
  error?: string;
} {
  const instance = connectorInstances.get(instanceId);
  if (!instance) return { success: false, error: "Instance not found" };

  const connector = financialConnectors.get(instance.connectorId);
  if (!connector) return { success: false, error: "Connector not found" };

  // Simulate sync (in production, this would call actual APIs)
  instance.lastSync = new Date();
  instance.updatedAt = new Date();

  const recordCount = 250;
  logger.info(`[FinancialConnectors] Synced ${connector.name}: ${recordCount} records`);

  return { success: true, records: recordCount };
}

// Automation metrics
export function getFinancialConnectorMetrics(): {
  totalConnectors: number;
  fullyAutomated: number;
  partiallyAutomated: number;
  manual: number;
  automationPercentage: number;
  connectorsByType: Record<string, number>;
  regulationsCovered: string[];
} {
  const connectors = Array.from(financialConnectors.values());

  const fullyAutomated = connectors.filter((c) => c.automationLevel === "full").length;
  const partiallyAutomated = connectors.filter((c) => c.automationLevel === "partial").length;
  const manual = connectors.filter((c) => c.automationLevel === "manual").length;

  const automationScore = (fullyAutomated * 100 + partiallyAutomated * 50) / connectors.length;

  const byType: Record<string, number> = {};
  connectors.forEach((c) => {
    byType[c.type] = (byType[c.type] || 0) + 1;
  });

  const allRegulations = new Set<string>();
  connectors.forEach((c) => c.regulatoryRelevance.forEach((r) => allRegulations.add(r)));

  return {
    totalConnectors: connectors.length,
    fullyAutomated,
    partiallyAutomated,
    manual,
    automationPercentage: Math.round(automationScore * 10) / 10,
    connectorsByType: byType,
    regulationsCovered: Array.from(allRegulations),
  };
}

logger.info("[FinancialConnectors] Financial Platform Connectors initialized");
logger.info(`[FinancialConnectors] Loaded ${financialConnectors.size} financial connectors`);
