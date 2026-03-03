/**
 * Level 2 Compliance Routes
 * 
 * Handles Level 2 compliance endpoints including:
 * - Law Enforcement Requests
 * - Biometric Consents
 * - Cookie Consents
 * - Privacy Controls & Evidence
 * - Privacy Linter Scans
 * - Data Labels
 * - Permission Audits
 * - Privacy Architecture
 * - Privacy Controls Matrix (CSA CCM)
 * - Regulatory Documents
 * - Implementation Milestones
 * - Policies (seeding and CRUD)
 * - Privacy Impact Assessments (PIA)
 * - Data Protection Impact Assessments (DPIA)
 * - Destruction Certificates
 * - Pricing Inquiries
 * 
 * Split into sub-domain modules for maintainability:
 * - level2ComplianceConsent.ts: Law Enforcement, Biometric, Cookie consents
 * - level2ComplianceControls.ts: Privacy Controls, Evidence, Assessments, Linter
 * - level2ComplianceOps.ts: Data Labels, Permission Audits, Architecture, Regulatory Docs, Milestones
 * - level2ComplianceAssessments.ts: PIAs, DPIAs, Policy Seeding, Destruction Certs, Pricing
 */

import type { Express } from "express";
import { registerLevel2ComplianceConsentRoutes } from "./level2ComplianceConsent";
import { registerLevel2ComplianceControlRoutes } from "./level2ComplianceControls";
import { registerLevel2ComplianceOpsRoutes } from "./level2ComplianceOps";
import { registerLevel2ComplianceAssessmentRoutes } from "./level2ComplianceAssessments";
import { logger } from "../logger";

export function registerLevel2ComplianceRoutes(app: Express): void {
  logger.info("[Routes] Registering Level 2 compliance routes");
  registerLevel2ComplianceConsentRoutes(app);
  registerLevel2ComplianceControlRoutes(app);
  registerLevel2ComplianceOpsRoutes(app);
  registerLevel2ComplianceAssessmentRoutes(app);
}
