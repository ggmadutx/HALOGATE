import { db } from "../server/db";
import { sql } from "drizzle-orm";

interface Risk {
  id: string;
  title: string;
  description: string;
  category: string;
  likelihood: number;
  impact: number;
  status: string;
  treatment?: string;
  mitigation?: string;
}

function riskLevel(score: number): string {
  if (score >= 20) return "critical";
  if (score >= 12) return "high";
  if (score >= 6) return "medium";
  return "low";
}

const risks: Risk[] = [
  // Blockchain Operations
  // Blockchain Operations
  { id: "PR-001", title: "Smart Contract Vulnerability Exploitation", description: "Vulnerabilities in deployed smart contracts (reentrancy, integer overflow, logic errors) could be exploited by malicious actors, leading to unauthorized fund transfers or data manipulation on blockchain networks monitored by the platform.", category: "data_breach", likelihood: 3, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Mandatory smart contract audits before deployment, formal verification tools, bug bounty program, automated vulnerability scanning" },
  { id: "PR-002", title: "Cryptographic Key Compromise", description: "Private keys used for blockchain operations, signing transactions, or encrypting client data could be compromised through insider threat, phishing, or system breach, enabling unauthorized access to wallets and encrypted data stores.", category: "unauthorized_access", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "HSM-based key storage, multi-signature requirements, key rotation policies, privileged access management" },
  { id: "PR-003", title: "Cross-Chain Bridge Exploit", description: "Vulnerabilities in blockchain bridge protocols used for cross-chain compliance data transfers could be exploited, resulting in data integrity compromise or loss of compliance evidence anchored across multiple chains.", category: "data_breach", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Bridge protocol security audits, multi-validator verification, transaction monitoring, bridge insurance coverage" },
  { id: "PR-004", title: "51% Attack on Monitored Chains", description: "A 51% attack on blockchain networks monitored by HALOGATE could compromise the integrity of compliance evidence and audit trails anchored on-chain, undermining the trustworthiness of the platform.", category: "data_quality", likelihood: 1, impact: 5, status: "assessed", treatment: "accept", mitigation: "Monitor network hash rates, diversify chain anchoring, maintain off-chain backup evidence" },
  { id: "PR-005", title: "Blockchain Node Compromise", description: "HALOGATE-operated blockchain nodes could be compromised through software vulnerabilities or misconfiguration, allowing attackers to manipulate transaction data or disrupt compliance monitoring services.", category: "unauthorized_access", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Node hardening, automated patching, network segmentation, integrity monitoring" },
  { id: "PR-006", title: "On-Chain PII Exposure", description: "Personal data inadvertently written to public blockchain ledgers cannot be deleted due to immutability, creating permanent GDPR violations and regulatory exposure.", category: "non_compliance", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Privacy-by-design architecture, PII detection scanning before on-chain writes, zero-knowledge proof implementations" },
  { id: "PR-007", title: "DeFi Protocol Integration Risk", description: "Integration with decentralized finance protocols for compliance monitoring introduces risks from protocol exploits, flash loan attacks, and oracle manipulation affecting compliance data accuracy.", category: "vendor_risk", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Protocol risk assessments, integration testing, oracle verification, circuit breaker mechanisms" },
  { id: "PR-008", title: "Token Smart Contract Upgrade Failure", description: "Upgradeable smart contract proxy patterns could fail during upgrades, causing loss of compliance state data or introducing vulnerabilities in the upgraded contract.", category: "data_quality", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Upgrade testing in staging, timelock mechanisms, rollback procedures, upgrade governance" },

  // Data Privacy
  { id: "PR-009", title: "GDPR Data Breach Notification Failure", description: "Failure to detect and report a personal data breach within the mandatory 72-hour notification window to the supervisory authority, resulting in regulatory fines up to 4% of annual turnover.", category: "non_compliance", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Automated breach detection, incident response playbooks, pre-drafted notification templates, 24/7 security monitoring" },
  { id: "PR-010", title: "DSAR Processing Failure", description: "Failure to process Data Subject Access Requests within the statutory 30-day timeline, or providing incomplete/inaccurate responses, resulting in regulatory complaints and enforcement actions.", category: "rights_violation", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Automated DSAR workflow, SLA monitoring, escalation procedures, staff training" },
  { id: "PR-011", title: "Unlawful Cross-Border Data Transfer", description: "Transfer of personal data to countries without adequate data protection frameworks (post-Schrems II) without appropriate safeguards such as SCCs or BCRs, violating GDPR Chapter V.", category: "cross_border_transfer", likelihood: 3, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Transfer impact assessments, SCC implementation, data localization options, supplementary measures" },
  { id: "PR-012", title: "Consent Management Failure", description: "Invalid or inadequately documented consent for data processing activities, including failure to provide granular consent options or honor consent withdrawal requests.", category: "consent_failure", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Consent management platform, consent audit trails, automated withdrawal processing, regular consent validity reviews" },
  { id: "PR-013", title: "Data Retention Policy Violation", description: "Retaining personal data beyond the defined retention periods or failing to implement automated data deletion processes, violating data minimization principles.", category: "retention_violation", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Automated retention enforcement, data lifecycle management, retention schedule reviews, deletion verification" },
  { id: "PR-014", title: "CCPA/CPRA Non-Compliance", description: "Failure to comply with California Consumer Privacy Act requirements including right to opt-out of sale, right to delete, and privacy notice requirements for California residents.", category: "non_compliance", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "CCPA-specific workflows, opt-out mechanisms, privacy notice updates, annual compliance reviews" },
  { id: "PR-015", title: "DPIA Not Conducted for High-Risk Processing", description: "Failure to conduct Data Protection Impact Assessments for processing activities likely to result in high risk to individuals, as required by GDPR Article 35.", category: "non_compliance", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "DPIA triggering criteria, automated risk screening, DPIA templates, DPO consultation workflow" },
  { id: "PR-016", title: "Inadequate Privacy Notice", description: "Privacy notices that fail to meet transparency requirements under GDPR Articles 13-14, including incomplete information about processing purposes, legal bases, or data subject rights.", category: "transparency_failure", likelihood: 2, impact: 3, status: "mitigated", treatment: "mitigate", mitigation: "Regular privacy notice reviews, legal team sign-off, multi-language support, accessibility compliance" },

  // Operational
  { id: "PR-017", title: "Platform Service Outage", description: "Unplanned downtime of the HALOGATE platform exceeding SLA commitments, preventing clients from processing DSARs, conducting compliance monitoring, or accessing audit evidence during critical periods.", category: "data_quality", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Multi-region deployment, automated failover, load balancing, chaos engineering testing" },
  { id: "PR-018", title: "Database Corruption or Loss", description: "Corruption or loss of the primary database containing client compliance data, privacy assessments, and audit trails due to hardware failure, software bug, or human error.", category: "data_breach", likelihood: 1, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Automated backups, point-in-time recovery, database replication, regular restore testing" },
  { id: "PR-019", title: "Backup and Recovery Failure", description: "Backup systems fail to capture critical data or recovery procedures fail during a disaster recovery scenario, resulting in permanent data loss and inability to restore services.", category: "data_breach", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Backup monitoring, automated backup verification, quarterly DR drills, geographic backup distribution" },
  { id: "PR-020", title: "Cloud Service Provider Outage", description: "Major outage at the primary cloud service provider affecting HALOGATE platform availability and client data accessibility for extended periods.", category: "vendor_risk", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Multi-cloud architecture evaluation, cloud provider SLA management, failover procedures" },
  { id: "PR-021", title: "API Rate Limiting and Service Degradation", description: "Excessive API usage, DDoS attacks, or misconfigured rate limits causing service degradation for legitimate users and potential data processing delays.", category: "data_quality", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Rate limiting, API gateway protection, CDN, auto-scaling, DDoS mitigation services" },
  { id: "PR-022", title: "Configuration Management Error", description: "Misconfiguration of production systems, security controls, or cloud resources leading to unauthorized access, data exposure, or service disruption.", category: "data_quality", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Infrastructure as code, configuration drift detection, change management process, peer review" },
  { id: "PR-023", title: "Software Deployment Failure", description: "Failed or flawed software deployment to production causing data corruption, service outage, or introduction of security vulnerabilities.", category: "data_quality", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "CI/CD pipelines, staged rollouts, automated testing, rollback procedures, canary deployments" },
  { id: "PR-024", title: "Third-Party API Dependency Failure", description: "Critical third-party APIs or services becoming unavailable or returning incorrect data, disrupting HALOGATE platform functionality and client operations.", category: "vendor_risk", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "API monitoring, circuit breakers, fallback mechanisms, vendor SLA management" },

  // Compliance
  { id: "PR-025", title: "New Regulatory Requirement Gap", description: "Emerging privacy regulations (state privacy laws, international frameworks) introduce requirements that HALOGATE has not yet implemented, creating compliance gaps for clients.", category: "non_compliance", likelihood: 4, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Regulatory intelligence monitoring, quarterly regulation reviews, agile development for regulatory changes" },
  { id: "PR-026", title: "ISO 27001 Certification Loss", description: "Failure to maintain ISO 27001:2022 certification due to non-conformities identified during surveillance or recertification audits, impacting client trust and contractual obligations.", category: "non_compliance", likelihood: 1, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Continuous ISMS monitoring, internal audit program, management reviews, corrective action tracking" },
  { id: "PR-027", title: "SOC 2 Attestation Failure", description: "Material exceptions identified during SOC 2 Type II audit resulting in qualified opinion, undermining client confidence and potentially triggering contractual exit clauses.", category: "non_compliance", likelihood: 1, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Continuous control monitoring, evidence collection automation, pre-audit readiness assessments" },
  { id: "PR-028", title: "MiCA Compliance Gap", description: "Failure to comply with Markets in Crypto-Assets Regulation requirements for blockchain operations, resulting in inability to serve EU-based clients or regulatory enforcement actions.", category: "non_compliance", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "MiCA gap analysis, legal counsel engagement, compliance roadmap, staff training" },
  { id: "PR-029", title: "Audit Evidence Insufficiency", description: "Insufficient or improperly maintained audit evidence to demonstrate compliance with regulatory requirements during external audits or regulatory inquiries.", category: "non_compliance", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Automated evidence collection, evidence quality reviews, audit readiness program" },
  { id: "PR-030", title: "Data Processing Agreement Non-Compliance", description: "Data Processing Agreements (DPAs) with clients or sub-processors not meeting GDPR Article 28 requirements, creating legal exposure for both parties.", category: "non_compliance", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "DPA template standardization, legal review process, sub-processor management program" },
  { id: "PR-031", title: "Records of Processing Activities Incomplete", description: "Failure to maintain complete and accurate Records of Processing Activities (ROPA) as required by GDPR Article 30, resulting in inability to demonstrate compliance.", category: "non_compliance", likelihood: 2, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Automated ROPA generation, regular reviews, data inventory integration" },

  // Cybersecurity
  { id: "PR-032", title: "Phishing Attack Against Employees", description: "Targeted phishing campaigns against HALOGATE employees leading to credential theft, malware installation, or unauthorized access to internal systems and client data.", category: "unauthorized_access", likelihood: 4, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Security awareness training, phishing simulations, email filtering, MFA enforcement" },
  { id: "PR-033", title: "Ransomware Attack", description: "Ransomware infection encrypting critical systems and data, disrupting platform operations and potentially leading to data exfiltration and extortion.", category: "data_breach", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Endpoint protection, network segmentation, backup isolation, incident response plan, cyber insurance" },
  { id: "PR-034", title: "DDoS Attack on Platform", description: "Distributed Denial of Service attack overwhelming HALOGATE platform infrastructure, causing service unavailability for all clients during the attack window.", category: "data_quality", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "DDoS protection services, CDN, auto-scaling, traffic filtering, incident response procedures" },
  { id: "PR-035", title: "Insider Threat - Malicious Employee", description: "A current or former employee with privileged access intentionally exfiltrating client data, sabotaging systems, or selling access credentials to external threat actors.", category: "unauthorized_access", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Least privilege access, activity monitoring, background checks, exit procedures, DLP controls" },
  { id: "PR-036", title: "Insider Threat - Negligent Employee", description: "Employee negligence leading to accidental data exposure, misconfiguration of security controls, or violation of security policies without malicious intent.", category: "unauthorized_access", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Security awareness training, automated guardrails, configuration validation, peer review processes" },
  { id: "PR-037", title: "Supply Chain Attack", description: "Compromise of third-party software dependencies, libraries, or development tools used by HALOGATE, introducing malicious code into the platform.", category: "vendor_risk", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Dependency scanning, SBOM maintenance, vendor security assessments, code signing verification" },
  { id: "PR-038", title: "Zero-Day Vulnerability Exploitation", description: "Exploitation of previously unknown vulnerabilities in HALOGATE platform or its dependencies before patches are available, enabling unauthorized access.", category: "data_breach", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "WAF, runtime application protection, threat intelligence, virtual patching, defense in depth" },
  { id: "PR-039", title: "SQL Injection Attack", description: "SQL injection vulnerabilities in the platform allowing attackers to extract, modify, or delete data from backend databases containing client compliance information.", category: "data_breach", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Parameterized queries, ORM usage, input validation, WAF rules, regular DAST scanning" },
  { id: "PR-040", title: "Authentication Bypass", description: "Vulnerabilities in authentication mechanisms allowing attackers to bypass login controls and gain unauthorized access to client accounts and sensitive data.", category: "unauthorized_access", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "MFA enforcement, session management, authentication testing, security code reviews" },
  { id: "PR-041", title: "API Security Vulnerability", description: "Insecure API endpoints exposing sensitive data, lacking proper authentication/authorization, or vulnerable to injection attacks.", category: "data_breach", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "API security testing, API gateway, rate limiting, input validation, OAuth/JWT implementation" },
  { id: "PR-042", title: "Credential Stuffing Attack", description: "Automated credential stuffing attacks using breached credentials from other services to gain unauthorized access to HALOGATE user accounts.", category: "unauthorized_access", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "MFA enforcement, rate limiting, account lockout policies, credential breach monitoring" },
  { id: "PR-043", title: "Malware on Endpoint Devices", description: "Malware infection on employee endpoint devices accessing HALOGATE systems, potentially leading to data theft, keylogging, or lateral movement within the network.", category: "data_breach", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "EDR deployment, endpoint hardening, application whitelisting, regular scanning" },

  // Financial
  { id: "PR-044", title: "Sanctions Violation Through Blockchain Transactions", description: "Inadvertent processing or monitoring of transactions involving sanctioned entities or jurisdictions, exposing HALOGATE to regulatory enforcement and financial penalties.", category: "non_compliance", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Sanctions screening integration, OFAC/EU sanctions list monitoring, automated transaction flagging, compliance officer review" },
  { id: "PR-045", title: "AML/KYC Compliance Failure", description: "Failure to implement adequate Anti-Money Laundering and Know Your Customer procedures for blockchain operations, resulting in regulatory penalties and reputational damage.", category: "non_compliance", likelihood: 2, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "KYC verification workflows, AML monitoring tools, suspicious activity reporting, compliance training" },
  { id: "PR-046", title: "Fraudulent Client Account Activity", description: "Fraudulent activity within client accounts including unauthorized access to compliance tools, falsification of compliance records, or misuse of DSAR automation.", category: "unauthorized_access", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Activity monitoring, anomaly detection, audit logging, account verification procedures" },
  { id: "PR-047", title: "Revenue Loss from Platform Downtime", description: "Extended platform outages causing SLA breaches, client service credits, potential contract terminations, and reputational damage affecting new business acquisition.", category: "data_quality", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "High availability architecture, SLA management, business continuity planning, cyber insurance" },

  // Vendor Risk
  { id: "PR-048", title: "Cloud Provider Data Breach", description: "Security breach at the cloud infrastructure provider resulting in unauthorized access to HALOGATE tenant data, client information, or compliance records.", category: "vendor_risk", likelihood: 1, impact: 5, status: "assessed", treatment: "transfer", mitigation: "Cloud provider security certifications verification, data encryption, contractual protections, cyber insurance" },
  { id: "PR-049", title: "Sub-Processor Non-Compliance", description: "A sub-processor handling personal data on behalf of HALOGATE fails to maintain adequate security controls or violates data processing agreement terms.", category: "vendor_risk", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Vendor security assessments, contractual requirements, annual audits, sub-processor monitoring" },
  { id: "PR-050", title: "Vendor Lock-In Risk", description: "Over-reliance on a single cloud provider or critical vendor creating business continuity risks if the vendor changes terms, increases prices, or discontinues services.", category: "vendor_risk", likelihood: 2, impact: 3, status: "assessed", treatment: "accept", mitigation: "Multi-cloud strategy evaluation, vendor diversification, exit planning, portable architecture" },

  // Additional Operational & Compliance Risks
  { id: "PR-051", title: "Insufficient Logging and Monitoring", description: "Gaps in security logging and monitoring coverage preventing timely detection of security incidents, compliance violations, or unauthorized access attempts.", category: "data_quality", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "SIEM implementation, log coverage audits, alerting rules, 24/7 monitoring" },
  { id: "PR-052", title: "Inadequate Change Management", description: "Changes to production systems made without proper review, testing, or approval, introducing security vulnerabilities or service disruptions.", category: "data_quality", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Change management process, peer reviews, automated testing, approval workflows" },
  { id: "PR-053", title: "Business Email Compromise", description: "Sophisticated social engineering attacks targeting executives or finance personnel to authorize fraudulent payments or data disclosures.", category: "unauthorized_access", likelihood: 3, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Executive awareness training, payment verification procedures, email authentication (DMARC/DKIM)" },
  { id: "PR-054", title: "Intellectual Property Theft", description: "Theft of proprietary algorithms, platform source code, or trade secrets by competitors, former employees, or through cyber espionage.", category: "data_breach", likelihood: 2, impact: 4, status: "mitigating", treatment: "mitigate", mitigation: "Code access controls, NDA enforcement, DLP tools, repository monitoring, IP protections" },
  { id: "PR-055", title: "Privacy Program Maturity Gap", description: "HALOGATE client privacy programs not meeting the maturity level required for their regulatory obligations, creating downstream compliance risks.", category: "non_compliance", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Maturity assessment tooling, gap analysis automation, remediation planning features" },
  { id: "PR-056", title: "Multi-Tenant Data Isolation Failure", description: "Failure in logical data isolation between tenant organizations in the multi-tenant SaaS platform, resulting in cross-tenant data leakage.", category: "data_breach", likelihood: 1, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Tenant isolation testing, row-level security, automated isolation verification, penetration testing" },
  { id: "PR-057", title: "Certificate Expiration or Misconfiguration", description: "TLS certificates expire or are misconfigured, causing service disruptions, browser warnings, or man-in-the-middle attack opportunities.", category: "data_quality", likelihood: 2, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Certificate monitoring, automated renewal, certificate management platform, alerting" },
  { id: "PR-058", title: "Regulatory Investigation or Enforcement", description: "A regulatory authority initiates a formal investigation or enforcement action against HALOGATE or its clients, requiring significant legal resources and potential operational changes.", category: "non_compliance", likelihood: 2, impact: 5, status: "assessed", treatment: "mitigate", mitigation: "Proactive regulatory engagement, legal counsel retainer, compliance documentation, regulator relationship management" },
  { id: "PR-059", title: "Data Subject Complaint Escalation", description: "Data subject complaints escalated to supervisory authorities due to inadequate response or resolution, triggering regulatory scrutiny and potential enforcement.", category: "rights_violation", likelihood: 3, impact: 3, status: "mitigating", treatment: "mitigate", mitigation: "Complaint handling procedures, response SLAs, escalation protocols, trend analysis" },
  { id: "PR-060", title: "Encryption Key Loss or Unavailability", description: "Loss of encryption keys rendering encrypted data permanently inaccessible, causing irreversible data loss for compliance records and client information.", category: "data_breach", likelihood: 1, impact: 5, status: "mitigating", treatment: "mitigate", mitigation: "Key backup procedures, HSM redundancy, key escrow arrangements, recovery testing" },
];

async function main() {
  console.log(`Inserting ${risks.length} risks...`);

  for (const r of risks) {
    const inherentScore = r.likelihood * r.impact;
    const level = riskLevel(inherentScore);
    const residualLikelihood = Math.max(1, r.likelihood - 1);
    const residualImpact = r.impact;
    const residualScore = residualLikelihood * residualImpact;
    const residualLevel = riskLevel(residualScore);

    await db.execute(sql`
      INSERT INTO privacy_risk_register (
        id, risk_id, title, description, category, likelihood_score, impact_score,
        inherent_risk_score, inherent_risk_level, treatment_strategy, mitigation_plan,
        residual_likelihood, residual_impact, residual_risk_score, residual_risk_level,
        status, org_profile_id, next_review_date
      ) VALUES (
        gen_random_uuid(),
        ${r.id},
        ${r.title},
        ${r.description},
        ${r.category}::risk_category,
        ${r.likelihood},
        ${r.impact},
        ${inherentScore},
        ${level},
        ${r.treatment || 'mitigate'},
        ${r.mitigation || null},
        ${residualLikelihood},
        ${residualImpact},
        ${residualScore},
        ${residualLevel},
        ${r.status}::risk_status,
        '1',
        '2026-08-19'
      )
      ON CONFLICT (risk_id) DO NOTHING
    `);
  }

  console.log(`Done. Inserted ${risks.length} risks.`);
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
