import { AssessmentEngine } from "./types";

export class GenericJurisdictionalEngine<TSelect, TInsert> implements AssessmentEngine<
  TSelect,
  TInsert
> {
  async prePopulate(
    orgProfileId: string,
    sourceIds: Record<string, string>,
  ): Promise<Partial<TInsert>> {
    return {};
  }

  async validate(data: TSelect): Promise<{ valid: boolean; errors?: string[] }> {
    return { valid: true };
  }
}

export const genericEngine = new GenericJurisdictionalEngine<any, any>();
