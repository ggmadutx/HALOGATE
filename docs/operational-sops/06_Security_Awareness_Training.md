# Security Awareness Training Program

**Document ID:** SECURITY-SOP-006
**Version:** 1.0
**Last Updated:** February 5, 2026
**Owner:** CEO / Security Lead
**Review Frequency:** Annually
**SOC 2 Criteria:** CC1.4, CC2.2, CC2.3

---

## Purpose

This document establishes Halogate's security awareness training program to ensure all personnel understand their security responsibilities, recognize threats, and maintain compliance with security policies.

---

## Scope

Applies to:

- All employees (full-time, part-time, contractors)
- Third-party personnel with system access
- New hires during onboarding
- Existing staff on annual refresh cycle

---

## Training Requirements Matrix

| Role             | Initial Training | Annual Refresh | Specialized Training                 |
| ---------------- | ---------------- | -------------- | ------------------------------------ |
| All Staff        | Required (Day 1) | Required       | Role-specific                        |
| Developers       | Required         | Required       | Secure coding, OWASP                 |
| Administrators   | Required         | Required       | Privileged access, incident response |
| Customer Support | Required         | Required       | Social engineering, data handling    |
| Leadership       | Required         | Required       | Risk management, compliance          |

---

## Training Curriculum

### Module 1: Security Fundamentals (All Staff)

**Duration:** 45 minutes
**Frequency:** Onboarding + Annual

**Topics:**

1. Information security principles (CIA triad)
2. Halogate security policies overview
3. Acceptable use policy
4. Password and authentication best practices
5. Clean desk and screen lock requirements
6. Reporting security incidents

**Assessment:** 10-question quiz, 80% passing score required

---

### Module 2: Phishing & Social Engineering (All Staff)

**Duration:** 30 minutes
**Frequency:** Onboarding + Quarterly simulations

**Topics:**

1. Recognizing phishing emails
2. Spear phishing and whaling attacks
3. Voice phishing (vishing)
4. Pretexting and impersonation
5. Reporting suspicious communications

**Practical Component:**

- Quarterly phishing simulations via email
- Click rate tracking and follow-up training for failures
- Target: <5% click rate organization-wide

---

### Module 3: Data Protection & Privacy (All Staff)

**Duration:** 30 minutes
**Frequency:** Onboarding + Annual

**Topics:**

1. Data classification (Public, Internal, Confidential, Restricted)
2. Handling customer data
3. GDPR and privacy principles
4. Crypto-shredding concept
5. Data retention and disposal
6. Breach reporting requirements (72-hour rule)

**Assessment:** 8-question quiz, 80% passing score required

---

### Module 4: Secure Development (Developers Only)

**Duration:** 2 hours
**Frequency:** Onboarding + Annual

**Topics:**

1. OWASP Top 10 vulnerabilities
2. Secure coding practices
3. Input validation and output encoding
4. Authentication and session management
5. Secret management (never hardcode)
6. Dependency scanning and updates
7. Code review security checklist
8. Security testing in CI/CD

**Assessment:** Practical code review exercise

---

### Module 5: Privileged Access Security (Administrators Only)

**Duration:** 1 hour
**Frequency:** Onboarding + Annual

**Topics:**

1. Principle of least privilege
2. Privileged account management
3. Session logging and monitoring
4. Break-glass procedures
5. Audit trail requirements
6. Administrative access reviews

**Assessment:** Scenario-based quiz, 90% passing score required

---

### Module 6: Incident Response (All Staff - Role-Specific Depth)

**Duration:** 30 minutes (All) / 2 hours (Response Team)
**Frequency:** Onboarding + Annual

**Topics - All Staff:**

1. What constitutes a security incident
2. How to report incidents
3. Preservation of evidence
4. Communication protocols

**Topics - Response Team:**

1. Incident classification and severity
2. Containment procedures
3. Evidence collection
4. Communication scripts
5. Post-incident review process

---

## Training Delivery Methods

### Primary Methods

| Method                    | Use Case                         | Tracking               |
| ------------------------- | -------------------------------- | ---------------------- |
| Self-paced online modules | Core curriculum                  | LMS completion records |
| Live virtual sessions     | Interactive topics, Q&A          | Attendance log         |
| Hands-on workshops        | Secure coding, incident response | Participation records  |
| Phishing simulations      | Social engineering awareness     | Click rate metrics     |

### Training Platforms

- **LMS:** Internal documentation + tracked acknowledgments
- **Phishing Simulation:** (To be implemented - options: KnowBe4, Proofpoint, or manual campaigns)
- **Code Training:** Internal workshops + external resources (OWASP, Secure Code Warrior)

---

## Training Schedule

### New Hire Onboarding (Week 1)

| Day     | Training                                 | Duration  |
| ------- | ---------------------------------------- | --------- |
| Day 1   | Security Fundamentals (Module 1)         | 45 min    |
| Day 1   | Policy acknowledgment signing            | 15 min    |
| Day 2   | Data Protection & Privacy (Module 3)     | 30 min    |
| Day 3   | Phishing & Social Engineering (Module 2) | 30 min    |
| Day 3-5 | Role-specific modules (as applicable)    | 1-2 hours |

### Annual Refresh Calendar

| Quarter      | Activity                                      |
| ------------ | --------------------------------------------- |
| Q1 (January) | Annual security awareness refresh (all staff) |
| Q1-Q4        | Quarterly phishing simulations                |
| Q2 (April)   | Secure development refresh (developers)       |
| Q3 (July)    | Incident response tabletop exercise           |
| Q4 (October) | Privacy and data protection refresh           |

---

## Completion Tracking

### Individual Records

Each employee record includes:

- Training modules completed
- Completion dates
- Assessment scores
- Phishing simulation results
- Acknowledgments signed

### Compliance Metrics

| Metric                         | Target             | Measurement         |
| ------------------------------ | ------------------ | ------------------- |
| New hire training completion   | 100% within 7 days | LMS tracking        |
| Annual refresh completion      | 100% by January 31 | LMS tracking        |
| Assessment pass rate           | >95%               | Quiz scores         |
| Phishing simulation click rate | <5%                | Simulation platform |
| Policy acknowledgment rate     | 100%               | Signed records      |

---

## Non-Compliance Handling

### First Instance

- Immediate notification to complete training
- 48-hour deadline extension
- Manager notification

### Second Instance

- Meeting with manager and HR
- Performance documentation
- Access restrictions until completion

### Repeated Non-Compliance

- Formal performance action
- Potential access revocation
- Employment review (for egregious cases)

---

## Training Content Maintenance

### Annual Review

- Update content for new threats and regulations
- Incorporate lessons learned from incidents
- Refresh examples and case studies
- Update policy references

### Trigger-Based Updates

- Major security incident (internal or industry)
- New regulation or compliance requirement
- Significant policy change
- New technology or tool deployment

---

## Evidence for SOC 2 Audits

### Documentation to Provide

1. Training curriculum and materials
2. Training completion records (by employee)
3. Assessment scores and pass rates
4. Phishing simulation results and trends
5. Policy acknowledgment records
6. Non-compliance handling records
7. Content update history

### Sample Evidence Package

```
/evidence/security-training/
├── curriculum/
│   ├── module-1-security-fundamentals.pdf
│   ├── module-2-phishing-awareness.pdf
│   ├── module-3-data-protection.pdf
│   ├── module-4-secure-development.pdf
│   ├── module-5-privileged-access.pdf
│   └── module-6-incident-response.pdf
├── completion-records/
│   ├── 2026-Q1-training-completion.csv
│   └── individual-records/
├── assessments/
│   ├── quiz-results-summary.csv
│   └── pass-rate-trends.pdf
├── phishing-simulations/
│   ├── 2026-Q1-simulation-results.pdf
│   └── click-rate-trends.pdf
└── acknowledgments/
    └── policy-acknowledgments-2026.pdf
```

---

## Training Acknowledgment Form

### Security Training Completion Acknowledgment

I, ************\_************, acknowledge that I have:

- [ ] Completed all required security awareness training modules
- [ ] Passed all required assessments with minimum passing scores
- [ ] Read and understood the following policies:
  - [ ] Information Security Policy (POL-001)
  - [ ] Acceptable Use Policy (POL-002)
  - [ ] Access Control Policy (POL-003)
  - [ ] Data Classification Policy (POL-004)
  - [ ] Incident Response Policy (POL-005)
- [ ] Understand my responsibility to report security incidents immediately
- [ ] Understand that non-compliance may result in disciplinary action

**Signature:** ************\_************
**Date:** ************\_************
**Manager Approval:** ************\_************

---

## Appendix: Quick Reference Card

### When in Doubt, Report It!

**Security Incident Hotline:** security@halogate.io
**Slack Channel:** #security-incidents

**Report Immediately:**

- Suspicious emails or messages
- Unusual system behavior
- Lost or stolen devices
- Unauthorized access attempts
- Customer data exposure
- Malware or ransomware alerts

**Remember:**

- Lock your screen (Win+L / Cmd+Ctrl+Q)
- Use MFA everywhere
- Never share passwords
- Verify before clicking links
- Protect customer data like your own

---

## Document Control

| Version | Date             | Author            | Changes         |
| ------- | ---------------- | ----------------- | --------------- |
| 1.0     | February 5, 2026 | Geoffrey Madu Jr. | Initial release |

**Next Review:** February 2027
