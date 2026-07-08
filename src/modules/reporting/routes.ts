import type { Express } from "express";
import { registerRoutes as registerauditReportBuilderRoutests } from "./routes/auditReportBuilderRoutes";
import { registerRoutes as registerauditReportOrchestratorRoutests } from "./routes/auditReportOrchestratorRoutes";
import { registerRoutes as registerauditReportRoutests } from "./routes/auditReportRoutes";
import { registerRoutes as registerauditorExportRoutests } from "./routes/auditorExportRoutes";
import { registerRoutes as registerauthDashboardts } from "./routes/authDashboard";
import { registerRoutes as registercomplianceExportAttestationsts } from "./routes/complianceExportAttestations";
import { registerRoutes as registercomplianceExportRoutests } from "./routes/complianceExportRoutes";
import { registerRoutes as registercontentExportRoutests } from "./routes/contentExportRoutes";
import { registerRoutes as registerpdfReportRoutests } from "./routes/pdfReportRoutes";
import { registerRoutes as registertenantDataExportsts } from "./routes/tenantDataExports";

export function registerReportingRoutes(app: Express) {
  registerauditReportBuilderRoutests(app);
  registerauditReportOrchestratorRoutests(app);
  registerauditReportRoutests(app);
  registerauditorExportRoutests(app);
  registerauthDashboardts(app);
  registercomplianceExportAttestationsts(app);
  registercomplianceExportRoutests(app);
  registercontentExportRoutests(app);
  registerpdfReportRoutests(app);
  registertenantDataExportsts(app);
}
