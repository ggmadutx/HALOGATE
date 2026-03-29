import { db } from "../db";
import { eq, desc, and, asc, sql } from "drizzle-orm";
import {
  smartAssignmentRules,
  agentWorkload,
  type SmartAssignmentRule,
  type InsertSmartAssignmentRule,
  type AgentWorkload,
  type InsertAgentWorkload,
} from "@shared/schema";
import { logger } from "../logger";

interface AssignmentSuggestion {
  userId: string;
  userName: string | null;
  userRole: string | null;
  totalWorkloadScore: number | null;
  reason: string;
  strategy: string;
}

class SmartAssignmentService {
  async getAssignmentRules(entityType?: string): Promise<SmartAssignmentRule[]> {
    try {
      if (entityType) {
        return await db
          .select()
          .from(smartAssignmentRules)
          .where(eq(smartAssignmentRules.entityType, entityType))
          .orderBy(asc(smartAssignmentRules.priority));
      }
      return await db
        .select()
        .from(smartAssignmentRules)
        .orderBy(asc(smartAssignmentRules.priority));
    } catch (error) {
      logger.error("[SmartAssignment] Failed to get assignment rules:", error);
      return [];
    }
  }

  async createRule(rule: InsertSmartAssignmentRule): Promise<SmartAssignmentRule | null> {
    try {
      const [result] = await db.insert(smartAssignmentRules).values(rule).returning();
      logger.info(`[SmartAssignment] Created rule: ${result.name}`);
      return result;
    } catch (error) {
      logger.error("[SmartAssignment] Failed to create rule:", error);
      return null;
    }
  }

  async toggleRule(id: string, active: boolean): Promise<SmartAssignmentRule | null> {
    try {
      const [result] = await db
        .update(smartAssignmentRules)
        .set({ isActive: active, updatedAt: new Date() })
        .where(eq(smartAssignmentRules.id, id))
        .returning();
      return result || null;
    } catch (error) {
      logger.error("[SmartAssignment] Failed to toggle rule:", error);
      return null;
    }
  }

  async updateWorkload(userId: string, updates: Partial<AgentWorkload>): Promise<AgentWorkload | null> {
    try {
      const existing = await db
        .select()
        .from(agentWorkload)
        .where(eq(agentWorkload.userId, userId));

      if (existing.length > 0) {
        const [result] = await db
          .update(agentWorkload)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(agentWorkload.userId, userId))
          .returning();
        return result;
      }

      const [result] = await db
        .insert(agentWorkload)
        .values({
          userId,
          userName: updates.userName || undefined,
          userRole: updates.userRole || undefined,
          orgProfileId: updates.orgProfileId || undefined,
          openTasks: updates.openTasks || 0,
          activeIncidents: updates.activeIncidents || 0,
          pendingDsars: updates.pendingDsars || 0,
          pendingEscalations: updates.pendingEscalations || 0,
          totalWorkloadScore: updates.totalWorkloadScore || 0,
          isAvailable: updates.isAvailable !== undefined ? updates.isAvailable : true,
          skills: updates.skills || [],
          maxCapacity: updates.maxCapacity || 20,
        })
        .returning();
      return result;
    } catch (error) {
      logger.error("[SmartAssignment] Failed to update workload:", error);
      return null;
    }
  }

  async getWorkloadDistribution(orgProfileId?: string): Promise<AgentWorkload[]> {
    try {
      if (orgProfileId) {
        return await db
          .select()
          .from(agentWorkload)
          .where(eq(agentWorkload.orgProfileId, orgProfileId))
          .orderBy(asc(agentWorkload.totalWorkloadScore));
      }
      return await db
        .select()
        .from(agentWorkload)
        .orderBy(asc(agentWorkload.totalWorkloadScore));
    } catch (error) {
      logger.error("[SmartAssignment] Failed to get workload distribution:", error);
      return [];
    }
  }

  async suggestAssignment(
    entityType: string,
    context?: { orgProfileId?: string; requiredSkills?: string[]; slaPriority?: string }
  ): Promise<AssignmentSuggestion | null> {
    try {
      const rules = await db
        .select()
        .from(smartAssignmentRules)
        .where(
          and(
            eq(smartAssignmentRules.entityType, entityType),
            eq(smartAssignmentRules.isActive, true)
          )
        )
        .orderBy(asc(smartAssignmentRules.priority))
        .limit(1);

      if (rules.length === 0) {
        logger.info(`[SmartAssignment] No active rule found for entity type: ${entityType}`);
        return null;
      }

      const rule = rules[0];

      switch (rule.strategy) {
        case "least_loaded":
          return await this.findLeastLoaded(rule, context);
        case "round_robin":
          return await this.findRoundRobin(rule, context);
        case "skill_match":
          return await this.findSkillMatch(rule, context);
        case "sla_priority":
          return await this.findSlaPriority(rule, context);
        default:
          return await this.findLeastLoaded(rule, context);
      }
    } catch (error) {
      logger.error("[SmartAssignment] Failed to suggest assignment:", error);
      return null;
    }
  }

  private async findLeastLoaded(
    rule: SmartAssignmentRule,
    context?: { orgProfileId?: string }
  ): Promise<AssignmentSuggestion | null> {
    const conditions = [eq(agentWorkload.isAvailable, true)];

    if (context?.orgProfileId) {
      conditions.push(eq(agentWorkload.orgProfileId, context.orgProfileId));
    }

    const agents = await db
      .select()
      .from(agentWorkload)
      .where(and(...conditions))
      .orderBy(asc(agentWorkload.totalWorkloadScore))
      .limit(1);

    if (agents.length === 0) return null;

    const agent = agents[0];
    return {
      userId: agent.userId,
      userName: agent.userName,
      userRole: agent.userRole,
      totalWorkloadScore: agent.totalWorkloadScore,
      reason: "Assigned to agent with lowest workload score",
      strategy: "least_loaded",
    };
  }

  private async findRoundRobin(
    rule: SmartAssignmentRule,
    context?: { orgProfileId?: string }
  ): Promise<AssignmentSuggestion | null> {
    const conditions = [eq(agentWorkload.isAvailable, true)];

    if (context?.orgProfileId) {
      conditions.push(eq(agentWorkload.orgProfileId, context.orgProfileId));
    }

    const agents = await db
      .select()
      .from(agentWorkload)
      .where(and(...conditions))
      .orderBy(asc(agentWorkload.lastAssignedAt))
      .limit(1);

    if (agents.length === 0) return null;

    const agent = agents[0];

    await db
      .update(agentWorkload)
      .set({ lastAssignedAt: new Date(), updatedAt: new Date() })
      .where(eq(agentWorkload.userId, agent.userId));

    return {
      userId: agent.userId,
      userName: agent.userName,
      userRole: agent.userRole,
      totalWorkloadScore: agent.totalWorkloadScore,
      reason: "Assigned via round-robin based on last assignment time",
      strategy: "round_robin",
    };
  }

  private async findSkillMatch(
    rule: SmartAssignmentRule,
    context?: { requiredSkills?: string[]; orgProfileId?: string }
  ): Promise<AssignmentSuggestion | null> {
    const conditions = [eq(agentWorkload.isAvailable, true)];

    if (context?.orgProfileId) {
      conditions.push(eq(agentWorkload.orgProfileId, context.orgProfileId));
    }

    const agents = await db
      .select()
      .from(agentWorkload)
      .where(and(...conditions))
      .orderBy(asc(agentWorkload.totalWorkloadScore));

    if (agents.length === 0) return null;

    const requiredSkills = context?.requiredSkills || [];

    if (requiredSkills.length > 0) {
      let bestMatch: AgentWorkload | null = null;
      let bestScore = -1;

      for (const agent of agents) {
        const agentSkills = agent.skills || [];
        const matchCount = requiredSkills.filter((s) => agentSkills.includes(s)).length;
        if (matchCount > bestScore) {
          bestScore = matchCount;
          bestMatch = agent;
        }
      }

      if (bestMatch) {
        return {
          userId: bestMatch.userId,
          userName: bestMatch.userName,
          userRole: bestMatch.userRole,
          totalWorkloadScore: bestMatch.totalWorkloadScore,
          reason: `Best skill match (${bestScore}/${requiredSkills.length} skills matched)`,
          strategy: "skill_match",
        };
      }
    }

    const agent = agents[0];
    return {
      userId: agent.userId,
      userName: agent.userName,
      userRole: agent.userRole,
      totalWorkloadScore: agent.totalWorkloadScore,
      reason: "Fallback to least loaded (no skill match data)",
      strategy: "skill_match",
    };
  }

  private async findSlaPriority(
    rule: SmartAssignmentRule,
    context?: { slaPriority?: string; orgProfileId?: string }
  ): Promise<AssignmentSuggestion | null> {
    const conditions = [eq(agentWorkload.isAvailable, true)];

    if (context?.orgProfileId) {
      conditions.push(eq(agentWorkload.orgProfileId, context.orgProfileId));
    }

    const agents = await db
      .select()
      .from(agentWorkload)
      .where(and(...conditions))
      .orderBy(asc(agentWorkload.totalWorkloadScore))
      .limit(5);

    if (agents.length === 0) return null;

    const isUrgent = context?.slaPriority === "critical" || context?.slaPriority === "high";

    if (isUrgent) {
      const availableAgents = agents.filter(
        (a) => (a.totalWorkloadScore || 0) < (a.maxCapacity || 20) * 0.8
      );
      const agent = availableAgents.length > 0 ? availableAgents[0] : agents[0];
      return {
        userId: agent.userId,
        userName: agent.userName,
        userRole: agent.userRole,
        totalWorkloadScore: agent.totalWorkloadScore,
        reason: `SLA priority assignment (${context?.slaPriority}) - agent has capacity`,
        strategy: "sla_priority",
      };
    }

    const agent = agents[0];
    return {
      userId: agent.userId,
      userName: agent.userName,
      userRole: agent.userRole,
      totalWorkloadScore: agent.totalWorkloadScore,
      reason: "Standard priority assignment via SLA strategy",
      strategy: "sla_priority",
    };
  }

  async rebalanceWorkloads(orgProfileId?: string): Promise<{ rebalanced: number }> {
    try {
      const conditions = [];
      if (orgProfileId) {
        conditions.push(eq(agentWorkload.orgProfileId, orgProfileId));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const agents = await db.select().from(agentWorkload).where(whereClause);

      if (agents.length === 0) return { rebalanced: 0 };

      let rebalanced = 0;
      for (const agent of agents) {
        const newScore = this.calculateWorkloadScore(agent);
        if (newScore !== agent.totalWorkloadScore) {
          await db
            .update(agentWorkload)
            .set({ totalWorkloadScore: newScore, updatedAt: new Date() })
            .where(eq(agentWorkload.id, agent.id));
          rebalanced++;
        }
      }

      logger.info(`[SmartAssignment] Rebalanced ${rebalanced} workloads`);
      return { rebalanced };
    } catch (error) {
      logger.error("[SmartAssignment] Failed to rebalance workloads:", error);
      return { rebalanced: 0 };
    }
  }

  async recalculateWorkloadScore(userId: string): Promise<number> {
    try {
      const [agent] = await db
        .select()
        .from(agentWorkload)
        .where(eq(agentWorkload.userId, userId));

      if (!agent) return 0;

      const newScore = this.calculateWorkloadScore(agent);

      await db
        .update(agentWorkload)
        .set({ totalWorkloadScore: newScore, updatedAt: new Date() })
        .where(eq(agentWorkload.userId, userId));

      return newScore;
    } catch (error) {
      logger.error("[SmartAssignment] Failed to recalculate workload score:", error);
      return 0;
    }
  }

  private calculateWorkloadScore(agent: AgentWorkload): number {
    const taskWeight = 1;
    const incidentWeight = 3;
    const dsarWeight = 2;
    const escalationWeight = 4;

    return (
      (agent.openTasks || 0) * taskWeight +
      (agent.activeIncidents || 0) * incidentWeight +
      (agent.pendingDsars || 0) * dsarWeight +
      (agent.pendingEscalations || 0) * escalationWeight
    );
  }

  async seedDefaultRules(): Promise<void> {
    try {
      const existing = await db.select().from(smartAssignmentRules).limit(1);
      if (existing.length > 0) {
        logger.info("[SmartAssignment] Rules already seeded");
        return;
      }

      const defaults: InsertSmartAssignmentRule[] = [
        {
          name: "DSAR Assignment Rule",
          description: "Automatically assign DSAR requests to available DPOs",
          entityType: "dsar",
          strategy: "least_loaded",
          targetRoles: ["dpo", "privacy_officer"],
          priority: 1,
          slaHours: 72,
          escalationHours: 48,
          isActive: true,
        },
        {
          name: "Incident Assignment Rule",
          description: "Assign security incidents to security officers",
          entityType: "incident",
          strategy: "skill_match",
          targetRoles: ["security_officer", "ciso"],
          priority: 1,
          slaHours: 24,
          escalationHours: 4,
          isActive: true,
        },
        {
          name: "Task Assignment Rule",
          description: "Distribute tasks evenly using round-robin",
          entityType: "task",
          strategy: "round_robin",
          targetRoles: ["analyst", "compliance_officer", "admin"],
          priority: 5,
          slaHours: 168,
          escalationHours: 120,
          isActive: true,
        },
        {
          name: "Escalation Assignment Rule",
          description: "Assign escalations based on SLA priority",
          entityType: "escalation",
          strategy: "sla_priority",
          targetRoles: ["manager", "director", "vp"],
          priority: 1,
          slaHours: 4,
          escalationHours: 2,
          isActive: true,
        },
      ];

      for (const rule of defaults) {
        await db.insert(smartAssignmentRules).values(rule);
      }

      logger.info("[SmartAssignment] Default rules seeded successfully");
    } catch (error) {
      logger.error("[SmartAssignment] Failed to seed default rules:", error);
    }
  }
}

export const smartAssignmentService = new SmartAssignmentService();
