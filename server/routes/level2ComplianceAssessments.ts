/**
 * Level 2 Compliance Assessment routes — thin orchestrator.
 *
 * Domain logic lives in server/routes/level2/{pia,dpia,policiesSeed,
 * destructionCertificates,pricing}Routes.ts.
 */
import type { Express } from "express";
import { registerPiaRoutes } from "./level2/piaRoutes";
import { registerDpiaRoutes } from "./level2/dpiaRoutes";
import { registerPoliciesSeedRoutes } from "./level2/policiesSeedRoutes";
import { registerDestructionCertificatesRoutes } from "./level2/destructionCertificatesRoutes";
import { registerPricingInquiryRoutes } from "./level2/pricingRoutes";
import { registerJurisdictionalRoutes } from "./level2/jurisdictionalRoutes";

export function registerLevel2ComplianceAssessmentRoutes(app: Express): void {
  registerPiaRoutes(app);
  registerDpiaRoutes(app);
  registerPoliciesSeedRoutes(app);
  registerDestructionCertificatesRoutes(app);
  registerPricingInquiryRoutes(app);
  registerJurisdictionalRoutes(app);
}
