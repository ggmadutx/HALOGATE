import {
  DORA_CONTROLS,
  MICA_CONTROLS,
  NY_DFS_PART_500_CONTROLS,
  OCC_CONTROLS,
  SOC2_CONTROLS,
} from "./index";
import type { ControlDefinition } from "./types";

const EVIDENCE_PATTERN =
  /log|integrit|audit|contain|monitor|crypto|incident|access|timestamp|record|evidence|resilien|ict|key management|logging/i;

function narrow(controls: ControlDefinition[]): ControlDefinition[] {
  return controls.filter((control) =>
    EVIDENCE_PATTERN.test(`${control.id} ${control.name} ${control.description} ${control.domain} ${control.objective}`),
  );
}

export function receiptControlMappings() {
  return {
    DORA: narrow(DORA_CONTROLS),
    MiCA: narrow(MICA_CONTROLS),
    OCC: narrow(OCC_CONTROLS as unknown as ControlDefinition[]),
    "NY-DFS-PART-500": narrow(NY_DFS_PART_500_CONTROLS),
    SOC2: narrow(SOC2_CONTROLS),
  };
}
