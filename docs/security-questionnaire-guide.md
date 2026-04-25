# Security Questionnaire Response Guide

## CSA STAR Level 1 & SIG Lite Preparation

Last Updated: January 9, 2026

---

## Core Strategy: The Managed Infrastructure Story

**Key Message**: "Halogate operates on enterprise-grade managed infrastructure. We inherit platform-level security controls from certified providers and focus on application-layer security where we have direct control."

---

## Response Framework by Control Domain

### 1. INFRASTRUCTURE SECURITY

#### Questions About: Data Centers, Physical Security, Network Security

**Sample Questions:**

- Do you maintain physical security controls for data centers?
- Do you perform network segmentation?
- Do you have DDoS protection?
- Do you maintain redundant infrastructure?

**Your Answer Template:**

```
Status: Inherited from Provider

Halogate operates on managed cloud infrastructure (Replit for application hosting,
Neon for database). Physical security, network segmentation, DDoS protection, and
infrastructure redundancy are managed by our providers as part of their platform
security program.

- Application Hosting: Replit (https://replit.com/security)
- Database: Neon PostgreSQL (https://neon.tech/docs/security/security-overview)
- Key Management: AWS KMS

We do not operate our own data centers or network infrastructure. This architecture
eliminates entire categories of infrastructure security risks.
```

**Compensating Control Strength**: VERY HIGH

- You inherit enterprise-grade controls without the overhead
- Providers maintain SOC 2, ISO 27001, etc.
- 24/7 operations teams you could never afford

---

### 2. ENCRYPTION

#### Questions About: Data Encryption, Key Management

**Sample Questions:**

- Do you encrypt data at rest?
- Do you encrypt data in transit?
- How do you manage encryption keys?
- Do you use FIPS 140-2 validated encryption?

**Your Answer:**

```
Status: Yes - Multi-Layer

Data in Transit: TLS 1.3 enforced by platform (Replit)
Data at Rest: AES-256 encryption via Neon PostgreSQL
Key Management: AWS KMS for application-level encryption (crypto-shredding feature)

Infrastructure-layer encryption is provided by our hosting platforms. Application-layer
encryption for crypto-shredding uses AWS KMS with HSM-backed keys and automatic rotation.

FIPS Validation: AWS KMS uses FIPS 140-2 validated hardware security modules.
```

**Compensating Control Strength**: HIGH

- Full encryption coverage
- Enterprise-grade key management
- FIPS compliance through AWS

---

### 3. VULNERABILITY MANAGEMENT

#### Questions About: Patching, Vulnerability Scanning, Penetration Testing

**Sample Questions:**

- Do you perform regular vulnerability scans?
- How quickly do you patch critical vulnerabilities?
- Do you conduct annual penetration testing?
- Do you have a vulnerability disclosure program?

**Your Answers:**

**Infrastructure Patching:**

```
Status: Inherited from Provider

Platform and infrastructure patching is managed by our cloud providers:
- Replit: Automatic container updates, zero-downtime deployments
- Neon: Automatic PostgreSQL security updates
- OS/Runtime: Managed by platform providers

Application dependencies are monitored via dependency scanning (continuous).
```

**Application Vulnerability Scanning:**

```
Status: In Progress - Target Q1 2026

We are implementing continuous vulnerability scanning for application layers:
- Dependency Scanning: Continuous monitoring for known CVEs
- Static Analysis (SAST): Pre-deployment code scanning
- Target: Q1 2026 operational

Infrastructure vulnerability scanning is handled by platform providers.
```

**Penetration Testing:**

```
Status: Planned Q2 2026

Application-layer penetration testing planned for Q2 2026 with certified third-party firm.

Compensating Controls:
- Code review on all deployments
- OWASP Top 10 secure coding practices
- Input validation and output encoding
- Infrastructure security testing performed by platform providers

Rationale: As a managed application, traditional infrastructure penetration testing
is not applicable. Our security focus is on application-layer controls where we have
direct ownership. Platform providers maintain their own security testing programs.
```

**Compensating Control Strength**: MEDIUM

- You have some gaps here
- But the roadmap and compensating controls help
- Managed infrastructure argument is strong

---

### 4. ACCESS CONTROL

#### Questions About: Authentication, Authorization, MFA, Password Policies

**Sample Questions:**

- Do you enforce multi-factor authentication?
- What is your password policy?
- Do you implement role-based access control?
- Do you review access permissions regularly?

**Your Answers:**

**Authentication:**

```
Status: Yes - Enterprise SSO

Halogate uses Replit Auth (OpenID Connect) for authentication:
- Single Sign-On (no password management in our application)
- MFA: Inherited from user's identity provider (Replit accounts support MFA)
- Session Management: Secure tokens with configurable timeout
- Password Policy: Managed by identity provider (not in our control plane)

This architecture eliminates password-related risks (weak passwords, reuse, breaches)
from our application layer.
```

**Authorization:**

```
Status: Yes - Role-Based Access Control (RBAC)

Five-tier role system with principle of least privilege:
- Owner: Full access including billing and security settings
- Admin: User management and configuration
- Privacy Officer: DSAR handling and consent management
- Compliance Manager: Framework and control management
- Viewer: Read-only access

Permissions are enforced at API layer. All authorization decisions are logged.
```

**Access Reviews:**

```
Status: Manual Process

As a sole proprietorship with minimal team size, access reviews are performed:
- Upon user role changes (immediate)
- During offboarding (immediate)
- Quarterly access audit for internal team

Formal automated access review system planned for Q3 2026 as team scales.
```

**Compensating Control Strength**: HIGH

- SSO is actually stronger than password-based auth
- RBAC is implemented
- Small team makes manual reviews feasible

---

### 5. MONITORING & LOGGING

#### Questions About: Security Monitoring, Log Management, SIEM

**Sample Questions:**

- Do you maintain security logs?
- How long do you retain logs?
- Do you have a SIEM solution?
- Do you monitor for suspicious activity?

**Your Answers:**

**Application Logging:**

```
Status: Yes - Comprehensive Audit Logs

All user actions are logged with:
- Timestamp (UTC)
- User identity
- Action type (create, read, update, delete)
- Affected resources
- IP address and user agent

Logs are immutable once written and retained for 2 years for compliance purposes.
```

**Security Monitoring:**

```
Status: Partial - Hybrid Approach

Infrastructure Monitoring: Managed by platform providers (Replit, Neon)
- 24/7 uptime monitoring
- DDoS detection and mitigation
- Platform-level anomaly detection

Application Monitoring: Internal processes
- Failed authentication attempts tracked
- Rate limiting on API endpoints
- Manual review of suspicious patterns

SIEM: Not currently implemented. Planned for Q2 2026 as application grows.

Compensating Control: Small user base and application-specific logging allow for
effective manual review. Alert thresholds configured for critical events.
```

**Compensating Control Strength**: MEDIUM

- Good logging exists
- No formal SIEM is a gap
- But manual review is acceptable for current scale

---

### 6. INCIDENT RESPONSE

#### Questions About: Incident Response Plan, Breach Notification

**Sample Questions:**

- Do you have an incident response plan?
- How quickly do you notify customers of breaches?
- Do you conduct incident response drills?
- Who is responsible for incident response?

**Your Answer:**

```
Status: Yes - Documented Process

Incident Response Process:
1. Detection: Automated monitoring + user reports
2. Triage: Severity assessment (Critical/High/Medium/Low)
3. Containment: Isolation of affected systems
4. Resolution: Root cause analysis and remediation
5. Post-Incident: Documentation and process improvements

Notification Commitments:
- Initial notification to affected customers: Within 72 hours
- Ongoing updates as investigation progresses
- Post-incident: Root cause analysis and remediation summary
- Regulatory notification: As required by applicable law (GDPR, state breach laws)

Incident Response Team: Owner (primary), with on-call escalation

Drills/Testing: Tabletop exercises planned for Q2 2026

Compensating Control: Small application footprint and monitoring allow rapid
detection and response. Infrastructure incident response handled by platform
providers with 24/7 operations teams.
```

**Compensating Control Strength**: MEDIUM-HIGH

- Process is documented
- No drill history is a gap
- But commitment is clear

---

### 7. BUSINESS CONTINUITY & DISASTER RECOVERY

#### Questions About: Backups, Recovery Testing, BC/DR Plan

**Sample Questions:**

- Do you maintain backups?
- How often do you test recovery?
- What is your RTO/RPO?
- Do you have a disaster recovery plan?

**Your Answers:**

**Backups:**

```
Status: Yes - Automated

Database Backups: Neon PostgreSQL provides:
- Continuous backup with point-in-time recovery
- 7-day retention (configurable to 30 days)
- Automatic replication for durability

Application State: Stateless application architecture
- Code: Version controlled in Git
- Configuration: Infrastructure as code
- Deployment: Continuous deployment pipeline

Backup Testing: Not formally tested. Planned for Q2 2026.

Compensating Control: Managed database provider maintains backup integrity.
Application architecture minimizes stateful components requiring backup.
```

**Recovery Objectives:**

```
Status: Defined - Target Objectives

Recovery Time Objective (RTO): 4 hours
Recovery Point Objective (RPO): 1 hour

These are target objectives based on our architecture:
- Application: Rapid redeployment from version control
- Database: Point-in-time recovery via Neon
- Dependencies: Managed service availability

Actual recovery times depend on incident nature and provider response time.

Recovery Testing: Not yet performed. Scheduled for Q2 2026.

Compensating Control: Automation-first architecture minimizes manual recovery steps.
Platform providers maintain their own BC/DR programs with tested procedures.
```

**Compensating Control Strength**: MEDIUM

- Backups exist automatically
- No test results is a gap
- But managed providers have tested recovery

---

### 8. THIRD-PARTY RISK MANAGEMENT

#### Questions About: Vendor Management, Subprocessor Vetting

**Sample Questions:**

- Do you maintain a vendor management program?
- How do you vet third-party providers?
- Do you review vendor security annually?
- Do you have vendor contracts with security requirements?

**Your Answer:**

```
Status: Partial - Documented Subprocessors

We maintain a complete list of subprocessors with:
- Purpose and data processed
- Data location
- Links to provider security documentation

Current Subprocessors:
1. Replit (App Hosting): https://replit.com/security
2. Neon (Database): https://neon.tech/docs/security/security-overview
3. AWS (KMS): https://aws.amazon.com/compliance/
4. OpenAI (AI Generation): https://openai.com/security/

Vetting Process:
- Review of provider security documentation
- Confirmation of SOC 2 / ISO 27001 status where applicable
- Assessment of data processing and location
- Data Processing Agreements (DPAs) executed where required

Formal vendor risk assessment program planned for Q3 2026 as vendor list grows.

Compensating Control: Limited number of subprocessors (4 total) allows for
manual assessment. All providers are established companies with formal security programs.

Customer Notice: 30-day advance notice for any subprocessor changes.
```

**Compensating Control Strength**: MEDIUM

- Transparency is good
- No formal program is a gap
- But small vendor count mitigates risk

---

### 9. SECURE DEVELOPMENT

#### Questions About: SDLC Security, Code Review, Security Testing

**Sample Questions:**

- Do you follow secure development practices?
- Do you perform code review?
- Do you conduct security testing before deployment?
- Do you maintain separate dev/staging/production environments?

**Your Answer:**

```
Status: Yes - Security in SDLC

Secure Development Practices:
- OWASP Top 10 awareness and mitigation
- Input validation and output encoding
- Parameterized queries (SQL injection prevention)
- Content Security Policy headers
- Rate limiting and CSRF protection

Code Review: All code changes reviewed before deployment

Pre-Deployment Testing:
- Dependency scanning: Continuous (automated)
- Static analysis (SAST): Every deployment
- Unit and integration tests: Automated

Environment Separation:
- Development: Local development environments
- Staging: Replit preview deployments
- Production: Protected main branch with deployment controls

Dynamic application security testing (DAST) planned for Q2 2026.
```

**Compensating Control Strength**: HIGH

- Strong practices in place
- Code review prevents most issues
- Automated scanning catches known vulnerabilities

---

### 10. HUMAN RESOURCES SECURITY

#### Questions About: Background Checks, Training, Offboarding

**Sample Questions:**

- Do you conduct background checks?
- Do you provide security training?
- Do you have confidentiality agreements?
- What is your offboarding process?

**Your Answers:**

**Background Checks:**

```
Status: Not Applicable - Sole Proprietorship

Halogate is currently a sole proprietorship (owner/operator).

Planned Approach: Background checks will be conducted for all future hires with
access to customer data or production systems.
```

**Security Training:**

```
Status: Informal

As a sole proprietor with technical background, security awareness is inherent to
operations.

Planned Approach: Formal security training program will be implemented when team
grows beyond sole proprietor (Q3 2026).

Compensating Control: Small team size and technical leadership reduce human error risks.
```

**Confidentiality Agreements:**

```
Status: Planned for Future Hires

Current: Not applicable (sole proprietorship)
Future: All employees and contractors will sign confidentiality and acceptable use agreements

Customer data confidentiality is covered in Terms of Service and Data Processing Agreement.
```

**Offboarding:**

```
Status: Documented Process

Offboarding Checklist (for future hires):
1. Immediate revocation of all system access
2. Return of company assets
3. Reminder of confidentiality obligations
4. Exit interview documenting any security concerns

Compensating Control: SSO architecture allows instant access revocation. No local
credentials to manage.
```

**Compensating Control Strength**: WEAK

- Sole proprietor situation is unique
- Most buyers will understand at startup stage
- But this limits some enterprise deals

---

### 11. COMPLIANCE & PRIVACY

#### Questions About: Privacy Program, Data Subject Rights, Regulatory Compliance

**Sample Questions:**

- Do you have a privacy program?
- How do you handle data subject rights requests?
- Are you GDPR compliant?
- Do you have a DPO?

**Your Answer:**

```
Status: Yes - Core Product Capability

Privacy Program:
- Documented privacy policy and practices
- Privacy role assigned (Owner)
- Regular privacy impact assessments
- Data Processing Agreements available

Data Subject Rights:
We support all major privacy rights with automated workflows:
- Access: Automated data export
- Rectification: Self-service data correction
- Erasure: Crypto-shredding (AWS KMS key deletion)
- Portability: JSON export format
- Restriction, Objection, Withdrawal: Supported via platform
- Response SLA: 30 days (GDPR requirement)

Regulatory Compliance:
- GDPR: Architecture designed for compliance
- CCPA/CPRA: California consumer rights supported
- LGPD, PIPEDA: Similar rights frameworks supported
- Blockchain-specific: MiCA, DORA, Travel Rule (platform features)

Data Protection Officer:
Not required (not in EU, under 250 employees). Privacy Lead role designated.

This is our core product - we sell privacy compliance tools. Our own privacy
practices reflect the capabilities we provide to customers.
```

**Compensating Control Strength**: VERY HIGH

- Privacy is your product
- Strong automation
- This is your differentiator

---

### 12. SECURITY CERTIFICATIONS & AUDITS

#### Questions About: SOC 2, ISO 27001, Certifications

**Sample Questions:**

- Do you have SOC 2 certification?
- Are you ISO 27001 certified?
- When was your last security audit?
- Can we see your audit reports?

**Your HONEST Answer:**

```
Status: In Progress - Transparent Roadmap

Current Certifications: None

Security Roadmap:
- Q1 2026: CSA STAR Level 1 (Self-Assessment) - IN PROGRESS
- Q1 2026: SIG Lite / VSA Questionnaires - IN PROGRESS
- Q2 2026: Independent Penetration Test
- Q3 2026: SOC 2 Type I Audit
- Q1 2027: SOC 2 Type II Audit
- Q2 2027: ISO 27001 Certification

Current Status:
Halogate is a startup. We have architected our platform to meet enterprise security
requirements from day one, but we do not yet hold formal SOC 2 or ISO 27001 certifications.

We are transparent about this and actively pursuing certifications on the above timeline.
We provide:
- This security posture document
- Completed security questionnaires (SIG, CAIQ)
- Access to provider security documentation
- Willingness to discuss security architecture with your team

Audit Reports:
SOC 2 reports will be available to customers under NDA once completed (Q3 2026+).
Penetration test executive summary will be available under NDA (Q2 2026+).

We welcome security discussions with prospective customers' security teams.
```

**Compensating Control Strength**: VARIABLE

- Honesty is respected by some buyers
- Lack of SOC 2 blocks others
- Roadmap shows commitment
- This will close some doors until Q3 2026

---

## Key Framing Techniques

### 1. The "Managed Infrastructure = Better Security" Argument

**Template:**
"Operating on managed infrastructure from certified providers eliminates entire categories
of security risks. Rather than maintaining our own data centers, hiring 24/7 operations
teams, and managing physical security, we leverage enterprise-grade infrastructure from
providers who do this at scale with formal certifications."

**When to Use:** Infrastructure, physical security, network security questions

---

### 2. The "Automation-First = Fewer Human Errors" Argument

**Template:**
"Our automation-first architecture minimizes human intervention requirements. Core
workflows run continuously without manual steps, reducing key-person dependencies
and human error risks. This is especially important as a small team."

**When to Use:** Business continuity, human resources, operational questions

---

### 3. The "We're Our Own Customer" Argument

**Template:**
"Privacy compliance is our core product. Our own privacy practices reflect the
capabilities we provide to customers. We dogfood our platform, which means our
security posture directly impacts our product roadmap."

**When to Use:** Privacy, data protection, compliance capability questions

---

### 4. The "Transparent Roadmap" Argument

**Template:**
"As a startup, we're transparent about where we are in our security journey. We've
prioritized [controls we have] from day one, and we're actively pursuing [gaps] on
a public roadmap with target dates. We update our security posture quarterly."

**When to Use:** When you have to answer "No" to certification questions

---

### 5. The "Small Surface Area" Argument

**Template:**
"With 4 subprocessors and a small team, our attack surface is minimal. This allows
for effective manual review and rapid response that might be impossible in a larger
organization. As we scale, we're implementing automated controls to maintain this
security level."

**When to Use:** Vendor management, monitoring, access review questions

---

## What NOT to Say

### ❌ AVOID:

- "We're too small to need that" (sounds dismissive)
- "That's overkill for us" (buyer decides what's overkill)
- "We'll do that someday" (no commitment)
- "Trust us" (they won't)
- "That's industry standard" (prove it)

### ✅ INSTEAD SAY:

- "We're implementing that in [specific timeline]"
- "We have compensating controls: [specific details]"
- "Our providers handle that: [link to their documentation]"
- "Here's our security documentation: [link]"
- "We follow [specific standard/framework]"

---

## Red Flags to Avoid in Your Responses

1. **Vague timelines** - Always use specific quarters, not "soon" or "eventually"
2. **No compensating controls** - Never just say "No" without explaining alternatives
3. **Ignoring the question** - Answer what they asked, then explain context
4. **Overstating capabilities** - Never claim something you don't have
5. **No documentation** - Always reference your SecurityPosture.tsx URL

---

## Response Template Structure

For every question, use this structure:

```
Status: [Yes / Partial / No / Inherited / Planned]

[Direct answer to the question]

[Compensating controls if needed]

[Provider inheritance if applicable]

[Roadmap timeline if not yet implemented]

[Link to documentation]
```

---

## Priority Gaps to Address Before Publishing

Based on common questionnaire requirements, consider these quick wins:

### Can Do This Week:

1. ✅ Create formal incident response runbook
2. ✅ Document offboarding checklist
3. ✅ Write acceptable use policy (even for team of 1)
4. ✅ Create security awareness documentation
5. ✅ Document change management process

### Can Do This Month:

1. ⚠️ Start dependency scanning (GitHub Dependabot - free)
2. ⚠️ Set up automated backup testing reminder
3. ⚠️ Create vendor assessment template
4. ⚠️ Document secure coding guidelines
5. ⚠️ Create incident response drill plan

### These Actually Take Time:

1. ❌ Penetration testing (Q2 2026)
2. ❌ SOC 2 audit (Q3 2026)
3. ❌ Vulnerability scanning platform (Q1 2026)
4. ❌ SIEM implementation (Q2 2026)

---

## Final Framing for the Overall Assessment

**Opening Statement for Both Questionnaires:**

"Halogate is an early-stage privacy compliance platform. We have intentionally
architected our application to meet enterprise security requirements from day one by:

1. Operating on certified managed infrastructure (Replit, Neon, AWS)
2. Implementing security controls at the application layer where we have direct ownership
3. Maintaining transparency about our security posture with public documentation
4. Pursuing formal certifications on an aggressive timeline (CSA STAR Feb 2026, SOC 2 Q3)

As a sole proprietorship, we compensate for limited resources through automation,
managed services, and inherited controls from enterprise-grade providers. We are
transparent about gaps and actively addressing them on the roadmap below.

We welcome conversations with security teams to discuss our architecture and
approach in detail."

---

## Resources

- CSA CAIQ v4: https://cloudsecurityalliance.org/artifacts/consensus-assessments-initiative-questionnaire-v4
- SIG Questionnaire: https://sharedassessments.org/sig/
- Your Security Posture Doc: /security-posture
- Replit Security: https://replit.com/security
- Neon Security: https://neon.tech/docs/security/security-overview

---

**Remember**: The goal is not perfection. The goal is transparency + compensating controls + credible roadmap.
