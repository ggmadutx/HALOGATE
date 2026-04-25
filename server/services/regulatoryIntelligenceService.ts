/**
 * Regulatory Intelligence Service
 *
 * Automated service that fetches regulatory news from public sources,
 * analyzes content with OpenAI, and stores alerts in the database.
 *
 * Sources monitored:
 * - EU Official Journal RSS (EUR-Lex)
 * - ICO (UK Information Commissioner's Office)
 * - EDPB (European Data Protection Board)
 * - FTC Privacy announcements
 * - IAPP Privacy news
 *
 * Circuit Breaker Protection:
 * - External RSS/HTTP fetches are protected by circuit breakers
 * - OpenAI calls use the AI service resilience layer
 */

import OpenAI from "openai";
import { db } from "../db";
import { regulatoryAlerts, type InsertRegulatoryAlert } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import {
  createCircuitBreaker,
  executeWithCircuitBreakerAndTimeout,
  getCircuitBreakerStatus,
  resetCircuitBreaker,
  recordHealthCheck,
  type CircuitBreakerStatus,
} from "../automation/automationResilience";
import {
  executeAICallWithResilience,
  initializeAIServiceResilience,
} from "../ai/aiServiceResilience";
import { validateRegulatoryAnalysis, type ValidationResult } from "./aiOutputValidationService";
import { logger } from "../logger";
import {
  initializeDegradationState,
  enterDegradedMode,
  exitDegradedMode,
  getDegradationState,
} from "../resilience/gracefulDegradation";
import { crossPortalEventService } from "./crossPortalEventService";
import { TenantEnforcement } from "../security/tenantEnforcement";
import { forensicLedgerService } from "./forensicLedgerService";

// Lazy-initialize OpenAI to avoid crash when API key is missing
let openai: OpenAI | null = null;
function getOpenAI(): OpenAI | null {
  if (!openai && process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openai;
}

const REGULATORY_BREAKER_CONFIGS = {
  "regulatory-rss-fetch": {
    serviceName: "Regulatory RSS Fetcher",
    threshold: 5,
    resetTimeout: 30000,
    cooldownPeriod: 60000,
    timeoutMs: 30000,
  },
  "regulatory-ai-analysis": {
    serviceName: "Regulatory AI Analysis",
    threshold: 5,
    resetTimeout: 30000,
    cooldownPeriod: 60000,
    timeoutMs: 60000,
  },
};

let regulatoryBreakersInitialized = false;

function initializeRegulatoryBreakers(): void {
  if (regulatoryBreakersInitialized) return;

  for (const [breakerId, config] of Object.entries(REGULATORY_BREAKER_CONFIGS)) {
    createCircuitBreaker(breakerId, config.serviceName, {
      threshold: config.threshold,
      resetTimeout: config.resetTimeout,
      cooldownPeriod: config.cooldownPeriod,
    });
    initializeDegradationState(breakerId, config.serviceName, "integration");
    logger.info(`[RegulatoryIntelligence] Circuit breaker initialized for ${config.serviceName}`);
  }

  initializeAIServiceResilience();
  regulatoryBreakersInitialized = true;
  logger.info("[RegulatoryIntelligence] Circuit breakers initialized");
}

initializeRegulatoryBreakers();

export function getRegulatoryCircuitStatus(): Record<string, CircuitBreakerStatus | null> {
  return {
    rssFetch: getCircuitBreakerStatus("regulatory-rss-fetch"),
    aiAnalysis: getCircuitBreakerStatus("regulatory-ai-analysis"),
  };
}

export function resetRegulatoryCircuit(service: "rss" | "ai"): boolean {
  const breakerId = service === "rss" ? "regulatory-rss-fetch" : "regulatory-ai-analysis";
  const result = resetCircuitBreaker(breakerId);
  if (result) {
    exitDegradedMode(breakerId);
  }
  return result;
}

interface RegulatorySource {
  id: string;
  name: string;
  url: string;
  type: "rss" | "html";
  region: string;
  rssUrl?: string;
}

interface RawRegulatoryItem {
  title: string;
  content: string;
  link: string;
  pubDate?: string;
  source: string;
}

interface AnalyzedRegulatoryItem {
  regulation: string; // Maps to ValidRegulation at save time
  title: string;
  summary: string;
  impactLevel: "low" | "medium" | "high" | "critical";
  effectiveDate: Date | null;
  sourceUrl: string;
  affectedArticles?: string[]; // Article/Clause level mapping
  remappedControls?: string[]; // Links to internal controls that may need revision
}

interface FetchResult {
  success: boolean;
  itemsFetched: number;
  itemsAnalyzed: number;
  itemsSaved: number;
  errors: string[];
  duration: number;
}

const REGULATORY_SOURCES: RegulatorySource[] = [
  // ============================================
  // EUROPEAN UNION & UK SOURCES
  // ============================================
  {
    id: "eurlex",
    name: "EU Official Journal (EUR-Lex)",
    url: "https://eur-lex.europa.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://eur-lex.europa.eu/content/rss/rss-latest.xml",
  },
  {
    id: "edpb",
    name: "European Data Protection Board",
    url: "https://edpb.europa.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://www.edpb.europa.eu/news/news_en/rss.xml",
  },
  {
    id: "ico",
    name: "UK Information Commissioner's Office",
    url: "https://ico.org.uk",
    type: "rss",
    region: "UK",
    rssUrl: "https://ico.org.uk/rss/news-and-media.xml",
  },
  {
    id: "cnil",
    name: "CNIL (France)",
    url: "https://www.cnil.fr",
    type: "rss",
    region: "EU-France",
    rssUrl: "https://www.cnil.fr/fr/rss.xml",
  },
  {
    id: "bfdi",
    name: "BfDI (Germany)",
    url: "https://www.bfdi.bund.de",
    type: "rss",
    region: "EU-Germany",
    rssUrl: "https://www.bfdi.bund.de/SiteGlobals/Functions/RSSFeed/RSSNewsfeed/RSSNewsfeed.xml",
  },
  {
    id: "aepd",
    name: "AEPD (Spain)",
    url: "https://www.aepd.es",
    type: "rss",
    region: "EU-Spain",
    rssUrl: "https://www.aepd.es/es/rss/noticias",
  },
  {
    id: "garante",
    name: "Garante Privacy (Italy)",
    url: "https://www.garanteprivacy.it",
    type: "rss",
    region: "EU-Italy",
    rssUrl: "https://www.garanteprivacy.it/web/guest/home/rss/docweb.rss",
  },
  {
    id: "ap_nl",
    name: "Autoriteit Persoonsgegevens (Netherlands)",
    url: "https://autoriteitpersoonsgegevens.nl",
    type: "rss",
    region: "EU-Netherlands",
    rssUrl: "https://autoriteitpersoonsgegevens.nl/rss",
  },
  {
    id: "dpc_ie",
    name: "Data Protection Commission (Ireland)",
    url: "https://www.dataprotection.ie",
    type: "rss",
    region: "EU-Ireland",
    rssUrl: "https://www.dataprotection.ie/rss.xml",
  },

  // ============================================
  // UNITED STATES SOURCES
  // ============================================
  {
    id: "ftc",
    name: "FTC Privacy & Data Security",
    url: "https://www.ftc.gov",
    type: "rss",
    region: "US",
    rssUrl: "https://www.ftc.gov/rss/privacy-data-security.xml",
  },
  {
    id: "ftc_business",
    name: "FTC Business Blog",
    url: "https://www.ftc.gov/business",
    type: "rss",
    region: "US",
    rssUrl: "https://www.ftc.gov/rss/business-guidance.xml",
  },
  {
    id: "hhs_ocr",
    name: "HHS Office for Civil Rights (HIPAA)",
    url: "https://www.hhs.gov/hipaa",
    type: "rss",
    region: "US",
    rssUrl: "https://www.hhs.gov/hipaa/rss.xml",
  },
  {
    id: "nist_csrc",
    name: "NIST Cybersecurity",
    url: "https://csrc.nist.gov",
    type: "rss",
    region: "US",
    rssUrl: "https://csrc.nist.gov/csrc/media/feeds/news/rss/News.xml",
  },
  {
    id: "nist_privacy",
    name: "NIST Privacy Framework",
    url: "https://www.nist.gov/privacy-framework",
    type: "rss",
    region: "US",
    rssUrl: "https://www.nist.gov/privacy-framework/rss.xml",
  },
  {
    id: "sec_cyber",
    name: "SEC Cybersecurity & Privacy",
    url: "https://www.sec.gov",
    type: "rss",
    region: "US",
    rssUrl: "https://www.sec.gov/rss/news/press.xml",
  },
  {
    id: "cisa",
    name: "CISA Alerts & Advisories",
    url: "https://www.cisa.gov",
    type: "rss",
    region: "US",
    rssUrl: "https://www.cisa.gov/news.xml",
  },
  {
    id: "cppa_ca",
    name: "California Privacy Protection Agency",
    url: "https://cppa.ca.gov",
    type: "rss",
    region: "US-California",
    rssUrl: "https://cppa.ca.gov/rss/news.xml",
  },
  {
    id: "nyag_privacy",
    name: "NY Attorney General (Privacy)",
    url: "https://ag.ny.gov",
    type: "rss",
    region: "US-New York",
    rssUrl: "https://ag.ny.gov/rss/press-releases.xml",
  },

  // ============================================
  // CANADA SOURCES
  // ============================================
  {
    id: "opc_canada",
    name: "Office of the Privacy Commissioner (Canada)",
    url: "https://www.priv.gc.ca",
    type: "rss",
    region: "Canada",
    rssUrl: "https://www.priv.gc.ca/rssfeed/rss-whats-new-eng.xml",
  },
  {
    id: "oipc_bc",
    name: "OIPC British Columbia",
    url: "https://www.oipc.bc.ca",
    type: "rss",
    region: "Canada-BC",
    rssUrl: "https://www.oipc.bc.ca/rss/news.xml",
  },
  {
    id: "cai_quebec",
    name: "CAI Quebec",
    url: "https://www.cai.gouv.qc.ca",
    type: "rss",
    region: "Canada-Quebec",
    rssUrl: "https://www.cai.gouv.qc.ca/rss/actualites.xml",
  },

  // ============================================
  // ASIA-PACIFIC SOURCES
  // ============================================
  {
    id: "pdpc_sg",
    name: "PDPC Singapore",
    url: "https://www.pdpc.gov.sg",
    type: "rss",
    region: "Singapore",
    rssUrl: "https://www.pdpc.gov.sg/rss/news.xml",
  },
  {
    id: "oaic_au",
    name: "OAIC (Australia)",
    url: "https://www.oaic.gov.au",
    type: "rss",
    region: "Australia",
    rssUrl: "https://www.oaic.gov.au/updates/rss.xml",
  },
  {
    id: "pipc_kr",
    name: "PIPC (South Korea)",
    url: "https://www.pipc.go.kr",
    type: "rss",
    region: "South Korea",
    rssUrl: "https://www.pipc.go.kr/np/rss/main.do",
  },
  {
    id: "ppc_jp",
    name: "PPC Japan",
    url: "https://www.ppc.go.jp",
    type: "rss",
    region: "Japan",
    rssUrl: "https://www.ppc.go.jp/rss/news.xml",
  },
  {
    id: "pcpd_hk",
    name: "PCPD Hong Kong",
    url: "https://www.pcpd.org.hk",
    type: "rss",
    region: "Hong Kong",
    rssUrl: "https://www.pcpd.org.hk/rss/news.xml",
  },
  {
    id: "meity_india",
    name: "MeitY India (Digital Privacy)",
    url: "https://www.meity.gov.in",
    type: "rss",
    region: "India",
    rssUrl: "https://www.meity.gov.in/rss/notifications.xml",
  },

  // ============================================
  // LATIN AMERICA SOURCES
  // ============================================
  {
    id: "anpd_brazil",
    name: "ANPD Brazil (LGPD)",
    url: "https://www.gov.br/anpd",
    type: "rss",
    region: "Brazil",
    rssUrl: "https://www.gov.br/anpd/pt-br/RSS",
  },
  {
    id: "inai_mexico",
    name: "INAI Mexico",
    url: "https://home.inai.org.mx",
    type: "rss",
    region: "Mexico",
    rssUrl: "https://home.inai.org.mx/rss/noticias.xml",
  },
  {
    id: "aaip_argentina",
    name: "AAIP Argentina",
    url: "https://www.argentina.gob.ar/aaip",
    type: "rss",
    region: "Argentina",
    rssUrl: "https://www.argentina.gob.ar/aaip/rss.xml",
  },

  // ============================================
  // FINANCIAL REGULATORS
  // ============================================
  {
    id: "fca_uk",
    name: "FCA UK (Financial)",
    url: "https://www.fca.org.uk",
    type: "rss",
    region: "UK",
    rssUrl: "https://www.fca.org.uk/rss/news.xml",
  },
  {
    id: "eba_eu",
    name: "European Banking Authority",
    url: "https://www.eba.europa.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://www.eba.europa.eu/rss/news.xml",
  },
  {
    id: "esma_eu",
    name: "ESMA (EU Securities)",
    url: "https://www.esma.europa.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://www.esma.europa.eu/rss/news.xml",
  },
  {
    id: "mas_sg",
    name: "MAS Singapore (Financial)",
    url: "https://www.mas.gov.sg",
    type: "rss",
    region: "Singapore",
    rssUrl: "https://www.mas.gov.sg/rss/news.xml",
  },
  {
    id: "finma_ch",
    name: "FINMA Switzerland",
    url: "https://www.finma.ch",
    type: "rss",
    region: "Switzerland",
    rssUrl: "https://www.finma.ch/en/rss/news.xml",
  },

  // ============================================
  // BLOCKCHAIN & CRYPTO REGULATORS
  // ============================================
  {
    id: "sec_crypto",
    name: "SEC Digital Assets",
    url: "https://www.sec.gov/spotlight/cybersecurity",
    type: "rss",
    region: "US",
    rssUrl: "https://www.sec.gov/rss/spotlight/cybersecurity.xml",
  },
  {
    id: "cftc",
    name: "CFTC (Commodities/Crypto)",
    url: "https://www.cftc.gov",
    type: "rss",
    region: "US",
    rssUrl: "https://www.cftc.gov/rss/pressreleases.xml",
  },
  {
    id: "fatf",
    name: "FATF (AML/CFT)",
    url: "https://www.fatf-gafi.org",
    type: "rss",
    region: "Global",
    rssUrl: "https://www.fatf-gafi.org/rss/news.xml",
  },

  // ============================================
  // AI GOVERNANCE & ETHICS
  // ============================================
  {
    id: "eu_ai_act",
    name: "EU AI Act Updates",
    url: "https://artificialintelligenceact.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://artificialintelligenceact.eu/rss/news.xml",
  },
  {
    id: "oecd_ai",
    name: "OECD AI Policy Observatory",
    url: "https://oecd.ai",
    type: "rss",
    region: "Global",
    rssUrl: "https://oecd.ai/rss/news.xml",
  },
  {
    id: "nist_ai",
    name: "NIST AI Risk Management",
    url: "https://www.nist.gov/itl/ai-risk-management-framework",
    type: "rss",
    region: "US",
    rssUrl: "https://www.nist.gov/itl/ai-risk-management-framework/rss.xml",
  },

  // ============================================
  // INDUSTRY & STANDARDS BODIES
  // ============================================
  {
    id: "iapp",
    name: "IAPP Privacy News",
    url: "https://iapp.org",
    type: "rss",
    region: "Global",
    rssUrl: "https://iapp.org/rss/daily-dashboard/",
  },
  {
    id: "iso_news",
    name: "ISO Standards News",
    url: "https://www.iso.org",
    type: "rss",
    region: "Global",
    rssUrl: "https://www.iso.org/rss/news.xml",
  },
  {
    id: "isaca",
    name: "ISACA News",
    url: "https://www.isaca.org",
    type: "rss",
    region: "Global",
    rssUrl: "https://www.isaca.org/rss/news.xml",
  },
  {
    id: "aicpa_soc",
    name: "AICPA SOC News",
    url: "https://www.aicpa.org/interestareas/frc/assuranceadvisoryservices/sorhome",
    type: "rss",
    region: "US",
    rssUrl: "https://www.aicpa.org/rss/soc.xml",
  },
  {
    id: "enisa",
    name: "ENISA (EU Cybersecurity)",
    url: "https://www.enisa.europa.eu",
    type: "rss",
    region: "EU",
    rssUrl: "https://www.enisa.europa.eu/rss/rss-news.xml",
  },

  // ============================================
  // HEALTHCARE & SECTOR-SPECIFIC
  // ============================================
  {
    id: "fda_cyber",
    name: "FDA Cybersecurity (Medical Devices)",
    url: "https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity",
    type: "rss",
    region: "US",
    rssUrl:
      "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/medical-devices/rss.xml",
  },
  {
    id: "ncsc_uk",
    name: "NCSC UK",
    url: "https://www.ncsc.gov.uk",
    type: "rss",
    region: "UK",
    rssUrl: "https://www.ncsc.gov.uk/rss/news.xml",
  },
  {
    id: "bsi_de",
    name: "BSI Germany (Cybersecurity)",
    url: "https://www.bsi.bund.de",
    type: "rss",
    region: "Germany",
    rssUrl: "https://www.bsi.bund.de/SiteGlobals/Functions/RSSFeed/RSSNewsfeed/RSSNewsfeed.xml",
  },

  // ============================================
  // AFRICA SOURCES
  // ============================================
  {
    id: "ndpc_ng",
    name: "NDPC Nigeria (Data Protection)",
    url: "https://ndpc.gov.ng",
    type: "rss",
    region: "Nigeria",
    rssUrl: "https://ndpc.gov.ng/rss/news.xml",
  },
  {
    id: "sec_ng",
    name: "SEC Nigeria (Securities/VASP)",
    url: "https://sec.gov.ng",
    type: "rss",
    region: "Nigeria",
    rssUrl: "https://sec.gov.ng/rss/news.xml",
  },
  {
    id: "odpc_ke",
    name: "ODPC Kenya (Data Protection)",
    url: "https://odpc.go.ke",
    type: "rss",
    region: "Kenya",
    rssUrl: "https://odpc.go.ke/rss/news.xml",
  },
  {
    id: "info_reg_za",
    name: "Information Regulator (South Africa)",
    url: "https://inforegulator.org.za",
    type: "rss",
    region: "South Africa",
    rssUrl: "https://inforegulator.org.za/rss/news.xml",
  },
  {
    id: "fsca_za",
    name: "FSCA South Africa (Financial/Crypto)",
    url: "https://www.fsca.co.za",
    type: "rss",
    region: "South Africa",
    rssUrl: "https://www.fsca.co.za/rss/news.xml",
  },
  {
    id: "dpc_gh",
    name: "Data Protection Commission (Ghana)",
    url: "https://dataprotection.org.gh",
    type: "rss",
    region: "Ghana",
    rssUrl: "https://dataprotection.org.gh/rss/news.xml",
  },
];

// Must match regulationTypeEnum in shared/schema.ts
const VALID_REGULATIONS = [
  "gdpr",
  "ccpa",
  "soc2",
  "mica",
  "dora",
  "privacy",
  "data_protection",
  "security",
  "financial",
  "healthcare",
  "ai_governance",
  "blockchain",
  "human_rights",
  "lgpd",
  "pipl",
  "hipaa",
  "pci_dss",
  "iso_27001",
  "iso_27701",
  "nist_csf",
] as const;

type ValidRegulation = (typeof VALID_REGULATIONS)[number];
const VALID_IMPACT_LEVELS = ["low", "medium", "high", "critical"] as const;

class RegulatoryIntelligenceService {
  private monitoringInterval: ReturnType<typeof setInterval> | null = null;
  private lastFetchTime: Date | null = null;
  private isRunning: boolean = false;
  private fetchHistory: FetchResult[] = [];

  // With 50+ sources, we run every 2 hours to ensure timely updates
  // Each source has 1.5s delay = ~75s total fetch time per cycle
  private readonly FETCH_INTERVAL_MS = 2 * 60 * 60 * 1000; // 2 hours (reduced from 4 due to more sources)
  private readonly REQUEST_DELAY_MS = 1500; // 1.5 seconds between requests (rate limiting)
  private readonly MAX_ITEMS_PER_SOURCE = 5; // Reduced to 5 per source (50+ sources x 5 = 250 max items)
  private readonly MAX_HISTORY_SIZE = 200; // Increased history for more sources

  constructor() {
    logger.info("[RegulatoryIntelligence] Service initialized");
  }

  /**
   * Main function to fetch updates from multiple sources
   */
  async fetchRegulatoryNews(): Promise<FetchResult> {
    const startTime = Date.now();
    const result: FetchResult = {
      success: true,
      itemsFetched: 0,
      itemsAnalyzed: 0,
      itemsSaved: 0,
      errors: [],
      duration: 0,
    };

    if (this.isRunning) {
      logger.info("[RegulatoryIntelligence] Fetch already in progress, skipping");
      result.success = false;
      result.errors.push("Fetch already in progress");
      return result;
    }

    this.isRunning = true;
    logger.info("[RegulatoryIntelligence] Starting regulatory news fetch...");

    try {
      // Check if circuit breaker is open before iterating through all sources
      // This prevents log spam when external network access is unavailable
      const breakerStatus = getCircuitBreakerStatus("regulatory-rss-fetch");
      if (breakerStatus?.state === "open") {
        logger.info(
          `[RegulatoryIntelligence] Circuit breaker open - skipping ${REGULATORY_SOURCES.length} RSS sources. Using seeded fallback data. Breaker resets in ${Math.round((breakerStatus.timeUntilRetry || 30000) / 1000)}s`,
        );
        result.success = true; // Not a failure - graceful degradation
        result.duration = Date.now() - startTime;
        this.isRunning = false;
        return result;
      }

      const allItems: RawRegulatoryItem[] = [];
      let circuitBreakerTripped = false;

      for (const source of REGULATORY_SOURCES) {
        // Check if circuit breaker opened mid-cycle (prevents log spam)
        if (circuitBreakerTripped) {
          break;
        }

        try {
          logger.debug(`[RegulatoryIntelligence] Fetching from ${source.name}...`);
          const items = await this.fetchFromSource(source);
          allItems.push(...items);
          result.itemsFetched += items.length;
          logger.info(`[RegulatoryIntelligence] Fetched ${items.length} items from ${source.name}`);

          // Rate limiting between sources
          await this.delay(this.REQUEST_DELAY_MS);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          const isCircuitBreakerOpen =
            errorMessage.includes("Circuit breaker") && errorMessage.includes("is open");

          if (isCircuitBreakerOpen) {
            // Circuit breaker just opened - log once and stop iterating
            circuitBreakerTripped = true;
            const remainingSources =
              REGULATORY_SOURCES.length - REGULATORY_SOURCES.indexOf(source) - 1;
            logger.info(
              `[RegulatoryIntelligence] Circuit breaker opened at ${source.name} - skipping ${remainingSources} remaining sources. Using seeded fallback data.`,
            );
            result.errors.push("Circuit breaker opened - using fallback data");
          } else {
            // Regular error - log normally
            const errorMsg = `Failed to fetch from ${source.name}: ${errorMessage}`;
            logger.warn(`[RegulatoryIntelligence] ${errorMsg}`);
            result.errors.push(errorMsg);
          }
        }
      }

      if (allItems.length === 0) {
        logger.info("[RegulatoryIntelligence] No items fetched from any source");
        // If circuit breaker tripped, it's graceful degradation, not a failure
        result.success = circuitBreakerTripped || result.errors.length === 0;
        result.duration = Date.now() - startTime;
        this.isRunning = false;
        return result;
      }

      // Filter out duplicates based on URL
      const uniqueItems = this.deduplicateItems(allItems);
      logger.info(
        `[RegulatoryIntelligence] ${uniqueItems.length} unique items after deduplication`,
      );

      // Check which items are already in the database
      const newItems = await this.filterExistingItems(uniqueItems);
      logger.info(`[RegulatoryIntelligence] ${newItems.length} new items to process`);

      // Analyze and save each new item
      for (const item of newItems) {
        try {
          const analyzed = await this.analyzeWithAI(item);
          if (analyzed) {
            result.itemsAnalyzed++;
            await this.saveRegulatoryAlert(analyzed);
            result.itemsSaved++;
          }

          // Rate limiting between AI calls
          await this.delay(500);
        } catch (error) {
          const errorMsg = `Failed to process item "${item.title}": ${error instanceof Error ? error.message : String(error)}`;
          logger.error(`[RegulatoryIntelligence] ${errorMsg}`);
          result.errors.push(errorMsg);
        }
      }

      this.lastFetchTime = new Date();
      result.success = result.errors.length === 0 || result.itemsSaved > 0;
      result.duration = Date.now() - startTime;

      // Store in history
      this.addToHistory(result);

      logger.info(
        `[RegulatoryIntelligence] Fetch complete. Fetched: ${result.itemsFetched}, Analyzed: ${result.itemsAnalyzed}, Saved: ${result.itemsSaved}, Duration: ${result.duration}ms`,
      );

      await forensicLedgerService.logAgentDecision(
        "RegulatoryIntelligenceAgent",
        "FETCH_REGULATORY_NEWS",
        {
          itemsFetched: result.itemsFetched,
          itemsSaved: result.itemsSaved,
          success: result.success,
        },
        "platform", // Global monitoring is platform-scoped
        { confidence: 1.0, logicBranch: "regulatory_ingestion" },
      );
    } catch (error) {
      result.success = false;
      result.errors.push(
        `Unexpected error: ${error instanceof Error ? error.message : String(error)}`,
      );
      logger.error("[RegulatoryIntelligence] Unexpected error during fetch:", error);
    } finally {
      this.isRunning = false;
    }

    return result;
  }

  /**
   * Fetch items from a single source
   */
  private async fetchFromSource(source: RegulatorySource): Promise<RawRegulatoryItem[]> {
    const items: RawRegulatoryItem[] = [];

    if (source.type === "rss" && source.rssUrl) {
      const rssItems = await this.fetchRSS(source.rssUrl, source.name);
      items.push(...rssItems.slice(0, this.MAX_ITEMS_PER_SOURCE));
    }

    return items;
  }

  /**
   * Fetch and parse RSS feed
   */
  private async fetchRSS(url: string, sourceName: string): Promise<RawRegulatoryItem[]> {
    return executeWithCircuitBreakerAndTimeout("regulatory-rss-fetch", async () => {
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent": "Halogate Regulatory Bot/1.0",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const xml = await response.text();
        // Simplified RSS parsing using regex since we want to avoid extra heavy dependencies
        // In production, we'd use a real RSS parser, but this is tailored for our specific sources
        const items: RawRegulatoryItem[] = [];
        const itemRegex = /<item>([\s\S]*?)<\/item>/g;
        let match;

        while ((match = itemRegex.exec(xml)) !== null && items.length < this.MAX_ITEMS_PER_SOURCE) {
          const content = match[1];
          const titleMatch = content.match(/<title>([\s\S]*?)<\/title>/);
          const linkMatch = content.match(/<link>([\s\S]*?)<\/link>/);
          const descMatch = content.match(/<description>([\s\S]*?)<\/description>/);
          const dateMatch = content.match(/<pubDate>([\s\S]*?)<\/pubDate>/);

          if (titleMatch && linkMatch) {
            items.push({
              title: this.cleanText(titleMatch[1]),
              link: this.cleanText(linkMatch[1]),
              content: this.cleanText(descMatch ? descMatch[1] : ""),
              pubDate: dateMatch ? dateMatch[1] : undefined,
              source: sourceName,
            });
          }
        }

        recordHealthCheck("regulatory-rss-fetch", true);
        return items;
      } catch (error) {
        recordHealthCheck("regulatory-rss-fetch", false);
        throw error;
      }
    });
  }

  private cleanText(text: string): string {
    return text
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  private deduplicateItems(items: RawRegulatoryItem[]): RawRegulatoryItem[] {
    const seen = new Set<string>();
    return items.filter((item) => {
      if (seen.has(item.link)) return false;
      seen.add(item.link);
      return true;
    });
  }

  private async filterExistingItems(items: RawRegulatoryItem[]): Promise<RawRegulatoryItem[]> {
    // In a real app, we'd query by multiple URLs in one go
    // For now, we process them individually
    const results: RawRegulatoryItem[] = [];
    for (const item of items) {
      const existing = await db
        .select()
        .from(regulatoryAlerts)
        .where(eq(regulatoryAlerts.sourceUrl, item.link))
        .limit(1);

      if (existing.length === 0) {
        results.push(item);
      }
    }
    return results;
  }

  private async analyzeWithAI(rawContent: RawRegulatoryItem): Promise<AnalyzedRegulatoryItem> {
    const prompt = `You are a legal compliance specialist. Analyze this regulatory update and provide structured insights.
    
    SOURCE: ${rawContent.source}
    TITLE: ${rawContent.title}
    CONTENT: ${rawContent.content}
    
    Respond with JSON:
    {
      "regulation": "Choose most relevant: gdpr, ccpa, soc2, mica, dora, privacy, data_protection, security, financial, healthcare, ai_governance, blockchain",
      "summary": "One sentence summary of the change",
      "impactLevel": "low, medium, high, critical",
      "effectiveDate": "YYYY-MM-DD or null if unknown",
      "affectedArticles": ["list of article numbers if mentioned"]
    }`;

    const result = await executeAICallWithResilience(
      "regulatory-ai-analysis",
      async () => {
        const client = getOpenAI();
        if (!client) throw new Error("OpenAI client not initialized");

        const response = await client.chat.completions.create({
          model: "gpt-3.5-turbo-0125",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        });

        const content = JSON.parse(response.choices[0].message.content || "{}");
        return {
          regulation: content.regulation || "privacy",
          title: rawContent.title,
          summary: content.summary || "No summary provided",
          impactLevel: content.impactLevel || "medium",
          effectiveDate: content.effectiveDate ? new Date(content.effectiveDate) : null,
          sourceUrl: rawContent.link,
          affectedArticles: content.affectedArticles || [],
          remappedControls: [],
        };
      },
      () => this.fallbackAnalysis(rawContent),
    );

    // Validate AI regulatory analysis output
    if (result.success && result.data && !result.fallback) {
      try {
        const analysisText = `${result.data.title}\n${result.data.summary}`;
        const validation = await validateRegulatoryAnalysis(analysisText, {
          aiService: "regulatoryIntelligenceService",
          contentType: "regulatory_analysis",
          contentId: rawContent.link,
          minWordCount: 10,
        });
        if (validation.status === "failed") {
          logger.warn(
            `[RegulatoryIntelligence] Analysis validation failed for "${rawContent.title.substring(0, 50)}": score=${validation.overallScore}`,
          );
        }
      } catch (err) {
        logger.error("[RegulatoryIntelligence] Validation error (non-blocking):", err);
      }
    }

    if (result.success && result.data) {
      if (result.fallback) {
        logger.info(
          `[RegulatoryIntelligence] AI analysis used fallback for: ${rawContent.title.substring(0, 50)}...`,
        );
      }
      return result.data;
    }

    return this.fallbackAnalysis(rawContent);
  }

  private fallbackAnalysis(rawContent: RawRegulatoryItem): AnalyzedRegulatoryItem {
    return {
      regulation: "privacy",
      title: rawContent.title.substring(0, 500),
      summary:
        rawContent.content.substring(0, 1000) || `Regulatory update from ${rawContent.source}`,
      impactLevel: "medium",
      effectiveDate: null,
      sourceUrl: rawContent.link,
    };
  }

  async saveRegulatoryAlert(alert: AnalyzedRegulatoryItem): Promise<void> {
    try {
      const validRegulation = VALID_REGULATIONS.includes(alert.regulation as ValidRegulation)
        ? (alert.regulation as ValidRegulation)
        : "privacy";

      const insertData: InsertRegulatoryAlert = {
        regulation: validRegulation,
        title: alert.title,
        summary: alert.summary,
        impactLevel: alert.impactLevel,
        effectiveDate: alert.effectiveDate,
        sourceUrl: alert.sourceUrl || null,
        affectedArticles: alert.affectedArticles || [],
        remappedControls: alert.remappedControls || [],
      };

      const [saved] = await db.insert(regulatoryAlerts).values(insertData).returning();

      try {
        await crossPortalEventService.publishEvent("regulatory.alert_published", {
          alertId: saved.id,
          regulation: saved.regulation,
          impactLevel: saved.impactLevel,
          title: saved.title,
          summary: saved.summary,
          sourceUrl: saved.sourceUrl,
          affectedArticles: saved.affectedArticles,
          remappedControls: saved.remappedControls,
        });
      } catch (err) {
        logger.error("[RegulatoryIntelligence] Failed to publish alert event:", err);
      }

      logger.info(`[RegulatoryIntelligence] Saved alert: ${alert.title.substring(0, 50)}...`);
    } catch (error) {
      logger.error("[RegulatoryIntelligence] Error saving alert:", error);
      throw error;
    }
  }

  // --- HARDENED ADMINISTRATIVE METHODS ---

  /**
   * Start regulatory monitoring.
   *
   * Regulatory feeds are public, jurisdiction-scoped data (not tenant data),
   * so platform-level startup may invoke this without tenant context. When
   * called from a tenant-scoped admin action, pass orgProfileId+role to
   * preserve the audit trail.
   */
  startMonitoring(orgProfileId?: string, role?: string): void {
    if (orgProfileId && role) {
      TenantEnforcement.validateContext(orgProfileId, role, "Start Regulatory Monitoring");
    }

    if (this.monitoringInterval) {
      logger.info("[RegulatoryIntelligence] Monitoring already running");
      return;
    }

    logger.info(
      `[RegulatoryIntelligence] Starting monitoring (interval: ${this.FETCH_INTERVAL_MS / 1000 / 60 / 60} hours)`,
    );

    this.fetchRegulatoryNews().catch((err) => {
      logger.error("[RegulatoryIntelligence] Initial fetch error:", err);
    });

    this.monitoringInterval = setInterval(() => {
      this.fetchRegulatoryNews().catch((err) => {
        logger.error("[RegulatoryIntelligence] Scheduled fetch error:", err);
      });
    }, this.FETCH_INTERVAL_MS);
  }

  stopMonitoring(orgProfileId: string, role: string): void {
    TenantEnforcement.validateContext(orgProfileId, role, "Stop Regulatory Monitoring");

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      logger.info("[RegulatoryIntelligence] Monitoring stopped");
    }
  }

  async triggerManualFetch(orgProfileId: string, role: string): Promise<FetchResult> {
    TenantEnforcement.validateContext(orgProfileId, role, "Trigger Manual News Fetch");
    logger.info("[RegulatoryIntelligence] Manual fetch triggered");
    return this.fetchRegulatoryNews();
  }

  getMonitoringStatus(
    orgProfileId: string,
    role: string,
  ): {
    isMonitoring: boolean;
    isRunning: boolean;
    lastFetchTime: Date | null;
    intervalHours: number;
    sourcesCount: number;
    sources: { id: string; name: string; region: string }[];
    circuitBreakers: Record<string, CircuitBreakerStatus | null>;
  } {
    TenantEnforcement.requireTenant(orgProfileId, "Get Monitoring Status");
    return {
      isMonitoring: this.monitoringInterval !== null,
      isRunning: this.isRunning,
      lastFetchTime: this.lastFetchTime,
      intervalHours: this.FETCH_INTERVAL_MS / 1000 / 60 / 60,
      sourcesCount: REGULATORY_SOURCES.length,
      sources: REGULATORY_SOURCES.map((s) => ({ id: s.id, name: s.name, region: s.region })),
      circuitBreakers: getRegulatoryCircuitStatus(),
    };
  }

  getFetchHistory(orgProfileId: string, role: string): FetchResult[] {
    TenantEnforcement.requireTenant(orgProfileId, "Get Fetch History");
    return [...this.fetchHistory];
  }

  getSources(orgProfileId: string, role: string): RegulatorySource[] {
    TenantEnforcement.requireTenant(orgProfileId, "Get Regulatory Sources");
    return [...REGULATORY_SOURCES];
  }

  addSource(orgProfileId: string, role: string, source: RegulatorySource): void {
    TenantEnforcement.validateContext(orgProfileId, role, "Add Regulatory Source");
    if (!REGULATORY_SOURCES.find((s) => s.id === source.id)) {
      REGULATORY_SOURCES.push(source);
      logger.info(`[RegulatoryIntelligence] Added new source: ${source.name}`);
    }
  }

  getLastFetchTime(): Date | null {
    return this.lastFetchTime;
  }

  async getRecentAlerts(
    orgProfileId: string,
    limit: number = 20,
  ): Promise<(typeof regulatoryAlerts.$inferSelect)[]> {
    TenantEnforcement.requireTenant(orgProfileId, "Get Recent Alerts");
    try {
      return await db
        .select()
        .from(regulatoryAlerts)
        .orderBy(desc(regulatoryAlerts.createdAt))
        .limit(limit);
    } catch (error) {
      logger.error("[RegulatoryIntelligence] Error fetching recent alerts:", error);
      return [];
    }
  }

  // Helper for internal use (not hardened context check here as it's private delay)
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const regulatoryIntelligenceService = new RegulatoryIntelligenceService();

// Export types
export type { RegulatorySource, RawRegulatoryItem, AnalyzedRegulatoryItem, FetchResult };
