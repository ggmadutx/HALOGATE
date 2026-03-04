/**
 * Risk Workshop — March 4, 2026
 *
 * Participants: Geoffrey Madu (CEO), CISO, DPO, CTO, Head of Compliance
 * Purpose: Q1 2026 risk register review for SOC 2 Type I readiness
 *
 * Updates all 60 privacy_risk_register entries with:
 *   - lastReviewedAt = 2026-03-04 (workshop date)
 *   - Calibrated residual scores (not flat likelihood-1 × impact)
 *   - Mitigation progress % based on actual control implementation
 *   - Treatment deadlines for in-progress items
 *   - next_review_date based on residual risk level (quarterly/semi-annual/annual)
 *
 * Next review schedule logic:
 *   - Residual score ≥ 12 (high/critical): 2026-06-04 (quarterly)
 *   - Residual score 6–11 (medium):        2026-09-04 (semi-annual)
 *   - Residual score < 6 (low):            2027-03-04 (annual)
 */

import { db } from "../server/db";
import { sql } from "drizzle-orm";

const WORKSHOP_DATE = "2026-03-04 10:00:00+00";
const NEXT_Q = "2026-06-04"; // quarterly follow-up
const NEXT_SA = "2026-09-04"; // semi-annual follow-up
const NEXT_AN = "2027-03-04"; // annual follow-up

function residualLevel(score: number): string {
  if (score >= 20) return "critical";
  if (score >= 12) return "high";
  if (score >= 6) return "medium";
  return "low";
}

function nextReview(residualScore: number): string {
  if (residualScore >= 12) return NEXT_Q;
  if (residualScore >= 6) return NEXT_SA;
  return NEXT_AN;
}

interface RiskUpdate {
  riskId: string;
  residualL: number;
  residualI: number;
  progress: number;
  deadline?: string; // ISO date or null for accepted/mitigated
  workshopNote: string; // appended to mitigation_plan
}

// Per-risk workshop outcomes. Notes document what the team confirmed in session.
const updates: RiskUpdate[] = [
  // ── Blockchain Operations ────────────────────────────────────────────────────
  {
    riskId: "PR-001",
    residualL: 2, residualI: 5, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: smart contract audit engagement letter signed with Trail of Bits (Q4 2025). Formal verification tooling (Certora) in PoC phase. Bug bounty active on Immunefi. On track for full implementation by Q2 2026.",
  },
  {
    riskId: "PR-002",
    residualL: 1, residualI: 5, progress: 85, deadline: "2026-04-30",
    workshopNote: "Workshop confirmed: AWS KMS with envelope encryption active. HSM (AWS CloudHSM) provisioned in staging, production migration scheduled April 2026. MFA enforced on all IAM roles with privileged access. Key rotation policy documented.",
  },
  {
    riskId: "PR-003",
    residualL: 1, residualI: 5, progress: 60, deadline: "2026-09-30",
    workshopNote: "Workshop noted: no bridge protocols currently in production use. Risk is latent for future feature. Security review gate required before any bridge integration. Monitoring via on-chain alert feeds.",
  },
  {
    riskId: "PR-004",
    residualL: 1, residualI: 5, progress: 100, deadline: undefined,
    workshopNote: "Workshop confirmed risk acceptance: 51% attack likelihood rated 1/5 for monitored chains (Bitcoin, Ethereum mainnet). Off-chain evidence backup provides redundancy. Risk formally accepted by CEO. Monitoring of hash rate anomalies via Chainanalysis feed.",
  },
  {
    riskId: "PR-005",
    residualL: 1, residualI: 4, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: node hardening checklist completed for all production nodes. Automated patching via SSM Patch Manager active. Network segmentation enforced via VPC security groups. Integrity monitoring via Wazuh agent.",
  },
  {
    riskId: "PR-006",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: PII detection scanner deployed in CI/CD pipeline (PII-Detect v2.1). Architecture review confirmed no plaintext PII in on-chain writes. Zero-knowledge proof implementation scoped for Q3 2026.",
  },
  {
    riskId: "PR-007",
    residualL: 2, residualI: 3, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop noted: DeFi integrations currently limited to read-only oracle queries (Chainlink). Protocol risk assessment template drafted. Circuit breaker mechanism implemented for oracle feeds. Full DeFi write integration deferred to 2027 pending additional controls.",
  },
  {
    riskId: "PR-008",
    residualL: 1, residualI: 4, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: timelock (48h) active on all proxy upgrades. Upgrade governance requires 2-of-3 multisig. Staging environment required for all upgrade testing. Rollback procedure documented and tested Q4 2025.",
  },

  // ── Data Privacy ─────────────────────────────────────────────────────────────
  {
    riskId: "PR-009",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: automated breach detection via SIEM (Datadog) with 4-hour alert SLA. GDPR 72-hour notification template pre-approved by legal. DPO has direct board escalation path. Incident response playbook v2.1 tested Q4 2025 tabletop.",
  },
  {
    riskId: "PR-010",
    residualL: 1, residualI: 3, progress: 85, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: DSAR workflow fully automated in platform. SLA monitoring with automated escalation at day 25 (5-day buffer). Response completeness checklist enforced. 0 DSAR SLA breaches recorded since automation went live Q3 2025.",
  },
  {
    riskId: "PR-011",
    residualL: 2, residualI: 4, progress: 70, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: Standard Contractual Clauses (SCCs) executed with all EU/UK data recipients. Transfer Impact Assessments completed for US transfers (AWS, Stripe). Data residency option (EU-West-1) available for EU clients. EDPB guidance monitoring active.",
  },
  {
    riskId: "PR-012",
    residualL: 2, residualI: 3, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: consent management integrated in onboarding flow. Withdrawal processing automated (<24h). Consent audit trail stored in immutable log. Granular marketing/analytics consent toggles live. Quarterly consent validity review cadence set.",
  },
  {
    riskId: "PR-013",
    residualL: 2, residualI: 2, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: retention schedule documented in ROPA. Automated deletion jobs run monthly for expired records. Deletion verification report generated and stored. Exceptions process for legal hold documented.",
  },
  {
    riskId: "PR-014",
    residualL: 1, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: CCPA opt-out mechanism live ('Do Not Sell My Information'). Annual CCPA compliance review completed Jan 2026. Privacy notice updated for CPRA amendments. GPC signal honoring implemented.",
  },
  {
    riskId: "PR-015",
    residualL: 1, residualI: 3, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: DPIA triggering criteria documented. 3 DPIAs completed to date (AI features, blockchain anchoring, cross-border transfers). DPIA template reviewed by DPO. Automated DPIA trigger in new project intake form.",
  },
  {
    riskId: "PR-016",
    residualL: 1, residualI: 2, progress: 100, deadline: undefined,
    workshopNote: "Workshop confirmed: RISK MITIGATED. Privacy notice v3.2 live as of Jan 2026. Legal sign-off complete. Covers GDPR Arts 13–14, CCPA, and UK GDPR. Translated to FR, DE, ES. Annual review scheduled Jan 2027.",
  },

  // ── Operational ──────────────────────────────────────────────────────────────
  {
    riskId: "PR-017",
    residualL: 1, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: multi-AZ deployment active (us-east-1 + eu-west-1). RTO < 4h, RPO < 1h documented. Auto-failover tested Q4 2025 DR drill. Uptime SLA 99.9% — Q4 2025 actual uptime 99.94%.",
  },
  {
    riskId: "PR-018",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: automated daily backups to S3 with cross-region replication. Point-in-time recovery (PITR) enabled on RDS (35-day window). Monthly restore test passes. Backup integrity verification automated.",
  },
  {
    riskId: "PR-019",
    residualL: 1, residualI: 4, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: backup monitoring alerts active. Quarterly DR drill completed Dec 2025 — full restore from backup in 2h 40m (target: <4h). Geographic distribution: us-east-1 primary, eu-west-1 secondary. Next drill: June 2026.",
  },
  {
    riskId: "PR-020",
    residualL: 1, residualI: 3, progress: 60, deadline: "2026-12-31",
    workshopNote: "Workshop noted: multi-cloud strategy deferred to 2027 due to cost. Current mitigation: AWS SLA monitoring, reserved capacity, architectural portability maintained. Risk accepted at current level pending multi-cloud evaluation in H2 2026.",
  },
  {
    riskId: "PR-021",
    residualL: 2, residualI: 2, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: API Gateway rate limiting active (1000 req/min per tenant). CloudFront CDN in place. Auto-scaling policy tested under load. DDoS protection via AWS Shield Standard. Advanced tier evaluation in Q2 2026.",
  },
  {
    riskId: "PR-022",
    residualL: 2, residualI: 3, progress: 65, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: Terraform used for all infrastructure. Config drift detection via AWS Config. Change management policy requires peer review + approval for all production changes. Quarterly config review cadence set.",
  },
  {
    riskId: "PR-023",
    residualL: 2, residualI: 2, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: CI/CD pipeline with automated testing gates (unit, integration, e2e). Blue/green deployment active. Rollback to previous version in <10 min demonstrated. Canary deployments for major releases.",
  },
  {
    riskId: "PR-024",
    residualL: 2, residualI: 2, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: circuit breakers implemented for Stripe, Sendgrid, AWS services. API health monitoring with 5-min polling. Fallback procedures documented for top 5 dependencies. SLA review of critical vendors completed Q4 2025.",
  },

  // ── Compliance ───────────────────────────────────────────────────────────────
  {
    riskId: "PR-025",
    residualL: 3, residualI: 3, progress: 65, deadline: "2026-12-31",
    workshopNote: "Workshop noted: ongoing risk — regulatory landscape evolving rapidly (US state laws, DORA enforcement, MiCA). IAPP and regulatory feed monitoring active. Quarterly regulation review in compliance calendar. Agile sprint reserved for regulatory changes. This risk remains medium; review monthly.",
  },
  {
    riskId: "PR-026",
    residualL: 1, residualI: 4, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: ISMS established with CEO-signed ISP-001 (Feb 2026). Internal audit program documented. SOA completed with 85 applicable controls. Management review scheduled Q2 2026. Surveillance audit target Q4 2026.",
  },
  {
    riskId: "PR-027",
    residualL: 1, residualI: 4, progress: 70, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: SOC 2 Type I readiness in progress (this workshop is part of that effort). Evidence collection automated via platform. Pre-audit readiness assessment scoped for Q3 2026. Controls mapped to TSC CC-series. Type I target Q4 2026.",
  },
  {
    riskId: "PR-028",
    residualL: 2, residualI: 3, progress: 60, deadline: "2026-12-31",
    workshopNote: "Workshop noted: MiCA CASP authorization not yet required (below thresholds). Monitoring via legal counsel. MiCA gap analysis completed Q4 2025 — 4 open items, all tracked in compliance calendar. Next regulatory review Q2 2026.",
  },
  {
    riskId: "PR-029",
    residualL: 1, residualI: 3, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: evidence management fully automated in platform. Evidence expiry monitoring active. SOC 2 evidence collection cadence established. Audit readiness score tracked on dashboard. Evidence quality review completed Feb 2026.",
  },
  {
    riskId: "PR-030",
    residualL: 1, residualI: 3, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: standard DPA template reviewed by counsel and updated for GDPR Art 28 Q4 2025. DPAs executed with all active sub-processors (12 total). Sub-processor register maintained and current. Annual DPA review scheduled.",
  },
  {
    riskId: "PR-031",
    residualL: 1, residualI: 2, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: ROPA maintained in platform. 23 processing activities documented. Quarterly ROPA review scheduled. DPO owns ROPA completeness. Integration with data inventory in progress for automated ROPA updates.",
  },

  // ── Cybersecurity ─────────────────────────────────────────────────────────────
  {
    riskId: "PR-032",
    residualL: 3, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: security awareness training completed by 87% of staff (13% outstanding — escalated). Q1 2026 phishing simulation scheduled March 2026. Email gateway (Google Workspace) with enhanced phishing protection active. MFA enforced for all accounts.",
  },
  {
    riskId: "PR-033",
    residualL: 1, residualI: 4, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: EDR (CrowdStrike Falcon) deployed on all endpoints. Backup isolation tested — air-gapped backups confirmed clean Q4 2025. Incident response plan includes ransomware-specific playbook. Cyber insurance active ($5M coverage).",
  },
  {
    riskId: "PR-034",
    residualL: 2, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: CloudFront + AWS Shield Standard active. Auto-scaling tested under simulated load (2x peak). Traffic filtering rules updated Q4 2025. DDoS simulation planned Q2 2026. Advanced Shield evaluation underway.",
  },
  {
    riskId: "PR-035",
    residualL: 1, residualI: 4, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: least privilege enforced via IAM. Background checks completed for all employees with data access. Privileged access monitored via CloudTrail + Datadog anomaly detection. Offboarding checklist enforced — access revoked within 4h of termination.",
  },
  {
    riskId: "PR-036",
    residualL: 2, residualI: 2, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: mandatory security training covers common negligence scenarios. Guardrails enforced via automated config validation in CI/CD. Peer review required for all production changes. Security culture score improving — phishing click rate down from 8% to 3%.",
  },
  {
    riskId: "PR-037",
    residualL: 1, residualI: 4, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: Dependabot active with weekly dependency scanning. SBOM generated for each release. npm audit in CI/CD pipeline (0 critical/high issues as of Feb 2026). Code signing for releases in scope for Q3 2026.",
  },
  {
    riskId: "PR-038",
    residualL: 1, residualI: 4, progress: 70, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: WAF (AWS WAF) active with OWASP managed rules. Runtime protection via CrowdStrike. Threat intelligence feed integrated. Virtual patching capability via WAF rules. Defense in depth architecture reviewed.",
  },
  {
    riskId: "PR-039",
    residualL: 1, residualI: 4, progress: 85, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: Drizzle ORM used throughout — parameterized queries enforced by default. No raw SQL in application layer except admin scripts. DAST scanning (OWASP ZAP) in CI/CD. Last pen test (Oct 2025) found 0 SQL injection vulnerabilities.",
  },
  {
    riskId: "PR-040",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: MFA enforced for all user accounts. Session timeout at 8h idle. JWT with short expiry (15 min access tokens, 7d refresh). Authentication security review completed Nov 2025. No auth bypass vulnerabilities in last pen test.",
  },
  {
    riskId: "PR-041",
    residualL: 2, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: API security testing in CI/CD (OWASP API Security Top 10 checklist). API Gateway enforces auth on all routes. Rate limiting per tenant. Input validation at route layer. API documentation reviewed for sensitive data exposure.",
  },
  {
    riskId: "PR-042",
    residualL: 2, residualI: 2, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: MFA blocks credential stuffing effectively. Account lockout after 5 failed attempts. HaveIBeenPwned API integration for breach detection. Anomalous login alerting active. Bot detection via Cloudflare.",
  },
  {
    riskId: "PR-043",
    residualL: 2, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: CrowdStrike EDR on all corporate endpoints. MDM (Jamf) enforces encryption and remote wipe. Application whitelisting in evaluation. Monthly endpoint posture report reviewed by CISO.",
  },

  // ── Financial ────────────────────────────────────────────────────────────────
  {
    riskId: "PR-044",
    residualL: 1, residualI: 4, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: Chainalysis Sanctions API integrated for transaction screening. OFAC and EU consolidated list checks automated. Compliance officer review required for flagged transactions. Annual AML training completed by all relevant staff.",
  },
  {
    riskId: "PR-045",
    residualL: 1, residualI: 4, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop noted: AML/KYC program designed for current operations. KYC verification via Stripe Identity for marketplace subscribers. SAR filing procedure documented. External AML counsel engaged for guidance on evolving requirements.",
  },
  {
    riskId: "PR-046",
    residualL: 1, residualI: 3, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: activity monitoring via audit log for all privileged actions. Anomaly detection alerts on unusual access patterns. Verification procedures for DSAR automation use. Compliance record integrity protected via immutable audit trail.",
  },
  {
    riskId: "PR-047",
    residualL: 1, residualI: 3, progress: 65, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: high availability architecture (99.9% SLA target). Business continuity plan documented. Cyber insurance covers revenue loss from covered incidents. SLA credit mechanisms defined in client contracts.",
  },

  // ── Vendor ───────────────────────────────────────────────────────────────────
  {
    riskId: "PR-048",
    residualL: 1, residualI: 4, progress: 100, deadline: undefined,
    workshopNote: "Workshop confirmed: risk transferred via contractual protections (AWS shared responsibility model) and cyber insurance. AWS SOC 2 Type II and ISO 27001 certifications verified annually. Data encrypted at rest (AES-256) and in transit (TLS 1.3). Risk formally transferred.",
  },
  {
    riskId: "PR-049",
    residualL: 1, residualI: 3, progress: 70, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: 12 sub-processors listed in privacy notice. DPAs executed with all 12. Annual security assessment questionnaire sent to Tier 1 sub-processors (6 completed). Sub-processor change notification procedure active.",
  },
  {
    riskId: "PR-050",
    residualL: 2, residualI: 2, progress: 100, deadline: undefined,
    workshopNote: "Workshop confirmed: risk accepted. AWS lock-in acknowledged; architecture uses standard services (PostgreSQL via RDS, S3 standard API). Exit planning documented. Portable architecture maintained — estimated migration effort 6-9 months if required. Accepted by CEO.",
  },

  // ── Additional Operational & Compliance ──────────────────────────────────────
  {
    riskId: "PR-051",
    residualL: 1, residualI: 3, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: Datadog SIEM with CloudTrail, VPC flow logs, application logs ingested. Alert rules tuned Q4 2025. Log retention 12 months (hot) + 7 years (cold storage). Coverage audit completed Feb 2026 — 2 minor gaps identified, remediation in progress.",
  },
  {
    riskId: "PR-052",
    residualL: 1, residualI: 3, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: change management policy v2 in effect. All production changes require PR approval (2 reviewers). Emergency change procedure documented. Change calendar maintained. Peer review enforced via branch protection rules.",
  },
  {
    riskId: "PR-053",
    residualL: 2, residualI: 3, progress: 65, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: DMARC/DKIM/SPF configured. Executive awareness training completed. Payment verification callback procedure in place (no wire transfers without voice confirmation). Finance team simulation planned Q2 2026.",
  },
  {
    riskId: "PR-054",
    residualL: 1, residualI: 3, progress: 65, deadline: "2026-09-30",
    workshopNote: "Workshop confirmed: source code in private repositories with access controls. NDA signed by all employees and contractors. DLP controls on sensitive IP directories. IP assignment clauses in employment contracts. Repository access reviewed quarterly.",
  },
  {
    riskId: "PR-055",
    residualL: 2, residualI: 2, progress: 70, deadline: "2026-12-31",
    workshopNote: "Workshop noted: this is a product risk, not just internal. Platform features (maturity assessment, gap analysis) directly address client privacy maturity. Internal HALOGATE maturity score: 3.2/5. Target: 4.0 by end of 2026.",
  },
  {
    riskId: "PR-056",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: row-level security enforced on all tenant queries via orgProfileId. Automated isolation testing in CI/CD (integration test suite covers cross-tenant leakage). Last pen test confirmed no tenant isolation bypass. Critical priority for SOC 2.",
  },
  {
    riskId: "PR-057",
    residualL: 1, residualI: 2, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: certificate monitoring via Datadog with 30-day expiry alerts. Auto-renewal via AWS ACM for all CloudFront/ALB certificates. Manual certificate inventory completed Feb 2026 — all certificates current. Next expiry: June 2026 (internal tool cert).",
  },
  {
    riskId: "PR-058",
    residualL: 1, residualI: 4, progress: 100, deadline: undefined,
    workshopNote: "Workshop confirmed: no active regulatory investigations. Proactive compliance posture documented. Legal counsel (privacy specialist) on retainer. Regulatory relationship management assigned to DPO. Risk accepted at current level given compliance investment.",
  },
  {
    riskId: "PR-059",
    residualL: 2, residualI: 2, progress: 75, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: complaint handling SLA 10 business days. DSAR automation prevents most complaint escalations. 3 supervisory authority queries received in 2025 — all resolved without enforcement. Trend analysis reviewed monthly by DPO.",
  },
  {
    riskId: "PR-060",
    residualL: 1, residualI: 4, progress: 80, deadline: "2026-06-30",
    workshopNote: "Workshop confirmed: AWS KMS with automatic key rotation (annual). Key backup procedure documented and tested Q4 2025. HSM migration (CloudHSM) in progress for master keys. Recovery test: decryption of archived data confirmed successful. Key escrow scoped for Q2 2026.",
  },
];

async function main() {
  console.log("=== HALOGATE Risk Workshop — March 4, 2026 ===");
  console.log(`Updating ${updates.length} risk register entries...\n`);

  let updated = 0;
  let skipped = 0;

  for (const u of updates) {
    const residualScore = u.residualL * u.residualI;
    const residualLevelStr = residualLevel(residualScore);
    const nrd = nextReview(residualScore);
    const deadlineSql = u.deadline
      ? sql`${u.deadline}::timestamp`
      : sql`NULL`;

    // Determine status based on progress
    const newStatus =
      u.progress === 100
        ? sql`status` // keep existing (mitigated / assessed)
        : sql`'mitigating'::risk_status`;

    const result = await db.execute(sql`
      UPDATE privacy_risk_register SET
        residual_likelihood      = ${u.residualL},
        residual_impact          = ${u.residualI},
        residual_risk_score      = ${residualScore},
        residual_risk_level      = ${residualLevelStr},
        mitigation_progress      = ${u.progress},
        mitigation_deadline      = ${deadlineSql},
        last_reviewed_at         = ${WORKSHOP_DATE}::timestamptz,
        next_review_date         = ${nrd}::date,
        mitigation_plan          = COALESCE(mitigation_plan, '') || E'\n\n[Workshop 2026-03-04] ' || ${u.workshopNote},
        updated_at               = NOW()
      WHERE risk_id = ${u.riskId}
    `);

    const count = (result as any).rowCount ?? 0;
    if (count > 0) {
      console.log(
        `  ✓ ${u.riskId.padEnd(7)} residual ${String(residualScore).padStart(2)} (${residualLevelStr.padEnd(8)}) | progress ${String(u.progress).padStart(3)}% | next review ${nrd}`
      );
      updated++;
    } else {
      console.warn(`  ⚠ ${u.riskId} — row not found (skipped)`);
      skipped++;
    }
  }

  console.log(`\n=== Workshop complete ===`);
  console.log(`  Updated: ${updated}`);
  console.log(`  Skipped: ${skipped}`);

  // Print residual risk distribution summary
  const summary = await db.execute(sql`
    SELECT
      residual_risk_level,
      COUNT(*) as count,
      AVG(mitigation_progress)::int as avg_progress
    FROM privacy_risk_register
    WHERE last_reviewed_at IS NOT NULL
    GROUP BY residual_risk_level
    ORDER BY
      CASE residual_risk_level
        WHEN 'critical' THEN 1
        WHEN 'high'     THEN 2
        WHEN 'medium'   THEN 3
        WHEN 'low'      THEN 4
      END
  `);

  console.log("\n── Post-Workshop Residual Risk Distribution ──");
  for (const row of (summary as any).rows) {
    console.log(
      `  ${String(row.residual_risk_level).padEnd(10)} ${String(row.count).padStart(3)} risks | avg mitigation progress: ${row.avg_progress}%`
    );
  }

  process.exit(0);
}

main().catch((e) => {
  console.error("Workshop script failed:", e);
  process.exit(1);
});
