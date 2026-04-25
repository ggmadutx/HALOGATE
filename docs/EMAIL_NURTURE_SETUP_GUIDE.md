# Email Nurture Campaign Setup Guide

**Purpose**: Import 28 pre-written emails across 4 sequences to convert lead magnet downloads into assessment call bookings

**Last Updated**: January 30, 2026

---

## 📋 Overview

This guide walks you through setting up automated email nurture sequences using the content from `docs/lead-magnets/EMAIL_NURTURE_SEQUENCES.md`.

**Campaign Structure:**

- 4 sequences (one per lead magnet)
- 7 emails per sequence
- 21-day nurture window
- Automated triggers based on download type

---

## 🎯 Prerequisites

### Required Tools

Choose one email platform:

- **SendGrid** (recommended - $15/mo for 40k emails)
- **Mailchimp** (good for small lists)
- **ActiveCampaign** (best for complex automation)
- **HubSpot** (if using their CRM)

### Required Assets

- ✅ 28 email templates from `docs/lead-magnets/EMAIL_NURTURE_SEQUENCES.md`
- ✅ Whitepaper PDF: `docs/whitepaper-why-screenshots-are-not-evidence.md`
- ✅ Lead magnets (4 downloads in `docs/lead-magnets/`)
- ✅ Landing pages for each lead magnet
- ✅ Assessment call booking link (Calendly, Cal.com, etc.)

### Environment Variables

Add to `.env`:

```bash
# Email Service (if using SendGrid)
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
RESEND_API_KEY=re_xxxxxxxxxxxxx  # Already configured

# Lead Nurture Settings
FROM_EMAIL=compliance@halogate.io
FROM_NAME=Halogate Compliance Team
PRIVACY_TEAM_EMAIL=privacy-team@halogate.io
```

---

## 📧 Sequence 1: GDPR Blockchain Checklist Nurture

**Target Audience**: Blockchain companies assessing GDPR compliance gaps
**Trigger**: User downloads "GDPR Blockchain Checklist"
**Goal**: Book assessment call with companies scoring <15/30

### Email Schedule

| Email | Send Timing | Subject                                                  | Goal                 |
| ----- | ----------- | -------------------------------------------------------- | -------------------- |
| 1     | Immediate   | "Your GDPR Blockchain Checklist + Critical First Step"   | Delivery + quick win |
| 2     | Day 2       | "The impossible equation (GDPR + blockchain)"            | Education            |
| 3     | Day 4       | "Case Study: How [Company] Solved Article 17 Compliance" | Social proof         |
| 4     | Day 7       | "Why auditors reject 'decentralization' as an excuse"    | Objection handling   |
| 5     | Day 10      | "Free Assessment: Find your compliance gaps in 15 min"   | Soft CTA             |
| 6     | Day 14      | "Q4 audit season is coming (and you're not ready)"       | Urgency              |
| 7     | Day 21      | "Last email: Why we're giving up (for now)"              | Breakup              |

### SendGrid Setup Instructions

1. **Create Contact List**
   - Go to Marketing → Contacts → Create List
   - Name: "GDPR Checklist Downloads"
   - Add custom fields:
     - `lead_magnet` (text)
     - `score` (number)
     - `company_domain` (text)

2. **Create Single Send Campaign** (for Email 1)
   - Marketing → Campaigns → Create
   - Type: Single Send
   - From: compliance@halogate.io
   - Subject: "Your GDPR Blockchain Checklist + Critical First Step"
   - Body: Copy from `EMAIL_NURTURE_SEQUENCES.md` → Sequence 1 → Email 1
   - Personalization: Use `{{first_name}}`, `{{company}}`, `{{score}}`

3. **Create Automation** (for Emails 2-7)
   - Marketing → Automations → Create
   - Trigger: Contact added to list "GDPR Checklist Downloads"
   - Wait conditions:
     - Email 2: Wait 2 days after trigger
     - Email 3: Wait 4 days after trigger
     - Email 4: Wait 7 days after trigger
     - Email 5: Wait 10 days after trigger
     - Email 6: Wait 14 days after trigger
     - Email 7: Wait 21 days after trigger

4. **Add Exit Conditions**
   - Exit if: Contact opens "Request Demo" email
   - Exit if: Contact visits `/request-demo` page
   - Exit if: Contact replies to any email

---

## 📧 Sequence 2: Crypto Shredding Technical Guide Nurture

**Target Audience**: Technical teams implementing "right to erasure"
**Trigger**: User downloads "Crypto Shredding Technical Guide"
**Goal**: Book technical demo for engineering leads

### Email Schedule

| Email | Send Timing | Subject                                                   | Goal            |
| ----- | ----------- | --------------------------------------------------------- | --------------- |
| 1     | Immediate   | "Your Crypto Shredding Guide + Implementation Checklist"  | Delivery        |
| 2     | Day 2       | "3 ways to implement crypto shredding (comparison)"       | Education       |
| 3     | Day 4       | "Case Study: 10M user deletion in 3 seconds"              | Social proof    |
| 4     | Day 7       | "AES-256 vs. ChaCha20: Which is faster for key rotation?" | Technical depth |
| 5     | Day 10      | "Live Demo: Watch crypto-shredding in action"             | Demo CTA        |
| 6     | Day 14      | "Your competition already deployed this"                  | Urgency         |
| 7     | Day 21      | "Final email: We built this for teams like yours"         | Breakup         |

**SendGrid Setup**: Follow same process as Sequence 1, but use contact list "Crypto Shredding Downloads"

---

## 📧 Sequence 3: MiCA Readiness Tool Nurture

**Target Audience**: Crypto asset service providers preparing for MiCA
**Trigger**: User downloads "MiCA Readiness Tool"
**Goal**: Book MiCA readiness assessment

### Email Schedule

| Email | Send Timing | Subject                                                          | Goal               |
| ----- | ----------- | ---------------------------------------------------------------- | ------------------ |
| 1     | Immediate   | "Your MiCA Readiness Checklist + Critical Gaps"                  | Delivery           |
| 2     | Day 2       | "MiCA enforcement starts June 30, 2026 (here's what that means)" | Urgency education  |
| 3     | Day 4       | "How [Exchange] went from 12% to 94% MiCA compliance"            | Social proof       |
| 4     | Day 7       | "MiCA Article 60: Why operational resilience fails audits"       | Objection handling |
| 5     | Day 10      | "Free MiCA gap analysis (30 minutes, no sales pitch)"            | Assessment CTA     |
| 6     | Day 14      | "177 days until MiCA enforcement (are you ready?)"               | Countdown urgency  |
| 7     | Day 21      | "Last chance: MiCA readiness assessment"                         | Breakup            |

---

## 📧 Sequence 4: SOC 2 Audit Prep Guide Nurture

**Target Audience**: Startups preparing for first SOC 2 audit
**Trigger**: User downloads "SOC 2 Audit Prep Guide"
**Goal**: Book SOC 2 readiness assessment

### Email Schedule

| Email | Send Timing | Subject                                                   | Goal                |
| ----- | ----------- | --------------------------------------------------------- | ------------------- |
| 1     | Immediate   | "Your SOC 2 Audit Prep Guide + Timeline Calculator"       | Delivery            |
| 2     | Day 2       | "Why most SOC 2 audits fail (and how to avoid it)"        | Education           |
| 3     | Day 4       | "Case Study: Series A startup → SOC 2 Type II in 90 days" | Social proof        |
| 4     | Day 7       | "The screenshot audit trap (and how to escape it)"        | Problem awareness   |
| 5     | Day 10      | "Free SOC 2 readiness check (get your score in 15 min)"   | Assessment CTA      |
| 6     | Day 14      | "Your competitors have SOC 2. Do you?"                    | Competitive urgency |
| 7     | Day 21      | "Final email: Why we built this for startups"             | Breakup             |

---

## 🔗 Integration with Halogate App

### Backend: Email Nurture Subscription API

The email subscription endpoint already exists in `server/routes/emailNurtureRoutes.ts`:

```typescript
POST /api/nurture/subscribe
{
  "email": "user@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "company": "Acme Corp",
  "leadMagnet": "gdpr-checklist", // or "crypto-shredding", "mica-readiness", "soc2-prep"
  "score": 12,
  "companyDomain": "acme.com"
}
```

This endpoint:

- Stores contact in database
- Triggers SendGrid/Resend email sequence
- Tags contact based on lead magnet type

### Frontend: Lead Magnet Download Flow

Update each lead magnet download page to call the nurture API:

```typescript
// Example: GDPR Checklist download
const handleDownload = async () => {
  // 1. Calculate score
  const score = calculateGDPRScore(responses);

  // 2. Subscribe to nurture
  await fetch("/api/nurture/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: userEmail,
      firstName,
      lastName,
      company,
      leadMagnet: "gdpr-checklist",
      score,
      companyDomain: extractDomain(userEmail),
    }),
  });

  // 3. Download PDF
  window.open("/downloads/gdpr-blockchain-checklist.pdf");
};
```

---

## 📊 Success Metrics

Track these metrics in your email platform:

### Engagement Metrics

- Open rate target: >30%
- Click-through rate target: >5%
- Reply rate target: >2%
- Unsubscribe rate target: <1%

### Conversion Metrics

- Email-to-demo conversion: >3%
- Demo-to-customer conversion: >20%
- Average time to book: <10 days

### Optimization

- A/B test subject lines on Email 1 (delivery)
- A/B test CTA placement on Email 5 (soft CTA)
- Monitor reply rate on Email 7 (breakup)

---

## 🚀 Launch Checklist

### Pre-Launch (Week 1)

- [ ] Choose email platform (SendGrid recommended)
- [ ] Set up SendGrid account and verify sender domain
- [ ] Import 28 email templates into SendGrid
- [ ] Create 4 contact lists (one per lead magnet)
- [ ] Set up automation workflows with correct timing
- [ ] Configure personalization variables
- [ ] Test email delivery to your own inbox
- [ ] Verify links work (whitepaper, demo booking, etc.)

### Testing (Week 2)

- [ ] Add test contact to each sequence
- [ ] Verify all 7 emails send at correct times
- [ ] Check email formatting on mobile and desktop
- [ ] Test exit conditions (demo booking, reply)
- [ ] Verify unsubscribe link works
- [ ] Test personalization variables render correctly

### Launch (Week 3)

- [ ] Integrate nurture API with lead magnet download pages
- [ ] Add tracking pixels to measure conversions
- [ ] Set up Slack/email notifications for replies
- [ ] Monitor first 10 contacts through sequences
- [ ] Adjust timing/content based on initial feedback

### Post-Launch Optimization (Week 4+)

- [ ] Review weekly engagement metrics
- [ ] A/B test subject lines on underperforming emails
- [ ] Update content based on common questions/objections
- [ ] Add new case studies as they become available
- [ ] Segment high-score vs. low-score contacts for different CTAs

---

## 🎨 Email Template Best Practices

### Personalization Variables

Always use these merge tags:

- `{{first_name}}` - Contact first name
- `{{company}}` - Company name
- `{{score}}` - Assessment score (if applicable)
- `{{lead_magnet}}` - Downloaded resource name

### Email Structure

1. **Subject line**: 50-60 characters, avoid spam words ("FREE", "ACT NOW")
2. **Preview text**: First 100 characters should hook reader
3. **Opening**: Use first name, acknowledge download
4. **Body**: 150-300 words, single focus per email
5. **CTA**: One clear call-to-action (button preferred)
6. **Signature**: Real person name + photo (not "Team Halogate")
7. **Footer**: Unsubscribe link, physical address, privacy policy

### Deliverability Tips

- Use plain text + light HTML (no heavy images)
- SPF, DKIM, DMARC records configured for sending domain
- Warm up new sending domain (start with 50/day, increase gradually)
- Avoid spam trigger words
- Always include physical address in footer
- Test emails through Mail Tester (https://www.mail-tester.com/)

---

## 🔧 Technical Implementation

### Option A: SendGrid Automation (Recommended)

**Pros**: Built-in automation, templates, analytics
**Cons**: Costs $15/mo for Marketing plan

**Setup**:

1. Create Marketing Campaigns in SendGrid UI
2. Use Automation Builder for sequences
3. Integrate with `/api/nurture/subscribe` endpoint
4. Use SendGrid Events API for tracking

### Option B: Custom Email Service

**Pros**: Full control, lower cost
**Cons**: More development work

**Setup**:

1. Use existing Resend integration in `server/services/emailService.ts`
2. Build custom delay queue with database table:
   ```sql
   CREATE TABLE email_nurture_queue (
     id UUID PRIMARY KEY,
     contact_id UUID REFERENCES nurture_contacts(id),
     sequence_name VARCHAR(100),
     email_number INT,
     scheduled_send_at TIMESTAMP,
     sent_at TIMESTAMP,
     status VARCHAR(50)
   );
   ```
3. Run daily cron job to send scheduled emails
4. Use existing `sendEmail()` function from emailService.ts

---

## 📞 Support & Questions

If you need help with setup:

1. Check SendGrid documentation: https://docs.sendgrid.com/
2. Review Resend docs (alternative): https://resend.com/docs
3. Email nurture code: `server/routes/emailNurtureRoutes.ts`
4. Email service code: `server/services/emailService.ts`

---

## 🎯 Next Steps After Setup

Once email sequences are live:

1. Drive traffic to lead magnets via:
   - Hacker News post (see `docs/hacker-news-submission.md`)
   - LinkedIn article
   - Warm outreach to 50 contacts
2. Monitor email engagement metrics weekly
3. Reply personally to any email responses
4. A/B test subject lines to improve open rates
5. Add testimonials/case studies as they come in

---

**Created**: January 30, 2026
**Owner**: Rainmaker GTM Strategy
**Status**: Ready to implement
