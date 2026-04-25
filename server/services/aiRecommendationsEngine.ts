/**
 * AI Recommendations Engine Service
 *
 * Generates actionable recommendations based on:
 * - Evidence items with status issues (missing/expired evidence)
 * - Audit findings with open statuses (unresolved findings)
 * - Vendors without DPAs (vendor risk)
 */

import { db } from "../db";
import { eq, ne, sql, and, notInArray } from "drizzle-orm";
import {
  evidenceItems,
  auditFindings,
  vendorRegistry,
  dataProcessingAgreements,
} from "@shared/schema";

export interface Recommendation {
  id: string;
  type: "critical" | "high" | "medium" | "low";
  category: string;
  title: string;
  description: string;
  rationale: string;
  impact: string;
  effort: "quick" | "medium" | "complex";
  estimatedTime: string;
  action: {
    label: string;
    url: string;
    method?: "navigate" | "api" | "modal";
    payload?: any;
  };
  dismissable: boolean;
  tags: string[];
  createdAt: Date;
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    totalImpactScore: number;
    priorityRecommendations: Recommendation[];
  };
  insights: {
    auditReadinessScore: number;
    riskAreas: string[];
    strengths: string[];
  };
}

export class AIRecommendationsEngine {
  async generateRecommendations(orgId: number): Promise<RecommendationResult> {
    const recommendations: Recommendation[] = [];
    const riskAreas: string[] = [];
    const strengths: string[] = [];

    const orgIdStr = String(orgId);

    const [missingEvidence, unresolvedFindings, vendorsWithoutDpa] = await Promise.all([
      this.getMissingEvidence(orgIdStr),
      this.getUnresolvedFindings(),
      this.getVendorsWithoutDpa(),
    ]);

    if (missingEvidence.length > 0) {
      riskAreas.push("Evidence collection gaps");

      const expiredCount = missingEvidence.filter((e) => e.status === "expired").length;
      const archivedCount = missingEvidence.filter((e) => e.status === "archived").length;

      if (expiredCount > 0) {
        recommendations.push({
          id: `evidence-expired-${Date.now()}`,
          type: "high",
          category: "evidence",
          title: `${expiredCount} Evidence Items Have Expired`,
          description: `You have ${expiredCount} evidence item(s) that have expired and need renewal to maintain compliance readiness.`,
          rationale: "Expired evidence can lead to audit findings and compliance gaps.",
          impact: "Audit readiness and compliance posture",
          effort: "medium",
          estimatedTime: "1-2 hours per item",
          action: {
            label: "Review Evidence",
            url: "/evidence-library",
            method: "navigate",
          },
          dismissable: true,
          tags: ["compliance", "evidence", "audit-readiness"],
          createdAt: new Date(),
        });
      }

      if (archivedCount > 0) {
        recommendations.push({
          id: `evidence-archived-${Date.now()}`,
          type: "medium",
          category: "evidence",
          title: `${archivedCount} Evidence Items Are Archived`,
          description: `You have ${archivedCount} archived evidence item(s). Consider whether these need to be replaced with current documentation.`,
          rationale: "Archived evidence may indicate documentation gaps.",
          impact: "Documentation completeness",
          effort: "quick",
          estimatedTime: "30 minutes",
          action: {
            label: "View Evidence Library",
            url: "/evidence-library",
            method: "navigate",
          },
          dismissable: true,
          tags: ["documentation", "evidence"],
          createdAt: new Date(),
        });
      }
    } else {
      strengths.push("Evidence collection up to date");
    }

    if (unresolvedFindings.length > 0) {
      riskAreas.push("Unresolved audit findings");

      const criticalFindings = unresolvedFindings.filter((f) => f.severity === "critical");
      const highFindings = unresolvedFindings.filter((f) => f.severity === "high");
      const inRemediationCount = unresolvedFindings.filter(
        (f) => f.status === "in_remediation",
      ).length;

      if (criticalFindings.length > 0) {
        recommendations.push({
          id: `findings-critical-${Date.now()}`,
          type: "critical",
          category: "audit",
          title: `${criticalFindings.length} Critical Audit Findings Require Immediate Attention`,
          description: `You have ${criticalFindings.length} critical audit finding(s) that must be addressed urgently to prevent significant compliance risk.`,
          rationale:
            "Critical findings indicate serious control failures that could result in regulatory penalties or data breaches.",
          impact: "Regulatory compliance and organizational risk",
          effort: "complex",
          estimatedTime: "Varies by finding",
          action: {
            label: "View Critical Findings",
            url: "/audit-findings?severity=critical",
            method: "navigate",
          },
          dismissable: false,
          tags: ["audit", "critical", "compliance", "urgent"],
          createdAt: new Date(),
        });
      }

      if (highFindings.length > 0) {
        recommendations.push({
          id: `findings-high-${Date.now()}`,
          type: "high",
          category: "audit",
          title: `${highFindings.length} High-Priority Audit Findings Pending`,
          description: `Address ${highFindings.length} high-priority finding(s) to improve compliance posture before your next audit.`,
          rationale: "High-priority findings should be resolved within defined SLA timelines.",
          impact: "Audit results and compliance score",
          effort: "medium",
          estimatedTime: "2-5 days per finding",
          action: {
            label: "View High-Priority Findings",
            url: "/audit-findings?severity=high",
            method: "navigate",
          },
          dismissable: true,
          tags: ["audit", "remediation", "compliance"],
          createdAt: new Date(),
        });
      }

      if (inRemediationCount > 0) {
        recommendations.push({
          id: `findings-in-progress-${Date.now()}`,
          type: "medium",
          category: "audit",
          title: `Track ${inRemediationCount} Findings Currently in Remediation`,
          description: `Monitor progress on ${inRemediationCount} finding(s) that are actively being remediated.`,
          rationale: "Regular tracking ensures remediation stays on schedule.",
          impact: "Remediation timeline adherence",
          effort: "quick",
          estimatedTime: "15 minutes",
          action: {
            label: "View Remediation Progress",
            url: "/audit-findings?status=in_remediation",
            method: "navigate",
          },
          dismissable: true,
          tags: ["audit", "tracking", "remediation"],
          createdAt: new Date(),
        });
      }
    } else {
      strengths.push("No outstanding audit findings");
    }

    if (vendorsWithoutDpa.length > 0) {
      riskAreas.push("Vendor data processing agreements");

      const highRiskVendors = vendorsWithoutDpa.filter(
        (v) => v.riskLevel === "high" || v.riskLevel === "critical",
      );

      if (highRiskVendors.length > 0) {
        recommendations.push({
          id: `vendor-dpa-critical-${Date.now()}`,
          type: "critical",
          category: "vendor",
          title: `${highRiskVendors.length} High-Risk Vendors Missing DPAs`,
          description: `${highRiskVendors.length} high/critical risk vendor(s) do not have signed Data Processing Agreements. This creates significant compliance exposure.`,
          rationale:
            "DPAs are legally required under GDPR and other privacy regulations for vendors processing personal data.",
          impact: "Regulatory compliance and data protection",
          effort: "medium",
          estimatedTime: "1-2 weeks per vendor",
          action: {
            label: "View Vendor Risk",
            url: "/vendor-management?filter=missing-dpa",
            method: "navigate",
          },
          dismissable: false,
          tags: ["vendor", "dpa", "gdpr", "critical"],
          createdAt: new Date(),
        });
      }

      const otherVendorsWithoutDpa = vendorsWithoutDpa.filter(
        (v) => v.riskLevel !== "high" && v.riskLevel !== "critical",
      );
      if (otherVendorsWithoutDpa.length > 0) {
        recommendations.push({
          id: `vendor-dpa-${Date.now()}`,
          type: "high",
          category: "vendor",
          title: `${otherVendorsWithoutDpa.length} Vendors Need Data Processing Agreements`,
          description: `Establish DPAs with ${otherVendorsWithoutDpa.length} vendor(s) to ensure data processing compliance.`,
          rationale: "All vendors processing personal data require documented agreements.",
          impact: "Vendor compliance coverage",
          effort: "medium",
          estimatedTime: "3-5 days per vendor",
          action: {
            label: "Manage Vendor DPAs",
            url: "/vendor-management",
            method: "navigate",
          },
          dismissable: true,
          tags: ["vendor", "dpa", "compliance"],
          createdAt: new Date(),
        });
      }
    } else {
      strengths.push("All vendors have DPAs in place");
    }

    if (recommendations.length === 0) {
      recommendations.push({
        id: `all-clear-${Date.now()}`,
        type: "low",
        category: "general",
        title: "Your Compliance Program is in Good Standing",
        description:
          "No critical issues detected. Continue monitoring and maintaining your current practices.",
        rationale: "Regular maintenance prevents compliance drift.",
        impact: "Continued compliance excellence",
        effort: "quick",
        estimatedTime: "Ongoing",
        action: {
          label: "View Dashboard",
          url: "/dashboard",
          method: "navigate",
        },
        dismissable: true,
        tags: ["maintenance", "best-practice"],
        createdAt: new Date(),
      });
    }

    const summary = {
      critical: recommendations.filter((r) => r.type === "critical").length,
      high: recommendations.filter((r) => r.type === "high").length,
      medium: recommendations.filter((r) => r.type === "medium").length,
      low: recommendations.filter((r) => r.type === "low").length,
      totalImpactScore: this.calculateImpactScore(recommendations),
      priorityRecommendations: recommendations
        .filter((r) => r.type === "critical" || r.type === "high")
        .slice(0, 5),
    };

    const auditReadinessScore = this.calculateAuditReadiness(
      missingEvidence.length,
      unresolvedFindings.length,
      vendorsWithoutDpa.length,
    );

    return {
      recommendations: recommendations.sort((a, b) => {
        const priority = { critical: 0, high: 1, medium: 2, low: 3 };
        return priority[a.type] - priority[b.type];
      }),
      summary,
      insights: {
        auditReadinessScore,
        riskAreas,
        strengths,
      },
    };
  }

  private async getMissingEvidence(orgIdStr: string) {
    const evidence = await db
      .select()
      .from(evidenceItems)
      .where(and(eq(evidenceItems.orgProfileId, orgIdStr), ne(evidenceItems.status, "active")));
    return evidence;
  }

  private async getUnresolvedFindings() {
    const closedStatuses = ["verified_closed", "risk_accepted"] as const;
    const findings = await db
      .select()
      .from(auditFindings)
      .where(notInArray(auditFindings.status, closedStatuses));
    return findings;
  }

  private async getVendorsWithoutDpa() {
    const vendorsWithDpa = db
      .select({ vendorId: dataProcessingAgreements.vendorId })
      .from(dataProcessingAgreements)
      .where(eq(dataProcessingAgreements.status, "signed"));

    const vendors = await db
      .select()
      .from(vendorRegistry)
      .where(
        and(
          eq(vendorRegistry.status, "approved"),
          sql`${vendorRegistry.id} NOT IN (${vendorsWithDpa})`,
        ),
      );
    return vendors;
  }

  private calculateImpactScore(recommendations: Recommendation[]): number {
    const weights = { critical: 25, high: 15, medium: 8, low: 3 };
    return recommendations.reduce((score, rec) => score + weights[rec.type], 0);
  }

  private calculateAuditReadiness(
    missingEvidenceCount: number,
    unresolvedFindingsCount: number,
    vendorsWithoutDpaCount: number,
  ): number {
    let score = 100;

    score -= missingEvidenceCount * 5;
    score -= unresolvedFindingsCount * 10;
    score -= vendorsWithoutDpaCount * 7;

    return Math.max(0, Math.min(100, score));
  }
}

export const aiRecommendationsEngine = new AIRecommendationsEngine();
