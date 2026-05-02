import { db, withPlatformContext } from "../db";
import { roadmapTasks, orgProfiles } from "@shared/schema";
import { sql, eq, count, and, desc } from "drizzle-orm";
import { logger } from "../logger";

export interface PhaseMetric {
  phase: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface TenantHealthStat {
  orgProfileId: string;
  orgName: string;
  totalTasks: number;
  completedTasks: number;
  criticalTasks: number;
  highPriorityTasks: number;
  acknowledgedTasks: number;
  completionRate: number;
  healthScore: number;
  phaseMetrics: PhaseMetric[];
}

export interface GlobalHeatmapStats {
  tenants: TenantHealthStat[];
  platformTotals: {
    totalTenants: number;
    totalTasks: number;
    totalCritical: number;
    avgCompletionRate: number;
  };
}

export const complianceHeatmapService = {
  /**
   * Generates a global heatmap of compliance remediation health across all tenants.
   * This uses Platform Context to bypass RLS and aggregate data.
   */
  async getGlobalHeatmapStats(): Promise<GlobalHeatmapStats> {
    return await withPlatformContext(async (tx) => {
      try {
        // 1. Fetch all tenants first to ensure we have names
        const allTenants = await tx.select().from(orgProfiles);
        
        // 2. Aggregate tasks by tenant and phase
        // We do this in two steps or use a more complex aggregation
        
        // Step 1: Overall tenant metrics
        const taskAggregates = await tx
          .select({
            orgProfileId: roadmapTasks.orgProfileId,
            total: count(roadmapTasks.id),
            completed: sql<number>`count(*) filter (where ${roadmapTasks.isCompleted} = true)`,
            critical: sql<number>`count(*) filter (where ${roadmapTasks.priority} = 'critical')`,
            openCritical: sql<number>`count(*) filter (where ${roadmapTasks.priority} = 'critical' and ${roadmapTasks.isCompleted} = false)`,
            high: sql<number>`count(*) filter (where ${roadmapTasks.priority} = 'high')`,
            acknowledged: sql<number>`count(*) filter (where ${roadmapTasks.isAcknowledged} = true)`,
          })
          .from(roadmapTasks)
          .where(eq(roadmapTasks.source, "regulatory"))
          .groupBy(roadmapTasks.orgProfileId);

        // Step 2: Phase-specific metrics
        const phaseAggregates = await tx
          .select({
            orgProfileId: roadmapTasks.orgProfileId,
            phase: roadmapTasks.phase,
            total: count(roadmapTasks.id),
            completed: sql<number>`count(*) filter (where ${roadmapTasks.isCompleted} = true)`,
          })
          .from(roadmapTasks)
          .where(eq(roadmapTasks.source, "regulatory"))
          .groupBy(roadmapTasks.orgProfileId, roadmapTasks.phase);

        // 3. Map aggregates to tenant health stats
        const tenants: TenantHealthStat[] = taskAggregates.map((agg: any) => {
          const tenant = allTenants.find(t => t.id === agg.orgProfileId);
          const total = Number(agg.total);
          const completed = Number(agg.completed);
          const critical = Number(agg.critical);
          const high = Number(agg.high);
          const acknowledged = Number(agg.acknowledged);
          
          const completionRate = total > 0 ? (completed / total) * 100 : 100;
          
          // Calculate phase metrics for this tenant
          const tenantPhases = phaseAggregates
            .filter(p => p.orgProfileId === agg.orgProfileId)
            .map(p => ({
              phase: p.phase,
              total: Number(p.total),
              completed: Number(p.completed),
              completionRate: Number(p.total) > 0 ? Math.round((Number(p.completed) / Number(p.total)) * 100) : 100,
            }));

          const openCritical = Number(agg.openCritical);
          
          let healthScore = (completionRate * 0.8) + ((acknowledged / (total || 1)) * 0.2 * 100);
          
          // Apply penalty for each open critical task to drive urgency
          if (openCritical > 0) {
            healthScore -= (openCritical * 10); // 10 point penalty per open critical task
          }
          
          healthScore = Math.max(0, Math.min(100, healthScore));

          return {
            orgProfileId: agg.orgProfileId,
            orgName: tenant?.name || "Unknown Organization",
            totalTasks: total,
            completedTasks: completed,
            criticalTasks: critical,
            highPriorityTasks: high,
            acknowledgedTasks: acknowledged,
            completionRate: Math.round(completionRate),
            healthScore: Math.round(healthScore),
            phaseMetrics: tenantPhases,
          };
        });

        // 4. Calculate Platform Totals
        const totalTasks = tenants.reduce((acc, t) => acc + t.totalTasks, 0);
        const totalOpenCritical = taskAggregates.reduce((acc, agg: any) => acc + Number(agg.openCritical), 0);
        const avgCompletionRate = tenants.length > 0 
          ? tenants.reduce((acc, t) => acc + t.completionRate, 0) / tenants.length 
          : 100;

        return {
          tenants: tenants.sort((a, b) => b.totalTasks - a.totalTasks),
          platformTotals: {
            totalTenants: allTenants.length,
            totalTasks,
            totalCritical: totalOpenCritical,
            avgCompletionRate: Math.round(avgCompletionRate),
          }
        };
      } catch (error: any) {
        logger.error("[ComplianceHeatmap] Aggregation error:", error.message);
        throw error;
      }
    });
  }
};

