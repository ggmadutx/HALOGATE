import { storage } from "../storage";
import crypto from "crypto";
import type {
  InsertCarfReport,
  InsertCarfTransaction,
  InsertCarfReportableUser,
} from "@shared/schema";
import { logger } from "../logger";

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

  const generateHash = (seed: string) =>
    `0x${crypto.createHash("sha256").update(seed).digest("hex")}`;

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

    const userCount = 10;

    for (let userIdx = 0; userIdx < userCount; userIdx++) {
      const userId = `USR-${jurisdiction}-${String(userIdx + 1).padStart(4, "0")}`;
      const hasTin = userIdx % 5 !== 0; // 80% have TIN
      const hasResidencyVerified = userIdx % 6 !== 0; // ~83% verified

      let taxStatus: "complete" | "pending_tin" | "pending_residency" | "ready";
      if (!hasTin) {
        taxStatus = "pending_tin";
      } else if (!hasResidencyVerified) {
        taxStatus = "pending_residency";
      } else {
        taxStatus = userIdx % 3 === 0 ? "complete" : "ready";
      }

      const userTxCount = 5 + (userIdx % 5) * 3;
      let userTotalValue = 0;
      let userTotalGains = 0;
      let userTotalLosses = 0;

      for (let i = 0; i < userTxCount; i++) {
        const txDate = new Date(baseDate);
        txDate.setDate(txDate.getDate() + ((userIdx * 7 + i * 19) % 340));

        const txTypes: Array<"buy" | "sell" | "swap" | "transfer" | "staking_reward" | "mining"> = [
          "buy",
          "sell",
          "swap",
          "transfer",
          "staking_reward",
          "mining",
        ];
        const txType = txTypes[(userIdx + i) % txTypes.length];
        const asset = assets[(userIdx * 3 + i) % assets.length];

        let amount: number;
        let fiatValue: number;
        let costBasis: number | undefined;
        let gainLoss: number | undefined;
        let holdingPeriod: string | undefined;

        const sizeIdx = (userIdx + i) % 5; // 0-4 for quantity variation
        switch (asset) {
          case "BTC":
            amount = 0.01 + sizeIdx * 0.4;
            fiatValue = amount * 46000;
            break;
          case "ETH":
            amount = 0.1 + sizeIdx * 4;
            fiatValue = amount * 2750;
            break;
          case "SOL":
            amount = 1 + sizeIdx * 20;
            fiatValue = amount * 105;
            break;
          case "MATIC":
            amount = 100 + sizeIdx * 1000;
            fiatValue = amount * 0.95;
            break;
          case "LINK":
            amount = 10 + sizeIdx * 40;
            fiatValue = amount * 16;
            break;
          case "UNI":
            amount = 20 + sizeIdx * 60;
            fiatValue = amount * 8;
            break;
          default:
            amount = 1000 + sizeIdx * 10000;
            fiatValue = amount;
        }

        if (txType === "sell" || txType === "swap") {
          costBasis = fiatValue * 0.75;
          gainLoss = fiatValue - costBasis;
          holdingPeriod = i % 2 === 0 ? "long-term" : "short-term";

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
          transactionHash: generateHash(`tx-${jurisdiction}-${userIdx}-${i}`),
          transactionType: txType,
          assetType: asset,
          amount: amount.toFixed(8),
          fiatValue: fiatValue.toFixed(2),
          fiatCurrency: "EUR",
          counterpartyVasp:
            i % 4 !== 0
              ? ["Coinbase Pro", "Kraken", "Bitstamp", "Binance", "BitGo"][i % 5]
              : undefined,
          counterpartyWallet: generateHash(`wallet-${jurisdiction}-${userIdx}-${i}`),
          timestamp: txDate,
          blockNumber: 18000000 + (userIdx * 1000 + i * 100),
          chainId:
            asset === "SOL"
              ? "solana-mainnet"
              : asset === "MATIC"
                ? "polygon-mainnet"
                : "ethereum-mainnet",
          reportable: txType !== "transfer",
          costBasis: costBasis?.toFixed(2),
          gainLoss: gainLoss?.toFixed(2),
          holdingPeriod,
        });
      }

      reportableUsers.push({
        reportId: report.id,
        userId,
        tinNumber: hasTin
          ? `${tinPrefixes[jurisdiction]}${String(100000001 + userIdx * 12345678).slice(0, 9)}`
          : undefined,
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
    logger.info(
      `[CARF Seed] Created ${transactions.length} transactions and ${reportableUsers.length} users for ${jurisdiction}`,
    );
  }

  logger.info("[CARF Seed] Sample data seeding complete with EU jurisdictions and 2026 deadlines");
}
