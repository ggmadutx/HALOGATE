# Email Infrastructure Setup - AWS SES

**Date**: January 30, 2026
**Platform**: AWS SES (Simple Email Service)
**Why**: You already have AWS infrastructure, SES is cheaper ($0.10/1K emails vs $20/mo)

---

## AWS SES vs SendGrid

**Why AWS SES is Better for You**:

- ✅ Already on AWS (SDK installed, credentials configured)
- ✅ Cheaper: $0.10 per 1,000 emails (first 62,000 free if using EC2)
- ✅ Integrates with existing infrastructure
- ✅ No additional vendor to manage
- ✅ Same deliverability as SendGrid

**SendGrid Advantages** (if you cared):

- Better UI for non-technical teams
- Built-in email templates editor
- Marketing automation (we'll build our own)

**Verdict**: Use AWS SES.

---

## Part 1: AWS SES Setup

### Step 1: Verify Your Domain

**AWS Console** → **SES** → **Verified Identities** → **Create Identity**

1. Select **Domain** (not email address)
2. Enter: `halogate.io`
3. Enable DKIM signing: **Yes**
4. Click **Create Identity**

AWS will provide DNS records to add.

---

### Step 2: Add DNS Records

**DNS Records to Add** (via Route53, Cloudflare, or your DNS provider):

#### DKIM Records (3 CNAME records from SES)

```
Type: CNAME
Host: [random]._domainkey.halogate.io
Value: [random].dkim.amazonses.com
TTL: 3600

(Repeat for all 3 DKIM records provided by SES)
```

#### SPF Record

```
Type: TXT
Host: @
Value: v=spf1 include:amazonses.com ~all
TTL: 3600
```

#### DMARC Record

```
Type: TXT
Host: _dmarc
Value: v=DMARC1; p=quarantine; rua=mailto:dmarc@halogate.io
TTL: 3600
```

**Wait 24-48 hours** for DNS propagation, then click **Verify** in SES console.

---

### Step 3: Request Production Access

**By default, SES starts in "Sandbox Mode"** (can only send to verified emails).

To send to anyone:

1. AWS Console → SES → **Account Dashboard**
2. Click **Request production access**
3. Fill out form:
   - **Mail type**: Transactional
   - **Website URL**: halogate.io
   - **Use case**: "Compliance newsletter, lead nurture emails, demo confirmations for B2B SaaS"
   - **Bounce/complaint handling**: "We monitor bounce rates and maintain <2% bounce, <0.1% complaint rate"
   - **Compliance**: "We only email opted-in users, include unsubscribe links, comply with CAN-SPAM/GDPR"

**Approval time**: Usually 24 hours

---

### Step 4: Configure SES Sending

**Create Configuration Set** (for tracking):

1. SES → **Configuration Sets** → **Create Set**
2. Name: `halogate-email-tracking`
3. Enable:
   - Open tracking (optional - privacy concern)
   - Click tracking (optional)
   - Reputation metrics: **Yes**
   - Bounce/complaint notifications: **Yes**

---

### Step 5: Set Up SNS for Bounce/Complaint Handling

**Create SNS Topics**:

1. AWS Console → **SNS** → **Topics** → **Create**
2. Create 3 topics:
   - `ses-bounces` (for hard bounces)
   - `ses-complaints` (for spam complaints)
   - `ses-deliveries` (optional - for tracking)

3. Subscribe email endpoint to each:
   - Topic: `ses-bounces`
   - Protocol: **Email**
   - Endpoint: `alerts@halogate.io`

4. In SES → **Configuration Sets** → Edit `halogate-email-tracking`
   - Add SNS destination for bounces/complaints

**Now you'll get alerts** when emails bounce or are marked as spam.

---

## Part 2: Backend Integration

### Install AWS SES SDK

You already have `@aws-sdk/client-ses` in your dependencies, so you're good!

If not:

```bash
npm install @aws-sdk/client-ses
```

---

### Create Email Service

**File**: `/server/services/email-ses.ts`

```typescript
import { SESv2Client, SendEmailCommand, CreateEmailTemplateCommand } from "@aws-sdk/client-sesv2";

// Initialize SES client
const ses = new SESv2Client({
  region: process.env.AWS_REGION || "us-east-1",
});

const FROM_EMAIL = process.env.FROM_EMAIL || "hello@halogate.io";
const FROM_NAME = process.env.FROM_NAME || "Halogate Team";

/**
 * Send a simple email
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}) {
  const command = new SendEmailCommand({
    FromEmailAddress: `${FROM_NAME} <${FROM_EMAIL}>`,
    Destination: {
      ToAddresses: [params.to],
    },
    Content: {
      Simple: {
        Subject: { Data: params.subject },
        Body: {
          Html: { Data: params.htmlBody },
          Text: { Data: params.textBody || stripHtml(params.htmlBody) },
        },
      },
    },
    ConfigurationSetName: "halogate-email-tracking",
  });

  try {
    const response = await ses.send(command);
    console.log(`Email sent to ${params.to}:`, response.MessageId);
    return { success: true, messageId: response.MessageId };
  } catch (error) {
    console.error("SES send error:", error);
    throw error;
  }
}

/**
 * Send welcome email to new subscriber
 */
export async function sendWelcomeEmail(to: string, firstName: string) {
  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0ea5e9;">Welcome to Halogate, ${firstName}!</h1>

        <p>Thanks for subscribing! You're now part of a community of compliance professionals navigating MiCA, DORA, and crypto regulation.</p>

        <h2 style="color: #0ea5e9; margin-top: 30px;">Here's what you can expect from us:</h2>

        <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0;"><strong>📬 Weekly Newsletter (Fridays)</strong></p>
          <ul style="margin-top: 10px;">
            <li>Regulatory updates from EU and global markets</li>
            <li>Practical compliance guides</li>
            <li>Product updates and case studies</li>
          </ul>
        </div>

        <h2 style="color: #0ea5e9; margin-top: 30px;">🎁 Instant Access to Resources:</h2>
        <ul>
          <li><a href="https://halogate.io/assets/MiCA_Checklist.pdf" style="color: #0ea5e9;">MiCA Compliance Checklist (PDF)</a></li>
          <li><a href="https://halogate.io/compliance-scorecard" style="color: #0ea5e9;">DORA Readiness Assessment</a></li>
          <li><a href="https://halogate.io/assets/Travel_Rule_Guide.pdf" style="color: #0ea5e9;">Travel Rule Implementation Guide</a></li>
        </ul>

        <div style="background: #0ea5e9; color: white; padding: 20px; border-radius: 8px; margin: 30px 0; text-align: center;">
          <p style="margin: 0 0 15px 0; font-size: 18px;"><strong>📞 Need Help? We're Here</strong></p>
          <a href="https://halogate.io/request-demo" style="display: inline-block; background: white; color: #0ea5e9; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">Book a Free Consultation</a>
        </div>

        <p style="margin-top: 30px;">To your compliance success,<br>
        <strong>${FROM_NAME}</strong></p>

        <p style="font-size: 12px; color: #666; margin-top: 40px;">
          P.S. Reply to this email anytime - we read and respond to everything.
        </p>

        <hr style="border: none; border-top: 1px solid #ddd; margin: 40px 0;">

        <div style="font-size: 12px; color: #666; text-align: center;">
          <p>Halogate | Cryptographic Proof for Compliance</p>
          <p>
            <a href="https://halogate.io" style="color: #0ea5e9; text-decoration: none;">Website</a> |
            <a href="https://linkedin.com/company/halogate" style="color: #0ea5e9; text-decoration: none;">LinkedIn</a> |
            <a href="https://halogate.io/unsubscribe?email=${encodeURIComponent(to)}" style="color: #0ea5e9; text-decoration: none;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: "Welcome to Halogate - Your Compliance Resources",
    htmlBody,
    textBody: `Hi ${firstName},\n\nThanks for subscribing! You're now part of a community of compliance professionals navigating MiCA, DORA, and crypto regulation.\n\nHere's what you can expect from us:\n\n📬 Weekly Newsletter (Fridays)\n- Regulatory updates from EU and global markets\n- Practical compliance guides\n- Product updates and case studies\n\n🎁 Instant Access to Resources:\n- MiCA Compliance Checklist: https://halogate.io/assets/MiCA_Checklist.pdf\n- DORA Readiness Assessment: https://halogate.io/compliance-scorecard\n- Travel Rule Guide: https://halogate.io/assets/Travel_Rule_Guide.pdf\n\n📞 Need Help? Book a free consultation: https://halogate.io/request-demo\n\nTo your compliance success,\n${FROM_NAME}\n\nP.S. Reply to this email anytime - we read and respond to everything.\n\n---\nHalogate | https://halogate.io | Unsubscribe: https://halogate.io/unsubscribe?email=${encodeURIComponent(to)}`,
  });
}

/**
 * Send scorecard results email (dynamic based on score)
 */
export async function sendScorecardResults(params: {
  to: string;
  firstName: string;
  score: number;
  criticalGaps: string[];
}) {
  const { to, firstName, score, criticalGaps } = params;

  // Determine template based on score
  let subject: string;
  let recommendation: string;
  let ctaText: string;

  if (score >= 80) {
    subject = `Your Compliance Score: ${score}/100 - You're Ahead of the Curve`;
    recommendation = `Great news! Your compliance score is ${score}/100 - you're ahead of 80% of organizations we've assessed.`;
    ctaText = "Take It to the Next Level";
  } else if (score >= 50) {
    subject = `Your Compliance Score: ${score}/100 - Critical Gaps Identified`;
    recommendation = `Your compliance score is ${score}/100. You have a foundation in place, but critical gaps could expose your organization to regulatory enforcement.`;
    ctaText = "Fix These Gaps (Fast)";
  } else {
    subject = `🚨 Urgent: Your Compliance Score is ${score}/100`;
    recommendation = `Your compliance score is ${score}/100. This indicates significant exposure to regulatory enforcement under MiCA and DORA.`;
    ctaText = "Book Emergency Consultation";
  }

  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0ea5e9;">Your Compliance Assessment Results</h1>

        <div style="background: ${score >= 80 ? "#d1fae5" : score >= 50 ? "#fef3c7" : "#fee2e2"}; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; font-size: 36px; color: ${score >= 80 ? "#059669" : score >= 50 ? "#d97706" : "#dc2626"};">${score}/100</h2>
          <p style="margin: 0; font-size: 18px;">${recommendation}</p>
        </div>

        ${
          criticalGaps.length > 0
            ? `
          <h2 style="color: #dc2626;">⚠️ Critical Gaps Identified:</h2>
          <ul style="background: #fef2f2; padding: 20px; border-radius: 8px;">
            ${criticalGaps.map((gap) => `<li style="margin-bottom: 10px;">${gap}</li>`).join("")}
          </ul>
        `
            : ""
        }

        <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 30px 0;">
          <h3 style="margin-top: 0; color: #0ea5e9;">📥 Download Your Full Report</h3>
          <p>Get detailed recommendations and a step-by-step remediation plan.</p>
          <a href="https://halogate.io/api/scorecard/report?email=${encodeURIComponent(to)}" style="display: inline-block; background: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">Download PDF Report</a>
        </div>

        <div style="background: #0ea5e9; color: white; padding: 20px; border-radius: 8px; margin: 30px 0; text-align: center;">
          <h3 style="margin-top: 0;">${ctaText}</h3>
          <p>Book a free 30-minute consultation where we'll walk through your specific gaps and create a remediation plan.</p>
          <a href="https://halogate.io/request-demo" style="display: inline-block; background: white; color: #0ea5e9; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">Book Your Call</a>
        </div>

        <p>Best,<br><strong>Halogate Team</strong></p>

        <hr style="border: none; border-top: 1px solid #ddd; margin: 40px 0;">

        <div style="font-size: 12px; color: #666; text-align: center;">
          <p>Halogate | Cryptographic Proof for Compliance</p>
          <p><a href="https://halogate.io/unsubscribe?email=${encodeURIComponent(to)}" style="color: #0ea5e9;">Unsubscribe</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject,
    htmlBody,
  });
}

/**
 * Send demo confirmation email
 */
export async function sendDemoConfirmation(params: {
  to: string;
  firstName: string;
  demoDate: string;
  demoTime: string;
  timezone: string;
  zoomLink: string;
}) {
  const { to, firstName, demoDate, demoTime, timezone, zoomLink } = params;

  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0ea5e9;">Your Halogate Demo is Confirmed!</h1>

        <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="margin-top: 0; color: #059669;">📅 Demo Details</h2>
          <p style="margin: 5px 0;"><strong>When:</strong> ${demoDate} at ${demoTime} ${timezone}</p>
          <p style="margin: 5px 0;"><strong>Duration:</strong> 30 minutes</p>
          <p style="margin: 15px 0 5px 0;"><strong>Join Link:</strong></p>
          <a href="${zoomLink}" style="display: inline-block; background: #059669; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">Join Zoom Call</a>
        </div>

        <h2 style="color: #0ea5e9;">What to Expect:</h2>
        <p>In our demo, we'll show you:</p>
        <ol>
          <li><strong>Real-time compliance dashboard</strong> - See your compliance score live</li>
          <li><strong>Automated evidence collection</strong> - No more manual screenshots</li>
          <li><strong>Cryptographic proof</strong> - Audit-ready, tamper-proof logs</li>
          <li><strong>MiCA/DORA mapping</strong> - See your controls mapped to regulations</li>
        </ol>

        <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #0ea5e9;">Come Prepared:</h3>
          <p>To make this demo valuable for you, consider:</p>
          <ul>
            <li>What's your biggest compliance pain point?</li>
            <li>What regulations apply to your organization?</li>
            <li>What does your current evidence collection process look like?</li>
          </ul>
          <p style="font-size: 14px; color: #666;">(No need to reply - we'll ask during the demo!)</p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <p><strong>Can't Make It?</strong></p>
          <a href="https://halogate.io/reschedule?email=${encodeURIComponent(to)}" style="color: #0ea5e9; text-decoration: underline;">Reschedule Here</a>
        </div>

        <p>Looking forward to showing you Halogate!</p>
        <p>Best,<br><strong>Halogate Team</strong></p>

        <hr style="border: none; border-top: 1px solid #ddd; margin: 40px 0;">

        <div style="font-size: 12px; color: #666; text-align: center;">
          <p>📥 Want a Preview? <a href="https://halogate.io/tour" style="color: #0ea5e9;">Watch our 5-minute product tour</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to,
    subject: `Your Halogate Demo is Confirmed - ${demoDate} at ${demoTime}`,
    htmlBody,
  });
}

/**
 * Helper: Strip HTML tags for plain text version
 */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}
```

---

### Environment Variables

Add to `.env`:

```bash
# AWS SES Configuration
AWS_REGION=us-east-1
FROM_EMAIL=hello@halogate.io
FROM_NAME=Halogate Team

# Optionally, if not using default AWS credentials
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

---

### Usage in Routes

**Example**: Send welcome email after newsletter signup

```typescript
// In your API route (e.g., /api/newsletter/subscribe)
import { sendWelcomeEmail } from "@/services/email-ses";

app.post("/api/newsletter/subscribe", async (req, res) => {
  const { email, firstName } = req.body;

  // Save to database
  await db.insert(newsletterSubscriptions).values({
    email,
    firstName,
    subscribedAt: new Date(),
  });

  // Send welcome email
  await sendWelcomeEmail(email, firstName);

  res.json({ success: true });
});
```

---

## Part 3: Email Templates (HTML)

All email templates are already in the code above:

- ✅ Welcome email
- ✅ Scorecard results (dynamic)
- ✅ Demo confirmation

---

## Part 4: Automated Email Sequences

### Option 1: Simple Cron Job

**File**: `/server/services/email-sequences.ts`

```typescript
import { db } from "@/db";
import { leads, scorecardAssessments } from "@/db/schema-marketing";
import { eq, and, gte, lte } from "drizzle-orm";
import { sendEmail } from "./email-ses";

/**
 * Run daily: Send Day 3 follow-up to scorecard leads
 */
export async function sendScorecardDay3Followup() {
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  const fourDaysAgo = new Date();
  fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

  // Find leads who completed scorecard 3 days ago
  const leadsToEmail = await db
    .select()
    .from(leads)
    .innerJoin(scorecardAssessments, eq(leads.id, scorecardAssessments.leadId))
    .where(
      and(
        gte(leads.createdAt, fourDaysAgo),
        lte(leads.createdAt, threeDaysAgo),
        eq(leads.emailSequenceStatus, "day1_sent"), // Track sequence state
      ),
    );

  for (const lead of leadsToEmail) {
    await sendEmail({
      to: lead.leads.email,
      subject: "3 Quick Wins to Improve Your Compliance Score",
      htmlBody: `...`, // Email template here
    });

    // Update sequence status
    await db
      .update(leads)
      .set({ emailSequenceStatus: "day3_sent" })
      .where(eq(leads.id, lead.leads.id));
  }
}
```

**Set up cron job** (using node-cron, which you already have):

```typescript
// In server/index.ts
import cron from "node-cron";
import { sendScorecardDay3Followup } from "./services/email-sequences";

// Run daily at 10 AM
cron.schedule("0 10 * * *", async () => {
  console.log("Running email sequences...");
  await sendScorecardDay3Followup();
});
```

---

### Option 2: AWS EventBridge + Lambda (Advanced)

If you want to scale, use EventBridge to trigger Lambda functions for email sequences.

(But cron job is fine for now - simpler, no additional AWS config needed)

---

## Part 5: Monitoring & Analytics

### Bounce/Complaint Handling

You already set up SNS notifications. Now handle them:

**File**: `/server/routes/webhooks/ses.ts`

```typescript
import { Router } from "express";

const router = Router();

router.post("/webhooks/ses", async (req, res) => {
  const notification = req.body;

  // SNS sends a confirmation request first
  if (notification.Type === "SubscriptionConfirmation") {
    // Auto-confirm (or click link in email)
    console.log("SNS Subscription:", notification.SubscribeURL);
    return res.status(200).send("OK");
  }

  // Handle bounce
  if (notification.Type === "Notification") {
    const message = JSON.parse(notification.Message);

    if (message.notificationType === "Bounce") {
      const bouncedEmail = message.bounce.bouncedRecipients[0].emailAddress;
      console.log("Bounce:", bouncedEmail);

      // Remove from mailing list
      await db
        .update(newsletterSubscriptions)
        .set({ status: "bounced" })
        .where(eq(newsletterSubscriptions.email, bouncedEmail));
    }

    if (message.notificationType === "Complaint") {
      const complainedEmail = message.complaint.complainedRecipients[0].emailAddress;
      console.log("Complaint:", complainedEmail);

      // Immediately unsubscribe
      await db
        .update(newsletterSubscriptions)
        .set({ status: "complained", unsubscribedAt: new Date() })
        .where(eq(newsletterSubscriptions.email, complainedEmail));
    }
  }

  res.status(200).send("OK");
});

export default router;
```

---

## Part 6: Costs

**AWS SES Pricing**:

- First 62,000 emails/month: **Free** (if sent from EC2)
- Additional: **$0.10 per 1,000 emails**

**Example**:

- 10,000 emails/month = **Free** (under 62K limit)
- 100,000 emails/month = **$3.80** (62K free + 38K × $0.10)
- 1,000,000 emails/month = **$93.80**

**vs SendGrid**: $20/mo for 40K emails = **5x more expensive**

---

## Comparison: AWS SES vs SendGrid

| Feature            | AWS SES                      | SendGrid               |
| ------------------ | ---------------------------- | ---------------------- |
| **Cost**           | $0.10/1K (62K free)          | $20/mo (40K included)  |
| **Setup**          | AWS Console (15 min)         | Create account (5 min) |
| **Integration**    | AWS SDK (already installed)  | Third-party SDK        |
| **UI**             | Basic AWS console            | Better marketing UI    |
| **Templates**      | Code-based (better for devs) | Visual editor          |
| **Analytics**      | CloudWatch (free)            | Built-in dashboard     |
| **Deliverability** | Excellent                    | Excellent              |
| **Vendor Lock-in** | Already on AWS               | New vendor             |

**Winner for you**: AWS SES (cheaper, already integrated, same quality)

---

## Implementation Checklist

### AWS SES Setup (30 min):

- [ ] Verify domain in SES console
- [ ] Add DNS records (DKIM, SPF, DMARC)
- [ ] Wait 24-48h for DNS propagation
- [ ] Request production access (fill out form)
- [ ] Create configuration set for tracking
- [ ] Set up SNS for bounce/complaint notifications

### Backend Integration (1-2 hours):

- [ ] Create `email-ses.ts` service (copy code above)
- [ ] Add environment variables (.env)
- [ ] Test send welcome email (to your own email)
- [ ] Create email sequences (cron job)
- [ ] Add webhook handler for bounces/complaints

### Testing (30 min):

- [ ] Send test email to Gmail (check spam folder)
- [ ] Send test email to Outlook
- [ ] Verify DKIM/SPF pass (use mail-tester.com)
- [ ] Test unsubscribe link
- [ ] Test bounce handling

---

## Quick Start (If You're in a Hurry)

**5-Minute Setup**:

1. AWS Console → SES → Create Identity → Domain: `halogate.io`
2. Copy DNS records → Add to Route53/Cloudflare
3. Wait 24h → Request production access
4. Copy `email-ses.ts` code above to `/server/services/`
5. Test: `await sendWelcomeEmail('your@email.com', 'Test')`

Done!

---

**Status**: AWS SES setup guide complete ✅
**Cost**: $0-4/month (vs $20/month for SendGrid)
**Integration**: 1-2 hours
**Advantage**: You already have AWS, so this is the obvious choice
