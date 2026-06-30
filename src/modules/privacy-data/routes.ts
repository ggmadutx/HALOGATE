import type { Express } from "express";
import { registerRoutes as registerdsarts } from "./routes/dsar";
import { registerRoutes as registerdsarMonitoringRoutests } from "./routes/dsarMonitoringRoutes";
import { registerRoutes as registerprivacynoticeroutests } from "./routes/privacy-notice-routes";
import { registerRoutes as registerprivacyPortalRoutests } from "./routes/privacyPortalRoutes";

export function registerPrivacyRoutes(app: Express) {
  registerdsarts(app);
  registerdsarMonitoringRoutests(app);
  registerprivacynoticeroutests(app);
  registerprivacyPortalRoutests(app);
}
