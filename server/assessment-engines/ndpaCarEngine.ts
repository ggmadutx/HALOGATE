import { db } from "../db";
import { eq } from "drizzle-orm";
import { ndpaComplianceAuditReturns } from "../../shared/schema";
import { AssessmentEngine } from "./types";
import {
  type NdpaComplianceAuditReturn,
  type InsertNdpaComplianceAuditReturn,
} from "../../shared/schema/jurisdictional-assessments";

export class NdpaCarEngine implements AssessmentEngine<
  NdpaComplianceAuditReturn,
  InsertNdpaComplianceAuditReturn
> {
  async prePopulate(
    orgProfileId: string,
    sourceIds: Record<string, string>,
  ): Promise<Partial<InsertNdpaComplianceAuditReturn>> {
    // NDPA CAR usually requires fresh audit data, but we can pull basic org info if needed.
    return {};
  }

  async validate(data: NdpaComplianceAuditReturn): Promise<{ valid: boolean; errors?: string[] }> {
    const errors: string[] = [];
    if (!data.dpcoName) errors.push("DPCO name is required.");
    if (!data.dpcoLicenseNumber) errors.push("DPCO license number is required.");

    // Status specific validation
    if (data.status === "dpco_signed" && !data.dpcoSignedAt) {
      errors.push("DPCO signature timestamp is required for signed status.");
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Transition to dpco_review status.
   * This pauses the normal lock and allows the DPCO to countersign.
   */
  async initiateDpcoReview(id: string, orgProfileId: string) {
    const [updated] = await db
      .update(ndpaComplianceAuditReturns)
      .set({ status: "dpco_review", updatedAt: new Date() })
      .where(eq(ndpaComplianceAuditReturns.id, id))
      .returning();
    return updated;
  }

  /**
   * Finalize the countersignature from the DPCO.
   */
  async countersign(id: string, dpcoName: string, licenseNumber: string) {
    const [updated] = await db
      .update(ndpaComplianceAuditReturns)
      .set({
        status: "dpco_signed",
        dpcoSignedAt: new Date(),
        dpcoSignedBy: dpcoName,
        updatedAt: new Date(),
      })
      .where(eq(ndpaComplianceAuditReturns.id, id))
      .returning();
    return updated;
  }
}

export const ndpaCarEngine = new NdpaCarEngine();
