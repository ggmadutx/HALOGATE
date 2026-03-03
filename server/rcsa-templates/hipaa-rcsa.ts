/**
 * HIPAA Security Rule & Privacy Rule RCSA-Enhanced Control Templates
 * 
 * This file contains 35 Risk Control Self-Assessment (RCSA) enhanced controls
 * mapped to the HIPAA Security Rule (45 CFR Part 164 Subpart C) and Privacy Rule requirements:
 * 
 * Administrative Safeguards (§164.308) - 23 controls
 * Physical Safeguards (§164.310) - 5 controls
 * Technical Safeguards (§164.312) - 7 controls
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

export function createHIPAAControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "HIPAA",
    frameworkVersion: "45 CFR 164",
  };
}

export const HIPAA_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // ADMINISTRATIVE SAFEGUARDS (§164.308) - 23 Controls
  // ============================================================================

  // §164.308(a)(1) - Security Management Process (4 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(1)(i)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(1) Security Management Process",
    title: "Risk Analysis - PHI Risk Assessment",
    controlStatement: {
      who: "Privacy Officer, Security Officer, and Risk Management Team",
      what: "Conduct an accurate and thorough assessment of the potential risks and vulnerabilities to the confidentiality, integrity, and availability of electronic protected health information (ePHI) held by the covered entity or business associate",
      when: "Annually and upon significant changes to systems, environment, or regulations affecting PHI",
      how: "Through comprehensive risk assessment methodology including asset inventory, threat identification, vulnerability assessment, likelihood/impact analysis, and risk determination using NIST SP 800-30 or equivalent framework",
      evidence: [
        "Documented risk assessment methodology",
        "Complete ePHI asset inventory with data flow diagrams",
        "Threat and vulnerability assessment reports",
        "Risk assessment findings with likelihood and impact ratings",
        "Executive risk summary with prioritized remediation recommendations"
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
        procedureId: "HIPAA-308a1i-T1",
        description: "Review risk assessment documentation for completeness against HIPAA requirements and inclusion of all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of risk assessment documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a1i-T2",
        description: "Verify ePHI asset inventory accuracy by comparing against system discovery scans and data classification records",
        testType: "reperformance",
        sampleSize: "25 randomly selected ePHI systems",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a1i-T3",
        description: "Interview key stakeholders to confirm risk assessment process understanding and participation",
        testType: "inquiry",
        sampleSize: "5 department representatives handling PHI",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC3.1", "ISO27001 A.8.2", "NIST CSF ID.RA"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement a formal risk assessment program using OCR guidance and NIST methodologies. Maintain ePHI data flow maps showing all systems that create, receive, maintain, or transmit PHI. Engage clinical and IT stakeholders in threat identification. Document risk acceptance decisions at appropriate management levels.",
    controlOwner: "Security Officer",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(1)(ii)(A)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(1) Security Management Process",
    title: "Risk Management - PHI Risk Mitigation",
    controlStatement: {
      who: "Security Officer and Executive Leadership",
      what: "Implement security measures sufficient to reduce risks and vulnerabilities to a reasonable and appropriate level to comply with HIPAA requirements and protect ePHI",
      when: "Continuously based on risk assessment findings; formal review quarterly",
      how: "Through risk treatment planning, control implementation, remediation tracking, and ongoing monitoring of control effectiveness",
      evidence: [
        "Risk treatment plans with assigned owners and target dates",
        "Control implementation documentation",
        "Remediation tracking system with status updates",
        "Quarterly risk management reports to leadership",
        "Evidence of risk acceptance decisions for residual risks"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a1iiA-T1",
        description: "Review risk treatment plans for all high and critical risks identified in the risk assessment",
        testType: "inspection",
        sampleSize: "100% of high/critical risks",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a1iiA-T2",
        description: "Verify implementation of planned controls through evidence review and system inspection",
        testType: "inspection",
        sampleSize: "15 randomly selected remediation items",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a1iiA-T3",
        description: "Confirm executive sign-off on risk acceptance decisions for residual risks above tolerance",
        testType: "inspection",
        sampleSize: "100% of risk acceptance decisions",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC3.2", "ISO27001 A.6.1", "NIST CSF ID.RM"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Establish a formal risk treatment process with defined escalation paths. Implement GRC platform for tracking remediation activities. Require documented justification and executive approval for risk acceptance. Integrate risk management with capital planning and budget cycles.",
    controlOwner: "Security Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(1)(ii)(B)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(1) Security Management Process",
    title: "Sanction Policy - Workforce Disciplinary Actions",
    controlStatement: {
      who: "Human Resources, Privacy Officer, and Security Officer",
      what: "Apply appropriate sanctions against workforce members who fail to comply with the security policies and procedures of the covered entity or business associate",
      when: "Upon discovery of policy violations; policy review annually",
      how: "Through documented sanction policy, consistent enforcement procedures, investigation protocols, and progressive discipline framework",
      evidence: [
        "Approved sanction policy document",
        "Workforce acknowledgment of sanction policy",
        "Investigation documentation for policy violations",
        "Disciplinary action records (anonymized for audit)",
        "Annual policy review and update records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a1iiB-T1",
        description: "Review sanction policy for completeness, including examples of violations and corresponding sanctions",
        testType: "inspection",
        sampleSize: "100% of sanction policy",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a1iiB-T2",
        description: "Verify workforce acknowledgment of sanction policy through LMS or HR records",
        testType: "inspection",
        sampleSize: "30 randomly selected workforce members",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a1iiB-T3",
        description: "Review anonymized disciplinary records to confirm consistent policy enforcement",
        testType: "inspection",
        sampleSize: "All incidents in review period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 29", "SOC2 CC1.4", "ISO27001 A.7.2.3", "NIST CSF PR.IP-11"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Develop tiered sanction policy with clear examples of violations and corresponding disciplinary actions. Ensure HR involvement in all enforcement actions. Document all investigations regardless of outcome. Provide due process protections while maintaining organizational security.",
    controlOwner: "HR Director",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(1)(ii)(D)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(1) Security Management Process",
    title: "Information System Activity Review",
    controlStatement: {
      who: "Security Operations Team and Compliance Team",
      what: "Implement procedures to regularly review records of information system activity, such as audit logs, access reports, and security incident tracking reports for systems containing ePHI",
      when: "Daily automated reviews; weekly manual analysis; monthly trend reporting",
      how: "Through SIEM integration, automated alerting, log aggregation, and structured review procedures with documented escalation paths",
      evidence: [
        "SIEM dashboard configurations and alert rules",
        "Daily automated review reports",
        "Weekly manual review checklists with analyst sign-off",
        "Monthly activity trend analysis reports",
        "Incident tickets generated from activity reviews"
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
        procedureId: "HIPAA-308a1iiD-T1",
        description: "Verify SIEM coverage of all ePHI systems through configuration review",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a1iiD-T2",
        description: "Review weekly manual review checklists for completeness and analyst sign-off",
        testType: "inspection",
        sampleSize: "12 weeks of review records",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a1iiD-T3",
        description: "Test alert generation through simulated suspicious activity patterns",
        testType: "reperformance",
        sampleSize: "5 test scenarios across different ePHI systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC7.2", "ISO27001 A.12.4", "NIST CSF DE.CM-3"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Deploy SIEM with pre-built healthcare-specific use cases. Establish baseline activity patterns for PHI access. Implement user behavior analytics (UBA) for anomaly detection. Create runbooks for common alert types with clear escalation procedures.",
    controlOwner: "Security Operations Manager",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.308(a)(2) - Assigned Security Responsibility (1 control)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(2)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(2) Assigned Security Responsibility",
    title: "Security Official Designation",
    controlStatement: {
      who: "Executive Leadership and Board of Directors",
      what: "Identify the security official who is responsible for the development and implementation of the policies and procedures required by HIPAA Security Rule for the entity",
      when: "Upon organizational establishment; updated upon personnel changes",
      how: "Through formal appointment documentation, clear role definition, adequate authority delegation, and organizational communication",
      evidence: [
        "Board resolution or executive order appointing Security Official",
        "Job description with HIPAA security responsibilities",
        "Organizational chart showing reporting structure",
        "Internal announcement of Security Official appointment",
        "Evidence of adequate resources and authority allocation"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a2-T1",
        description: "Verify formal appointment documentation for Security Official",
        testType: "inspection",
        sampleSize: "100% of appointment records",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a2-T2",
        description: "Interview Security Official to confirm understanding of responsibilities and adequate authority",
        testType: "inquiry",
        sampleSize: "1 Security Official",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a2-T3",
        description: "Review organizational chart for appropriate reporting structure and independence",
        testType: "inspection",
        sampleSize: "Current organizational chart",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 37-39", "SOC2 CC1.3", "ISO27001 A.5.2", "NIST CSF ID.GV-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Designate a Security Official with appropriate qualifications, authority, and resources. Ensure direct reporting to executive leadership. Document clear boundaries between Privacy Officer and Security Official roles if separate individuals. Provide professional development budget for certifications and training.",
    controlOwner: "CEO/Executive Leadership",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // §164.308(a)(3) - Workforce Security (3 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(3)(ii)(A)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(3) Workforce Security",
    title: "Authorization and/or Supervision",
    controlStatement: {
      who: "Department Managers, HR, and Security Team",
      what: "Implement procedures for the authorization and/or supervision of workforce members who work with electronic protected health information or in locations where it might be accessed",
      when: "Upon hire, role change, and ongoing through regular supervision",
      how: "Through role-based access authorization procedures, manager approval workflows, supervision policies, and periodic access reviews",
      evidence: [
        "Role-based access control matrix for PHI systems",
        "Manager approval records for PHI access grants",
        "Supervision policies and procedures",
        "Regular supervision meeting documentation",
        "Quarterly access certification reviews"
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
        procedureId: "HIPAA-308a3iiA-T1",
        description: "Review access authorization requests for proper manager approval",
        testType: "inspection",
        sampleSize: "25 randomly selected access requests from the quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiA-T2",
        description: "Verify role-based access matrix alignment with actual system permissions",
        testType: "reperformance",
        sampleSize: "10 roles with PHI access",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiA-T3",
        description: "Interview managers on supervision practices for workforce with PHI access",
        testType: "inquiry",
        sampleSize: "5 department managers",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 29", "SOC2 CC6.1", "ISO27001 A.9.2", "NIST CSF PR.AC-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement identity governance platform with workflow-driven access requests. Require documented business justification for PHI access. Establish minimum necessary access principles. Create supervision checklists for managers of PHI-accessing workforce.",
    controlOwner: "HR Director",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(3)(ii)(B)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(3) Workforce Security",
    title: "Workforce Clearance Procedure",
    controlStatement: {
      who: "Human Resources and Security Team",
      what: "Implement procedures to determine that the access of a workforce member to electronic protected health information is appropriate based on their role and the principle of minimum necessary",
      when: "Prior to granting PHI access; reviewed upon role changes",
      how: "Through background screening, credential verification, job function analysis, and documented clearance decisions",
      evidence: [
        "Background check completion records",
        "Credential and license verification documentation",
        "Job function to PHI access mapping analysis",
        "Clearance decision documentation with approvals",
        "Denied access records with justification"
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
        procedureId: "HIPAA-308a3iiB-T1",
        description: "Verify background check completion for new hires with PHI access",
        testType: "inspection",
        sampleSize: "20 new hires from the quarter with PHI access",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiB-T2",
        description: "Review credential verification for licensed healthcare workers",
        testType: "inspection",
        sampleSize: "15 licensed healthcare workers",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiB-T3",
        description: "Validate minimum necessary analysis for selected roles",
        testType: "inspection",
        sampleSize: "5 job functions with broad PHI access",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.2", "ISO27001 A.7.1", "NIST CSF PR.AC-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement tiered background screening based on PHI access level. Integrate with state licensing boards for credential verification. Document minimum necessary analysis for each job function. Establish clear criteria for access denial and appeals process.",
    controlOwner: "HR Director",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(3)(ii)(C)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(3) Workforce Security",
    title: "Termination Procedures",
    controlStatement: {
      who: "Human Resources, IT Security, and Department Managers",
      what: "Implement procedures for terminating access to electronic protected health information when the employment of, or other arrangement with, a workforce member ends or when required by termination procedures",
      when: "Immediately upon termination; same-day for involuntary separations",
      how: "Through automated deprovisioning workflows, termination checklists, manager notifications, and access verification procedures",
      evidence: [
        "Termination checklist with IT security steps",
        "Access deprovisioning tickets with timestamps",
        "Physical access badge deactivation records",
        "Equipment return documentation",
        "Post-termination access verification reports"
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
        procedureId: "HIPAA-308a3iiC-T1",
        description: "Review access deprovisioning timeliness for terminated employees",
        testType: "inspection",
        sampleSize: "All terminations in the quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiC-T2",
        description: "Verify physical access badge deactivation for terminated employees",
        testType: "inspection",
        sampleSize: "15 randomly selected terminations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a3iiC-T3",
        description: "Test for active accounts of terminated employees across PHI systems",
        testType: "reperformance",
        sampleSize: "All terminated employees in past 90 days",
        frequency: "monthly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.2", "ISO27001 A.7.3", "NIST CSF PR.AC-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement automated deprovisioning triggered by HR system termination events. Establish same-day deprovisioning SLA for involuntary terminations. Include VPN, remote access, and cloud application access in termination scope. Conduct monthly orphaned account reviews.",
    controlOwner: "IT Security Manager",
    frequency: "as_needed",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.308(a)(4) - Information Access Management (3 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(4)(i)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(4) Information Access Management",
    title: "Isolating Health Care Clearinghouse Functions",
    controlStatement: {
      who: "Security Officer and IT Architecture Team",
      what: "If a health care clearinghouse is part of a larger organization, implement policies and procedures that protect the electronic protected health information of the clearinghouse from unauthorized access by the larger organization",
      when: "Continuous architectural enforcement; reviewed annually",
      how: "Through network segmentation, access control lists, separate authentication domains, and data classification enforcement",
      evidence: [
        "Network segmentation diagrams showing clearinghouse isolation",
        "Access control lists for clearinghouse systems",
        "Separate authentication domain configuration",
        "Data flow analysis showing isolation effectiveness",
        "Annual penetration test results validating isolation"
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
        procedureId: "HIPAA-308a4i-T1",
        description: "Review network segmentation configuration for clearinghouse isolation",
        testType: "inspection",
        sampleSize: "100% of network segmentation rules",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a4i-T2",
        description: "Attempt cross-boundary access from parent organization to clearinghouse PHI",
        testType: "reperformance",
        sampleSize: "5 access attempt scenarios",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.13.1", "NIST CSF PR.AC-5"],
    industryRelevance: ["healthcare_clearinghouse"],
    priority: "critical",
    implementationGuidance: "Implement zero-trust network architecture for clearinghouse functions. Use separate identity providers for clearinghouse workforce. Deploy next-gen firewalls with deep packet inspection between segments. Conduct regular penetration testing to validate isolation.",
    controlOwner: "Chief Technology Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(4)(ii)(A)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(4) Information Access Management",
    title: "Access Authorization - PHI Access Rights",
    controlStatement: {
      who: "Department Managers and Security Team",
      what: "Implement policies and procedures for granting access to electronic protected health information based on the access of a workforce member or software program/process to ePHI",
      when: "Upon access request; reviewed quarterly through access certifications",
      how: "Through role-based access control policies, formal access request procedures, manager approval workflows, and periodic access reviews",
      evidence: [
        "Access authorization policy document",
        "Role-based access control definitions",
        "Access request and approval records",
        "Quarterly access certification completion reports",
        "Access modification audit logs"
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
        procedureId: "HIPAA-308a4iiA-T1",
        description: "Review access authorization policy for alignment with minimum necessary standard",
        testType: "inspection",
        sampleSize: "100% of access authorization policies",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a4iiA-T2",
        description: "Verify manager approval for access grants to PHI systems",
        testType: "inspection",
        sampleSize: "30 randomly selected access grants",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a4iiA-T3",
        description: "Validate quarterly access certification completion rates",
        testType: "inspection",
        sampleSize: "100% of certification campaigns",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.9.2", "NIST CSF PR.AC-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement identity governance and administration (IGA) platform with healthcare-specific access models. Define clinical vs. administrative access patterns. Require business justification for PHI access requests. Establish quarterly access certification campaigns with manager accountability.",
    controlOwner: "Security Officer",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(4)(ii)(C)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(4) Information Access Management",
    title: "Access Establishment and Modification",
    controlStatement: {
      who: "IT Security Team and Identity Management Team",
      what: "Implement policies and procedures that establish, document, review, and modify a user's right of access to a workstation, transaction, program, or process based on the access authorization policies",
      when: "Upon access changes; modifications tracked in real-time",
      how: "Through identity management workflows, change management procedures, access logging, and documentation requirements",
      evidence: [
        "Access establishment procedure documentation",
        "User access modification request tickets",
        "Access change audit logs with timestamps",
        "Access review and approval records",
        "Exception documentation for emergency access"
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
        procedureId: "HIPAA-308a4iiC-T1",
        description: "Verify access modification requests follow established procedures",
        testType: "inspection",
        sampleSize: "25 access modification requests",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a4iiC-T2",
        description: "Review access audit logs for unauthorized modifications",
        testType: "inspection",
        sampleSize: "All administrative access changes",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a4iiC-T3",
        description: "Test access modification workflow end-to-end",
        testType: "reperformance",
        sampleSize: "3 test access modification scenarios",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.2", "ISO27001 A.9.2", "NIST CSF PR.AC-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement automated provisioning/deprovisioning workflows. Integrate identity management with HR system for lifecycle events. Establish emergency access procedures with post-use review. Maintain comprehensive access audit trails with retention aligned to HIPAA requirements.",
    controlOwner: "Identity Management Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.308(a)(5) - Security Awareness and Training (4 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(5)(ii)(A)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(5) Security Awareness and Training",
    title: "Security Reminders",
    controlStatement: {
      who: "Security Awareness Team and Communications",
      what: "Implement periodic security updates to inform workforce members about evolving threats, policy changes, and security best practices for protecting ePHI",
      when: "Monthly security newsletters; ad-hoc alerts for emerging threats",
      how: "Through email communications, intranet postings, digital signage, and team meeting presentations",
      evidence: [
        "Monthly security newsletter archives",
        "Ad-hoc security alert distribution records",
        "Intranet security page update logs",
        "Security awareness campaign materials",
        "Workforce acknowledgment tracking for critical alerts"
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
        procedureId: "HIPAA-308a5iiA-T1",
        description: "Verify monthly security reminder distribution",
        testType: "inspection",
        sampleSize: "12 months of security reminders",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiA-T2",
        description: "Review content of security reminders for relevance to PHI protection",
        testType: "inspection",
        sampleSize: "6 randomly selected reminders",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a5iiA-T3",
        description: "Interview workforce on awareness of recent security communications",
        testType: "inquiry",
        sampleSize: "10 randomly selected workforce members",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 39", "SOC2 CC1.4", "ISO27001 A.7.2.2", "NIST CSF PR.AT-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "medium",
    implementationGuidance: "Develop annual security awareness content calendar. Include PHI-specific scenarios in security reminders. Leverage multiple communication channels for message reinforcement. Track engagement metrics to optimize content effectiveness.",
    controlOwner: "Security Awareness Manager",
    frequency: "monthly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(5)(ii)(B)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(5) Security Awareness and Training",
    title: "Protection from Malicious Software",
    controlStatement: {
      who: "Security Operations and Endpoint Security Team",
      what: "Implement procedures for guarding against, detecting, and reporting malicious software that could compromise ePHI systems",
      when: "Continuous protection; real-time detection; immediate reporting",
      how: "Through endpoint protection platforms, email security gateways, web filtering, user training on phishing, and incident reporting procedures",
      evidence: [
        "Endpoint protection deployment reports",
        "Malware detection and response logs",
        "Phishing simulation campaign results",
        "Security incident tickets for malware events",
        "User training completion on malware awareness"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a5iiB-T1",
        description: "Verify endpoint protection coverage on all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI endpoints",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiB-T2",
        description: "Review phishing simulation results and remediation actions",
        testType: "inspection",
        sampleSize: "Quarterly phishing campaign results",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiB-T3",
        description: "Test malware detection through controlled sample execution",
        testType: "reperformance",
        sampleSize: "10 test malware samples (EICAR)",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.8", "ISO27001 A.12.2", "NIST CSF DE.CM-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Deploy next-gen endpoint protection with behavioral analysis. Implement email security with attachment sandboxing. Conduct monthly phishing simulations with immediate training for failed users. Establish clear malware incident reporting procedures.",
    controlOwner: "Endpoint Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(5)(ii)(C)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(5) Security Awareness and Training",
    title: "Log-in Monitoring",
    controlStatement: {
      who: "Security Operations Center (SOC) and Identity Security Team",
      what: "Implement procedures for monitoring log-in attempts and reporting discrepancies for systems containing ePHI",
      when: "Real-time monitoring with immediate alerting; daily review of anomalies",
      how: "Through SIEM correlation rules, failed login alerting, impossible travel detection, and automated account lockout with notification",
      evidence: [
        "Login monitoring SIEM correlation rules",
        "Failed login attempt reports",
        "Impossible travel detection alerts",
        "Account lockout notifications",
        "Login anomaly investigation records"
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
        procedureId: "HIPAA-308a5iiC-T1",
        description: "Verify login monitoring coverage for all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiC-T2",
        description: "Test failed login alerting through simulated brute force attempt",
        testType: "reperformance",
        sampleSize: "5 controlled test scenarios",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiC-T3",
        description: "Review login anomaly investigation documentation",
        testType: "inspection",
        sampleSize: "10 randomly selected anomaly investigations",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.9.4", "NIST CSF DE.CM-3"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement SIEM with pre-built healthcare authentication use cases. Configure risk-based authentication with step-up for anomalous logins. Deploy impossible travel and credential sharing detection. Establish clear escalation procedures for login anomalies.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(5)(ii)(D)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(5) Security Awareness and Training",
    title: "Password Management",
    controlStatement: {
      who: "Identity Management Team and Security Team",
      what: "Implement procedures for creating, changing, and safeguarding passwords for systems containing ePHI in alignment with current NIST guidelines",
      when: "Upon account creation; password changes based on compromise indicators",
      how: "Through password policy enforcement, password manager deployment, multi-factor authentication, and password breach monitoring",
      evidence: [
        "Password policy aligned with NIST 800-63B",
        "Password complexity enforcement configuration",
        "MFA deployment reports for PHI systems",
        "Password breach monitoring service integration",
        "Password manager deployment metrics"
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
        procedureId: "HIPAA-308a5iiD-T1",
        description: "Review password policy alignment with NIST 800-63B guidelines",
        testType: "inspection",
        sampleSize: "100% of password policies",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a5iiD-T2",
        description: "Verify MFA enforcement on all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a5iiD-T3",
        description: "Test password policy enforcement through account creation",
        testType: "reperformance",
        sampleSize: "5 test account creations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.9.4", "NIST CSF PR.AC-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement NIST 800-63B aligned password policies (minimum 12 characters, no rotation requirements unless compromised). Deploy enterprise password manager. Require MFA for all PHI system access. Integrate with password breach monitoring services (HaveIBeenPwned API).",
    controlOwner: "Identity Management Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.308(a)(6) - Security Incident Procedures (2 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(6)(i)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(6) Security Incident Procedures",
    title: "Response and Reporting - Incident Management",
    controlStatement: {
      who: "Security Incident Response Team (SIRT) and Privacy Officer",
      what: "Implement policies and procedures to address security incidents involving ePHI, including identification, containment, eradication, and recovery procedures",
      when: "Upon incident detection; with defined response SLAs based on severity",
      how: "Through incident response plan, playbooks for common scenarios, forensic procedures, and communication protocols",
      evidence: [
        "Incident response plan document",
        "Incident playbooks for PHI breach scenarios",
        "Incident ticket documentation with timeline",
        "Forensic analysis reports",
        "Post-incident review documentation"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a6i-T1",
        description: "Review incident response plan for completeness and HIPAA alignment",
        testType: "inspection",
        sampleSize: "100% of incident response documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a6i-T2",
        description: "Conduct tabletop exercise for PHI breach scenario",
        testType: "reperformance",
        sampleSize: "2 tabletop exercises annually",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a6i-T3",
        description: "Review incident documentation for past security events",
        testType: "inspection",
        sampleSize: "All security incidents in review period",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 33", "SOC2 CC7.4", "ISO27001 A.16.1", "NIST CSF RS.RP-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Develop comprehensive incident response plan with PHI-specific playbooks. Establish 24/7 incident hotline. Integrate with legal counsel for breach notification decisions. Conduct quarterly tabletop exercises with clinical and IT participation.",
    controlOwner: "CISO",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(6)(ii)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(6) Security Incident Procedures",
    title: "Breach Notification and Reporting",
    controlStatement: {
      who: "Privacy Officer, Legal Counsel, and Communications Team",
      what: "Implement procedures for reporting security incidents and potential PHI breaches to appropriate parties including HHS, affected individuals, and media as required",
      when: "Within 60 days of breach discovery for individual notification; annual report to HHS for small breaches",
      how: "Through breach assessment procedures, notification templates, HHS reporting portal access, and media communication protocols",
      evidence: [
        "Breach notification procedures document",
        "Breach risk assessment documentation",
        "Individual notification letters and delivery records",
        "HHS breach notification portal submissions",
        "Media notification records (if applicable)"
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
        procedureId: "HIPAA-308a6ii-T1",
        description: "Review breach notification procedures for regulatory compliance",
        testType: "inspection",
        sampleSize: "100% of notification procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a6ii-T2",
        description: "Verify breach risk assessment process through scenario walkthrough",
        testType: "inquiry",
        sampleSize: "3 hypothetical breach scenarios",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a6ii-T3",
        description: "Review past breach notifications for timeliness and completeness",
        testType: "inspection",
        sampleSize: "All breaches in review period",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 33-34", "SOC2 CC7.5", "ISO27001 A.16.1", "NIST CSF RS.CO-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Develop breach notification playbook with state-specific requirements. Establish relationship with breach notification vendor for large-scale notifications. Maintain current HHS reporting portal credentials. Create pre-approved notification letter templates.",
    controlOwner: "Privacy Officer",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // §164.308(a)(7) - Contingency Plan (5 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(7)(ii)(A)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(7) Contingency Plan",
    title: "Data Backup Plan",
    controlStatement: {
      who: "IT Operations and Data Management Team",
      what: "Establish and implement procedures to create and maintain retrievable exact copies of electronic protected health information",
      when: "Daily incremental backups; weekly full backups; real-time replication for critical systems",
      how: "Through automated backup systems, off-site replication, backup encryption, and regular restoration testing",
      evidence: [
        "Data backup policy and procedures",
        "Backup job completion reports",
        "Off-site backup replication confirmations",
        "Backup encryption verification records",
        "Quarterly backup restoration test results"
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
        procedureId: "HIPAA-308a7iiA-T1",
        description: "Verify backup completion for all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "monthly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a7iiA-T2",
        description: "Perform backup restoration test for randomly selected systems",
        testType: "reperformance",
        sampleSize: "5 ePHI systems per quarter",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiA-T3",
        description: "Verify backup encryption and off-site storage",
        testType: "inspection",
        sampleSize: "All backup configurations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 A1.2", "ISO27001 A.12.3", "NIST CSF PR.IP-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement 3-2-1 backup strategy (3 copies, 2 media types, 1 off-site). Use immutable backup storage for ransomware protection. Encrypt backups with separate key management. Conduct quarterly restoration tests with documented results.",
    controlOwner: "IT Operations Manager",
    frequency: "daily",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(7)(ii)(B)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(7) Contingency Plan",
    title: "Disaster Recovery Plan",
    controlStatement: {
      who: "IT Disaster Recovery Team and Business Continuity Manager",
      what: "Establish and implement as needed procedures to restore any loss of data for systems containing ePHI",
      when: "Activated upon disaster declaration; tested annually",
      how: "Through documented recovery procedures, recovery time objectives (RTO), recovery point objectives (RPO), and regular testing",
      evidence: [
        "Disaster recovery plan document",
        "RTO/RPO definitions for ePHI systems",
        "DR site configuration documentation",
        "Annual DR test execution records",
        "DR test findings and remediation tracking"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a7iiB-T1",
        description: "Review disaster recovery plan for completeness and currency",
        testType: "inspection",
        sampleSize: "100% of DR documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiB-T2",
        description: "Participate in annual DR test exercise",
        testType: "observation",
        sampleSize: "1 annual DR test",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiB-T3",
        description: "Verify RTO/RPO achievement during DR test",
        testType: "reperformance",
        sampleSize: "All critical ePHI systems in DR test",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 A1.2", "ISO27001 A.17.1", "NIST CSF PR.IP-9"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Define RTO/RPO for all ePHI systems based on clinical impact analysis. Establish DR site with geographic separation. Conduct annual full failover test. Maintain updated DR runbooks with vendor contact information.",
    controlOwner: "IT Director",
    frequency: "annual",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(7)(ii)(C)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(7) Contingency Plan",
    title: "Emergency Mode Operation Plan",
    controlStatement: {
      who: "Clinical Operations and IT Operations",
      what: "Establish and implement as needed procedures to enable continuation of critical business processes for protection of the security of electronic protected health information while operating in emergency mode",
      when: "Activated during declared emergencies; procedures reviewed annually",
      how: "Through emergency operations procedures, manual backup processes, downtime documentation, and staff training",
      evidence: [
        "Emergency mode operation procedures",
        "Downtime forms and manual processes",
        "Emergency contact lists",
        "Staff training on emergency procedures",
        "Post-emergency recovery documentation"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a7iiC-T1",
        description: "Review emergency mode operation procedures for clinical workflows",
        testType: "inspection",
        sampleSize: "All critical clinical processes",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiC-T2",
        description: "Verify availability and currency of downtime forms",
        testType: "inspection",
        sampleSize: "All clinical departments",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiC-T3",
        description: "Conduct emergency mode drill with clinical staff",
        testType: "observation",
        sampleSize: "1 department per quarter",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 A1.2", "ISO27001 A.17.1", "NIST CSF PR.IP-9"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse"],
    priority: "high",
    implementationGuidance: "Develop downtime procedures for all clinical applications. Maintain paper-based backup forms at point of care. Train clinical staff on emergency documentation procedures. Establish clear triggers for emergency mode activation.",
    controlOwner: "Chief Clinical Officer",
    frequency: "quarterly",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(7)(ii)(D)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(7) Contingency Plan",
    title: "Testing and Revision Procedures",
    controlStatement: {
      who: "Business Continuity Team and IT Operations",
      what: "Implement procedures for periodic testing and revision of contingency plans to ensure effectiveness",
      when: "Annual comprehensive testing; updates upon significant changes",
      how: "Through scheduled testing exercises, tabletop exercises, lessons learned documentation, and plan revision procedures",
      evidence: [
        "Annual contingency plan test schedule",
        "Test exercise documentation and results",
        "Lessons learned reports",
        "Plan revision history with change tracking",
        "Test participant attendance records"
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
        procedureId: "HIPAA-308a7iiD-T1",
        description: "Verify annual contingency plan testing completion",
        testType: "inspection",
        sampleSize: "All contingency plan components",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiD-T2",
        description: "Review lessons learned documentation and remediation actions",
        testType: "inspection",
        sampleSize: "All test exercises",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiD-T3",
        description: "Verify plan updates based on test findings",
        testType: "inspection",
        sampleSize: "All identified findings from tests",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 A1.3", "ISO27001 A.17.1", "NIST CSF PR.IP-10"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Develop annual testing calendar with escalating complexity (tabletop → functional → full-scale). Document all test findings in action item tracker. Require executive review of test results. Update plans within 30 days of test completion.",
    controlOwner: "Business Continuity Manager",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(7)(ii)(E)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(7) Contingency Plan",
    title: "Applications and Data Criticality Analysis",
    controlStatement: {
      who: "Business Continuity Team and Clinical Informatics",
      what: "Assess the relative criticality of specific applications and data in support of other contingency plan components for ePHI systems",
      when: "Annually; updated upon new system implementations",
      how: "Through business impact analysis, data classification, clinical workflow analysis, and stakeholder interviews",
      evidence: [
        "Business impact analysis documentation",
        "Application criticality tier classifications",
        "Data criticality classifications",
        "Clinical workflow dependency maps",
        "Stakeholder sign-off on criticality determinations"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-308a7iiE-T1",
        description: "Review business impact analysis for all ePHI applications",
        testType: "inspection",
        sampleSize: "100% of ePHI applications",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiE-T2",
        description: "Verify criticality classifications align with recovery objectives",
        testType: "inspection",
        sampleSize: "All Tier 1 critical applications",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a7iiE-T3",
        description: "Interview clinical stakeholders on application criticality accuracy",
        testType: "inquiry",
        sampleSize: "5 department leaders",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 A1.1", "ISO27001 A.17.1", "NIST CSF ID.BE-5"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Conduct comprehensive BIA with clinical and operational stakeholders. Define criticality tiers (Tier 1: patient safety critical, Tier 2: operationally critical, Tier 3: important, Tier 4: deferrable). Align RTO/RPO with criticality tiers.",
    controlOwner: "Business Continuity Manager",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // §164.308(a)(8) - Evaluation (1 control)
  createHIPAAControl({
    controlId: "HIPAA-164.308(a)(8)",
    category: "Administrative Safeguards",
    subcategory: "§164.308(a)(8) Evaluation",
    title: "Security Program Evaluation",
    controlStatement: {
      who: "Internal Audit, External Auditors, and Security Officer",
      what: "Perform a periodic technical and nontechnical evaluation that establishes the extent to which security policies and procedures meet HIPAA Security Rule requirements",
      when: "Annual comprehensive evaluation; upon significant environmental or operational changes",
      how: "Through internal audits, external assessments, gap analyses, and regulatory compliance reviews",
      evidence: [
        "Annual security evaluation report",
        "Gap analysis documentation",
        "Remediation plans for identified gaps",
        "External audit reports (if applicable)",
        "Management response to findings"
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
        procedureId: "HIPAA-308a8-T1",
        description: "Review security evaluation scope for comprehensive HIPAA coverage",
        testType: "inspection",
        sampleSize: "100% of evaluation documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-308a8-T2",
        description: "Verify remediation tracking for identified gaps",
        testType: "inspection",
        sampleSize: "All findings from evaluation",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-308a8-T3",
        description: "Confirm management review and sign-off on evaluation results",
        testType: "inspection",
        sampleSize: "Annual evaluation report",
        frequency: "annual",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC4.1", "ISO27001 A.18.2", "NIST CSF ID.GV-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Engage qualified external assessor for independent evaluation. Use OCR audit protocol as evaluation framework. Document both technical and administrative control effectiveness. Present findings to executive leadership with remediation recommendations.",
    controlOwner: "Chief Compliance Officer",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  // ============================================================================
  // PHYSICAL SAFEGUARDS (§164.310) - 5 Controls
  // ============================================================================

  // §164.310(a)(1) - Facility Access Controls (2 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.310(a)(2)(i)",
    category: "Physical Safeguards",
    subcategory: "§164.310(a)(1) Facility Access Controls",
    title: "Contingency Operations - Facility Access",
    controlStatement: {
      who: "Facilities Management and Security Team",
      what: "Establish and implement as needed procedures that allow facility access in support of restoration of lost data under the disaster recovery plan and emergency mode operations plan in the event of an emergency",
      when: "Activated during emergencies; procedures reviewed annually",
      how: "Through emergency access procedures, alternative entry methods, key management for emergencies, and coordination with building security",
      evidence: [
        "Emergency facility access procedures",
        "Emergency key/badge distribution records",
        "Building security coordination documentation",
        "Emergency access log reviews",
        "Annual procedure testing records"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-310a2i-T1",
        description: "Review emergency facility access procedures",
        testType: "inspection",
        sampleSize: "100% of emergency procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-310a2i-T2",
        description: "Verify emergency access credentials are current and functional",
        testType: "reperformance",
        sampleSize: "All emergency access mechanisms",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.4", "ISO27001 A.11.1", "NIST CSF PR.AC-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Establish break-glass procedures for emergency data center access. Maintain emergency contact list for building security. Test emergency access mechanisms during DR exercises. Document all emergency access events for audit trail.",
    controlOwner: "Facilities Director",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.310(a)(2)(ii)",
    category: "Physical Safeguards",
    subcategory: "§164.310(a)(1) Facility Access Controls",
    title: "Facility Security Plan",
    controlStatement: {
      who: "Facilities Management and Physical Security Team",
      what: "Implement policies and procedures to safeguard the facility and the equipment therein from unauthorized physical access, tampering, and theft",
      when: "Continuous monitoring; quarterly security assessments",
      how: "Through access control systems, surveillance cameras, security personnel, visitor management, and environmental controls",
      evidence: [
        "Facility security plan document",
        "Access control system configurations",
        "Surveillance camera coverage maps",
        "Security patrol logs",
        "Visitor management records"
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
        procedureId: "HIPAA-310a2ii-T1",
        description: "Review facility security plan for completeness",
        testType: "inspection",
        sampleSize: "100% of security documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-310a2ii-T2",
        description: "Verify physical access controls for data center and PHI storage areas",
        testType: "observation",
        sampleSize: "All restricted areas",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-310a2ii-T3",
        description: "Test visitor management process for proper escort and logging",
        testType: "reperformance",
        sampleSize: "3 visitor scenarios",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.4", "ISO27001 A.11.1", "NIST CSF PR.AC-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Implement defense-in-depth physical security with multiple control layers. Deploy badge access with audit logging. Install CCTV with 90-day retention. Establish visitor escort requirements for all PHI areas.",
    controlOwner: "Physical Security Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // §164.310(b) - Workstation Use (1 control)
  createHIPAAControl({
    controlId: "HIPAA-164.310(b)",
    category: "Physical Safeguards",
    subcategory: "§164.310(b) Workstation Use",
    title: "Workstation Use Policies",
    controlStatement: {
      who: "IT Security and Human Resources",
      what: "Implement policies and procedures that specify the proper functions to be performed, the manner in which those functions are to be performed, and the physical attributes of the surroundings of a specific workstation or class of workstation that can access electronic protected health information",
      when: "Upon workstation deployment; reviewed annually",
      how: "Through workstation use policies, acceptable use agreements, workstation security configurations, and privacy screen requirements",
      evidence: [
        "Workstation use policy document",
        "Acceptable use policy acknowledgments",
        "Workstation security configuration standards",
        "Privacy screen deployment records",
        "Workstation placement guidelines"
      ]
    },
    controlType: "directive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2
    },
    testProcedures: [
      {
        procedureId: "HIPAA-310b-T1",
        description: "Review workstation use policy for completeness",
        testType: "inspection",
        sampleSize: "100% of policy documentation",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-310b-T2",
        description: "Observe workstation positioning and privacy controls in clinical areas",
        testType: "observation",
        sampleSize: "15 randomly selected workstations",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-310b-T3",
        description: "Verify workstation security configuration compliance",
        testType: "inspection",
        sampleSize: "25 randomly selected workstations",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.6", "ISO27001 A.11.2", "NIST CSF PR.AC-3"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "medium",
    implementationGuidance: "Develop workstation placement guidelines considering privacy and shoulder surfing risks. Deploy privacy screens on all workstations in public or shared areas. Configure automatic screen lock after 15 minutes of inactivity. Establish clean desk policies.",
    controlOwner: "IT Operations Manager",
    frequency: "quarterly",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  // §164.310(d) - Device and Media Controls (2 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.310(d)(2)(i)",
    category: "Physical Safeguards",
    subcategory: "§164.310(d)(1) Device and Media Controls",
    title: "Disposal of PHI Media",
    controlStatement: {
      who: "IT Asset Management and Security Team",
      what: "Implement policies and procedures to address the final disposition of electronic protected health information, and/or the hardware or electronic media on which it is stored",
      when: "Upon device retirement or media disposal",
      how: "Through secure disposal procedures, certified data destruction, chain of custody documentation, and disposal verification",
      evidence: [
        "Media disposal policy and procedures",
        "Certificates of destruction",
        "Asset disposal tracking records",
        "Chain of custody documentation",
        "Disposal verification audit reports"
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
        procedureId: "HIPAA-310d2i-T1",
        description: "Review media disposal procedures for NIST 800-88 alignment",
        testType: "inspection",
        sampleSize: "100% of disposal procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-310d2i-T2",
        description: "Verify certificates of destruction for disposed assets",
        testType: "inspection",
        sampleSize: "All disposed assets in quarter",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-310d2i-T3",
        description: "Observe disposal process for random sample of devices",
        testType: "observation",
        sampleSize: "5 devices awaiting disposal",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 17", "SOC2 CC6.5", "ISO27001 A.8.3", "NIST CSF PR.DS-3"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement NIST 800-88 compliant data sanitization procedures. Use certified destruction vendors with chain of custody. Maintain disposal certificates for 6 years. Track all PHI-containing assets from acquisition to disposal.",
    controlOwner: "IT Asset Manager",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.310(d)(2)(iii)",
    category: "Physical Safeguards",
    subcategory: "§164.310(d)(1) Device and Media Controls",
    title: "Accountability - Device Tracking",
    controlStatement: {
      who: "IT Asset Management Team",
      what: "Maintain a record of the movements of hardware and electronic media and any person responsible therefore containing ePHI",
      when: "Continuous tracking; updated upon any asset movement",
      how: "Through asset management system, movement logging, responsible party assignments, and regular reconciliation",
      evidence: [
        "Asset management system records",
        "Asset movement logs",
        "Responsible party assignments",
        "Quarterly asset reconciliation reports",
        "Lost/stolen device reports"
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
        procedureId: "HIPAA-310d2iii-T1",
        description: "Verify asset tracking for ePHI devices",
        testType: "inspection",
        sampleSize: "30 randomly selected ePHI devices",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-310d2iii-T2",
        description: "Review asset reconciliation for discrepancies",
        testType: "inspection",
        sampleSize: "Quarterly reconciliation report",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-310d2iii-T3",
        description: "Verify lost/stolen device reporting and response",
        testType: "inspection",
        sampleSize: "All lost/stolen reports",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.6", "ISO27001 A.8.1", "NIST CSF ID.AM-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Deploy comprehensive asset management system with barcode/RFID tracking. Require sign-out procedures for portable devices. Conduct quarterly physical inventory reconciliation. Implement mobile device management (MDM) with remote wipe capability.",
    controlOwner: "IT Asset Manager",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed"
  }),

  // ============================================================================
  // TECHNICAL SAFEGUARDS (§164.312) - 7 Controls
  // ============================================================================

  // §164.312(a)(1) - Access Control (3 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.312(a)(2)(i)",
    category: "Technical Safeguards",
    subcategory: "§164.312(a)(1) Access Control",
    title: "Unique User Identification",
    controlStatement: {
      who: "Identity Management Team and IT Security",
      what: "Assign a unique name and/or number for identifying and tracking user identity in systems containing ePHI",
      when: "Upon user account creation; continuous enforcement",
      how: "Through unique user ID requirements, prohibition of shared accounts, identity verification procedures, and audit logging of user activities",
      evidence: [
        "Unique user ID policy documentation",
        "User provisioning procedures",
        "Shared account exception register (if any)",
        "User activity audit logs",
        "Periodic user account reviews"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 4,
      controlEffectiveness: 5,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-312a2i-T1",
        description: "Verify unique user ID enforcement across ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312a2i-T2",
        description: "Identify and review any shared account exceptions",
        testType: "inspection",
        sampleSize: "All shared account exceptions",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312a2i-T3",
        description: "Verify user activity logging captures unique user identifiers",
        testType: "inspection",
        sampleSize: "Audit log samples from 5 ePHI systems",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.9.2", "NIST CSF PR.AC-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement centralized identity management with SSO. Prohibit shared accounts with very limited clinical device exceptions. Require unique IDs for all system access. Enable comprehensive audit logging with user attribution.",
    controlOwner: "Identity Management Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.312(a)(2)(ii)",
    category: "Technical Safeguards",
    subcategory: "§164.312(a)(1) Access Control",
    title: "Emergency Access Procedure",
    controlStatement: {
      who: "IT Security and Clinical Operations",
      what: "Establish and implement as needed procedures for obtaining necessary electronic protected health information during an emergency",
      when: "Activated during declared emergencies; tested annually",
      how: "Through break-glass procedures, emergency account provisioning, temporary access elevation, and post-emergency access review",
      evidence: [
        "Emergency access procedures documentation",
        "Break-glass account configurations",
        "Emergency access event logs",
        "Post-emergency access review documentation",
        "Annual emergency access procedure testing"
      ]
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 2,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-312a2ii-T1",
        description: "Review emergency access procedures for clinical scenarios",
        testType: "inspection",
        sampleSize: "100% of emergency procedures",
        frequency: "annual",
        automatable: false
      },
      {
        procedureId: "HIPAA-312a2ii-T2",
        description: "Test break-glass account functionality",
        testType: "reperformance",
        sampleSize: "All break-glass accounts",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312a2ii-T3",
        description: "Review all emergency access events and subsequent audits",
        testType: "inspection",
        sampleSize: "All emergency access events",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["SOC2 CC6.1", "ISO27001 A.9.2", "NIST CSF PR.AC-4"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse"],
    priority: "high",
    implementationGuidance: "Implement EHR break-glass functionality with automatic alerting. Document clear criteria for emergency access activation. Require mandatory review of all emergency access within 24 hours. Establish consequences for inappropriate break-glass use.",
    controlOwner: "CISO",
    frequency: "as_needed",
    automationLevel: "partial",
    maturityLevel: "defined"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.312(a)(2)(iv)",
    category: "Technical Safeguards",
    subcategory: "§164.312(a)(1) Access Control",
    title: "Encryption and Decryption - Data at Rest",
    controlStatement: {
      who: "IT Security and Data Protection Team",
      what: "Implement a mechanism to encrypt and decrypt electronic protected health information when stored on systems and media",
      when: "Continuous encryption enforcement",
      how: "Through full disk encryption, database encryption, file-level encryption for sensitive data, and encryption key management",
      evidence: [
        "Encryption policy and standards",
        "Full disk encryption deployment reports",
        "Database encryption configurations",
        "Key management procedures",
        "Encryption compliance scan reports"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-312a2iv-T1",
        description: "Verify encryption deployment on all ePHI storage systems",
        testType: "inspection",
        sampleSize: "100% of ePHI storage systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312a2iv-T2",
        description: "Review encryption key management procedures and access controls",
        testType: "inspection",
        sampleSize: "All encryption key management systems",
        frequency: "quarterly",
        automatable: false
      },
      {
        procedureId: "HIPAA-312a2iv-T3",
        description: "Verify encryption algorithm compliance with NIST standards",
        testType: "inspection",
        sampleSize: "All encryption configurations",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.10.1", "NIST CSF PR.DS-1"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Deploy AES-256 encryption for all ePHI at rest. Implement hardware security modules (HSM) for key management. Enable transparent data encryption (TDE) for databases. Conduct regular encryption compliance scans.",
    controlOwner: "Data Protection Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.312(b) - Audit Controls (1 control)
  createHIPAAControl({
    controlId: "HIPAA-164.312(b)",
    category: "Technical Safeguards",
    subcategory: "§164.312(b) Audit Controls",
    title: "Audit Controls - PHI Access Logging",
    controlStatement: {
      who: "Security Operations and Compliance Team",
      what: "Implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information",
      when: "Continuous logging; daily review of anomalies; quarterly comprehensive analysis",
      how: "Through centralized log management, SIEM integration, automated alerting, and structured log review procedures",
      evidence: [
        "Audit logging policy and standards",
        "SIEM configuration documentation",
        "Log retention verification",
        "Daily anomaly review records",
        "Quarterly audit log analysis reports"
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
        procedureId: "HIPAA-312b-T1",
        description: "Verify audit logging enabled on all ePHI systems",
        testType: "inspection",
        sampleSize: "100% of ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312b-T2",
        description: "Review log retention compliance with 6-year HIPAA requirement",
        testType: "inspection",
        sampleSize: "Audit log archive verification",
        frequency: "annual",
        automatable: true
      },
      {
        procedureId: "HIPAA-312b-T3",
        description: "Test SIEM alerting through simulated suspicious PHI access",
        testType: "reperformance",
        sampleSize: "5 test scenarios",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC7.2", "ISO27001 A.12.4", "NIST CSF DE.CM-3"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Implement comprehensive logging capturing user, action, timestamp, success/failure for all PHI access. Deploy SIEM with healthcare-specific correlation rules. Maintain logs for minimum 6 years per HIPAA. Enable integrity protection for audit logs.",
    controlOwner: "SOC Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.312(c)(1) - Integrity (1 control)
  createHIPAAControl({
    controlId: "HIPAA-164.312(c)(1)",
    category: "Technical Safeguards",
    subcategory: "§164.312(c)(1) Integrity",
    title: "Mechanism to Authenticate ePHI",
    controlStatement: {
      who: "IT Security and Application Development Teams",
      what: "Implement policies and procedures to protect electronic protected health information from improper alteration or destruction, and implement electronic mechanisms to corroborate that electronic protected health information has not been altered or destroyed",
      when: "Continuous integrity protection; verification upon access",
      how: "Through digital signatures, checksums, database integrity constraints, version control, and integrity monitoring systems",
      evidence: [
        "Data integrity policy and procedures",
        "Database integrity constraint configurations",
        "File integrity monitoring (FIM) deployment",
        "Digital signature implementation records",
        "Integrity violation investigation logs"
      ]
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4
    },
    testProcedures: [
      {
        procedureId: "HIPAA-312c1-T1",
        description: "Verify file integrity monitoring on ePHI systems",
        testType: "inspection",
        sampleSize: "100% of critical ePHI systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312c1-T2",
        description: "Test integrity monitoring detection through controlled file modification",
        testType: "reperformance",
        sampleSize: "5 test modifications on monitored systems",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312c1-T3",
        description: "Review database integrity constraint configurations",
        testType: "inspection",
        sampleSize: "All databases containing ePHI",
        frequency: "annual",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.1", "ISO27001 A.14.1", "NIST CSF PR.DS-6"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "high",
    implementationGuidance: "Deploy file integrity monitoring (FIM) on all ePHI systems. Implement database constraints for data validation. Use digital signatures for critical documents and transactions. Establish alerting and investigation procedures for integrity violations.",
    controlOwner: "IT Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  // §164.312(e)(1) - Transmission Security (2 controls)
  createHIPAAControl({
    controlId: "HIPAA-164.312(e)(2)(i)",
    category: "Technical Safeguards",
    subcategory: "§164.312(e)(1) Transmission Security",
    title: "Integrity Controls - Data in Transit",
    controlStatement: {
      who: "Network Security and Application Security Teams",
      what: "Implement security measures to ensure that electronically transmitted electronic protected health information is not improperly modified without detection until disposed of",
      when: "Continuous enforcement during all ePHI transmissions",
      how: "Through TLS/SSL encryption, message authentication codes, digital signatures, and secure transmission protocols",
      evidence: [
        "Transmission security policy",
        "TLS configuration standards",
        "Network security architecture diagrams",
        "Secure transmission protocol inventory",
        "Transmission security audit results"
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
        procedureId: "HIPAA-312e2i-T1",
        description: "Verify TLS enforcement for all ePHI transmission channels",
        testType: "inspection",
        sampleSize: "All ePHI transmission endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312e2i-T2",
        description: "Test for weak TLS configurations using vulnerability scanning",
        testType: "reperformance",
        sampleSize: "All public-facing ePHI endpoints",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312e2i-T3",
        description: "Review secure transmission protocol usage for ePHI exchanges",
        testType: "inspection",
        sampleSize: "All ePHI integration points",
        frequency: "quarterly",
        automatable: false
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.13.2", "NIST CSF PR.DS-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Enforce TLS 1.2 or higher for all ePHI transmissions. Disable weak cipher suites. Implement certificate pinning for critical integrations. Use secure file transfer protocols (SFTP, FTPS) for batch transmissions.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  }),

  createHIPAAControl({
    controlId: "HIPAA-164.312(e)(2)(ii)",
    category: "Technical Safeguards",
    subcategory: "§164.312(e)(1) Transmission Security",
    title: "Encryption - Data in Transit",
    controlStatement: {
      who: "Network Security and IT Security Teams",
      what: "Implement a mechanism to encrypt electronic protected health information whenever deemed appropriate during transmission over electronic communications networks",
      when: "Continuous encryption enforcement for all ePHI transmissions",
      how: "Through end-to-end encryption, VPN tunnels for remote access, encrypted email solutions, and secure API communications",
      evidence: [
        "Encryption in transit policy",
        "VPN configuration documentation",
        "Encrypted email deployment records",
        "API encryption verification",
        "Network encryption scan results"
      ]
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 5,
      residualLikelihood: 2,
      residualImpact: 3
    },
    testProcedures: [
      {
        procedureId: "HIPAA-312e2ii-T1",
        description: "Verify encryption for all ePHI network transmissions",
        testType: "inspection",
        sampleSize: "All ePHI transmission pathways",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312e2ii-T2",
        description: "Test VPN encryption for remote ePHI access",
        testType: "reperformance",
        sampleSize: "All VPN configurations",
        frequency: "quarterly",
        automatable: true
      },
      {
        procedureId: "HIPAA-312e2ii-T3",
        description: "Verify encrypted email usage for external ePHI communications",
        testType: "inspection",
        sampleSize: "25 external email samples containing PHI",
        frequency: "quarterly",
        automatable: true
      }
    ],
    regulationMappings: ["GDPR Art. 32", "SOC2 CC6.7", "ISO27001 A.10.1", "NIST CSF PR.DS-2"],
    industryRelevance: ["healthcare", "health_insurance", "healthcare_clearinghouse", "business_associates"],
    priority: "critical",
    implementationGuidance: "Require VPN for all remote access to ePHI systems. Deploy encrypted email solution with automatic triggering for PHI keywords. Implement HTTPS for all web-based ePHI applications. Use encryption for all API integrations transmitting PHI.",
    controlOwner: "Network Security Manager",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed"
  })
];

export function getHIPAAControlsByCategory(category: string): RCSAEnhancedControl[] {
  return HIPAA_RCSA_CONTROLS.filter(control => control.category === category);
}

export function getHIPAAControlsBySubcategory(subcategory: string): RCSAEnhancedControl[] {
  return HIPAA_RCSA_CONTROLS.filter(control => control.subcategory.includes(subcategory));
}

export function getHIPAAControlsByPriority(priority: "critical" | "high" | "medium" | "low"): RCSAEnhancedControl[] {
  return HIPAA_RCSA_CONTROLS.filter(control => control.priority === priority);
}

export function getHIPAAControlById(controlId: string): RCSAEnhancedControl | undefined {
  return HIPAA_RCSA_CONTROLS.find(control => control.controlId === controlId);
}

export function getHIPAACriticalControls(): RCSAEnhancedControl[] {
  return HIPAA_RCSA_CONTROLS.filter(control => control.priority === "critical");
}

export function getHIPAAControlsWithMapping(regulation: string): RCSAEnhancedControl[] {
  return HIPAA_RCSA_CONTROLS.filter(control => 
    control.regulationMappings.some(mapping => mapping.toLowerCase().includes(regulation.toLowerCase()))
  );
}
