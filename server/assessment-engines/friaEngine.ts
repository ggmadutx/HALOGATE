import { db } from "../db";
import { eq } from "drizzle-orm";
import {
  euFriaAssessments,
  aiImpactAssessments,
  dataProtectionImpactAssessments,
} from "../../shared/schema";
import { AssessmentEngine } from "./types";
import {
  type EuFriaAssessment,
  type InsertEuFriaAssessment,
} from "../../shared/schema/jurisdictional-assessments";

export class FriaEngine implements AssessmentEngine<EuFriaAssessment, InsertEuFriaAssessment> {
  async prePopulate(params: {
    aiiaId?: string;
    dpiaId?: string;
  }): Promise<Partial<InsertEuFriaAssessment>> {
    const { aiiaId, dpiaId } = params;
    const prePopulated: Partial<InsertEuFriaAssessment> = {};

    if (aiiaId) {
      const [aiia] = await db
        .select()
        .from(aiImpactAssessments)
        .where(eq(aiImpactAssessments.id, aiiaId));
      if (aiia) {
        prePopulated.projectName = aiia.name;
        prePopulated.processingDescription = aiia.systemDescription || aiia.intendedPurpose;
        prePopulated.mitigationMeasures = aiia.humanOversightMeasures;

        // Add AI-specific context to mitigation
        if (aiia.biasMitigationMeasures) {
          prePopulated.mitigationMeasures += `\n\nBias Mitigation: ${aiia.biasMitigationMeasures}`;
        }
      }
    }

    if (dpiaId) {
      const [dpia] = await db
        .select()
        .from(dataProtectionImpactAssessments)
        .where(eq(dataProtectionImpactAssessments.id, dpiaId));
      if (dpia) {
        prePopulated.projectName = prePopulated.projectName || dpia.projectName;
        prePopulated.processingDescription =
          prePopulated.processingDescription ||
          dpia.processingDescription ||
          dpia.processingPurposes;

        // Map data subjects to stakeholder impacts
        prePopulated.stakeholderImpacts = dpia.dataSubjectCategories;

        // Map rights impact assessment
        if (dpia.rightsImpactAssessment) {
          prePopulated.rightsImpacts = {
            general: dpia.rightsImpactAssessment,
            source: "DPIA Import",
          };
        }

        // Combine mitigation measures
        const dpiaMeasures = [
          dpia.technicalMeasures ? `Technical: ${JSON.stringify(dpia.technicalMeasures)}` : "",
          dpia.organizationalMeasures
            ? `Organizational: ${JSON.stringify(dpia.organizationalMeasures)}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");

        if (dpiaMeasures) {
          prePopulated.mitigationMeasures =
            (prePopulated.mitigationMeasures || "") +
            (prePopulated.mitigationMeasures ? "\n\n" : "") +
            dpiaMeasures;
        }
      }
    }

    return prePopulated;
  }

  async validate(data: EuFriaAssessment): Promise<{ valid: boolean; errors?: string[] }> {
    const errors: string[] = [];
    if (!data.processingDescription) errors.push("Processing description is required (Art. 27).");
    if (
      !data.stakeholderImpacts ||
      (Array.isArray(data.stakeholderImpacts) && data.stakeholderImpacts.length === 0)
    ) {
      errors.push("Stakeholder impacts must be identified.");
    }
    return { valid: errors.length === 0, errors };
  }
}

export const friaEngine = new FriaEngine();
