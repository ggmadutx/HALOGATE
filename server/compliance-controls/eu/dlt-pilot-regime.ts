// EU DLT Pilot Regime (Regulation 2022/858)
// Regulatory sandbox for trading and settlement of tokenized securities on DLT
// 40+ Controls covering DLT MTF, DLT SS, DLT TSS authorization, technical requirements, financial instruments, and investor protection

import type { ComplianceControl } from "./types";

// ============================================
// DLT PILOT REGIME COMPLIANCE CONTROLS
// EU Regulation 2022/858 - Effective March 23, 2023
// ============================================

export const DLT_PILOT_CONTROLS: ComplianceControl[] = [
  // ============================================
  // DLT MTF AUTHORIZATION (DLTPR-001 to DLTPR-008)
  // DLT Multilateral Trading Facility Requirements
  // ============================================
  {
    id: "DLTPR-001",
    name: "DLT MTF Authorization Application",
    description:
      "Submit comprehensive authorization application to competent authority for operating a DLT multilateral trading facility under Regulation 2022/858. The application must demonstrate compliance with both MiFID II requirements and specific DLT Pilot Regime provisions. Applicants must be authorized investment firms or market operators seeking to operate an MTF using distributed ledger technology for recording DLT financial instruments.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Prepare detailed application including business plan, governance structure, DLT system architecture, and risk assessment. Engage with national competent authority early to understand jurisdiction-specific requirements and timeline expectations.",
    testingProcedure:
      "Review authorization application completeness against Article 8 requirements. Verify all supporting documentation is current and comprehensive.",
    evidenceRequired: [
      "Authorization application",
      "Business plan",
      "Governance documentation",
      "DLT system architecture",
      "Competent authority correspondence",
    ],
  },
  {
    id: "DLTPR-002",
    name: "MiFID II Exemption Application",
    description:
      "Apply for specific exemptions from MiFID II requirements as permitted under DLT Pilot Regime Article 4. Exemption requests must be justified on grounds of incompatibility with DLT technology or lack of proportionality. The competent authority may grant exemptions subject to compensatory measures ensuring equivalent investor protection outcomes.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Document specific MiFID II provisions requiring exemption with detailed justification. Propose compensatory measures that maintain investor protection while enabling DLT innovation.",
    testingProcedure:
      "Verify exemption applications include required justifications and compensatory measures. Review competent authority decisions and conditions.",
    evidenceRequired: [
      "Exemption application",
      "Justification analysis",
      "Compensatory measures proposal",
      "Competent authority decision",
      "Condition compliance records",
    ],
  },
  {
    id: "DLTPR-003",
    name: "DLT MTF Specific Permission Requirements",
    description:
      "Obtain specific permissions for DLT-related activities beyond standard MTF authorization including direct participant admission, custody services, and settlement functions. Each additional permission requires demonstration of adequate systems, controls, and resources. The competent authority evaluates whether the operator can safely perform combined functions without conflicts of interest.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Identify all DLT-specific permissions needed and prepare supporting documentation. Demonstrate adequate segregation of functions and conflict of interest management.",
    testingProcedure:
      "Review permission scope and verify ongoing compliance with conditions. Test conflict of interest controls between different functions.",
    evidenceRequired: [
      "Permission applications",
      "Function segregation documentation",
      "Conflict of interest policy",
      "Resource adequacy assessment",
      "Ongoing compliance reports",
    ],
  },
  {
    id: "DLTPR-004",
    name: "DLT MTF Operator Qualification Standards",
    description:
      "Ensure DLT MTF operators meet enhanced qualification requirements including demonstrated expertise in distributed ledger technology, securities markets, and regulatory compliance. Senior management and key function holders must possess relevant experience and undergo fitness and propriety assessments. Technical staff must hold appropriate certifications for DLT system administration and security.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Establish qualification matrix for all roles with DLT-specific competency requirements. Implement ongoing training programs to maintain currency with evolving DLT technology and regulation.",
    testingProcedure:
      "Review qualification records for key personnel. Verify training completion and certification currency.",
    evidenceRequired: [
      "Personnel qualification records",
      "Fitness and propriety assessments",
      "DLT certification evidence",
      "Training completion records",
      "Competency assessment results",
    ],
  },
  {
    id: "DLTPR-005",
    name: "DLT MTF Governance Framework",
    description:
      "Implement robust governance framework specifically addressing DLT operational risks including consensus mechanism governance, protocol upgrade procedures, and node operator oversight. The governance structure must ensure adequate board-level understanding of DLT risks and clear accountability for DLT system decisions. Independent risk and compliance functions must have authority over DLT-specific matters.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Establish DLT governance committee with clear terms of reference. Define escalation procedures for DLT system decisions and protocol changes.",
    testingProcedure:
      "Review governance documentation and committee minutes. Verify DLT risk oversight at board level.",
    evidenceRequired: [
      "Governance framework documentation",
      "Committee terms of reference",
      "Board meeting minutes on DLT matters",
      "Protocol change approval records",
      "Risk oversight reports",
    ],
  },
  {
    id: "DLTPR-006",
    name: "DLT System Business Continuity",
    description:
      "Develop and maintain business continuity plans specifically addressing DLT system resilience including node redundancy, consensus mechanism failure scenarios, and blockchain fork management. Plans must address scenarios unique to distributed systems such as network partitions, byzantine fault tolerance failures, and key compromise events. Recovery time objectives must meet market infrastructure standards.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Design multi-region node deployment with automatic failover capabilities. Test recovery procedures quarterly including full disaster recovery exercises.",
    testingProcedure:
      "Review BCP documentation for DLT-specific scenarios. Conduct tabletop exercises and verify recovery time objectives are achievable.",
    evidenceRequired: [
      "DLT business continuity plan",
      "Node redundancy architecture",
      "DR test results",
      "RTO/RPO documentation",
      "Fork management procedures",
    ],
  },
  {
    id: "DLTPR-007",
    name: "DLT MTF Participant Access Rules",
    description:
      "Establish transparent and non-discriminatory rules for participant access to the DLT MTF including direct access provisions permitted under Article 4. Access criteria must be objective, proportionate, and publicly available. The operator must maintain procedures for participant onboarding, ongoing monitoring, and suspension or termination of access.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Publish access criteria and onboarding requirements on public website. Implement standardized due diligence procedures for all participant types.",
    testingProcedure:
      "Review access rules for transparency and non-discrimination. Sample participant onboarding files for consistency.",
    evidenceRequired: [
      "Published access rules",
      "Participant onboarding procedures",
      "Due diligence records",
      "Access decision documentation",
      "Participant register",
    ],
  },
  {
    id: "DLTPR-008",
    name: "DLT MTF Transition Planning",
    description:
      "Develop comprehensive transition strategy addressing scenarios where the DLT MTF must cease operations or transition to traditional market infrastructure. The strategy must protect participant interests and ensure orderly wind-down of DLT operations. Plans must address token migration, record preservation, and coordination with receiving infrastructure.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT MTF Authorization",
    implementationGuidance:
      "Maintain relationships with traditional CSDs and MTFs as transition partners. Establish contractual arrangements for emergency migration scenarios.",
    testingProcedure:
      "Review transition strategy completeness and feasibility. Verify contractual arrangements with receiving entities.",
    evidenceRequired: [
      "Transition strategy document",
      "Receiving entity agreements",
      "Migration procedures",
      "Record preservation plan",
      "Participant communication templates",
    ],
  },

  // ============================================
  // DLT SS AUTHORIZATION (DLTPR-009 to DLTPR-014)
  // DLT Settlement System Requirements
  // ============================================
  {
    id: "DLTPR-009",
    name: "DLT SS Authorization Application",
    description:
      "Submit comprehensive authorization application for operating a DLT settlement system under Regulation 2022/858. The application must demonstrate capability to provide core settlement services using distributed ledger technology while maintaining settlement integrity. Applicants must be authorized CSDs or entities seeking CSD authorization with DLT-specific permissions.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Prepare detailed settlement system design documentation demonstrating equivalent protection to traditional CSD services. Engage with competent authority and central bank regarding settlement arrangements.",
    testingProcedure:
      "Review application against Article 9 requirements. Verify settlement system architecture meets CSDR equivalence standards.",
    evidenceRequired: [
      "DLT SS authorization application",
      "Settlement system design",
      "CSDR equivalence analysis",
      "Central bank engagement records",
      "Competent authority correspondence",
    ],
  },
  {
    id: "DLTPR-010",
    name: "CSD Regulation Exemption Management",
    description:
      "Manage exemptions from CSD Regulation (CSDR) requirements as permitted under DLT Pilot Regime Article 5. Track all granted exemptions with associated conditions and compensatory measures. Ensure ongoing compliance with exemption conditions and report any material changes to competent authority.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Maintain exemption register with condition monitoring procedures. Establish internal reporting for exemption condition compliance.",
    testingProcedure:
      "Review exemption register completeness. Verify ongoing condition compliance for all granted exemptions.",
    evidenceRequired: [
      "Exemption register",
      "Condition compliance reports",
      "Compensatory measure documentation",
      "Material change notifications",
      "Competent authority confirmations",
    ],
  },
  {
    id: "DLTPR-011",
    name: "DLT Settlement Finality Framework",
    description:
      "Implement settlement finality framework achieving legal certainty for DLT-based securities settlement equivalent to traditional systems. Define the precise moment of settlement finality on the distributed ledger considering consensus mechanisms and block confirmation requirements. Ensure settlement finality is legally enforceable and clearly communicated to participants.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Obtain legal opinion on settlement finality under applicable law. Define confirmation thresholds appropriate to consensus mechanism characteristics.",
    testingProcedure:
      "Review legal opinions on settlement finality. Verify system implementation matches legal framework.",
    evidenceRequired: [
      "Settlement finality legal opinion",
      "Finality rules documentation",
      "Consensus confirmation policy",
      "Participant disclosure materials",
      "System implementation evidence",
    ],
  },
  {
    id: "DLTPR-012",
    name: "DLT Cash Settlement Mechanisms",
    description:
      "Establish robust cash settlement mechanisms for DLT financial instrument transactions supporting delivery-versus-payment (DVP) settlement. Cash leg settlement may use central bank money, commercial bank money, or e-money tokens meeting regulatory requirements. The mechanism must eliminate principal risk and minimize liquidity risk.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Evaluate cash settlement options including central bank RTGS integration and regulated e-money tokens. Implement atomic DVP settlement where technically feasible.",
    testingProcedure:
      "Review cash settlement mechanism design for DVP compliance. Test settlement workflow end-to-end including failure scenarios.",
    evidenceRequired: [
      "Cash settlement mechanism documentation",
      "DVP implementation evidence",
      "Cash agent agreements",
      "Settlement testing results",
      "Principal risk elimination analysis",
    ],
  },
  {
    id: "DLTPR-013",
    name: "DLT SS Participant Securities Accounts",
    description:
      "Maintain participant securities accounts on the distributed ledger with equivalent protection to traditional book-entry systems. Account structures must support segregation requirements, corporate actions processing, and regulatory reporting. The DLT SS must ensure accurate and complete records of all holdings and transactions.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Design account structures supporting omnibus and segregated account models. Implement reconciliation procedures ensuring DLT records match control accounts.",
    testingProcedure:
      "Review account structure implementation for segregation compliance. Verify reconciliation procedures and accuracy.",
    evidenceRequired: [
      "Account structure documentation",
      "Segregation implementation evidence",
      "Reconciliation reports",
      "Holdings statements",
      "Transaction records",
    ],
  },
  {
    id: "DLTPR-014",
    name: "DLT SS Notary Function Compliance",
    description:
      "Implement notary function ensuring initial recording of DLT financial instruments maintains integrity and prevents unauthorized issuance. The DLT SS must verify issuer authorization, instrument terms, and regulatory compliance before accepting securities for recording. Controls must prevent double-issuance and unauthorized modifications.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT SS Authorization",
    implementationGuidance:
      "Establish issuer verification and instrument validation workflows. Implement cryptographic controls preventing unauthorized token minting.",
    testingProcedure:
      "Review notary function procedures and controls. Test unauthorized issuance prevention mechanisms.",
    evidenceRequired: [
      "Notary function procedures",
      "Issuer verification records",
      "Instrument validation documentation",
      "Token minting controls",
      "Unauthorized issuance test results",
    ],
  },

  // ============================================
  // DLT TSS AUTHORIZATION (DLTPR-015 to DLTPR-020)
  // DLT Trading and Settlement System (Combined) Requirements
  // ============================================
  {
    id: "DLTPR-015",
    name: "DLT TSS Combined Authorization",
    description:
      "Obtain authorization for operating a combined DLT trading and settlement system providing both MTF and settlement services. The application must demonstrate capability to manage combined functions while preventing conflicts of interest. DLT TSS operators face heightened scrutiny due to the concentration of market infrastructure functions.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Prepare integrated business case demonstrating benefits of combined infrastructure. Address potential competition concerns and access fairness.",
    testingProcedure:
      "Review combined authorization against Articles 8 and 9 requirements. Verify conflict of interest controls between trading and settlement functions.",
    evidenceRequired: [
      "DLT TSS authorization application",
      "Combined function justification",
      "Conflict of interest framework",
      "Competition analysis",
      "Competent authority decision",
    ],
  },
  {
    id: "DLTPR-016",
    name: "DLT TSS Function Segregation",
    description:
      "Implement appropriate segregation between trading and settlement functions within the combined DLT TSS infrastructure. While physical separation may not be required, operational controls must ensure function independence. Pricing, access decisions, and operational procedures must prevent cross-subsidization or discriminatory treatment.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Establish separate governance structures for trading and settlement functions. Implement transfer pricing framework for shared services.",
    testingProcedure:
      "Review function segregation implementation. Test for cross-subsidization and discriminatory practices.",
    evidenceRequired: [
      "Function segregation documentation",
      "Governance structure evidence",
      "Transfer pricing framework",
      "Access decision records",
      "Pricing policy documentation",
    ],
  },
  {
    id: "DLTPR-017",
    name: "DLT TSS Integrated Risk Management",
    description:
      "Develop integrated risk management framework addressing the unique risk profile of combined trading and settlement systems. The framework must address concentration risk, operational dependencies, and systemic risk considerations. Stress testing must evaluate scenarios affecting both trading and settlement functions simultaneously.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Design risk taxonomy covering combined function risks. Implement integrated stress testing program with correlated scenarios.",
    testingProcedure:
      "Review integrated risk framework comprehensiveness. Verify stress testing addresses combined function scenarios.",
    evidenceRequired: [
      "Integrated risk framework",
      "Risk taxonomy documentation",
      "Stress test scenarios",
      "Stress test results",
      "Risk committee reports",
    ],
  },
  {
    id: "DLTPR-018",
    name: "DLT TSS Interoperability with Traditional Infrastructure",
    description:
      "Maintain interoperability capabilities with traditional market infrastructure including CSDs, trading venues, and payment systems. The DLT TSS must support migration of securities to and from traditional systems and enable cross-system settlement where required. Interface standards must follow industry protocols and regulatory requirements.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Implement standard messaging protocols (ISO 20022, FIX) for traditional system integration. Establish operational links with major CSDs and trading venues.",
    testingProcedure:
      "Test interoperability interfaces with traditional systems. Verify migration procedures work correctly.",
    evidenceRequired: [
      "Interoperability architecture",
      "Integration test results",
      "Link agreements",
      "Migration procedure documentation",
      "Protocol compliance evidence",
    ],
  },
  {
    id: "DLTPR-019",
    name: "DLT TSS Single Point of Failure Prevention",
    description:
      "Implement controls preventing single points of failure across combined trading and settlement functions. The DLT infrastructure must demonstrate resilience against component failures without cascading impacts. Redundancy requirements apply to consensus nodes, network connectivity, and critical application components.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Deploy geographically distributed node infrastructure with automatic failover. Implement network redundancy with multiple connectivity providers.",
    testingProcedure:
      "Conduct failure injection testing across infrastructure components. Verify no single component failure causes system-wide impact.",
    evidenceRequired: [
      "Resilience architecture documentation",
      "Failure injection test results",
      "Geographic distribution evidence",
      "Failover test results",
      "Redundancy assessment",
    ],
  },
  {
    id: "DLTPR-020",
    name: "DLT TSS Regulatory Reporting Integration",
    description:
      "Implement comprehensive regulatory reporting covering both trading and settlement activities from the combined DLT TSS. Reports must meet requirements of multiple regulatory frameworks including MiFID II transaction reporting, CSDR settlement reporting, and EMIR trade reporting where applicable. The DLT should serve as a golden source for regulatory data.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "DLT TSS Authorization",
    implementationGuidance:
      "Design unified data model supporting all regulatory reporting requirements. Implement automated report generation from DLT records.",
    testingProcedure:
      "Review regulatory reporting coverage and accuracy. Verify timely submission to all applicable regulators.",
    evidenceRequired: [
      "Regulatory reporting framework",
      "Report generation documentation",
      "Submission confirmation records",
      "Data quality reports",
      "Regulatory feedback records",
    ],
  },

  // ============================================
  // TECHNICAL REQUIREMENTS (DLTPR-021 to DLTPR-028)
  // DLT Infrastructure and Security Standards
  // ============================================
  {
    id: "DLTPR-021",
    name: "DLT Infrastructure Security Standards",
    description:
      "Implement security controls meeting requirements for market infrastructure including ISO 27001, SOC 2, and sector-specific standards such as CPMI-IOSCO principles for financial market infrastructures. The DLT infrastructure must demonstrate equivalent security to traditional centralized systems while addressing DLT-specific attack vectors including consensus manipulation and smart contract vulnerabilities.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Achieve ISO 27001 certification with DLT-specific scope. Conduct annual SOC 2 Type II audit including DLT controls.",
    testingProcedure:
      "Review security certifications and audit reports. Verify DLT-specific controls are included in assessment scope.",
    evidenceRequired: [
      "ISO 27001 certificate",
      "SOC 2 Type II report",
      "CPMI-IOSCO assessment",
      "DLT security controls documentation",
      "Penetration test results",
    ],
  },
  {
    id: "DLTPR-022",
    name: "Smart Contract Validation and Audit",
    description:
      "Implement comprehensive smart contract validation including formal verification, security audits, and ongoing monitoring. All smart contracts handling financial instruments or settlement must undergo independent security audit before deployment. The validation process must address common vulnerability patterns and ensure functional correctness.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Engage qualified smart contract auditors for all production deployments. Implement formal verification for critical contract logic where tooling permits.",
    testingProcedure:
      "Review smart contract audit reports and remediation evidence. Verify deployment controls prevent unaudited code execution.",
    evidenceRequired: [
      "Smart contract audit reports",
      "Formal verification results",
      "Vulnerability remediation records",
      "Deployment approval records",
      "Ongoing monitoring logs",
    ],
  },
  {
    id: "DLTPR-023",
    name: "Consensus Mechanism Security",
    description:
      "Ensure consensus mechanism provides adequate security for financial market infrastructure including protection against 51% attacks, long-range attacks, and consensus manipulation. The mechanism must achieve appropriate finality guarantees within acceptable timeframes. Validator/node operator selection must prevent concentration of control.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Select consensus mechanism appropriate for permissioned financial infrastructure (e.g., PBFT variants). Implement validator diversity requirements.",
    testingProcedure:
      "Review consensus mechanism security analysis. Verify validator distribution meets decentralization requirements.",
    evidenceRequired: [
      "Consensus mechanism documentation",
      "Security analysis",
      "Validator distribution reports",
      "Attack scenario analysis",
      "Finality guarantee documentation",
    ],
  },
  {
    id: "DLTPR-024",
    name: "Node Operations Requirements",
    description:
      "Establish minimum requirements for node operators including technical capabilities, security controls, and operational procedures. Node operators must meet due diligence standards and maintain adequate infrastructure. The DLT operator must retain ability to remove non-compliant node operators while maintaining network resilience.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Define node operator qualification criteria and ongoing compliance requirements. Implement node operator monitoring and performance tracking.",
    testingProcedure:
      "Review node operator due diligence records. Verify ongoing compliance monitoring and enforcement.",
    evidenceRequired: [
      "Node operator requirements",
      "Due diligence records",
      "Compliance monitoring reports",
      "Performance metrics",
      "Enforcement action records",
    ],
  },
  {
    id: "DLTPR-025",
    name: "DLT Data Integrity Controls",
    description:
      "Implement controls ensuring data integrity on the distributed ledger including transaction validation, state consistency, and protection against unauthorized modifications. The system must detect and alert on any data integrity anomalies. Historical data must be preserved with cryptographic proof of integrity.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Implement cryptographic data integrity verification at application and ledger layers. Deploy anomaly detection for unexpected state changes.",
    testingProcedure:
      "Test data integrity controls including tamper detection. Verify cryptographic proofs are correctly implemented.",
    evidenceRequired: [
      "Data integrity control documentation",
      "Cryptographic proof implementation",
      "Anomaly detection evidence",
      "Integrity verification logs",
      "Testing results",
    ],
  },
  {
    id: "DLTPR-026",
    name: "Legacy System Interoperability",
    description:
      "Maintain interoperability with legacy systems including traditional trading platforms, settlement systems, and market data providers. Integration must support standard protocols and message formats. The DLT system must translate between native DLT representations and traditional formats without data loss.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Implement integration adapters for major protocol standards (FIX, ISO 20022, SWIFT). Maintain format mapping documentation and testing.",
    testingProcedure:
      "Test integration interfaces with legacy system simulators. Verify bidirectional format translation accuracy.",
    evidenceRequired: [
      "Integration architecture",
      "Protocol adapter documentation",
      "Format mapping specifications",
      "Integration test results",
      "Production connectivity evidence",
    ],
  },
  {
    id: "DLTPR-027",
    name: "Cryptographic Key Management",
    description:
      "Implement enterprise-grade cryptographic key management for all DLT operations including participant keys, operator keys, and system keys. Key lifecycle must include secure generation, storage, rotation, and destruction. Hardware security modules must protect critical key material.",
    category: "technical",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Deploy HSM infrastructure for all production key operations. Implement key ceremony procedures with multi-party controls.",
    testingProcedure:
      "Review key management procedures and HSM configuration. Verify key ceremony compliance and audit trails.",
    evidenceRequired: [
      "Key management policy",
      "HSM deployment documentation",
      "Key ceremony records",
      "Rotation logs",
      "Destruction certificates",
    ],
  },
  {
    id: "DLTPR-028",
    name: "DLT System Change Management",
    description:
      "Implement rigorous change management for DLT system modifications including protocol upgrades, smart contract deployments, and infrastructure changes. All changes must undergo security review, testing, and approval before production deployment. Emergency change procedures must balance speed with control.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Technical Requirements",
    implementationGuidance:
      "Establish change advisory board with DLT technical expertise. Implement staged deployment with automated rollback capabilities.",
    testingProcedure:
      "Review change management records for recent deployments. Verify security review and testing completion.",
    evidenceRequired: [
      "Change management policy",
      "CAB meeting records",
      "Security review documentation",
      "Test results",
      "Deployment records",
    ],
  },

  // ============================================
  // FINANCIAL INSTRUMENTS (DLTPR-029 to DLTPR-034)
  // Eligible Securities and Thresholds
  // ============================================
  {
    id: "DLTPR-029",
    name: "Eligible Share Threshold Compliance",
    description:
      "Monitor and enforce market capitalization thresholds for shares admitted to DLT market infrastructure. Shares are eligible only if the issuer has market capitalization below €500 million or, for issuers without listed shares, equivalent estimated value. Ongoing monitoring must detect when issuers exceed thresholds requiring transition arrangements.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Implement automated market cap monitoring for share issuers. Establish transition procedures when thresholds are exceeded.",
    testingProcedure:
      "Verify market cap monitoring accuracy. Review threshold breach procedures and historical compliance.",
    evidenceRequired: [
      "Market cap monitoring reports",
      "Eligibility assessments",
      "Threshold breach records",
      "Transition plans",
      "Issuer documentation",
    ],
  },
  {
    id: "DLTPR-030",
    name: "Eligible Bond Threshold Compliance",
    description:
      "Monitor and enforce issuance size thresholds for bonds and other debt instruments admitted to DLT market infrastructure. Bonds are eligible only if total issuance value is below €1 billion. Corporate bonds, government bonds meeting criteria, and other debt securities may be admitted subject to verification.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Verify issuance size at admission and monitor for subsequent issuance under same instrument. Track aggregate exposure across related instruments.",
    testingProcedure:
      "Review bond eligibility assessments. Verify issuance size calculations and monitoring.",
    evidenceRequired: [
      "Bond eligibility assessments",
      "Issuance size verification",
      "Aggregate exposure reports",
      "Threshold monitoring records",
      "Issuer declarations",
    ],
  },
  {
    id: "DLTPR-031",
    name: "Derivative Instrument Exclusion",
    description:
      "Implement controls ensuring derivative instruments are not admitted to DLT market infrastructure under the Pilot Regime. Derivative-like structures embedded in securities must be identified and excluded. Instrument classification procedures must accurately distinguish derivatives from eligible securities.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Develop instrument classification framework distinguishing cash instruments from derivatives. Train admission staff on derivative identification.",
    testingProcedure:
      "Review instrument classification procedures. Test exclusion controls with sample instruments.",
    evidenceRequired: [
      "Instrument classification framework",
      "Admission procedures",
      "Exclusion evidence",
      "Staff training records",
      "Classification decisions",
    ],
  },
  {
    id: "DLTPR-032",
    name: "Token Representation Standards",
    description:
      "Ensure DLT financial instruments are properly represented as tokens maintaining legal equivalence with traditional securities. Token metadata must include all required instrument information and issuer details. The token must be uniquely identifiable and traceable throughout its lifecycle.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Implement standardized token metadata schema meeting regulatory requirements. Establish token lifecycle management procedures.",
    testingProcedure:
      "Review token representation standards. Verify metadata completeness for sample instruments.",
    evidenceRequired: [
      "Token standards documentation",
      "Metadata schema",
      "Sample token inspections",
      "Lifecycle management procedures",
      "Legal equivalence opinions",
    ],
  },
  {
    id: "DLTPR-033",
    name: "Aggregate Threshold Monitoring",
    description:
      "Monitor aggregate market value of DLT financial instruments across the DLT market infrastructure against Regulation thresholds. Total market value must not exceed €6 billion for combined DLT MTF/SS operations. Approach to threshold requires enhanced reporting and preparation for authorization review.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Implement real-time aggregate value monitoring with early warning thresholds. Develop contingency plans for threshold approach scenarios.",
    testingProcedure: "Verify aggregate monitoring accuracy. Review threshold approach procedures.",
    evidenceRequired: [
      "Aggregate value reports",
      "Threshold monitoring dashboard",
      "Early warning alerts",
      "Contingency plans",
      "Regulatory notifications",
    ],
  },
  {
    id: "DLTPR-034",
    name: "DLT Custody Arrangements",
    description:
      "Establish custody arrangements ensuring participant assets on the DLT are properly protected and segregated. Custody controls must prevent loss, unauthorized access, and commingling. Where the DLT operator provides custody services, additional safeguards address concentration risk.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Financial Instruments",
    implementationGuidance:
      "Implement custody controls meeting CSDR standards adapted for DLT environment. Ensure participant asset segregation at ledger level.",
    testingProcedure:
      "Review custody arrangements and segregation implementation. Test asset protection controls.",
    evidenceRequired: [
      "Custody policy",
      "Segregation documentation",
      "Asset protection controls",
      "Reconciliation reports",
      "Insurance coverage evidence",
    ],
  },

  // ============================================
  // INVESTOR PROTECTION (DLTPR-035 to DLTPR-040)
  // Retail Access, Disclosure, and Exit Strategy
  // ============================================
  {
    id: "DLTPR-035",
    name: "Retail Investor Access Framework",
    description:
      "Implement controls for retail investor access to DLT market infrastructure ensuring appropriate protections. Where retail access is permitted, enhanced suitability assessments, disclosure requirements, and transaction limits may apply. The framework must ensure retail investors understand DLT-specific risks.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop retail investor assessment questionnaire covering DLT knowledge and risk tolerance. Implement graduated access based on investor sophistication.",
    testingProcedure:
      "Review retail access controls and suitability procedures. Verify investor assessment completion.",
    evidenceRequired: [
      "Retail access policy",
      "Suitability assessment procedures",
      "Investor questionnaires",
      "Access decisions",
      "Transaction limit monitoring",
    ],
  },
  {
    id: "DLTPR-036",
    name: "DLT Risk Disclosure Requirements",
    description:
      "Provide clear and comprehensive disclosure of DLT-specific risks to all participants and investors. Disclosures must address technology risks, operational risks, and regulatory risks including the pilot nature of the authorization. Risk disclosures must be prominently displayed and acknowledged before participation.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop DLT risk disclosure documentation reviewed by legal and compliance. Implement acknowledgment tracking for all participants.",
    testingProcedure:
      "Review disclosure documentation completeness. Verify acknowledgment records for participants.",
    evidenceRequired: [
      "Risk disclosure documents",
      "Acknowledgment records",
      "Legal review evidence",
      "Disclosure update records",
      "Participant communication logs",
    ],
  },
  {
    id: "DLTPR-037",
    name: "DLT Platform Complaint Handling",
    description:
      "Establish complaint handling procedures specifically addressing DLT-related issues including transaction disputes, technical failures, and smart contract errors. Procedures must provide fair and timely resolution with appropriate escalation to competent authorities. Complaint data must inform system improvements.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop DLT-specific complaint categories and resolution procedures. Train complaint handlers on DLT technology and common issues.",
    testingProcedure:
      "Review complaint handling procedures and resolution statistics. Test sample complaint workflows.",
    evidenceRequired: [
      "Complaint handling procedures",
      "Resolution statistics",
      "Complaint register",
      "Escalation records",
      "System improvement tracking",
    ],
  },
  {
    id: "DLTPR-038",
    name: "Exit Strategy Implementation",
    description:
      "Maintain detailed exit strategy ensuring orderly transition of DLT financial instruments to traditional infrastructure if required. The strategy must address authorization withdrawal, operational failure, and commercial decision scenarios. Exit procedures must protect investor interests and minimize market disruption.",
    category: "organizational",
    priority: "critical",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Establish relationships with traditional CSDs willing to receive migrated instruments. Test migration procedures periodically.",
    testingProcedure:
      "Review exit strategy documentation and receiving entity agreements. Verify migration testing completion.",
    evidenceRequired: [
      "Exit strategy document",
      "Receiving entity agreements",
      "Migration procedures",
      "Migration test results",
      "Communication plan",
    ],
  },
  {
    id: "DLTPR-039",
    name: "Traditional Infrastructure Transition Capability",
    description:
      "Maintain technical capability to transition DLT financial instruments to traditional book-entry form at a CSD. Transition mechanisms must preserve ownership records, corporate action entitlements, and transaction history. The transition must be executable within regulatory timeframes.",
    category: "technical",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Develop and test token-to-book-entry migration procedures. Maintain current data export capabilities in CSD-compatible formats.",
    testingProcedure:
      "Test migration procedures with sample instruments. Verify data completeness in traditional format.",
    evidenceRequired: [
      "Migration procedures",
      "Test results",
      "Data export specifications",
      "CSD compatibility verification",
      "Timeline analysis",
    ],
  },
  {
    id: "DLTPR-040",
    name: "Investor Compensation Scheme Access",
    description:
      "Ensure investor access to applicable compensation schemes for DLT financial instrument holdings. Clarify coverage under investor compensation schemes and deposit guarantee schemes. Where coverage gaps exist, implement alternative protections or enhanced disclosures.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Investor Protection",
    implementationGuidance:
      "Obtain legal opinions on compensation scheme coverage. Disclose any coverage limitations to investors clearly.",
    testingProcedure:
      "Review compensation scheme coverage analysis. Verify investor disclosures address coverage.",
    evidenceRequired: [
      "Legal opinions",
      "Coverage analysis",
      "Investor disclosures",
      "Scheme membership evidence",
      "Alternative protection documentation",
    ],
  },

  // ============================================
  // ADDITIONAL CONTROLS (DLTPR-041 to DLTPR-044)
  // Reporting, Monitoring, and Regulatory Engagement
  // ============================================
  {
    id: "DLTPR-041",
    name: "Competent Authority Reporting",
    description:
      "Submit required reports to competent authority including quarterly operational reports, incident notifications, and material change reports. Reports must address DLT-specific metrics, exemption compliance, and pilot regime evaluation data. The reporting framework supports ESMA's overall pilot regime assessment.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Regulatory Engagement",
    implementationGuidance:
      "Implement automated data collection for regulatory reporting. Establish reporting calendar aligned with regulatory deadlines.",
    testingProcedure:
      "Review reporting completeness and timeliness. Verify data accuracy in submitted reports.",
    evidenceRequired: [
      "Quarterly reports",
      "Submission confirmations",
      "Incident notifications",
      "Material change reports",
      "Data accuracy verification",
    ],
  },
  {
    id: "DLTPR-042",
    name: "ESMA Pilot Regime Evaluation Support",
    description:
      "Support ESMA's evaluation of the DLT Pilot Regime by providing requested data, participating in surveys, and contributing to industry consultations. Cooperation includes sharing operational experience, identifying regulatory barriers, and suggesting improvements. The evaluation informs potential permanent regulatory framework.",
    category: "organizational",
    priority: "medium",
    framework: "DLT Pilot Regime",
    domain: "Regulatory Engagement",
    implementationGuidance:
      "Designate regulatory affairs contact for ESMA engagement. Track and respond promptly to information requests.",
    testingProcedure: "Review ESMA engagement records. Verify timely response to requests.",
    evidenceRequired: [
      "ESMA correspondence",
      "Survey responses",
      "Data submissions",
      "Consultation contributions",
      "Information request tracking",
    ],
  },
  {
    id: "DLTPR-043",
    name: "Pilot Regime Duration Management",
    description:
      "Monitor pilot regime authorization duration and plan for regime conclusion scenarios. The initial pilot regime runs until March 23, 2026, with potential extension. Planning must address transition to permanent authorization, wind-down, or continuation under extended pilot.",
    category: "organizational",
    priority: "medium",
    framework: "DLT Pilot Regime",
    domain: "Regulatory Engagement",
    implementationGuidance:
      "Track pilot regime timeline and regulatory developments. Develop scenario plans for each regime conclusion outcome.",
    testingProcedure:
      "Review duration tracking and scenario planning. Verify stakeholder awareness of timeline.",
    evidenceRequired: [
      "Duration tracking",
      "Scenario plans",
      "Regulatory monitoring",
      "Stakeholder communications",
      "Transition readiness assessment",
    ],
  },
  {
    id: "DLTPR-044",
    name: "Cross-Border DLT Infrastructure Coordination",
    description:
      "Coordinate with competent authorities and infrastructure operators across EU member states where DLT operations span multiple jurisdictions. Address passport rights, home/host supervision, and cross-border settlement arrangements. Ensure consistent regulatory compliance across all operating jurisdictions.",
    category: "organizational",
    priority: "high",
    framework: "DLT Pilot Regime",
    domain: "Regulatory Engagement",
    implementationGuidance:
      "Map cross-border activities and applicable regulatory requirements. Establish communication channels with relevant competent authorities.",
    testingProcedure:
      "Review cross-border activity mapping. Verify regulatory compliance in all jurisdictions.",
    evidenceRequired: [
      "Cross-border activity map",
      "Multi-jurisdictional compliance assessment",
      "Competent authority communications",
      "Passport notifications",
      "Coordination agreements",
    ],
  },
];

// ============================================
// DLT PILOT REGIME CONTROL SUMMARY
// ============================================

export const DLT_PILOT_CONTROL_SUMMARY = {
  dltMtfAuthorization: 8,
  dltSsAuthorization: 6,
  dltTssAuthorization: 6,
  technicalRequirements: 8,
  financialInstruments: 6,
  investorProtection: 6,
  regulatoryEngagement: 4,
  total: 44,
  framework: "EU DLT Pilot Regime (Regulation 2022/858)",
  effectiveDate: "March 23, 2023",
  pilotDuration: "March 23, 2026 (initial, extendable)",
  applicableTo: [
    "DLT Multilateral Trading Facilities (DLT MTF)",
    "DLT Settlement Systems (DLT SS)",
    "DLT Trading and Settlement Systems (DLT TSS)",
  ],
  keyThresholds: {
    shareMarketCap: "€500 million",
    bondIssuance: "€1 billion",
    aggregateValue: "€6 billion",
  },
};
