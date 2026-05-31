export type TrainingModule = any;
export type InsertTrainingModule = any;
export type TrainingProgressItem = any;
export type InsertTrainingProgress = any;
export type TrainingAssignment = any;
export type InsertTrainingAssignment = any;
export type TrainingQuestion = any;
export type InsertTrainingQuestion = any;
export type TrainingQuizAttempt = any;
export type InsertTrainingQuizAttempt = any;
export type PhishingSimulation = any;
export type InsertPhishingSimulation = any;

export async function getTrainingModules(): Promise<TrainingModule[]> {
  return [];
}

export async function getTrainingModule(moduleId: string): Promise<TrainingModule | undefined> {
  return undefined;
}

export async function createTrainingModule(module: InsertTrainingModule): Promise<TrainingModule> {
  return { id: moduleId, ...module };
}

export async function getTrainingProgress(userId: string): Promise<TrainingProgressItem[]> {
  return [];
}

export async function getTrainingProgressByUserModule(moduleId: string, userId: string): Promise<TrainingProgressItem | undefined> {
  return undefined;
}

export async function createTrainingProgress(progress: InsertTrainingProgress): Promise<TrainingProgressItem> {
  return { id: "stub", ...progress };
}

export async function updateTrainingProgress(id: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  return undefined;
}

export async function updateTrainingProgressByUser(moduleId: string, userId: string, data: Partial<TrainingProgressItem>): Promise<TrainingProgressItem | undefined> {
  return undefined;
}

export async function getAllTrainingProgress(orgProfileId?: string, limit?: number, offset?: number): Promise<TrainingProgressItem[]> {
  return [];
}

export async function getTrainingAssignments(): Promise<TrainingAssignment[]> {
  return [];
}

export async function getTrainingAssignment(id: string): Promise<TrainingAssignment | undefined> {
  return undefined;
}

export async function createTrainingAssignment(assignment: InsertTrainingAssignment): Promise<TrainingAssignment> {
  return { id: "stub", ...assignment };
}

export async function updateTrainingAssignment(id: string, data: Partial<TrainingAssignment>): Promise<TrainingAssignment | undefined> {
  return undefined;
}

export async function deleteTrainingAssignment(id: string): Promise<void> {}

export async function getAssignmentsForUser(userId: string): Promise<TrainingAssignment[]> {
  return [];
}

export async function createBulkTrainingProgress(entries: InsertTrainingProgress[]): Promise<TrainingProgressItem[]> {
  return [];
}

export async function getTrainingQuestions(moduleId: string): Promise<TrainingQuestion[]> {
  return [];
}

export async function createTrainingQuestion(question: InsertTrainingQuestion): Promise<TrainingQuestion> {
  return { id: "stub", ...question };
}

export async function createBulkTrainingQuestions(questions: InsertTrainingQuestion[]): Promise<TrainingQuestion[]> {
  return [];
}

export async function getQuizAttempts(userId: string, moduleId: string): Promise<TrainingQuizAttempt[]> {
  return [];
}

export async function getLatestQuizAttempt(userId: string, moduleId: string): Promise<TrainingQuizAttempt | undefined> {
  return undefined;
}

export async function createQuizAttempt(attempt: InsertTrainingQuizAttempt): Promise<TrainingQuizAttempt> {
  return { id: "stub", ...attempt };
}

export async function getPhishingSimulations(orgProfileId?: string): Promise<PhishingSimulation[]> {
  return [];
}

export async function getPhishingSimulation(id: number): Promise<PhishingSimulation | undefined> {
  return undefined;
}

export async function createPhishingSimulation(simulation: InsertPhishingSimulation): Promise<PhishingSimulation> {
  return { id, ...simulation };
}

export async function updatePhishingSimulation(id: number, data: Partial<PhishingSimulation>): Promise<PhishingSimulation | undefined> {
  return undefined;
}

export async function deletePhishingSimulation(id: number): Promise<void> {}
