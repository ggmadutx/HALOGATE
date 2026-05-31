/**
 * Reporting Module Schema
 *
 * Sovereign Reporting & Export domain — re-exports the reporting-relevant
 * tables from the platform schema module.  Tables include:
 *
 *  • scannerMetrics / publicScanResults   — Data Risk Scanner KPIs
 *  • navigationEvents / pageViews         — Lightweight analytics
 *  • preFlightCheckResults                — Audit readiness reporting
 *  • syntheticMonitoringResults           — Platform health metrics
 *  • templateDeployments                  — Deployment tracking for reports
 *  • customerFeedback                     — CSAT / feature request dashboard
 *  • releaseNotes / releaseNoteReads      — Changelog reporting
 *
 * Import from this module for any downstream reporting, dashboard, or
 * export feature rather than reaching into `shared/schema_modules/platform`.
 */

export {
  // ── Data Risk Scanner KPIs ──────────────────────────────────────────
  publicScanResults,
  insertPublicScanResultSchema,
  type InsertPublicScanResult,
  type PublicScanResult,

  scannerMetrics,
  insertScannerMetricSchema,
  type InsertScannerMetric,
  type ScannerMetric,

  // ── Lightweight Analytics ───────────────────────────────────────────
  navigationEvents,
  pageViews,

  // ── Customer Feedback / CSAT ────────────────────────────────────────
  customerFeedback,
  insertCustomerFeedbackSchema,
  type InsertCustomerFeedback,
  type CustomerFeedback,

  // ── Release Notes / Changelog ───────────────────────────────────────
  releaseNotes,
  insertReleaseNoteSchema,
  type ReleaseNote,
  type InsertReleaseNote,

  releaseNoteReads,
  insertReleaseNoteReadSchema,
  type ReleaseNoteRead,
  type InsertReleaseNoteRead,

  // ── Audit Readiness Reporting ───────────────────────────────────────
  preFlightCheckResults,

  // ── Template Deployment Tracking ────────────────────────────────────
  templateDeployments,

  // ── Synthetic Monitoring / Health Metrics ────────────────────────────
  syntheticMonitoringResults,
  insertSyntheticMonitoringResultSchema,
  type InsertSyntheticMonitoringResult,
  type SyntheticMonitoringResult,
} from "../../../shared/schema_modules/platform";
