import { ControlDefinition, FRAMEWORKS, FrameworkDefinition } from "./types";
import { SOC2_CONTROLS } from "./soc2";
import { MICA_CONTROLS } from "./mica";
import { DORA_CONTROLS } from "./dora";
import { OCC_CONTROLS, BITLICENSE_CONTROLS } from "./us-regulatory-frameworks";

export * from "./types";

export interface FrameworkControls {
  framework: FrameworkDefinition;
  controls: ControlDefinition[];
}

export const NY_DFS_PART_500_CONTROLS: ControlDefinition[] = (
  BITLICENSE_CONTROLS as unknown as ControlDefinition[]
).filter((control) => {
  const haystack = `${control.id} ${control.name} ${control.description} ${control.domain ?? ""}`.toLowerCase();
  return haystack.includes("500") || haystack.includes("cybersecurity") || haystack.includes("ciso");
});

export const ALL_CONTROLS: Record<string, ControlDefinition[]> = {
  SOC2: SOC2_CONTROLS,
  MiCA: MICA_CONTROLS,
  DORA: DORA_CONTROLS,
  "US-OCC": OCC_CONTROLS as unknown as ControlDefinition[],
  "NY-DFS-500": NY_DFS_PART_500_CONTROLS,
};

export {
  DORA_CONTROLS,
  MICA_CONTROLS,
  SOC2_CONTROLS,
  OCC_CONTROLS,
  FRAMEWORKS,
};
