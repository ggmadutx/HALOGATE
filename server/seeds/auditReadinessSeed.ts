import { db } from "../db";
import { sql } from "drizzle-orm";
import {
  incidents,
  auditFindings,
  accessReviewCampaigns,
  accessReviewCertifications,
  bcdrPlans,
  bcdrTests,
  changeRequests,
  documentVersions,
  chainEvidence,
  managementReviews,
  competenceMatrix,
  internalAuditPlans,
  trainingAssignments,
} from "@shared/schema";
import {
  ismsRoleDescriptions,
  orgChartArtifacts,
  backgroundChecks,
} from "@shared/schema-audit-readiness";
import { riskRegister, trainingCompletions } from "@shared/schema-certification-gaps";
import { logger } from "../logger";

const ORG_ID = "acce89a8-ef4e-461c-8b6a-c0d86e4b1aca";
const CEO_USER_ID = "48701833";
const CEO_NAME = "Geoffrey Madu Jr.";

function daysAgo(d: number): Date {
  return new Date(Date.now() - d * 86400000);
}

function daysFromNow(d: number): Date {
  return new Date(Date.now() + d * 86400000);
}

function padIdx(i: number): string {
  return String(i).padStart(3, "0");
}

function dateStr(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day);
}

async function seedIsmsRoleDescriptions() {
  const roles = [
    {
      id: "seed-audit-role-001",
      orgProfileId: ORG_ID,
      roleTitle: "Chief Executive Officer",
      roleCode: "CEO",
      department: "Executive",
      reportsTo: null,
      securityResponsibilities: [
        "Ultimate accountability for ISMS effectiveness",
        "Ensure adequate resources for information security",
        "Approve information security policy and objectives",
        "Champion security culture across the organization",
      ],
      authorities: [
        "Final approval authority for ISMS scope and policy",
        "Budget allocation for security initiatives",
        "Executive override for emergency security decisions",
      ],
      competenceRequirements: [
        "Executive leadership experience",
        "Understanding of information security governance",
        "Strategic risk management capability",
      ],
      accountabilities: [
        "ISMS performance to the board",
        "Regulatory compliance posture",
        "Security investment ROI",
      ],
      isoClauseRefs: ["5.1", "5.2", "5.3"],
      soc2Criteria: ["CC1.1", "CC1.2"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-002",
      orgProfileId: ORG_ID,
      roleTitle: "Chief Information Security Officer",
      roleCode: "CISO",
      department: "Information Security",
      reportsTo: "CEO",
      securityResponsibilities: [
        "Develop and maintain the ISMS",
        "Manage information security risk assessments",
        "Oversee security incident response program",
        "Ensure compliance with ISO 27001 and SOC 2 requirements",
        "Report security posture to executive leadership",
      ],
      authorities: [
        "Approve security control implementations",
        "Authorize security incident escalations",
        "Mandate security training requirements",
        "Direct security architecture decisions",
      ],
      competenceRequirements: [
        "CISSP or CISM certification",
        "ISO 27001 Lead Implementer certification",
        "5+ years information security management",
        "Risk assessment and treatment methodology expertise",
      ],
      accountabilities: [
        "ISMS continual improvement",
        "Security control effectiveness",
        "Incident response readiness",
        "Audit finding remediation",
      ],
      isoClauseRefs: ["A.5.1", "A.5.2", "A.5.3", "A.5.24", "A.6.3", "A.7.1", "A.8.1"],
      soc2Criteria: ["CC1.4", "CC6.1", "CC6.6", "CC7.1", "CC7.2"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-003",
      orgProfileId: ORG_ID,
      roleTitle: "Data Protection Officer",
      roleCode: "DPO",
      department: "Legal & Compliance",
      reportsTo: "CEO",
      securityResponsibilities: [
        "Monitor compliance with GDPR and data protection laws",
        "Advise on data protection impact assessments",
        "Act as contact point for supervisory authorities",
        "Manage data subject rights requests",
      ],
      authorities: [
        "Halt data processing activities that violate privacy laws",
        "Direct access to executive management on privacy matters",
        "Independent reporting line to board on data protection",
      ],
      competenceRequirements: [
        "CDPSE or CIPP/E certification",
        "Expert knowledge of GDPR and data protection law",
        "ISO 27701 privacy information management",
      ],
      accountabilities: [
        "Data protection compliance posture",
        "DSAR response timeliness",
        "Privacy impact assessment quality",
      ],
      isoClauseRefs: ["A.5.34", "A.5.35", "A.5.36"],
      soc2Criteria: ["CC2.1", "P1.1", "P6.1"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-004",
      orgProfileId: ORG_ID,
      roleTitle: "Compliance Officer",
      roleCode: "CO",
      department: "Compliance",
      reportsTo: "CEO",
      securityResponsibilities: [
        "Monitor regulatory compliance across all frameworks",
        "Maintain compliance calendar and deadlines",
        "Coordinate external audit activities",
        "Track and report compliance metrics",
      ],
      authorities: [
        "Mandate compliance training for staff",
        "Escalate compliance gaps to executive management",
        "Approve compliance-related policy changes",
      ],
      competenceRequirements: [
        "ISO 27001 Lead Auditor certification",
        "Knowledge of SOC 2, MiCA, DORA frameworks",
        "Regulatory compliance experience in fintech",
      ],
      accountabilities: [
        "Regulatory compliance status reporting",
        "Audit readiness maintenance",
        "Compliance framework gap analysis",
      ],
      isoClauseRefs: ["4.2", "9.1", "9.2", "9.3", "10.1", "10.2"],
      soc2Criteria: ["CC2.1", "CC4.1", "CC4.2"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-005",
      orgProfileId: ORG_ID,
      roleTitle: "IT Infrastructure Manager",
      roleCode: "ITIM",
      department: "IT Operations",
      reportsTo: "CISO",
      securityResponsibilities: [
        "Manage technical security controls and infrastructure",
        "Administer access control systems and IAM",
        "Maintain network security and monitoring",
        "Manage vulnerability scanning and patching",
        "Administer backup and disaster recovery systems",
      ],
      authorities: [
        "Approve infrastructure change requests",
        "Grant and revoke system access",
        "Execute emergency patching procedures",
      ],
      competenceRequirements: [
        "Cloud security certifications (AWS/Azure/GCP)",
        "Network security and firewall management",
        "Infrastructure as Code expertise",
      ],
      accountabilities: [
        "System availability and uptime SLAs",
        "Vulnerability remediation timelines",
        "Backup integrity and recovery testing",
      ],
      isoClauseRefs: ["A.8.1", "A.8.2", "A.8.5", "A.8.9", "A.8.15", "A.8.20"],
      soc2Criteria: ["CC6.1", "CC6.2", "CC6.3", "CC6.6", "CC6.7"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-006",
      orgProfileId: ORG_ID,
      roleTitle: "Software Engineering Lead",
      roleCode: "SEL",
      department: "Engineering",
      reportsTo: "CISO",
      securityResponsibilities: [
        "Implement secure software development lifecycle (SSDLC)",
        "Conduct code reviews for security vulnerabilities",
        "Manage application security testing (SAST/DAST)",
        "Ensure secure coding standards compliance",
      ],
      authorities: [
        "Block deployments with critical security findings",
        "Define and enforce coding standards",
        "Approve third-party library usage",
      ],
      competenceRequirements: [
        "OWASP Top 10 expertise",
        "Secure coding practices",
        "Application security testing tools proficiency",
      ],
      accountabilities: [
        "Application security posture",
        "Secure development practice adoption",
        "Vulnerability density in codebase",
      ],
      isoClauseRefs: ["A.8.25", "A.8.26", "A.8.27", "A.8.28"],
      soc2Criteria: ["CC8.1", "CC7.1"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-007",
      orgProfileId: ORG_ID,
      roleTitle: "HR Manager",
      roleCode: "HRM",
      department: "Human Resources",
      reportsTo: "CEO",
      securityResponsibilities: [
        "Manage personnel security screening and background checks",
        "Coordinate security awareness training programs",
        "Ensure employment contract security clauses",
        "Manage employee onboarding/offboarding security procedures",
      ],
      authorities: [
        "Mandate background checks for all new hires",
        "Enforce training completion requirements",
        "Initiate disciplinary procedures for security violations",
      ],
      competenceRequirements: [
        "HR management certification",
        "Understanding of personnel security requirements",
        "Security awareness training program management",
      ],
      accountabilities: [
        "Employee screening completion rates",
        "Training completion metrics",
        "Onboarding/offboarding process compliance",
      ],
      isoClauseRefs: ["A.6.1", "A.6.2", "A.6.3", "A.6.4", "A.6.5", "A.6.6"],
      soc2Criteria: ["CC1.4", "CC1.5"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
    {
      id: "seed-audit-role-008",
      orgProfileId: ORG_ID,
      roleTitle: "Risk & Audit Manager",
      roleCode: "RAM",
      department: "Risk Management",
      reportsTo: "CISO",
      securityResponsibilities: [
        "Manage information security risk assessment program",
        "Plan and execute internal audit program",
        "Maintain risk register and treatment plans",
        "Monitor CAPA effectiveness",
      ],
      authorities: [
        "Define risk assessment methodology",
        "Schedule and scope internal audits",
        "Raise nonconformity reports",
        "Recommend risk treatment options",
      ],
      competenceRequirements: [
        "ISO 27001 Lead Auditor certification",
        "Risk assessment methodology (ISO 27005)",
        "Internal audit program management experience",
      ],
      accountabilities: [
        "Risk assessment timeliness and quality",
        "Internal audit program coverage",
        "CAPA closure rates",
      ],
      isoClauseRefs: ["6.1", "6.1.2", "6.1.3", "9.2", "10.1", "10.2"],
      soc2Criteria: ["CC3.1", "CC3.2", "CC3.3", "CC4.1"],
      status: "active",
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
    },
  ];

  for (const r of roles) {
    await db.insert(ismsRoleDescriptions).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${roles.length} ISMS role descriptions`);
}

async function seedOrgChartArtifacts() {
  const charts = [
    {
      id: "seed-audit-chart-001",
      orgProfileId: ORG_ID,
      title: "Halogate Security Governance Structure",
      chartType: "security_governance",
      version: "2.0",
      description:
        "Security governance organizational chart showing reporting lines for ISMS roles per ISO 27001 Clause 5.3",
      chartData: {
        role: "CEO",
        name: CEO_NAME,
        children: [
          {
            role: "CISO",
            name: "Chief Information Security Officer",
            children: [
              {
                role: "IT Infrastructure Manager",
                name: "IT Infrastructure Manager",
                children: [],
              },
              {
                role: "Software Engineering Lead",
                name: "Software Engineering Lead",
                children: [],
              },
              { role: "Risk & Audit Manager", name: "Risk & Audit Manager", children: [] },
            ],
          },
          { role: "DPO", name: "Data Protection Officer", children: [] },
          { role: "Compliance Officer", name: "Compliance Officer", children: [] },
          { role: "HR Manager", name: "HR Manager", children: [] },
        ],
      },
      effectiveDate: daysAgo(180),
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
      status: "current",
      supersededBy: null,
    },
    {
      id: "seed-audit-chart-002",
      orgProfileId: ORG_ID,
      title: "Halogate Corporate Structure",
      chartType: "corporate",
      version: "2.0",
      description: "Full corporate organizational chart for Halogate Inc.",
      chartData: {
        role: "CEO",
        name: CEO_NAME,
        children: [
          {
            role: "CISO",
            name: "Chief Information Security Officer",
            children: [
              {
                role: "IT Infrastructure Manager",
                name: "IT Infrastructure Manager",
                children: [],
              },
              {
                role: "Software Engineering Lead",
                name: "Software Engineering Lead",
                children: [],
              },
              { role: "Risk & Audit Manager", name: "Risk & Audit Manager", children: [] },
            ],
          },
          { role: "DPO", name: "Data Protection Officer", children: [] },
          { role: "Compliance Officer", name: "Compliance Officer", children: [] },
          { role: "HR Manager", name: "HR Manager", children: [] },
          {
            role: "CFO",
            name: "Chief Financial Officer",
            children: [{ role: "Finance Manager", name: "Finance Manager", children: [] }],
          },
          {
            role: "COO",
            name: "Chief Operating Officer",
            children: [
              { role: "Operations Manager", name: "Operations Manager", children: [] },
              { role: "Customer Success", name: "Customer Success Lead", children: [] },
            ],
          },
        ],
      },
      effectiveDate: daysAgo(180),
      approvedBy: CEO_USER_ID,
      approvedAt: daysAgo(180),
      status: "current",
      supersededBy: null,
    },
  ];

  for (const c of charts) {
    await db.insert(orgChartArtifacts).values(c).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${charts.length} org chart artifacts`);
}

async function seedBackgroundChecks() {
  const staff = [
    { name: CEO_NAME, role: "CEO", userId: CEO_USER_ID, type: "pre_employment" as const },
    { name: "CISO", role: "CISO", userId: "seed-user-ciso", type: "pre_employment" as const },
    {
      name: "DPO",
      role: "Data Protection Officer",
      userId: "seed-user-dpo",
      type: "pre_employment" as const,
    },
    {
      name: "Compliance Officer",
      role: "Compliance Officer",
      userId: "seed-user-co",
      type: "annual" as const,
    },
    {
      name: "IT Infrastructure Manager",
      role: "IT Infrastructure Manager",
      userId: "seed-user-itim",
      type: "pre_employment" as const,
    },
    {
      name: "Software Engineering Lead",
      role: "Software Engineering Lead",
      userId: "seed-user-sel",
      type: "pre_employment" as const,
    },
    { name: "HR Manager", role: "HR Manager", userId: "seed-user-hrm", type: "annual" as const },
    {
      name: "Risk & Audit Manager",
      role: "Risk & Audit Manager",
      userId: "seed-user-ram",
      type: "pre_employment" as const,
    },
  ];

  const records = staff.map((s, i) => ({
    id: `seed-audit-bgc-${padIdx(i + 1)}`,
    orgProfileId: ORG_ID,
    userId: s.userId,
    userName: s.name,
    userRole: s.role,
    checkType: s.type,
    provider: "Sterling",
    requestDate: daysAgo(200 - i * 5),
    completionDate: daysAgo(190 - i * 5),
    status: "completed",
    result: "clear",
    components: [
      "criminal_history",
      "education_verification",
      "employment_verification",
      "credit_check",
      "reference_check",
    ],
    expiryDate: daysFromNow(365 - i * 10),
    notes: `${s.type === "annual" ? "Annual" : "Pre-employment"} background check completed with clear results. All components verified.`,
    verifiedBy: CEO_USER_ID,
  }));

  for (const r of records) {
    await db.insert(backgroundChecks).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} background checks`);
}

async function seedCompetenceMatrix() {
  const records = [
    {
      id: "seed-audit-cm-001",
      orgProfileId: ORG_ID,
      role: "CEO",
      department: "Executive",
      userId: CEO_USER_ID,
      userName: CEO_NAME,
      requiredTraining: [
        "Security Awareness",
        "GDPR Essentials",
        "ISO 27001 Overview",
        "Executive Security Briefing",
      ],
      requiredCertifications: [],
      requiredSkills: ["Strategic leadership", "Risk governance", "Regulatory understanding"],
      completedTraining: [
        "Security Awareness",
        "GDPR Essentials",
        "ISO 27001 Overview",
        "Executive Security Briefing",
      ],
      activeCertifications: [],
      demonstratedSkills: ["Strategic leadership", "Risk governance", "Regulatory understanding"],
      lastAssessmentDate: daysAgo(60),
      nextAssessmentDate: daysFromNow(305),
      competenceLevel: "proficient",
      assessmentScore: 88,
      gaps: [],
      developmentPlan: "Continue quarterly executive security briefings and board reporting.",
    },
    {
      id: "seed-audit-cm-002",
      orgProfileId: ORG_ID,
      role: "CISO",
      department: "Information Security",
      userId: "seed-user-ciso",
      userName: "CISO",
      requiredTraining: [
        "ISO 27001 Lead Implementer",
        "Risk Assessment Methodology",
        "Incident Response Management",
        "Cloud Security Architecture",
      ],
      requiredCertifications: ["CISSP", "CISM", "ISO 27001 Lead Implementer"],
      requiredSkills: [
        "ISMS management",
        "Risk assessment",
        "Security architecture",
        "Incident management",
        "Vendor security assessment",
      ],
      completedTraining: [
        "ISO 27001 Lead Implementer",
        "Risk Assessment Methodology",
        "Incident Response Management",
      ],
      activeCertifications: ["CISSP", "ISO 27001 Lead Implementer"],
      demonstratedSkills: [
        "ISMS management",
        "Risk assessment",
        "Security architecture",
        "Incident management",
      ],
      lastAssessmentDate: daysAgo(45),
      nextAssessmentDate: daysFromNow(320),
      competenceLevel: "expert",
      assessmentScore: 92,
      gaps: ["CISM certification pending"],
      developmentPlan:
        "Complete CISM certification by Q3 2026. Attend cloud security architecture training.",
    },
    {
      id: "seed-audit-cm-003",
      orgProfileId: ORG_ID,
      role: "DPO",
      department: "Legal & Compliance",
      userId: "seed-user-dpo",
      userName: "DPO",
      requiredTraining: [
        "GDPR Deep Dive",
        "ISO 27701 Privacy Management",
        "DPIA Methodology",
        "Data Subject Rights Processing",
      ],
      requiredCertifications: ["CDPSE", "CIPP/E", "ISO 27701 Lead Implementer"],
      requiredSkills: [
        "Data protection law",
        "Privacy impact assessment",
        "DSAR management",
        "Regulatory liaison",
      ],
      completedTraining: ["GDPR Deep Dive", "ISO 27701 Privacy Management", "DPIA Methodology"],
      activeCertifications: ["CDPSE", "CIPP/E"],
      demonstratedSkills: ["Data protection law", "Privacy impact assessment", "DSAR management"],
      lastAssessmentDate: daysAgo(50),
      nextAssessmentDate: daysFromNow(315),
      competenceLevel: "expert",
      assessmentScore: 90,
      gaps: ["ISO 27701 Lead Implementer certification in progress"],
      developmentPlan:
        "Complete ISO 27701 Lead Implementer certification. Attend IAPP Privacy Summit.",
    },
    {
      id: "seed-audit-cm-004",
      orgProfileId: ORG_ID,
      role: "Compliance Officer",
      department: "Compliance",
      userId: "seed-user-co",
      userName: "Compliance Officer",
      requiredTraining: [
        "ISO 27001 Lead Auditor",
        "SOC 2 Framework",
        "MiCA Compliance",
        "DORA Requirements",
      ],
      requiredCertifications: ["ISO 27001 Lead Auditor", "CISA"],
      requiredSkills: [
        "Compliance monitoring",
        "Audit coordination",
        "Framework mapping",
        "Report generation",
      ],
      completedTraining: ["ISO 27001 Lead Auditor", "SOC 2 Framework", "MiCA Compliance"],
      activeCertifications: ["ISO 27001 Lead Auditor"],
      demonstratedSkills: ["Compliance monitoring", "Audit coordination", "Framework mapping"],
      lastAssessmentDate: daysAgo(55),
      nextAssessmentDate: daysFromNow(310),
      competenceLevel: "proficient",
      assessmentScore: 85,
      gaps: ["CISA certification not yet obtained", "DORA training not completed"],
      developmentPlan: "Register for CISA exam in Q2 2026. Complete DORA training by March 2026.",
    },
    {
      id: "seed-audit-cm-005",
      orgProfileId: ORG_ID,
      role: "IT Infrastructure Manager",
      department: "IT Operations",
      userId: "seed-user-itim",
      userName: "IT Infrastructure Manager",
      requiredTraining: [
        "AWS Security Specialty",
        "Network Security Fundamentals",
        "Vulnerability Management",
        "Backup & Recovery",
      ],
      requiredCertifications: ["AWS Security Specialty", "CompTIA Security+"],
      requiredSkills: [
        "Cloud infrastructure",
        "Network security",
        "Vulnerability management",
        "IAM administration",
        "Disaster recovery",
      ],
      completedTraining: [
        "AWS Security Specialty",
        "Network Security Fundamentals",
        "Vulnerability Management",
      ],
      activeCertifications: ["AWS Security Specialty", "CompTIA Security+"],
      demonstratedSkills: [
        "Cloud infrastructure",
        "Network security",
        "Vulnerability management",
        "IAM administration",
      ],
      lastAssessmentDate: daysAgo(40),
      nextAssessmentDate: daysFromNow(325),
      competenceLevel: "expert",
      assessmentScore: 91,
      gaps: ["Backup & Recovery training pending"],
      developmentPlan:
        "Complete Backup & Recovery advanced training. Pursue Azure Security certification for multi-cloud.",
    },
    {
      id: "seed-audit-cm-006",
      orgProfileId: ORG_ID,
      role: "Software Engineering Lead",
      department: "Engineering",
      userId: "seed-user-sel",
      userName: "Software Engineering Lead",
      requiredTraining: [
        "OWASP Top 10",
        "Secure SDLC",
        "Application Security Testing",
        "Smart Contract Security",
      ],
      requiredCertifications: ["CSSLP"],
      requiredSkills: [
        "Secure coding",
        "Code review",
        "SAST/DAST tools",
        "Threat modeling",
        "Smart contract auditing",
      ],
      completedTraining: ["OWASP Top 10", "Secure SDLC", "Application Security Testing"],
      activeCertifications: [],
      demonstratedSkills: ["Secure coding", "Code review", "SAST/DAST tools", "Threat modeling"],
      lastAssessmentDate: daysAgo(35),
      nextAssessmentDate: daysFromNow(330),
      competenceLevel: "proficient",
      assessmentScore: 83,
      gaps: ["CSSLP certification not obtained", "Smart Contract Security training not completed"],
      developmentPlan:
        "Enroll in CSSLP preparation course. Complete smart contract security training by Q2 2026.",
    },
    {
      id: "seed-audit-cm-007",
      orgProfileId: ORG_ID,
      role: "HR Manager",
      department: "Human Resources",
      userId: "seed-user-hrm",
      userName: "HR Manager",
      requiredTraining: [
        "Security Awareness for HR",
        "Personnel Security Procedures",
        "GDPR for HR",
        "Offboarding Security",
      ],
      requiredCertifications: ["SHRM-CP"],
      requiredSkills: [
        "Personnel screening",
        "Security awareness program management",
        "Employment law compliance",
        "Incident escalation",
      ],
      completedTraining: [
        "Security Awareness for HR",
        "Personnel Security Procedures",
        "GDPR for HR",
        "Offboarding Security",
      ],
      activeCertifications: ["SHRM-CP"],
      demonstratedSkills: [
        "Personnel screening",
        "Security awareness program management",
        "Employment law compliance",
      ],
      lastAssessmentDate: daysAgo(30),
      nextAssessmentDate: daysFromNow(335),
      competenceLevel: "proficient",
      assessmentScore: 87,
      gaps: ["Incident escalation procedure refresher needed"],
      developmentPlan:
        "Attend incident escalation workshop. Review updated offboarding checklist quarterly.",
    },
    {
      id: "seed-audit-cm-008",
      orgProfileId: ORG_ID,
      role: "Risk & Audit Manager",
      department: "Risk Management",
      userId: "seed-user-ram",
      userName: "Risk & Audit Manager",
      requiredTraining: [
        "ISO 27001 Lead Auditor",
        "Risk Assessment ISO 27005",
        "CAPA Management",
        "Internal Audit Techniques",
      ],
      requiredCertifications: ["ISO 27001 Lead Auditor", "CRISC"],
      requiredSkills: [
        "Risk assessment",
        "Internal auditing",
        "CAPA management",
        "Audit reporting",
        "Root cause analysis",
      ],
      completedTraining: [
        "ISO 27001 Lead Auditor",
        "Risk Assessment ISO 27005",
        "CAPA Management",
        "Internal Audit Techniques",
      ],
      activeCertifications: ["ISO 27001 Lead Auditor", "CRISC"],
      demonstratedSkills: [
        "Risk assessment",
        "Internal auditing",
        "CAPA management",
        "Audit reporting",
        "Root cause analysis",
      ],
      lastAssessmentDate: daysAgo(25),
      nextAssessmentDate: daysFromNow(340),
      competenceLevel: "expert",
      assessmentScore: 94,
      gaps: [],
      developmentPlan: "Maintain certifications through CPE. Mentor junior audit staff.",
    },
  ];

  for (const r of records) {
    await db.insert(competenceMatrix).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} competence matrix records`);
}

async function seedTrainingCompletions() {
  const trainingData = [
    {
      program: "Security Awareness 2025",
      user: CEO_NAME,
      role: "CEO",
      email: "ceo@halogate.co",
      status: "completed",
      score: 95,
    },
    {
      program: "Security Awareness 2025",
      user: "CISO",
      role: "CISO",
      email: "ciso@halogate.co",
      status: "completed",
      score: 98,
    },
    {
      program: "Security Awareness 2025",
      user: "DPO",
      role: "DPO",
      email: "dpo@halogate.co",
      status: "completed",
      score: 96,
    },
    {
      program: "GDPR Fundamentals",
      user: CEO_NAME,
      role: "CEO",
      email: "ceo@halogate.co",
      status: "completed",
      score: 88,
    },
    {
      program: "GDPR Fundamentals",
      user: "DPO",
      role: "DPO",
      email: "dpo@halogate.co",
      status: "completed",
      score: 100,
    },
    {
      program: "GDPR Fundamentals",
      user: "HR Manager",
      role: "HR Manager",
      email: "hr@halogate.co",
      status: "completed",
      score: 90,
    },
    {
      program: "ISO 27001 Overview",
      user: "Compliance Officer",
      role: "Compliance Officer",
      email: "compliance@halogate.co",
      status: "completed",
      score: 92,
    },
    {
      program: "ISO 27001 Overview",
      user: "Risk & Audit Manager",
      role: "Risk & Audit Manager",
      email: "risk@halogate.co",
      status: "completed",
      score: 97,
    },
    {
      program: "Incident Response Procedures",
      user: "CISO",
      role: "CISO",
      email: "ciso@halogate.co",
      status: "completed",
      score: 99,
    },
    {
      program: "Incident Response Procedures",
      user: "IT Infrastructure Manager",
      role: "IT Infra Manager",
      email: "itinfra@halogate.co",
      status: "completed",
      score: 94,
    },
    {
      program: "BCDR Awareness",
      user: "IT Infrastructure Manager",
      role: "IT Infra Manager",
      email: "itinfra@halogate.co",
      status: "completed",
      score: 91,
    },
    {
      program: "Data Protection Essentials",
      user: "Software Engineering Lead",
      role: "Engineering Lead",
      email: "eng@halogate.co",
      status: "completed",
      score: 86,
    },
    {
      program: "MiCA Compliance Training",
      user: "Compliance Officer",
      role: "Compliance Officer",
      email: "compliance@halogate.co",
      status: "completed",
      score: 89,
    },
    {
      program: "Secure Coding Practices",
      user: "Software Engineering Lead",
      role: "Engineering Lead",
      email: "eng@halogate.co",
      status: "completed",
      score: 93,
    },
    {
      program: "Personnel Security for HR",
      user: "HR Manager",
      role: "HR Manager",
      email: "hr@halogate.co",
      status: "completed",
      score: 87,
    },
    {
      program: "Security Awareness 2026",
      user: "Compliance Officer",
      role: "Compliance Officer",
      email: "compliance@halogate.co",
      status: "assigned",
      score: null,
    },
    {
      program: "Security Awareness 2026",
      user: "HR Manager",
      role: "HR Manager",
      email: "hr@halogate.co",
      status: "assigned",
      score: null,
    },
    {
      program: "Security Awareness 2026",
      user: "Risk & Audit Manager",
      role: "Risk & Audit Manager",
      email: "risk@halogate.co",
      status: "assigned",
      score: null,
    },
    {
      program: "DORA Operational Resilience",
      user: "CISO",
      role: "CISO",
      email: "ciso@halogate.co",
      status: "overdue",
      score: null,
    },
    {
      program: "DORA Operational Resilience",
      user: "IT Infrastructure Manager",
      role: "IT Infra Manager",
      email: "itinfra@halogate.co",
      status: "overdue",
      score: null,
    },
  ];

  const records = trainingData.map((t, i) => ({
    id: `seed-audit-tc-${padIdx(i + 1)}`,
    orgProfileId: ORG_ID,
    programId: null,
    userName: t.user,
    userRole: t.role,
    userEmail: t.email,
    assignedAt: t.status === "assigned" ? daysAgo(14) : daysAgo(120 - i * 5),
    dueDate:
      t.status === "overdue"
        ? daysAgo(10)
        : t.status === "assigned"
          ? daysFromNow(30)
          : daysAgo(30 - i),
    completedAt: t.status === "completed" ? daysAgo(60 - i * 3) : null,
    score: t.score,
    passed: t.status === "completed" ? true : null,
    certificateRef:
      t.status === "completed"
        ? `HG-CERT-${dateStr(2025, 6, 1).getFullYear()}-${padIdx(i + 1)}`
        : null,
    status: t.status,
  }));

  for (const r of records) {
    await db.insert(trainingCompletions).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} training completions`);
}

async function seedTrainingAssignments() {
  const moduleIds = [
    "annual-security-00420Dkb",
    "gdpr-fundamentals-QJnj5V3n",
    "annual-incident-reporting--MqDDyRt",
    "dora-framework-vlJ9aVtO",
    "annual-privacy-2025",
    "dora-ict-risk-8dvT9c3U",
    "dora-incident-5C2gWbTI",
    "mica-casp-aDmhgnd6",
    "dora-testing-_zEWb5bQ",
    "gdpr-comprehensive",
  ];

  const records = [
    {
      id: "seed-audit-ta-001",
      moduleId: moduleIds[0],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "Engineering",
      notes: "Annual security awareness training - all engineering staff",
    },
    {
      id: "seed-audit-ta-002",
      moduleId: moduleIds[0],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "Compliance",
      notes: "Annual security awareness training - compliance team",
    },
    {
      id: "seed-audit-ta-003",
      moduleId: moduleIds[1],
      scope: "individual" as const,
      targetUserId: CEO_USER_ID,
      targetDepartment: null,
      notes: "GDPR refresher for executive leadership",
    },
    {
      id: "seed-audit-ta-004",
      moduleId: moduleIds[3],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "IT Operations",
      notes: "DORA framework overview for IT operations team",
    },
    {
      id: "seed-audit-ta-005",
      moduleId: moduleIds[2],
      scope: "individual" as const,
      targetUserId: CEO_USER_ID,
      targetDepartment: null,
      notes: "Incident reporting procedures for leadership",
    },
    {
      id: "seed-audit-ta-006",
      moduleId: moduleIds[4],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "IT Operations",
      notes: "Annual privacy compliance training for IT team",
    },
    {
      id: "seed-audit-ta-007",
      moduleId: moduleIds[5],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "Engineering",
      notes: "ICT risk management framework - mandatory for all developers",
    },
    {
      id: "seed-audit-ta-008",
      moduleId: moduleIds[7],
      scope: "individual" as const,
      targetUserId: CEO_USER_ID,
      targetDepartment: null,
      notes: "MiCA CASP compliance training",
    },
    {
      id: "seed-audit-ta-009",
      moduleId: moduleIds[8],
      scope: "individual" as const,
      targetUserId: CEO_USER_ID,
      targetDepartment: null,
      notes: "Digital resilience testing procedures",
    },
    {
      id: "seed-audit-ta-010",
      moduleId: moduleIds[9],
      scope: "department" as const,
      targetUserId: null,
      targetDepartment: "Risk Management",
      notes: "GDPR comprehensive training for risk team",
    },
  ];

  const values = records.map((r, i) => ({
    id: r.id,
    orgProfileId: ORG_ID,
    moduleId: r.moduleId,
    scope: r.scope,
    targetUserId: r.targetUserId,
    targetDepartment: r.targetDepartment,
    dueDate: daysFromNow(30 + i * 10),
    assignedBy: CEO_USER_ID,
    notes: r.notes,
    isActive: true,
  }));

  for (const v of values) {
    await db.insert(trainingAssignments).values(v).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${values.length} training assignments`);
}

async function seedManagementReviews() {
  const quarters = [
    {
      num: "MR-2025-Q1",
      title: "Q1 2025 ISMS Management Review",
      date: dateStr(2025, 3, 28),
      periodStart: dateStr(2025, 1, 1),
      periodEnd: dateStr(2025, 3, 31),
      perf: {
        nonconformities: 3,
        incidents: 2,
        controlEffectiveness: "78%",
        trainingCompletion: "85%",
      },
      prevActions:
        "Initial ISMS establishment actions from 2024 review: 5 of 5 completed. Policy framework approved. Risk assessment methodology defined.",
      externalCtx:
        "EU AI Act enforcement timeline confirmed. MiCA licensing requirements finalized. GDPR enforcement actions increased across EU.",
      internalCtx:
        "Team expanded from 4 to 8 members. Cloud infrastructure migration to AWS completed. New product features launched for blockchain compliance.",
      interestedParties:
        "Client feedback positive on compliance dashboard. Prospective enterprise clients requesting SOC 2 report. Regulatory consultation with CSSF completed.",
      riskResults:
        "15 risks identified in initial assessment. 3 rated high, requiring immediate treatment. All risks have assigned owners and treatment plans.",
      improvementOps:
        "Automate compliance evidence collection. Implement continuous monitoring dashboard. Enhance training program with role-specific modules.",
      decisions: [
        { decision: "Approve ISMS scope and policy", owner: CEO_NAME, deadline: "2025-04-15" },
        {
          decision: "Allocate budget for SOC 2 Type I preparation",
          owner: "CFO",
          deadline: "2025-05-01",
        },
        {
          decision: "Hire dedicated compliance officer",
          owner: "HR Manager",
          deadline: "2025-06-01",
        },
      ],
      actionItems: [
        {
          action: "Complete risk treatment plans for high-rated risks",
          owner: "CISO",
          due: "2025-04-30",
          status: "completed",
        },
        {
          action: "Deploy vulnerability scanning tool",
          owner: "IT Infrastructure Manager",
          due: "2025-05-15",
          status: "completed",
        },
        {
          action: "Develop security awareness training program",
          owner: "HR Manager",
          due: "2025-06-30",
          status: "completed",
        },
      ],
      resources:
        "Budget approved for SOC 2 preparation ($45,000). Additional headcount for compliance officer role. Security tooling budget of $20,000.",
      improvements:
        "Approved automation of evidence collection workflow. Approved investment in GRC platform enhancement.",
      minutes:
        "Q1 2025 ISMS Management Review held on March 28, 2025. Chaired by CEO Geoffrey Madu Jr. All management team members present. Review covered ISMS establishment progress, initial risk assessment results, and resource requirements. Key decision: ISMS scope and policy formally approved. SOC 2 preparation budget allocated. Next review scheduled for June 2025.",
    },
    {
      num: "MR-2025-Q2",
      title: "Q2 2025 ISMS Management Review",
      date: dateStr(2025, 6, 27),
      periodStart: dateStr(2025, 4, 1),
      periodEnd: dateStr(2025, 6, 30),
      perf: {
        nonconformities: 2,
        incidents: 1,
        controlEffectiveness: "84%",
        trainingCompletion: "92%",
      },
      prevActions:
        "Q1 actions: 3 of 3 completed. Risk treatment plans finalized. Vulnerability scanning deployed. Training program launched.",
      externalCtx:
        "DORA implementation deadline approaching. Increased ransomware attacks in fintech sector. New NIST CSF 2.0 guidance published.",
      internalCtx:
        "Compliance officer hired. SOC 2 Type I audit engagement initiated. Internal audit program established. Access review process formalized.",
      interestedParties:
        "Enterprise client requesting ISO 27001 certification timeline. Auditor feedback on initial SOC 2 readiness assessment positive. Insurance provider requesting security posture documentation.",
      riskResults:
        "Risk register updated to 15 entries. 2 new risks added (supply chain, smart contract). Residual risk levels reduced for 4 previously high-rated risks.",
      improvementOps:
        "Implement automated access reviews. Enhance incident response playbook. Develop BCDR testing program.",
      decisions: [
        {
          decision: "Proceed with ISO 27001 certification preparation",
          owner: CEO_NAME,
          deadline: "2025-07-15",
        },
        {
          decision: "Approve internal audit program schedule",
          owner: "Risk & Audit Manager",
          deadline: "2025-07-31",
        },
        {
          decision: "Implement quarterly access review campaigns",
          owner: "CISO",
          deadline: "2025-08-15",
        },
      ],
      actionItems: [
        {
          action: "Conduct first internal audit of ISMS",
          owner: "Risk & Audit Manager",
          due: "2025-08-31",
          status: "completed",
        },
        {
          action: "Implement BCDR plans for critical systems",
          owner: "IT Infrastructure Manager",
          due: "2025-09-15",
          status: "completed",
        },
        {
          action: "Complete SOC 2 readiness gap analysis",
          owner: "Compliance Officer",
          due: "2025-08-01",
          status: "completed",
        },
      ],
      resources:
        "ISO 27001 certification budget approved ($35,000). Internal audit tools procurement ($8,000). BCDR testing infrastructure ($12,000).",
      improvements:
        "Approved quarterly access review process. Approved enhanced incident response procedures.",
      minutes:
        "Q2 2025 ISMS Management Review held on June 27, 2025. Chaired by CEO Geoffrey Madu Jr. Full attendance. Review focused on ISMS maturation, SOC 2 readiness, and risk treatment progress. Compliance officer onboarded and contributing to audit preparation. ISO 27001 certification path approved. Internal audit program formally established. Next review scheduled for September 2025.",
    },
    {
      num: "MR-2025-Q3",
      title: "Q3 2025 ISMS Management Review",
      date: dateStr(2025, 9, 26),
      periodStart: dateStr(2025, 7, 1),
      periodEnd: dateStr(2025, 9, 30),
      perf: {
        nonconformities: 1,
        incidents: 1,
        controlEffectiveness: "89%",
        trainingCompletion: "95%",
      },
      prevActions:
        "Q2 actions: 3 of 3 completed. First internal audit completed successfully. BCDR plans implemented. SOC 2 gap analysis finished.",
      externalCtx:
        "SEC cybersecurity disclosure rules in effect. MiCA transitional period begins. EU-US Data Privacy Framework adequacy decision upheld.",
      internalCtx:
        "First internal audit completed with 2 minor findings. SOC 2 Type I audit in progress. Q3 access review campaign completed. BCDR tabletop exercise conducted.",
      interestedParties:
        "SOC 2 auditor providing positive preliminary feedback. Two enterprise clients confirmed pending ISO 27001 certification. Regulatory inquiry from CSSF addressed successfully.",
      riskResults:
        "All 15 risks reviewed. 1 new risk added (blockchain network compromise). Treatment effectiveness validated for 12 risks. 2 risks with treatment plans in progress.",
      improvementOps:
        "Automate compliance reporting. Implement security metrics dashboard. Enhance vendor risk assessment process.",
      decisions: [
        {
          decision: "Schedule ISO 27001 Stage 1 audit for Q1 2026",
          owner: CEO_NAME,
          deadline: "2025-10-15",
        },
        {
          decision: "Approve enhanced vendor risk management framework",
          owner: "CISO",
          deadline: "2025-11-01",
        },
        {
          decision: "Implement continuous compliance monitoring",
          owner: "Compliance Officer",
          deadline: "2025-12-01",
        },
      ],
      actionItems: [
        {
          action: "Remediate minor findings from internal audit",
          owner: "CISO",
          due: "2025-10-31",
          status: "completed",
        },
        {
          action: "Complete Annex A controls audit",
          owner: "Risk & Audit Manager",
          due: "2025-11-30",
          status: "completed",
        },
        {
          action: "Conduct BCDR simulation test",
          owner: "IT Infrastructure Manager",
          due: "2025-11-15",
          status: "completed",
        },
      ],
      resources:
        "Continuous monitoring tooling budget ($15,000). Vendor risk platform enhancement ($10,000). ISO 27001 Stage 1 audit fees reserved ($18,000).",
      improvements:
        "Approved continuous compliance monitoring implementation. Approved vendor risk assessment automation.",
      minutes:
        "Q3 2025 ISMS Management Review held on September 26, 2025. Chaired by CEO Geoffrey Madu Jr. All management representatives present. Significant progress noted: first internal audit completed with only 2 minor findings, SOC 2 Type I audit progressing well, access review campaign fully completed. ISO 27001 Stage 1 audit scheduled for Q1 2026. Risk treatment effectiveness improving across all categories. Next review scheduled for December 2025.",
    },
    {
      num: "MR-2025-Q4",
      title: "Q4 2025 ISMS Management Review",
      date: dateStr(2025, 12, 19),
      periodStart: dateStr(2025, 10, 1),
      periodEnd: dateStr(2025, 12, 31),
      perf: {
        nonconformities: 0,
        incidents: 2,
        controlEffectiveness: "93%",
        trainingCompletion: "97%",
      },
      prevActions:
        "Q3 actions: 3 of 3 completed. Internal audit findings remediated. Annex A audit completed. BCDR simulation test passed.",
      externalCtx:
        "DORA enforcement deadline January 2025. MiCA full authorization requirements published. AI Act risk classification guidance released.",
      internalCtx:
        "SOC 2 Type I report issued with clean opinion. All internal audit findings closed. Second access review campaign completed. Comprehensive risk register maintained with 15 active risks.",
      interestedParties:
        "SOC 2 Type I report distributed to enterprise clients. ISO 27001 certification body selected. Insurance renewal with favorable terms based on security posture. Board pleased with compliance progress.",
      riskResults:
        "Annual risk review completed. All 15 risks reassessed. Overall risk posture improved: 0 critical, 3 high (down from 5), 7 medium, 5 low. Residual risk within appetite for all entries.",
      improvementOps:
        "Pursue ISO 27001 certification. Expand to SOC 2 Type II. Implement AI risk assessment framework. Enhance blockchain compliance evidence automation.",
      decisions: [
        {
          decision: "Confirm ISO 27001 Stage 1 audit date for February 2026",
          owner: CEO_NAME,
          deadline: "2025-12-31",
        },
        {
          decision: "Begin SOC 2 Type II observation period",
          owner: "Compliance Officer",
          deadline: "2026-01-15",
        },
        {
          decision: "Approve 2026 ISMS objectives and audit program",
          owner: "Risk & Audit Manager",
          deadline: "2026-01-31",
        },
      ],
      actionItems: [
        {
          action: "Prepare Stage 1 audit documentation package",
          owner: "Compliance Officer",
          due: "2026-01-31",
          status: "in_progress",
        },
        {
          action: "Update ISMS policy for 2026 objectives",
          owner: "CISO",
          due: "2026-01-15",
          status: "in_progress",
        },
        {
          action: "Plan 2026 internal audit program",
          owner: "Risk & Audit Manager",
          due: "2026-01-31",
          status: "in_progress",
        },
      ],
      resources:
        "2026 ISMS budget approved ($180,000). ISO 27001 certification costs ($35,000). SOC 2 Type II engagement ($55,000). Security tooling renewals ($25,000).",
      improvements:
        "Approved 2026 ISMS improvement objectives. Approved AI risk management framework development. Approved blockchain compliance evidence automation project.",
      minutes:
        "Q4 2025 ISMS Management Review held on December 19, 2025. Chaired by CEO Geoffrey Madu Jr. Full management team attendance. Year-end review demonstrated significant ISMS maturity improvement. SOC 2 Type I clean report achieved. All internal audit findings closed. Zero major nonconformities throughout the year. Control effectiveness reached 93%. ISO 27001 Stage 1 audit confirmed for February 2026. 2026 objectives and budget approved. Board recognized the team for excellent compliance progress. Next review scheduled for March 2026.",
    },
  ];

  const records = quarters.map((q, i) => ({
    id: `seed-audit-mr-${padIdx(i + 1)}`,
    orgProfileId: ORG_ID,
    reviewNumber: q.num,
    title: q.title,
    reviewDate: q.date,
    periodStart: q.periodStart,
    periodEnd: q.periodEnd,
    chairperson: CEO_NAME,
    attendees: [
      { name: CEO_NAME, role: "CEO", present: true },
      { name: "CISO", role: "CISO", present: true },
      { name: "DPO", role: "Data Protection Officer", present: true },
      { name: "Compliance Officer", role: "Compliance Officer", present: true },
      { name: "IT Infrastructure Manager", role: "IT Infrastructure Manager", present: true },
      { name: "Software Engineering Lead", role: "Software Engineering Lead", present: true },
      { name: "HR Manager", role: "HR Manager", present: true },
      { name: "Risk & Audit Manager", role: "Risk & Audit Manager", present: true },
    ],
    statusOfPreviousActions: q.prevActions,
    changesInExternalContext: q.externalCtx,
    changesInInternalContext: q.internalCtx,
    feedbackOnPerformance: q.perf,
    feedbackFromInterestedParties: q.interestedParties,
    riskAssessmentResults: q.riskResults,
    improvementOpportunities: q.improvementOps,
    decisions: q.decisions,
    actionItems: q.actionItems,
    resourceRequirements: q.resources,
    improvementsApproved: q.improvements,
    minutes: q.minutes,
    attachments: [],
    status: "completed",
    nextReviewDate: i < 3 ? quarters[i + 1].date : dateStr(2026, 3, 27),
  }));

  for (const r of records) {
    await db.insert(managementReviews).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} management reviews`);
}

async function seedInternalAuditPlans() {
  const plans = [
    {
      id: "seed-audit-iap-001",
      orgProfileId: ORG_ID,
      auditPlanNumber: "IAP-2025-001",
      title: "2025 Annual ISMS Audit",
      auditYear: 2025,
      auditType: "full_isms",
      scope:
        "Full ISMS scope covering all ISO 27001:2022 clauses 4-10, including context of the organization, leadership, planning, support, operation, performance evaluation, and improvement.",
      objectives:
        "Verify conformity of the ISMS with ISO 27001:2022 requirements. Assess effectiveness of implemented controls. Identify opportunities for improvement.",
      criteria: "ISO 27001:2022, Halogate ISMS Policy v2.0, Statement of Applicability v1.0",
      clausesInScope: [
        "4.1",
        "4.2",
        "4.3",
        "4.4",
        "5.1",
        "5.2",
        "5.3",
        "6.1",
        "6.2",
        "7.1",
        "7.2",
        "7.3",
        "7.4",
        "7.5",
        "8.1",
        "8.2",
        "8.3",
        "9.1",
        "9.2",
        "9.3",
        "10.1",
        "10.2",
      ],
      plannedStartDate: dateStr(2025, 7, 1),
      plannedEndDate: dateStr(2025, 7, 31),
      actualStartDate: dateStr(2025, 7, 7),
      actualEndDate: dateStr(2025, 7, 28),
      leadAuditor: "Risk & Audit Manager",
      auditTeam: [
        { name: "Risk & Audit Manager", role: "Lead Auditor" },
        { name: "External Consultant", role: "Technical Auditor" },
      ],
      auditorIndependenceVerified: true,
      findingsCount: 2,
      majorNonconformities: 0,
      minorNonconformities: 2,
      observations: 3,
      opportunities: 2,
      auditConclusion:
        "The ISMS is effectively implemented and maintained. Two minor nonconformities identified: (1) Document control procedure not consistently followed for some operational documents, (2) Risk assessment review frequency not met for 2 low-priority risks. Three observations noted as opportunities for improvement. Overall, the ISMS demonstrates good maturity for a first-year implementation.",
      auditReport:
        "Full audit report available in document management system. Reference: IAR-2025-001.",
      linkedCapaIds: [],
      linkedManagementReviewId: "seed-audit-mr-003",
      status: "completed",
      approvedBy: CEO_USER_ID,
      approvedAt: dateStr(2025, 8, 5),
    },
    {
      id: "seed-audit-iap-002",
      orgProfileId: ORG_ID,
      auditPlanNumber: "IAP-2025-002",
      title: "2025 Annex A Controls Audit",
      auditYear: 2025,
      auditType: "controls_audit",
      scope:
        "Focused audit of ISO 27001:2022 Annex A controls implementation covering organizational controls (A.5), people controls (A.6), physical controls (A.7), and technological controls (A.8).",
      objectives:
        "Verify implementation and effectiveness of Annex A controls. Validate control evidence and documentation. Assess operational effectiveness of technical controls.",
      criteria:
        "ISO 27001:2022 Annex A, Halogate Statement of Applicability v1.0, SOC 2 Trust Services Criteria",
      clausesInScope: [
        "A.5.1",
        "A.5.2",
        "A.5.3",
        "A.5.10",
        "A.5.15",
        "A.5.24",
        "A.6.1",
        "A.6.2",
        "A.6.3",
        "A.7.1",
        "A.8.1",
        "A.8.5",
        "A.8.9",
        "A.8.15",
        "A.8.20",
        "A.8.25",
        "A.8.26",
      ],
      plannedStartDate: dateStr(2025, 10, 1),
      plannedEndDate: dateStr(2025, 10, 31),
      actualStartDate: dateStr(2025, 10, 6),
      actualEndDate: dateStr(2025, 10, 27),
      leadAuditor: "Risk & Audit Manager",
      auditTeam: [
        { name: "Risk & Audit Manager", role: "Lead Auditor" },
        { name: "IT Infrastructure Manager", role: "Technical SME" },
      ],
      auditorIndependenceVerified: true,
      findingsCount: 1,
      majorNonconformities: 0,
      minorNonconformities: 1,
      observations: 2,
      opportunities: 3,
      auditConclusion:
        "Annex A controls are generally well-implemented. One minor nonconformity identified: A.8.15 (Logging) - log retention period not consistently configured across all systems. Two observations related to A.6.3 training records format and A.8.9 configuration management documentation. Controls demonstrate good operational effectiveness with room for maturation.",
      auditReport:
        "Full audit report available in document management system. Reference: IAR-2025-002.",
      linkedCapaIds: [],
      linkedManagementReviewId: "seed-audit-mr-004",
      status: "completed",
      approvedBy: CEO_USER_ID,
      approvedAt: dateStr(2025, 11, 3),
    },
    {
      id: "seed-audit-iap-003",
      orgProfileId: ORG_ID,
      auditPlanNumber: "IAP-2026-001",
      title: "2026 Annual ISMS Audit",
      auditYear: 2026,
      auditType: "full_isms",
      scope:
        "Full ISMS scope covering all ISO 27001:2022 clauses 4-10. Extended scope to include ISO 27701 privacy controls and DORA ICT risk requirements.",
      objectives:
        "Verify continued conformity of ISMS. Assess readiness for ISO 27001 Stage 2 certification audit. Validate CAPA effectiveness from 2025 findings. Evaluate privacy management integration.",
      criteria: "ISO 27001:2022, ISO 27701:2019, DORA requirements, Halogate ISMS Policy v3.0",
      clausesInScope: [
        "4.1",
        "4.2",
        "4.3",
        "4.4",
        "5.1",
        "5.2",
        "5.3",
        "6.1",
        "6.2",
        "7.1",
        "7.2",
        "7.3",
        "7.4",
        "7.5",
        "8.1",
        "8.2",
        "8.3",
        "9.1",
        "9.2",
        "9.3",
        "10.1",
        "10.2",
      ],
      plannedStartDate: dateStr(2026, 4, 1),
      plannedEndDate: dateStr(2026, 4, 30),
      actualStartDate: null,
      actualEndDate: null,
      leadAuditor: "Risk & Audit Manager",
      auditTeam: [
        { name: "Risk & Audit Manager", role: "Lead Auditor" },
        { name: "External Consultant", role: "Technical Auditor" },
        { name: "DPO", role: "Privacy Auditor" },
      ],
      auditorIndependenceVerified: true,
      findingsCount: 0,
      majorNonconformities: 0,
      minorNonconformities: 0,
      observations: 0,
      opportunities: 0,
      auditConclusion: null,
      auditReport: null,
      linkedCapaIds: [],
      linkedManagementReviewId: null,
      status: "planned",
      approvedBy: CEO_USER_ID,
      approvedAt: dateStr(2026, 1, 15),
    },
  ];

  for (const p of plans) {
    await db.insert(internalAuditPlans).values(p).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${plans.length} internal audit plans`);
}

async function seedRiskRegister() {
  const risks = [
    {
      title: "Data breach / unauthorized access",
      desc: "Unauthorized access to sensitive customer data or internal systems through compromised credentials, misconfigurations, or exploitation of vulnerabilities.",
      asset: "Customer data platform",
      threat: "External attackers, compromised credentials",
      vuln: "Weak authentication, misconfigured access controls",
      cat: "Information Security",
      l: 3,
      i: 5,
      treatment: "mitigate",
      plan: "Implement MFA for all systems. Deploy DLP controls. Conduct quarterly access reviews. Encrypt data at rest and in transit.",
      owner: "CISO",
      status: "in_progress",
      rl: 2,
      ri: 4,
      isoRef: "A.5.15",
      accepted: false,
    },
    {
      title: "Ransomware attack",
      desc: "Ransomware infection causing encryption of critical business systems and data, leading to operational disruption and potential data loss.",
      asset: "All IT infrastructure",
      threat: "Ransomware operators, phishing",
      vuln: "Endpoint protection gaps, user susceptibility to phishing",
      cat: "Cybersecurity",
      l: 4,
      i: 5,
      treatment: "mitigate",
      plan: "Deploy EDR on all endpoints. Implement network segmentation. Maintain offline backups with 4-hour RPO. Conduct quarterly incident response drills.",
      owner: "IT Infrastructure Manager",
      status: "implemented",
      rl: 2,
      ri: 4,
      isoRef: "A.8.7",
      accepted: false,
    },
    {
      title: "Cloud service provider failure",
      desc: "Major outage or service disruption of primary cloud service provider (AWS) affecting all hosted services and customer-facing applications.",
      asset: "Cloud infrastructure (AWS)",
      threat: "Provider outage, regional failure",
      vuln: "Single cloud provider dependency",
      cat: "Operational",
      l: 2,
      i: 5,
      treatment: "mitigate",
      plan: "Implement multi-AZ deployment. Maintain BCDR plan with 4-hour RTO. Consider multi-cloud strategy for critical services. Monitor provider SLA compliance.",
      owner: "IT Infrastructure Manager",
      status: "implemented",
      rl: 1,
      ri: 4,
      isoRef: "A.5.23",
      accepted: false,
    },
    {
      title: "Insider threat",
      desc: "Malicious or negligent actions by employees or contractors leading to data theft, system sabotage, or policy violations.",
      asset: "All systems and data",
      threat: "Disgruntled employees, negligent staff",
      vuln: "Excessive access privileges, insufficient monitoring",
      cat: "Personnel Security",
      l: 2,
      i: 4,
      treatment: "mitigate",
      plan: "Implement least privilege access. Deploy user behavior analytics. Conduct background checks. Enforce separation of duties for critical operations.",
      owner: "HR Manager",
      status: "implemented",
      rl: 1,
      ri: 3,
      isoRef: "A.6.1",
      accepted: false,
    },
    {
      title: "Supply chain compromise",
      desc: "Compromise of a third-party vendor or supply chain partner leading to unauthorized access or data exposure through trusted connections.",
      asset: "Vendor integrations",
      threat: "Compromised vendors, supply chain attacks",
      vuln: "Insufficient vendor security assessment, excessive vendor access",
      cat: "Third-Party Risk",
      l: 3,
      i: 4,
      treatment: "mitigate",
      plan: "Implement vendor risk assessment framework. Require SOC 2 reports from critical vendors. Limit vendor access scope. Monitor vendor security posture continuously.",
      owner: "Compliance Officer",
      status: "in_progress",
      rl: 2,
      ri: 3,
      isoRef: "A.5.19",
      accepted: false,
    },
    {
      title: "Regulatory non-compliance",
      desc: "Failure to comply with applicable regulations (GDPR, MiCA, DORA) resulting in fines, enforcement actions, or loss of authorization.",
      asset: "Compliance program",
      threat: "Regulatory changes, enforcement actions",
      vuln: "Compliance monitoring gaps, resource constraints",
      cat: "Compliance",
      l: 2,
      i: 5,
      treatment: "mitigate",
      plan: "Maintain compliance calendar. Implement regulatory change monitoring. Conduct quarterly compliance assessments. Engage external compliance advisors.",
      owner: "Compliance Officer",
      status: "implemented",
      rl: 1,
      ri: 4,
      isoRef: "A.5.31",
      accepted: false,
    },
    {
      title: "Key person dependency",
      desc: "Over-reliance on specific individuals for critical security, compliance, or technical functions creating single points of failure.",
      asset: "Organizational knowledge",
      threat: "Staff departure, illness, unavailability",
      vuln: "Insufficient cross-training, undocumented procedures",
      cat: "Operational",
      l: 3,
      i: 3,
      treatment: "mitigate",
      plan: "Implement cross-training program. Document all critical procedures. Maintain succession plans for key roles. Build knowledge base.",
      owner: "HR Manager",
      status: "in_progress",
      rl: 2,
      ri: 2,
      isoRef: "A.6.2",
      accepted: false,
    },
    {
      title: "Cryptographic key compromise",
      desc: "Compromise of cryptographic keys used for data encryption, digital signatures, or blockchain operations.",
      asset: "HSM and key management systems",
      threat: "Key theft, weak key generation, insider access",
      vuln: "Key management process gaps, insufficient key rotation",
      cat: "Cryptography",
      l: 2,
      i: 5,
      treatment: "mitigate",
      plan: "Use HSM for key storage. Implement automated key rotation. Enforce separation of duties for key management. Maintain key ceremony procedures.",
      owner: "CISO",
      status: "implemented",
      rl: 1,
      ri: 4,
      isoRef: "A.8.24",
      accepted: false,
    },
    {
      title: "DDoS attack",
      desc: "Distributed denial of service attack targeting customer-facing applications and API endpoints causing service unavailability.",
      asset: "Web applications, API endpoints",
      threat: "DDoS botnets, competitors, hacktivists",
      vuln: "Insufficient DDoS mitigation, auto-scaling limitations",
      cat: "Cybersecurity",
      l: 3,
      i: 3,
      treatment: "mitigate",
      plan: "Deploy AWS Shield Advanced. Implement WAF rules. Configure auto-scaling with rate limiting. Maintain DDoS response runbook.",
      owner: "IT Infrastructure Manager",
      status: "implemented",
      rl: 2,
      ri: 2,
      isoRef: "A.8.6",
      accepted: false,
    },
    {
      title: "Data loss / corruption",
      desc: "Accidental or malicious deletion or corruption of critical business data including compliance records, audit evidence, and customer data.",
      asset: "Databases, document stores",
      threat: "Human error, malware, hardware failure",
      vuln: "Incomplete backup coverage, long RPO windows",
      cat: "Data Management",
      l: 2,
      i: 4,
      treatment: "mitigate",
      plan: "Implement 3-2-1 backup strategy. Test backup restoration quarterly. Enable point-in-time recovery for databases. Implement data integrity checksums.",
      owner: "IT Infrastructure Manager",
      status: "implemented",
      rl: 1,
      ri: 3,
      isoRef: "A.8.13",
      accepted: false,
    },
    {
      title: "Physical security breach",
      desc: "Unauthorized physical access to co-working office space, employee devices, or physical documents.",
      asset: "Office space, endpoints",
      threat: "Unauthorized visitors, device theft",
      vuln: "Shared office space, mobile workforce",
      cat: "Physical Security",
      l: 2,
      i: 2,
      treatment: "accept",
      plan: "Cloud-first architecture minimizes physical risk. Endpoint encryption enforced. Clean desk policy. Visitor management at co-working space managed by provider.",
      owner: "CISO",
      status: "implemented",
      rl: 1,
      ri: 2,
      isoRef: "A.7.1",
      accepted: true,
    },
    {
      title: "Social engineering",
      desc: "Phishing, vishing, or pretexting attacks targeting employees to obtain credentials, sensitive information, or unauthorized access.",
      asset: "Employee credentials, sensitive data",
      threat: "Social engineers, phishing campaigns",
      vuln: "Human susceptibility, insufficient awareness",
      cat: "Personnel Security",
      l: 3,
      i: 3,
      treatment: "mitigate",
      plan: "Conduct quarterly phishing simulations. Mandatory security awareness training. Implement email authentication (DMARC/DKIM/SPF). Deploy anti-phishing tools.",
      owner: "HR Manager",
      status: "implemented",
      rl: 2,
      ri: 2,
      isoRef: "A.6.3",
      accepted: false,
    },
    {
      title: "Third-party data processing violation",
      desc: "Data processor or sub-processor failing to comply with contractual data protection obligations under GDPR Article 28.",
      asset: "Customer data processed by vendors",
      threat: "Non-compliant processors",
      vuln: "Insufficient processor oversight, inadequate contracts",
      cat: "Data Protection",
      l: 2,
      i: 4,
      treatment: "mitigate",
      plan: "Implement DPA with all processors. Conduct annual processor audits. Maintain register of processing activities. Monitor processor breach notifications.",
      owner: "DPO",
      status: "implemented",
      rl: 1,
      ri: 3,
      isoRef: "A.5.20",
      accepted: false,
    },
    {
      title: "Smart contract vulnerability",
      desc: "Security vulnerability in blockchain smart contracts used for compliance attestation or token operations.",
      asset: "Smart contracts, blockchain operations",
      threat: "Reentrancy, logic flaws, oracle manipulation",
      vuln: "Complex smart contract logic, rapid deployment cycles",
      cat: "Blockchain Security",
      l: 3,
      i: 4,
      treatment: "mitigate",
      plan: "Mandatory third-party smart contract audits. Implement formal verification where feasible. Deploy circuit breakers. Use proxy patterns for upgradeability. Maintain bug bounty program.",
      owner: "Software Engineering Lead",
      status: "in_progress",
      rl: 2,
      ri: 3,
      isoRef: "A.8.28",
      accepted: false,
    },
    {
      title: "Blockchain network compromise",
      desc: "Compromise or significant disruption of blockchain networks used for compliance attestation and evidence anchoring.",
      asset: "Blockchain attestation service",
      threat: "51% attacks, network congestion, consensus failures",
      vuln: "Dependency on public blockchain networks",
      cat: "Blockchain Security",
      l: 2,
      i: 3,
      treatment: "mitigate",
      plan: "Use established networks (Ethereum) with high security. Maintain multi-network capability. Implement attestation queuing for network outages. Monitor network health.",
      owner: "Software Engineering Lead",
      status: "implemented",
      rl: 1,
      ri: 2,
      isoRef: "A.5.23",
      accepted: false,
    },
  ];

  const records = risks.map((r, i) => ({
    id: `seed-audit-risk-${padIdx(i + 1)}`,
    orgProfileId: ORG_ID,
    title: r.title,
    description: r.desc,
    assetOrProcess: r.asset,
    threatSource: r.threat,
    vulnerability: r.vuln,
    category: r.cat,
    likelihood: r.l,
    impact: r.i,
    inherentRiskScore: r.l * r.i,
    treatmentOption: r.treatment,
    treatmentPlan: r.plan,
    treatmentOwner: r.owner,
    treatmentDueDate: daysAgo(30),
    treatmentStatus: r.status,
    residualLikelihood: r.rl,
    residualImpact: r.ri,
    residualRiskScore: r.rl * r.ri,
    riskAccepted: r.accepted,
    acceptedBy: r.accepted ? CEO_USER_ID : null,
    acceptedAt: r.accepted ? daysAgo(90) : null,
    acceptanceCriteria: r.accepted
      ? "Risk within organizational risk appetite. Residual risk score below threshold of 6."
      : null,
    isoControlRef: r.isoRef,
    reviewFrequency: "quarterly",
    lastReviewedAt: daysAgo(30),
    status: "open",
  }));

  for (const r of records) {
    await db.insert(riskRegister).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} risk register entries`);
}

async function seedAccessReviews() {
  const campaigns = [
    {
      id: "seed-audit-arc-001",
      orgProfileId: ORG_ID,
      name: "Q3 2025 User Access Review",
      description:
        "Quarterly review of all user access rights per ISO 27001 A.5.15 and SOC 2 CC6.1. Covers all platform users and admin accounts.",
      reviewType: "quarterly",
      scope: "all_users",
      scopeFilter: { department: "all" },
      startDate: dateStr(2025, 7, 1),
      endDate: dateStr(2025, 7, 31),
      reminderDays: 7,
      status: "completed" as const,
      totalUsers: 5,
      certifiedCount: 4,
      revokedCount: 1,
      pendingCount: 0,
      createdById: CEO_USER_ID,
      reviewerId: CEO_USER_ID,
      isAdminPortal: false,
      completedAt: dateStr(2025, 7, 28),
    },
    {
      id: "seed-audit-arc-002",
      orgProfileId: ORG_ID,
      name: "Q4 2025 User Access Review",
      description:
        "Quarterly review of all user access rights. Special focus on privileged accounts and admin access following SOC 2 audit preparation.",
      reviewType: "quarterly",
      scope: "all_users",
      scopeFilter: { department: "all" },
      startDate: dateStr(2025, 10, 1),
      endDate: dateStr(2025, 10, 31),
      reminderDays: 7,
      status: "completed" as const,
      totalUsers: 5,
      certifiedCount: 5,
      revokedCount: 0,
      pendingCount: 0,
      createdById: CEO_USER_ID,
      reviewerId: CEO_USER_ID,
      isAdminPortal: false,
      completedAt: dateStr(2025, 10, 25),
    },
  ];

  for (const c of campaigns) {
    await db.insert(accessReviewCampaigns).values(c).onConflictDoNothing();
  }

  const certifications = [
    // Q3 campaign certs
    {
      id: "seed-audit-cert-001",
      campaignId: "seed-audit-arc-001",
      userId: CEO_USER_ID,
      email: "ceo@halogate.co",
      name: CEO_NAME,
      role: "admin",
      dept: "Executive",
      decision: "certified" as const,
      justification: "Active account, appropriate access level for CEO role.",
      risk: "high",
      inactive: false,
      days: 0,
    },
    {
      id: "seed-audit-cert-002",
      campaignId: "seed-audit-arc-001",
      userId: CEO_USER_ID,
      email: "ciso@halogate.co",
      name: "CISO",
      role: "admin",
      dept: "Information Security",
      decision: "certified" as const,
      justification: "Active account, admin access required for ISMS management.",
      risk: "high",
      inactive: false,
      days: 1,
    },
    {
      id: "seed-audit-cert-003",
      campaignId: "seed-audit-arc-001",
      userId: CEO_USER_ID,
      email: "dpo@halogate.co",
      name: "DPO",
      role: "dpo",
      dept: "Legal & Compliance",
      decision: "certified" as const,
      justification: "Active account, DPO role access appropriate.",
      risk: "medium",
      inactive: false,
      days: 3,
    },
    {
      id: "seed-audit-cert-004",
      campaignId: "seed-audit-arc-001",
      userId: CEO_USER_ID,
      email: "compliance@halogate.co",
      name: "Compliance Officer",
      role: "compliance_officer",
      dept: "Compliance",
      decision: "certified" as const,
      justification: "Active account, compliance officer access appropriate.",
      risk: "medium",
      inactive: false,
      days: 2,
    },
    {
      id: "seed-audit-cert-005",
      campaignId: "seed-audit-arc-001",
      userId: CEO_USER_ID,
      email: "former@halogate.co",
      name: "Former Contractor",
      role: "viewer",
      dept: "External",
      decision: "revoked" as const,
      justification: "Contractor engagement ended. Account to be deactivated.",
      risk: "low",
      inactive: true,
      days: 95,
    },
    // Q4 campaign certs
    {
      id: "seed-audit-cert-006",
      campaignId: "seed-audit-arc-002",
      userId: CEO_USER_ID,
      email: "ceo@halogate.co",
      name: CEO_NAME,
      role: "admin",
      dept: "Executive",
      decision: "certified" as const,
      justification: "Active CEO account, all access appropriate.",
      risk: "high",
      inactive: false,
      days: 0,
    },
    {
      id: "seed-audit-cert-007",
      campaignId: "seed-audit-arc-002",
      userId: CEO_USER_ID,
      email: "ciso@halogate.co",
      name: "CISO",
      role: "admin",
      dept: "Information Security",
      decision: "certified" as const,
      justification: "Active CISO account, admin access confirmed necessary.",
      risk: "high",
      inactive: false,
      days: 1,
    },
    {
      id: "seed-audit-cert-008",
      campaignId: "seed-audit-arc-002",
      userId: CEO_USER_ID,
      email: "dpo@halogate.co",
      name: "DPO",
      role: "dpo",
      dept: "Legal & Compliance",
      decision: "certified" as const,
      justification: "Active DPO account, access appropriate for role.",
      risk: "medium",
      inactive: false,
      days: 2,
    },
    {
      id: "seed-audit-cert-009",
      campaignId: "seed-audit-arc-002",
      userId: CEO_USER_ID,
      email: "compliance@halogate.co",
      name: "Compliance Officer",
      role: "compliance_officer",
      dept: "Compliance",
      decision: "certified" as const,
      justification: "Active compliance officer, access confirmed.",
      risk: "medium",
      inactive: false,
      days: 1,
    },
    {
      id: "seed-audit-cert-010",
      campaignId: "seed-audit-arc-002",
      userId: CEO_USER_ID,
      email: "itinfra@halogate.co",
      name: "IT Infrastructure Manager",
      role: "admin",
      dept: "IT Operations",
      decision: "certified" as const,
      justification: "Active IT admin, privileged access required for infrastructure management.",
      risk: "high",
      inactive: false,
      days: 0,
    },
  ];

  const certRecords = certifications.map((c) => ({
    id: c.id,
    campaignId: c.campaignId,
    userId: c.userId,
    userEmail: c.email,
    userName: c.name,
    currentRole: c.role,
    department: c.dept,
    lastLoginAt: daysAgo(c.days),
    daysSinceLastLogin: c.days,
    accountCreatedAt: daysAgo(365),
    isInactive: c.inactive,
    decision: c.decision,
    newRole: null,
    justification: c.justification,
    riskLevel: c.risk,
    reviewerId: CEO_USER_ID,
    reviewerName: CEO_NAME,
    reviewedAt:
      c.campaignId === "seed-audit-arc-001" ? dateStr(2025, 7, 25) : dateStr(2025, 10, 22),
    actionExecuted: true,
    executedAt:
      c.campaignId === "seed-audit-arc-001" ? dateStr(2025, 7, 28) : dateStr(2025, 10, 25),
    executedById: CEO_USER_ID,
  }));

  for (const r of certRecords) {
    await db.insert(accessReviewCertifications).values(r).onConflictDoNothing();
  }
  logger.info(
    `[AuditReadinessSeed] Seeded ${campaigns.length} access review campaigns and ${certRecords.length} certifications`,
  );
}

async function seedBcdrPlansAndTests() {
  const plans = [
    {
      id: "seed-audit-bcdr-001",
      orgProfileId: ORG_ID,
      planName: "IT Disaster Recovery Plan",
      planType: "drp",
      description:
        "Comprehensive IT disaster recovery plan covering all critical infrastructure, applications, and data recovery procedures.",
      scope: "All production systems, databases, and cloud infrastructure on AWS",
      rto: 4,
      rpo: 1,
      documentUrl: "/docs/bcdr/it-drp-v2.0.pdf",
      lastUpdated: daysAgo(30),
      version: "2.0",
      testFrequency: "semi_annual",
      lastTestDate: daysAgo(60),
      nextTestDate: daysFromNow(120),
      planOwner: CEO_USER_ID,
    },
    {
      id: "seed-audit-bcdr-002",
      orgProfileId: ORG_ID,
      planName: "Business Continuity Plan",
      planType: "bcp",
      description:
        "Business continuity plan ensuring critical business operations can continue during and after a disruptive incident.",
      scope: "Customer-facing services, compliance operations, support functions",
      rto: 8,
      rpo: 2,
      documentUrl: "/docs/bcdr/bcp-v2.0.pdf",
      lastUpdated: daysAgo(45),
      version: "2.0",
      testFrequency: "annual",
      lastTestDate: daysAgo(90),
      nextTestDate: daysFromNow(275),
      planOwner: CEO_USER_ID,
    },
    {
      id: "seed-audit-bcdr-003",
      orgProfileId: ORG_ID,
      planName: "Crisis Communication Plan",
      planType: "bcp",
      description:
        "Communication procedures during security incidents, service disruptions, or business continuity events.",
      scope:
        "Internal communications, customer notifications, regulatory reporting, media response",
      rto: 1,
      rpo: 0,
      documentUrl: "/docs/bcdr/crisis-comms-v1.0.pdf",
      lastUpdated: daysAgo(60),
      version: "1.0",
      testFrequency: "annual",
      lastTestDate: daysAgo(120),
      nextTestDate: daysFromNow(245),
      planOwner: CEO_USER_ID,
    },
    {
      id: "seed-audit-bcdr-004",
      orgProfileId: ORG_ID,
      planName: "Data Recovery Plan",
      planType: "drp",
      description:
        "Specific procedures for recovering critical data from backups, including compliance evidence, customer data, and audit records.",
      scope:
        "PostgreSQL databases, object storage, document management, blockchain attestation data",
      rto: 2,
      rpo: 1,
      documentUrl: "/docs/bcdr/data-recovery-v1.0.pdf",
      lastUpdated: daysAgo(30),
      version: "1.0",
      testFrequency: "quarterly",
      lastTestDate: daysAgo(45),
      nextTestDate: daysFromNow(45),
      planOwner: CEO_USER_ID,
    },
  ];

  for (const p of plans) {
    await db.insert(bcdrPlans).values(p).onConflictDoNothing();
  }

  const tests = [
    {
      id: "seed-audit-bcdrt-001",
      planId: "seed-audit-bcdr-001",
      orgProfileId: ORG_ID,
      testName: "IT DR Tabletop Exercise - Ransomware Scenario",
      testType: "tabletop" as const,
      testDate: daysAgo(90),
      duration: 120,
      scenario:
        "Simulated ransomware attack encrypting production database servers. Scenario includes detection, containment, communication, and recovery phases.",
      objectives: [
        "Validate incident detection and escalation",
        "Test recovery procedures from backups",
        "Verify communication chain",
        "Measure RTO and RPO achievement",
      ],
      participants: [CEO_USER_ID],
      facilitator: CEO_USER_ID,
      status: "passed" as const,
      rtoAchieved: 3,
      rpoAchieved: 1,
      findings: [
        "Communication delay of 15 minutes in initial escalation",
        "Backup restoration procedure documentation needs updating",
      ],
      issuesIdentified: [
        "Escalation contact list had one outdated phone number",
        "Recovery runbook missing step for DNS failover",
      ],
      lessonsLearned:
        "Overall exercise demonstrated good team response capability. Communication chain needs tightening - recommend automated alerting. Recovery procedures solid but documentation needs minor updates.",
      actionItems: [
        {
          item: "Update escalation contact list",
          owner: "CISO",
          dueDate: "2025-12-15",
          status: "completed",
        },
        {
          item: "Update recovery runbook with DNS failover step",
          owner: "IT Infrastructure Manager",
          dueDate: "2025-12-30",
          status: "completed",
        },
      ],
      testReportUrl: "/docs/bcdr/test-reports/tabletop-ransomware-2025.pdf",
    },
    {
      id: "seed-audit-bcdrt-002",
      planId: "seed-audit-bcdr-002",
      orgProfileId: ORG_ID,
      testName: "Business Continuity Walkthrough - Cloud Provider Outage",
      testType: "walkthrough" as const,
      testDate: daysAgo(120),
      duration: 90,
      scenario:
        "Simulated major AWS regional outage affecting all services. Team walks through BCP procedures for maintaining operations using backup procedures and manual processes.",
      objectives: [
        "Validate BCP activation procedures",
        "Test manual fallback operations",
        "Verify customer communication procedures",
        "Assess team readiness for extended outage",
      ],
      participants: [CEO_USER_ID],
      facilitator: CEO_USER_ID,
      status: "passed_with_findings" as const,
      rtoAchieved: 6,
      rpoAchieved: 2,
      findings: [
        "Manual processes for compliance reporting need more detailed documentation",
        "Customer notification templates need updating for cloud outage scenario",
      ],
      issuesIdentified: ["No documented procedure for switching to backup communication channels"],
      lessonsLearned:
        "BCP is fundamentally sound but some manual fallback procedures need more detailed step-by-step documentation. Team demonstrated good adaptability but formal procedures would reduce recovery time.",
      actionItems: [
        {
          item: "Create detailed manual compliance reporting procedures",
          owner: "Compliance Officer",
          dueDate: "2025-11-30",
          status: "completed",
        },
        {
          item: "Update customer notification templates",
          owner: "CEO",
          dueDate: "2025-12-15",
          status: "completed",
        },
        {
          item: "Document backup communication channel procedures",
          owner: "CISO",
          dueDate: "2025-12-31",
          status: "completed",
        },
      ],
      testReportUrl: "/docs/bcdr/test-reports/walkthrough-cloud-outage-2025.pdf",
    },
    {
      id: "seed-audit-bcdrt-003",
      planId: "seed-audit-bcdr-004",
      orgProfileId: ORG_ID,
      testName: "Data Recovery Simulation - Database Restore",
      testType: "simulation" as const,
      testDate: daysAgo(45),
      duration: 180,
      scenario:
        "Full simulation of database restoration from point-in-time backup. Includes PostgreSQL cluster recovery, data integrity verification, and application reconnection.",
      objectives: [
        "Validate backup integrity",
        "Test point-in-time recovery procedure",
        "Verify data integrity post-restoration",
        "Measure actual RTO and RPO",
      ],
      participants: [CEO_USER_ID],
      facilitator: CEO_USER_ID,
      status: "passed" as const,
      rtoAchieved: 2,
      rpoAchieved: 1,
      findings: [
        "Recovery completed within RTO/RPO objectives",
        "Data integrity checksums verified successfully",
      ],
      issuesIdentified: [],
      lessonsLearned:
        "Database recovery procedures are well-documented and effective. Point-in-time recovery achieved within 22 minutes RPO (target 30 min) and 95 minutes RTO (target 120 min). Recommend maintaining current backup schedule.",
      actionItems: [],
      testReportUrl: "/docs/bcdr/test-reports/simulation-db-restore-2025.pdf",
    },
    {
      id: "seed-audit-bcdrt-004",
      planId: "seed-audit-bcdr-003",
      orgProfileId: ORG_ID,
      testName: "Crisis Communication Tabletop - Data Breach Notification",
      testType: "tabletop" as const,
      testDate: daysAgo(120),
      duration: 90,
      scenario:
        "Simulated personal data breach requiring GDPR Article 33 notification to supervisory authority within 72 hours and Article 34 notification to affected data subjects.",
      objectives: [
        "Validate breach notification procedures",
        "Test regulatory reporting timeline",
        "Verify internal communication chain",
        "Assess data subject notification readiness",
      ],
      participants: [CEO_USER_ID],
      facilitator: CEO_USER_ID,
      status: "passed" as const,
      rtoAchieved: 1,
      rpoAchieved: 0,
      findings: [
        "Breach notification template ready for immediate use",
        "Supervisory authority contact details current and verified",
      ],
      issuesIdentified: [],
      lessonsLearned:
        "Crisis communication procedures for data breach notification are well-prepared. Team demonstrated clear understanding of GDPR notification requirements and internal escalation procedures. DPO effectively led the notification drafting process.",
      actionItems: [],
      testReportUrl: "/docs/bcdr/test-reports/tabletop-breach-comms-2025.pdf",
    },
  ];

  for (const t of tests) {
    await db.insert(bcdrTests).values(t).onConflictDoNothing();
  }
  logger.info(
    `[AuditReadinessSeed] Seeded ${plans.length} BCDR plans and ${tests.length} BCDR tests`,
  );
}

async function seedIncidents() {
  const incidentData = [
    {
      id: "seed-audit-inc-001",
      title: "Phishing Simulation Exercise - Q3 2025",
      desc: "Planned phishing simulation exercise targeting all staff. Tested employee ability to recognize and report suspicious emails.",
      severity: "medium" as const,
      status: "closed",
      systems: "Email systems, Security Awareness Platform",
      response:
        "Simulation executed as planned. 87% of staff correctly identified and reported the phishing email. 3 staff members clicked the link and were assigned additional training.",
      lessons:
        "Security awareness training is effective. Recommend continuing quarterly simulations with increasing sophistication.",
      mock: true,
      mockId: 1,
      resolvedBy: CEO_USER_ID,
      resolvedAt: daysAgo(150),
    },
    {
      id: "seed-audit-inc-002",
      title: "Incident Response Drill - Ransomware Scenario",
      desc: "Planned incident response drill simulating a ransomware attack on production systems. Full team mobilization and response procedure test.",
      severity: "high" as const,
      status: "closed",
      systems: "All production systems (simulated)",
      response:
        "IR team mobilized within 10 minutes. Containment procedures executed within 30 minutes. Communication chain activated. Full recovery procedures tested.",
      lessons:
        "Incident response procedures are effective. Team response time within SLA. Communication chain needs one update for after-hours contact.",
      mock: true,
      mockId: 2,
      resolvedBy: CEO_USER_ID,
      resolvedAt: daysAgo(100),
    },
    {
      id: "seed-audit-inc-003",
      title: "Failed Login Attempts from Suspicious IP Range",
      desc: "Monitoring detected 47 failed login attempts from a suspicious IP range (Eastern Europe) targeting API authentication endpoints over 2-hour window.",
      severity: "low" as const,
      status: "closed",
      systems: "API Gateway, Authentication Service",
      response:
        "IP range blocked at WAF level. API keys for targeted accounts rotated. Enhanced monitoring enabled for 48 hours. No successful unauthorized access detected.",
      lessons:
        "Rate limiting and geographic IP restrictions effective. Consider implementing adaptive authentication for API endpoints.",
      mock: false,
      mockId: null,
      resolvedBy: CEO_USER_ID,
      resolvedAt: daysAgo(80),
    },
    {
      id: "seed-audit-inc-004",
      title: "SSL Certificate Expiry Warning",
      desc: "Monitoring alert triggered for SSL certificate approaching expiry on staging environment. Certificate due to expire in 7 days.",
      severity: "medium" as const,
      status: "closed",
      systems: "Staging environment, Certificate Management",
      response:
        "Certificate renewed immediately. Automated certificate renewal process verified and fixed for staging environment. All certificates across environments audited.",
      lessons:
        "Implement automated certificate management (Let's Encrypt/ACM) for all environments. Add certificate expiry monitoring with 30-day warning threshold.",
      mock: false,
      mockId: null,
      resolvedBy: CEO_USER_ID,
      resolvedAt: daysAgo(60),
    },
    {
      id: "seed-audit-inc-005",
      title: "Unauthorized Access Attempt on Admin Panel",
      desc: "Security monitoring detected unauthorized access attempt on admin panel using a previously deactivated user account. Account had been deactivated but session token not properly invalidated.",
      severity: "high" as const,
      status: "closed",
      systems: "Admin Panel, Session Management, IAM",
      response:
        "Session immediately terminated. All active sessions for deactivated accounts force-revoked. Session invalidation bug fixed in authentication service. Security audit of all deactivated accounts completed.",
      lessons:
        "Implement immediate session invalidation upon account deactivation. Add automated session cleanup job. Enhanced monitoring for deactivated account activity.",
      mock: false,
      mockId: null,
      resolvedBy: CEO_USER_ID,
      resolvedAt: daysAgo(40),
    },
    {
      id: "seed-audit-inc-006",
      title: "Slow Database Query Affecting Compliance Dashboard",
      desc: "Compliance dashboard experiencing slow load times (>10 seconds) due to unoptimized query on audit evidence table. Affecting user experience but not security.",
      severity: "low" as const,
      status: "open",
      systems: "PostgreSQL Database, Compliance Dashboard",
      response:
        "Query optimization in progress. Temporary caching layer implemented to improve user experience while permanent fix is deployed.",
      lessons: null,
      mock: false,
      mockId: null,
      resolvedBy: null,
      resolvedAt: null,
    },
  ];

  const records = incidentData.map((inc) => ({
    id: inc.id,
    orgProfileId: ORG_ID,
    title: inc.title,
    description: inc.desc,
    severity: inc.severity,
    status: inc.status,
    affectedSystems: inc.systems,
    responseActions: inc.response,
    lessonsLearned: inc.lessons,
    reportedBy: CEO_USER_ID,
    resolvedBy: inc.resolvedBy,
    resolvedAt: inc.resolvedAt,
    isMockDrill: inc.mock,
    mockDrillId: inc.mockId,
  }));

  for (const r of records) {
    await db.insert(incidents).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} incidents`);
}

async function seedAuditFindings() {
  const findings = [
    {
      id: "seed-audit-af-001",
      num: "AF-2025-001",
      title: "Document Control Procedure Gaps",
      desc: "Internal audit identified that 3 operational documents were not following the established document control procedure. Documents lacked version numbers and approval signatures.",
      severity: "low" as const,
      source: "internal_audit" as const,
      auditName: "2025 Annual ISMS Audit",
      cat: "Documentation",
      framework: "ISO 27001",
      controls: ["A.5.1", "7.5"],
      systems: ["Document Management System"],
      riskRating: 4,
      impact:
        "Low risk of using outdated operational procedures. No impact on security controls effectiveness.",
      rootCause:
        "Document control procedure not communicated to all document owners. Some operational documents created before formal ISMS establishment.",
      corrective:
        "Updated all affected documents with proper version control. Communicated document control procedure to all staff.",
      preventive:
        "Implemented automated document control reminders. Added document template with mandatory version fields.",
      status: "verified_closed" as const,
      progress: 100,
      identifiedAt: dateStr(2025, 7, 15),
      acknowledgedAt: dateStr(2025, 7, 16),
      targetDate: dateStr(2025, 8, 31),
      actualDate: dateStr(2025, 8, 20),
      verifyDate: dateStr(2025, 9, 5),
      closedAt: dateStr(2025, 9, 5),
    },
    {
      id: "seed-audit-af-002",
      num: "AF-2025-002",
      title: "Risk Assessment Review Frequency",
      desc: "Two low-priority risks in the risk register had not been reviewed within the quarterly review frequency specified in the risk management procedure.",
      severity: "low" as const,
      source: "internal_audit" as const,
      auditName: "2025 Annual ISMS Audit",
      cat: "Risk Management",
      framework: "ISO 27001",
      controls: ["6.1.2"],
      systems: ["Risk Register"],
      riskRating: 6,
      impact:
        "Minor impact - risks were low-priority and their treatment status had not changed. No security control gaps resulted.",
      rootCause:
        "Manual risk review tracking. Quarterly review reminders not configured for individual risk items.",
      corrective:
        "Reviewed all overdue risk items. Updated risk register with current assessments.",
      preventive:
        "Implemented automated quarterly risk review reminders. Added risk review dashboard with overdue indicators.",
      status: "verified_closed" as const,
      progress: 100,
      identifiedAt: dateStr(2025, 7, 20),
      acknowledgedAt: dateStr(2025, 7, 21),
      targetDate: dateStr(2025, 9, 30),
      actualDate: dateStr(2025, 9, 15),
      verifyDate: dateStr(2025, 10, 1),
      closedAt: dateStr(2025, 10, 1),
    },
    {
      id: "seed-audit-af-003",
      num: "AF-2025-003",
      title: "Log Retention Configuration Inconsistency",
      desc: "Annex A controls audit identified that application log retention period was set to 30 days on 2 out of 8 systems, while the logging policy requires 90-day minimum retention.",
      severity: "medium" as const,
      source: "internal_audit" as const,
      auditName: "2025 Annex A Controls Audit",
      cat: "Technical Controls",
      framework: "ISO 27001",
      controls: ["A.8.15"],
      systems: ["Application Server 2", "Staging Environment"],
      riskRating: 9,
      impact:
        "Potential inability to investigate security incidents if logs needed beyond 30-day window on affected systems.",
      rootCause:
        "Default log retention configuration not overridden during system provisioning. Infrastructure as Code template missing log retention parameter.",
      corrective:
        "Updated log retention to 90 days on all affected systems. Verified retention configuration across all environments.",
      preventive:
        "Updated IaC templates to include mandatory 90-day log retention. Added log retention compliance check to deployment pipeline.",
      status: "verified_closed" as const,
      progress: 100,
      identifiedAt: dateStr(2025, 10, 12),
      acknowledgedAt: dateStr(2025, 10, 13),
      targetDate: dateStr(2025, 11, 30),
      actualDate: dateStr(2025, 11, 10),
      verifyDate: dateStr(2025, 11, 20),
      closedAt: dateStr(2025, 11, 20),
    },
    {
      id: "seed-audit-af-004",
      num: "AF-2025-004",
      title: "Security Awareness Training Records Format",
      desc: "Self-assessment identified that training completion records for 2 employees were stored in email confirmations rather than the centralized training management system.",
      severity: "informational" as const,
      source: "self_assessment" as const,
      auditName: "Q3 2025 Self-Assessment",
      cat: "Training",
      framework: "SOC 2",
      controls: ["A.6.3"],
      systems: ["Training Management System"],
      riskRating: 2,
      impact:
        "No impact on training effectiveness. Records exist but not in the centralized system, making reporting slightly inefficient.",
      rootCause:
        "Two employees completed external training and confirmation was sent via email. Manual entry process into training system was delayed.",
      corrective: "Entered missing training records into centralized training management system.",
      preventive:
        "Established process for external training completion to be recorded in centralized system within 5 business days.",
      status: "remediation_complete" as const,
      progress: 100,
      identifiedAt: dateStr(2025, 9, 5),
      acknowledgedAt: dateStr(2025, 9, 6),
      targetDate: dateStr(2025, 10, 15),
      actualDate: dateStr(2025, 9, 20),
      verifyDate: null,
      closedAt: null,
    },
    {
      id: "seed-audit-af-005",
      num: "AF-2025-005",
      title: "Vendor Security Assessment Documentation",
      desc: "Self-assessment identified that vendor security assessment documentation for 1 non-critical vendor was missing the risk acceptance sign-off.",
      severity: "low" as const,
      source: "self_assessment" as const,
      auditName: "Q4 2025 Self-Assessment",
      cat: "Vendor Management",
      framework: "ISO 27001",
      controls: ["A.5.19", "A.5.20"],
      systems: ["Vendor Risk Management"],
      riskRating: 4,
      impact:
        "Non-critical vendor with limited data access. Risk assessment was completed but formal sign-off not recorded.",
      rootCause:
        "Vendor risk assessment workflow did not enforce mandatory sign-off step before completion.",
      corrective:
        "Obtained risk acceptance sign-off for affected vendor assessment. Reviewed all vendor assessments for completeness.",
      preventive:
        "Updated vendor risk assessment workflow to require mandatory sign-off. Added validation check before assessment can be marked complete.",
      status: "in_remediation" as const,
      progress: 70,
      identifiedAt: dateStr(2025, 12, 1),
      acknowledgedAt: dateStr(2025, 12, 2),
      targetDate: dateStr(2026, 1, 31),
      actualDate: null,
      verifyDate: null,
      closedAt: null,
    },
    {
      id: "seed-audit-af-006",
      num: "AF-2025-006",
      title: "Access Review Campaign Timeliness",
      desc: "Self-assessment noted that Q4 2025 access review campaign completion was delayed by 5 days beyond the planned end date.",
      severity: "informational" as const,
      source: "self_assessment" as const,
      auditName: "Q4 2025 Self-Assessment",
      cat: "Access Control",
      framework: "SOC 2",
      controls: ["A.5.15", "A.5.18"],
      systems: ["IAM", "Access Review Platform"],
      riskRating: 3,
      impact:
        "Minor procedural delay. All reviews were completed and no access gaps were identified during the review period.",
      rootCause:
        "Reviewer was on planned leave during the review window. Backup reviewer process not yet established.",
      corrective:
        "Completed all outstanding access reviews. Results confirmed no inappropriate access.",
      preventive:
        "Established backup reviewer process. Added reviewer availability check before campaign scheduling.",
      status: "verification_pending" as const,
      progress: 90,
      identifiedAt: dateStr(2025, 11, 5),
      acknowledgedAt: dateStr(2025, 11, 6),
      targetDate: dateStr(2025, 12, 31),
      actualDate: dateStr(2025, 12, 15),
      verifyDate: null,
      closedAt: null,
    },
  ];

  const records = findings.map((f) => ({
    id: f.id,
    orgProfileId: ORG_ID,
    findingNumber: f.num,
    title: f.title,
    description: f.desc,
    severity: f.severity,
    source: f.source,
    auditName: f.auditName,
    auditDate: f.identifiedAt,
    category: f.cat,
    affectedControls: f.controls,
    affectedSystems: f.systems,
    complianceFramework: f.framework,
    riskRating: f.riskRating,
    businessImpact: f.impact,
    ownerId: CEO_USER_ID,
    ownerDepartment: "Information Security",
    assignedTo: CEO_USER_ID,
    rootCause: f.rootCause,
    correctiveAction: f.corrective,
    preventiveAction: f.preventive,
    remediationPlan: f.corrective,
    remediationSteps: [
      { step: "Identify root cause", status: "completed", dueDate: f.acknowledgedAt.toISOString() },
      {
        step: "Implement corrective action",
        status: f.actualDate ? "completed" : "in_progress",
        dueDate: f.targetDate.toISOString(),
      },
      {
        step: "Verify effectiveness",
        status: f.verifyDate ? "completed" : "pending",
        dueDate: f.targetDate.toISOString(),
      },
    ],
    identifiedAt: f.identifiedAt,
    acknowledgedAt: f.acknowledgedAt,
    targetRemediationDate: f.targetDate,
    actualRemediationDate: f.actualDate,
    verificationDate: f.verifyDate,
    closedAt: f.closedAt,
    verifiedBy: f.verifyDate ? CEO_USER_ID : null,
    verificationMethod: f.verifyDate ? "Evidence review and retest" : null,
    verificationEvidence: f.verifyDate
      ? "Verified through system configuration review and evidence sampling"
      : null,
    retestResults: f.verifyDate
      ? "Retest confirmed corrective action effective. No recurrence."
      : null,
    status: f.status,
    progressPercent: f.progress,
    riskAccepted: false,
    riskAcceptedBy: null,
    riskAcceptanceReason: null,
    riskAcceptanceExpiry: null,
    comments: [
      {
        author: CEO_NAME,
        date: f.acknowledgedAt.toISOString(),
        text: "Finding acknowledged and assigned for remediation.",
      },
    ],
    attachments: [],
  }));

  for (const r of records) {
    await db.insert(auditFindings).values(r).onConflictDoNothing();
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} audit findings`);
}

async function seedChangeRequests() {
  const changes = [
    {
      id: "seed-audit-cr-001",
      num: "CHG-HG-2025-001",
      type: "standard" as const,
      title: "Deploy MFA for All Administrative Accounts",
      desc: "Enable multi-factor authentication for all administrative accounts across production systems.",
      justification: "Required for ISO 27001 A.8.5 compliance and SOC 2 CC6.1.",
      risk: "low",
      impact: "Brief authentication flow change for admin users",
      backout: "Disable MFA requirement and revert to password-only authentication.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-002",
      num: "CHG-HG-2025-002",
      type: "standard" as const,
      title: "Upgrade WAF Rules to v3.2",
      desc: "Update Web Application Firewall rules to latest OWASP Core Rule Set v3.2.",
      justification: "Enhanced protection against emerging web application attack vectors.",
      risk: "low",
      impact: "Potential for false positives during initial tuning period",
      backout: "Revert to previous WAF rule set v3.1.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-003",
      num: "CHG-HG-2025-003",
      type: "normal" as const,
      title: "Network Segmentation for Compliance Systems",
      desc: "Implement network segmentation to isolate compliance and audit systems from general corporate network.",
      justification: "Required for SOC 2 CC6.6 boundary protection and defense-in-depth.",
      risk: "medium",
      impact: "Network topology change requiring application connection string updates",
      backout: "Remove network ACLs and revert to flat network topology.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-004",
      num: "CHG-HG-2025-004",
      type: "standard" as const,
      title: "Implement Automated Log Retention Policy",
      desc: "Deploy automated log lifecycle management to enforce 90-day retention policy across all systems.",
      justification: "Remediation of audit finding AF-2025-003. ISO 27001 A.8.15 compliance.",
      risk: "low",
      impact: "Minimal - automated process runs in background",
      backout: "Disable automated retention management and revert to manual process.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-005",
      num: "CHG-HG-2025-005",
      type: "emergency" as const,
      title: "Critical Security Patch - Session Management",
      desc: "Emergency deployment of session invalidation fix for deactivated user accounts.",
      justification:
        "Remediation of security incident INC-2025-005. Prevents unauthorized access via stale sessions.",
      risk: "medium",
      impact: "All active sessions will be validated against account status",
      backout: "Revert authentication service to previous version v2.3.1.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-006",
      num: "CHG-HG-2025-006",
      type: "standard" as const,
      title: "Deploy Vulnerability Scanning Agent Update",
      desc: "Update vulnerability scanning agents to latest version with improved detection capabilities.",
      justification: "Maintain current vulnerability detection coverage for ISO 27001 A.8.8.",
      risk: "low",
      impact: "Scanning agents restart required on all servers",
      backout: "Rollback agent to previous version v4.1.0.",
      status: "completed" as const,
    },
    {
      id: "seed-audit-cr-007",
      num: "CHG-HG-2025-007",
      type: "normal" as const,
      title: "Implement Automated Access Review Platform",
      desc: "Deploy automated access review campaign management platform with scheduled review workflows.",
      justification: "Improve access review efficiency for ISO 27001 A.5.15 and SOC 2 CC6.1.",
      risk: "medium",
      impact: "New workflow for access review management. Training required for reviewers.",
      backout: "Revert to manual access review spreadsheet process.",
      status: "approved" as const,
    },
    {
      id: "seed-audit-cr-008",
      num: "CHG-HG-2026-001",
      type: "normal" as const,
      title: "SIEM Integration with Cloud Infrastructure",
      desc: "Integrate cloud infrastructure logging with centralized SIEM platform for real-time security monitoring.",
      justification: "Enhanced monitoring capability for ISO 27001 A.8.16 and SOC 2 CC7.2.",
      risk: "medium",
      impact: "Increased log volume to SIEM. Potential alert tuning needed.",
      backout: "Disconnect cloud log forwarding and revert to manual log review.",
      status: "submitted" as const,
    },
  ];

  const records = changes.map((c, i) => ({
    id: c.id,
    orgProfileId: ORG_ID,
    changeNumber: c.num,
    title: c.title,
    description: c.desc,
    changeType: c.type,
    justification: c.justification,
    riskAssessment: `Risk level: ${c.risk}. ${c.impact}`,
    riskLevel: c.risk,
    impactAssessment: c.impact,
    backoutPlan: c.backout,
    requestedBy: CEO_USER_ID,
    requestedAt: daysAgo(200 - i * 25),
    approvedBy: c.status !== "submitted" ? CEO_USER_ID : null,
    approvedAt: c.status !== "submitted" ? daysAgo(196 - i * 25) : null,
    scheduledStart: daysAgo(195 - i * 25),
    scheduledEnd: daysAgo(193 - i * 25),
    actualStart: c.status === "completed" ? daysAgo(195 - i * 25) : null,
    actualEnd: c.status === "completed" ? daysAgo(193 - i * 25) : null,
    status: c.status,
    affectedSystems: "Production Infrastructure",
    testingRequired: true,
    testingCompleted: c.status === "completed",
    evidenceLinks:
      c.status === "completed"
        ? {
            commitHash: `abc${i}def`,
            testResults: "all_passed",
            deploymentLog: `deploy-${c.num}.log`,
          }
        : null,
  }));

  for (const r of records) {
    await db.execute(sql`
      INSERT INTO change_requests (id, org_profile_id, change_number, change_type, title, description, justification, risk_assessment, risk_level, impact_assessment, backout_plan, requested_by, requested_at, approved_by, approved_at, scheduled_start, scheduled_end, actual_start, actual_end, status, affected_systems, testing_required, testing_completed, evidence_links)
      VALUES (${r.id}, ${r.orgProfileId}, ${r.changeNumber}, ${r.changeType}, ${r.title}, ${r.description}, ${r.justification}, ${r.riskAssessment}, ${r.riskLevel}, ${r.impactAssessment}, ${r.backoutPlan}, ${r.requestedBy}, ${r.requestedAt}, ${r.approvedBy}, ${r.approvedAt}, ${r.scheduledStart}, ${r.scheduledEnd}, ${r.actualStart}, ${r.actualEnd}, ${r.status}, ${r.affectedSystems}, ${r.testingRequired}, ${r.testingCompleted}, ${r.evidenceLinks ? JSON.stringify(r.evidenceLinks) : null}::jsonb)
      ON CONFLICT DO NOTHING
    `);
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} change requests`);
}

async function seedDocumentVersions() {
  const docs = [
    {
      docId: "ISMS-POL-001",
      name: "Information Security Management System Policy",
      version: "3.0",
      changeType: "major" as const,
      status: "published" as const,
      desc: "Annual policy review. Updated scope to include blockchain compliance services. Added AI risk management section.",
      content:
        "ISMS Policy v3.0 - Defines the scope, objectives, and framework for information security management at Halogate.",
      reaccept: true,
    },
    {
      docId: "ISMS-POL-001",
      name: "Information Security Management System Policy",
      version: "2.0",
      changeType: "major" as const,
      status: "superseded" as const,
      desc: "Initial formal ISMS policy. Established scope, objectives, and management commitment.",
      content: "ISMS Policy v2.0 - Initial formal information security policy for Halogate.",
      reaccept: true,
    },
    {
      docId: "RISK-TP-001",
      name: "Risk Treatment Plan",
      version: "2.0",
      changeType: "major" as const,
      status: "published" as const,
      desc: "Updated risk treatment plans following annual risk reassessment. Added blockchain-specific risk treatments.",
      content:
        "Risk Treatment Plan v2.0 - Comprehensive treatment plans for all identified information security risks.",
      reaccept: false,
    },
    {
      docId: "ACC-USE-001",
      name: "Acceptable Use Policy",
      version: "1.1",
      changeType: "minor" as const,
      status: "published" as const,
      desc: "Minor updates to acceptable use guidelines. Added remote work provisions and BYOD requirements.",
      content:
        "Acceptable Use Policy v1.1 - Defines acceptable use of organizational information assets.",
      reaccept: false,
    },
    {
      docId: "DATA-CLS-001",
      name: "Data Classification Policy",
      version: "2.0",
      changeType: "major" as const,
      status: "published" as const,
      desc: "Major revision to align with ISO 27001 A.5.12-5.13. Added blockchain data classification categories.",
      content:
        "Data Classification Policy v2.0 - Framework for classifying and handling organizational data.",
      reaccept: true,
    },
    {
      docId: "INC-RSP-001",
      name: "Incident Response Plan",
      version: "2.1",
      changeType: "minor" as const,
      status: "published" as const,
      desc: "Updated contact information and escalation procedures. Added GDPR breach notification workflow.",
      content:
        "Incident Response Plan v2.1 - Procedures for detecting, responding to, and recovering from security incidents.",
      reaccept: false,
    },
    {
      docId: "BCDR-PLN-001",
      name: "Business Continuity and Disaster Recovery Plan",
      version: "2.0",
      changeType: "major" as const,
      status: "published" as const,
      desc: "Comprehensive update following BCDR testing program. Updated RTO/RPO targets and recovery procedures.",
      content:
        "BCDR Plan v2.0 - Plans for maintaining business operations and recovering from disasters.",
      reaccept: true,
    },
    {
      docId: "ACC-CTL-001",
      name: "Access Control Policy",
      version: "1.2",
      changeType: "minor" as const,
      status: "published" as const,
      desc: "Added MFA requirements for all admin accounts. Updated access review procedures.",
      content: "Access Control Policy v1.2 - Defines access control requirements and procedures.",
      reaccept: false,
    },
    {
      docId: "VND-RSK-001",
      name: "Vendor Risk Management Policy",
      version: "1.0",
      changeType: "major" as const,
      status: "published" as const,
      desc: "Initial vendor risk management policy. Defines vendor assessment requirements and ongoing monitoring.",
      content:
        "Vendor Risk Management Policy v1.0 - Framework for assessing and managing third-party vendor risks.",
      reaccept: false,
    },
    {
      docId: "SOA-001",
      name: "Statement of Applicability",
      version: "1.1",
      changeType: "minor" as const,
      status: "published" as const,
      desc: "Updated control justifications following Annex A controls audit. Added new control implementations.",
      content:
        "Statement of Applicability v1.1 - Documents all Annex A controls with applicability status and justification.",
      reaccept: false,
    },
  ];

  const hashStr = (s: string): string => {
    let h = 0;
    for (let j = 0; j < s.length; j++) h = ((h << 5) - h + s.charCodeAt(j)) | 0;
    return Math.abs(h).toString(16).padStart(64, "0");
  };

  for (let i = 0; i < docs.length; i++) {
    const d = docs[i];
    try {
      await db
        .insert(documentVersions)
        .values({
          documentId: d.docId,
          documentName: d.name,
          version: d.version,
          effectiveDate: daysAgo(180 - i * 15),
          createdDate: daysAgo(185 - i * 15),
          createdBy: CEO_NAME,
          status: d.status,
          changeType: d.changeType,
          changeDescription: d.desc,
          previousVersionId: null,
          requiresReacceptance: d.reaccept,
          notificationSent: true,
          notificationDate: daysAgo(180 - i * 15),
          content: d.content,
          checksum: hashStr(`${d.docId}-${d.version}-${i}`),
        })
        .onConflictDoNothing();
    } catch (e: any) {
      logger.warn(`[AuditReadinessSeed] document_versions skip: ${e.message}`);
    }
  }
  logger.info(`[AuditReadinessSeed] Seeded ${docs.length} document versions`);
}

async function seedChainEvidence() {
  const hashStr = (s: string): string => {
    let h = 0;
    for (let j = 0; j < s.length; j++) h = ((h << 5) - h + s.charCodeAt(j)) | 0;
    return Math.abs(h).toString(16).padStart(64, "0");
  };

  const records = [
    {
      id: "seed-audit-ce-001",
      orgProfileId: ORG_ID,
      network: "ethereum-sepolia" as const,
      evidenceType: "transaction" as const,
      subjectAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD78",
      txHash: "0xa1b2c3d4e5f6789012345678901234567890123456789012345678901234abcd",
      blockNumber: 5000100,
      blockHash: "0xf1e2d3c4b5a6978812345678901234567890123456789012345678901234efgh",
      blockTimestamp: daysAgo(60),
      dataHash: hashStr("soc2-attestation-q3-2025"),
      merkleRoot: hashStr("merkle-soc2-q3"),
      rawPayload: {
        type: "compliance_attestation",
        framework: "SOC 2",
        period: "Q3 2025",
        hash: hashStr("soc2-report-q3"),
      },
      normalizedData: {
        attestationType: "SOC 2 Type I",
        auditPeriod: "Q3 2025",
        result: "Clean opinion",
        auditor: "External Auditor",
      },
      capturedBy: "halogate-chain-connector",
      retentionExpiry: daysFromNow(365 * 7),
      isVerified: true,
      verifiedAt: daysAgo(59),
      complianceUse: ["audit_trail", "compliance_attestation"],
      previousHash: null,
    },
    {
      id: "seed-audit-ce-002",
      orgProfileId: ORG_ID,
      network: "ethereum-sepolia" as const,
      evidenceType: "transaction" as const,
      subjectAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD78",
      txHash: "0xb2c3d4e5f6a789012345678901234567890123456789012345678901234bcde",
      blockNumber: 5000200,
      blockHash: "0xe2d3c4b5a6f978812345678901234567890123456789012345678901234fghi",
      blockTimestamp: daysAgo(45),
      dataHash: hashStr("iso27001-policy-attestation"),
      merkleRoot: hashStr("merkle-iso-policy"),
      rawPayload: {
        type: "policy_attestation",
        framework: "ISO 27001",
        document: "ISMS Policy v3.0",
        hash: hashStr("isms-policy-v3"),
      },
      normalizedData: {
        attestationType: "Policy Publication",
        documentVersion: "3.0",
        approvedBy: CEO_NAME,
        effectiveDate: daysAgo(45).toISOString(),
      },
      capturedBy: "halogate-chain-connector",
      retentionExpiry: daysFromNow(365 * 7),
      isVerified: true,
      verifiedAt: daysAgo(44),
      complianceUse: ["audit_trail", "policy_attestation"],
      previousHash: "0xa1b2c3d4e5f6789012345678901234567890123456789012345678901234abcd",
    },
    {
      id: "seed-audit-ce-003",
      orgProfileId: ORG_ID,
      network: "ethereum-sepolia" as const,
      evidenceType: "transaction" as const,
      subjectAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD78",
      txHash: "0xc3d4e5f6a7b889012345678901234567890123456789012345678901234cdef",
      blockNumber: 5000300,
      blockHash: "0xd3c4b5a6f7e878812345678901234567890123456789012345678901234ghij",
      blockTimestamp: daysAgo(30),
      dataHash: hashStr("risk-assessment-annual-2025"),
      merkleRoot: hashStr("merkle-risk-annual"),
      rawPayload: {
        type: "risk_assessment_attestation",
        framework: "ISO 27001",
        assessment: "Annual Risk Assessment 2025",
        totalRisks: 15,
        treatedRisks: 14,
      },
      normalizedData: {
        attestationType: "Risk Assessment",
        assessmentPeriod: "2025",
        totalRisks: 15,
        highRisks: 3,
        acceptedRisks: 1,
      },
      capturedBy: "halogate-chain-connector",
      retentionExpiry: daysFromNow(365 * 7),
      isVerified: true,
      verifiedAt: daysAgo(29),
      complianceUse: ["audit_trail", "risk_attestation"],
      previousHash: "0xb2c3d4e5f6a789012345678901234567890123456789012345678901234bcde",
    },
    {
      id: "seed-audit-ce-004",
      orgProfileId: ORG_ID,
      network: "ethereum-sepolia" as const,
      evidenceType: "transaction" as const,
      subjectAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD78",
      txHash: "0xd4e5f6a7b8c989012345678901234567890123456789012345678901234defg",
      blockNumber: 5000400,
      blockHash: "0xc4b5a6f7e8d778812345678901234567890123456789012345678901234hijk",
      blockTimestamp: daysAgo(15),
      dataHash: hashStr("mgmt-review-q4-2025-attestation"),
      merkleRoot: hashStr("merkle-mgmt-q4"),
      rawPayload: {
        type: "management_review_attestation",
        framework: "ISO 27001",
        review: "Q4 2025 Management Review",
        clause: "9.3",
      },
      normalizedData: {
        attestationType: "Management Review",
        reviewPeriod: "Q4 2025",
        chairperson: CEO_NAME,
        status: "completed",
      },
      capturedBy: "halogate-chain-connector",
      retentionExpiry: daysFromNow(365 * 7),
      isVerified: true,
      verifiedAt: daysAgo(14),
      complianceUse: ["audit_trail", "management_review_attestation"],
      previousHash: "0xc3d4e5f6a7b889012345678901234567890123456789012345678901234cdef",
    },
    {
      id: "seed-audit-ce-005",
      orgProfileId: ORG_ID,
      network: "ethereum-sepolia" as const,
      evidenceType: "transaction" as const,
      subjectAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD78",
      txHash: "0xe5f6a7b8c9d089012345678901234567890123456789012345678901234efgh",
      blockNumber: 5000500,
      blockHash: "0xb5a6f7e8d9c678812345678901234567890123456789012345678901234ijkl",
      blockTimestamp: daysAgo(5),
      dataHash: hashStr("internal-audit-2025-attestation"),
      merkleRoot: hashStr("merkle-audit-2025"),
      rawPayload: {
        type: "audit_completion_attestation",
        framework: "ISO 27001",
        auditPlan: "IAP-2025-001",
        clause: "9.2",
        findingsCount: 2,
        majorNC: 0,
      },
      normalizedData: {
        attestationType: "Internal Audit Completion",
        auditYear: 2025,
        totalFindings: 2,
        majorNonconformities: 0,
        minorNonconformities: 2,
      },
      capturedBy: "halogate-chain-connector",
      retentionExpiry: daysFromNow(365 * 7),
      isVerified: true,
      verifiedAt: daysAgo(4),
      complianceUse: ["audit_trail", "audit_attestation"],
      previousHash: "0xd4e5f6a7b8c989012345678901234567890123456789012345678901234defg",
    },
  ];

  for (const r of records) {
    await db.execute(sql`
      INSERT INTO chain_evidence (id, org_id, network, evidence_type, subject_address, tx_hash, block_number, block_hash, block_timestamp, data_hash, merkle_root, raw_payload, normalized_data, captured_at, captured_by, retention_expiry, is_verified, verified_at, compliance_use, previous_hash)
      VALUES (${r.id}, ${ORG_ID}, ${r.network}, ${r.evidenceType}, ${r.subjectAddress}, ${r.txHash}, ${r.blockNumber}, ${r.blockHash}, ${r.blockTimestamp}, ${r.dataHash}, ${r.merkleRoot}, ${JSON.stringify(r.rawPayload)}::jsonb, ${JSON.stringify(r.normalizedData)}::jsonb, ${r.blockTimestamp}, ${r.capturedBy}, ${r.retentionExpiry}, ${r.isVerified}, ${r.verifiedAt}, ${`{${r.complianceUse.join(",")}}`}, ${r.previousHash})
      ON CONFLICT DO NOTHING
    `);
  }
  logger.info(`[AuditReadinessSeed] Seeded ${records.length} chain evidence records`);
}

export async function seedAuditReadinessData() {
  logger.info("[AuditReadinessSeed] Starting audit readiness data seeding for Halogate org...");

  const seeders: { name: string; fn: () => Promise<void> }[] = [
    { name: "ISMS Role Descriptions", fn: seedIsmsRoleDescriptions },
    { name: "Org Chart Artifacts", fn: seedOrgChartArtifacts },
    { name: "Background Checks", fn: seedBackgroundChecks },
    { name: "Competence Matrix", fn: seedCompetenceMatrix },
    { name: "Training Completions", fn: seedTrainingCompletions },
    { name: "Training Assignments", fn: seedTrainingAssignments },
    { name: "Management Reviews", fn: seedManagementReviews },
    { name: "Internal Audit Plans", fn: seedInternalAuditPlans },
    { name: "Risk Register", fn: seedRiskRegister },
    { name: "Access Reviews", fn: seedAccessReviews },
    { name: "BCDR Plans & Tests", fn: seedBcdrPlansAndTests },
    { name: "Incidents", fn: seedIncidents },
    { name: "Audit Findings", fn: seedAuditFindings },
    { name: "Change Requests", fn: seedChangeRequests },
    { name: "Document Versions", fn: seedDocumentVersions },
    { name: "Chain Evidence", fn: seedChainEvidence },
  ];

  for (const seeder of seeders) {
    try {
      await seeder.fn();
    } catch (error: any) {
      logger.error(`[AuditReadinessSeed] Failed to seed ${seeder.name}: ${error.message}`);
    }
  }

  logger.info("[AuditReadinessSeed] Audit readiness data seeding complete.");
}
