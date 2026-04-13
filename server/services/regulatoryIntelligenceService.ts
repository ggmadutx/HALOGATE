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
  'regulatory-rss-fetch': {
    serviceName: 'Regulatory RSS Fetcher',
    threshold: 5,
    resetTimeout: 30000,
    cooldownPeriod: 60000,
    timeoutMs: 30000,
  },
  'regulatory-ai-analysis': {
    serviceName: 'Regulatory AI Analysis',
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
    initializeDegradationState(breakerId, config.serviceName, 'integration');
    logger.info(`[RegulatoryIntelligence] Circuit breaker initialized for ${config.serviceName}`);
  }

  initializeAIServiceResilience();
  regulatoryBreakersInitialized = true;
  logger.info('[RegulatoryIntelligence] Circuit breakers initialized');
}

initializeRegulatoryBreakers();

export function getRegulatoryCircuitStatus(): Record<string, CircuitBreakerStatus | null> {
  return {
    rssFetch: getCircuitBreakerStatus('regulatory-rss-fetch'),
    aiAnalysis: getCircuitBreakerStatus('regulatory-ai-analysis'),
  };
}

export function resetRegulatoryCircuit(service: 'rss' | 'ai'): boolean {
  const breakerId = service === 'rss' ? 'regulatory-rss-fetch' : 'regulatory-ai-analysis';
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
    rssUrl: "https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/medical-devices/rss.xml",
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
  "gdpr", "ccpa", "soc2", "mica", "dora", "privacy", "data_protection",
  "security", "financial", "healthcare", "ai_governance", "blockchain",
  "human_rights", "lgpd", "pipl", "hipaa", "pci_dss", "iso_27001", "iso_27701", "nist_csf"
] as const;

type ValidRegulation = typeof VALID_REGULATIONS[number];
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
      const breakerStatus = getCircuitBreakerStatus('regulatory-rss-fetch');
      if (breakerStatus?.state === 'open') {
        logger.info(`[RegulatoryIntelligence] Circuit breaker open - skipping ${REGULATORY_SOURCES.length} RSS sources. Using seeded fallback data. Breaker resets in ${Math.round((breakerStatus.timeUntilRetry || 30000) / 1000)}s`);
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
          const isCircuitBreakerOpen = errorMessage.includes('Circuit breaker') && errorMessage.includes('is open');
          
          if (isCircuitBreakerOpen) {
            // Circuit breaker just opened - log once and stop iterating
            circuitBreakerTripped = true;
            const remainingSources = REGULATORY_SOURCES.length - REGULATORY_SOURCES.indexOf(source) - 1;
            logger.info(`[RegulatoryIntelligence] Circuit breaker opened at ${source.name} - skipping ${remainingSources} remaining sources. Using seeded fallback data.`);
            result.errors.push('Circuit breaker opened - using fallback data');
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
      logger.info(`[RegulatoryIntelligence] ${uniqueItems.length} unique items after deduplication`);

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

      logger.info(`[RegulatoryIntelligence] Fetch complete. Fetched: ${result.itemsFetched}, Analyzed: ${result.itemsAnalyzed}, Saved: ${result.itemsSaved}, Duration: ${result.duration}ms`);
    } catch (error) {
      result.success = false;
      result.errors.push(`Unexpected error: ${error instanceof Error ? error.message : String(error)}`);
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
    } else {
      // Fallback to HTML scraping for non-RSS sources
      const htmlItems = await this.scrapeHTML(source);
      items.push(...htmlItems.slice(0, this.MAX_ITEMS_PER_SOURCE));
    }

    return items;
  }

  /**
   * Fetch and parse RSS feed with circuit breaker protection
   */
  private async fetchRSS(rssUrl: string, sourceName: string): Promise<RawRegulatoryItem[]> {
    const breakerId = 'regulatory-rss-fetch';
    const config = REGULATORY_BREAKER_CONFIGS[breakerId];
    const startTime = Date.now();

    try {
      const items = await executeWithCircuitBreakerAndTimeout(
        breakerId,
        async () => {
          const response = await fetch(rssUrl, {
            headers: {
              "User-Agent": "Halogate Regulatory Intelligence Bot/1.0",
              "Accept": "application/rss+xml, application/xml, text/xml",
            },
            signal: AbortSignal.timeout(config.timeoutMs),
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const xmlText = await response.text();
          return this.parseRSSXML(xmlText, sourceName);
        },
        config.timeoutMs
      );

      recordHealthCheck(breakerId, true, Date.now() - startTime);
      
      const degradationState = getDegradationState(breakerId);
      if (degradationState?.mode !== 'normal') {
        exitDegradedMode(breakerId);
        logger.info(`[RegulatoryIntelligence] Circuit breaker ${breakerId} recovered to normal state`);
      }

      return items;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      recordHealthCheck(breakerId, false, Date.now() - startTime, errorMessage);

      const isCircuitOpen = errorMessage.includes('Circuit breaker') && errorMessage.includes('is open');
      if (isCircuitOpen) {
        // Don't log here - the early check in fetchRegulatoryNews handles this
        // Just rethrow to let the caller handle it
        throw error;
      } else {
        enterDegradedMode(breakerId, `RSS fetch failed for ${sourceName}: ${errorMessage}`);
        logger.warn(`[RegulatoryIntelligence] RSS fetch error for ${sourceName}:`, errorMessage);
      }

      throw error;
    }
  }

  /**
   * Parse RSS XML content
   */
  private parseRSSXML(xmlText: string, sourceName: string): RawRegulatoryItem[] {
    const items: RawRegulatoryItem[] = [];
    
    // Simple XML parsing for RSS items
    const itemMatches = xmlText.match(/<item[^>]*>[\s\S]*?<\/item>/gi) || [];
    
    for (const itemXml of itemMatches) {
      try {
        const title = this.extractXMLTag(itemXml, "title");
        const description = this.extractXMLTag(itemXml, "description") || 
                           this.extractXMLTag(itemXml, "content:encoded") || 
                           this.extractXMLTag(itemXml, "summary");
        const link = this.extractXMLTag(itemXml, "link") || 
                    this.extractXMLTag(itemXml, "guid");
        const pubDate = this.extractXMLTag(itemXml, "pubDate") || 
                       this.extractXMLTag(itemXml, "dc:date") ||
                       this.extractXMLTag(itemXml, "published");

        if (title && (description || link)) {
          items.push({
            title: this.cleanText(title),
            content: this.cleanText(description || ""),
            link: link || "",
            pubDate: pubDate || undefined,
            source: sourceName,
          });
        }
      } catch (error) {
        logger.error(`[RegulatoryIntelligence] Error parsing RSS item:`, error);
      }
    }

    // Also try Atom format
    if (items.length === 0) {
      const entryMatches = xmlText.match(/<entry[^>]*>[\s\S]*?<\/entry>/gi) || [];
      
      for (const entryXml of entryMatches) {
        try {
          const title = this.extractXMLTag(entryXml, "title");
          const content = this.extractXMLTag(entryXml, "content") || 
                         this.extractXMLTag(entryXml, "summary");
          const linkMatch = entryXml.match(/<link[^>]*href=["']([^"']+)["'][^>]*>/i);
          const link = linkMatch ? linkMatch[1] : "";
          const updated = this.extractXMLTag(entryXml, "updated") || 
                         this.extractXMLTag(entryXml, "published");

          if (title && (content || link)) {
            items.push({
              title: this.cleanText(title),
              content: this.cleanText(content || ""),
              link,
              pubDate: updated || undefined,
              source: sourceName,
            });
          }
        } catch (error) {
          logger.error(`[RegulatoryIntelligence] Error parsing Atom entry:`, error);
        }
      }
    }

    return items;
  }

  /**
   * Extract content from XML tag
   */
  private extractXMLTag(xml: string, tagName: string): string | null {
    const regex = new RegExp(`<${tagName}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tagName}>|<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
    const match = xml.match(regex);
    return match ? (match[1] || match[2] || null) : null;
  }

  /**
   * Clean text from HTML entities and extra whitespace
   */
  private cleanText(text: string): string {
    return text
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Fallback HTML scraping for non-RSS sources
   */
  private async scrapeHTML(source: RegulatorySource): Promise<RawRegulatoryItem[]> {
    // For now, return empty array as HTML scraping requires more complex parsing
    // and should be implemented per-source basis
    logger.info(`[RegulatoryIntelligence] HTML scraping not implemented for ${source.name}, skipping`);
    return [];
  }

  /**
   * Remove duplicate items based on URL or title
   */
  private deduplicateItems(items: RawRegulatoryItem[]): RawRegulatoryItem[] {
    const seen = new Set<string>();
    return items.filter(item => {
      const key = item.link || item.title.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  /**
   * Filter out items that already exist in the database
   */
  private async filterExistingItems(items: RawRegulatoryItem[]): Promise<RawRegulatoryItem[]> {
    try {
      const existingAlerts = await db.select({
        sourceUrl: regulatoryAlerts.sourceUrl,
        title: regulatoryAlerts.title,
      }).from(regulatoryAlerts);

      const existingUrls = new Set(existingAlerts.map(a => a.sourceUrl).filter(Boolean));
      const existingTitles = new Set(existingAlerts.map(a => a.title.toLowerCase()));

      return items.filter(item => {
        const url = item.link;
        const title = item.title.toLowerCase();
        return !existingUrls.has(url) && !existingTitles.has(title);
      });
    } catch (error) {
      logger.error("[RegulatoryIntelligence] Error checking existing items:", error);
      return items;
    }
  }

  /**
   * Uses OpenAI to extract structured regulatory information with circuit breaker protection
   */
  async analyzeWithAI(rawContent: RawRegulatoryItem): Promise<AnalyzedRegulatoryItem | null> {
    if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
      logger.warn("[RegulatoryIntelligence] OpenAI API key not configured, using fallback analysis");
      return this.fallbackAnalysis(rawContent);
    }

    const prompt = `Analyze the following regulatory news item and extract structured information.

Title: ${rawContent.title}
Content: ${rawContent.content.substring(0, 3000)}
Source: ${rawContent.source}
Published: ${rawContent.pubDate || "Unknown"}
URL: ${rawContent.link}

 Respond with a JSON object containing:
1. "regulation": The most relevant regulation type. Must be one of: "gdpr", "ccpa", "soc2", "mica", "dora", "privacy", "data_protection", "security", "financial", "healthcare". If it's general privacy news, use "privacy". If it's about data protection but not specific to a regulation, use "data_protection".

2. "title": A clear, concise title (max 200 characters) describing the regulatory update.

3. "summary": A 2-3 sentence summary explaining:
   - What changed or was announced
   - Who is affected
   - Key compliance implications

4. "impactLevel": The impact level based on these criteria:
   - "critical": Major new law, significant fines announced, immediate action required
   - "high": Important enforcement actions, new guidance with compliance deadlines
   - "medium": Notable updates, clarifications, or case decisions
   - "low": Informational updates, minor clarifications, general news

5. "effectiveDate": If mentioned, the effective date in ISO 8601 format (YYYY-MM-DD). If not mentioned, return null.

6. "affectedArticles": A list of specific Articles, Clauses, or Sections mentioned (e.g., ["Art. 32", "Art. 35", "Section 4"]). Be precise to assist with governance application.

7. "remappedControls": A list of internal control categories that this update might impact (e.g., ["Identity Management", "Incident Response", "Data Encryption", "Vendor Risk"]).

Respond ONLY with the JSON object, no additional text.`;

    const result = await executeAICallWithResilience(
      'regulatory-ai-analysis',
      async () => {
        const response = await getOpenAI()!.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You are a regulatory intelligence analyst specializing in privacy and data protection regulations. Extract and categorize regulatory news into structured data for compliance monitoring.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 1000,
          response_format: { type: "json_object" },
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
          throw new Error("Empty response from OpenAI");
        }

        const parsed = JSON.parse(content);
        
        const regulation = VALID_REGULATIONS.includes(parsed.regulation) 
          ? parsed.regulation 
          : "privacy";
        
        const impactLevel = VALID_IMPACT_LEVELS.includes(parsed.impactLevel)
          ? parsed.impactLevel
          : "medium";

        let effectiveDate: Date | null = null;
        if (parsed.effectiveDate) {
          const parsedDate = new Date(parsed.effectiveDate);
          if (!isNaN(parsedDate.getTime())) {
            effectiveDate = parsedDate;
          }
        }

        return {
          regulation,
          title: String(parsed.title || rawContent.title).substring(0, 500),
          summary: String(parsed.summary || rawContent.content.substring(0, 500)),
          impactLevel,
          effectiveDate,
          sourceUrl: rawContent.link,
          affectedArticles: Array.isArray(parsed.affectedArticles) ? parsed.affectedArticles : [],
          remappedControls: Array.isArray(parsed.remappedControls) ? parsed.remappedControls : [],
        };
      },
      () => this.fallbackAnalysis(rawContent)
    );

    // Validate AI regulatory analysis output
    if (result.success && result.data && !result.fallback) {
      try {
        const analysisText = `${result.data.title}\n${result.data.summary}`;
        const validation = await validateRegulatoryAnalysis(analysisText, {
          aiService: 'regulatoryIntelligenceService',
          contentType: 'regulatory_analysis',
          contentId: rawContent.link,
          minWordCount: 10,
        });
        if (validation.status === 'failed') {
          logger.warn(`[RegulatoryIntelligence] Analysis validation failed for "${rawContent.title.substring(0, 50)}": score=${validation.overallScore}`);
        }
      } catch (err) {
        logger.error('[RegulatoryIntelligence] Validation error (non-blocking):', err);
      }
    }

    if (result.success && result.data) {
      if (result.fallback) {
        logger.info(`[RegulatoryIntelligence] AI analysis used fallback for: ${rawContent.title.substring(0, 50)}...`);
      }
      return result.data;
    }

    if (result.circuitState === 'open') {
      logger.info(`[RegulatoryIntelligence] Circuit breaker open for AI analysis, using fallback`);
    } else if (result.error) {
      logger.error(`[RegulatoryIntelligence] OpenAI analysis error: ${result.error}`);
    }

    return this.fallbackAnalysis(rawContent);
  }

  /**
   * Fallback analysis when OpenAI is not available
   */
  private fallbackAnalysis(rawContent: RawRegulatoryItem): AnalyzedRegulatoryItem {
    const titleLower = rawContent.title.toLowerCase();
    const contentLower = rawContent.content.toLowerCase();
    const combined = `${titleLower} ${contentLower}`;

    // Determine regulation type based on keywords
    let regulation: AnalyzedRegulatoryItem["regulation"] = "privacy";
    if (combined.includes("gdpr") || combined.includes("general data protection")) {
      regulation = "gdpr";
    } else if (combined.includes("ccpa") || combined.includes("california consumer privacy")) {
      regulation = "ccpa";
    } else if (combined.includes("mica") || combined.includes("markets in crypto")) {
      regulation = "mica";
    } else if (combined.includes("dora") || combined.includes("digital operational resilience")) {
      regulation = "dora";
    } else if (combined.includes("hipaa") || combined.includes("health insurance portability")) {
      regulation = "healthcare";
    } else if (combined.includes("soc 2") || combined.includes("soc2")) {
      regulation = "soc2";
    } else if (combined.includes("security") || combined.includes("cybersecurity")) {
      regulation = "security";
    } else if (combined.includes("data protection")) {
      regulation = "data_protection";
    } else if (combined.includes("financial") || combined.includes("banking")) {
      regulation = "financial";
    }

    // Determine impact level based on keywords
    let impactLevel: AnalyzedRegulatoryItem["impactLevel"] = "medium";
    if (combined.includes("fine") || combined.includes("penalty") || combined.includes("enforcement") || combined.includes("violation")) {
      impactLevel = "high";
    } else if (combined.includes("urgent") || combined.includes("immediate") || combined.includes("critical") || combined.includes("major")) {
      impactLevel = "critical";
    } else if (combined.includes("guidance") || combined.includes("update") || combined.includes("clarification")) {
      impactLevel = "low";
    }

    return {
      regulation,
      title: rawContent.title.substring(0, 500),
      summary: rawContent.content.substring(0, 1000) || `Regulatory update from ${rawContent.source}`,
      impactLevel,
      effectiveDate: null,
      sourceUrl: rawContent.link,
    };
  }

  /**
   * Stores the regulatory alert in the database
   */
  async saveRegulatoryAlert(alert: AnalyzedRegulatoryItem): Promise<void> {
    try {
      // Map regulation string to valid enum value, default to "privacy" if unknown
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

      await db.insert(regulatoryAlerts).values(insertData);
      
      // Emit signal for the Regulatory Sentinel ("The Watcher")
      try {
        await crossPortalEventService.publishEvent("regulatory.alert_published", {
          alertId: insertData.id,
          regulation: insertData.regulation,
          impactLevel: insertData.impactLevel,
          title: insertData.title,
          summary: insertData.summary,
          sourceUrl: insertData.sourceUrl,
          affectedArticles: insertData.affectedArticles,
          remappedControls: insertData.remappedControls
        });
        logger.info(`[RegulatoryIntelligence] Published regulatory.alert_published event for: ${alert.title.substring(0, 50)}...`);
      } catch (err) {
        logger.error("[RegulatoryIntelligence] Failed to publish alert event:", err);
      }

      logger.info(`[RegulatoryIntelligence] Saved alert: ${alert.title.substring(0, 50)}...`);
    } catch (error) {
      logger.error("[RegulatoryIntelligence] Error saving alert:", error);
      throw error;
    }
  }

  /**
   * Sets up scheduled interval (runs every 4 hours)
   */
  startMonitoring(): void {
    if (this.monitoringInterval) {
      logger.info("[RegulatoryIntelligence] Monitoring already running");
      return;
    }

    logger.info(`[RegulatoryIntelligence] Starting monitoring (interval: ${this.FETCH_INTERVAL_MS / 1000 / 60 / 60} hours)`);
    
    // Run immediately on start
    this.fetchRegulatoryNews().catch(err => {
      logger.error("[RegulatoryIntelligence] Initial fetch error:", err);
    });

    // Set up recurring interval
    this.monitoringInterval = setInterval(() => {
      this.fetchRegulatoryNews().catch(err => {
        logger.error("[RegulatoryIntelligence] Scheduled fetch error:", err);
      });
    }, this.FETCH_INTERVAL_MS);

    logger.info("[RegulatoryIntelligence] Monitoring started successfully");
  }

  /**
   * Cleans up interval and stops monitoring
   */
  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      logger.info("[RegulatoryIntelligence] Monitoring stopped");
    } else {
      logger.info("[RegulatoryIntelligence] Monitoring was not running");
    }
  }

  /**
   * Returns when last fetch occurred
   */
  getLastFetchTime(): Date | null {
    return this.lastFetchTime;
  }

  /**
   * Allows admin to manually trigger a fetch
   */
  async triggerManualFetch(): Promise<FetchResult> {
    logger.info("[RegulatoryIntelligence] Manual fetch triggered");
    return this.fetchRegulatoryNews();
  }

  /**
   * Get the current monitoring status including circuit breaker states
   */
  getMonitoringStatus(): {
    isMonitoring: boolean;
    isRunning: boolean;
    lastFetchTime: Date | null;
    intervalHours: number;
    sourcesCount: number;
    sources: { id: string; name: string; region: string }[];
    circuitBreakers: Record<string, CircuitBreakerStatus | null>;
  } {
    return {
      isMonitoring: this.monitoringInterval !== null,
      isRunning: this.isRunning,
      lastFetchTime: this.lastFetchTime,
      intervalHours: this.FETCH_INTERVAL_MS / 1000 / 60 / 60,
      sourcesCount: REGULATORY_SOURCES.length,
      sources: REGULATORY_SOURCES.map(s => ({ id: s.id, name: s.name, region: s.region })),
      circuitBreakers: getRegulatoryCircuitStatus(),
    };
  }

  /**
   * Get fetch history
   */
  getFetchHistory(): FetchResult[] {
    return [...this.fetchHistory];
  }

  /**
   * Add result to fetch history
   */
  private addToHistory(result: FetchResult): void {
    this.fetchHistory.unshift(result);
    if (this.fetchHistory.length > this.MAX_HISTORY_SIZE) {
      this.fetchHistory.pop();
    }
  }

  /**
   * Helper function for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get all available sources
   */
  getSources(): RegulatorySource[] {
    return [...REGULATORY_SOURCES];
  }

  /**
   * Add a custom source (for future extensibility)
   */
  addSource(source: RegulatorySource): void {
    if (!REGULATORY_SOURCES.find(s => s.id === source.id)) {
      REGULATORY_SOURCES.push(source);
      logger.info(`[RegulatoryIntelligence] Added new source: ${source.name}`);
    }
  }

  /**
   * Get recent alerts from the database
   */
  async getRecentAlerts(limit: number = 20): Promise<typeof regulatoryAlerts.$inferSelect[]> {
    try {
      return await db.select()
        .from(regulatoryAlerts)
        .orderBy(desc(regulatoryAlerts.createdAt))
        .limit(limit);
    } catch (error) {
      logger.error("[RegulatoryIntelligence] Error fetching recent alerts:", error);
      return [];
    }
  }
}

// Export singleton instance
export const regulatoryIntelligenceService = new RegulatoryIntelligenceService();

// Export types
export type { 
  RegulatorySource, 
  RawRegulatoryItem, 
  AnalyzedRegulatoryItem, 
  FetchResult 
};
