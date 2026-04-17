import { db } from "../db";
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
  // Modules are platform-wide templates; if they become tenant-scoped, add orgProfileId here.
  return db.select().from(trainingModules).orderBy(trainingModules.order).limit(500);
}

export async function getTrainingModule(moduleId: string): Promise<TrainingModule | undefined> {
  const [module] = await db.select().from(trainingModules).where(eq(trainingModules.id, moduleId));
  return module;
}

export async function createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule> {
  const [created] = await db.insert(trainingModules).values(module).returning();
  return created;
}

export async function getTrainingProgress(userId: string, orgProfileId: string): Promise<TrainingProgressItem[]> {
  return db.select().from(trainingProgress)
    .where(and(eq(trainingProgress.userId, userId), eq(trainingProgress.orgProfileId, orgProfileId)));
}

export async function getTrainingProgressByUserModule(moduleId: string, userId: string, orgProfileId: string): Promise<TrainingProgressItem | undefined> {
  const [progress] = await db
    .select()
    .from(trainingProgress)
    .where(and(
      eq(trainingProgress.moduleId, moduleId), 
      eq(trainingProgress.userId, userId),
      eq(trainingProgress.orgProfileId, orgProfileId)
    ));
  return progress;
}

export async function createTrainingProgress(progress: InsertTrainingProgress): Promise<TrainingProgressItem> {
  if (!progress.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(trainingProgress).values(progress).returning();
  return created;
}

export async function updateTrainingProgress(id: string, orgProfileId: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  const [updated] = await db
    .update(trainingProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(trainingProgress.id, id), eq(trainingProgress.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function updateTrainingProgressByUser(moduleId: string, userId: string, orgProfileId: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  const [updated] = await db
    .update(trainingProgress)
    .set({ ...data, updatedAt: new Date() })
    .where(and(
      eq(trainingProgress.moduleId, moduleId), 
      eq(trainingProgress.userId, userId),
      eq(trainingProgress.orgProfileId, orgProfileId)
    ))
    .returning();
  return updated;
}

export async function getAllTrainingProgress(orgProfileId: string, limit?: number, offset?: number): Promise<TrainingProgressItem[]> {
  const query = db.select({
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
  .where(eq(trainingProgress.orgProfileId, orgProfileId))
  .orderBy(desc(trainingProgress.createdAt));

  if (limit !== undefined) {
    query.limit(limit);
  }
  if (offset !== undefined) {
    query.offset(offset);
  }

  return query;
}

export async function getTrainingAssignments(orgProfileId: string): Promise<TrainingAssignment[]> {
  return db.select().from(trainingAssignments)
    .where(eq(trainingAssignments.orgProfileId, orgProfileId))
    .orderBy(desc(trainingAssignments.createdAt));
}

export async function getTrainingAssignment(id: string, orgProfileId: string): Promise<TrainingAssignment | undefined> {
  const [assignment] = await db.select().from(trainingAssignments).where(
    and(eq(trainingAssignments.id, id), eq(trainingAssignments.orgProfileId, orgProfileId))
  );
  return assignment;
}

export async function createTrainingAssignment(assignment: InsertTrainingAssignment): Promise<TrainingAssignment> {
  if (!assignment.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(trainingAssignments).values(assignment).returning();
  return created;
}

export async function updateTrainingAssignment(id: string, orgProfileId: string, data: Partial<TrainingAssignment>): Promise<TrainingAssignment | undefined> {
  const [updated] = await db
    .update(trainingAssignments)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(trainingAssignments.id, id), eq(trainingAssignments.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deleteTrainingAssignment(id: string, orgProfileId: string): Promise<void> {
  await db.delete(trainingAssignments).where(
    and(eq(trainingAssignments.id, id), eq(trainingAssignments.orgProfileId, orgProfileId))
  );
}

export async function getAssignmentsForUser(userId: string, orgProfileId: string): Promise<TrainingAssignment[]> {
  return db.select().from(trainingAssignments).where(
    and(eq(trainingAssignments.targetUserId, userId), eq(trainingAssignments.orgProfileId, orgProfileId))
  ).orderBy(desc(trainingAssignments.createdAt));
}

export async function createBulkTrainingProgress(entries: InsertTrainingProgress[]): Promise<TrainingProgressItem[]> {
  if (entries.length === 0) return [];
  for (const entry of entries) {
    if (!entry.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance in bulk operations");
  }
  return db.insert(trainingProgress).values(entries).returning();
}

export async function getTrainingQuestions(moduleId: string): Promise<TrainingQuestion[]> {
  // Questions relate to modules which are platform-wide; if modules become tenant-scoped, add orgProfileId here.
  return db.select().from(trainingQuestions)
    .where(eq(trainingQuestions.moduleId, moduleId))
    .orderBy(trainingQuestions.order);
}

export async function createTrainingQuestion(question: InsertTrainingQuestion): Promise<TrainingQuestion> {
  const [created] = await db.insert(trainingQuestions).values(question).returning();
  return created;
}

export async function createBulkTrainingQuestions(questions: InsertTrainingQuestion[]): Promise<TrainingQuestion[]> {
  if (questions.length === 0) return [];
  return db.insert(trainingQuestions).values(questions).returning();
}

export async function getQuizAttempts(userId: string, moduleId: string, orgProfileId: string): Promise<TrainingQuizAttempt[]> {
  return db.select().from(trainingQuizAttempts)
    .where(and(
      eq(trainingQuizAttempts.userId, userId),
      eq(trainingQuizAttempts.moduleId, moduleId),
      eq(trainingQuizAttempts.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(trainingQuizAttempts.createdAt));
}

export async function getLatestQuizAttempt(userId: string, moduleId: string, orgProfileId: string): Promise<TrainingQuizAttempt | undefined> {
  const [attempt] = await db.select().from(trainingQuizAttempts)
    .where(and(
      eq(trainingQuizAttempts.userId, userId),
      eq(trainingQuizAttempts.moduleId, moduleId),
      eq(trainingQuizAttempts.orgProfileId, orgProfileId)
    ))
    .orderBy(desc(trainingQuizAttempts.createdAt))
    .limit(1);
  return attempt;
}

export async function createQuizAttempt(attempt: InsertTrainingQuizAttempt): Promise<TrainingQuizAttempt> {
  if (!attempt.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(trainingQuizAttempts).values(attempt).returning();
  return created;
}

export async function getPhishingSimulations(orgProfileId: string): Promise<PhishingSimulation[]> {
  return db.select().from(phishingSimulations)
    .where(eq(phishingSimulations.orgProfileId, orgProfileId))
    .orderBy(desc(phishingSimulations.createdAt));
}

export async function getPhishingSimulation(id: string, orgProfileId: string): Promise<PhishingSimulation | undefined> {
  const [simulation] = await db.select().from(phishingSimulations)
    .where(and(eq(phishingSimulations.id, id), eq(phishingSimulations.orgProfileId, orgProfileId)));
  return simulation;
}

export async function createPhishingSimulation(simulation: InsertPhishingSimulation): Promise<PhishingSimulation> {
  if (!simulation.orgProfileId) throw new Error("orgProfileId is required for Rule 6 compliance");
  const [created] = await db.insert(phishingSimulations).values(simulation).returning();
  return created;
}

export async function updatePhishingSimulation(id: string, orgProfileId: string, data: Partial<PhishingSimulation>): Promise<PhishingSimulation | undefined> {
  const [updated] = await db.update(phishingSimulations)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(phishingSimulations.id, id), eq(phishingSimulations.orgProfileId, orgProfileId)))
    .returning();
  return updated;
}

export async function deletePhishingSimulation(id: string, orgProfileId: string): Promise<void> {
  await db.delete(phishingSimulations).where(
    and(eq(phishingSimulations.id, id), eq(phishingSimulations.orgProfileId, orgProfileId))
  );
}
