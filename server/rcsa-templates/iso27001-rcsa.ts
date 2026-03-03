/**
 * ISO 27001:2022 RCSA-Enhanced Control Templates
 * 
 * This file contains 40+ Risk Control Self-Assessment (RCSA) enhanced controls
 * mapped to the ISO 27001:2022 Annex A categories:
 * A.5 Organizational Controls, A.6 People Controls, A.7 Physical Controls, A.8 Technological Controls
 */

export interface RCSARiskScoring {
  inherentLikelihood: 1 | 2 | 3 | 4 | 5;
  inherentImpact: 1 | 2 | 3 | 4 | 5;
  controlEffectiveness: 1 | 2 | 3 | 4 | 5;
  residualLikelihood: 1 | 2 | 3 | 4 | 5;
  residualImpact: 1 | 2 | 3 | 4 | 5;
}

export interface RCSATestProcedure {
  procedureId: string;
  description: string;
  testType: "inquiry" | "observation" | "inspection" | "reperformance";
  sampleSize: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automatable: boolean;
}

export interface RCSAEnhancedControl {
  controlId: string;
  framework: string;
  frameworkVersion: string;
  category: string;
  subcategory: string;
  title: string;
  controlStatement: {
    who: string;
    what: string;
    when: string;
    how: string;
    evidence: string[];
  };
  controlType: "preventive" | "detective" | "corrective" | "directive";
  riskScoring: RCSARiskScoring;
  testProcedures: RCSATestProcedure[];
  regulationMappings: string[];
  industryRelevance: string[];
  priority: "critical" | "high" | "medium" | "low";
  implementationGuidance: string;
  controlOwner: string;
  frequency: "continuous" | "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  automationLevel: "full" | "partial" | "manual";
  maturityLevel: "initial" | "developing" | "defined" | "managed" | "optimizing";
}

export function createRCSAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "ISO 27001",
    frameworkVersion: "2022",
  };
}

export const ISO27001_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // A.5 ORGANIZATIONAL CONTROLS - 10 Controls
  // ============================================================================

  // A.5.1 Policies for Information Security
  createRCSAControl({
    controlId: "ISO27001-A.5.1",
    category: "Organizational Controls",
    subcategory: "A.5: Information Security Policies",
    title: "Policies for Information Security",
    controlStatement: {
      who: "CISO and Information Security Governance Committee",
      what: "Define, approve, publish, and communicate information security policies and topic-specific policies that are appropriate to the organization",
      when: "Annual review cycle with updates upon significant organizational, regulatory, or threat landscape changes",
      how: "Through structured policy development lifecycle including risk assessment, stakeholder consultation, executive approval, controlled publication, and awareness communication",
      evidence: [
        "Approved information security policy document",
        "Topic-specific policy library with version control",
        "Policy approval workflow records",
        "Policy acknowledgment completion records",
        "Annual policy review meeting minutes"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.5.1-T1",
        description: "Verify information security policy is approved by management and communicated to all personnel",
        testType: "inspection",
        sampleSize: "100% of core policies",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.1-T2",
        description: "Review policy acknowledgment records for completeness",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.5.1-T3",
        description: "Verify policies are reviewed at planned intervals or upon significant changes",
        testType: "inspection",
        sampleSize: "10 randomly selected policies",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 24", "SOC2 CC1.4", "NIST CSF GV.PO-01", "HIPAA 164.316", "PCI-DSS 12.1"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology", "government"],
    priority: "critical",
    implementationGuidance: "Establish a policy framework with hierarchical structure (overarching policy, topic-specific policies, procedures). Use policy management platform with automated review reminders and acknowledgment tracking.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.5.2 Information Security Roles and Responsibilities
  createRCSAControl({
    controlId: "ISO27001-A.5.2",
    category: "Organizational Controls",
    subcategory: "A.5: Roles and Responsibilities",
    title: "Information Security Roles and Responsibilities",
    controlStatement: {
      who: "Human Resources and CISO",
      what: "Define and allocate information security responsibilities across all roles in the organization",
      when: "Upon role creation, modification, and annual review",
      how: "Through documented job descriptions, RACI matrices, organizational charts, and responsibility acknowledgment processes",
      evidence: [
        "Information security RACI matrix",
        "Job descriptions with security responsibilities",
        "Organizational chart showing security reporting lines",
        "Role-based security responsibility acknowledgments",
        "Security committee charter documents"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.5.2-T1",
        description: "Review RACI matrix for completeness against security functions",
        testType: "inspection",
        sampleSize: "100% of security functions",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.2-T2",
        description: "Verify job descriptions include security responsibilities",
        testType: "inspection",
        sampleSize: "25 randomly selected job descriptions",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.5.2-T3",
        description: "Interview personnel on understanding of security responsibilities",
        testType: "inquiry",
        sampleSize: "10 employees across departments",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 37-39", "SOC2 CC1.3", "NIST CSF GV.RR-01", "HIPAA 164.308(a)(2)", "PCI-DSS 12.4"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Create detailed RACI matrices for all security processes. Integrate security responsibilities into HR onboarding. Establish clear escalation paths and accountability structures.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // A.5.3 Segregation of Duties
  createRCSAControl({
    controlId: "ISO27001-A.5.3",
    category: "Organizational Controls",
    subcategory: "A.5: Segregation of Duties",
    title: "Segregation of Duties",
    controlStatement: {
      who: "IT Security and Access Management Team",
      what: "Segregate conflicting duties and areas of responsibility to reduce opportunities for unauthorized or unintentional modification or misuse of assets",
      when: "At system implementation, role assignment, and during quarterly access reviews",
      how: "Through role-based access control design, access matrix analysis, and automated SoD conflict detection tools",
      evidence: [
        "Segregation of duties matrix",
        "Role conflict analysis reports",
        "Compensating control documentation for approved exceptions",
        "Quarterly SoD review records",
        "Access provisioning approval workflows"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.5.3-T1",
        description: "Review SoD matrix for critical business processes",
        testType: "inspection",
        sampleSize: "All critical processes",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.5.3-T2",
        description: "Test for access conflicts using automated SoD analysis tools",
        testType: "reperformance",
        sampleSize: "100% of user access",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.5.3-T3",
        description: "Verify compensating controls for approved SoD exceptions",
        testType: "inspection",
        sampleSize: "All documented exceptions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC5.1", "NIST CSF PR.AC-04", "PCI-DSS 7.1", "SOX 404", "GDPR Art. 32"],
    industryRelevance: ["financial_services", "healthcare", "technology", "retail"],
    priority: "high",
    implementationGuidance: "Implement automated SoD analysis in IAM systems. Document all exceptions with compensating controls. Review high-risk role combinations quarterly.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.5.7 Threat Intelligence
  createRCSAControl({
    controlId: "ISO27001-A.5.7",
    category: "Organizational Controls",
    subcategory: "A.5: Threat Intelligence",
    title: "Threat Intelligence",
    controlStatement: {
      who: "Security Operations Center (SOC) and Threat Intelligence Team",
      what: "Collect and analyze information relating to information security threats to produce threat intelligence",
      when: "Continuous collection with daily analysis and weekly strategic intelligence reports",
      how: "Through threat feed integration, ISAC membership, dark web monitoring, vulnerability databases, and structured analysis methodologies",
      evidence: [
        "Threat intelligence platform dashboard reports",
        "Weekly threat briefing documents",
        "Threat indicator feeds and IOC databases",
        "ISAC membership and participation records",
        "Threat-informed defense adjustment records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.5.7-T1",
        description: "Verify threat intelligence feeds are active and being consumed",
        testType: "observation",
        sampleSize: "All configured threat feeds",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.5.7-T2",
        description: "Review threat intelligence reports for actionable content",
        testType: "inspection",
        sampleSize: "4 weekly reports",
        frequency: "monthly",
        automatable: false
      },
      {
        procedureId: "A.5.7-T3",
        description: "Verify integration of threat intelligence into security controls",
        testType: "reperformance",
        sampleSize: "5 recent threat indicators",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["NIST CSF ID.RA-02", "SOC2 CC3.2", "DORA Art. 13", "NIS2 Art. 21"],
    industryRelevance: ["all", "financial_services", "critical_infrastructure", "technology"],
    priority: "high",
    implementationGuidance: "Deploy threat intelligence platform with automated feed ingestion. Join relevant ISACs. Establish processes to operationalize intelligence into defensive measures.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.5.8 Information Security in Project Management
  createRCSAControl({
    controlId: "ISO27001-A.5.8",
    category: "Organizational Controls",
    subcategory: "A.5: Project Management Security",
    title: "Information Security in Project Management",
    controlStatement: {
      who: "Project Management Office (PMO) and Security Architecture Team",
      what: "Integrate information security requirements into project management lifecycle regardless of project type",
      when: "At project initiation, planning, execution phases, and project closure",
      how: "Through security gate reviews, risk assessments, security requirements checklists, and architecture review boards",
      evidence: [
        "Project security requirements templates",
        "Security gate review records",
        "Project risk assessments with security considerations",
        "Architecture review board meeting minutes",
        "Project closure security sign-off documents"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.5.8-T1",
        description: "Verify security requirements are documented for active projects",
        testType: "inspection",
        sampleSize: "10 randomly selected projects",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.5.8-T2",
        description: "Review security gate review completion for project milestones",
        testType: "inspection",
        sampleSize: "All projects passing gates in quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.5.8-T3",
        description: "Interview project managers on security integration processes",
        testType: "inquiry",
        sampleSize: "5 project managers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["NIST CSF ID.GV-03", "SOC2 CC6.1", "GDPR Art. 25", "PCI-DSS 6.5"],
    industryRelevance: ["all", "technology", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Embed security checkpoints in project methodology. Create security requirements templates for different project types. Establish architecture review board for significant projects.",
    controlOwner: "PMO Director",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // A.5.10 Acceptable Use of Information and Assets
  createRCSAControl({
    controlId: "ISO27001-A.5.10",
    category: "Organizational Controls",
    subcategory: "A.5: Acceptable Use",
    title: "Acceptable Use of Information and Other Associated Assets",
    controlStatement: {
      who: "CISO and Human Resources",
      what: "Establish, document, and communicate rules for acceptable use of information and other associated assets",
      when: "Upon employment, annually during awareness training, and when policies are updated",
      how: "Through acceptable use policy documentation, user agreements, awareness training modules, and acknowledgment tracking",
      evidence: [
        "Acceptable use policy document",
        "User acknowledgment records",
        "Awareness training completion records",
        "Policy violation tracking and resolution records",
        "Email/internet usage monitoring reports"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "A.5.10-T1",
        description: "Verify acceptable use policy acknowledgment completion rates",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.5.10-T2",
        description: "Review policy violation incidents and resolution effectiveness",
        testType: "inspection",
        sampleSize: "All violations in period",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.5.10-T3",
        description: "Test employee awareness of acceptable use requirements",
        testType: "inquiry",
        sampleSize: "15 randomly selected employees",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 29", "SOC2 CC1.4", "NIST CSF PR.AT-01", "HIPAA 164.310(b)", "PCI-DSS 12.3"],
    industryRelevance: ["all"],
    priority: "medium",
    implementationGuidance: "Create comprehensive AUP covering internet, email, BYOD, social media, and remote work. Integrate acknowledgment into onboarding and annual training. Monitor for violations.",
    controlOwner: "CISO",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.5.15 Access Control
  createRCSAControl({
    controlId: "ISO27001-A.5.15",
    category: "Organizational Controls",
    subcategory: "A.5: Access Control",
    title: "Access Control Policy and Procedures",
    controlStatement: {
      who: "IAM Team and System Owners",
      what: "Establish and implement rules to control physical and logical access to information and other associated assets based on business and security requirements",
      when: "At access provisioning, quarterly reviews, and upon role changes",
      how: "Through role-based access control (RBAC), access request workflows, periodic access certifications, and automated provisioning systems",
      evidence: [
        "Access control policy document",
        "Role definitions and access matrices",
        "Access request and approval records",
        "Quarterly access certification reports",
        "Automated provisioning system logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.5.15-T1",
        description: "Review access control policy for completeness and currency",
        testType: "inspection",
        sampleSize: "100% of access control documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.15-T2",
        description: "Test access provisioning workflow for proper approvals",
        testType: "reperformance",
        sampleSize: "25 recent access requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.5.15-T3",
        description: "Verify quarterly access certification completion",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.AC-01", "HIPAA 164.312(a)", "PCI-DSS 7.1"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Implement IAM platform with RBAC capabilities. Automate provisioning/deprovisioning workflows. Conduct quarterly access certifications with manager attestation.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.5.23 Information Security for Cloud Services
  createRCSAControl({
    controlId: "ISO27001-A.5.23",
    category: "Organizational Controls",
    subcategory: "A.5: Cloud Services",
    title: "Information Security for Use of Cloud Services",
    controlStatement: {
      who: "Cloud Security Team and Vendor Management",
      what: "Establish processes for acquisition, use, management, and exit from cloud services in accordance with security requirements",
      when: "At cloud service selection, implementation, ongoing management, and service termination",
      how: "Through cloud security assessments, contractual requirements, configuration standards, continuous monitoring, and exit planning",
      evidence: [
        "Cloud security policy and standards",
        "Cloud service provider security assessments",
        "Contractual security requirements documentation",
        "Cloud configuration compliance reports",
        "Cloud exit strategy documents"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.5.23-T1",
        description: "Review cloud security assessments for all approved providers",
        testType: "inspection",
        sampleSize: "All cloud service providers",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.23-T2",
        description: "Verify cloud configuration compliance against security baselines",
        testType: "reperformance",
        sampleSize: "All production cloud environments",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.5.23-T3",
        description: "Review cloud exit strategies for critical services",
        testType: "inspection",
        sampleSize: "All critical cloud services",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 28", "SOC2 CC9.2", "NIST CSF ID.SC-02", "DORA Art. 28-30", "PCI-DSS 12.8"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement cloud security posture management (CSPM). Require SOC 2/ISO 27001 certification from providers. Include security SLAs in contracts. Plan data portability.",
    controlOwner: "Cloud Security Architect",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.5.30 ICT Readiness for Business Continuity
  createRCSAControl({
    controlId: "ISO27001-A.5.30",
    category: "Organizational Controls",
    subcategory: "A.5: Business Continuity",
    title: "ICT Readiness for Business Continuity",
    controlStatement: {
      who: "IT Operations and Business Continuity Team",
      what: "Plan, implement, maintain, and test ICT systems and infrastructure to ensure business continuity",
      when: "Continuous monitoring with annual BCP/DR testing",
      how: "Through business impact analysis, recovery strategy development, DR site implementation, regular testing, and continuous improvement",
      evidence: [
        "Business impact analysis documents",
        "ICT continuity plans",
        "DR test plans and results",
        "Recovery time objective (RTO) and recovery point objective (RPO) documentation",
        "Post-test improvement action items"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.5.30-T1",
        description: "Review ICT continuity plans for completeness and currency",
        testType: "inspection",
        sampleSize: "All critical system continuity plans",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.30-T2",
        description: "Verify DR test completion and RTO/RPO achievement",
        testType: "inspection",
        sampleSize: "All DR tests conducted",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.5.30-T3",
        description: "Observe tabletop exercise for business continuity scenario",
        testType: "observation",
        sampleSize: "1 tabletop exercise",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 A1.2", "NIST CSF RC.RP-01", "DORA Art. 11-12", "PCI-DSS 12.10", "HIPAA 164.308(a)(7)"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Conduct annual BIA to identify critical systems. Implement DR infrastructure meeting RTOs/RPOs. Test annually with lessons learned integration.",
    controlOwner: "IT Operations Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.5.31 Legal, Statutory, Regulatory, and Contractual Requirements
  createRCSAControl({
    controlId: "ISO27001-A.5.31",
    category: "Organizational Controls",
    subcategory: "A.5: Legal Requirements",
    title: "Legal, Statutory, Regulatory, and Contractual Requirements",
    controlStatement: {
      who: "Legal Counsel and Compliance Officer",
      what: "Identify, document, and maintain compliance with legal, statutory, regulatory, and contractual requirements relevant to information security",
      when: "Continuous monitoring with quarterly compliance reviews",
      how: "Through regulatory tracking systems, legal counsel reviews, compliance gap assessments, and contract obligation tracking",
      evidence: [
        "Regulatory requirements register",
        "Compliance gap assessment reports",
        "Legal counsel attestation letters",
        "Contractual obligation inventory",
        "Regulatory change tracking logs"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.5.31-T1",
        description: "Verify completeness of regulatory requirements register",
        testType: "inspection",
        sampleSize: "All applicable regulations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.5.31-T2",
        description: "Review compliance gap assessments and remediation status",
        testType: "inspection",
        sampleSize: "All identified gaps",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.5.31-T3",
        description: "Verify legal counsel review of new regulatory requirements",
        testType: "inspection",
        sampleSize: "All new regulations identified",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 5", "SOC2 CC2.1", "NIST CSF GV.OC-02", "HIPAA 164.530", "PCI-DSS 12.2"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Implement GRC platform with regulatory change management. Subscribe to regulatory intelligence feeds. Maintain legal counsel relationship for ongoing guidance.",
    controlOwner: "Compliance Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // A.6 PEOPLE CONTROLS - 6 Controls
  // ============================================================================

  // A.6.1 Screening
  createRCSAControl({
    controlId: "ISO27001-A.6.1",
    category: "People Controls",
    subcategory: "A.6: Human Resource Security",
    title: "Screening",
    controlStatement: {
      who: "Human Resources Department",
      what: "Conduct background verification checks on all candidates for employment proportional to business requirements, risk classification, and applicable laws",
      when: "Prior to employment commencement and periodically for high-risk roles",
      how: "Through third-party background check services, reference verification, credential validation, and criminal record checks where permitted",
      evidence: [
        "Background check completion records",
        "Reference verification documentation",
        "Credential validation records",
        "Screening policy and procedures",
        "Periodic re-screening records for sensitive roles"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.6.1-T1",
        description: "Verify background check completion for all new hires",
        testType: "inspection",
        sampleSize: "25 recent new hires",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.6.1-T2",
        description: "Review screening depth for high-risk/privileged roles",
        testType: "inspection",
        sampleSize: "All privileged role hires",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.6.1-T3",
        description: "Verify periodic re-screening completion for sensitive roles",
        testType: "inspection",
        sampleSize: "All sensitive role personnel",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 6", "SOC2 CC1.4", "NIST CSF PR.IP-11", "HIPAA 164.308(a)(3)", "PCI-DSS 12.7"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Partner with reputable background check vendor. Define screening tiers based on role sensitivity. Implement periodic re-screening for high-risk roles.",
    controlOwner: "HR Director",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.6.2 Terms and Conditions of Employment
  createRCSAControl({
    controlId: "ISO27001-A.6.2",
    category: "People Controls",
    subcategory: "A.6: Human Resource Security",
    title: "Terms and Conditions of Employment",
    controlStatement: {
      who: "Human Resources and Legal",
      what: "Define employment agreements that include personnel and organization's information security responsibilities",
      when: "At employment commencement and upon significant policy changes",
      how: "Through employment contracts, confidentiality agreements, acceptable use policies, and acknowledgment processes",
      evidence: [
        "Employment contract templates with security clauses",
        "Signed confidentiality/NDA agreements",
        "Acceptable use policy acknowledgments",
        "Security responsibility acknowledgment records",
        "Annual re-acknowledgment completion records"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.6.2-T1",
        description: "Verify security clauses in employment contracts",
        testType: "inspection",
        sampleSize: "10 recent employment contracts",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.6.2-T2",
        description: "Review NDA/confidentiality agreement completion rates",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.6.2-T3",
        description: "Verify contractor agreements include security requirements",
        testType: "inspection",
        sampleSize: "15 contractor agreements",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 29", "SOC2 CC1.4", "NIST CSF PR.IP-11", "HIPAA 164.308(b)", "PCI-DSS 12.4"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Integrate security clauses into standard employment contracts. Use digital signature for acknowledgment tracking. Annual re-acknowledgment for policy updates.",
    controlOwner: "HR Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.6.3 Information Security Awareness, Education, and Training
  createRCSAControl({
    controlId: "ISO27001-A.6.3",
    category: "People Controls",
    subcategory: "A.6: Security Awareness",
    title: "Information Security Awareness, Education, and Training",
    controlStatement: {
      who: "Security Awareness Team and Human Resources",
      what: "Implement security awareness, education, and training programs appropriate to roles and responsibilities",
      when: "Upon employment, annually, and when security threats or policies change significantly",
      how: "Through LMS-delivered training modules, phishing simulations, role-based specialized training, and awareness communications",
      evidence: [
        "Security awareness training curriculum",
        "LMS training completion records",
        "Phishing simulation results and trends",
        "Role-based training completion records",
        "Training effectiveness assessments"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.6.3-T1",
        description: "Verify annual training completion rates",
        testType: "inspection",
        sampleSize: "All employees",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.6.3-T2",
        description: "Review phishing simulation click rates and trends",
        testType: "inspection",
        sampleSize: "All simulation campaigns",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.6.3-T3",
        description: "Verify specialized training for high-risk roles",
        testType: "inspection",
        sampleSize: "All privileged access users",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 39", "SOC2 CC1.4", "NIST CSF PR.AT-01", "HIPAA 164.308(a)(5)", "PCI-DSS 12.6"],
    industryRelevance: ["all"],
    priority: "high",
    implementationGuidance: "Deploy comprehensive LMS with role-based learning paths. Conduct monthly phishing simulations. Track metrics and improve content based on effectiveness data.",
    controlOwner: "Security Awareness Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.6.4 Disciplinary Process
  createRCSAControl({
    controlId: "ISO27001-A.6.4",
    category: "People Controls",
    subcategory: "A.6: Human Resource Security",
    title: "Disciplinary Process",
    controlStatement: {
      who: "Human Resources and Legal with CISO input",
      what: "Establish and communicate disciplinary process for information security policy violations",
      when: "Upon policy violation detection with consistent, documented response",
      how: "Through documented disciplinary procedures, violation investigation processes, progressive discipline framework, and consistent enforcement",
      evidence: [
        "Disciplinary policy and procedures",
        "Security violation investigation records",
        "Disciplinary action documentation",
        "Progressive discipline tracking",
        "Post-incident remediation records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "A.6.4-T1",
        description: "Review disciplinary policy for security violation coverage",
        testType: "inspection",
        sampleSize: "100% of disciplinary documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.6.4-T2",
        description: "Verify consistent application of disciplinary process",
        testType: "inspection",
        sampleSize: "All security violations in period",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.6.4-T3",
        description: "Review employee awareness of disciplinary consequences",
        testType: "inquiry",
        sampleSize: "15 randomly selected employees",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC1.4", "NIST CSF PR.IP-11", "PCI-DSS 12.6.3"],
    industryRelevance: ["all"],
    priority: "medium",
    implementationGuidance: "Document clear disciplinary process aligned with HR policies. Ensure security violations are explicitly covered. Train managers on consistent enforcement.",
    controlOwner: "HR Director",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // A.6.5 Responsibilities After Termination or Change of Employment
  createRCSAControl({
    controlId: "ISO27001-A.6.5",
    category: "People Controls",
    subcategory: "A.6: Human Resource Security",
    title: "Responsibilities After Termination or Change of Employment",
    controlStatement: {
      who: "Human Resources and IT Security",
      what: "Define, communicate, and enforce information security responsibilities that remain valid after termination or change of employment",
      when: "At termination or role change, with ongoing confidentiality obligations",
      how: "Through exit interview processes, NDA enforcement reminders, access revocation procedures, and return of assets processes",
      evidence: [
        "Exit interview checklists with security items",
        "NDA reminder communications",
        "Access revocation records",
        "Asset return documentation",
        "Post-employment obligation acknowledgments"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.6.5-T1",
        description: "Verify exit process completion for terminated employees",
        testType: "inspection",
        sampleSize: "25 recent terminations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.6.5-T2",
        description: "Verify timely access revocation upon termination",
        testType: "reperformance",
        sampleSize: "20 terminated user accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.6.5-T3",
        description: "Review asset return completion rates",
        testType: "inspection",
        sampleSize: "All recent terminations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5", "SOC2 CC6.2", "NIST CSF PR.IP-11", "PCI-DSS 8.1.3"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Automate termination workflows in HR/IT systems. Set SLA for access revocation (ideally same-day). Track asset return with IT asset management.",
    controlOwner: "HR Director",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.6.7 Remote Working
  createRCSAControl({
    controlId: "ISO27001-A.6.7",
    category: "People Controls",
    subcategory: "A.6: Remote Working",
    title: "Remote Working",
    controlStatement: {
      who: "IT Security and Human Resources",
      what: "Implement security measures when personnel work remotely to protect information accessed, processed, or stored outside organizational premises",
      when: "Continuously for all remote work arrangements",
      how: "Through remote access policies, VPN requirements, endpoint security controls, secure collaboration tools, and remote worker security training",
      evidence: [
        "Remote working security policy",
        "VPN connection logs and compliance reports",
        "Remote endpoint security compliance reports",
        "Remote worker security training completion",
        "Secure collaboration tool usage policies"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.6.7-T1",
        description: "Verify remote access policy acknowledgment",
        testType: "inspection",
        sampleSize: "All remote workers",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.6.7-T2",
        description: "Review endpoint security compliance for remote devices",
        testType: "inspection",
        sampleSize: "All managed remote endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.6.7-T3",
        description: "Verify VPN usage for remote access to corporate resources",
        testType: "reperformance",
        sampleSize: "Remote access logs for 1 week",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.AC-03", "PCI-DSS 12.3.9"],
    industryRelevance: ["all", "technology", "financial_services"],
    priority: "high",
    implementationGuidance: "Implement zero-trust network access. Require MDM for all remote devices. Provide security training specific to remote work risks.",
    controlOwner: "CISO",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // A.7 PHYSICAL CONTROLS - 6 Controls
  // ============================================================================

  // A.7.1 Physical Security Perimeters
  createRCSAControl({
    controlId: "ISO27001-A.7.1",
    category: "Physical Controls",
    subcategory: "A.7: Physical Security",
    title: "Physical Security Perimeters",
    controlStatement: {
      who: "Facilities Management and Physical Security Team",
      what: "Define and implement security perimeters to protect areas containing information and information processing facilities",
      when: "Continuously maintained with annual assessment",
      how: "Through physical barriers, access control systems, security zones classification, and regular perimeter assessments",
      evidence: [
        "Physical security zone definitions",
        "Perimeter security assessment reports",
        "Access control system configuration documentation",
        "Security barrier specifications and maintenance records",
        "Guard tour and patrol logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.7.1-T1",
        description: "Physical inspection of perimeter security controls",
        testType: "observation",
        sampleSize: "All facility entry points",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.7.1-T2",
        description: "Review access control system effectiveness",
        testType: "reperformance",
        sampleSize: "10 access control points",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.7.1-T3",
        description: "Verify security zone classifications are documented and marked",
        testType: "observation",
        sampleSize: "All security zones",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.4", "NIST CSF PR.AC-02", "HIPAA 164.310(a)(1)", "PCI-DSS 9.1"],
    industryRelevance: ["all", "financial_services", "healthcare", "government", "data_center"],
    priority: "high",
    implementationGuidance: "Define clear security zones (public, internal, restricted, secure). Implement layered perimeter controls. Conduct annual physical security assessments.",
    controlOwner: "Facilities Director",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // A.7.4 Physical Security Monitoring
  createRCSAControl({
    controlId: "ISO27001-A.7.4",
    category: "Physical Controls",
    subcategory: "A.7: Physical Security",
    title: "Physical Security Monitoring",
    controlStatement: {
      who: "Physical Security Team and Security Operations",
      what: "Continuously monitor premises for unauthorized physical access",
      when: "24/7 continuous monitoring",
      how: "Through CCTV surveillance, intrusion detection systems, access control monitoring, and security guard patrols",
      evidence: [
        "CCTV system operation logs",
        "Intrusion detection system alert logs",
        "Security guard patrol records",
        "Physical access exception reports",
        "Incident investigation records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.7.4-T1",
        description: "Verify CCTV coverage and recording functionality",
        testType: "observation",
        sampleSize: "All CCTV cameras",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.7.4-T2",
        description: "Test intrusion detection system alerting",
        testType: "reperformance",
        sampleSize: "3 IDS sensors",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.7.4-T3",
        description: "Review security incident response timeliness",
        testType: "inspection",
        sampleSize: "All physical security incidents",
        frequency: "monthly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.4", "NIST CSF DE.CM-02", "PCI-DSS 9.1.1"],
    industryRelevance: ["all", "financial_services", "data_center", "retail"],
    priority: "high",
    implementationGuidance: "Implement 24/7 CCTV with retention meeting regulatory requirements. Integrate IDS with security operations monitoring. Establish response procedures for alerts.",
    controlOwner: "Physical Security Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.7.7 Clear Desk and Clear Screen
  createRCSAControl({
    controlId: "ISO27001-A.7.7",
    category: "Physical Controls",
    subcategory: "A.7: Clear Desk/Screen",
    title: "Clear Desk and Clear Screen",
    controlStatement: {
      who: "All Personnel with Security Team oversight",
      what: "Define and implement clear desk rules for papers and removable storage media and clear screen rules for information processing facilities",
      when: "End of work day, when leaving desk unattended, and during meetings in shared spaces",
      how: "Through clear desk policy, automatic screen lock settings, secure storage provision, and compliance spot checks",
      evidence: [
        "Clear desk and clear screen policy",
        "Automatic screen lock configuration records",
        "Compliance spot check records",
        "Secure storage inventory",
        "Policy acknowledgment records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "A.7.7-T1",
        description: "Conduct unannounced clear desk compliance checks",
        testType: "observation",
        sampleSize: "20 randomly selected workstations",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.7.7-T2",
        description: "Verify automatic screen lock configuration",
        testType: "inspection",
        sampleSize: "All managed endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.7.7-T3",
        description: "Review secure storage availability and utilization",
        testType: "observation",
        sampleSize: "All work areas",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.4", "NIST CSF PR.AC-05", "PCI-DSS 9.3"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "medium",
    implementationGuidance: "Enforce 5-minute screen lock via GPO/MDM. Provide lockable storage for all employees. Conduct quarterly compliance walkabouts with feedback.",
    controlOwner: "CISO",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.7.9 Security of Assets Off-Premises
  createRCSAControl({
    controlId: "ISO27001-A.7.9",
    category: "Physical Controls",
    subcategory: "A.7: Off-Premises Security",
    title: "Security of Assets Off-Premises",
    controlStatement: {
      who: "All Personnel and IT Asset Management",
      what: "Protect off-site assets taking into account different risks of working outside the organization's premises",
      when: "When assets containing sensitive information are taken off-premises",
      how: "Through off-site asset policies, encryption requirements, tracking systems, and loss reporting procedures",
      evidence: [
        "Off-premises asset policy",
        "Asset tracking and inventory records",
        "Encryption compliance verification",
        "Lost/stolen device reports and response records",
        "Travel security guidance documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.7.9-T1",
        description: "Verify off-premises asset encryption compliance",
        testType: "inspection",
        sampleSize: "All laptops and mobile devices",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.7.9-T2",
        description: "Review lost/stolen device reports and response timeliness",
        testType: "inspection",
        sampleSize: "All incidents in period",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.7.9-T3",
        description: "Verify employee awareness of off-premises security requirements",
        testType: "inquiry",
        sampleSize: "15 traveling employees",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "NIST CSF PR.DS-01", "PCI-DSS 9.6"],
    industryRelevance: ["all", "technology", "financial_services", "consulting"],
    priority: "high",
    implementationGuidance: "Require full disk encryption on all portable devices. Implement remote wipe capability. Provide travel security training and guidance.",
    controlOwner: "IT Asset Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.7.10 Storage Media
  createRCSAControl({
    controlId: "ISO27001-A.7.10",
    category: "Physical Controls",
    subcategory: "A.7: Storage Media",
    title: "Storage Media Management",
    controlStatement: {
      who: "IT Operations and Data Custodians",
      what: "Manage storage media throughout their lifecycle according to the organization's classification scheme and handling requirements",
      when: "From acquisition through disposal",
      how: "Through media inventory management, encryption requirements, secure transport procedures, and disposal certification",
      evidence: [
        "Storage media inventory",
        "Media classification and handling procedures",
        "Encryption verification records",
        "Secure transport logs",
        "Media disposal certificates"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.7.10-T1",
        description: "Verify storage media inventory completeness",
        testType: "inspection",
        sampleSize: "All registered media",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.7.10-T2",
        description: "Review media encryption compliance",
        testType: "inspection",
        sampleSize: "25 randomly selected media items",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.7.10-T3",
        description: "Verify secure media transport procedures",
        testType: "inspection",
        sampleSize: "All media transport records",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "NIST CSF PR.DS-01", "HIPAA 164.310(d)", "PCI-DSS 9.5-9.7"],
    industryRelevance: ["all", "healthcare", "financial_services", "government"],
    priority: "high",
    implementationGuidance: "Maintain comprehensive media inventory. Require encryption for all removable media. Use certified destruction services with certificates of destruction.",
    controlOwner: "IT Operations Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.7.14 Secure Disposal or Re-use of Equipment
  createRCSAControl({
    controlId: "ISO27001-A.7.14",
    category: "Physical Controls",
    subcategory: "A.7: Secure Disposal",
    title: "Secure Disposal or Re-use of Equipment",
    controlStatement: {
      who: "IT Asset Management and Data Protection Team",
      what: "Verify that items of equipment containing storage media are securely sanitized or destroyed before disposal or re-use",
      when: "Prior to equipment disposal, donation, or reassignment",
      how: "Through certified data destruction methods, chain of custody documentation, and third-party destruction verification",
      evidence: [
        "Data sanitization procedures",
        "Certificates of destruction",
        "Chain of custody documentation",
        "Third-party destruction vendor contracts",
        "Equipment disposal tracking records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.7.14-T1",
        description: "Verify certificates of destruction for disposed equipment",
        testType: "inspection",
        sampleSize: "All equipment disposed in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.7.14-T2",
        description: "Review data sanitization procedures for re-used equipment",
        testType: "inspection",
        sampleSize: "All re-used equipment",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.7.14-T3",
        description: "Verify third-party destruction vendor certifications",
        testType: "inspection",
        sampleSize: "All destruction vendors",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 17", "SOC2 CC6.5", "NIST CSF PR.IP-06", "HIPAA 164.310(d)(2)", "PCI-DSS 9.8"],
    industryRelevance: ["all", "healthcare", "financial_services", "government"],
    priority: "critical",
    implementationGuidance: "Use NIST 800-88 compliant destruction methods. Partner with certified e-waste vendors. Maintain certificates of destruction indefinitely.",
    controlOwner: "IT Asset Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // A.8 TECHNOLOGICAL CONTROLS - 18 Controls
  // ============================================================================

  // A.8.1 User Endpoint Devices
  createRCSAControl({
    controlId: "ISO27001-A.8.1",
    category: "Technological Controls",
    subcategory: "A.8: Endpoint Security",
    title: "User Endpoint Devices",
    controlStatement: {
      who: "IT Security and Endpoint Management Team",
      what: "Protect information stored on, processed by, or accessible via user endpoint devices",
      when: "Continuously through automated security controls",
      how: "Through endpoint detection and response (EDR), device encryption, mobile device management (MDM), and security configuration baselines",
      evidence: [
        "Endpoint security policy",
        "EDR deployment and alert reports",
        "Encryption compliance reports",
        "MDM enrollment and compliance status",
        "Security baseline configuration audits"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.1-T1",
        description: "Verify EDR deployment coverage",
        testType: "inspection",
        sampleSize: "All managed endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.1-T2",
        description: "Review endpoint encryption compliance",
        testType: "inspection",
        sampleSize: "All managed endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.1-T3",
        description: "Verify security baseline compliance",
        testType: "reperformance",
        sampleSize: "25 randomly selected endpoints",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.PT-01", "PCI-DSS 5.1", "HIPAA 164.312(a)"],
    industryRelevance: ["all", "technology", "financial_services", "healthcare"],
    priority: "critical",
    implementationGuidance: "Deploy EDR with 24/7 monitoring. Enforce full disk encryption. Implement MDM for mobile devices. Maintain CIS benchmark configurations.",
    controlOwner: "Endpoint Security Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.2 Privileged Access Rights
  createRCSAControl({
    controlId: "ISO27001-A.8.2",
    category: "Technological Controls",
    subcategory: "A.8: Privileged Access",
    title: "Privileged Access Rights",
    controlStatement: {
      who: "IAM Team and System Administrators",
      what: "Restrict and control allocation and use of privileged access rights",
      when: "At access provisioning and through continuous monitoring",
      how: "Through privileged access management (PAM) solutions, just-in-time access, session recording, and regular access reviews",
      evidence: [
        "Privileged access management policy",
        "PAM solution deployment records",
        "Privileged session recordings",
        "Privileged access request and approval records",
        "Quarterly privileged access certification"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.2-T1",
        description: "Verify PAM solution coverage for critical systems",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.2-T2",
        description: "Review privileged access justification and approvals",
        testType: "inspection",
        sampleSize: "25 privileged accounts",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.2-T3",
        description: "Verify privileged session recording and retention",
        testType: "reperformance",
        sampleSize: "10 recent privileged sessions",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.AC-04", "PCI-DSS 7.1", "HIPAA 164.312(a)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Deploy PAM solution with vault, session management, and just-in-time access. Eliminate standing privileged access where possible. Record all privileged sessions.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.3 Information Access Restriction
  createRCSAControl({
    controlId: "ISO27001-A.8.3",
    category: "Technological Controls",
    subcategory: "A.8: Access Control",
    title: "Information Access Restriction",
    controlStatement: {
      who: "Data Owners and IAM Team",
      what: "Restrict access to information and application functions according to the access control policy",
      when: "At access provisioning and through continuous enforcement",
      how: "Through role-based access control, attribute-based access control, need-to-know enforcement, and data classification-based restrictions",
      evidence: [
        "Access control matrices",
        "Role definitions and assignments",
        "Data classification with access requirements",
        "Access request and approval workflows",
        "Periodic access certification records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.3-T1",
        description: "Verify access restrictions align with data classification",
        testType: "reperformance",
        sampleSize: "15 data repositories",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.3-T2",
        description: "Test access control enforcement on sensitive systems",
        testType: "reperformance",
        sampleSize: "10 critical applications",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.3-T3",
        description: "Review access certification completion and remediation",
        testType: "inspection",
        sampleSize: "All access certifications",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.AC-01", "PCI-DSS 7.1", "HIPAA 164.312(a)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Implement RBAC/ABAC based on data classification. Enforce need-to-know and least privilege. Conduct quarterly access certifications.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.5 Secure Authentication
  createRCSAControl({
    controlId: "ISO27001-A.8.5",
    category: "Technological Controls",
    subcategory: "A.8: Authentication",
    title: "Secure Authentication",
    controlStatement: {
      who: "IAM Team and Security Architecture",
      what: "Implement secure authentication technologies and procedures based on information access restrictions and the access control policy",
      when: "At every authentication event",
      how: "Through multi-factor authentication, password policies, passwordless authentication, and adaptive authentication mechanisms",
      evidence: [
        "Authentication policy",
        "MFA enrollment and usage reports",
        "Password policy configuration documentation",
        "Authentication failure monitoring reports",
        "Adaptive authentication rule configuration"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.5-T1",
        description: "Verify MFA enforcement for all critical systems",
        testType: "reperformance",
        sampleSize: "All critical systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.5-T2",
        description: "Review password policy enforcement",
        testType: "inspection",
        sampleSize: "All authentication systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.5-T3",
        description: "Test authentication failure lockout and alerting",
        testType: "reperformance",
        sampleSize: "5 critical applications",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.AC-07", "PCI-DSS 8.3", "HIPAA 164.312(d)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Require MFA for all users. Implement FIDO2/WebAuthn for phishing-resistant authentication. Deploy adaptive/risk-based authentication.",
    controlOwner: "IAM Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.7 Protection Against Malware
  createRCSAControl({
    controlId: "ISO27001-A.8.7",
    category: "Technological Controls",
    subcategory: "A.8: Malware Protection",
    title: "Protection Against Malware",
    controlStatement: {
      who: "Security Operations and Endpoint Security Team",
      what: "Implement and maintain protection against malware combined with appropriate user awareness",
      when: "Continuously through automated controls",
      how: "Through endpoint protection platforms (EPP), email security gateways, web filtering, and security awareness training",
      evidence: [
        "Anti-malware policy",
        "EPP deployment and update status reports",
        "Malware detection and remediation logs",
        "Email gateway quarantine reports",
        "Malware awareness training completion"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.7-T1",
        description: "Verify anti-malware deployment and update currency",
        testType: "inspection",
        sampleSize: "All endpoints",
        frequency: "weekly",
        automatable: true
      },
      {
        procedureId: "A.8.7-T2",
        description: "Review malware detection and response effectiveness",
        testType: "inspection",
        sampleSize: "All malware incidents",
        frequency: "monthly",
        automatable: false
      },
      {
        procedureId: "A.8.7-T3",
        description: "Test malware detection capabilities",
        testType: "reperformance",
        sampleSize: "EICAR test files on 10 endpoints",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.8", "NIST CSF DE.CM-04", "PCI-DSS 5.1", "HIPAA 164.308(a)(5)"],
    industryRelevance: ["all"],
    priority: "critical",
    implementationGuidance: "Deploy next-gen EPP with behavioral detection. Implement email security with sandbox analysis. Enable automatic definition updates. Conduct phishing simulations.",
    controlOwner: "Security Operations Manager",
    frequency: "weekly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.8 Management of Technical Vulnerabilities
  createRCSAControl({
    controlId: "ISO27001-A.8.8",
    category: "Technological Controls",
    subcategory: "A.8: Vulnerability Management",
    title: "Management of Technical Vulnerabilities",
    controlStatement: {
      who: "Vulnerability Management Team and IT Operations",
      what: "Obtain information about technical vulnerabilities, evaluate exposure, and take appropriate measures in a timely manner",
      when: "Continuous scanning with risk-based remediation timelines",
      how: "Through vulnerability scanning tools, threat intelligence correlation, risk-based prioritization, and patch management processes",
      evidence: [
        "Vulnerability management policy",
        "Vulnerability scan reports",
        "Risk-based remediation prioritization records",
        "Patch management tracking",
        "Exception and risk acceptance documentation"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.8-T1",
        description: "Verify vulnerability scanning coverage and frequency",
        testType: "inspection",
        sampleSize: "All asset inventory",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.8-T2",
        description: "Review critical vulnerability remediation timeliness",
        testType: "inspection",
        sampleSize: "All critical vulnerabilities",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.8-T3",
        description: "Verify vulnerability exception documentation and approval",
        testType: "inspection",
        sampleSize: "All open exceptions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC7.1", "NIST CSF ID.RA-01", "PCI-DSS 6.1", "HIPAA 164.308(a)(1)"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "critical",
    implementationGuidance: "Implement continuous vulnerability scanning. Define SLAs based on CVSS scores. Integrate with threat intelligence for prioritization. Track remediation metrics.",
    controlOwner: "Vulnerability Management Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.9 Configuration Management
  createRCSAControl({
    controlId: "ISO27001-A.8.9",
    category: "Technological Controls",
    subcategory: "A.8: Configuration Management",
    title: "Configuration Management",
    controlStatement: {
      who: "IT Operations and Security Architecture",
      what: "Establish, document, implement, monitor, and review configurations of hardware, software, services, and networks",
      when: "At deployment and through continuous compliance monitoring",
      how: "Through configuration management databases, security baselines, infrastructure-as-code, and automated compliance scanning",
      evidence: [
        "Configuration management policy",
        "Security baseline documentation (CIS, DISA STIGs)",
        "CMDB inventory and configuration records",
        "Configuration compliance scan reports",
        "Change records for configuration modifications"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.9-T1",
        description: "Verify security baseline compliance",
        testType: "reperformance",
        sampleSize: "All critical systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.9-T2",
        description: "Review CMDB accuracy through sampling",
        testType: "inspection",
        sampleSize: "30 randomly selected assets",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.9-T3",
        description: "Verify configuration change management process adherence",
        testType: "inspection",
        sampleSize: "25 recent configuration changes",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "NIST CSF PR.IP-01", "PCI-DSS 2.2", "HIPAA 164.312(b)"],
    industryRelevance: ["all", "financial_services", "government", "technology"],
    priority: "high",
    implementationGuidance: "Adopt CIS Benchmarks or DISA STIGs. Implement infrastructure-as-code with automated compliance checks. Maintain accurate CMDB with automated discovery.",
    controlOwner: "IT Operations Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.12 Data Leakage Prevention
  createRCSAControl({
    controlId: "ISO27001-A.8.12",
    category: "Technological Controls",
    subcategory: "A.8: Data Protection",
    title: "Data Leakage Prevention",
    controlStatement: {
      who: "Data Protection Team and Security Operations",
      what: "Apply data leakage prevention measures to systems, networks, and any other devices that process, store, or transmit sensitive information",
      when: "Continuously through automated controls",
      how: "Through DLP solutions covering endpoints, network, cloud, and email with content inspection and policy enforcement",
      evidence: [
        "DLP policy and rule configuration",
        "DLP incident reports",
        "Data classification integration records",
        "Policy exception documentation",
        "DLP coverage and effectiveness metrics"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.12-T1",
        description: "Verify DLP policy coverage for sensitive data types",
        testType: "inspection",
        sampleSize: "All defined sensitive data types",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.12-T2",
        description: "Test DLP detection capabilities",
        testType: "reperformance",
        sampleSize: "5 test data exfiltration scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.12-T3",
        description: "Review DLP incident response and resolution",
        testType: "inspection",
        sampleSize: "All DLP incidents in period",
        frequency: "monthly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "NIST CSF PR.DS-05", "PCI-DSS 4.2", "HIPAA 164.312(e)"],
    industryRelevance: ["all", "financial_services", "healthcare", "technology"],
    priority: "high",
    implementationGuidance: "Deploy DLP across all channels (endpoint, network, cloud, email). Integrate with data classification. Define clear incident response procedures for DLP alerts.",
    controlOwner: "Data Protection Officer",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.15 Logging
  createRCSAControl({
    controlId: "ISO27001-A.8.15",
    category: "Technological Controls",
    subcategory: "A.8: Logging",
    title: "Logging",
    controlStatement: {
      who: "Security Operations and IT Operations",
      what: "Produce, store, protect, and analyze logs recording activities, exceptions, faults, and other relevant events",
      when: "Continuously with defined retention periods",
      how: "Through centralized log management, SIEM integration, log integrity protection, and compliance with retention requirements",
      evidence: [
        "Logging policy and standards",
        "SIEM/log management deployment records",
        "Log source inventory",
        "Log retention compliance reports",
        "Log integrity verification records"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.15-T1",
        description: "Verify log collection from all critical systems",
        testType: "inspection",
        sampleSize: "All critical systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.15-T2",
        description: "Review log retention compliance",
        testType: "inspection",
        sampleSize: "All log types",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.15-T3",
        description: "Verify log integrity protection mechanisms",
        testType: "reperformance",
        sampleSize: "Log management infrastructure",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 30", "SOC2 CC7.2", "NIST CSF DE.AE-03", "PCI-DSS 10.1", "HIPAA 164.312(b)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Centralize logs in SIEM. Define log sources by criticality. Implement tamper-evident logging. Meet regulatory retention requirements (typically 1-7 years).",
    controlOwner: "Security Operations Manager",
    frequency: "monthly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.16 Monitoring Activities
  createRCSAControl({
    controlId: "ISO27001-A.8.16",
    category: "Technological Controls",
    subcategory: "A.8: Monitoring",
    title: "Monitoring Activities",
    controlStatement: {
      who: "Security Operations Center (SOC)",
      what: "Monitor networks, systems, and applications for anomalous behavior and take appropriate actions to evaluate potential information security incidents",
      when: "24/7 continuous monitoring",
      how: "Through SIEM analytics, behavioral analysis, threat detection rules, and security orchestration",
      evidence: [
        "Security monitoring policy",
        "SIEM detection rule documentation",
        "Alert and incident response records",
        "SOC shift handover logs",
        "Detection and response metrics"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.16-T1",
        description: "Verify 24/7 monitoring coverage",
        testType: "observation",
        sampleSize: "SOC operations",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.16-T2",
        description: "Test detection rule effectiveness",
        testType: "reperformance",
        sampleSize: "10 attack simulation scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.16-T3",
        description: "Review alert triage and escalation timeliness",
        testType: "inspection",
        sampleSize: "50 security alerts",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC7.2", "NIST CSF DE.CM-01", "PCI-DSS 10.6", "DORA Art. 10"],
    industryRelevance: ["all", "financial_services", "healthcare", "critical_infrastructure"],
    priority: "critical",
    implementationGuidance: "Implement 24/7 SOC with tiered response. Deploy SIEM with UEBA capabilities. Conduct regular purple team exercises to validate detection.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.20 Networks Security
  createRCSAControl({
    controlId: "ISO27001-A.8.20",
    category: "Technological Controls",
    subcategory: "A.8: Network Security",
    title: "Networks Security",
    controlStatement: {
      who: "Network Security Team",
      what: "Secure, manage, and control networks to protect information in systems and applications",
      when: "Continuously through automated controls and periodic assessments",
      how: "Through network segmentation, firewalls, intrusion detection/prevention, secure network design, and regular network security assessments",
      evidence: [
        "Network security architecture documentation",
        "Firewall rule reviews",
        "Network segmentation verification",
        "IDS/IPS alert logs",
        "Network penetration test reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.20-T1",
        description: "Verify network segmentation effectiveness",
        testType: "reperformance",
        sampleSize: "All network segments",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.8.20-T2",
        description: "Review firewall rule base for compliance",
        testType: "inspection",
        sampleSize: "All firewall policies",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.20-T3",
        description: "Verify IDS/IPS deployment and alerting",
        testType: "reperformance",
        sampleSize: "All network segments",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.6", "NIST CSF PR.AC-05", "PCI-DSS 1.1", "HIPAA 164.312(e)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Implement zero-trust network architecture. Segment by data sensitivity and function. Deploy NGFW with threat prevention. Conduct annual network penetration tests.",
    controlOwner: "Network Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.24 Use of Cryptography
  createRCSAControl({
    controlId: "ISO27001-A.8.24",
    category: "Technological Controls",
    subcategory: "A.8: Cryptography",
    title: "Use of Cryptography",
    controlStatement: {
      who: "Security Architecture and Cryptography Team",
      what: "Define and implement rules for effective use of cryptography including key management",
      when: "At implementation and through periodic cryptographic reviews",
      how: "Through cryptography policy, approved algorithm standards, key management systems, and certificate lifecycle management",
      evidence: [
        "Cryptography policy",
        "Approved cryptographic standards documentation",
        "Key management procedures",
        "Certificate inventory and lifecycle records",
        "Cryptographic implementation review records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.24-T1",
        description: "Verify cryptographic algorithm compliance",
        testType: "inspection",
        sampleSize: "All cryptographic implementations",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.8.24-T2",
        description: "Review key management practices",
        testType: "inspection",
        sampleSize: "All key management systems",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.24-T3",
        description: "Verify certificate expiration monitoring",
        testType: "reperformance",
        sampleSize: "All certificates",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "NIST CSF PR.DS-01", "PCI-DSS 3.5", "HIPAA 164.312(a)(2)"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "critical",
    implementationGuidance: "Define approved algorithms (AES-256, RSA-2048+, SHA-256+). Implement enterprise key management. Monitor for weak cryptography. Plan for post-quantum migration.",
    controlOwner: "Security Architect",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.25 Secure Development Life Cycle
  createRCSAControl({
    controlId: "ISO27001-A.8.25",
    category: "Technological Controls",
    subcategory: "A.8: Secure Development",
    title: "Secure Development Life Cycle",
    controlStatement: {
      who: "Development Teams and Application Security",
      what: "Establish and apply rules for secure development of software and systems",
      when: "Throughout the software development lifecycle",
      how: "Through secure SDLC framework, security requirements, threat modeling, security testing, and secure code review",
      evidence: [
        "Secure SDLC policy and procedures",
        "Security requirements documentation",
        "Threat modeling records",
        "Security testing results (SAST, DAST, SCA)",
        "Secure code review records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "A.8.25-T1",
        description: "Verify secure SDLC practices in development projects",
        testType: "inspection",
        sampleSize: "10 recent development projects",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "A.8.25-T2",
        description: "Review security testing completion before release",
        testType: "inspection",
        sampleSize: "All releases in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.25-T3",
        description: "Verify threat modeling completion for new applications",
        testType: "inspection",
        sampleSize: "All new applications",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 25", "SOC2 CC8.1", "NIST CSF PR.IP-02", "PCI-DSS 6.3", "HIPAA 164.312(c)"],
    industryRelevance: ["technology", "financial_services", "healthcare", "all"],
    priority: "high",
    implementationGuidance: "Adopt OWASP SAMM or BSIMM framework. Integrate SAST/DAST into CI/CD pipelines. Require threat modeling for new applications. Train developers on secure coding.",
    controlOwner: "Application Security Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.8.28 Secure Coding
  createRCSAControl({
    controlId: "ISO27001-A.8.28",
    category: "Technological Controls",
    subcategory: "A.8: Secure Coding",
    title: "Secure Coding",
    controlStatement: {
      who: "Development Teams",
      what: "Apply secure coding principles to software development",
      when: "During all code development and review activities",
      how: "Through secure coding standards, automated code analysis, peer code reviews, and developer security training",
      evidence: [
        "Secure coding standards documentation",
        "SAST scan results and remediation records",
        "Code review records with security checklist",
        "Developer secure coding training completion",
        "Vulnerability remediation tracking"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.28-T1",
        description: "Verify SAST integration in development pipeline",
        testType: "observation",
        sampleSize: "All CI/CD pipelines",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.28-T2",
        description: "Review secure code review completion rates",
        testType: "inspection",
        sampleSize: "All code merges in period",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.28-T3",
        description: "Verify developer secure coding training completion",
        testType: "inspection",
        sampleSize: "All developers",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 25", "SOC2 CC8.1", "NIST CSF PR.IP-02", "PCI-DSS 6.5", "OWASP Top 10"],
    industryRelevance: ["technology", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Adopt OWASP Secure Coding Guidelines. Integrate SAST as build gate. Require security-focused code reviews. Annual secure coding training for all developers.",
    controlOwner: "Development Manager",
    frequency: "quarterly",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // A.8.31 Separation of Development, Test, and Production Environments
  createRCSAControl({
    controlId: "ISO27001-A.8.31",
    category: "Technological Controls",
    subcategory: "A.8: Environment Separation",
    title: "Separation of Development, Test, and Production Environments",
    controlStatement: {
      who: "IT Operations and Development Teams",
      what: "Separate and secure development, testing, and production environments",
      when: "Throughout the software lifecycle and operations",
      how: "Through network segmentation, access controls, data masking for non-production, and change management processes",
      evidence: [
        "Environment separation policy",
        "Network segmentation documentation",
        "Access control matrices by environment",
        "Data masking/anonymization records",
        "Change promotion records and approvals"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.31-T1",
        description: "Verify network separation between environments",
        testType: "reperformance",
        sampleSize: "All environment boundaries",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.8.31-T2",
        description: "Review access control separation between environments",
        testType: "inspection",
        sampleSize: "25 user accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.31-T3",
        description: "Verify production data masking in non-production",
        testType: "inspection",
        sampleSize: "All test environments",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.7", "NIST CSF PR.IP-01", "PCI-DSS 6.4.1", "HIPAA 164.308(a)(4)"],
    industryRelevance: ["all", "technology", "financial_services", "healthcare"],
    priority: "high",
    implementationGuidance: "Maintain strict network separation. Implement data masking for all non-production environments. Use separate credentials per environment. Enforce change promotion workflows.",
    controlOwner: "IT Operations Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.32 Change Management
  createRCSAControl({
    controlId: "ISO27001-A.8.32",
    category: "Technological Controls",
    subcategory: "A.8: Change Management",
    title: "Change Management",
    controlStatement: {
      who: "Change Advisory Board (CAB) and IT Operations",
      what: "Subject changes to information processing facilities and systems to change management procedures",
      when: "For all changes to production systems",
      how: "Through formal change request process, risk assessment, approval workflows, testing requirements, and rollback planning",
      evidence: [
        "Change management policy",
        "Change request tickets and approvals",
        "Change risk assessments",
        "Pre-change testing records",
        "Post-implementation review records"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.32-T1",
        description: "Verify change request documentation completeness",
        testType: "inspection",
        sampleSize: "25 recent changes",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.32-T2",
        description: "Review change approval process compliance",
        testType: "inspection",
        sampleSize: "All production changes in period",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "A.8.32-T3",
        description: "Verify rollback planning and testing",
        testType: "inspection",
        sampleSize: "15 significant changes",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC8.1", "NIST CSF PR.IP-03", "PCI-DSS 6.4.5", "ITIL Change Management"],
    industryRelevance: ["all", "financial_services", "healthcare", "government"],
    priority: "high",
    implementationGuidance: "Implement ITSM tool with change workflow. Require CAB approval for significant changes. Mandate testing and rollback plans. Track change success/failure metrics.",
    controlOwner: "Change Manager",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // A.8.33 Test Information
  createRCSAControl({
    controlId: "ISO27001-A.8.33",
    category: "Technological Controls",
    subcategory: "A.8: Test Data",
    title: "Test Information",
    controlStatement: {
      who: "Development and QA Teams with Data Protection oversight",
      what: "Appropriately select, protect, and manage test information",
      when: "When creating or using test data",
      how: "Through test data policies, data masking tools, synthetic data generation, and access controls for test environments",
      evidence: [
        "Test data management policy",
        "Data masking/anonymization procedures",
        "Test data inventory",
        "Access control records for test data",
        "Synthetic data generation logs"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "A.8.33-T1",
        description: "Verify production data is not used unmasked in test environments",
        testType: "inspection",
        sampleSize: "All test environments",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.33-T2",
        description: "Review data masking effectiveness",
        testType: "reperformance",
        sampleSize: "5 masked datasets",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "A.8.33-T3",
        description: "Verify test data access controls",
        testType: "inspection",
        sampleSize: "All test data repositories",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 5", "SOC2 CC6.7", "NIST CSF PR.DS-01", "PCI-DSS 6.4.3"],
    industryRelevance: ["all", "healthcare", "financial_services"],
    priority: "medium",
    implementationGuidance: "Prohibit use of production PII in test environments. Implement automated data masking. Consider synthetic data generation. Apply same classification controls to test data.",
    controlOwner: "Data Protection Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // A.8.34 Protection of Information Systems During Audit Testing
  createRCSAControl({
    controlId: "ISO27001-A.8.34",
    category: "Technological Controls",
    subcategory: "A.8: Audit Protection",
    title: "Protection of Information Systems During Audit Testing",
    controlStatement: {
      who: "Internal Audit and IT Operations",
      what: "Plan and agree audit tests and other assurance activities involving assessment of operational systems to minimize impact on business processes",
      when: "During all audit and assessment activities",
      how: "Through audit planning coordination, scope agreements, testing windows, read-only access, and impact mitigation procedures",
      evidence: [
        "Audit planning and coordination records",
        "Audit scope agreements",
        "Testing window schedules",
        "Auditor access provisioning records",
        "Audit impact assessment and mitigation documentation"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "A.8.34-T1",
        description: "Verify audit planning and coordination process",
        testType: "inspection",
        sampleSize: "All audits in period",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "A.8.34-T2",
        description: "Review auditor access provisioning and deprovisioning",
        testType: "inspection",
        sampleSize: "All auditor accounts",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "A.8.34-T3",
        description: "Verify production testing safeguards are applied",
        testType: "inspection",
        sampleSize: "All production audit tests",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC4.1", "NIST CSF DE.DP-03", "ISO 27001 9.2"],
    industryRelevance: ["all", "financial_services", "government"],
    priority: "medium",
    implementationGuidance: "Establish audit coordination procedures. Require advance notice for production testing. Provision read-only access where possible. Schedule testing during low-impact windows.",
    controlOwner: "Internal Audit Director",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),
];

export default ISO27001_RCSA_CONTROLS;
