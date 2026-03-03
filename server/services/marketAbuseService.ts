import { db } from "../db";
import { 
  marketAbuseAlerts, 
  marketAbusePatterns, 
  marketAbuseInvestigations,
  type InsertMarketAbuseAlert,
  type MarketAbuseAlert,
  type InsertMarketAbusePattern,
  type MarketAbusePattern,
  type InsertMarketAbuseInvestigation,
  type MarketAbuseInvestigation
} from "@shared/schema";
import { eq, and, desc, count, sql } from "drizzle-orm";

interface WashTradingIndicator {
  walletA: string;
  walletB: string;
  tradeCount: number;
  volumeUSD: number;
  circularPattern: boolean;
  confidenceScore: number;
}

interface SpoofingIndicator {
  wallet: string;
  orderPlaceCount: number;
  orderCancelCount: number;
  cancelRatio: number;
  timeWindowSeconds: number;
  confidenceScore: number;
}

interface LayeringIndicator {
  wallet: string;
  orderLevels: number;
  priceManipulation: boolean;
  confidenceScore: number;
}

interface PumpDumpIndicator {
  asset: string;
  priceIncreasePct: number;
  volumeSpike: number;
  timeToDropMinutes: number;
  confidenceScore: number;
}

interface FrontRunningIndicator {
  suspectedWallet: string;
  victimTransaction: string;
  profitEstimateUSD: number;
  blockDifference: number;
  confidenceScore: number;
}

export interface ScanResult {
  scanId: string;
  timestamp: string;
  patternsScanned: string[];
  alertsGenerated: number;
  findings: {
    washTrading: WashTradingIndicator[];
    spoofing: SpoofingIndicator[];
    layering: LayeringIndicator[];
    pumpDump: PumpDumpIndicator[];
    frontRunning: FrontRunningIndicator[];
  };
}

export interface SurveillanceMetrics {
  totalAlerts: number;
  alertsByStatus: Record<string, number>;
  alertsBySeverity: Record<string, number>;
  alertsByType: Record<string, number>;
  openInvestigations: number;
  closedInvestigations: number;
  confirmedAbuseRate: number;
  activePatterns: number;
  recentAlerts: MarketAbuseAlert[];
}

function generateScanId(): string {
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function generateHash(length: number = 64): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

function simulateWalletAddress(): string {
  return `0x${generateHash(40)}`;
}

export const marketAbuseService = {
  async detectWashTrading(orgId?: number, threshold: number = 0.75): Promise<WashTradingIndicator[]> {
    const indicators: WashTradingIndicator[] = [];
    
    const shouldDetect = Math.random() > 0.6;
    if (shouldDetect) {
      const count = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < count; i++) {
        const confidenceScore = 0.65 + Math.random() * 0.30;
        if (confidenceScore >= threshold) {
          indicators.push({
            walletA: simulateWalletAddress(),
            walletB: simulateWalletAddress(),
            tradeCount: Math.floor(Math.random() * 50) + 10,
            volumeUSD: Math.floor(Math.random() * 500000) + 10000,
            circularPattern: Math.random() > 0.3,
            confidenceScore: parseFloat(confidenceScore.toFixed(3)),
          });
        }
      }
    }
    
    return indicators;
  },

  async detectSpoofing(orgId?: number, threshold: number = 0.75): Promise<SpoofingIndicator[]> {
    const indicators: SpoofingIndicator[] = [];
    
    const shouldDetect = Math.random() > 0.7;
    if (shouldDetect) {
      const count = Math.floor(Math.random() * 2) + 1;
      for (let i = 0; i < count; i++) {
        const cancelRatio = 0.7 + Math.random() * 0.25;
        const confidenceScore = 0.6 + Math.random() * 0.35;
        if (confidenceScore >= threshold) {
          indicators.push({
            wallet: simulateWalletAddress(),
            orderPlaceCount: Math.floor(Math.random() * 100) + 20,
            orderCancelCount: Math.floor(Math.random() * 80) + 15,
            cancelRatio: parseFloat(cancelRatio.toFixed(3)),
            timeWindowSeconds: Math.floor(Math.random() * 300) + 60,
            confidenceScore: parseFloat(confidenceScore.toFixed(3)),
          });
        }
      }
    }
    
    return indicators;
  },

  async detectLayering(orgId?: number, threshold: number = 0.75): Promise<LayeringIndicator[]> {
    const indicators: LayeringIndicator[] = [];
    
    const shouldDetect = Math.random() > 0.75;
    if (shouldDetect) {
      const confidenceScore = 0.65 + Math.random() * 0.30;
      if (confidenceScore >= threshold) {
        indicators.push({
          wallet: simulateWalletAddress(),
          orderLevels: Math.floor(Math.random() * 10) + 3,
          priceManipulation: Math.random() > 0.4,
          confidenceScore: parseFloat(confidenceScore.toFixed(3)),
        });
      }
    }
    
    return indicators;
  },

  async detectPumpDump(orgId?: number, threshold: number = 0.75): Promise<PumpDumpIndicator[]> {
    const indicators: PumpDumpIndicator[] = [];
    const assets = ["BTC", "ETH", "SOL", "AVAX", "MATIC", "ARB"];
    
    const shouldDetect = Math.random() > 0.8;
    if (shouldDetect) {
      const confidenceScore = 0.7 + Math.random() * 0.25;
      if (confidenceScore >= threshold) {
        indicators.push({
          asset: assets[Math.floor(Math.random() * assets.length)],
          priceIncreasePct: parseFloat((50 + Math.random() * 200).toFixed(1)),
          volumeSpike: parseFloat((3 + Math.random() * 10).toFixed(1)),
          timeToDropMinutes: Math.floor(Math.random() * 60) + 10,
          confidenceScore: parseFloat(confidenceScore.toFixed(3)),
        });
      }
    }
    
    return indicators;
  },

  async detectFrontRunning(orgId?: number, threshold: number = 0.75): Promise<FrontRunningIndicator[]> {
    const indicators: FrontRunningIndicator[] = [];
    
    const shouldDetect = Math.random() > 0.85;
    if (shouldDetect) {
      const confidenceScore = 0.75 + Math.random() * 0.20;
      if (confidenceScore >= threshold) {
        indicators.push({
          suspectedWallet: simulateWalletAddress(),
          victimTransaction: `0x${generateHash(64)}`,
          profitEstimateUSD: parseFloat((100 + Math.random() * 5000).toFixed(2)),
          blockDifference: Math.floor(Math.random() * 3) + 1,
          confidenceScore: parseFloat(confidenceScore.toFixed(3)),
        });
      }
    }
    
    return indicators;
  },

  async runSurveillanceScan(orgId: number): Promise<ScanResult> {
    if (!orgId) {
      throw new Error("orgId is required to run surveillance scan");
    }
    const patterns = await db.select()
      .from(marketAbusePatterns)
      .where(and(eq(marketAbusePatterns.organizationId, orgId), eq(marketAbusePatterns.isActive, true)));
    
    const activePatternTypes = patterns.length > 0 
      ? patterns.map(p => p.patternType) 
      : ["wash_trading", "spoofing", "layering", "pump_dump", "front_running"];
    
    const thresholds: Record<string, number> = {};
    patterns.forEach(p => {
      thresholds[p.patternType] = parseFloat(p.detectionThreshold as string) || 0.75;
    });
    
    const findings = {
      washTrading: activePatternTypes.includes("wash_trading") 
        ? await this.detectWashTrading(orgId, thresholds["wash_trading"] || 0.75) 
        : [],
      spoofing: activePatternTypes.includes("spoofing") 
        ? await this.detectSpoofing(orgId, thresholds["spoofing"] || 0.75) 
        : [],
      layering: activePatternTypes.includes("layering") 
        ? await this.detectLayering(orgId, thresholds["layering"] || 0.75) 
        : [],
      pumpDump: activePatternTypes.includes("pump_dump") 
        ? await this.detectPumpDump(orgId, thresholds["pump_dump"] || 0.75) 
        : [],
      frontRunning: activePatternTypes.includes("front_running") 
        ? await this.detectFrontRunning(orgId, thresholds["front_running"] || 0.75) 
        : [],
    };
    
    let alertsGenerated = 0;
    
    for (const indicator of findings.washTrading) {
      await db.insert(marketAbuseAlerts).values({
        orgId,
        alertType: "wash_trading",
        severity: indicator.confidenceScore > 0.9 ? "critical" : indicator.confidenceScore > 0.8 ? "high" : "medium",
        detectedPattern: `Circular trading between ${indicator.walletA.slice(0, 10)}... and ${indicator.walletB.slice(0, 10)}...`,
        involvedWallets: [indicator.walletA, indicator.walletB],
        tradeVolume: indicator.volumeUSD.toString(),
        confidenceScore: indicator.confidenceScore.toString(),
        status: "new",
      });
      alertsGenerated++;
    }
    
    for (const indicator of findings.spoofing) {
      await db.insert(marketAbuseAlerts).values({
        orgId,
        alertType: "spoofing",
        severity: indicator.confidenceScore > 0.9 ? "critical" : "high",
        detectedPattern: `High cancel ratio (${(indicator.cancelRatio * 100).toFixed(1)}%) detected`,
        involvedWallets: [indicator.wallet],
        confidenceScore: indicator.confidenceScore.toString(),
        status: "new",
      });
      alertsGenerated++;
    }
    
    for (const indicator of findings.frontRunning) {
      await db.insert(marketAbuseAlerts).values({
        orgId,
        alertType: "front_running",
        severity: "critical",
        detectedPattern: `Front-running detected with estimated profit $${indicator.profitEstimateUSD}`,
        involvedWallets: [indicator.suspectedWallet],
        confidenceScore: indicator.confidenceScore.toString(),
        status: "new",
      });
      alertsGenerated++;
    }
    
    const triggeredPatterns = Object.keys(findings).filter(
      k => (findings as any)[k].length > 0
    );
    
    if (triggeredPatterns.length > 0 && patterns.length > 0) {
      for (const pattern of patterns) {
        const patternKey = pattern.patternType.replace("_", "");
        const findingKey = Object.keys(findings).find(k => 
          k.toLowerCase().replace("_", "") === patternKey.toLowerCase()
        );
        if (findingKey && (findings as any)[findingKey].length > 0) {
          await db.update(marketAbusePatterns)
            .set({ lastTriggered: new Date() })
            .where(eq(marketAbusePatterns.id, pattern.id));
        }
      }
    }
    
    return {
      scanId: generateScanId(),
      timestamp: new Date().toISOString(),
      patternsScanned: activePatternTypes,
      alertsGenerated,
      findings,
    };
  },

  async getSurveillanceMetrics(orgId: number): Promise<SurveillanceMetrics> {
    if (!orgId) {
      throw new Error("orgId is required to get surveillance metrics");
    }
    const alertsQuery = db.select().from(marketAbuseAlerts).where(eq(marketAbuseAlerts.orgId, orgId));
    
    const alerts = await alertsQuery.orderBy(desc(marketAbuseAlerts.createdAt));
    
    const investigationsQuery = db.select().from(marketAbuseInvestigations).where(eq(marketAbuseInvestigations.orgId, orgId));
    
    const investigations = await investigationsQuery;
    
    const patternsQuery = db.select().from(marketAbusePatterns).where(
      and(eq(marketAbusePatterns.organizationId, orgId), eq(marketAbusePatterns.isActive, true))
    );
    
    const activePatterns = await patternsQuery;
    
    const alertsByStatus: Record<string, number> = {};
    const alertsBySeverity: Record<string, number> = {};
    const alertsByType: Record<string, number> = {};
    
    for (const alert of alerts) {
      const status = alert.status || "unknown";
      const severity = alert.severity || "unknown";
      const type = alert.alertType || "unknown";
      
      alertsByStatus[status] = (alertsByStatus[status] || 0) + 1;
      alertsBySeverity[severity] = (alertsBySeverity[severity] || 0) + 1;
      alertsByType[type] = (alertsByType[type] || 0) + 1;
    }
    
    const openInvestigations = investigations.filter(
      i => i.status === "open" || i.status === "in_progress"
    ).length;
    
    const closedInvestigations = investigations.filter(
      i => i.status === "closed_confirmed" || i.status === "closed_false_positive"
    ).length;
    
    const confirmedCount = investigations.filter(i => i.status === "closed_confirmed").length;
    const confirmedAbuseRate = closedInvestigations > 0 
      ? confirmedCount / closedInvestigations 
      : 0;
    
    return {
      totalAlerts: alerts.length,
      alertsByStatus,
      alertsBySeverity,
      alertsByType,
      openInvestigations,
      closedInvestigations,
      confirmedAbuseRate: parseFloat(confirmedAbuseRate.toFixed(3)),
      activePatterns: activePatterns.length,
      recentAlerts: alerts.slice(0, 10),
    };
  },

  async generateSARReport(alertId: number, orgId: number): Promise<{
    reportId: string;
    filingReference: string;
    alertDetails: MarketAbuseAlert | null;
    generatedAt: string;
    status: string;
    narrativeSummary: string;
    requiredFields: Record<string, string>;
  }> {
    if (!orgId) {
      throw new Error("orgId is required to generate SAR report");
    }
    const [alert] = await db.select()
      .from(marketAbuseAlerts)
      .where(and(eq(marketAbuseAlerts.id, alertId), eq(marketAbuseAlerts.orgId, orgId)));
    
    if (!alert) {
      return {
        reportId: "",
        filingReference: "",
        alertDetails: null,
        generatedAt: new Date().toISOString(),
        status: "error",
        narrativeSummary: "Alert not found",
        requiredFields: {},
      };
    }
    
    const filingReference = `SAR-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 100000)).padStart(6, "0")}`;
    
    const narrativeSummary = `Suspicious activity detected: ${alert.alertType?.replace("_", " ").toUpperCase()}. ` +
      `Pattern: ${alert.detectedPattern || "N/A"}. ` +
      `Confidence score: ${alert.confidenceScore || "N/A"}. ` +
      `Severity: ${alert.severity || "medium"}. ` +
      `Involved wallets: ${alert.involvedWallets?.join(", ") || "N/A"}.`;
    
    const requiredFields: Record<string, string> = {
      filingType: "SAR",
      jurisdiction: "US-FinCEN",
      activityType: alert.alertType || "unknown",
      activityDate: alert.createdAt?.toISOString() || new Date().toISOString(),
      suspiciousAmount: alert.tradeVolume?.toString() || "0",
      subjectType: "Wallet Address",
      subjectIdentifier: alert.involvedWallets?.[0] || "Unknown",
      narrativeRequired: "true",
    };
    
    await db.update(marketAbuseAlerts)
      .set({ sarReference: filingReference })
      .where(and(eq(marketAbuseAlerts.id, alertId), eq(marketAbuseAlerts.orgId, orgId)));
    
    return {
      reportId: `rpt-${generateHash(16)}`,
      filingReference,
      alertDetails: alert,
      generatedAt: new Date().toISOString(),
      status: "draft",
      narrativeSummary,
      requiredFields,
    };
  },

  async getPatterns(orgId: number): Promise<MarketAbusePattern[]> {
    if (!orgId) {
      throw new Error("orgId is required to get patterns");
    }
    return db.select()
      .from(marketAbusePatterns)
      .where(eq(marketAbusePatterns.organizationId, orgId))
      .orderBy(desc(marketAbusePatterns.createdAt));
  },

  async createPattern(data: InsertMarketAbusePattern): Promise<MarketAbusePattern> {
    const [pattern] = await db.insert(marketAbusePatterns).returning()
      .values(data)
      .returning();
    return pattern;
  },

  async getInvestigations(orgId: number): Promise<MarketAbuseInvestigation[]> {
    if (!orgId) {
      throw new Error("orgId is required to get investigations");
    }
    return db.select()
      .from(marketAbuseInvestigations)
      .where(eq(marketAbuseInvestigations.orgId, orgId))
      .orderBy(desc(marketAbuseInvestigations.createdAt));
  },

  async createInvestigation(data: InsertMarketAbuseInvestigation): Promise<MarketAbuseInvestigation> {
    const [investigation] = await db.insert(marketAbuseInvestigations).returning()
      .values(data)
      .returning();
    return investigation;
  },

  async updateInvestigation(id: number, data: Partial<InsertMarketAbuseInvestigation>, orgId: number): Promise<MarketAbuseInvestigation | null> {
    if (!orgId) {
      throw new Error("orgId is required to update investigation");
    }
    const updateData: any = { ...data };
    
    if (data.status === "closed_confirmed" || data.status === "closed_false_positive") {
      updateData.closedAt = new Date();
    }
    
    const [investigation] = await db.update(marketAbuseInvestigations)
      .set(updateData)
      .where(and(eq(marketAbuseInvestigations.id, id), eq(marketAbuseInvestigations.orgId, orgId)))
      .returning();
    
    return investigation || null;
  },

  async seedDefaultPatterns(orgId?: number): Promise<MarketAbusePattern[]> {
    const defaultPatterns: InsertMarketAbusePattern[] = [
      {
        organizationId: orgId,
        patternType: "wash_trading",
        riskLevel: "high",
        detectionThreshold: "0.80",
        isActive: true,
      },
      {
        organizationId: orgId,
        patternType: "spoofing",
        riskLevel: "high",
        detectionThreshold: "0.75",
        isActive: true,
      },
      {
        organizationId: orgId,
        patternType: "layering",
        riskLevel: "medium",
        detectionThreshold: "0.70",
        isActive: true,
      },
      {
        organizationId: orgId,
        patternType: "pump_dump",
        riskLevel: "critical",
        detectionThreshold: "0.85",
        isActive: true,
      },
      {
        organizationId: orgId,
        patternType: "front_running",
        riskLevel: "critical",
        detectionThreshold: "0.90",
        isActive: true,
      },
    ];

    const results: MarketAbusePattern[] = [];
    for (const pattern of defaultPatterns) {
      const existing = await db.select()
        .from(marketAbusePatterns)
        .where(
          orgId
            ? and(
                eq(marketAbusePatterns.organizationId, orgId),
                eq(marketAbusePatterns.patternType, pattern.patternType)
              )
            : eq(marketAbusePatterns.patternType, pattern.patternType)
        );
      
      if (existing.length === 0) {
        const [created] = await db.insert(marketAbusePatterns).returning()
          .values(pattern)
          .returning();
        results.push(created);
      } else {
        results.push(existing[0]);
      }
    }
    
    return results;
  },

  async seedSampleInvestigations(): Promise<MarketAbuseInvestigation[]> {
    const alerts = await db.select()
      .from(marketAbuseAlerts)
      .limit(5);
    
    if (alerts.length === 0) {
      return [];
    }
    
    const sampleInvestigations: InsertMarketAbuseInvestigation[] = [
      {
        alertId: alerts[0]?.id || 1,
        investigatorId: 1,
        status: "open",
        findings: null,
        recommendedAction: null,
      },
      {
        alertId: alerts[1]?.id || 2,
        investigatorId: 1,
        status: "in_progress",
        findings: "Initial review complete. Gathering additional transaction data.",
        recommendedAction: null,
      },
      {
        alertId: alerts[2]?.id || 3,
        investigatorId: 1,
        status: "closed_confirmed",
        findings: "Confirmed wash trading pattern between related wallets. Volume manipulation detected.",
        recommendedAction: "File SAR with FinCEN. Block wallet addresses from platform.",
      },
    ];

    const results: MarketAbuseInvestigation[] = [];
    for (const inv of sampleInvestigations) {
      const existing = await db.select()
        .from(marketAbuseInvestigations)
        .where(eq(marketAbuseInvestigations.alertId, inv.alertId));
      
      if (existing.length === 0) {
        const [created] = await db.insert(marketAbuseInvestigations).returning()
          .values(inv)
          .returning();
        results.push(created);
      }
    }
    
    return results;
  },
};
