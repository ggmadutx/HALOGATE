# Partner Onboarding Automation Specification

## Automated Workflows for New Partner Activation

**Version:** 1.0
**For:** Engineering Implementation
**Status:** Ready for Development

---

## Overview

Automate the partner onboarding process from application approval through first client submission, including welcome emails, portal access, partner code generation, demo environment setup, and onboarding checklist tracking.

---

## Onboarding Trigger: Partner Application Approved

### Event: Partner Status Changes to "approved"

```typescript
// Trigger event
interface PartnerApprovedEvent {
  partnerId: string;
  partnerCode: string; // Auto-generated (e.g., "MRKS-001")
  companyName: string;
  contactEmail: string;
  contactName: string;
  tier: "registered"; // Default starting tier
  approvedAt: Date;
  approvedBy: string; // Admin user ID
}
```

**Automation Flow:**

1. Generate unique partner code (if not already exists)
2. Create partner portal user account
3. Provision demo environment (sandbox tenant)
4. Send welcome email sequence
5. Create onboarding checklist
6. Schedule onboarding calls
7. Grant portal access

---

## Step 1: Partner Code Auto-Generation

### Logic for Partner Code Format

**Format:** `[COMPANY_ABBREVIATION]-[SEQUENTIAL_NUMBER]`

**Examples:**

- Merkle Science → `MRKS-001`
- Notabene → `NTBN-002`
- ChainSafe → `CHSF-003`

**Algorithm:**

```typescript
function generatePartnerCode(companyName: string): string {
  // Extract first 4 characters of each word (uppercase, letters only)
  const words = companyName
    .replace(/[^a-zA-Z\s]/g, "") // Remove non-letters
    .split(" ")
    .filter((w) => w.length > 0);

  const abbreviation = words
    .map((w) => w.substring(0, Math.min(4, w.length)))
    .join("")
    .substring(0, 4)
    .toUpperCase();

  // Get next sequential number for this abbreviation
  const existingCodes = await db
    .select({ partnerCode: resellerPartners.partnerCode })
    .from(resellerPartners)
    .where(sql`partner_code LIKE ${abbreviation}||'-%'`)
    .orderBy(desc(resellerPartners.partnerCode));

  let nextNumber = 1;
  if (existingCodes.length > 0) {
    const lastCode = existingCodes[0].partnerCode;
    const lastNumber = parseInt(lastCode.split("-")[1]);
    nextNumber = lastNumber + 1;
  }

  return `${abbreviation}-${String(nextNumber).padStart(3, "0")}`;
}

// Examples:
// "Merkle Science" → "MRKS-001"
// "Notabene Advisory" → "NTBN-001"
// "A&M Digital" → "AMDI-001"
```

**Storage:**

- Update `resellerPartners.partnerCode` with generated code
- Code is permanent (does not change)

---

## Step 2: Portal Access Provisioning

### Create User Account (if doesn't exist)

```typescript
// Check if user account exists for partner contact email
const existingUser = await db
  .select()
  .from(users)
  .where(eq(users.email, partner.contactEmail))
  .limit(1);

if (!existingUser) {
  // Create new user account
  await db.insert(users).values({
    id: nanoid(),
    email: partner.contactEmail,
    name: partner.contactName,
    role: "reseller", // Partner role
    status: "invited",
    invitedAt: new Date(),
    createdAt: new Date(),
  });

  // Send password setup email
  const resetToken = generatePasswordResetToken(partner.contactEmail);
  await sendEmail({
    to: partner.contactEmail,
    subject: "Welcome to Halogate Partner Program - Set Your Password",
    template: "partner_password_setup",
    data: {
      partnerName: partner.contactName,
      companyName: partner.companyName,
      resetLink: `https://app.halogate.io/auth/reset-password?token=${resetToken}`,
    },
  });
}

// Link user to partner record
await db
  .update(resellerPartners)
  .set({ userId: existingUser.id })
  .where(eq(resellerPartners.id, partner.id));
```

**Portal Access:**

- Partner logs in with email/password
- Role: `reseller` grants access to Partner Portal (`/partners/*`)
- Dashboard defaults to Partner Portal landing page

---

## Step 3: Demo Environment Provisioning

### Create Sandbox Tenant for Partner Demos

```typescript
// Create demo tenant for partner
const demoTenant = await db.insert(orgProfiles).values({
  id: nanoid(),
  name: `${partner.companyName} - Demo Environment`,
  domain: `${partner.partnerCode.toLowerCase()}-demo.halogate.io`,
  subscriptionTier: "professional", // Give partners Professional tier demos
  resellerPartnerId: partner.id,
  provisionedViaReseller: true,
  isDemo: true, // Mark as demo environment
  demoExpiresAt: addMonths(new Date(), 6), // 6-month expiration
  createdAt: new Date(),
});

// Populate demo data (sample clients, policies, controls, evidence)
await seedDemoData(demoTenant.id, {
  framework: "MiCA", // Default to MiCA for crypto partners
  companyType: "crypto_exchange",
  userCount: 5,
  controlsImplemented: 50, // 50% implementation
  policiesCreated: true,
  evidenceUploaded: true,
});

// Create demo admin user for partner
await db.insert(users).values({
  id: nanoid(),
  email: `demo+${partner.partnerCode.toLowerCase()}@halogate.io`,
  name: "Demo Admin",
  role: "admin",
  orgProfileId: demoTenant.id,
  createdAt: new Date(),
});
```

**Demo Environment Features:**

- Pre-populated with sample compliance data
- Partner can use for prospect demos
- Resets monthly (data cleared, repopulated)
- 6-month expiration (renewable)

**Partner Access:**

- Demo credentials provided in welcome email
- Partner Portal shows "Demo Environment" card with login link
- Partner can impersonate demo admin to show prospects

---

## Step 4: Welcome Email Sequence

### Email #1: Welcome Email (Immediate)

**Sent:** Within 5 minutes of approval

**Subject:** Welcome to the Halogate Partner Program!

**Body:**

```
Hi [Partner Name],

Welcome to the Halogate Partner Program! We're excited to have [Company Name] as a partner.

Your partner account is now active. Here's what you need to know:

**Your Partner Details:**
- Partner Code: [PARTNER_CODE]
- Tier: Registered (starting tier)
- Partner Portal: https://app.halogate.io/partners/portal

**Next Steps:**
1. Set your password: [Password Setup Link]
2. Complete your profile in the Partner Portal
3. Access your demo environment: [Demo Link]
4. Schedule your onboarding call: [Calendly Link]
5. Complete Platform Foundations training (90 min)

**Demo Environment:**
We've created a fully-populated demo environment for you to use with prospects:
- Demo URL: https://[partner-code]-demo.halogate.io
- Username: demo+[partner-code]@halogate.io
- Password: [Auto-generated, shown in portal]

**Training & Resources:**
- Partner Portal Guide: [Link]
- Sales Deck: [Download Link]
- Battle Cards: [Download Link]

**Questions?**
Reply to this email or contact your Partner Success Manager.

Let's build great things together!

Best regards,
Halogate Partner Success Team
```

---

### Email #2: Training Reminder (Day 3)

**Sent:** 3 days after approval (if training not started)

**Subject:** Complete your partner training - unlock Silver tier

**Body:**

```
Hi [Partner Name],

You're now 3 days into your Halogate partnership!

To advance to Silver tier (25% partner discount + higher commissions), you'll need to complete 3 basic training modules:

1. Platform Foundations (90 min) ✅ Start now
2. Compliance Frameworks Primer (60 min)
3. Use Case Demo Scripts (45 min)

Total time: ~3 hours

Start Training: [Link to Partner Portal Training]

Already completed? Great! Check your progress in the Partner Portal.

Questions?
training@halogate.io

Thanks,
Halogate Partner Team
```

---

### Email #3: First Client Submission Reminder (Day 7)

**Sent:** 7 days after approval (if no clients submitted)

**Subject:** Ready to submit your first client?

**Body:**

```
Hi [Partner Name],

You've been a partner for a week now. Ready to submit your first Halogate client?

**How it works:**
1. Go to Partner Portal → Clients → Submit New Client
2. Fill in client details (company name, contact, tier)
3. We review and approve within 1-2 business days
4. Client gets onboarded, you earn commission

**Commission Example:**
- Client signs for Professional tier: $2,999/month ($35,988/year)
- Your commission (Registered tier): 5% bounty + 1% residual
- Year 1: $1,799 bounty + $360/year residual
- Total: $2,159 first year

Submit First Client: [Link to submission form]

Questions?
partners@halogate.io

Thanks,
Halogate Partner Team
```

---

### Email #4: Onboarding Call Reminder (Day 1 before call)

**Sent:** 24 hours before scheduled onboarding call

**Subject:** Reminder: Your Halogate onboarding call tomorrow

**Body:**

```
Hi [Partner Name],

This is a reminder about your Halogate partner onboarding call:

Date: [Date]
Time: [Time] [Timezone]
Duration: 60 minutes
Join Link: [Zoom/Meet Link]

**Agenda:**
- Partner Portal walkthrough (15 min)
- Demo environment training (20 min)
- Sales process and deal flow (15 min)
- Q&A (10 min)

**Come Prepared:**
- Have your Partner Portal login ready
- Think about your first 2-3 target clients
- Questions about the partner program

See you tomorrow!

Best regards,
Halogate Partner Success Team
```

---

## Step 5: Onboarding Checklist Creation

### Populate Partner Onboarding Checklist

```typescript
interface PartnerOnboardingTask {
  id: string;
  partnerId: string;
  taskTitle: string;
  taskDescription: string;
  status: "pending" | "in_progress" | "completed";
  dueDate?: Date;
  completedAt?: Date;
  priority: "high" | "medium" | "low";
  category: "setup" | "training" | "sales" | "admin";
}

const onboardingTasks: Omit<PartnerOnboardingTask, "id" | "partnerId">[] = [
  // Setup Tasks (Week 1)
  {
    taskTitle: "Set your password",
    taskDescription: "Create a secure password for your Partner Portal account.",
    status: "pending",
    priority: "high",
    category: "setup",
    dueDate: addDays(new Date(), 1),
  },
  {
    taskTitle: "Complete partner profile",
    taskDescription:
      "Fill in company details, logo, contact information in Partner Portal settings.",
    status: "pending",
    priority: "high",
    category: "setup",
    dueDate: addDays(new Date(), 3),
  },
  {
    taskTitle: "Access demo environment",
    taskDescription: "Log into your demo environment and familiarize yourself with the platform.",
    status: "pending",
    priority: "high",
    category: "setup",
    dueDate: addDays(new Date(), 3),
  },

  // Training Tasks (Week 1-2)
  {
    taskTitle: "Complete Platform Foundations training",
    taskDescription: "90-minute self-paced training covering platform navigation and key features.",
    status: "pending",
    priority: "high",
    category: "training",
    dueDate: addDays(new Date(), 7),
  },
  {
    taskTitle: "Complete Compliance Frameworks Primer",
    taskDescription: "60-minute training on GDPR, SOC 2, MiCA, DORA, and Travel Rule.",
    status: "pending",
    priority: "medium",
    category: "training",
    dueDate: addDays(new Date(), 14),
  },
  {
    taskTitle: "Complete Use Case Demo Scripts training",
    taskDescription:
      "45-minute training on delivering demos to crypto exchanges, DeFi, and stablecoins.",
    status: "pending",
    priority: "medium",
    category: "training",
    dueDate: addDays(new Date(), 14),
  },

  // Sales Tasks (Week 2-4)
  {
    taskTitle: "Download sales materials",
    taskDescription:
      "Access partner sales deck, battle cards, and ROI calculator from Partner Resources.",
    status: "pending",
    priority: "medium",
    category: "sales",
    dueDate: addDays(new Date(), 7),
  },
  {
    taskTitle: "Submit your first client",
    taskDescription: "Identify a target client and submit them via Partner Portal for approval.",
    status: "pending",
    priority: "high",
    category: "sales",
    dueDate: addDays(new Date(), 30),
  },
  {
    taskTitle: "Conduct first demo",
    taskDescription: "Use demo environment to deliver your first Halogate demo to a prospect.",
    status: "pending",
    priority: "medium",
    category: "sales",
    dueDate: addDays(new Date(), 30),
  },

  // Admin Tasks
  {
    taskTitle: "Review partner agreement",
    taskDescription: "Read and acknowledge the Halogate Partner Agreement in Legal Documents.",
    status: "pending",
    priority: "high",
    category: "admin",
    dueDate: addDays(new Date(), 7),
  },
];

// Create checklist tasks in database
for (const task of onboardingTasks) {
  await db.insert(partnerOnboardingTasks).values({
    id: nanoid(),
    partnerId: partner.id,
    ...task,
    createdAt: new Date(),
  });
}
```

**Partner Portal Display:**

- Onboarding Checklist widget on Partner Portal dashboard
- Progress bar: "8/10 tasks completed (80%)"
- Next up: "Complete Compliance Frameworks Primer"
- Click task to mark as complete or view details

---

## Step 6: Schedule Onboarding Calls

### Auto-Schedule Kickoff Call

**Options:**

1. **Calendly Integration:**
   - Send partner Calendly link for self-scheduling
   - Calendly: "Book Your Partner Onboarding Call"
   - 60-minute slots available within next 2 weeks

2. **Auto-Schedule (if using internal calendar):**
   - Assign partner to Partner Success Manager (round-robin)
   - Auto-create calendar event 5-7 days out
   - Send calendar invite to partner + PSM

**Onboarding Call Agenda (60 min):**

1. Welcome & Introductions (5 min)
2. Partner Portal Walkthrough (15 min)
3. Demo Environment Training (20 min)
4. Sales Process & Deal Flow (10 min)
5. Q&A (10 min)

---

## Step 7: Grant Portal Access & Permissions

### Partner Role Permissions

```typescript
const partnerPermissions = {
  // Access
  canAccessPartnerPortal: true, // /partners/*
  canAccessClientPortal: false, // No direct client portal access

  // Clients
  canSubmitClients: true,
  canViewOwnClients: true,
  canViewAllClients: false, // Only their own

  // Commissions
  canViewCommissions: true,
  canViewCommissionStatements: true,
  canExportCommissionData: true,

  // MDF
  canRequestMDF: true, // If Silver+ tier
  canViewMDFBudget: true,
  canSubmitMDFRequests: true,

  // Training
  canAccessTraining: true,
  canTakeCertificationExams: true,

  // Resources
  canDownloadSalesMaterials: true,
  canAccessBattleCards: true,
  canViewPartnerGuide: true,

  // Demo Environment
  canAccessDemoEnvironment: true,
  canResetDemoEnvironment: true, // Monthly limit

  // Admin
  canManagePartnerUsers: false, // Can add team members (future)
  canViewPartnerAnalytics: true,
};
```

---

## Automation Status Tracking

### Database Table: Partner Onboarding Status

```typescript
export const partnerOnboardingStatus = pgTable("partner_onboarding_status", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id")
    .notNull()
    .references(() => resellerPartners.id),

  // Automation Steps Completed
  partnerCodeGenerated: boolean("partner_code_generated").default(false),
  portalAccessProvisioned: boolean("portal_access_provisioned").default(false),
  demoEnvironmentCreated: boolean("demo_environment_created").default(false),
  welcomeEmailSent: boolean("welcome_email_sent").default(false),
  onboardingChecklistCreated: boolean("onboarding_checklist_created").default(false),
  onboardingCallScheduled: boolean("onboarding_call_scheduled").default(false),

  // Partner Progress
  passwordSet: boolean("password_set").default(false),
  profileCompleted: boolean("profile_completed").default(false),
  trainingStarted: boolean("training_started").default(false),
  trainingCompleted: boolean("training_completed").default(false),
  firstClientSubmitted: boolean("first_client_submitted").default(false),
  firstDemoDelivered: boolean("first_demo_delivered").default(false),

  // Overall Status
  onboardingStatus: partnerOnboardingStatusEnum("onboarding_status").default("in_progress"),
  // enum: "not_started", "in_progress", "completed", "stalled"

  onboardingStartedAt: timestamp("onboarding_started_at"),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

---

## Implementation Checklist

- [ ] Create database migration for `partnerOnboardingStatus` table
- [ ] Create database migration for `partnerOnboardingTasks` table
- [ ] Build partner code generation logic
- [ ] Build portal access provisioning logic
- [ ] Build demo environment provisioning logic (seed data)
- [ ] Create welcome email templates (4 emails)
- [ ] Set up email automation (triggered by approval event)
- [ ] Build onboarding checklist widget (Partner Portal dashboard)
- [ ] Integrate Calendly or build internal scheduling
- [ ] Create partner password reset flow
- [ ] Test full onboarding flow end-to-end
- [ ] Document for partners in Partner Portal Guide

---

**Implementation Priority:** High (Critical for partner program launch)
**Estimated Development Time:** 2-3 weeks
**Assigned To:** [Engineering Team]

---

**Last Updated:** January 30, 2026
