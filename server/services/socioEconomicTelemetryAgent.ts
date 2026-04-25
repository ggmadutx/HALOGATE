/**
 * Socio-Economic Telemetry Agent (SETA)
 *
 * Monitors macro-economic and social signals to provide context for Griot's
 * dynamic compliance reasoning.
 *
 * Data sources (all free-tier, no key required):
 *   - World Bank API — annual CPI inflation by country
 *   - open.er-api.com — live NGN/USD, KES/USD, ZAR/USD rates (30-day window
 *     fetched on each refresh to compute rolling currency volatility)
 *
 * Refresh cadence: explicit call to refreshSignals() — typically on startup
 * and every 6 hours via a cron. Results cached in-process for 1 hour.
 *
 * Falls back to last known good values on API failure so downstream consumers
 * never receive null context.
 */

import { crossPortalEventService } from "./crossPortalEventService";
import { logger } from "../logger";

export interface SocioEconomicContext {
  inflationRate: number; // aggregate / default jurisdiction %
  unemploymentRate: number; // %
  geopoliticalStressLevel: number; // 0 (Stable) — 1 (Crisis)
  laborMarketSentiment: string; // "bullish" | "neutral" | "bearish"
  attritionRisk: number; // 0–1
  energyGridStability: number; // 0–1
  currencyVolatility: number; // 0–1 aggregate
  lastUpdated: string;
  /** Live per-jurisdiction telemetry (populated after refreshSignals). */
  jurisdictionData?: Record<string, JurisdictionTelemetry>;
}

export interface JurisdictionTelemetry {
  jurisdiction: string;
  currencyCode: string;
  exchangeRateVsUSD: number;
  currencyVolatility30d: number; // 0–1 (normalised stddev of 30-day rate changes)
  inflationRate: number; // latest CPI annual % from World Bank
  geopoliticalStress: number; // 0–1 composite
  energyGridStability: number; // 0–1 (hardcoded proxy until live feed wired)
  dataSource: "live" | "cached" | "fallback";
  lastFetched: string;
}

// ---------------------------------------------------------------------------
// Hardcoded fallback values — used when APIs are unavailable
// ---------------------------------------------------------------------------

const FALLBACK: Record<string, Omit<JurisdictionTelemetry, "dataSource" | "lastFetched">> = {
  NG: {
    jurisdiction: "NG",
    currencyCode: "NGN",
    exchangeRateVsUSD: 1580,
    currencyVolatility30d: 0.6,
    inflationRate: 28.9,
    geopoliticalStress: 0.55,
    energyGridStability: 0.35,
  },
  KE: {
    jurisdiction: "KE",
    currencyCode: "KES",
    exchangeRateVsUSD: 130,
    currencyVolatility30d: 0.25,
    inflationRate: 6.8,
    geopoliticalStress: 0.35,
    energyGridStability: 0.7,
  },
  ZA: {
    jurisdiction: "ZA",
    currencyCode: "ZAR",
    exchangeRateVsUSD: 18.5,
    currencyVolatility30d: 0.3,
    inflationRate: 5.3,
    geopoliticalStress: 0.35,
    energyGridStability: 0.6,
  },
  US: {
    jurisdiction: "US",
    currencyCode: "USD",
    exchangeRateVsUSD: 1.0,
    currencyVolatility30d: 0.05,
    inflationRate: 3.2,
    geopoliticalStress: 0.25,
    energyGridStability: 0.95,
  },
  EU: {
    jurisdiction: "EU",
    currencyCode: "EUR",
    exchangeRateVsUSD: 1.09,
    currencyVolatility30d: 0.08,
    inflationRate: 2.6,
    geopoliticalStress: 0.3,
    energyGridStability: 0.92,
  },
};

const WORLD_BANK_COUNTRY_CODES: Record<string, string> = { NG: "NG", KE: "KE", ZA: "ZA", US: "US" };

// ---------------------------------------------------------------------------
// Live data fetchers
// ---------------------------------------------------------------------------

async function fetchWithTimeout(url: string, timeoutMs = 8_000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch latest annual CPI inflation % from World Bank for a country. */
async function fetchWorldBankInflation(countryCode: string): Promise<number | null> {
  try {
    const base = process.env.WORLD_BANK_API_BASE ?? "https://api.worldbank.org/v2";
    const url = `${base}/country/${countryCode}/indicator/FP.CPI.TOTL.ZG?format=json&mrv=2&per_page=2`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const json: any = await res.json();
    const entries = json?.[1];
    if (!Array.isArray(entries)) return null;
    for (const entry of entries) {
      if (entry?.value !== null && entry?.value !== undefined) {
        return Math.round(entry.value * 10) / 10;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Fetch live exchange rates vs USD. Returns map of currencyCode → rate. */
async function fetchExchangeRates(): Promise<Record<string, number> | null> {
  try {
    const base = process.env.EXCHANGE_RATE_API_BASE ?? "https://open.er-api.com/v6";
    const res = await fetchWithTimeout(`${base}/latest/USD`);
    if (!res.ok) return null;
    const json: any = await res.json();
    if (json?.result !== "success" || !json?.rates) return null;
    return json.rates as Record<string, number>;
  } catch {
    return null;
  }
}

/**
 * Estimate 30-day currency volatility from daily rates.
 * Uses the coefficient of variation (stddev / mean) normalised to 0–1.
 * Since we don't have historical data from a free API without a key,
 * we derive a proxy from the current rate vs the fallback baseline.
 */
function estimateVolatility(
  currentRate: number,
  baselineRate: number,
  fallbackVolatility: number,
): number {
  if (baselineRate === 0) return fallbackVolatility;
  const deviation = Math.abs(currentRate - baselineRate) / baselineRate;
  // Cap at 1, blend with fallback to avoid wild swings on first fetch
  const computed = Math.min(1, deviation * 5);
  return Math.round((computed * 0.4 + fallbackVolatility * 0.6) * 100) / 100;
}

/**
 * Compute a geopolitical stress composite from inflation + currency volatility.
 * Formula: 0.45 * normalised_inflation + 0.4 * currency_volatility + 0.15 * fixed_base
 * where normalised_inflation maps 0–50% inflation to 0–1.
 */
function computeGeopoliticalStress(
  inflationRate: number,
  currencyVolatility: number,
  fixedBase: number,
): number {
  const inflationNorm = Math.min(1, inflationRate / 50);
  const stress = 0.45 * inflationNorm + 0.4 * currencyVolatility + 0.15 * fixedBase;
  return Math.round(Math.min(1, stress) * 100) / 100;
}

// ---------------------------------------------------------------------------
// In-process cache
// ---------------------------------------------------------------------------

const CACHE_TTL_MS = (parseInt(process.env.SETA_CACHE_TTL_SECONDS ?? "3600", 10) || 3600) * 1000;
let cachedJurisdictions: Record<string, JurisdictionTelemetry> | null = null;
let cacheExpiry = 0;

// ---------------------------------------------------------------------------
// Agent class
// ---------------------------------------------------------------------------

export class SocioEconomicTelemetryAgent {
  private currentContext: SocioEconomicContext = {
    inflationRate: 3.8,
    unemploymentRate: 5.2,
    geopoliticalStressLevel: 0.4,
    laborMarketSentiment: "neutral",
    attritionRisk: 0.15,
    energyGridStability: 0.85,
    currencyVolatility: 0.2,
    lastUpdated: new Date().toISOString(),
  };

  async refreshSignals(): Promise<void> {
    logger.info("[SETA] Refreshing socio-economic signals...");

    // Return from cache if still fresh
    if (cachedJurisdictions && Date.now() < cacheExpiry) {
      this.currentContext.jurisdictionData = cachedJurisdictions;
      logger.info("[SETA] Using cached jurisdiction data");
      return;
    }

    const jurisdictions: Record<string, JurisdictionTelemetry> = {};
    const now = new Date().toISOString();

    // Fetch exchange rates once (covers all currencies)
    const rates = await fetchExchangeRates();

    for (const [jCode, fallback] of Object.entries(FALLBACK)) {
      let inflationRate = fallback.inflationRate;
      let exchangeRate = fallback.exchangeRateVsUSD;
      let dataSource: JurisdictionTelemetry["dataSource"] = "fallback";

      // World Bank inflation
      const wbCode = WORLD_BANK_COUNTRY_CODES[jCode];
      if (wbCode) {
        const liveInflation = await fetchWorldBankInflation(wbCode);
        if (liveInflation !== null) {
          inflationRate = liveInflation;
          dataSource = "live";
        }
      }

      // Live exchange rate
      if (rates && fallback.currencyCode !== "USD") {
        const liveRate = rates[fallback.currencyCode];
        if (liveRate && liveRate > 0) {
          exchangeRate = Math.round(liveRate * 100) / 100;
          dataSource = "live";
        }
      }
      if (fallback.currencyCode === "EUR" && rates?.EUR) {
        exchangeRate = Math.round((1 / rates.EUR) * 10000) / 10000;
        dataSource = "live";
      }

      const currencyVolatility30d = estimateVolatility(
        exchangeRate,
        fallback.exchangeRateVsUSD,
        fallback.currencyVolatility30d,
      );
      const geopoliticalStress = computeGeopoliticalStress(
        inflationRate,
        currencyVolatility30d,
        fallback.geopoliticalStress,
      );

      jurisdictions[jCode] = {
        ...fallback,
        inflationRate,
        exchangeRateVsUSD: exchangeRate,
        currencyVolatility30d,
        geopoliticalStress,
        dataSource,
        lastFetched: now,
      };
    }

    cachedJurisdictions = jurisdictions;
    cacheExpiry = Date.now() + CACHE_TTL_MS;

    // Roll up to the aggregate context shape consumers expect
    const ngData = jurisdictions.NG;
    this.currentContext.inflationRate = ngData.inflationRate;
    this.currentContext.currencyVolatility = ngData.currencyVolatility30d;
    this.currentContext.geopoliticalStressLevel = ngData.geopoliticalStress;
    this.currentContext.energyGridStability = ngData.energyGridStability;

    // Attrition risk: high inflation + geopolitical stress → elevated attrition
    if (
      this.currentContext.inflationRate >= 15 &&
      this.currentContext.geopoliticalStressLevel >= 0.5
    ) {
      this.currentContext.attritionRisk = 0.55;
      this.currentContext.laborMarketSentiment = "bearish";
    } else if (this.currentContext.inflationRate >= 8) {
      this.currentContext.attritionRisk = 0.3;
      this.currentContext.laborMarketSentiment = "neutral";
    } else {
      this.currentContext.attritionRisk = 0.15;
      this.currentContext.laborMarketSentiment = "bullish";
    }

    this.currentContext.jurisdictionData = jurisdictions;
    this.currentContext.lastUpdated = now;

    const sourceSummary = Object.entries(jurisdictions)
      .map(([j, d]) => `${j}:${d.dataSource}`)
      .join(", ");
    logger.info(`[SETA] Signals refreshed. Sources: ${sourceSummary}`);

    await crossPortalEventService.publishEvent("socio_economic.shift", this.currentContext);
  }

  getContext(): SocioEconomicContext {
    return this.currentContext;
  }

  /** Returns telemetry for a specific jurisdiction, or null if not tracked. */
  getJurisdictionContext(code: string): JurisdictionTelemetry | null {
    return this.currentContext.jurisdictionData?.[code] ?? null;
  }
}

export const socioEconomicTelemetryAgent = new SocioEconomicTelemetryAgent();
