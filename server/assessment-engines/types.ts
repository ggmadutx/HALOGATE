export interface AssessmentEngine<TSelect, TInsert> {
  /**
   * Pre-populates assessment fields from other assessment types.
   * e.g., FRIA pulls from AIIA and DPIA.
   */
  prePopulate(orgProfileId: string, sourceIds: Record<string, string>): Promise<Partial<TInsert>>;

  /**
   * Validates the assessment data before submission or approval.
   */
  validate(data: TSelect): Promise<{ valid: boolean; errors?: string[] }>;

  /**
   * Generates a narrative report (e.g., .docx buffer).
   * Note: Some jurisdictional assessments may not support export yet (Tier 2).
   */
  generateReport?(data: TSelect): Promise<Buffer>;
}
