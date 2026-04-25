# MDF Approval Workflow Specification

## Implementation Guide for Marketing Development Funds

**Version:** 1.0
**For:** Engineering Implementation
**Status:** Ready for Development

---

## Overview

This document specifies the MDF (Marketing Development Funds) request approval workflow, budget tracking, reimbursement process, and admin review interface.

---

## Database Schema Enhancements

### New Tables Required

```typescript
// MDF Requests Table (extends existing partner_mdf_budgets)
export const partnerMdfRequests = pgTable("partner_mdf_requests", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id")
    .notNull()
    .references(() => resellerPartners.id),
  partnerCode: varchar("partner_code", { length: 50 }).notNull(),

  // Request Details
  requestTitle: varchar("request_title", { length: 255 }).notNull(),
  activityCategory: mdfActivityCategoryEnum("activity_category").notNull(), // enum: event, digital, content, sales_enablement, certification
  activityDescription: text("activity_description").notNull(),
  expectedOutcomes: text("expected_outcomes"), // leads, pipeline, registrations
  requestedAmount: numeric("requested_amount", { precision: 10, scale: 2 }).notNull(),

  // Timeline
  activityStartDate: date("activity_start_date"),
  activityEndDate: date("activity_end_date"),

  // Status & Approval
  status: mdfRequestStatusEnum("status").default("submitted").notNull(), // enum: submitted, under_review, approved, rejected, completed
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id), // Halogate admin
  approvalNotes: text("approval_notes"),
  rejectionReason: text("rejection_reason"),

  // Completion & Reimbursement
  completedAt: timestamp("completed_at"),
  proofOfCompletion: jsonb("proof_of_completion").$type<{
    receipts: string[]; // file upload URLs
    eventPhotos: string[];
    campaignReports: string[];
    leadData: string[];
  }>(),
  resultsDocumentation: text("results_documentation"),
  reimbursementAmount: numeric("reimbursement_amount", { precision: 10, scale: 2 }),
  reimbursementDate: timestamp("reimbursement_date"),
  reimbursementMethod: varchar("reimbursement_method"), // wire, ach, credit

  // Supporting Documents
  supportingDocuments: jsonb("supporting_documents").$type<{
    quotes: string[];
    proposals: string[];
    contracts: string[];
  }>(),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const mdfActivityCategoryEnum = pgEnum("mdf_activity_category", [
  "event_sponsorship",
  "digital_campaigns",
  "content_marketing",
  "sales_enablement",
  "partner_certification",
  "other",
]);

export const mdfRequestStatusEnum = pgEnum("mdf_request_status", [
  "submitted", // Awaiting partner manager review
  "under_review", // Being evaluated
  "approved", // Funds allocated, partner can proceed
  "rejected", // Not approved
  "completed", // Activity finished, reimbursement processed
  "cancelled", // Partner cancelled request
]);
```

---

## User Flow: Partner Submits MDF Request

### Step 1: Navigate to MDF Page

- Partner logs into Partner Portal
- Navigates to **MDF** > **New Request**
- Checks current MDF budget allocation (displayed on page)

### Step 2: Complete MDF Request Form

**Form Fields:**

```typescript
interface MdfRequestForm {
  requestTitle: string; // "Q1 2026 Token2049 Sponsorship"
  activityCategory:
    | "event_sponsorship"
    | "digital_campaigns"
    | "content_marketing"
    | "sales_enablement"
    | "partner_certification"
    | "other";
  activityDescription: string; // Detailed description (500-2000 chars)
  expectedOutcomes: string; // "50 qualified leads, 10 demos scheduled, 5 opportunities created"
  requestedAmount: number; // Dollar amount
  activityStartDate: Date;
  activityEndDate: Date;
  supportingDocuments: File[]; // Upload quotes, proposals, contracts
}
```

**Validation Rules:**

- Requested amount cannot exceed remaining MDF budget
- Activity must be future-dated (start date > today)
- Supporting documents required for amounts > $5,000

### Step 3: Submit Request

- Partner clicks **Submit for Review**
- System creates `partnerMdfRequests` record with status: "submitted"
- Auto-email to partner manager: "New MDF request from [Partner Name]"
- Confirmation email to partner: "Your MDF request has been submitted"

---

## Admin Flow: Review & Approve MDF Request

### Step 1: Admin Receives Notification

- Halogate Admin receives email: "New MDF request from [Partner]"
- Email includes:
  - Partner name, tier
  - Request title
  - Requested amount
  - Activity category
  - Link to admin review page

### Step 2: Admin Reviews Request

**Admin MDF Review Interface** (`/halogate-admin/mdf-requests`)

**Display:**

- List of all pending MDF requests
- Sortable by: date submitted, partner tier, requested amount
- Filterable by: status, activity category, partner

**Request Detail View:**

```
Request: Q1 2026 Token2049 Sponsorship
Partner: Merkle Science Services (Gold Tier)
Requested Amount: $25,000
Remaining MDF Budget: $30,000 (2% of $1.5M ARR)

Activity Details:
- Category: Event Sponsorship
- Start Date: September 1, 2026
- End Date: September 3, 2026
- Description: "Tier 2 booth sponsorship at Token2049 Singapore.
  Expect 50+ qualified leads, 10 demos, 5 opportunities."

Supporting Documents:
- [Download] Token2049_Sponsorship_Quote.pdf
- [Download] Booth_Layout_Proposal.pdf

Expected Outcomes:
- 50 qualified leads
- 10 demos scheduled
- 5 opportunities created (est. $500K pipeline)

Partner MDF History:
- Total MDF Budget: $30,000/year
- YTD Allocated: $5,000
- YTD Reimbursed: $3,000
- Available: $25,000

Actions:
[ Approve ] [ Reject ] [ Request More Info ]
```

### Step 3: Admin Takes Action

**Option A: Approve**

- Admin clicks **Approve**
- Enters approval notes (optional): "Approved for Q1. Looking forward to results."
- System updates status: "approved"
- Deducts $25,000 from partner's available MDF budget
- Email to partner: "Your MDF request has been approved! Proceed with the activity."

**Option B: Reject**

- Admin clicks **Reject**
- Enters rejection reason (required): "Request exceeds available budget. Reduce to $20K and resubmit."
- System updates status: "rejected"
- Email to partner: "Your MDF request was not approved. Reason: [rejection_reason]"

**Option C: Request More Info**

- Admin clicks **Request More Info**
- Enters questions: "Can you provide a detailed breakdown of the sponsorship costs?"
- System updates status: "under_review"
- Email to partner: "Your MDF request requires additional information..."

### Step 4: Approval Confirmation

- Status changes to "approved"
- Partner can now proceed with activity
- MDF budget tracking updated

---

## Partner Flow: Complete Activity & Request Reimbursement

### Step 1: Mark Activity as Complete

**After activity ends:**

- Partner navigates to **MDF** > **Active Requests**
- Selects approved request: "Q1 2026 Token2049 Sponsorship"
- Clicks **Mark as Complete**

### Step 2: Submit Proof of Completion

**Upload Required Documents:**

```typescript
interface ProofOfCompletion {
  receipts: File[]; // Invoice/receipt showing payment
  eventPhotos: File[]; // Photos of booth, attendees, branding
  campaignReports: File[]; // Lead lists, analytics, registrations
  leadData: string; // Text summary: "52 leads captured, 12 demos scheduled, 6 opportunities created"
}
```

**Validation:**

- At least one receipt required
- Results documentation required (text field)
- Photos/reports encouraged but optional

### Step 3: Submit for Reimbursement

- Partner clicks **Submit for Reimbursement**
- System updates status: "completed" (pending reimbursement review)
- Email to partner manager: "[Partner] has completed MDF activity and submitted for reimbursement"

---

## Admin Flow: Review Completion & Process Reimbursement

### Step 1: Admin Reviews Completion

**Admin MDF Reimbursement Interface** (`/halogate-admin/mdf-requests?status=completed`)

**Display:**

```
Request: Q1 2026 Token2049 Sponsorship
Partner: Merkle Science Services (Gold Tier)
Approved Amount: $25,000
Activity Completed: September 5, 2026

Proof of Completion:
- [Download] Token2049_Final_Invoice.pdf ($24,500)
- [View] Event_Booth_Photos.zip (15 images)
- [Download] Lead_Capture_Report.csv (52 leads)

Results Achieved:
- 52 leads captured (target: 50)
- 12 demos scheduled (target: 10)
- 6 opportunities created (target: 5)
- Est. pipeline value: $620K

Reimbursement Amount: $24,500 (actual invoice amount)

Actions:
[ Approve Reimbursement ] [ Request Clarification ]
```

### Step 2: Approve Reimbursement

- Admin clicks **Approve Reimbursement**
- Enters reimbursement details:
  - Reimbursement amount: $24,500 (may differ from requested if actual costs lower)
  - Reimbursement method: Wire transfer
  - Expected payment date: October 15, 2026
- System updates `reimbursementAmount`, `reimbursementDate`, `reimbursementMethod`
- Email to partner: "Your MDF reimbursement of $24,500 has been approved. Payment will be processed by October 15."

### Step 3: Finance Processes Payment

- Finance team receives notification
- Processes wire transfer/ACH
- Marks reimbursement as paid in system

---

## Budget Tracking Logic

### Partner MDF Budget Calculation

```typescript
interface PartnerMdfBudget {
  partnerId: string;
  tier: "registered" | "silver" | "gold" | "platinum";
  annualARR: number; // Partner's total ARR from all clients
  mdfRate: number; // 0% (Registered), 2% (Silver), 3% (Gold), 5% (Platinum)

  // Calculated fields
  annualMdfBudget: number; // annualARR * mdfRate
  ytdAllocated: number; // Sum of approved MDF requests (status: approved or completed)
  ytdReimbursed: number; // Sum of reimbursements paid
  availableBudget: number; // annualMdfBudget - ytdAllocated
}

// Example: Gold Partner with $1.5M ARR
const partner = {
  tier: "gold",
  annualARR: 1500000,
  mdfRate: 0.03, // 3% for Gold
  annualMdfBudget: 1500000 * 0.03 = 45000, // $45,000/year
  ytdAllocated: 20000, // $20K already approved for other activities
  ytdReimbursed: 15000, // $15K reimbursed so far
  availableBudget: 45000 - 20000 = 25000, // $25K available
};
```

### Budget Enforcement Rules

1. **Approval Validation:**
   - Cannot approve MDF request if `requestedAmount` > `availableBudget`
   - Admin sees warning: "Request exceeds available budget. Partner has $25K remaining."

2. **Budget Reset:**
   - MDF budgets reset annually (calendar year)
   - No rollover of unused funds

3. **Tier Changes:**
   - If partner tier changes mid-year, MDF budget recalculated:
     - New budget: `annualARR * new_mdfRate`
     - Available: `newBudget - ytdAllocated`

---

## UI Components Needed

### 1. Partner MDF Request Form (`/partners/mdf/new`)

- Form with all fields from MdfRequestForm interface
- File upload component (drag-drop support)
- Budget availability display: "You have $25,000 MDF budget remaining"
- Submit button

### 2. Partner MDF Dashboard (`/partners/mdf`)

- List of all MDF requests (past and present)
- Status badges: Submitted (yellow), Approved (green), Rejected (red), Completed (blue)
- Actions: View details, Mark as complete, Cancel
- Budget summary card: Annual budget, allocated, reimbursed, available

### 3. Admin MDF Review Interface (`/halogate-admin/mdf-requests`)

- Filterable table: status, partner tier, activity category, date range
- Quick actions: Approve, Reject, View Details
- Bulk operations (future): Approve multiple, Export to CSV

### 4. Admin MDF Request Detail Modal

- Full request details
- Approval form (notes, approval/rejection)
- Document preview/download
- Partner history sidebar

### 5. Partner MDF Completion Form (`/partners/mdf/:id/complete`)

- Upload proof of completion documents
- Text area for results documentation
- Submit for reimbursement button

---

## Email Notifications

### 1. Partner: Request Submitted

**Subject:** Your MDF request has been submitted

**Body:**

```
Hi [Partner Name],

Your MDF request "[Request Title]" has been submitted and is under review.

Request Details:
- Amount Requested: $[amount]
- Activity: [category]
- Start Date: [date]

We'll review your request within 24-72 hours and notify you of the decision.

View Request: [Link to partner portal]

Thanks,
Halogate Partner Success Team
```

### 2. Partner: Request Approved

**Subject:** Your MDF request has been approved!

**Body:**

```
Hi [Partner Name],

Great news! Your MDF request "[Request Title]" for $[amount] has been approved.

You can now proceed with the activity. Once completed, please submit proof of completion and results for reimbursement.

Approval Notes: [Admin notes, if any]

View Request: [Link]

Thanks,
Halogate Partner Success Team
```

### 3. Partner: Request Rejected

**Subject:** Your MDF request was not approved

**Body:**

```
Hi [Partner Name],

Your MDF request "[Request Title]" was not approved at this time.

Reason: [Rejection reason from admin]

If you'd like to revise and resubmit, please feel free to submit a new request addressing the feedback above.

Questions? Reply to this email or contact your Partner Success Manager.

Thanks,
Halogate Partner Success Team
```

### 4. Admin: New MDF Request

**Subject:** New MDF request from [Partner Name]

**Body:**

```
New MDF request awaiting review:

Partner: [Partner Name] ([Tier] tier)
Request: [Title]
Amount: $[amount]
Category: [category]
Submitted: [date]

Review Request: [Link to admin portal]
```

### 5. Admin: MDF Activity Completed

**Subject:** [Partner Name] completed MDF activity - reimbursement requested

**Body:**

```
[Partner Name] has completed their MDF activity and submitted for reimbursement:

Request: [Title]
Approved Amount: $[amount]
Activity Date: [date]
Results: [Partner-provided summary]

Review Completion: [Link to admin portal]
```

### 6. Partner: Reimbursement Approved

**Subject:** Your MDF reimbursement has been approved

**Body:**

```
Hi [Partner Name],

Your MDF reimbursement of $[amount] for "[Request Title]" has been approved.

Payment Method: [Wire/ACH/Credit]
Expected Payment Date: [date]

You'll receive confirmation once payment has been processed.

Thanks,
Halogate Finance Team
```

---

## API Endpoints Needed

```typescript
// Partner endpoints
POST   /api/partners/mdf/requests          // Submit new MDF request
GET    /api/partners/mdf/requests          // List partner's MDF requests
GET    /api/partners/mdf/requests/:id      // Get request details
PATCH  /api/partners/mdf/requests/:id      // Update request (cancel)
POST   /api/partners/mdf/requests/:id/complete // Submit completion

// Admin endpoints
GET    /api/admin/mdf/requests              // List all MDF requests (filterable)
GET    /api/admin/mdf/requests/:id          // Get request details
PATCH  /api/admin/mdf/requests/:id/approve  // Approve request
PATCH  /api/admin/mdf/requests/:id/reject   // Reject request
PATCH  /api/admin/mdf/requests/:id/reimburse // Approve reimbursement

// Budget calculation
GET    /api/partners/mdf/budget             // Get partner's current MDF budget
```

---

## Implementation Checklist

- [ ] Create database migration for `partnerMdfRequests` table
- [ ] Create enums: `mdfActivityCategoryEnum`, `mdfRequestStatusEnum`
- [ ] Build Partner MDF Request Form component
- [ ] Build Partner MDF Dashboard
- [ ] Build Admin MDF Review Interface
- [ ] Build Admin MDF Request Detail Modal
- [ ] Implement file upload functionality (supporting documents, proof of completion)
- [ ] Implement budget calculation logic
- [ ] Create API endpoints (7 endpoints)
- [ ] Set up email notifications (6 templates)
- [ ] Add MDF request status to partner portal navigation
- [ ] Create admin permission checks (only Halogate admins can review/approve)
- [ ] Test workflow end-to-end
- [ ] Document for partners in Partner Portal Guide

---

**Implementation Priority:** High (Critical for partner program launch)
**Estimated Development Time:** 2-3 weeks
**Assigned To:** [Engineering Team]

---

**Last Updated:** January 30, 2026
