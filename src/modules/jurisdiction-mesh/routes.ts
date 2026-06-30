import type { Express } from "express";
import { registerRoutes as registercrossMappingsts } from "./routes/crossMappings";
import { registerRoutes as registerjurisdictionMeshts } from "./routes/jurisdictionMesh";
import { registerRoutes as registerjurisdictionRoutests } from "./routes/jurisdictionRoutes";
import { registerRoutes as registersovereigntierroutests } from "./routes/sovereign-tier-routes";

export function registerJurisdictionMeshRoutes(app: Express) {
  registercrossMappingsts(app);
  registerjurisdictionMeshts(app);
  registerjurisdictionRoutests(app);
  registersovereigntierroutests(app);
}
