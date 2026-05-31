import { db, withTenantRLS, withPlatformContext } from "../db";
import { and, desc, eq } from "drizzle-orm";
import { logger } from "../logger";
import {
  phishingSimulations,
  trainingAssignments,
  trainingModules,
  trainingProgress,
  trainingQuestions,
  trainingQuizAttempts,
  users,
  type InsertPhishingSimulation,
  type InsertTrainingAssignment,
  type InsertTrainingModule,
  type InsertTrainingProgress,
  type InsertTrainingQuestion,
  type InsertTrainingQuizAttempt,
  type PhishingSimulation,
  type TrainingAssignment,
  type TrainingModule,
  type TrainingProgressItem,
  type TrainingQuestion,
  type TrainingQuizAttempt,
} from "@shared/schema";

export async function getTrainingModules(): Promise<TrainingModule[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingModules).orderBy(trainingModules.order).limit(500);
  });
}

export async function getTrainingModule(moduleId: string): Promise<TrainingModule | undefined> {
  return withPlatformContext(async (tx) => {
    const [module] = await tx.select().from(trainingModules).where(eq(trainingModules.id, moduleId));
    return module;
  });
}

export async function createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(trainingModules).values(module).returning();
    return created;
  });
}

export async function getTrainingProgress(userId: string): Promise<TrainingProgressItem[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingProgress).where(eq(trainingProgress.userId, userId));
  });
}

export async function getTrainingProgressByUserModule(moduleId: string, userId: string): Promise<TrainingProgressItem | undefined> {
  return withPlatformContext(async (tx) => {
    const [progress] = await tx
      .select()
      .from(trainingProgress)
      .where(and(eq(trainingProgress.moduleId, moduleId), eq(trainingProgress.userId, userId)));
    return progress;
  });
}

export async function createTrainingProgress(progress: InsertTrainingProgress): Promise<TrainingProgressItem> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(trainingProgress).values(progress).returning();
    return created;
  });
}

export async function updateTrainingProgress(id: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(trainingProgress)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(trainingProgress.id, id))
      .returning();
    return updated;
  });
}

export async function updateTrainingProgressByUser(moduleId: string, userId: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(trainingProgress)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(trainingProgress.moduleId, moduleId), eq(trainingProgress.userId, userId)))
      .returning();
    return updated;
  });
}

export async function getAllTrainingProgress(orgProfileId?: string, limit?: number, offset?: number): Promise<TrainingProgressItem[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      const query = tx.select({
        id: trainingProgress.id,
        userId: trainingProgress.userId,
        moduleId: trainingProgress.moduleId,
        status: trainingProgress.status,
        score: trainingProgress.score,
        startedAt: trainingProgress.startedAt,
        completedAt: trainingProgress.completedAt,
        dueDate: trainingProgress.dueDate,
        createdAt: trainingProgress.createdAt,
        updatedAt: trainingProgress.updatedAt,
      })
      .from(trainingProgress)
      .innerJoin(users, eq(trainingProgress.userId, users.id))
      .where(eq(users.orgProfileId, orgProfileId))
      .orderBy(desc(trainingProgress.createdAt));

      if (limit !== undefined) {
        query.limit(limit);
      }
      if (offset !== undefined) {
        query.offset(offset);
      }

      return query;
    });
  }

  logger.debug('[Security] getAllTrainingProgress() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    const query = tx.select().from(trainingProgress).orderBy(desc(trainingProgress.createdAt));

    if (limit !== undefined) {
      query.limit(limit);
    }
    if (offset !== undefined) {
      query.offset(offset);
    }

    return query;
  });
}

export async function getTrainingAssignments(): Promise<TrainingAssignment[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingAssignments).orderBy(desc(trainingAssignments.createdAt));
  });
}

export async function getTrainingAssignment(id: string): Promise<TrainingAssignment | undefined> {
  return withPlatformContext(async (tx) => {
    const [assignment] = await tx.select().from(trainingAssignments).where(eq(trainingAssignments.id, id));
    return assignment;
  });
}

export async function createTrainingAssignment(assignment: InsertTrainingAssignment): Promise<TrainingAssignment> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(trainingAssignments).values(assignment).returning();
    return created;
  });
}

export async function updateTrainingAssignment(id: string, data: Partial<TrainingAssignment>): Promise<TrainingAssignment | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx
      .update(trainingAssignments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(trainingAssignments.id, id))
      .returning();
    return updated;
  });
}

export async function deleteTrainingAssignment(id: string): Promise<void> {
  return withPlatformContext(async (tx) => {
    await tx.delete(trainingAssignments).where(eq(trainingAssignments.id, id));
  });
}

export async function getAssignmentsForUser(userId: string): Promise<TrainingAssignment[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingAssignments).where(
      eq(trainingAssignments.targetUserId, userId)
    ).orderBy(desc(trainingAssignments.createdAt));
  });
}

export async function createBulkTrainingProgress(entries: InsertTrainingProgress[]): Promise<TrainingProgressItem[]> {
  if (entries.length === 0) return [];
  return withPlatformContext(async (tx) => {
    return tx.insert(trainingProgress).values(entries).returning();
  });
}

export async function getTrainingQuestions(moduleId: string): Promise<TrainingQuestion[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingQuestions)
      .where(eq(trainingQuestions.moduleId, moduleId))
      .orderBy(trainingQuestions.order);
  });
}

export async function createTrainingQuestion(question: InsertTrainingQuestion): Promise<TrainingQuestion> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(trainingQuestions).values(question).returning();
    return created;
  });
}

export async function createBulkTrainingQuestions(questions: InsertTrainingQuestion[]): Promise<TrainingQuestion[]> {
  if (questions.length === 0) return [];
  return withPlatformContext(async (tx) => {
    return tx.insert(trainingQuestions).values(questions).returning();
  });
}

export async function getQuizAttempts(userId: string, moduleId: string): Promise<TrainingQuizAttempt[]> {
  return withPlatformContext(async (tx) => {
    return tx.select().from(trainingQuizAttempts)
      .where(and(
        eq(trainingQuizAttempts.userId, userId),
        eq(trainingQuizAttempts.moduleId, moduleId)
      ))
      .orderBy(desc(trainingQuizAttempts.createdAt));
  });
}

export async function getLatestQuizAttempt(userId: string, moduleId: string): Promise<TrainingQuizAttempt | undefined> {
  return withPlatformContext(async (tx) => {
    const [attempt] = await tx.select().from(trainingQuizAttempts)
      .where(and(
        eq(trainingQuizAttempts.userId, userId),
        eq(trainingQuizAttempts.moduleId, moduleId)
      ))
      .orderBy(desc(trainingQuizAttempts.createdAt))
      .limit(1);
    return attempt;
  });
}

export async function createQuizAttempt(attempt: InsertTrainingQuizAttempt): Promise<TrainingQuizAttempt> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(trainingQuizAttempts).values(attempt).returning();
    return created;
  });
}

export async function getPhishingSimulations(orgProfileId?: string): Promise<PhishingSimulation[]> {
  if (orgProfileId) {
    return withTenantRLS(orgProfileId, async (tx) => {
      return tx.select().from(phishingSimulations)
        .where(eq(phishingSimulations.orgProfileId, parseInt(orgProfileId)))
        .orderBy(desc(phishingSimulations.createdAt));
    });
  }

  logger.debug('[Security] getPhishingSimulations() called without orgProfileId - should only be used by platform admins');
  return withPlatformContext(async (tx) => {
    return tx.select().from(phishingSimulations).orderBy(desc(phishingSimulations.createdAt));
  });
}

export async function getPhishingSimulation(id: number): Promise<PhishingSimulation | undefined> {
  return withPlatformContext(async (tx) => {
    const [simulation] = await tx.select().from(phishingSimulations)
      .where(eq(phishingSimulations.id, id));
    return simulation;
  });
}

export async function createPhishingSimulation(simulation: InsertPhishingSimulation): Promise<PhishingSimulation> {
  return withPlatformContext(async (tx) => {
    const [created] = await tx.insert(phishingSimulations).values(simulation).returning();
    return created;
  });
}

export async function updatePhishingSimulation(id: number, data: Partial<PhishingSimulation>): Promise<PhishingSimulation | undefined> {
  return withPlatformContext(async (tx) => {
    const [updated] = await tx.update(phishingSimulations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(phishingSimulations.id, id))
      .returning();
    return updated;
  });
}

export async function deletePhishingSimulation(id: number): Promise<void> {
  return withPlatformContext(async (tx) => {
    await tx.delete(phishingSimulations).where(eq(phishingSimulations.id, id));
  });
}
