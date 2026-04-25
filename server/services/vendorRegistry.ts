import { db } from "../db";
import { internalVendorRegistry, insertInternalVendorRegistrySchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export class InternalVendorService {
  private static instance: InternalVendorService;

  private constructor() {}

  public static getInstance(): InternalVendorService {
    if (!InternalVendorService.instance) {
      InternalVendorService.instance = new InternalVendorService();
    }
    return InternalVendorService.instance;
  }

  /**
   * Seed internal vendors if they don't exist.
   * This is part of HALOGATE's own compliance evidence.
   */
  async seedInternalVendors() {
    const criticalVendors = [
      {
        name: "Neon",
        description: "PostgreSQL Database Hosting",
        dataTouched: ["Production Data", "Audit Logs", "User PII"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "critical",
      },
      {
        name: "AWS",
        description: "Infrastructure, KMS, Storage (Macie, S3, SES)",
        dataTouched: ["Cloud Infrastructure", "Encryption Keys", "Evidence Vault"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "critical",
      },
      {
        name: "Anthropic",
        description: "AI LLM Provider (Claude)",
        dataTouched: ["Privacy Policy Drafting", "Regulatory Summaries"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "high",
      },
      {
        name: "OpenAI",
        description: "AI LLM Provider (GPT-4)",
        dataTouched: ["AI Assistant Interactions"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "high",
      },
      {
        name: "Resend",
        description: "Email Transactional Service",
        dataTouched: ["User Email Addresses", "Compliance Notifications"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "medium",
      },
      {
        name: "Replit",
        description: "Development Platform and Deployment Environment",
        dataTouched: ["Source Code", "Deployment Configuration"],
        hasDpa: true,
        hasSocReport: true,
        criticality: "high",
      },
    ];

    try {
      for (const vendor of criticalVendors) {
        const existing = await db.query.internalVendorRegistry.findFirst({
          where: eq(internalVendorRegistry.name, vendor.name),
        });

        if (!existing) {
          await db.insert(internalVendorRegistry).values({
            ...vendor,
            lastReviewDate: new Date(),
            nextReviewDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year review cycle
          });
          logger.info(`[VendorRegistry] Seeded internal vendor: ${vendor.name}`);
        }
      }
    } catch (error) {
      logger.error(`[VendorRegistry] Failed to seed internal vendors:`, error);
    }
  }

  async getVendors() {
    return await db.select().from(internalVendorRegistry);
  }
}

export const internalVendorService = InternalVendorService.getInstance();
