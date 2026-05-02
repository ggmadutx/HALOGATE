import fs from "fs";
import path from "path";
import { db, withTenantRLS } from "../db";
import { aiSystems } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

export class AssetIndexingService {
  private readonly projectRoot: string;

  constructor() {
    this.projectRoot = path.resolve(process.cwd());
  }

  /**
   * Scans HALOGATE's own routes and services to build a 'Sovereign Asset Registry'.
   * This indexes the platform's 65+ capabilities and 12+ agents as Intelligent Assets.
   */
  async runHalogateInventory(orgProfileId: string) {
    logger.info(`[AssetIndexing] Starting self-inventory for org: ${orgProfileId}`);

    const capabilities = await this.extractCapabilities();
    const agents = await this.extractAgents();

    const assets = [
      ...capabilities.map((c) => ({
        name: c.name,
        description: `HALOGATE Core Capability: ${c.name}`,
        purpose: "Compliance automation and infrastructure enforcement.",
        aiType: "other" as const,
        riskCategory: "minimal" as const,
        deploymentStatus: "production" as const,
        vendor: "HALOGATE Native",
        isThirdParty: false,
        status: "active",
        orgProfileId,
      })),
      ...agents.map((a) => ({
        name: a.name,
        description: `HALOGATE Intelligent Agent: ${a.description}`,
        purpose: "Autonomous compliance orchestration and evidence harvesting.",
        aiType: "agent" as const,
        riskCategory: "low" as const,
        deploymentStatus: "production" as const,
        vendor: "HALOGATE Native",
        isThirdParty: false,
        status: "active",
        orgProfileId,
      })),
    ];

    logger.info(
      `[AssetIndexing] Identified ${assets.length} total assets. Upserting to ai_systems...`,
    );

    // Skip DB persistence for SYSTEM_ADMIN scope to avoid FK violations on org_profiles
    if (orgProfileId === "SYSTEM_ADMIN") {
      logger.info(
        "[AssetIndexing] SYSTEM_ADMIN scope detected. Skipping DB persistence (Heartbeat mode).",
      );
    } else {
      await withTenantRLS(orgProfileId, async (tx) => {
        for (const asset of assets) {
          // Basic upsert logic (check by name and org) using transaction context
          const existing = await tx.query.aiSystems.findFirst({
            where: (as, { and, eq }) =>
              and(eq(as.name, asset.name), eq(as.orgProfileId, orgProfileId)),
          });

          if (existing) {
            await tx.update(aiSystems).set(asset).where(eq(aiSystems.id, existing.id));
          } else {
            await tx.insert(aiSystems).values(asset);
          }
        }
      });
    }

    logger.info("[AssetIndexing] Inventory complete.");
    return {
      capabilitiesCount: capabilities.length,
      agentsCount: agents.length,
      totalAssets: assets.length,
    };
  }

  private async extractCapabilities() {
    const routesPath = path.join(this.projectRoot, "server", "routes.ts");
    if (!fs.existsSync(routesPath)) return [];

    const content = fs.readFileSync(routesPath, "utf-8");
    const matches = content.matchAll(/register(\w+)Routes\(/g);
    const uniqueCaps = new Set<string>();

    for (const match of matches) {
      uniqueCaps.add(match[1]);
    }

    return Array.from(uniqueCaps).map((name) => ({ name }));
  }

  private async extractAgents() {
    const servicesDir = path.join(this.projectRoot, "server", "services");
    if (!fs.existsSync(servicesDir)) return [];

    const files = fs.readdirSync(servicesDir);
    return files
      .filter((f) => f.endsWith("Agent.ts") || f.endsWith("Service.ts"))
      .map((f) => {
        const name = f.replace(".ts", "");
        return {
          name,
          description: name.replace(/([A-Z])/g, " $1").trim(),
        };
      });
  }
}

export const assetIndexingService = new AssetIndexingService();
