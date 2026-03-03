import { storage } from "./storage";
import type { InsertCarfReport, InsertCarfTransaction, InsertCarfReportableUser } from "@shared/schema";
import { logger } from "./logger";

export async function seedCarfDataOnStartup(): Promise<void> {
  logger.info("[CARF Seed] Starting CARF/DAC8 sample data seeding...");
  
  const organizationId = "demo-org-vasp-001";
  
  const existingReports = await storage.getCarfReports(organizationId);
  if (existingReports.length > 0) {
    logger.info("[CARF Seed] Sample data already exists, skipping...");
    return;
  }

  const euJurisdictions = ["DE", "FR", "NL", "IT", "ES", "AT", "BE", "LU", "IE", "PT"];
  const assets = ["BTC", "ETH", "USDC", "USDT", "SOL", "MATIC", "LINK", "UNI"];
  
  const generateHash = () => `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`;
  
  const deadlines2026: Record<string, string> = {
    DE: "2026-03-31",
    FR: "2026-03-31",
    NL: "2026-02-28",
    IT: "2026-04-30",
    ES: "2026-03-31",
    AT: "2026-03-31",
    BE: "2026-03-31",
    LU: "2026-03-31",
    IE: "2026-03-31",
    PT: "2026-04-30",
  };

  const tinPrefixes: Record<string, string> = {
    DE: "DE",
    FR: "FR",
    NL: "NL",
    IT: "IT",
    ES: "ES",
    AT: "AT",
    BE: "BE",
    LU: "LU",
    IE: "IE",
    PT: "PT",
  };

  for (const jurisdiction of euJurisdictions) {
    const report = await storage.createCarfReport({
      organizationId,
      reportingPeriod: "2025",
      jurisdiction,
      status: "draft",
      filingDeadline: new Date(deadlines2026[jurisdiction]),
    });

    logger.info(`[CARF Seed] Created report for ${jurisdiction}: ${report.id}`);

    const transactions: InsertCarfTransaction[] = [];
    const reportableUsers: InsertCarfReportableUser[] = [];
    const baseDate = new Date("2025-01-15");
    
    const userCount = 8 + Math.floor(Math.random() * 7);
    
    for (let userIdx = 0; userIdx < userCount; userIdx++) {
      const userId = `USR-${jurisdiction}-${String(userIdx + 1).padStart(4, '0')}`;
      const hasTin = Math.random() > 0.2;
      const hasResidencyVerified = Math.random() > 0.15;
      
      let taxStatus: "complete" | "pending_tin" | "pending_residency" | "ready";
      if (!hasTin) {
        taxStatus = "pending_tin";
      } else if (!hasResidencyVerified) {
        taxStatus = "pending_residency";
      } else {
        taxStatus = Math.random() > 0.3 ? "ready" : "complete";
      }

      const userTxCount = 5 + Math.floor(Math.random() * 20);
      let userTotalValue = 0;
      let userTotalGains = 0;
      let userTotalLosses = 0;

      for (let i = 0; i < userTxCount; i++) {
        const txDate = new Date(baseDate);
        txDate.setDate(txDate.getDate() + Math.floor(Math.random() * 340));
        
        const txTypes: Array<"buy" | "sell" | "swap" | "transfer" | "staking_reward" | "mining"> = 
          ["buy", "sell", "swap", "transfer", "staking_reward", "mining"];
        const txType = txTypes[Math.floor(Math.random() * txTypes.length)];
        const asset = assets[Math.floor(Math.random() * assets.length)];
        
        let amount: number;
        let fiatValue: number;
        let costBasis: number | undefined;
        let gainLoss: number | undefined;
        let holdingPeriod: string | undefined;
        
        switch (asset) {
          case "BTC":
            amount = Math.random() * 2 + 0.01;
            fiatValue = amount * (42000 + Math.random() * 8000);
            break;
          case "ETH":
            amount = Math.random() * 20 + 0.1;
            fiatValue = amount * (2500 + Math.random() * 500);
            break;
          case "SOL":
            amount = Math.random() * 100 + 1;
            fiatValue = amount * (90 + Math.random() * 30);
            break;
          case "MATIC":
            amount = Math.random() * 5000 + 100;
            fiatValue = amount * (0.8 + Math.random() * 0.3);
            break;
          case "LINK":
            amount = Math.random() * 200 + 10;
            fiatValue = amount * (14 + Math.random() * 4);
            break;
          case "UNI":
            amount = Math.random() * 300 + 20;
            fiatValue = amount * (7 + Math.random() * 2);
            break;
          default:
            amount = Math.random() * 50000 + 1000;
            fiatValue = amount;
        }
        
        if (txType === "sell" || txType === "swap") {
          costBasis = fiatValue * (0.6 + Math.random() * 0.6);
          gainLoss = fiatValue - costBasis;
          holdingPeriod = Math.random() > 0.4 ? "long-term" : "short-term";
          
          if (gainLoss >= 0) {
            userTotalGains += gainLoss;
          } else {
            userTotalLosses += Math.abs(gainLoss);
          }
        }
        
        if (txType !== "transfer") {
          userTotalValue += fiatValue;
        }
        
        transactions.push({
          reportId: report.id,
          transactionHash: generateHash(),
          transactionType: txType,
          assetType: asset,
          amount: amount.toFixed(8),
          fiatValue: fiatValue.toFixed(2),
          fiatCurrency: "EUR",
          counterpartyVasp: Math.random() > 0.3 ? ["Coinbase Pro", "Kraken", "Bitstamp", "Binance", "BitGo"][Math.floor(Math.random() * 5)] : undefined,
          counterpartyWallet: generateHash(),
          timestamp: txDate,
          blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
          chainId: asset === "SOL" ? "solana-mainnet" : asset === "MATIC" ? "polygon-mainnet" : "ethereum-mainnet",
          reportable: txType !== "transfer",
          costBasis: costBasis?.toFixed(2),
          gainLoss: gainLoss?.toFixed(2),
          holdingPeriod,
        });
      }

      reportableUsers.push({
        reportId: report.id,
        userId,
        tinNumber: hasTin ? `${tinPrefixes[jurisdiction]}${String(Math.floor(Math.random() * 900000000) + 100000000)}` : undefined,
        residenceCountry: jurisdiction,
        transactionCount: userTxCount,
        totalValue: userTotalValue.toFixed(2),
        totalGains: userTotalGains.toFixed(2),
        totalLosses: userTotalLosses.toFixed(2),
        taxStatus,
        legalName: `User ${jurisdiction}-${userIdx + 1}`,
      });
    }
    
    await storage.createCarfTransactions(transactions);
    await storage.createCarfReportableUsers(reportableUsers);
    logger.info(`[CARF Seed] Created ${transactions.length} transactions and ${reportableUsers.length} users for ${jurisdiction}`);
  }

  logger.info("[CARF Seed] Sample data seeding complete with EU jurisdictions and 2026 deadlines");
}
