# Demo Environment Provisioning Specification

## Self-Serve Sandbox Creation for Partner Demos

**Version:** 1.0
**For:** Engineering Implementation
**Status:** Ready for Development

---

## Overview

Enable partners to provision self-serve demo environments (sandbox tenants) for prospect demonstrations. Includes sample data population, access credentials, reset functionality, and demo-specific features.

---

## Demo Environment Requirements

### Demo Tenant Characteristics

**1. Isolated Sandbox:**

- Completely separate from production tenants
- No real customer data
- Cannot interact with production systems
- Clearly labeled as "DEMO" in UI

**2. Pre-Populated Data:**

- Sample compliance program (50% complete)
- Realistic company profile (crypto exchange example)
- Sample policies, controls, and evidence
- Mock users with different roles
- Sample audit findings and remediation plans

**3. Demo-Specific Features:**

- "Fast-forward" button (simulate 90 days of activity)
- Reset functionality (restore to initial state)
- Demo watermark in UI ("DEMO ENVIRONMENT")
- 6-month expiration (auto-delete or prompt renewal)

**4. Access Control:**

- Partner can access as admin
- Partner can create demo user accounts
- Demo credentials shared with prospects
- No billing/payment required

---

## Demo Environment Architecture

### Database Schema

```typescript
// Extend orgProfiles table
export const orgProfiles = pgTable("org_profiles", {
  // ... existing fields ...

  // Demo-specific fields
  isDemo: boolean("is_demo").default(false),
  demoExpiresAt: timestamp("demo_expires_at"),
  demoResetCount: integer("demo_reset_count").default(0),
  demoLastResetAt: timestamp("demo_last_reset_at"),
  demoOwnerPartnerId: varchar("demo_owner_partner_id").references(() => resellerPartners.id),
  demoScenario: demoScenarioEnum("demo_scenario"), // crypto_exchange, defi_protocol, nft_marketplace
});

// Demo Scenario Enum
export const demoScenarioEnum = pgEnum("demo_scenario", [
  "crypto_exchange",
  "defi_protocol",
  "stablecoin_issuer",
  "nft_marketplace",
  "dao_treasury",
  "crypto_custodian",
]);
```

---

## Demo Scenario Templates

### Scenario #1: Crypto Exchange (Default)

**Company Profile:**

```typescript
{
  name: "CryptoVault Exchange (Demo)",
  domain: "cryptovault-demo.example.com",
  industry: "Cryptocurrency Exchange",
  companySize: "50-200 employees",
  headquarters: "Malta (EU)",
  foundedYear: 2020,
  description: "Digital asset exchange offering spot trading, derivatives, and custody services.",
}
```

**Frameworks Enabled:**

- MiCA (EU Markets in Crypto-Assets)
- DORA (Digital Operational Resilience Act)
- GDPR (EU Data Protection)
- Travel Rule (FATF Recommendation 16)
- SOC 2 Type II

**Compliance Progress:**

- Overall: 52% complete
- MiCA: 45% complete
- DORA: 60% complete
- GDPR: 55% complete
- SOC 2: 48% complete

**Sample Users (5):**

1. Alex Rivera - Chief Compliance Officer (admin role)
2. Sarah Chen - Privacy Officer (DPO role)
3. Mike Johnson - Security Engineer (security_architect role)
4. Emma Lopez - Compliance Analyst (compliance_officer role)
5. Demo User - External Auditor (auditor role, read-only)

**Sample Policies (12):**

- Privacy Policy
- Terms of Service
- AML/KYC Policy
- Data Retention Policy
- Incident Response Policy
- Access Control Policy
- Business Continuity Plan
- Crypto Asset Custody Policy
- Travel Rule Compliance Procedure
- MiCA White Paper
- GDPR Data Processing Agreement
- Employee Code of Conduct

**Sample Controls (140 implemented, 120 pending):**

- SOC 2 controls: 95/140 (68%)
- GDPR controls: 45/82 (55%)
- MiCA controls: 38/95 (40%)
- DORA ICT controls: 52/78 (67%)

**Sample Evidence (85 items):**

- Policy PDFs (12)
- Penetration test reports (3)
- Vulnerability scan results (4)
- Access review logs (6)
- Training completion certificates (15)
- Vendor assessment reports (8)
- Incident response test results (2)
- Backup restoration test logs (4)
- Change management logs (12)
- Network diagrams (3)
- System architecture docs (5)
- Employee background check confirmations (11)

**Sample DSARs (8):**

- 3 completed (access requests)
- 2 in progress (erasure requests)
- 3 pending (portability requests)

**Sample Incidents (4):**

- 1 P1 Critical (resolved): Unauthorized access attempt - 2023-08-15
- 2 P2 High (resolved): Phishing email campaign - 2023-09-22
- 1 P3 Medium (in progress): Failed backup job - 2023-12-10

**Sample Audit Findings (6):**

- 2 high severity (remediated)
- 3 medium severity (in progress)
- 1 low severity (accepted risk)

---

### Scenario #2: DeFi Protocol

**Company Profile:**

```typescript
{
  name: "DeFiYield Protocol (Demo)",
  domain: "defiyield-demo.example.com",
  industry: "Decentralized Finance (DeFi)",
  companySize: "10-50 employees",
  headquarters: "Switzerland",
  foundedYear: 2021,
  description: "Decentralized lending protocol with $500M TVL across Ethereum and Polygon.",
}
```

**Frameworks Enabled:**

- DORA (ICT Risk Management)
- GDPR (Privacy Compliance)
- SOC 2 Type II (Security Certification)
- Smart Contract Security Standards

**Focus Areas:**

- Smart contract risk management
- Oracle security
- DAO governance compliance
- On-chain data privacy (crypto-shredding)

---

### Scenario #3: Stablecoin Issuer

**Company Profile:**

```typescript
{
  name: "StableCore (Demo)",
  domain: "stablecore-demo.example.com",
  industry: "Stablecoin Issuer",
  companySize: "100-500 employees",
  headquarters: "Ireland",
  foundedYear: 2022,
  description: "Euro-backed stablecoin issuer with €2B in circulation.",
}
```

**Frameworks Enabled:**

- MiCA (Asset-Referenced Token requirements)
- DORA (Operational Resilience)
- GDPR (Privacy Compliance)
- E-Money Directive (EU)
- SOC 2 Type II

**Focus Areas:**

- Reserve attestation
- MiCA white paper compliance
- Crypto-shredding for GDPR
- AML/KYC for large holders

---

## Demo Environment Provisioning Flow

### Partner Initiates Demo Creation

**Partner Portal: "Demo Environments" Page**

**UI:**

```
[Create New Demo Environment] button

Existing Demo Environments:
┌─────────────────────────────────────────────────────┐
│ CryptoVault Exchange Demo                           │
│ Created: Jan 15, 2026                               │
│ Scenario: Crypto Exchange                           │
│ Expires: Jul 15, 2026 (175 days remaining)          │
│ Last Reset: Jan 20, 2026                            │
│                                                      │
│ [Access Demo] [Reset Demo] [Share Access]           │
└─────────────────────────────────────────────────────┘
```

**Click "Create New Demo Environment":**

**Modal:**

```
Create Demo Environment

Choose Scenario:
○ Crypto Exchange (MiCA, DORA, SOC 2) [Recommended]
○ DeFi Protocol (DORA, Smart Contract Security)
○ Stablecoin Issuer (MiCA, E-Money Directive)
○ NFT Marketplace (SOC 2, GDPR, Content Moderation)
○ DAO Treasury (DAO Governance, Multi-Sig Controls)
○ Crypto Custodian (DORA, Custody Controls, BCP)

Demo Name: [CryptoVault Exchange Demo]
Expiration: [6 months] (renewable)

[Create Demo] [Cancel]
```

---

### Backend: Provision Demo Tenant

```typescript
async function provisionDemoEnvironment(
  partnerId: string,
  scenario: DemoScenario,
  demoName: string,
): Promise<string> {
  // 1. Create demo tenant (org_profile)
  const demoTenant = await db.insert(orgProfiles).values({
    id: nanoid(),
    name: demoName,
    domain: `${nanoid(8)}-demo.halogate.io`,
    subscriptionTier: "professional", // Give demo Professional tier features
    isDemo: true,
    demoExpiresAt: addMonths(new Date(), 6),
    demoOwnerPartnerId: partnerId,
    demoScenario: scenario,
    createdAt: new Date(),
  });

  // 2. Seed sample data based on scenario
  await seedDemoData(demoTenant.id, scenario);

  // 3. Create demo users (5 users with different roles)
  await createDemoUsers(demoTenant.id, scenario);

  // 4. Return demo tenant ID
  return demoTenant.id;
}
```

---

### Seed Demo Data Function

```typescript
async function seedDemoData(orgProfileId: string, scenario: DemoScenario): Promise<void> {
  // Get scenario template
  const template = getDemoScenarioTemplate(scenario);

  // 1. Create company profile
  await db
    .update(orgProfiles)
    .set({
      industry: template.industry,
      companySize: template.companySize,
      headquarters: template.headquarters,
    })
    .where(eq(orgProfiles.id, orgProfileId));

  // 2. Enable frameworks
  for (const framework of template.frameworks) {
    await db.insert(enabledFrameworks).values({
      id: nanoid(),
      orgProfileId,
      frameworkId: framework.id,
      enabledAt: new Date(),
    });
  }

  // 3. Create policies
  for (const policy of template.policies) {
    await db.insert(policyDocuments).values({
      id: nanoid(),
      orgProfileId,
      policyType: policy.type,
      title: policy.title,
      content: policy.content,
      version: "1.0",
      status: "approved",
      approvedAt: subDays(new Date(), 30), // Approved 30 days ago
      createdAt: subDays(new Date(), 60),
    });
  }

  // 4. Create controls (mix of implemented and pending)
  for (const control of template.controls) {
    await db.insert(enterpriseControls).values({
      id: nanoid(),
      orgProfileId,
      controlId: control.id,
      controlName: control.name,
      frameworkId: control.frameworkId,
      implementationStatus: control.status, // "implemented", "in_progress", "not_started"
      lastTestedDate: control.status === "implemented" ? subDays(new Date(), 45) : null,
      nextTestDueDate: control.status === "implemented" ? addDays(new Date(), 45) : null,
      createdAt: new Date(),
    });
  }

  // 5. Upload evidence
  for (const evidence of template.evidence) {
    await db.insert(evidenceLibrary).values({
      id: nanoid(),
      orgProfileId,
      evidenceName: evidence.name,
      evidenceType: evidence.type,
      fileUrl: evidence.url, // Sample file from CDN
      controlIds: evidence.controlIds,
      uploadedAt: subDays(new Date(), evidence.daysAgo),
      createdAt: new Date(),
    });
  }

  // 6. Create sample DSARs
  for (const dsar of template.dsars) {
    await db.insert(dsarRequests).values({
      id: nanoid(),
      orgProfileId,
      requestType: dsar.type,
      requesterName: dsar.requesterName,
      requesterEmail: dsar.requesterEmail,
      status: dsar.status,
      receivedDate: subDays(new Date(), dsar.daysAgo),
      dueDate: addDays(subDays(new Date(), dsar.daysAgo), dsar.type === "access" ? 30 : 45),
      completedAt: dsar.status === "completed" ? subDays(new Date(), 5) : null,
      createdAt: new Date(),
    });
  }

  // 7. Create sample incidents
  for (const incident of template.incidents) {
    await db.insert(incidents).values({
      id: nanoid(),
      orgProfileId,
      incidentTitle: incident.title,
      severity: incident.severity,
      status: incident.status,
      detectedAt: subDays(new Date(), incident.daysAgo),
      resolvedAt: incident.status === "resolved" ? subDays(new Date(), incident.daysAgo - 3) : null,
      createdAt: new Date(),
    });
  }

  // 8. Create sample audit findings
  for (const finding of template.auditFindings) {
    await db.insert(auditFindings).values({
      id: nanoid(),
      orgProfileId,
      findingTitle: finding.title,
      severity: finding.severity,
      status: finding.status,
      identifiedDate: subDays(new Date(), finding.daysAgo),
      remediatedAt: finding.status === "remediated" ? subDays(new Date(), 10) : null,
      createdAt: new Date(),
    });
  }

  console.log(`Demo data seeded for ${scenario} scenario`);
}
```

---

## Demo Environment Features

### Feature #1: Fast-Forward Simulation

**Purpose:** Simulate 90 days of compliance activity instantly

**Button in Demo:** [Fast-Forward 90 Days]

**Actions:**

- Advance all date fields by 90 days
- Mark 10 pending controls as "implemented"
- Add 5 new evidence items
- Complete 2 DSARs
- Resolve 1 incident
- Remediate 1 audit finding
- Generate compliance reports showing improvement

**Use Case:** Show prospect what their compliance program will look like after 3 months

---

### Feature #2: Reset Demo Environment

**Purpose:** Restore demo to initial state

**Button in Demo:** [Reset Demo]

**Confirmation Modal:**

```
Reset Demo Environment?

This will:
- Delete all current demo data
- Restore initial sample data
- Reset all users to default state
- Cannot be undone

[Confirm Reset] [Cancel]
```

**Actions:**

- Delete all demo tenant data
- Re-run seedDemoData() function
- Notify partner: "Demo environment reset successfully"

**Limitations:**

- Maximum 4 resets per month (prevent abuse)
- Shows warning if limit reached

---

### Feature #3: Share Demo Access

**Purpose:** Give prospects temporary access to demo

**Button in Partner Portal:** [Share Access]

**Modal:**

```
Share Demo Access

Prospect Information:
Name: [John Doe]
Email: [john.doe@prospectco.com]
Access Duration: [7 days] (max 30 days)
Role: [Viewer] (read-only)

Message (optional):
[Hi John, here's access to a Halogate demo customized for crypto exchanges. Explore at your own pace and let me know if you have questions!]

[Send Access] [Cancel]
```

**Backend:**

- Create temporary user account for prospect
- Send email with demo login credentials
- Access expires after duration
- Track prospect activity (pages viewed, time spent)

**Email to Prospect:**

```
Subject: [Partner Company] invited you to explore Halogate

Hi John,

[Partner Name] from [Partner Company] has given you access to a Halogate demo environment.

Demo URL: https://[demo-id]-demo.halogate.io
Username: john.doe@prospectco.com
Password: [Auto-generated]

Access expires in 7 days.

Questions? Contact [Partner Name] at [partner email].

Explore Halogate: [Login Link]
```

---

### Feature #4: Demo Watermark

**Purpose:** Clearly identify demo environment

**UI Display:**

- Fixed banner at top of demo: "🟡 DEMO ENVIRONMENT - Data is simulated"
- Footer: "Powered by Halogate | Demo created by [Partner Company]"
- All reports include "DEMO" watermark

---

### Feature #5: Demo Analytics (Partner View)

**Purpose:** Track prospect engagement with demo

**Partner Portal: Demo Analytics**

**Metrics:**

- Page views (which features did they explore?)
- Time spent (total session duration)
- Features accessed (controls, policies, evidence, dashboards)
- Last accessed (when did they last log in?)
- Reports generated (did they export anything?)

**Use Case:** Partner can follow up: "I noticed you spent time exploring our MiCA module. Want to discuss how that applies to your exchange?"

---

## Demo Environment Expiration & Renewal

### Expiration Handling

**30 Days Before Expiration:**

- Email to partner: "Your demo environment expires in 30 days. Renew now?"
- Button in Partner Portal: [Renew Demo] (extends by 6 months)

**7 Days Before Expiration:**

- Email reminder: "Your demo environment expires in 7 days."

**On Expiration Date:**

- Demo becomes read-only (no edits, no resets)
- Email: "Your demo environment has expired. Renew to continue using."

**7 Days After Expiration:**

- Demo deleted permanently
- Email: "Your demo environment has been deleted. Create a new one anytime."

**Renewal:**

- Partner clicks [Renew Demo]
- Extends expiration by 6 months
- No limit on renewals

---

## Implementation Checklist

- [ ] Create database migration for demo-specific fields (`isDemo`, `demoExpiresAt`, etc.)
- [ ] Create demo scenario templates (6 scenarios)
- [ ] Build demo data seeding function (`seedDemoData`)
- [ ] Build demo user creation function
- [ ] Create "Demo Environments" page in Partner Portal
- [ ] Build demo creation modal/form
- [ ] Implement demo provisioning API endpoint
- [ ] Build demo reset functionality (with monthly limit)
- [ ] Build "Share Demo Access" feature
- [ ] Implement demo watermark in UI
- [ ] Build demo analytics tracking
- [ ] Create demo expiration email automation
- [ ] Build demo renewal flow
- [ ] Test all demo scenarios
- [ ] Document for partners in Partner Portal Guide

---

**Implementation Priority:** High (Critical for partner sales enablement)
**Estimated Development Time:** 3-4 weeks
**Assigned To:** [Engineering Team]

---

**Last Updated:** January 30, 2026
