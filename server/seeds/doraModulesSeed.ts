import { db } from "../db";
import { logger } from "../logger";
import {
  doraIctThirdPartyRegister,
  doraIctIncidentReports,
  doraResilienceTestResults,
} from "@shared/schema-dora-modules";
import { sql, eq } from "drizzle-orm";

export async function seedDoraModulesData(orgProfileId: string): Promise<void> {
  try {
    const existing = await db
      .select({ count: sql<number>`count(*)` })
      .from(doraIctThirdPartyRegister)
      .where(eq(doraIctThirdPartyRegister.orgProfileId, orgProfileId));
    if (Number(existing[0]?.count) > 0) {
      logger.info(`[DORA Modules Seed] Data already exists for org ${orgProfileId}, skipping seed`);
      return;
    }

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sixMonthsFromNow = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
    const oneYearFromNow = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    const threeMonthsFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    await db.insert(doraIctThirdPartyRegister).values([
      {
        orgProfileId,
        providerName: "Amazon Web Services (AWS)",
        providerType: "cloud_infrastructure",
        contractReference: "AWS-ENT-2025-001",
        criticality: "critical",
        serviceDescription:
          "Primary cloud infrastructure provider hosting core banking and compliance systems. Multi-region deployment across EU data centers (Frankfurt, Ireland).",
        dataClassification: "confidential",
        riskAssessmentStatus: "completed",
        lastAuditDate: thirtyDaysAgo,
        nextAuditDate: sixMonthsFromNow,
        exitStrategy:
          "Multi-cloud failover to Azure with 72-hour RTO. Data portability plan tested quarterly. Terraform IaC enables rapid migration.",
        subcontractors:
          "AWS sub-processors listed in DPA Appendix C. Key: Akamai (CDN), Twilio (notifications).",
        concentrationRisk: true,
      },
      {
        orgProfileId,
        providerName: "Microsoft Azure",
        providerType: "cloud_infrastructure",
        contractReference: "MSFT-EA-2025-042",
        criticality: "important",
        serviceDescription:
          "Secondary cloud provider for disaster recovery, Azure AD integration, and Microsoft 365 enterprise suite. EU Data Boundary enabled.",
        dataClassification: "confidential",
        riskAssessmentStatus: "completed",
        lastAuditDate: sixtyDaysAgo,
        nextAuditDate: sixMonthsFromNow,
        exitStrategy:
          "Workloads portable via containerized deployment. DR failback to AWS within 48 hours.",
        subcontractors: "Microsoft sub-processors per Online Services DPA.",
        concentrationRisk: false,
      },
      {
        orgProfileId,
        providerName: "Cloudflare Inc.",
        providerType: "cybersecurity",
        contractReference: "CF-ENT-2025-108",
        criticality: "critical",
        serviceDescription:
          "DDoS protection, WAF, CDN, and Zero Trust network access. All traffic routed through EU-only data centers per GDPR configuration.",
        dataClassification: "internal",
        riskAssessmentStatus: "completed",
        lastAuditDate: thirtyDaysAgo,
        nextAuditDate: threeMonthsFromNow,
        exitStrategy:
          "Alternative WAF/CDN via AWS CloudFront + AWS Shield Advanced. DNS failover automated.",
        subcontractors: "None - all services delivered directly by Cloudflare.",
        concentrationRisk: false,
      },
      {
        orgProfileId,
        providerName: "Chainalysis Inc.",
        providerType: "data_analytics",
        contractReference: "CHA-2025-REG-055",
        criticality: "important",
        serviceDescription:
          "Blockchain analytics and transaction monitoring for AML/CFT compliance. Real-time screening of crypto transactions against sanctions lists.",
        dataClassification: "confidential",
        riskAssessmentStatus: "in_progress",
        lastAuditDate: ninetyDaysAgo,
        nextAuditDate: threeMonthsFromNow,
        exitStrategy:
          "Alternative providers evaluated: Elliptic, TRM Labs. Migration timeline: 6-8 weeks with parallel running period.",
        subcontractors:
          "Chainalysis uses proprietary data sources. No material sub-processors identified.",
        concentrationRisk: false,
      },
      {
        orgProfileId,
        providerName: "Datadog Inc.",
        providerType: "data_analytics",
        contractReference: "DD-ENT-2025-073",
        criticality: "non-critical",
        serviceDescription:
          "Infrastructure monitoring, APM, log management, and security monitoring. EU data residency configured for all telemetry data.",
        dataClassification: "internal",
        riskAssessmentStatus: "pending",
        lastAuditDate: ninetyDaysAgo,
        nextAuditDate: sixMonthsFromNow,
        exitStrategy:
          "Open-source alternatives available: Grafana + Prometheus stack. Migration effort estimated at 4 weeks.",
        subcontractors: "Datadog sub-processors listed in DPA Schedule 3.",
        concentrationRisk: false,
      },
      {
        orgProfileId,
        providerName: "PagerDuty Inc.",
        providerType: "payment_processing",
        contractReference: "PD-2025-OPS-019",
        criticality: "non-critical",
        serviceDescription:
          "Incident management and on-call scheduling platform. Integrated with monitoring stack for automated alerting and escalation workflows.",
        dataClassification: "public",
        riskAssessmentStatus: "overdue",
        lastAuditDate: ninetyDaysAgo,
        nextAuditDate: thirtyDaysAgo,
        exitStrategy:
          "Alternative: Opsgenie or open-source incident management. Low switching cost, 2-week migration.",
        subcontractors: "PagerDuty uses AWS for hosting. Sub-processor list in DPA.",
        concentrationRisk: false,
      },
    ]);

    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const twentyDaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
    const fortyFiveDaysAgo = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

    await db.insert(doraIctIncidentReports).values([
      {
        orgProfileId,
        incidentReference: "DORA-INC-2026-001",
        incidentType: "cyber_attack",
        classification: "major",
        detectedAt: fortyFiveDaysAgo,
        reportedAt: fortyFiveDaysAgo,
        resolvedAt: new Date(fortyFiveDaysAgo.getTime() + 48 * 60 * 60 * 1000),
        impactAssessment:
          "Targeted phishing campaign against finance team. 3 credential sets compromised. No customer data exposure confirmed after forensic analysis.",
        affectedServices: "Email system, internal finance portal, VPN access",
        rootCause:
          "Sophisticated spear-phishing email bypassed email security filters. Social engineering exploited pending invoice approval workflow.",
        remediationActions:
          "Forced password reset for all finance users. Deployed advanced email security filters. Conducted emergency phishing awareness training. Implemented hardware security keys for finance team.",
        ncaNotified: true,
        ncaNotificationDate: fortyFiveDaysAgo,
        status: "resolved",
      },
      {
        orgProfileId,
        incidentReference: "DORA-INC-2026-002",
        incidentType: "system_failure",
        classification: "significant",
        detectedAt: twentyDaysAgo,
        reportedAt: twentyDaysAgo,
        resolvedAt: new Date(twentyDaysAgo.getTime() + 6 * 60 * 60 * 1000),
        impactAssessment:
          "Database cluster failover caused 45-minute service degradation. Transaction processing delayed but no data loss. 1,200 users affected.",
        affectedServices: "Transaction processing, API gateway, mobile application",
        rootCause:
          "Automated database maintenance window coincided with unexpected traffic spike. Failover mechanism triggered but secondary node had stale configuration.",
        remediationActions:
          "Updated failover configuration. Implemented pre-maintenance health checks. Added capacity buffer for maintenance windows. Updated runbook.",
        ncaNotified: false,
        status: "resolved",
      },
      {
        orgProfileId,
        incidentReference: "DORA-INC-2026-003",
        incidentType: "data_breach",
        classification: "major",
        detectedAt: fiveDaysAgo,
        reportedAt: fiveDaysAgo,
        impactAssessment:
          "Potential unauthorized access to customer KYC documents via misconfigured S3 bucket. Scope under investigation. Estimated 500 records potentially exposed.",
        affectedServices: "Document storage service, KYC verification portal",
        rootCause:
          "Infrastructure-as-code change inadvertently modified bucket ACL during deployment. Change review process did not catch the misconfiguration.",
        remediationActions:
          "Bucket access immediately restricted. Full access log audit in progress. Affected customers being identified for notification. IaC review process enhanced.",
        ncaNotified: true,
        ncaNotificationDate: fiveDaysAgo,
        status: "open",
      },
      {
        orgProfileId,
        incidentReference: "DORA-INC-2026-004",
        incidentType: "third_party_disruption",
        classification: "minor",
        detectedAt: twoDaysAgo,
        reportedAt: twoDaysAgo,
        impactAssessment:
          "Third-party payment processor experienced intermittent API failures. 12% of outbound payments delayed by up to 2 hours. No financial loss.",
        affectedServices: "Payment processing, settlement engine",
        rootCause:
          "Under investigation - payment processor reported internal infrastructure issue affecting EU region.",
        ncaNotified: false,
        status: "open",
      },
      {
        orgProfileId,
        incidentReference: "DORA-INC-2026-005",
        incidentType: "cyber_attack",
        classification: "significant",
        detectedAt: sevenDaysAgo,
        reportedAt: sevenDaysAgo,
        impactAssessment:
          "DDoS attack on public API endpoints. Attack mitigated by Cloudflare within 15 minutes. Peak traffic 45Gbps. No service disruption to authenticated users.",
        affectedServices: "Public API, marketing website, developer portal",
        rootCause:
          "Under investigation - attack originated from botnet. Pattern suggests targeted attack rather than opportunistic scanning.",
        remediationActions:
          "Enhanced rate limiting rules deployed. Additional Cloudflare rules configured. Threat intelligence report requested from Cloudflare.",
        ncaNotified: true,
        ncaNotificationDate: sevenDaysAgo,
        status: "under_investigation",
      },
    ]);

    const fortyDaysAgo = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000);

    await db.insert(doraResilienceTestResults).values([
      {
        orgProfileId,
        testName: "Annual TLPT - Core Banking Infrastructure",
        testType: "threat_led_penetration",
        scope:
          "Core banking systems, payment processing infrastructure, customer-facing APIs, internal admin portals",
        testDate: thirtyDaysAgo,
        nextTestDate: oneYearFromNow,
        result: "passed_with_findings",
        findings:
          "3 medium-severity findings: 1) Insufficient session timeout on admin portal (4hr vs 30min requirement). 2) API rate limiting bypass via header manipulation. 3) Outdated TLS cipher suite on internal service mesh.",
        remediationPlan:
          "1) Reduce admin session timeout to 30 minutes. 2) Implement header validation middleware. 3) Update TLS configuration across service mesh. All items assigned to engineering team.",
        remediationDeadline: threeMonthsFromNow,
        tester: "NCC Group (External - CREST certified)",
        tlptCompliant: true,
      },
      {
        orgProfileId,
        testName: "Q4 Vulnerability Assessment - Full Stack",
        testType: "vulnerability_scan",
        scope:
          "All production servers, containers, network devices, and cloud configurations across AWS and Azure",
        testDate: fourteenDaysAgo,
        nextTestDate: threeMonthsFromNow,
        result: "passed_with_findings",
        findings:
          "12 low-severity CVEs in non-production dependencies. 2 medium-severity findings in container base images. No critical or high-severity vulnerabilities.",
        remediationPlan:
          "Update affected container base images in next sprint. Low-severity CVEs scheduled for quarterly dependency update cycle.",
        remediationDeadline: sixMonthsFromNow,
        tester: "Internal Security Team",
        tlptCompliant: false,
      },
      {
        orgProfileId,
        testName: "Red Team Exercise - Social Engineering",
        testType: "red_team",
        scope:
          "Physical security, employee awareness, phishing resilience, pretexting attacks against support and engineering teams",
        testDate: sixtyDaysAgo,
        nextTestDate: sixMonthsFromNow,
        result: "failed",
        findings:
          "Red team successfully obtained VPN credentials via pretexting call to helpdesk. 2 of 15 targeted employees clicked simulated phishing links. Physical tailgating successful at 1 of 3 office locations.",
        remediationPlan:
          "1) Implement callback verification for credential reset requests. 2) Enhanced phishing training with quarterly simulations. 3) Install turnstile access control at vulnerable office. 4) Update helpdesk authentication procedures.",
        remediationDeadline: threeMonthsFromNow,
        tester: "CrowdStrike Services (External)",
        tlptCompliant: true,
      },
      {
        orgProfileId,
        testName: "Ransomware Tabletop Exercise",
        testType: "tabletop_exercise",
        scope:
          "Incident response team, executive leadership, legal counsel, communications team. Scenario: ransomware attack encrypting production databases.",
        testDate: fortyDaysAgo,
        nextTestDate: sixMonthsFromNow,
        result: "passed",
        findings:
          "Response team demonstrated effective coordination. Recovery time objective met. Communication plan executed within acceptable timeframes. Minor gap in third-party notification procedures identified.",
        remediationPlan:
          "Update third-party notification checklist. Add automated notification triggers to incident management platform.",
        remediationDeadline: threeMonthsFromNow,
        tester: "Internal CISO Office",
        tlptCompliant: false,
      },
      {
        orgProfileId,
        testName: "Cloud Failover Scenario Test",
        testType: "scenario_based",
        scope:
          "AWS to Azure failover for critical services. Tests RTO/RPO targets, data consistency, and service continuity during provider outage.",
        testDate: ninetyDaysAgo,
        nextTestDate: threeMonthsFromNow,
        result: "passed_with_findings",
        findings:
          "Failover completed within RTO target (4 hours actual vs 6 hours target). RPO met with 0 data loss. DNS propagation delay caused 12-minute gap in monitoring. 2 non-critical services required manual intervention.",
        remediationPlan:
          "Automate DNS failover for monitoring endpoints. Add non-critical services to automated failover orchestration.",
        remediationDeadline: sixMonthsFromNow,
        tester: "Internal DevOps & SRE Team",
        tlptCompliant: false,
      },
      {
        orgProfileId,
        testName: "API Security Penetration Test",
        testType: "threat_led_penetration",
        scope:
          "All public and partner-facing REST and GraphQL APIs including authentication, authorization, and data validation",
        testDate: fourteenDaysAgo,
        nextTestDate: sixMonthsFromNow,
        result: "passed",
        findings:
          "No critical or high-severity findings. 1 low-severity information disclosure via verbose error messages in staging API (not production). Authentication and authorization controls robust.",
        remediationPlan:
          "Sanitize error messages in staging environment to match production configuration.",
        remediationDeadline: threeMonthsFromNow,
        tester: "Synack (External - Red Team Platform)",
        tlptCompliant: true,
      },
      {
        orgProfileId,
        testName: "Third-Party Supply Chain Attack Simulation",
        testType: "tabletop_exercise",
        scope:
          "Scenario: Critical ICT third-party provider compromised (SolarWinds-style attack). Tests detection capability, containment procedures, and regulatory notification.",
        testDate: sixtyDaysAgo,
        nextTestDate: oneYearFromNow,
        result: "passed_with_findings",
        findings:
          "Detection timeline exceeded target by 2 hours. Containment procedures effective once activated. Regulatory notification process well-documented but needs faster escalation path to legal team.",
        remediationPlan:
          "Implement automated IOC scanning for third-party software updates. Establish direct communication channel between SOC and legal for regulatory notifications.",
        remediationDeadline: threeMonthsFromNow,
        tester: "Internal Security Operations Center",
        tlptCompliant: false,
      },
      {
        orgProfileId,
        testName: "Insider Threat Red Team Exercise",
        testType: "red_team",
        scope:
          "Simulated malicious insider with standard employee access. Tests data exfiltration controls, DLP effectiveness, and monitoring alerting capabilities.",
        testDate: sevenDaysAgo,
        nextTestDate: sixMonthsFromNow,
        result: "in_progress",
        findings:
          "Testing in progress. Preliminary results indicate DLP controls detected 85% of simulated exfiltration attempts. USB blocking effective. Cloud storage upload controls need strengthening.",
        tester: "Mandiant (External - Google Cloud Security)",
        tlptCompliant: true,
      },
    ]);

    logger.info(
      "[DORA Modules Seed] Successfully seeded DORA compliance module data: 6 third-party providers, 5 incident reports, 8 resilience test results",
    );
  } catch (error) {
    logger.error("[DORA Modules Seed] Error seeding DORA modules data:", error);
  }
}
