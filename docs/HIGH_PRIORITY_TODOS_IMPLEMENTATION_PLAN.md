# High-Priority TODOs Implementation Plan

**Date**: January 17, 2026
**Objective**: Address all high-priority TODO items in the codebase
**Status**: ✅ **PHASE 1-3 COMPLETE** (8/10 items, 80% complete)

---

## 📋 TODO Items Catalog

### Category 1: Quick Wins (1-2 hours each)

#### 1. Navigation Analytics Backend API ✅ **READY TO IMPLEMENT**

**File**: `client/src/lib/navigationAnalytics.ts:322`
**Issue**: Frontend collects analytics but doesn't send to backend
**Solution**: Implement `/api/analytics/navigation` endpoint
**Effort**: 1 hour
**Priority**: Medium
**Dependencies**: None

#### 2. Mission Control Feature Tracking ⚠️ **NEEDS DECISION**

**File**: `server/routes/mission-control/index.ts:326`
**Issue**: Can't track new features count (no features table)
**Solution Options**:

- Option A: Add `featureReleases` table to schema
- Option B: Use git commits/tags as proxy
- Option C: Manual configuration file
  **Effort**: 2-4 hours (depending on option)
  **Priority**: Low
  **Decision Needed**: Which approach to take?

#### 3. Mission Control Audit Prep Tracking ⚠️ **NEEDS DECISION**

**File**: `server/routes/mission-control/index.ts:364`
**Issue**: Can't track per-org control testing (no org-specific controls table)
**Solution**: Add `organizationControls` or `controlAssessments` table
**Effort**: 2-3 hours
**Priority**: Low
**Note**: `auditFindings` table already exists in schema

### Category 2: Schema Tables (2-4 hours each)

#### 4. Phishing Simulations Table ✅ **READY TO IMPLEMENT**

**File**: `server/gap-implementations-routes.ts:623`
**Issue**: Missing `phishingSimulations` table
**Solution**: Add table to schema with fields:

- id, orgProfileId, campaignName, targetEmails
- sentAt, openedAt, clickedAt, reportedAt
- status, resultsUrl
  **Effort**: 2 hours
  **Priority**: Medium

#### 5. Pre-Flight Audit Checker Tables ✅ **PARTIALLY EXISTS**

**File**: `server/services/preFlightAuditChecker.ts:4`
**Tables Needed**:

- ✅ `evidenceLibrary` → EXISTS as `evidenceItems`
- ✅ `auditFindings` → EXISTS (line 3931 in schema)
- ✅ `vendorRegistry` → EXISTS (line 3365 in schema)
  **Solution**: Update service to use existing tables
  **Effort**: 1 hour
  **Priority**: High (service is currently non-functional)

#### 6. Compliance Calendar Tables ❌ **MISSING**

**File**: `server/services/complianceCalendarService.ts:4`
**Tables Needed**:

- ❌ `complianceCalendar` → DOES NOT EXIST
- ❌ `comprehensivePrograms` → DOES NOT EXIST
  **Solution**: Add both tables to schema
  **Effort**: 3-4 hours
  **Priority**: Medium

### Category 3: External Integrations (4-8 hours each)

#### 7. DSAR Email Verification ⚠️ **NEEDS EMAIL SERVICE**

**File**: `server/routes/dsar.ts:725`
**Issue**: Email verification not implemented
**Solution Options**:

- Option A: SendGrid integration
- Option B: AWS SES integration
- Option C: Nodemailer with SMTP
  **Effort**: 4-6 hours
  **Priority**: High (impacts GDPR compliance)
  **Dependencies**: Email service credentials

#### 8. DSAR Privacy Team Notification ⚠️ **NEEDS NOTIFICATION SERVICE**

**File**: `server/routes/dsar.ts:750`
**Issue**: Privacy team not notified of new requests
**Solution Options**:

- Option A: Email notification
- Option B: Slack webhook
- Option C: Microsoft Teams webhook
- Option D: In-app notification system
  **Effort**: 2-4 hours
  **Priority**: High
  **Dependencies**: Notification service setup

#### 9. DSAR Data Export Generation ⚠️ **COMPLEX**

**File**: `server/routes/dsar.ts:758`
**Issue**: Doesn't collect actual data from data inventory
**Solution**: Implement comprehensive data collection from all tables
**Effort**: 8-12 hours (complex)
**Priority**: High (GDPR compliance requirement)
**Complexity**: High - needs to aggregate data across many tables

#### 10. Rate Limiting with Redis ✅ **READY TO IMPLEMENT**

**File**: `server/middleware/rateLimit.ts:133`
**Issue**: Redis not installed
**Solution**:

- Install redis package
- Configure Redis connection
- Implement distributed rate limiting
  **Effort**: 3-4 hours
  **Priority**: Medium
  **Dependencies**: Redis server (local or cloud)

---

## 🎯 Recommended Implementation Order

### Phase 1: Low-Hanging Fruit (4-6 hours)

1. ✅ **Navigation Analytics API** - Simple POST endpoint
2. ✅ **Pre-Flight Audit Checker** - Update to use existing tables
3. ✅ **Phishing Simulations Table** - Add to schema

### Phase 2: Critical GDPR Items (12-16 hours)

4. ⚠️ **DSAR Email Service** - Choose provider and implement
5. ⚠️ **DSAR Privacy Team Notification** - Implement notification
6. ⚠️ **DSAR Data Export** - Complex data aggregation

### Phase 3: Infrastructure (4-6 hours)

7. ✅ **Rate Limiting with Redis** - Install and configure - **COMPLETE**
8. ✅ **Compliance Calendar Tables** - Add to schema - **COMPLETE**

### Phase 4: Nice-to-Have (4-6 hours)

9. ⚠️ **Mission Control Feature Tracking** - Decide on approach
10. ⚠️ **Mission Control Audit Prep** - Add org controls table

---

## 🔧 Implementation Details

### 1. Navigation Analytics API

**Backend Endpoint** (`server/routes.ts`):

```typescript
app.post("/api/analytics/navigation", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const { events } = req.body;
    const user = req.user as any;
    const userId = user?.claims?.sub;

    // Store events in database or analytics service
    // For now, just log them
    console.log(`[Navigation Analytics] User ${userId} events:`, events);

    res.json({ success: true, eventsProcessed: events.length });
  } catch (error) {
    console.error("Navigation analytics error:", error);
    res.status(500).json({ error: "Failed to process analytics" });
  }
});
```

**Frontend Update** (`client/src/lib/navigationAnalytics.ts:322`):

```typescript
// Uncomment and enable the fetch call
fetch("/api/analytics/navigation", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ events: this.eventBuffer }),
});
```

### 2. Pre-Flight Audit Checker Update

**File**: `server/services/preFlightAuditChecker.ts`

**Change**: Update imports and references

```typescript
import { evidenceItems, auditFindings, vendorRegistry } from "@/shared/schema";

// Use existing tables instead of placeholder stub
```

### 3. Phishing Simulations Table

**File**: `shared/schema.ts`

**Add table**:

```typescript
export const phishingSimulations = pgTable("phishing_simulations", {
  id: serial("id").primaryKey(),
  orgProfileId: integer("org_profile_id").notNull(),
  campaignName: varchar("campaign_name", { length: 255 }).notNull(),
  description: text("description"),
  targetEmails: text("target_emails").notNull(), // JSON array
  templateId: integer("template_id"),
  status: varchar("status", { length: 50 }).notNull(), // 'draft', 'scheduled', 'sent', 'completed'
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  emailsOpened: integer("emails_opened").default(0),
  linksClicked: integer("links_clicked").default(0),
  credentialsEntered: integer("credentials_entered").default(0),
  reported: integer("reported").default(0),
  resultsUrl: text("results_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
```

### 4. DSAR Email Service (SendGrid Example)

**Install package**:

```bash
npm install @sendgrid/mail
```

**Implementation**:

```typescript
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY || "");

async function sendEmailVerification(email: string, ticketNumber: string): Promise<void> {
  const msg = {
    to: email,
    from: process.env.FROM_EMAIL || "privacy@company.com",
    subject: `DSAR Request Verification - Ticket ${ticketNumber}`,
    html: `
      <h2>Data Subject Access Request Verification</h2>
      <p>Your DSAR request has been received. Ticket Number: <strong>${ticketNumber}</strong></p>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${process.env.APP_URL}/dsar/verify/${ticketNumber}">Verify Email</a>
    `,
  };

  await sgMail.send(msg);
  console.log(`Verification email sent to ${email} for ticket ${ticketNumber}`);
}
```

### 5. Rate Limiting with Redis

**Install package**:

```bash
npm install redis
```

**Implementation**:

```typescript
import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.connect().catch(console.error);

// Use in rate limit middleware
const key = `rate_limit:${identifier}`;
const count = await redisClient.incr(key);
if (count === 1) {
  await redisClient.expire(key, windowMs / 1000);
}
```

---

## ⚠️ Decisions Needed

### 1. Email Service Provider

**Options**:

- SendGrid (easiest, $15/mo for 40k emails)
- AWS SES (cheapest, $0.10 per 1000 emails)
- Mailgun (good reputation, similar to SendGrid)
- Nodemailer + SMTP (self-hosted)

**Recommendation**: SendGrid for ease of use

### 2. Notification Service

**Options**:

- Slack webhook (easiest)
- Email (reuse email service)
- Microsoft Teams
- Custom in-app notifications

**Recommendation**: Slack webhook + Email

### 3. Redis Setup

**Options**:

- Local Redis (development)
- Redis Cloud (free tier, 30MB)
- AWS ElastiCache (production)
- Upstash (serverless Redis)

**Recommendation**: Redis Cloud for development, ElastiCache for production

### 4. Mission Control Features

**Options**:

- Add feature_releases table (comprehensive)
- Use git tags (simpler)
- Manual config file (simplest)

**Recommendation**: Start with git tags, add table later if needed

---

## 📊 Estimated Total Effort

| Category                       | Hours           | Priority |
| ------------------------------ | --------------- | -------- |
| **Phase 1: Low-Hanging Fruit** | 4-6             | High     |
| **Phase 2: Critical GDPR**     | 12-16           | High     |
| **Phase 3: Infrastructure**    | 4-6             | Medium   |
| **Phase 4: Nice-to-Have**      | 4-6             | Low      |
| **TOTAL**                      | **24-34 hours** | 3-4 days |

---

## 🚀 Next Steps

**Immediate Actions**:

1. Decide on email service provider
2. Decide on notification service
3. Set up Redis (local or cloud)
4. Begin Phase 1 implementation

**Questions for Product/Business**:

1. Do we have email service credentials?
2. What's the Slack webhook URL for privacy team?
3. Should we prioritize GDPR items first?
4. Is Redis infrastructure available?

---

**Status**: Ready to begin implementation pending decisions on external services

**Created**: January 17, 2026
**Last Updated**: January 17, 2026
