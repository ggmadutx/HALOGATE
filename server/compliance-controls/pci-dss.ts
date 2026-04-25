export interface ControlDefinition {
  id: string;
  name: string;
  description: string;
  objective: string;
  category: "organizational" | "technical" | "physical";
  domain: string;
  ref: string;
}

export const PCI_DSS_CONTROLS: ControlDefinition[] = [
  // Requirement 1: Install and Maintain Network Security Controls
  {
    id: "PCI-DSS-1.1",
    name: "Network Security Control Policies",
    description:
      "Processes and mechanisms for installing and maintaining network security controls are defined, documented, and known to all affected parties.",
    objective:
      "Establish formal governance and documentation for network security controls to ensure consistent implementation and maintenance.",
    category: "organizational",
    domain: "Network Security Controls",
    ref: "Requirement 1.1",
  },
  {
    id: "PCI-DSS-1.2",
    name: "Network Security Control Configuration",
    description:
      "Network security controls (NSCs) are configured and maintained to restrict inbound and outbound traffic to that which is necessary for the cardholder data environment.",
    objective:
      "Minimize attack surface by limiting network traffic to only what is required for business operations.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.2",
  },
  {
    id: "PCI-DSS-1.3",
    name: "CDE Network Segmentation",
    description:
      "Network access to and from the cardholder data environment is restricted using network security controls.",
    objective:
      "Isolate cardholder data environment from untrusted networks through proper segmentation.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.3",
  },
  {
    id: "PCI-DSS-1.4",
    name: "Trusted and Untrusted Network Controls",
    description:
      "Network connections between trusted and untrusted networks are controlled through properly configured network security controls.",
    objective:
      "Protect cardholder data by controlling all network traffic flowing between trusted and untrusted network boundaries.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.4",
  },
  {
    id: "PCI-DSS-1.5",
    name: "Personal Device Security Controls",
    description:
      "Risks to the CDE from computing devices that can connect to both untrusted networks and the CDE are mitigated.",
    objective:
      "Prevent personal devices from becoming attack vectors that could compromise the cardholder data environment.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.5",
  },

  // Requirement 2: Apply Secure Configurations
  {
    id: "PCI-DSS-2.1",
    name: "Secure Configuration Policies",
    description:
      "Processes and mechanisms for applying secure configurations to all system components are defined, documented, and known to affected parties.",
    objective:
      "Establish governance for secure configuration management across all system components.",
    category: "organizational",
    domain: "Secure Configurations",
    ref: "Requirement 2.1",
  },
  {
    id: "PCI-DSS-2.2",
    name: "System Hardening Standards",
    description:
      "System components are configured and managed securely using industry-accepted hardening standards.",
    objective:
      "Reduce vulnerabilities by applying consistent security configurations based on recognized standards.",
    category: "technical",
    domain: "Secure Configurations",
    ref: "Requirement 2.2",
  },
  {
    id: "PCI-DSS-2.3",
    name: "Wireless Environment Security",
    description:
      "Wireless environments are configured and managed securely including changing vendor defaults for wireless encryption keys, passwords, and SNMP community strings.",
    objective: "Protect cardholder data transmitted or accessible via wireless networks.",
    category: "technical",
    domain: "Secure Configurations",
    ref: "Requirement 2.3",
  },
  {
    id: "PCI-DSS-2.4",
    name: "Default Credential Management",
    description:
      "Vendor default accounts and passwords are managed and changed before system installation on production networks.",
    objective:
      "Eliminate known vulnerabilities from default credentials that attackers commonly exploit.",
    category: "technical",
    domain: "Secure Configurations",
    ref: "Requirement 2.4",
  },
  {
    id: "PCI-DSS-2.5",
    name: "Primary Function Isolation",
    description:
      "Primary functions requiring different security levels are managed to isolate systems with differing security needs.",
    objective:
      "Prevent compromise of high-security functions through isolation from lower-security systems.",
    category: "technical",
    domain: "Secure Configurations",
    ref: "Requirement 2.5",
  },

  // Requirement 3: Protect Stored Cardholder Data
  {
    id: "PCI-DSS-3.1",
    name: "Cardholder Data Protection Policies",
    description:
      "Processes and mechanisms for protecting stored account data are defined, documented, and known to all affected parties.",
    objective:
      "Establish formal governance for data protection ensuring consistent handling of stored cardholder data.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.1",
  },
  {
    id: "PCI-DSS-3.2",
    name: "Data Retention Minimization",
    description:
      "Storage of account data is kept to a minimum with data retention and disposal policies, procedures, and processes implemented.",
    objective:
      "Reduce risk exposure by minimizing the amount and duration of stored cardholder data.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.2",
  },
  {
    id: "PCI-DSS-3.3",
    name: "Sensitive Authentication Data Protection",
    description:
      "Sensitive authentication data (SAD) is not stored after authorization, even if encrypted.",
    objective:
      "Prevent compromise of authentication data that could enable fraudulent transactions.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.3",
  },
  {
    id: "PCI-DSS-3.4",
    name: "PAN Display Masking",
    description:
      "Primary Account Number (PAN) is masked when displayed to limit viewing to those with legitimate business need.",
    objective:
      "Protect cardholder data from unauthorized visual exposure during normal business operations.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.4",
  },
  {
    id: "PCI-DSS-3.5",
    name: "PAN Rendering Unreadable",
    description:
      "Primary Account Number (PAN) is rendered unreadable anywhere it is stored using strong cryptography.",
    objective: "Ensure stored PANs cannot be used if accessed by unauthorized parties.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.5",
  },
  {
    id: "PCI-DSS-3.6",
    name: "Cryptographic Key Management",
    description:
      "Cryptographic keys used to protect stored account data are secured through proper key management processes and procedures.",
    objective:
      "Protect encryption keys throughout their lifecycle to maintain data confidentiality.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6",
  },
  {
    id: "PCI-DSS-3.7",
    name: "Key Management Procedures",
    description:
      "Cryptographic key management procedures are documented and implemented including generation, distribution, storage, and retirement.",
    objective:
      "Ensure consistent and secure handling of cryptographic keys across their entire lifecycle.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.7",
  },

  // Requirement 4: Protect Cardholder Data in Transit
  {
    id: "PCI-DSS-4.1",
    name: "Data Transmission Protection Policies",
    description:
      "Processes and mechanisms for protecting cardholder data with strong cryptography during transmission are defined and documented.",
    objective:
      "Establish governance for secure data transmission practices across all communication channels.",
    category: "organizational",
    domain: "Data in Transit",
    ref: "Requirement 4.1",
  },
  {
    id: "PCI-DSS-4.2",
    name: "Strong Cryptography for Transmission",
    description:
      "PAN is protected with strong cryptography during transmission over open, public networks and any wireless networks.",
    objective:
      "Prevent interception and disclosure of cardholder data during network transmission.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2",
  },
  {
    id: "PCI-DSS-4.3",
    name: "Trusted Keys and Certificates",
    description:
      "Digital certificates used to safeguard PAN during transmission are confirmed as valid and not expired or revoked.",
    objective:
      "Ensure transmission security relies on properly validated and current cryptographic certificates.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.3",
  },
  {
    id: "PCI-DSS-4.4",
    name: "End-User Messaging Security",
    description:
      "PAN transmitted via end-user messaging technologies is protected with strong cryptography.",
    objective:
      "Secure cardholder data when transmitted through email, instant messaging, or other end-user communication channels.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.4",
  },
  {
    id: "PCI-DSS-4.5",
    name: "Secure Transmission Protocols",
    description:
      "Only secure versions of transmission protocols are used, with insecure protocols and versions disabled.",
    objective: "Eliminate vulnerabilities from deprecated or insecure communication protocols.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.5",
  },

  // Requirement 5: Protect Against Malware
  {
    id: "PCI-DSS-5.1",
    name: "Anti-Malware Policies",
    description:
      "Processes and mechanisms for protecting all systems and networks from malicious software are defined and documented.",
    objective: "Establish governance for comprehensive malware protection across the organization.",
    category: "organizational",
    domain: "Malware Protection",
    ref: "Requirement 5.1",
  },
  {
    id: "PCI-DSS-5.2",
    name: "Anti-Malware Solutions Deployment",
    description:
      "An anti-malware solution is deployed on all system components except those identified as not at risk.",
    objective:
      "Detect, prevent, and remove malicious software from systems processing cardholder data.",
    category: "technical",
    domain: "Malware Protection",
    ref: "Requirement 5.2",
  },
  {
    id: "PCI-DSS-5.3",
    name: "Anti-Malware Maintenance",
    description:
      "Anti-malware mechanisms and processes are active, maintained, and monitored with current signatures.",
    objective: "Ensure anti-malware protection remains effective against evolving threats.",
    category: "technical",
    domain: "Malware Protection",
    ref: "Requirement 5.3",
  },
  {
    id: "PCI-DSS-5.4",
    name: "Phishing Protection",
    description:
      "Anti-phishing mechanisms protect users against phishing attacks including user awareness training and technical controls.",
    objective:
      "Reduce risk of credential theft and malware infection through phishing attack prevention.",
    category: "technical",
    domain: "Malware Protection",
    ref: "Requirement 5.4",
  },
  {
    id: "PCI-DSS-5.5",
    name: "Malware Risk Evaluation",
    description:
      "Systems not commonly affected by malware are periodically evaluated to confirm they continue to not require anti-malware software.",
    objective: "Ensure threat landscape changes do not create unprotected systems.",
    category: "organizational",
    domain: "Malware Protection",
    ref: "Requirement 5.5",
  },

  // Requirement 6: Develop Secure Systems
  {
    id: "PCI-DSS-6.1",
    name: "Secure Development Policies",
    description:
      "Processes and mechanisms for developing and maintaining secure systems and software are defined and documented.",
    objective: "Establish governance for secure software development lifecycle practices.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.1",
  },
  {
    id: "PCI-DSS-6.2",
    name: "Secure Development Training",
    description:
      "Software development personnel working on bespoke and custom software are trained in secure coding techniques.",
    objective:
      "Ensure developers have knowledge to write secure code and avoid common vulnerabilities.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.2",
  },
  {
    id: "PCI-DSS-6.3",
    name: "Vulnerability Identification",
    description:
      "Security vulnerabilities are identified and addressed through a defined process for identifying and ranking vulnerabilities.",
    objective: "Systematically identify, prioritize, and remediate security vulnerabilities.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.3",
  },
  {
    id: "PCI-DSS-6.4",
    name: "Secure Coding Practices",
    description:
      "Custom software is developed securely following industry best practices for secure coding.",
    objective: "Prevent introduction of vulnerabilities during software development.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.4",
  },
  {
    id: "PCI-DSS-6.5",
    name: "Change Management Controls",
    description:
      "Changes to all system components are managed securely through formal change control procedures.",
    objective: "Prevent unauthorized or insecure changes to production systems.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.5",
  },
  {
    id: "PCI-DSS-6.6",
    name: "Web Application Security",
    description:
      "Public-facing web applications are protected against attacks through ongoing vulnerability assessments or web application firewalls.",
    objective: "Protect web applications from common attack vectors such as SQL injection and XSS.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.6",
  },

  // Requirement 7: Restrict Access by Business Need
  {
    id: "PCI-DSS-7.1",
    name: "Access Control Policies",
    description:
      "Processes and mechanisms for restricting access to system components and cardholder data by business need to know are defined.",
    objective: "Establish governance for access control based on principle of least privilege.",
    category: "organizational",
    domain: "Access Control",
    ref: "Requirement 7.1",
  },
  {
    id: "PCI-DSS-7.2",
    name: "Role-Based Access Control",
    description:
      "Access to system components and data is appropriately defined and assigned based on job classification and function.",
    objective: "Ensure users only have access necessary for their specific job responsibilities.",
    category: "organizational",
    domain: "Access Control",
    ref: "Requirement 7.2",
  },
  {
    id: "PCI-DSS-7.3",
    name: "Access Control System Implementation",
    description:
      "Access control systems are implemented to restrict access based on a user's need to know and set to deny all unless specifically allowed.",
    objective: "Enforce access restrictions through technical controls with default-deny policies.",
    category: "technical",
    domain: "Access Control",
    ref: "Requirement 7.3",
  },
  {
    id: "PCI-DSS-7.4",
    name: "Privileged Access Management",
    description:
      "All access to system components storing cardholder data is restricted based on business need to know.",
    objective: "Limit privileged access to critical systems to only authorized personnel.",
    category: "technical",
    domain: "Access Control",
    ref: "Requirement 7.4",
  },
  {
    id: "PCI-DSS-7.5",
    name: "Access Review Procedures",
    description:
      "All user access to system components is reviewed at least every six months to ensure access remains appropriate.",
    objective: "Identify and remove inappropriate access through periodic access certification.",
    category: "organizational",
    domain: "Access Control",
    ref: "Requirement 7.5",
  },

  // Requirement 8: Identify Users and Authenticate Access
  {
    id: "PCI-DSS-8.1",
    name: "User Identification Policies",
    description:
      "Processes and mechanisms for identifying users and authenticating access are defined, documented, and understood.",
    objective: "Establish governance for user identification and authentication management.",
    category: "organizational",
    domain: "User Authentication",
    ref: "Requirement 8.1",
  },
  {
    id: "PCI-DSS-8.2",
    name: "Unique User Identification",
    description:
      "User identification and related accounts are strictly managed throughout the account lifecycle with unique IDs assigned to each user.",
    objective: "Enable accountability by ensuring all actions can be traced to individual users.",
    category: "technical",
    domain: "User Authentication",
    ref: "Requirement 8.2",
  },
  {
    id: "PCI-DSS-8.3",
    name: "Strong Authentication",
    description:
      "Strong authentication for users and administrators is established and managed using multi-factor authentication where required.",
    objective: "Prevent unauthorized access through robust authentication mechanisms.",
    category: "technical",
    domain: "User Authentication",
    ref: "Requirement 8.3",
  },
  {
    id: "PCI-DSS-8.4",
    name: "Multi-Factor Authentication",
    description:
      "Multi-factor authentication (MFA) is implemented for all access into the CDE and for non-console administrative access.",
    objective: "Provide additional layer of security requiring multiple forms of authentication.",
    category: "technical",
    domain: "User Authentication",
    ref: "Requirement 8.4",
  },
  {
    id: "PCI-DSS-8.5",
    name: "Password/Passphrase Management",
    description:
      "If passwords/passphrases are used as an authentication factor, they are set and reset securely with appropriate complexity.",
    objective: "Ensure password-based authentication provides adequate security.",
    category: "technical",
    domain: "User Authentication",
    ref: "Requirement 8.5",
  },
  {
    id: "PCI-DSS-8.6",
    name: "System and Application Accounts",
    description:
      "Use of system and application accounts and associated authentication factors is strictly managed.",
    objective: "Control service accounts and application credentials to prevent misuse.",
    category: "technical",
    domain: "User Authentication",
    ref: "Requirement 8.6",
  },

  // Requirement 9: Restrict Physical Access
  {
    id: "PCI-DSS-9.1",
    name: "Physical Access Policies",
    description:
      "Processes and mechanisms for restricting physical access to cardholder data are defined and documented.",
    objective: "Establish governance for physical security of cardholder data environments.",
    category: "organizational",
    domain: "Physical Access",
    ref: "Requirement 9.1",
  },
  {
    id: "PCI-DSS-9.2",
    name: "Facility Entry Controls",
    description:
      "Physical access controls manage entry into facilities and systems containing cardholder data.",
    objective: "Prevent unauthorized physical access to sensitive areas and equipment.",
    category: "physical",
    domain: "Physical Access",
    ref: "Requirement 9.2",
  },
  {
    id: "PCI-DSS-9.3",
    name: "Personnel and Visitor Access",
    description:
      "Physical access for personnel and visitors is authorized and managed with appropriate identification.",
    objective: "Control and monitor who enters areas with access to cardholder data.",
    category: "physical",
    domain: "Physical Access",
    ref: "Requirement 9.3",
  },
  {
    id: "PCI-DSS-9.4",
    name: "Media Physical Security",
    description:
      "Media with cardholder data is secured, inventoried, and destroyed when no longer needed for business or legal reasons.",
    objective: "Protect physical media containing cardholder data throughout its lifecycle.",
    category: "physical",
    domain: "Physical Access",
    ref: "Requirement 9.4",
  },
  {
    id: "PCI-DSS-9.5",
    name: "Point-of-Interaction Device Protection",
    description:
      "Point of interaction (POI) devices are protected from tampering and unauthorized substitution.",
    objective: "Prevent skimming and other attacks on payment acceptance devices.",
    category: "physical",
    domain: "Physical Access",
    ref: "Requirement 9.5",
  },

  // Requirement 10: Log and Monitor Access
  {
    id: "PCI-DSS-10.1",
    name: "Logging and Monitoring Policies",
    description:
      "Processes and mechanisms for logging and monitoring all access to system components and cardholder data are defined.",
    objective: "Establish governance for comprehensive security logging and monitoring.",
    category: "organizational",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.1",
  },
  {
    id: "PCI-DSS-10.2",
    name: "Audit Log Implementation",
    description:
      "Audit logs are implemented to support the detection, alerting, and analysis of anomalous and suspicious activity.",
    objective:
      "Enable detection and investigation of security incidents through comprehensive logging.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2",
  },
  {
    id: "PCI-DSS-10.3",
    name: "Audit Log Protection",
    description: "Audit logs are protected from destruction and unauthorized modifications.",
    objective: "Maintain log integrity for forensic investigation and compliance evidence.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.3",
  },
  {
    id: "PCI-DSS-10.4",
    name: "Log Review Procedures",
    description:
      "Audit logs are reviewed to identify anomalies or suspicious activity with automated mechanisms and regular manual review.",
    objective: "Detect potential security incidents through proactive log analysis.",
    category: "organizational",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.4",
  },
  {
    id: "PCI-DSS-10.5",
    name: "Time Synchronization",
    description:
      "Time-synchronization technology is used to synchronize all critical system clocks with accurate and consistent time.",
    objective: "Enable accurate event correlation and forensic timeline reconstruction.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.5",
  },
  {
    id: "PCI-DSS-10.6",
    name: "Audit Log Retention",
    description:
      "Audit log history is retained and available for analysis for at least 12 months with minimum 3 months immediately available.",
    objective:
      "Maintain sufficient log history for incident investigation and compliance verification.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.6",
  },
  {
    id: "PCI-DSS-10.7",
    name: "Security Event Detection",
    description:
      "Failures of critical security control systems are detected, alerted, and addressed promptly.",
    objective: "Ensure security control failures do not go unnoticed creating exposure windows.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.7",
  },

  // Requirement 11: Test Security Systems
  {
    id: "PCI-DSS-11.1",
    name: "Security Testing Policies",
    description:
      "Processes and mechanisms for regularly testing security of systems and networks are defined and documented.",
    objective: "Establish governance for security testing programs and procedures.",
    category: "organizational",
    domain: "Security Testing",
    ref: "Requirement 11.1",
  },
  {
    id: "PCI-DSS-11.2",
    name: "Wireless Access Point Detection",
    description:
      "Authorized and unauthorized wireless access points are managed through quarterly detection and identification.",
    objective:
      "Identify rogue wireless access points that could provide unauthorized network access.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.2",
  },
  {
    id: "PCI-DSS-11.3",
    name: "Vulnerability Scanning",
    description:
      "External and internal vulnerabilities are regularly identified, prioritized, and addressed through quarterly vulnerability scans.",
    objective:
      "Systematically identify and remediate technical vulnerabilities before exploitation.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.3",
  },
  {
    id: "PCI-DSS-11.4",
    name: "Penetration Testing",
    description:
      "External and internal penetration testing is regularly performed and exploitable vulnerabilities are corrected.",
    objective: "Validate security controls through simulated attacks by skilled testers.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4",
  },
  {
    id: "PCI-DSS-11.5",
    name: "Intrusion Detection/Prevention",
    description:
      "Network intrusions and unexpected file changes are detected and responded to using intrusion-detection or prevention techniques.",
    objective: "Detect and respond to active attacks and unauthorized system modifications.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.5",
  },
  {
    id: "PCI-DSS-11.6",
    name: "Change Detection Mechanisms",
    description:
      "Change-detection mechanisms are deployed to alert personnel to unauthorized modification of critical files.",
    objective: "Detect tampering with payment page scripts or critical system files.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.6",
  },

  // Requirement 12: Organizational Policies
  {
    id: "PCI-DSS-12.1",
    name: "Information Security Policy",
    description:
      "A comprehensive information security policy that governs and provides direction for protection of cardholder data is established and maintained.",
    objective: "Provide organizational framework for information security governance.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.1",
  },
  {
    id: "PCI-DSS-12.2",
    name: "Acceptable Use Policies",
    description:
      "Acceptable use policies for end-user technologies are documented and implemented.",
    objective:
      "Define and communicate expectations for technology use to prevent security incidents.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.2",
  },
  {
    id: "PCI-DSS-12.3",
    name: "Risk Assessment Process",
    description:
      "Risks to the cardholder data environment are formally identified, evaluated, and managed through an annual risk assessment.",
    objective: "Systematically identify and address risks to cardholder data protection.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.3",
  },
  {
    id: "PCI-DSS-12.4",
    name: "PCI DSS Compliance Program",
    description:
      "PCI DSS compliance is managed with executive management establishing responsibility for protection of cardholder data.",
    objective: "Ensure executive accountability and ongoing commitment to PCI DSS compliance.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.4",
  },
  {
    id: "PCI-DSS-12.5",
    name: "PCI DSS Scope Documentation",
    description:
      "PCI DSS scope is documented and validated including all locations and flows of cardholder data.",
    objective:
      "Maintain accurate understanding of systems and processes subject to PCI DSS requirements.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.5",
  },
  {
    id: "PCI-DSS-12.6",
    name: "Security Awareness Program",
    description:
      "Security awareness education is an ongoing activity with personnel receiving training upon hire and at least annually.",
    objective: "Ensure all personnel understand their security responsibilities and threats.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.6",
  },
  {
    id: "PCI-DSS-12.7",
    name: "Personnel Screening",
    description:
      "Personnel are screened prior to hire to minimize the risk of attacks from internal sources.",
    objective: "Reduce insider threat risk through background verification of personnel.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.7",
  },
  {
    id: "PCI-DSS-12.8",
    name: "Third-Party Service Provider Management",
    description:
      "Risk to information assets associated with third-party service provider relationships is managed.",
    objective:
      "Extend PCI DSS security requirements to service providers with access to cardholder data.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.8",
  },
  {
    id: "PCI-DSS-12.9",
    name: "Service Provider Acknowledgment",
    description:
      "Third-party service providers acknowledge in writing that they are responsible for security of cardholder data they possess.",
    objective:
      "Establish clear accountability for cardholder data protection with service providers.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.9",
  },
  {
    id: "PCI-DSS-12.10",
    name: "Incident Response Plan",
    description:
      "An incident response plan exists and is ready to be activated immediately in the event of a security breach.",
    objective:
      "Enable rapid and effective response to security incidents affecting cardholder data.",
    category: "organizational",
    domain: "Organizational Policies",
    ref: "Requirement 12.10",
  },

  // Extended Requirement 1: Network Security Controls (Detailed Sub-Controls)
  {
    id: "PCI-DSS-1.2.1",
    name: "Inbound Traffic Restriction",
    description:
      "Inbound traffic to the CDE is restricted to only traffic that is necessary and all other traffic is specifically denied.",
    objective: "Minimize attack surface by explicitly denying unnecessary inbound connections.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.1",
  },
  {
    id: "PCI-DSS-1.2.2",
    name: "Outbound Traffic Restriction",
    description:
      "Outbound traffic from the CDE is restricted to only traffic that is necessary and all other traffic is specifically denied.",
    objective: "Prevent data exfiltration and limit lateral movement opportunities.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.2",
  },
  {
    id: "PCI-DSS-1.2.3",
    name: "NSC Rule Set Management",
    description:
      "Network security control rule sets are reviewed at least every six months and rules no longer required are removed.",
    objective: "Maintain clean and current firewall rule bases by eliminating obsolete rules.",
    category: "organizational",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.3",
  },
  {
    id: "PCI-DSS-1.2.4",
    name: "Accurate Network Diagrams",
    description:
      "Accurate network diagrams are maintained that show all connections between the CDE and other networks.",
    objective:
      "Provide visual documentation of network architecture for security analysis and audit.",
    category: "organizational",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.4",
  },
  {
    id: "PCI-DSS-1.2.5",
    name: "Cardholder Data Flow Documentation",
    description:
      "Data-flow diagrams are maintained showing all cardholder data flows across systems and networks.",
    objective:
      "Document how cardholder data moves through the environment to identify protection requirements.",
    category: "organizational",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.5",
  },
  {
    id: "PCI-DSS-1.2.6",
    name: "Services and Protocols Documentation",
    description:
      "All services, protocols, and ports allowed are identified, approved, and have a defined business need.",
    objective: "Ensure only necessary services are permitted and unnecessary services are blocked.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.6",
  },
  {
    id: "PCI-DSS-1.2.7",
    name: "Insecure Services Mitigation",
    description:
      "Security features are documented and implemented for any services, protocols, or ports that are considered insecure.",
    objective:
      "Apply compensating controls when insecure protocols must be used for business reasons.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.2.7",
  },
  {
    id: "PCI-DSS-1.3.1",
    name: "DMZ Implementation",
    description:
      "A DMZ is implemented to limit inbound traffic to only system components that provide authorized publicly accessible services.",
    objective: "Create buffer zone between public internet and internal trusted networks.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.3.1",
  },
  {
    id: "PCI-DSS-1.3.2",
    name: "Inbound Traffic to DMZ",
    description:
      "Inbound traffic from untrusted networks is restricted to IP addresses within the DMZ.",
    objective: "Prevent direct access from untrusted networks to internal systems.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.3.2",
  },
  {
    id: "PCI-DSS-1.3.3",
    name: "Anti-Spoofing Controls",
    description:
      "Anti-spoofing measures are implemented to detect and block forged source IP addresses.",
    objective: "Prevent attackers from bypassing security controls using spoofed addresses.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.3.3",
  },
  {
    id: "PCI-DSS-1.4.1",
    name: "NSC Between Wireless and CDE",
    description:
      "NSCs are implemented between wireless networks and the CDE to deny or control only necessary traffic.",
    objective: "Protect cardholder data from wireless network vulnerabilities.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.4.1",
  },
  {
    id: "PCI-DSS-1.4.2",
    name: "Wireless Network Isolation",
    description:
      "Wireless networks are configured to restrict access to only authorized users and devices.",
    objective: "Prevent unauthorized wireless access to cardholder data environment.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.4.2",
  },
  {
    id: "PCI-DSS-1.5.1",
    name: "Personal Firewall Configuration",
    description:
      "Personal firewalls are installed and active on all portable computing devices connecting to both untrusted networks and the CDE.",
    objective:
      "Protect endpoints from network-based attacks when connecting from untrusted networks.",
    category: "technical",
    domain: "Network Security Controls",
    ref: "Requirement 1.5.1",
  },

  // Extended Requirement 3: Stored Data Protection (Detailed Sub-Controls)
  {
    id: "PCI-DSS-3.2.1",
    name: "Data Retention Policy",
    description:
      "A data retention policy defines the storage amount and retention time for all cardholder data storage.",
    objective: "Establish clear guidelines for how long cardholder data may be retained.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.2.1",
  },
  {
    id: "PCI-DSS-3.2.2",
    name: "Quarterly Data Discovery",
    description:
      "At least quarterly, processes are run to confirm PAN is only stored in defined locations.",
    objective: "Identify unauthorized data storage locations through regular discovery scans.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.2.2",
  },
  {
    id: "PCI-DSS-3.3.1",
    name: "SAD Post-Authorization Purge",
    description:
      "Full track data, card verification code, and PIN/PIN block are not retained after authorization.",
    objective: "Eliminate sensitive authentication data that could enable fraudulent transactions.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.3.1",
  },
  {
    id: "PCI-DSS-3.3.2",
    name: "Issuer SAD Exception Management",
    description:
      "If SAD is stored prior to authorization, it is encrypted using strong cryptography and storage is limited.",
    objective: "Protect sensitive authentication data during the brief authorization window.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.3.2",
  },
  {
    id: "PCI-DSS-3.5.1",
    name: "Strong Cryptographic Algorithms",
    description:
      "PAN is rendered unreadable using one-way hashes, truncation, index tokens, or strong cryptography with associated key-management.",
    objective: "Ensure stored PAN cannot be recovered without cryptographic keys.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.5.1",
  },
  {
    id: "PCI-DSS-3.5.2",
    name: "Disk-Level Encryption Limitations",
    description:
      "If disk-level encryption is used, access is managed independently of native operating system mechanisms.",
    objective: "Ensure encryption keys are not accessible to operating system administrators.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.5.2",
  },
  {
    id: "PCI-DSS-3.6.1",
    name: "Cryptographic Key Generation",
    description:
      "Cryptographic keys are generated using strong key-generation algorithms and secure random number generators.",
    objective: "Ensure encryption keys have sufficient entropy and randomness.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.1",
  },
  {
    id: "PCI-DSS-3.6.2",
    name: "Key Distribution Security",
    description:
      "Cryptographic keys are distributed securely using key-encrypting keys or split knowledge procedures.",
    objective: "Protect keys during transmission to authorized parties.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.2",
  },
  {
    id: "PCI-DSS-3.6.3",
    name: "Key Storage Protection",
    description:
      "Cryptographic keys are stored in the fewest possible locations and forms, protected with key-encrypting keys.",
    objective: "Minimize exposure of encryption keys through secure storage practices.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.3",
  },
  {
    id: "PCI-DSS-3.6.4",
    name: "Key Custodian Management",
    description:
      "Cryptographic key custodians have acknowledged their key-custodian responsibilities in writing.",
    objective: "Establish formal accountability for key management responsibilities.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.4",
  },
  {
    id: "PCI-DSS-3.6.5",
    name: "Key Cryptoperiod Management",
    description:
      "Cryptographic keys are changed at the end of the defined cryptoperiod or when key integrity is suspected.",
    objective: "Limit the amount of data encrypted with a single key to reduce exposure risk.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.5",
  },
  {
    id: "PCI-DSS-3.6.6",
    name: "Split Knowledge Key Management",
    description:
      "Key-management operations use split knowledge and dual control so no single person has access to cleartext keys.",
    objective: "Prevent unauthorized key access through separation of duties.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.6",
  },
  {
    id: "PCI-DSS-3.6.7",
    name: "Unauthorized Key Substitution Prevention",
    description: "Procedures prevent unauthorized substitution of cryptographic keys.",
    objective: "Ensure attackers cannot replace legitimate keys with malicious ones.",
    category: "technical",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.7",
  },
  {
    id: "PCI-DSS-3.6.8",
    name: "Key Retirement Procedures",
    description:
      "Retired or replaced cryptographic keys are securely destroyed or archived for decryption only.",
    objective: "Prevent use of retired keys while maintaining access to historical encrypted data.",
    category: "organizational",
    domain: "Stored Data Protection",
    ref: "Requirement 3.6.8",
  },

  // Extended Requirement 4: Data in Transit (Detailed Sub-Controls)
  {
    id: "PCI-DSS-4.2.1",
    name: "TLS Configuration Standards",
    description:
      "Only trusted TLS versions and cipher suites are used with industry-accepted configurations.",
    objective: "Ensure transmission encryption uses only secure protocol versions and algorithms.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2.1",
  },
  {
    id: "PCI-DSS-4.2.2",
    name: "Certificate Validation",
    description: "Certificates used for PAN transmissions are confirmed as valid and trusted.",
    objective: "Prevent man-in-the-middle attacks through proper certificate validation.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2.2",
  },
  {
    id: "PCI-DSS-4.2.3",
    name: "Internal Network Encryption",
    description:
      "Strong cryptography is used to encrypt PAN transmission over internal networks where required.",
    objective: "Protect cardholder data from internal network interception.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2.3",
  },
  {
    id: "PCI-DSS-4.2.4",
    name: "Wireless Transmission Encryption",
    description: "All wireless transmissions of PAN use strong cryptography and secure protocols.",
    objective: "Protect cardholder data from wireless eavesdropping attacks.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2.4",
  },
  {
    id: "PCI-DSS-4.2.5",
    name: "SSL/Early TLS Prohibition",
    description: "SSL and early TLS are not used as a security control for PAN transmission.",
    objective: "Eliminate use of deprecated protocols with known vulnerabilities.",
    category: "technical",
    domain: "Data in Transit",
    ref: "Requirement 4.2.5",
  },
  {
    id: "PCI-DSS-4.2.6",
    name: "Strong Cryptography Inventory",
    description:
      "An inventory of trusted keys and certificates used for transmission security is maintained.",
    objective: "Track and manage all cryptographic assets used for transmission protection.",
    category: "organizational",
    domain: "Data in Transit",
    ref: "Requirement 4.2.6",
  },

  // Extended Requirement 6: Secure Development (Detailed Sub-Controls)
  {
    id: "PCI-DSS-6.2.1",
    name: "Annual Secure Coding Training",
    description:
      "Software development personnel receive training in secure coding techniques at least annually.",
    objective: "Maintain developer awareness of current secure coding practices and threats.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.2.1",
  },
  {
    id: "PCI-DSS-6.2.2",
    name: "Secure Coding Training Content",
    description:
      "Training includes common coding vulnerabilities, secure coding practices, and sensitive data handling.",
    objective: "Ensure developers understand how to prevent common security vulnerabilities.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.2.2",
  },
  {
    id: "PCI-DSS-6.3.1",
    name: "Vulnerability Sources Monitoring",
    description:
      "Security vulnerabilities are identified using reputable outside sources for vulnerability information.",
    objective: "Stay informed of newly discovered vulnerabilities affecting systems in scope.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.3.1",
  },
  {
    id: "PCI-DSS-6.3.2",
    name: "Vulnerability Risk Ranking",
    description:
      "Identified vulnerabilities are assigned a risk ranking based on industry best practices.",
    objective: "Prioritize remediation efforts based on vulnerability severity and exploitability.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.3.2",
  },
  {
    id: "PCI-DSS-6.3.3",
    name: "Critical Patch Installation",
    description: "Critical and high-security patches are installed within one month of release.",
    objective: "Minimize exposure window for critical vulnerabilities through timely patching.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.3.3",
  },
  {
    id: "PCI-DSS-6.4.1",
    name: "OWASP Top 10 Protection",
    description:
      "Custom software addresses common coding vulnerabilities including those listed in OWASP Top 10.",
    objective: "Prevent the most common and dangerous web application vulnerabilities.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.4.1",
  },
  {
    id: "PCI-DSS-6.4.2",
    name: "SQL Injection Prevention",
    description:
      "Custom software prevents SQL injection through parameterized queries or input validation.",
    objective: "Protect databases from unauthorized access through injection attacks.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.4.2",
  },
  {
    id: "PCI-DSS-6.4.3",
    name: "Cross-Site Scripting Prevention",
    description:
      "Custom software prevents cross-site scripting (XSS) through output encoding and input validation.",
    objective: "Protect users from malicious script injection attacks.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.4.3",
  },
  {
    id: "PCI-DSS-6.5.1",
    name: "Development and Production Separation",
    description:
      "Development/test environments are separated from production with access control to enforce separation.",
    objective: "Prevent development activities from affecting production system security.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.5.1",
  },
  {
    id: "PCI-DSS-6.5.2",
    name: "Test Data Management",
    description:
      "Production data (live PANs) are not used for testing or development unless sanitized.",
    objective: "Protect cardholder data from exposure in non-production environments.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.5.2",
  },
  {
    id: "PCI-DSS-6.5.3",
    name: "Pre-Production Security Review",
    description:
      "Custom software is reviewed prior to release to production to identify potential coding vulnerabilities.",
    objective: "Catch and fix security issues before they reach production systems.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.5.3",
  },
  {
    id: "PCI-DSS-6.5.4",
    name: "Code Review Processes",
    description:
      "Code reviews are performed by individuals other than the originating code author.",
    objective: "Provide independent verification of code security and quality.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.5.4",
  },
  {
    id: "PCI-DSS-6.5.5",
    name: "Automated Security Testing",
    description: "Automated application security testing tools are used as part of the SDLC.",
    objective: "Scale security testing through automation to catch vulnerabilities early.",
    category: "technical",
    domain: "Secure Development",
    ref: "Requirement 6.5.5",
  },
  {
    id: "PCI-DSS-6.5.6",
    name: "Change Documentation",
    description:
      "All changes to system components are documented including approval, testing, and implementation details.",
    objective: "Maintain audit trail and accountability for all system changes.",
    category: "organizational",
    domain: "Secure Development",
    ref: "Requirement 6.5.6",
  },

  // Extended Requirement 10: Logging and Monitoring (Detailed Sub-Controls)
  {
    id: "PCI-DSS-10.2.1",
    name: "User Access Logging",
    description:
      "All individual user accesses to cardholder data are logged with user identification.",
    objective: "Enable tracking of who accessed cardholder data for accountability.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.1",
  },
  {
    id: "PCI-DSS-10.2.2",
    name: "Administrative Action Logging",
    description: "All actions taken by individuals with administrative access are logged.",
    objective: "Monitor privileged user activities for unauthorized or malicious actions.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.2",
  },
  {
    id: "PCI-DSS-10.2.3",
    name: "Audit Log Access Logging",
    description:
      "Access to all audit logs is logged including viewing, copying, and deletion attempts.",
    objective: "Detect tampering or unauthorized access to log files.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.3",
  },
  {
    id: "PCI-DSS-10.2.4",
    name: "Invalid Access Attempt Logging",
    description: "Invalid logical access attempts are logged including failed authentication.",
    objective: "Detect brute force attacks and unauthorized access attempts.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.4",
  },
  {
    id: "PCI-DSS-10.2.5",
    name: "Authentication Mechanism Changes Logging",
    description: "Changes to identification and authentication credentials are logged.",
    objective: "Track credential lifecycle events for security monitoring.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.5",
  },
  {
    id: "PCI-DSS-10.2.6",
    name: "Audit Log Initialization Logging",
    description: "Initialization, stopping, or pausing of audit logs is logged.",
    objective: "Detect attempts to disable logging that could mask malicious activity.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.6",
  },
  {
    id: "PCI-DSS-10.2.7",
    name: "System-Level Object Changes Logging",
    description: "Creation and deletion of system-level objects is logged.",
    objective: "Track changes to critical system components and configurations.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.2.7",
  },
  {
    id: "PCI-DSS-10.3.1",
    name: "Log Integrity Verification",
    description: "Audit logs are protected from modification using integrity checking mechanisms.",
    objective: "Ensure logs cannot be altered to hide evidence of security incidents.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.3.1",
  },
  {
    id: "PCI-DSS-10.3.2",
    name: "Log Deletion Prevention",
    description:
      "Audit logs are protected from unauthorized deletion with appropriate access controls.",
    objective: "Preserve log evidence for incident investigation and compliance.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.3.2",
  },
  {
    id: "PCI-DSS-10.3.3",
    name: "Log Backup Procedures",
    description: "Audit log files are promptly backed up to a secure, centralized log server.",
    objective: "Protect logs from local system compromise through centralized collection.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.3.3",
  },
  {
    id: "PCI-DSS-10.4.1",
    name: "Daily Log Review",
    description: "Security events and logs are reviewed at least daily for all CDE components.",
    objective: "Enable timely detection of security incidents through regular log analysis.",
    category: "organizational",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.4.1",
  },
  {
    id: "PCI-DSS-10.4.2",
    name: "Automated Log Monitoring",
    description: "Automated mechanisms are used to alert on suspicious activity in logs.",
    objective: "Scale log monitoring through automated detection of anomalies.",
    category: "technical",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.4.2",
  },
  {
    id: "PCI-DSS-10.4.3",
    name: "Log Review Exception Handling",
    description:
      "Exceptions and anomalies identified during log review are investigated and resolved.",
    objective: "Ensure detected security events receive appropriate follow-up.",
    category: "organizational",
    domain: "Logging and Monitoring",
    ref: "Requirement 10.4.3",
  },

  // Extended Requirement 11: Security Testing (Detailed Sub-Controls)
  {
    id: "PCI-DSS-11.3.1",
    name: "Internal Vulnerability Scanning",
    description:
      "Internal vulnerability scans are performed at least quarterly and after significant changes.",
    objective: "Identify internal system vulnerabilities before they can be exploited.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.3.1",
  },
  {
    id: "PCI-DSS-11.3.2",
    name: "External Vulnerability Scanning",
    description:
      "External vulnerability scans are performed at least quarterly by an approved scanning vendor (ASV).",
    objective: "Identify externally visible vulnerabilities through independent assessment.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.3.2",
  },
  {
    id: "PCI-DSS-11.3.3",
    name: "Vulnerability Scan Remediation",
    description:
      "High-risk and critical vulnerabilities identified in scans are remediated and rescanned.",
    objective:
      "Ensure identified vulnerabilities are actually fixed through verification scanning.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.3.3",
  },
  {
    id: "PCI-DSS-11.3.4",
    name: "Authenticated Vulnerability Scanning",
    description:
      "Authenticated internal vulnerability scans are performed to identify additional vulnerabilities.",
    objective: "Discover vulnerabilities only visible to authenticated users or services.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.3.4",
  },
  {
    id: "PCI-DSS-11.4.1",
    name: "Penetration Testing Methodology",
    description:
      "A defined penetration testing methodology is used that includes industry-accepted approaches.",
    objective: "Ensure consistent and thorough penetration testing through standardized methods.",
    category: "organizational",
    domain: "Security Testing",
    ref: "Requirement 11.4.1",
  },
  {
    id: "PCI-DSS-11.4.2",
    name: "Annual Penetration Testing",
    description:
      "External and internal penetration testing is performed at least annually and after significant changes.",
    objective: "Validate security controls through regular simulated attack testing.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4.2",
  },
  {
    id: "PCI-DSS-11.4.3",
    name: "Network Layer Penetration Testing",
    description:
      "Penetration testing includes testing from both inside and outside the network boundaries.",
    objective: "Test network security controls from multiple attack perspectives.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4.3",
  },
  {
    id: "PCI-DSS-11.4.4",
    name: "Application Layer Penetration Testing",
    description:
      "Penetration testing includes testing of web applications for OWASP Top 10 and other vulnerabilities.",
    objective: "Validate application security through targeted penetration testing.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4.4",
  },
  {
    id: "PCI-DSS-11.4.5",
    name: "Segmentation Control Testing",
    description:
      "Penetration testing validates that segmentation controls are operational and effective.",
    objective: "Confirm network segmentation provides intended isolation of the CDE.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4.5",
  },
  {
    id: "PCI-DSS-11.4.6",
    name: "Penetration Testing Remediation",
    description:
      "Exploitable vulnerabilities found during penetration testing are corrected and verified.",
    objective: "Ensure penetration test findings are remediated and validated.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.4.6",
  },
  {
    id: "PCI-DSS-11.5.1",
    name: "IDS/IPS Deployment",
    description:
      "Intrusion-detection or intrusion-prevention systems are deployed to detect and/or prevent intrusions.",
    objective: "Provide real-time detection and prevention of network-based attacks.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.5.1",
  },
  {
    id: "PCI-DSS-11.5.2",
    name: "IDS/IPS Signature Updates",
    description:
      "Intrusion-detection or prevention signatures are kept current and updated regularly.",
    objective: "Maintain detection capability for new and emerging threats.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.5.2",
  },
  {
    id: "PCI-DSS-11.5.3",
    name: "File Integrity Monitoring",
    description:
      "File integrity monitoring tools are deployed to alert on unauthorized modification of critical files.",
    objective: "Detect unauthorized changes to critical system files and configurations.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.5.3",
  },
  {
    id: "PCI-DSS-11.6.1",
    name: "Payment Page Script Monitoring",
    description:
      "A change-detection mechanism is deployed to alert on unauthorized modification of payment page scripts.",
    objective: "Detect web-skimming attacks through payment page integrity monitoring.",
    category: "technical",
    domain: "Security Testing",
    ref: "Requirement 11.6.1",
  },
];
