/**
 * Seed SOC 2 / ISO 27001 policy documents into Halogate Enterprise (org_profile_id = '1')
 *
 * Inserts 5 signed policy documents that were not yet in the DB:
 *   POL-007  Change Management Policy         (signed 2026-01-10)
 *   POL-008  Business Continuity Policy        (signed 2026-01-10)
 *   POL-010  Human Resources Security Policy   (signed 2026-01-30)
 *   POL-013  Cryptography Policy               (signed 2026-01-30)
 *   CoC-001  Code of Conduct                   (signed 2026-01-30)
 *
 * The SOC 2 System Description already exists (31 KB, published) — skipped.
 * Run: node node_modules/tsx/dist/cli.mjs scripts/seed-soc2-policies.ts
 */

import { db } from "../server/db";
import { sql } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";

const ORG_ID = "1"; // Halogate Enterprise
const WORKSHOP_DATE = "2026-03-04"; // last reviewed at risk workshop

// ── Helper ─────────────────────────────────────────────────────────────────

function readPolicy(filename: string): string {
  return fs.readFileSync(path.join(process.cwd(), "policies", filename), "utf8");
}

// ── Code of Conduct content ────────────────────────────────────────────────

const CODE_OF_CONDUCT = `# Code of Conduct

**Document ID:** CoC-001
**Version:** 1.0
**Effective Date:** January 30, 2026
**Owner:** Founder/CEO
**Classification:** Internal
**Review Cycle:** Annual

---

## 1. Purpose

This Code of Conduct establishes the ethical standards and professional expectations for all individuals at Halogate. Our mission is to help organizations manage privacy and compliance responsibly — and that mission requires us to hold ourselves to the same high standards we build into our platform.

## 2. Scope

This Code applies to:
- All employees
- Independent contractors and consultants
- Advisors and board members
- Any person acting on behalf of Halogate

## 3. Core Values

### 3.1 Integrity
We act with honesty and transparency in all our dealings — with customers, partners, regulators, and each other. We do not misrepresent our capabilities, qualifications, or financial position.

### 3.2 Customer Trust
Our customers entrust us with their most sensitive compliance and privacy data. We treat that data with the utmost care. We never access customer data without authorization. We never use customer data for purposes beyond providing the contracted service.

### 3.3 Privacy as a Right
We believe privacy is a fundamental right. Every decision we make — in product design, in data handling, in our own operations — reflects that belief.

### 3.4 Accountability
We take responsibility for our actions and their consequences. When we make mistakes, we acknowledge them, learn from them, and make them right.

## 4. Professional Conduct

### 4.1 Respect in the Workplace
All team members must:
- Treat colleagues, customers, and partners with dignity and respect
- Maintain a harassment-free, inclusive environment
- Raise concerns without fear of retaliation
- Support diversity of thought, background, and experience

### 4.2 Conflicts of Interest
Team members must disclose any actual or potential conflict of interest to the Founder/CEO, including:
- Financial interests in competitors or customers
- Outside employment or consulting that may compete
- Personal relationships with vendors or customers influencing business decisions
- Board membership or advisory roles at other companies

Disclosure does not automatically constitute a conflict — it allows us to manage it properly.

### 4.3 Gifts and Entertainment
- Do not accept gifts valued over $50 from customers, vendors, or partners without CEO approval
- Do not offer gifts, payments, or entertainment intended to improperly influence a business decision
- All entertainment must be reasonable, customary, and documented

### 4.4 Confidentiality
Team members must:
- Protect all non-public information about Halogate, its customers, and its technology
- Not disclose confidential information to unauthorized parties
- Not use confidential information for personal gain
- Comply with confidentiality obligations that survive termination of engagement

## 5. Data Handling and Privacy

### 5.1 Customer Data
- Access customer data only when required to perform your job
- Log all access to sensitive customer data
- Report any unauthorized access or suspected breach immediately
- Never copy customer data to personal devices or unapproved storage

### 5.2 Employee Data
- Employee personal data is processed only as required for employment purposes
- Access to HR data is restricted to authorized personnel
- Employee data is subject to all data protection policies (POL-004)

### 5.3 Intellectual Property
- Halogate's source code, designs, models, and documentation are confidential
- Do not contribute proprietary Halogate code to public repositories
- Respect third-party intellectual property rights and open-source licenses

## 6. Legal and Regulatory Compliance

Team members must:
- Comply with all applicable laws and regulations in jurisdictions where we operate
- Never engage in bribery, corruption, or improper payments
- Never engage in insider trading using material non-public information
- Cooperate fully with any lawful regulatory investigation
- Report suspected illegal activity to the Founder/CEO immediately

## 7. Security Responsibilities

Every team member is a security stakeholder:
- Follow all information security policies (POL-001 through POL-015)
- Complete annual security awareness training
- Report phishing, suspicious emails, and social engineering attempts
- Report lost or stolen devices within 2 hours
- Never share credentials or bypass MFA

## 8. Responsible Use of AI and Automation

Given our AI-assisted platform:
- Do not use AI tools to generate or process customer PII without authorization
- Validate AI-generated compliance outputs before presenting them to customers
- Do not input proprietary Halogate code into external AI tools without approval
- Document AI assistance in deliverables where material

## 9. Speaking Up

### 9.1 Reporting Violations
Report suspected violations of this Code to:
- **Direct report:** Founder/CEO
- **Email:** support@halogate.io
- **Anonymous:** Via HR reporting channel (if established)

Reports will be treated with appropriate confidentiality.

### 9.2 Non-Retaliation
Halogate strictly prohibits retaliation against anyone who:
- Reports a suspected violation in good faith
- Participates in an investigation
- Refuses to participate in conduct that violates this Code

### 9.3 Investigation Process
All reports are reviewed and investigated promptly. Findings are documented. Appropriate disciplinary action is taken when violations are confirmed.

## 10. Acknowledgment

All team members are required to:
- Read and understand this Code of Conduct annually
- Sign an acknowledgment confirming compliance
- Complete any required training associated with Code updates
- Raise questions before acting if uncertain whether an action is appropriate

## 11. Related Documents

- Information Security Policy (POL-001)
- Acceptable Use Policy (POL-002)
- Data Protection Policy (POL-004)
- Human Resources Security Policy (POL-010)

---

**Approval:**

| Role | Name | Date |
|------|------|------|
| Founder/CEO | GEOFFREY MADU JR. | 1/30/2026 |

## Contact

For questions about this Code:
- **Policy Owner:** Founder/CEO
- **Email:** support@halogate.io
- **Location:** Dallas, Texas 75228
- **Governing Law:** State of Texas, USA

---

*Document Control: Reviewed and adopted as part of Halogate's SOC 2 Type I compliance program.*
`;

// ── Policy manifest ────────────────────────────────────────────────────────

interface PolicyRecord {
  docId: string;
  title: string;
  type: string;
  category: string;
  frameworks: string[];
  content: string;
  approvedAt: string;
  publishedAt: string;
  owner: string;
  description: string;
}

const POLICIES: PolicyRecord[] = [
  {
    docId: "POL-007",
    title: "Change Management Policy",
    type: "change_management",
    category: "Operations",
    frameworks: ["SOC 2", "ISO 27001", "NIST CSF"],
    content: readPolicy("07-change-management-policy.md"),
    approvedAt: "2026-01-10T00:00:00.000Z",
    publishedAt: "2026-01-10T00:00:00.000Z",
    owner: "Founder/CEO",
    description: "Establishes procedures for managing changes to systems, applications, and infrastructure to minimise disruption and maintain security.",
  },
  {
    docId: "POL-008",
    title: "Business Continuity Policy",
    type: "business_continuity",
    category: "Operations",
    frameworks: ["SOC 2", "ISO 27001", "NIST CSF"],
    content: readPolicy("08-business-continuity-policy.md"),
    approvedAt: "2026-01-10T00:00:00.000Z",
    publishedAt: "2026-01-10T00:00:00.000Z",
    owner: "Founder/CEO",
    description: "Establishes requirements for maintaining business operations during disruptive events and ensuring rapid recovery of critical services.",
  },
  {
    docId: "POL-010",
    title: "Human Resources Security Policy",
    type: "hr_security",
    category: "Human Resources",
    frameworks: ["SOC 2", "ISO 27001"],
    content: readPolicy("10-human-resources-security-policy.md"),
    approvedAt: "2026-01-30T00:00:00.000Z",
    publishedAt: "2026-01-30T00:00:00.000Z",
    owner: "Founder/CEO",
    description: "Establishes security requirements throughout the employee lifecycle — hiring, onboarding, ongoing training, and offboarding.",
  },
  {
    docId: "POL-013",
    title: "Cryptography Policy",
    type: "cryptography",
    category: "Security",
    frameworks: ["SOC 2", "ISO 27001", "GDPR", "NIST CSF"],
    content: readPolicy("13-cryptography-policy.md"),
    approvedAt: "2026-01-30T00:00:00.000Z",
    publishedAt: "2026-01-30T00:00:00.000Z",
    owner: "Founder/CEO",
    description: "Establishes requirements for cryptographic controls to protect the confidentiality, integrity, and authenticity of Halogate and customer data.",
  },
  {
    docId: "CoC-001",
    title: "Code of Conduct",
    type: "code_of_conduct",
    category: "Governance",
    frameworks: ["SOC 2", "ISO 27001"],
    content: CODE_OF_CONDUCT,
    approvedAt: "2026-01-30T00:00:00.000Z",
    publishedAt: "2026-01-30T00:00:00.000Z",
    owner: "Founder/CEO",
    description: "Establishes ethical standards and professional expectations for all individuals at Halogate.",
  },
];

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("=== Halogate — Seed SOC 2 Policy Documents ===\n");

  let inserted = 0;
  let skipped = 0;

  for (const p of POLICIES) {
    // Check for existing entry (unique on orgProfileId + title + version)
    const existing = await db.execute(
      sql`SELECT id FROM policies WHERE org_profile_id = ${ORG_ID} AND title = ${p.title} AND version = '1.0'`
    );

    if (existing.rows.length > 0) {
      console.log(`  ↷ SKIP  ${p.docId}  "${p.title}" — already present`);
      skipped++;
      continue;
    }

    await db.execute(sql`
      INSERT INTO policies (
        org_profile_id, title, type, content, version, status, category,
        frameworks, owner, description,
        published_at, approved_at,
        next_review_date, review_frequency_months,
        last_reviewed_at,
        created_at, updated_at
      ) VALUES (
        ${ORG_ID},
        ${p.title},
        ${p.type},
        ${p.content},
        '1.0',
        'published',
        ${p.category},
        ARRAY[${sql.raw(p.frameworks.map(f => `'${f}'`).join(","))}],
        ${p.owner},
        ${p.description},
        ${p.publishedAt}::timestamptz,
        ${p.approvedAt}::timestamptz,
        '2027-01-30T00:00:00.000Z'::timestamptz,
        12,
        ${WORKSHOP_DATE}::timestamptz,
        NOW(),
        NOW()
      )
    `);

    console.log(`  ✓ INSERT ${p.docId}  "${p.title}"`);
    inserted++;
  }

  console.log(`\nDone — ${inserted} inserted, ${skipped} skipped.`);
  process.exit(0);
}

main().catch((e) => {
  console.error("Error:", e.message);
  process.exit(1);
});
