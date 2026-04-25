import { db } from "../db";
import { eq } from "drizzle-orm";
import { texasTraigaReports, aiImpactAssessments } from "../../shared/schema";
import { AssessmentEngine } from "./types";
import {
  type TexasTraigaReport,
  type InsertTexasTraigaReport,
} from "../../shared/schema/jurisdictional-assessments";

export class TraigaEngine implements AssessmentEngine<TexasTraigaReport, InsertTexasTraigaReport> {
  async prePopulate(
    orgProfileId: string,
    sourceIds: Record<string, string>,
  ): Promise<Partial<InsertTexasTraigaReport>> {
    const { aiiaId } = sourceIds;
    const prePopulated: Partial<InsertTexasTraigaReport> = {};

    if (aiiaId) {
      const [aiia] = await db
        .select()
        .from(aiImpactAssessments)
        .where(eq(aiImpactAssessments.id, aiiaId));
      if (aiia) {
        prePopulated.projectName = aiia.name;
        prePopulated.processingDescription = aiia.systemDescription;
        prePopulated.riskAnalysis = aiia.biasMitigationMeasures; // Texas TRAIGA focus
        prePopulated.mitigationMeasures = aiia.humanOversightMeasures;
      }
    }

    return prePopulated;
  }

  async validate(data: TexasTraigaReport): Promise<{ valid: boolean; errors?: string[] }> {
    const errors: string[] = [];
    if (!data.processingDescription) errors.push("Processing description is required.");
    if (!data.riskAnalysis) errors.push("Risk analysis is mandatory for TRAIGA.");
    return { valid: errors.length === 0, errors };
  }
}

export const traigaEngine = new TraigaEngine();
