import type {
  SecurityAssessment,
  SecurityAssessmentDomain,
  SecurityAssessmentQuestion,
  SecurityAssessmentResponse,
} from "@shared/schema";
import { securityAssessments } from "@shared/schema";
import { db } from "../db";
import { eq, desc } from "drizzle-orm";

// Security Assessment Domains with Questions
export interface AssessmentDomainWithQuestions {
  id: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  weight: number;
  questions: AssessmentQuestion[];
}

export interface AssessmentQuestion {
  id: string;
  domainId: string;
  question: string;
  description: string;
  order: number;
  controlMapping: string[];
}

export interface AssessmentResponse {
  questionId: string;
  maturityLevel: "nascent" | "basic" | "developing" | "established" | "optimized";
  notes?: string;
}

export interface DomainScore {
  domainId: string;
  domainName: string;
  score: number;
  maturity: string;
  answeredCount: number;
  totalQuestions: number;
}

export interface AssessmentResult {
  id: string;
  orgProfileId: string;
  overallScore: number;
  posture: "nascent" | "developing" | "ready";
  domainScores: DomainScore[];
  recommendations: Recommendation[];
  completedAt: Date;
  expiresAt: Date;
  isOnboarding: boolean;
}

export interface Recommendation {
  priority: "high" | "medium" | "low";
  action: string;
  domain: string;
  controlIds?: string[];
}

// Maturity level to score mapping
const MATURITY_SCORES: Record<string, number> = {
  nascent: 0,
  basic: 25,
  developing: 50,
  established: 75,
  optimized: 100,
};

// Seed data for assessment domains and questions
const ASSESSMENT_DOMAINS: AssessmentDomainWithQuestions[] = [
  {
    id: "dom-iam",
    name: "Identity & Access Management",
    description: "Controls for user authentication, authorization, and access governance",
    icon: "KeyRound",
    order: 1,
    weight: 1,
    questions: [
      {
        id: "q-iam-1",
        domainId: "dom-iam",
        question: "Do you enforce multi-factor authentication (MFA) for all users?",
        description: "MFA adds a critical layer of security beyond passwords",
        order: 1,
        controlMapping: ["AC-1", "IA-2"],
      },
      {
        id: "q-iam-2",
        domainId: "dom-iam",
        question: "Do you have a formal process for provisioning and deprovisioning user access?",
        description: "Ensures access is granted appropriately and removed when no longer needed",
        order: 2,
        controlMapping: ["AC-2", "PS-4"],
      },
      {
        id: "q-iam-3",
        domainId: "dom-iam",
        question: "Do you conduct regular access reviews (at least quarterly)?",
        description: "Periodic review ensures appropriate access levels are maintained",
        order: 3,
        controlMapping: ["AC-2", "AC-6"],
      },
      {
        id: "q-iam-4",
        domainId: "dom-iam",
        question: "Do you use role-based access control (RBAC) or similar?",
        description: "Structured access based on job responsibilities",
        order: 4,
        controlMapping: ["AC-3", "AC-6"],
      },
      {
        id: "q-iam-5",
        domainId: "dom-iam",
        question: "Do you enforce password complexity and rotation policies?",
        description: "Strong password requirements with regular updates",
        order: 5,
        controlMapping: ["IA-5", "IA-6"],
      },
      {
        id: "q-iam-6",
        domainId: "dom-iam",
        question: "Do you have privileged access management (PAM) controls?",
        description: "Special controls for admin and elevated access accounts",
        order: 6,
        controlMapping: ["AC-6", "AC-17"],
      },
    ],
  },
  {
    id: "dom-asset",
    name: "Asset Inventory",
    description: "Tracking and management of hardware, software, and data assets",
    icon: "HardDrive",
    order: 2,
    weight: 1,
    questions: [
      {
        id: "q-asset-1",
        domainId: "dom-asset",
        question: "Do you maintain a complete inventory of IT assets?",
        description: "Hardware, software, and cloud resources documented and tracked",
        order: 1,
        controlMapping: ["CM-8", "PM-5"],
      },
      {
        id: "q-asset-2",
        domainId: "dom-asset",
        question: "Do you have a data classification scheme in place?",
        description: "Data categorized by sensitivity (public, internal, confidential, secret)",
        order: 2,
        controlMapping: ["RA-2", "SC-16"],
      },
      {
        id: "q-asset-3",
        domainId: "dom-asset",
        question: "Do you track data flows between systems and third parties?",
        description: "Understanding where data goes and who has access",
        order: 3,
        controlMapping: ["PM-5", "CA-3"],
      },
      {
        id: "q-asset-4",
        domainId: "dom-asset",
        question: "Do you maintain a software bill of materials (SBOM)?",
        description: "Tracking dependencies and components in your software",
        order: 4,
        controlMapping: ["CM-8", "SR-4"],
      },
      {
        id: "q-asset-5",
        domainId: "dom-asset",
        question: "Do you have automated asset discovery processes?",
        description: "Tools to identify new or unknown assets on your network",
        order: 5,
        controlMapping: ["CM-8", "RA-5"],
      },
    ],
  },
  {
    id: "dom-infra",
    name: "Infrastructure & Cloud Security",
    description: "Security of networks, cloud environments, and infrastructure",
    icon: "Cloud",
    order: 3,
    weight: 1,
    questions: [
      {
        id: "q-infra-1",
        domainId: "dom-infra",
        question: "Do you have network segmentation in place?",
        description: "Separating critical systems and limiting lateral movement",
        order: 1,
        controlMapping: ["SC-7", "AC-4"],
      },
      {
        id: "q-infra-2",
        domainId: "dom-infra",
        question: "Do you use a firewall and intrusion detection/prevention?",
        description: "Perimeter and internal network protection",
        order: 2,
        controlMapping: ["SC-7", "SI-4"],
      },
      {
        id: "q-infra-3",
        domainId: "dom-infra",
        question: "Do you have security configurations documented for cloud resources?",
        description: "Baseline security settings for cloud infrastructure",
        order: 3,
        controlMapping: ["CM-2", "CM-6"],
      },
      {
        id: "q-infra-4",
        domainId: "dom-infra",
        question: "Do you use infrastructure-as-code with security scanning?",
        description: "Automated infrastructure provisioning with security checks",
        order: 4,
        controlMapping: ["SA-10", "SA-11"],
      },
      {
        id: "q-infra-5",
        domainId: "dom-infra",
        question: "Do you have endpoint detection and response (EDR) on all endpoints?",
        description: "Advanced threat detection on workstations and servers",
        order: 5,
        controlMapping: ["SI-3", "SI-4"],
      },
      {
        id: "q-infra-6",
        domainId: "dom-infra",
        question: "Do you implement cloud security posture management (CSPM)?",
        description: "Continuous monitoring of cloud configuration compliance",
        order: 6,
        controlMapping: ["CM-6", "CA-7"],
      },
    ],
  },
  {
    id: "dom-app",
    name: "Application Security (SDLC)",
    description: "Secure development practices and application security testing",
    icon: "Code",
    order: 4,
    weight: 1,
    questions: [
      {
        id: "q-app-1",
        domainId: "dom-app",
        question: "Do you have a secure software development lifecycle (SSDLC)?",
        description: "Security integrated into development process",
        order: 1,
        controlMapping: ["SA-3", "SA-8"],
      },
      {
        id: "q-app-2",
        domainId: "dom-app",
        question: "Do you perform regular vulnerability scanning of applications?",
        description: "Automated scanning for known vulnerabilities",
        order: 2,
        controlMapping: ["RA-5", "SI-2"],
      },
      {
        id: "q-app-3",
        domainId: "dom-app",
        question: "Do you conduct code reviews with security considerations?",
        description: "Manual or automated code review for security issues",
        order: 3,
        controlMapping: ["SA-11", "SA-15"],
      },
      {
        id: "q-app-4",
        domainId: "dom-app",
        question: "Do you perform penetration testing at least annually?",
        description: "External security testing of applications and infrastructure",
        order: 4,
        controlMapping: ["CA-8", "RA-5"],
      },
      {
        id: "q-app-5",
        domainId: "dom-app",
        question: "Do you use static application security testing (SAST) in CI/CD?",
        description: "Automated security scanning in build pipelines",
        order: 5,
        controlMapping: ["SA-11", "SA-15"],
      },
      {
        id: "q-app-6",
        domainId: "dom-app",
        question: "Do you have a process for managing security in open-source dependencies?",
        description: "Tracking and patching vulnerabilities in third-party libraries",
        order: 6,
        controlMapping: ["SR-3", "SI-2"],
      },
    ],
  },
  {
    id: "dom-data",
    name: "Data Protection & Privacy",
    description: "Protection of data at rest, in transit, and privacy compliance",
    icon: "Lock",
    order: 5,
    weight: 1,
    questions: [
      {
        id: "q-data-1",
        domainId: "dom-data",
        question: "Do you encrypt sensitive data at rest?",
        description: "Database encryption, disk encryption for sensitive data",
        order: 1,
        controlMapping: ["SC-28", "SC-13"],
      },
      {
        id: "q-data-2",
        domainId: "dom-data",
        question: "Do you enforce encryption for data in transit (TLS/HTTPS)?",
        description: "All network communications encrypted",
        order: 2,
        controlMapping: ["SC-8", "SC-13"],
      },
      {
        id: "q-data-3",
        domainId: "dom-data",
        question: "Do you have a key management process?",
        description: "Secure handling of encryption keys with rotation policies",
        order: 3,
        controlMapping: ["SC-12", "SC-17"],
      },
      {
        id: "q-data-4",
        domainId: "dom-data",
        question: "Do you have data backup and recovery procedures?",
        description: "Regular backups with tested recovery processes",
        order: 4,
        controlMapping: ["CP-9", "CP-10"],
      },
      {
        id: "q-data-5",
        domainId: "dom-data",
        question: "Do you have data retention and deletion policies?",
        description: "Clear guidelines for how long data is kept and secure disposal",
        order: 5,
        controlMapping: ["SI-12", "MP-6"],
      },
      {
        id: "q-data-6",
        domainId: "dom-data",
        question: "Do you have a process to respond to data subject requests (DSARs)?",
        description: "Handling access, deletion, and portability requests",
        order: 6,
        controlMapping: ["IP-1", "IP-2"],
      },
      {
        id: "q-data-7",
        domainId: "dom-data",
        question: "Do you conduct data protection impact assessments (DPIAs)?",
        description: "Risk assessments for high-risk data processing activities",
        order: 7,
        controlMapping: ["RA-3", "PM-9"],
      },
    ],
  },
  {
    id: "dom-incident",
    name: "Incident Response & Monitoring",
    description: "Ability to detect, respond to, and recover from security incidents",
    icon: "AlertTriangle",
    order: 6,
    weight: 1,
    questions: [
      {
        id: "q-incident-1",
        domainId: "dom-incident",
        question: "Do you have a documented incident response plan?",
        description: "Written procedures for handling security incidents",
        order: 1,
        controlMapping: ["IR-1", "IR-8"],
      },
      {
        id: "q-incident-2",
        domainId: "dom-incident",
        question: "Do you have an incident response team or designated responders?",
        description: "Trained personnel ready to handle incidents",
        order: 2,
        controlMapping: ["IR-2", "IR-4"],
      },
      {
        id: "q-incident-3",
        domainId: "dom-incident",
        question: "Do you conduct incident response drills or tabletop exercises?",
        description: "Regular practice of incident response procedures",
        order: 3,
        controlMapping: ["IR-3", "CP-4"],
      },
      {
        id: "q-incident-4",
        domainId: "dom-incident",
        question: "Do you have centralized security logging and SIEM?",
        description: "Aggregated logs with alerting and analysis capabilities",
        order: 4,
        controlMapping: ["AU-6", "SI-4"],
      },
      {
        id: "q-incident-5",
        domainId: "dom-incident",
        question: "Do you have defined breach notification procedures?",
        description: "Clear process for notifying regulators and affected parties",
        order: 5,
        controlMapping: ["IR-6", "IR-7"],
      },
      {
        id: "q-incident-6",
        domainId: "dom-incident",
        question: "Do you perform post-incident reviews and lessons learned?",
        description: "Formal process to improve from security incidents",
        order: 6,
        controlMapping: ["IR-4", "IR-5"],
      },
    ],
  },
  {
    id: "dom-vendor",
    name: "Vendor & Third-Party Risk",
    description: "Third-party risk management and vendor security assessment",
    icon: "Building",
    order: 7,
    weight: 1,
    questions: [
      {
        id: "q-vendor-1",
        domainId: "dom-vendor",
        question: "Do you assess vendor security before onboarding?",
        description: "Security questionnaires, certifications, or audits for vendors",
        order: 1,
        controlMapping: ["SA-9", "SR-6"],
      },
      {
        id: "q-vendor-2",
        domainId: "dom-vendor",
        question: "Do you maintain a vendor inventory with risk ratings?",
        description: "Tracking vendors and their access to your data",
        order: 2,
        controlMapping: ["PM-17", "SA-9"],
      },
      {
        id: "q-vendor-3",
        domainId: "dom-vendor",
        question: "Do you have contractual security requirements for vendors?",
        description: "Data protection terms in vendor agreements",
        order: 3,
        controlMapping: ["SA-9", "PS-7"],
      },
      {
        id: "q-vendor-4",
        domainId: "dom-vendor",
        question: "Do you conduct ongoing monitoring of critical vendors?",
        description: "Periodic reassessment of vendor security posture",
        order: 4,
        controlMapping: ["CA-7", "SA-9"],
      },
      {
        id: "q-vendor-5",
        domainId: "dom-vendor",
        question: "Do you have vendor exit/offboarding procedures?",
        description: "Secure termination of vendor relationships and data return/deletion",
        order: 5,
        controlMapping: ["SA-9", "PS-4"],
      },
    ],
  },
  {
    id: "dom-governance",
    name: "Governance, Risk & Compliance",
    description: "Security policies, risk management, and compliance programs",
    icon: "GraduationCap",
    order: 8,
    weight: 1,
    questions: [
      {
        id: "q-gov-1",
        domainId: "dom-governance",
        question: "Do you have documented security policies?",
        description: "Written policies covering key security domains",
        order: 1,
        controlMapping: ["PL-1", "PM-1"],
      },
      {
        id: "q-gov-2",
        domainId: "dom-governance",
        question: "Do you provide security awareness training to all employees?",
        description: "Regular training on security best practices",
        order: 2,
        controlMapping: ["AT-2", "AT-3"],
      },
      {
        id: "q-gov-3",
        domainId: "dom-governance",
        question: "Do you have executive/board oversight of security?",
        description: "Security reporting to leadership",
        order: 3,
        controlMapping: ["PM-2", "PM-3"],
      },
      {
        id: "q-gov-4",
        domainId: "dom-governance",
        question: "Do you maintain a formal risk register?",
        description: "Documented risks with owners, ratings, and treatment plans",
        order: 4,
        controlMapping: ["RA-3", "PM-9"],
      },
      {
        id: "q-gov-5",
        domainId: "dom-governance",
        question: "Do you have a business continuity / disaster recovery plan?",
        description: "Documented plans for maintaining operations during disruptions",
        order: 5,
        controlMapping: ["CP-1", "CP-2"],
      },
      {
        id: "q-gov-6",
        domainId: "dom-governance",
        question: "Do you track compliance with applicable regulations?",
        description: "Mapping controls to regulatory requirements (GDPR, HIPAA, etc.)",
        order: 6,
        controlMapping: ["PM-8", "CA-2"],
      },
    ],
  },
  {
    id: "dom-physical",
    name: "Physical & Environmental Security",
    description: "Physical access controls and environmental protections",
    icon: "Building2",
    order: 9,
    weight: 0.5,
    questions: [
      {
        id: "q-phys-1",
        domainId: "dom-physical",
        question: "Do you have physical access controls to sensitive areas?",
        description: "Badge access, visitor management, security cameras",
        order: 1,
        controlMapping: ["PE-2", "PE-3"],
      },
      {
        id: "q-phys-2",
        domainId: "dom-physical",
        question: "Do you have secure disposal processes for hardware?",
        description: "Wiping or destroying storage media before disposal",
        order: 2,
        controlMapping: ["MP-6", "PE-16"],
      },
      {
        id: "q-phys-3",
        domainId: "dom-physical",
        question: "Do you have environmental controls in data centers/server rooms?",
        description: "Climate control, fire suppression, power backup",
        order: 3,
        controlMapping: ["PE-9", "PE-10"],
      },
    ],
  },
  {
    id: "dom-privacy",
    name: "Privacy Program Maturity",
    description: "Organizational privacy practices and regulatory readiness",
    icon: "Eye",
    order: 10,
    weight: 1,
    questions: [
      {
        id: "q-priv-1",
        domainId: "dom-privacy",
        question: "Do you have a designated privacy officer or responsible party?",
        description: "Clear ownership of privacy program within the organization",
        order: 1,
        controlMapping: ["PM-19", "AR-1"],
      },
      {
        id: "q-priv-2",
        domainId: "dom-privacy",
        question: "Do you maintain records of processing activities (ROPA)?",
        description: "Documented inventory of personal data processing",
        order: 2,
        controlMapping: ["PM-5", "DM-1"],
      },
      {
        id: "q-priv-3",
        domainId: "dom-privacy",
        question: "Do you have a privacy notice that meets regulatory requirements?",
        description: "Clear, accessible disclosure of data practices",
        order: 3,
        controlMapping: ["TR-1", "TR-2"],
      },
      {
        id: "q-priv-4",
        domainId: "dom-privacy",
        question: "Do you have mechanisms for obtaining and managing consent?",
        description: "Capturing, storing, and honoring user consent preferences",
        order: 4,
        controlMapping: ["IP-1", "UL-1"],
      },
      {
        id: "q-priv-5",
        domainId: "dom-privacy",
        question: "Do you have cross-border data transfer mechanisms in place?",
        description: "SCCs, adequacy decisions, or other lawful transfer mechanisms",
        order: 5,
        controlMapping: ["UL-2", "DM-3"],
      },
    ],
  },
];

export class SecurityAssessmentService {
  // Get all assessment domains with questions
  getDomains(): AssessmentDomainWithQuestions[] {
    return ASSESSMENT_DOMAINS;
  }

  // Get questions for a specific domain
  getDomainQuestions(domainId: string): AssessmentQuestion[] {
    const domain = ASSESSMENT_DOMAINS.find((d) => d.id === domainId);
    return domain?.questions || [];
  }

  // Get all questions flattened
  getAllQuestions(): AssessmentQuestion[] {
    return ASSESSMENT_DOMAINS.flatMap((d) => d.questions);
  }

  // Get total question count
  getTotalQuestionCount(): number {
    return ASSESSMENT_DOMAINS.reduce((sum, d) => sum + d.questions.length, 0);
  }

  // Calculate domain score from responses
  private calculateDomainScore(
    domain: AssessmentDomainWithQuestions,
    responses: AssessmentResponse[],
  ): DomainScore {
    const domainResponses = responses.filter((r) =>
      domain.questions.some((q) => q.id === r.questionId),
    );

    if (domainResponses.length === 0) {
      return {
        domainId: domain.id,
        domainName: domain.name,
        score: 0,
        maturity: "nascent",
        answeredCount: 0,
        totalQuestions: domain.questions.length,
      };
    }

    const totalScore = domainResponses.reduce(
      (sum, r) => sum + MATURITY_SCORES[r.maturityLevel],
      0,
    );
    const avgScore = Math.round(totalScore / domainResponses.length);

    // Determine maturity level from average
    let maturity = "nascent";
    if (avgScore >= 75) maturity = "optimized";
    else if (avgScore >= 50) maturity = "established";
    else if (avgScore >= 25) maturity = "developing";
    else if (avgScore > 0) maturity = "basic";

    return {
      domainId: domain.id,
      domainName: domain.name,
      score: avgScore,
      maturity,
      answeredCount: domainResponses.length,
      totalQuestions: domain.questions.length,
    };
  }

  // Calculate overall score from domain scores
  private calculateOverallScore(domainScores: DomainScore[]): number {
    const totalWeight = ASSESSMENT_DOMAINS.reduce((sum, d) => sum + d.weight, 0);
    const weightedSum = domainScores.reduce((sum, ds) => {
      const domain = ASSESSMENT_DOMAINS.find((d) => d.id === ds.domainId);
      return sum + ds.score * (domain?.weight || 1);
    }, 0);
    return Math.round(weightedSum / totalWeight);
  }

  // Determine security posture from overall score
  private determinePosture(score: number): "nascent" | "developing" | "ready" {
    if (score >= 60) return "ready";
    if (score >= 40) return "developing";
    return "nascent";
  }

  // Generate recommendations based on assessment
  private generateRecommendations(domainScores: DomainScore[]): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Sort domains by score (lowest first)
    const sortedDomains = [...domainScores].sort((a, b) => a.score - b.score);

    for (const ds of sortedDomains) {
      if (ds.score < 50) {
        recommendations.push({
          priority: ds.score < 25 ? "high" : "medium",
          action: this.getRecommendationForDomain(ds.domainId, ds.score),
          domain: ds.domainName,
        });
      }
    }

    // Add some general recommendations if score is low
    const avgScore = domainScores.reduce((sum, d) => sum + d.score, 0) / domainScores.length;
    if (avgScore < 50) {
      recommendations.push({
        priority: "high",
        action: "Consider engaging a security consultant for a comprehensive security review",
        domain: "Overall",
      });
    }

    return recommendations.slice(0, 5); // Return top 5 recommendations
  }

  private getRecommendationForDomain(domainId: string, score: number): string {
    const recommendations: Record<string, string> = {
      "dom-iam":
        score < 25
          ? "Implement multi-factor authentication immediately across all systems"
          : "Establish formal access review processes and RBAC policies",
      "dom-asset":
        score < 25
          ? "Create a comprehensive IT asset inventory as a foundation for security"
          : "Implement data classification and flow tracking",
      "dom-infra":
        score < 25
          ? "Deploy basic network segmentation and firewall protection"
          : "Document cloud security configurations and implement IaC scanning",
      "dom-app":
        score < 25
          ? "Establish a secure software development lifecycle (SSDLC)"
          : "Implement regular vulnerability scanning and code reviews",
      "dom-data":
        score < 25
          ? "Enable encryption for all sensitive data at rest and in transit"
          : "Formalize key management processes with rotation policies",
      "dom-incident":
        score < 25
          ? "Create a basic incident response plan and designate responders"
          : "Conduct regular incident response drills and tabletop exercises",
      "dom-vendor":
        score < 25
          ? "Establish vendor security assessment process before onboarding"
          : "Create vendor inventory with risk ratings and contractual requirements",
      "dom-governance":
        score < 25
          ? "Document core security policies and implement awareness training"
          : "Establish executive oversight and regular security reporting",
    };
    return recommendations[domainId] || "Review and improve security controls in this area";
  }

  private rowToResult(row: typeof securityAssessments.$inferSelect): AssessmentResult {
    return {
      id: row.id,
      orgProfileId: row.orgProfileId,
      overallScore: row.overallScore ?? 0,
      posture: (row.posture as "nascent" | "developing" | "ready") ?? "nascent",
      domainScores: (row.domainScores as DomainScore[]) ?? [],
      recommendations: (row.recommendations as Recommendation[]) ?? [],
      completedAt: row.completedAt ?? new Date(),
      expiresAt: row.expiresAt ?? new Date(),
      isOnboarding: row.isOnboarding ?? false,
    };
  }

  // Submit assessment and calculate results
  async submitAssessment(
    orgProfileId: string,
    responses: AssessmentResponse[],
    isOnboarding: boolean = false,
  ): Promise<AssessmentResult> {
    const domainScores = ASSESSMENT_DOMAINS.map((domain) =>
      this.calculateDomainScore(domain, responses),
    );
    const overallScore = this.calculateOverallScore(domainScores);
    const posture = this.determinePosture(overallScore);
    const recommendations = this.generateRecommendations(domainScores);

    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + 6);

    const [inserted] = await db
      .insert(securityAssessments)
      .values({
        orgProfileId,
        overallScore,
        posture,
        status: "completed",
        domainScores: domainScores as any,
        recommendations: recommendations as any,
        completedAt: now,
        expiresAt,
        isOnboarding,
      })
      .returning();

    return this.rowToResult(inserted);
  }

  // Get assessment by ID
  async getAssessment(id: string): Promise<AssessmentResult | undefined> {
    const [row] = await db
      .select()
      .from(securityAssessments)
      .where(eq(securityAssessments.id, id))
      .limit(1);
    return row ? this.rowToResult(row) : undefined;
  }

  // Get latest assessment for an organization
  async getLatestAssessment(orgProfileId: string): Promise<AssessmentResult | undefined> {
    const [row] = await db
      .select()
      .from(securityAssessments)
      .where(eq(securityAssessments.orgProfileId, orgProfileId))
      .orderBy(desc(securityAssessments.completedAt))
      .limit(1);
    return row ? this.rowToResult(row) : undefined;
  }

  // Get all assessments for an organization
  async getOrgAssessments(orgProfileId: string): Promise<AssessmentResult[]> {
    const rows = await db
      .select()
      .from(securityAssessments)
      .where(eq(securityAssessments.orgProfileId, orgProfileId))
      .orderBy(desc(securityAssessments.completedAt));
    return rows.map((row) => this.rowToResult(row));
  }

  // Check if assessment is needed (expired or none exists)
  async needsAssessment(orgProfileId: string): Promise<{ needed: boolean; reason?: string }> {
    const latest = await this.getLatestAssessment(orgProfileId);

    if (!latest) {
      return { needed: true, reason: "No security assessment on file" };
    }

    if (new Date(latest.expiresAt) < new Date()) {
      return { needed: true, reason: "Security assessment has expired (6+ months old)" };
    }

    return { needed: false };
  }

  // Generate default responses (for "Complete Later" with middle maturity)
  generateDefaultResponses(): AssessmentResponse[] {
    return this.getAllQuestions().map((q) => ({
      questionId: q.id,
      maturityLevel: "developing" as const, // Middle maturity as default
    }));
  }
}

// Singleton instance
export const securityAssessmentService = new SecurityAssessmentService();
