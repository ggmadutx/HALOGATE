# Halogate Legal Document Style Guide
**Version 1.0 | Effective Date: January 7, 2026**

## Purpose
This style guide establishes consistent standards for all legal documentation in the Halogate Admin Portal, ensuring clarity, defensibility, and appropriate tone for different document types and audiences.

---

## Document Classifications

### 1. Consumer-Facing Documents
**Examples:** Terms of Service (website), Privacy Policy, Cookie Notice

**Characteristics:**
- **Language:** Plain language, accessible to general public
- **Tone:** Professional but approachable, minimal legalese
- **Formatting:** Visual hierarchy with headers, bullet points, accordions
- **ALL CAPS:** Used sparingly, only for critical disclaimers required by law
- **Emojis/Icons:** Acceptable for visual navigation and section identification
- **Reading Level:** Target 8th-10th grade reading level
- **Sentence Length:** Shorter sentences (15-20 words average)

**Example Phrasing:**
- ✅ "We collect your email address when you create an account"
- ❌ "Provider shall process User's electronic mail address upon account provisioning"

---

### 2. B2B Commercial Agreements
**Examples:** Master Services Agreement (MSA), Service Level Agreement (SLA), Statement of Work (SOW)

**Characteristics:**
- **Language:** Professional and precise, moderate formality
- **Tone:** Business-oriented, clear but legally rigorous
- **Formatting:** Numbered sections, defined terms, structured hierarchy
- **ALL CAPS:** Used for critical disclaimers and limitation of liability sections
- **Emojis/Icons:** NOT appropriate
- **Reading Level:** Professional business audience (college graduate level)
- **Sentence Length:** Moderate (20-30 words average)

**Example Phrasing:**
- ✅ "Provider shall maintain 99.9% uptime for the Service, excluding Scheduled Maintenance as defined in Section 1.2"
- ❌ "We'll try to keep the site up 99.9% of the time (except when we're doing maintenance)"

---

### 3. High-Stakes Legal Contracts
**Examples:** Enterprise MSA, Reseller Agreements, Partnership Contracts, Data Processing Agreements

**Characteristics:**
- **Language:** Formal legal precision, defined terms throughout
- **Tone:** Formal, authoritative, comprehensive
- **Formatting:** Extensive defined terms, cross-references, exhibits, addendums
- **ALL CAPS:** Used for required disclosures, limitations, and exclusions
- **Emojis/Icons:** NEVER appropriate
- **Reading Level:** Legal professional audience
- **Sentence Length:** Can be longer (25-40 words) when necessary for precision

**Example Phrasing:**
- ✅ "NOTWITHSTANDING ANY OTHER PROVISION OF THIS AGREEMENT, NEITHER PARTY SHALL BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR EXEMPLARY DAMAGES"
- ❌ "We're not responsible for indirect damages, no matter what this agreement says"

---

### 4. Compliance and Regulatory Documents
**Examples:** Data Protection Agreement (DPA), GDPR Addendum, Privacy Impact Assessment (PIA), Encryption Key Management Policy

**Characteristics:**
- **Language:** Technical precision with regulatory terminology
- **Tone:** Authoritative, compliance-focused, detailed
- **Formatting:** Referenced to specific regulations (GDPR Article 28, etc.)
- **ALL CAPS:** Used for critical compliance disclaimers
- **Emojis/Icons:** NOT appropriate
- **Reading Level:** Compliance professional audience
- **Regulatory Citations:** Include specific article/section references

**Example Phrasing:**
- ✅ "This Data Processing Agreement complies with GDPR Article 28(3) requirements for processor contracts"
- ❌ "This DPA follows European privacy rules"

---

## Defined Terms Standards

### Capitalization Rules
- **Defined Terms:** Always capitalize when used with defined meaning
- **Common Terms:** Do not capitalize general usage
- **First Definition:** Use quotes around term: "Service" or "Confidential Information"

**Examples:**
- ✅ "Customer Data" (defined term)
- ✅ "customer support" (general usage)
- ✅ The "Service" includes all features described in Section 2. (first definition)
- ✅ Customer shall not use the Service to... (subsequent usage)

---

## Warranty and Disclaimer Language

### ❌ AVOID: Blanket "AS IS" Disclaimers for Compliance Platform
**Problem:** Creates tension between marketed compliance features and disclaimed fitness for purpose

**Bad Example:**
```
THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
```

### ✅ USE: Balanced Limited Warranties + Specific Disclaimers

**Good Example:**
```
7.1 Provider Warranties: Provider warrants that:
   (a) The Service will perform materially in accordance with the Documentation;
   (b) The Service will substantially conform to industry-standard practices for SaaS compliance platforms;
   (c) Provider maintains commercially reasonable security measures.

7.2 COMPLIANCE FACILITATION DISCLAIMER: THE SERVICE PROVIDES TOOLS
TO FACILITATE COMPLIANCE MANAGEMENT. PROVIDER DOES NOT WARRANT THAT
USE OF THE SERVICE WILL RESULT IN REGULATORY COMPLIANCE, AUDIT SUCCESS,
OR AVOIDANCE OF PENALTIES. CUSTOMER IS SOLELY RESPONSIBLE FOR ITS
COMPLIANCE PROGRAMS.

7.3 LIMITED WARRANTY DISCLAIMER: EXCEPT AS SET FORTH IN SECTION 7.1,
PROVIDER DISCLAIMS IMPLIED WARRANTIES BEYOND THOSE EXPRESSLY STATED.
```

**Rationale:** Provides accountability for core functionality while appropriately limiting liability for outcomes beyond Provider's control.

---

## ALL CAPS Usage Standards

### When to Use ALL CAPS

**1. Legally Required Disclaimers**
- Limitation of liability sections
- Warranty disclaimers
- Arbitration/jurisdiction clauses (in some jurisdictions)
- Consumer protection disclosures

**2. Critical Risk Disclosures**
- No audit guarantee disclaimers
- Crypto-shredding irreversibility warnings
- Data deletion permanence notices

### When NOT to Use ALL CAPS

**❌ Don't overuse:**
- Regular contractual obligations
- Definitions sections
- Payment terms
- Standard provisions

**Guideline:** If more than 20% of a document is in ALL CAPS, you're overusing it. Courts may find excessive caps ineffective or unenforceable.

---

## Liability Cap Language Standards

### ❌ AVOID: Admissions of Inadequate Resources

**Bad Example:**
```
Customer acknowledges that Provider operates with a lean engineering team
and that Service pricing reflects liability limitations herein.
```

**Problem:** Can be used against you in litigation as admission of inadequate staffing.

### ✅ USE: Business Justification Framing

**Good Example:**
```
Provider's liability limitations are structured to align with Customer's
subscription tier and corresponding service levels, features, and support
commitments. Provider maintains cyber liability insurance with aggregate
limits of $5,000,000 USD.
```

**Rationale:** Frames limitations as reasonable risk allocation, not operational deficiency.

---

## Force Majeure Drafting Standards

### Modern Force Majeure Requirements

**Must Include (Post-COVID):**
1. ✅ Specific pandemic/epidemic language
2. ✅ Government lockdown/restriction language
3. ✅ Supply chain disruption provisions
4. ✅ Mass employee unavailability scenarios
5. ✅ Mitigation obligations (not just notice)

**Industry-Specific (Blockchain/Crypto):**
6. ✅ Blockchain network failures (with redundancy requirement)
7. ✅ Cryptocurrency infrastructure issues
8. ✅ Multi-chain failure provisions

**Bad Example:**
```
Force Majeure includes acts of God and events beyond Provider's control.
```

**Good Example:**
```
12.1(h) Blockchain network failures, hard forks, or consensus failures
materially affecting Provider's infrastructure operations (where Provider
has implemented industry-standard multi-chain redundancy);

12.2 MITIGATION OBLIGATIONS: Provider shall use commercially reasonable
efforts to mitigate impact, including implementation of alternate staffing,
backup infrastructure, or workaround procedures.
```

---

## Numerical and Date Formatting

### Time Periods
- ✅ thirty (30) days
- ✅ forty-eight (48) hours
- ❌ 30 days (without words)
- ❌ thirty days (without number)

**Rationale:** Redundancy prevents ambiguity in handwritten or poorly scanned documents.

### Currency
- ✅ $5,000,000 USD or Five Million US Dollars ($5,000,000 USD)
- ❌ $5M (too informal for contracts)
- ❌ Five million dollars (no numeric)

### Percentages
- ✅ ninety-nine point nine percent (99.9%) or 99.9%
- ✅ twenty-five percent (25%)

---

## Cross-Reference Standards

### Section References
- ✅ "as defined in Section 8.3"
- ✅ "pursuant to the DPA incorporated herein by reference"
- ❌ "as mentioned above"
- ❌ "see other section"

### External Document References
- ✅ "available at halogate.io/legal/subprocessors"
- ✅ "Standard Contractual Clauses (SCCs) as published by the European Commission"
- ❌ "on our website" (too vague)

---

## Contact Information Standards

### Legal Contacts
```
For legal inquiries: legal@halogate.io
For data protection inquiries: privacy@halogate.io
For security incidents: security@halogate.io
```

### Notice Requirements
**Formal Contracts:** Specify physical address and multiple delivery methods:
```
Notices shall be delivered via: (a) certified mail to [address]; (b) email
to [email] with confirmation; or (c) overnight courier.
```

---

## Signature Block Standards

### Electronic Signatures
**Always include language accepting electronic signatures:**
```
This Agreement may be executed in counterparts and via electronic signature,
each of which shall constitute an original and all of which shall constitute
one instrument.
```

### Signature Fields
**B2B Contracts:**
```
COMPANY NAME (Provider/Customer)

By: _________________________
Name: _______________________
Title: ______________________
Date: _______________________
```

**With Authority Representation:**
Add: "The undersigned represents that they have authority to bind [Company] to this Agreement."

---

## Versioning and Change Management

### Version Numbers
- **Format:** Major.Minor.Patch (e.g., 2.1.3)
- **Major:** Substantive legal changes requiring re-signature
- **Minor:** Clarifications, corrections, non-material updates
- **Patch:** Typos, formatting fixes

### Last Updated Dates
- **Always include:** "Last Updated: [Month Day, Year]"
- **Always include:** Version number with last updated date
- **Changelog:** Maintain for major/minor changes

**Example:**
```
Terms of Service v2.1
Last Updated: December 15, 2025
Changelog: Added Section 12 (Dispute Resolution); Modified Section 7.3 (Liability Caps)
```

---

## Jurisdiction and Governing Law

### Halogate Standard
**Default Jurisdiction:** State of Texas, USA

**Standard Language:**
```
This Agreement shall be governed by the laws of the State of Texas, without
regard to its conflict of laws principles. Exclusive jurisdiction in Dallas
County, Texas.
```

**Exception for GDPR Contracts:**
```
This Agreement shall be governed by the laws of the State of Texas, except
to the extent that GDPR or UK GDPR requires application of EU/UK law. For
EU data subjects, courts of the Controller's member state shall have
jurisdiction.
```

---

## Compliance with Accessibility Standards

### Document Accessibility (WCAG 2.1 AA)
- ✅ Logical heading hierarchy (H1 → H2 → H3)
- ✅ Sufficient color contrast for text
- ✅ Alt text for any images/icons
- ✅ Keyboard-navigable accordions/tabs
- ✅ Screen reader compatible formatting

---

## Review and Approval Process

### Document Review Checklist
Before publishing any legal document:

**Technical Review:**
- [ ] All defined terms used consistently
- [ ] Cross-references accurate
- [ ] Version number and date updated
- [ ] Contact information current
- [ ] Formatting consistent with style guide

**Legal Review:**
- [ ] Jurisdiction and governing law appropriate
- [ ] Liability caps reasonable for tier/industry
- [ ] Warranties balanced (not over-promising or over-disclaiming)
- [ ] Regulatory compliance requirements met
- [ ] No inadvertent admissions or weaknesses

**Business Review:**
- [ ] Terms align with pricing and service model
- [ ] Operational commitments achievable
- [ ] Support/SLA terms match actual capabilities
- [ ] Partner/reseller terms competitive

---

## Change Log

| Version | Date       | Changes                                          |
|---------|------------|--------------------------------------------------|
| 1.0     | 2026-01-07 | Initial style guide creation                     |

---

## Questions or Exceptions

For style guide questions or proposed exceptions, contact: **legal@halogate.io**

All exceptions to this style guide must be documented with business justification and approved by General Counsel or designated legal authority.
