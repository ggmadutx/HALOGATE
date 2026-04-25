# Email Infrastructure Setup Guide

**Date**: January 30, 2026
**Purpose**: Complete email marketing infrastructure for Halogate GTM

---

## Email Service Provider: SendGrid (Recommended)

**Why SendGrid**:

- API-first (easy integration)
- 100 emails/day free tier (upgrade to $20/mo for 40K emails)
- Marketing Campaigns + Transactional API
- Strong deliverability reputation
- Detailed analytics

**Alternative**: Mailchimp (better for non-technical teams, $13/mo for 500 contacts)

---

## Part 1: SendGrid Account Setup

### Step 1: Create Account

1. Go to https://sendgrid.com/
2. Sign up with business email (e.g., founders@halogate.io)
3. Choose "Marketing Essentials" plan ($20/mo for 40K emails)
4. Verify email address

### Step 2: Domain Authentication

**DNS Records to Add** (via your DNS provider - e.g., Cloudflare, Route53):

#### SPF Record

```
Type: TXT
Host: @
Value: v=spf1 include:sendgrid.net ~all
TTL: 3600
```

#### DKIM Records (SendGrid will provide these)

```
Type: CNAME
Host: s1._domainkey
Value: s1.domainkey.u12345.wl.sendgrid.net
TTL: 3600

Type: CNAME
Host: s2._domainkey
Value: s2.domainkey.u12345.wl.sendgrid.net
TTL: 3600
```

#### DMARC Record

```
Type: TXT
Host: _dmarc
Value: v=DMARC1; p=none; rua=mailto:dmarc@halogate.io
TTL: 3600
```

**Verification Process**:

1. Log into SendGrid → Settings → Sender Authentication
2. Click "Authenticate Your Domain"
3. Enter: halogate.io
4. Copy DNS records provided
5. Add to your DNS provider
6. Wait 24-48 hours for propagation
7. Verify in SendGrid dashboard

---

## Part 2: Sender Identity Setup

### From Email Addresses

**Primary Sender**:

```
Name: Halogate Team
Email: hello@halogate.io
Reply-To: hello@halogate.io
```

**Founder/Personal**:

```
Name: [Founder Name]
Email: [founder]@halogate.io
Reply-To: [founder]@halogate.io
```

**No-Reply** (transactional only):

```
Name: Halogate Notifications
Email: noreply@halogate.io
Reply-To: hello@halogate.io (always include reply-to)
```

### Sender Verification in SendGrid

1. SendGrid → Settings → Sender Authentication → Single Sender Verification
2. Add each email address above
3. Verify via email confirmation link
4. Set default sender for campaigns

---

## Part 3: Email List Segmentation

### Contact Lists to Create

**1. Newsletter Subscribers** (General audience)

- Source: Website footer signup, blog CTAs
- Cadence: Weekly (Fridays, 10 AM EST)
- Content: Regulatory updates, new blog posts, product news

**2. Scorecard Leads** (High intent)

- Source: Compliance Scorecard completion
- Cadence: Immediate welcome + 4-email nurture sequence
- Content: Personalized based on score, demo invitations

**3. Content Downloads** (Topic-specific)

- Source: Blog post PDF downloads, whitepapers
- Cadence: Topic-specific follow-up (3 emails)
- Content: Related resources, case studies, demo offers

**4. Webinar Attendees** (Engaged)

- Source: Webinar registrations/attendance
- Cadence: Pre-webinar + post-webinar follow-up
- Content: Recording, slides, next steps

**5. Demo Requested** (Sales-ready)

- Source: Demo form, product tour completions
- Cadence: Immediate confirmation + pre-demo prep
- Content: Calendar link, what to expect, product overview

### Custom Fields for Contacts

```javascript
{
  email: "user@example.com",
  first_name: "John",
  last_name: "Doe",
  company: "Acme Corp",
  role: "CISO", // or "Compliance Officer", "CTO", etc.
  lead_source: "scorecard", // or "blog", "linkedin", "webinar"
  scorecard_score: 67, // if applicable
  industry: "crypto", // or "fintech", "healthcare"
  created_at: "2026-01-30",
  tags: ["mica", "dora", "hot_lead"]
}
```

---

## Part 4: Email Templates

### Welcome Email (New Subscriber)

**Subject**: Welcome to Halogate - Your Compliance Resources

**From**: Halogate Team <hello@halogate.io>

**Body**:

```
Hi {{first_name}},

Thanks for subscribing! You're now part of a community of compliance professionals navigating MiCA, DORA, and crypto regulation.

Here's what you can expect from us:

📬 Weekly Newsletter (Fridays)
- Regulatory updates from EU and global markets
- Practical compliance guides
- Product updates and case studies

🎁 Instant Access to Resources:
→ MiCA Compliance Checklist (PDF): [Download Link]
→ DORA Readiness Assessment: [Link]
→ Travel Rule Implementation Guide: [Link]

📞 Need Help? We're Here:
Book a free 30-minute consultation: [Calendar Link]

To your compliance success,
[Founder Name]
Founder, Halogate

P.S. Reply to this email anytime - we read and respond to everything.

---

Halogate | Cryptographic Proof for Compliance
[Website] | [LinkedIn] | [Unsubscribe]
```

---

### Scorecard Results Email

**Subject**: Your Compliance Score: {{scorecard_score}}/100 - Here's What to Do Next

**From**: Halogate Team <hello@halogate.io>

**Body** (Dynamic based on score):

**If Score >= 80 (High Compliance)**:

```
Hi {{first_name}},

Great news! Your compliance score is {{scorecard_score}}/100 - you're ahead of 80% of organizations we've assessed.

📊 Your Results:
- Legal Compliance: {{legal_score}}/100
- ICT Risk Management: {{ict_score}}/100
- AML/CTF Controls: {{aml_score}}/100
- Governance: {{governance_score}}/100
- Operations: {{operations_score}}/100

🎯 Your Top Priorities:
{{#each critical_gaps}}
- {{this}}
{{/each}}

📥 Download Your Full Report (PDF):
[Download Link]

🚀 Take It to the Next Level:
Even with a strong score, manual evidence collection creates gaps. See how cryptographic proof eliminates audit friction:

→ Watch 5-Minute Product Tour: [Link]
→ Book Live Demo: [Calendar Link]

Questions? Reply to this email or book a call.

Best,
[Founder Name]
```

**If Score 50-79 (Moderate Compliance)**:

```
Hi {{first_name}},

Your compliance score is {{scorecard_score}}/100. You have a foundation in place, but critical gaps could expose your organization to regulatory enforcement.

⚠️ Critical Gaps Identified:
{{#each critical_gaps}}
- {{this}}
{{/each}}

📥 Download Your Full Report (PDF):
[Download Link with detailed recommendations]

🔧 How to Fix It (Fast):
1. [Top priority action based on gaps]
2. [Second priority action]
3. [Third priority action]

📞 Need Help? Let's Talk:
Book a free 30-minute consultation where we'll walk through your specific gaps and create a remediation plan:
[Calendar Link]

Or see how Halogate automates 80% of compliance evidence collection:
→ Watch Product Tour: [Link]

Best,
[Founder Name]
```

**If Score < 50 (High Risk)**:

```
Hi {{first_name}},

Your compliance score is {{scorecard_score}}/100. This indicates significant exposure to regulatory enforcement under MiCA and DORA.

🚨 Urgent Action Required:
{{#each critical_gaps}}
- {{this}}
{{/each}}

The EU is actively enforcing these regulations, with penalties up to €5M or 10% of annual turnover.

📥 Download Your Urgent Action Plan (PDF):
[Download Link]

📞 Let's Fix This Together (Priority Booking):
I'm blocking time this week for organizations in your situation. Book a 30-minute emergency consultation:
[Calendar Link - Priority Slots]

We'll show you exactly:
- What to fix first (critical path)
- How to demonstrate compliance fast
- How cryptographic proof protects you from "willful blindness" claims

Don't wait for an audit to discover these gaps.

Best,
[Founder Name]
Founder, Halogate

P.S. This is urgent. Book your call today: [Calendar Link]
```

---

### Weekly Newsletter Template

**Subject**: [Regulatory Update] {{headline}} - Week of {{date}}

**From**: Halogate Team <hello@halogate.io>

**Body**:

```
Hi {{first_name}},

Here's what happened in crypto compliance this week:

---

## 📰 This Week's Top Story

**{{main_headline}}**

{{summary_paragraph}}

[Read Full Analysis] → [Blog Link]

---

## 🔍 Quick Hits

**1. {{headline_2}}**
{{one_sentence_summary}}
[Read More]

**2. {{headline_3}}**
{{one_sentence_summary}}
[Read More]

**3. {{headline_4}}**
{{one_sentence_summary}}
[Read More]

---

## 📚 New Resources

→ [New Blog Post Title]: [Link]
→ [Webinar/Guide Title]: [Link]

---

## 💡 Compliance Tip of the Week

{{practical_tip_with_action_item}}

---

## 📞 Need Help?

Struggling with MiCA, DORA, or Travel Rule compliance?
Book a free consultation: [Calendar Link]

See you next week,
[Founder Name]

---

Halogate | Cryptographic Proof for Compliance
[Website] | [LinkedIn] | [Unsubscribe]
```

---

### Demo Confirmation Email

**Subject**: Your Halogate Demo is Confirmed - {{demo_date}} at {{demo_time}}

**From**: Halogate Team <hello@halogate.io>

**Body**:

```
Hi {{first_name}},

Your demo is confirmed!

📅 **When**: {{demo_date}} at {{demo_time}} {{timezone}}
🔗 **Join Link**: {{zoom_link}}
⏱️ **Duration**: 30 minutes

---

## What to Expect:

In our demo, we'll show you:
1. **Real-time compliance dashboard** - See your compliance score live
2. **Automated evidence collection** - No more manual screenshots
3. **Cryptographic proof** - Audit-ready, tamper-proof logs
4. **MiCA/DORA mapping** - See your controls mapped to regulations

---

## Come Prepared:

To make this demo valuable for you, consider:
- What's your biggest compliance pain point?
- What regulations apply to your organization?
- What does your current evidence collection process look like?

(No need to reply - we'll ask during the demo!)

---

## Can't Make It?

Reschedule here: [Calendar Link]

Questions before the demo?
Reply to this email or call us: [Phone]

Looking forward to showing you Halogate!

Best,
[Sales Rep Name]
Halogate

---

📥 Want a Preview?
Watch our 5-minute product tour: [Link]
```

---

## Part 5: Automated Email Sequences

### Sequence 1: Scorecard Lead Nurture (4 Emails)

**Email 1** (Immediate): Scorecard results + personalized recommendations
**Email 2** (Day 3): "3 Quick Wins to Improve Your Score"
**Email 3** (Day 7): Case study - "How [Company] went from 55 to 95 in 60 days"
**Email 4** (Day 14): Demo offer + calendar link

### Sequence 2: Blog Download Follow-Up (3 Emails)

**Email 1** (Immediate): PDF delivery + related resources
**Email 2** (Day 5): "3 More Resources on [Topic]"
**Email 3** (Day 10): "Ready to automate [Topic]?" + demo CTA

### Sequence 3: Demo No-Show Recovery (2 Emails)

**Email 1** (1 hour after): "We missed you - reschedule?"
**Email 2** (Day 2): "Last chance to see Halogate in action" + self-service tour link

---

## Part 6: SendGrid API Integration

### Backend Integration (Node.js)

**Install SendGrid SDK**:

```bash
npm install @sendgrid/mail
```

**Create Email Service** (`server/services/email.ts`):

```typescript
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendWelcomeEmail(to: string, firstName: string) {
  const msg = {
    to,
    from: "hello@halogate.io",
    templateId: "d-xxxxx", // SendGrid template ID
    dynamicTemplateData: {
      first_name: firstName,
    },
  };

  await sgMail.send(msg);
}

export async function sendScorecardResults(
  to: string,
  firstName: string,
  score: number,
  gaps: string[],
) {
  const templateId = score >= 80 ? "d-high-score" : score >= 50 ? "d-medium-score" : "d-low-score";

  const msg = {
    to,
    from: "hello@halogate.io",
    templateId,
    dynamicTemplateData: {
      first_name: firstName,
      scorecard_score: score,
      critical_gaps: gaps,
    },
  };

  await sgMail.send(msg);
}
```

**Environment Variables** (`.env`):

```
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=hello@halogate.io
SENDGRID_FROM_NAME=Halogate Team
```

---

## Part 7: Mailchimp Alternative Setup

If using Mailchimp instead of SendGrid:

### Setup Steps:

1. Create account at mailchimp.com
2. Verify domain (similar DNS records)
3. Create audiences (lists)
4. Design email templates in Mailchimp editor
5. Set up automations (same sequences as above)

### API Integration:

```bash
npm install @mailchimp/mailchimp_marketing
```

---

## Part 8: Email Compliance (GDPR/CAN-SPAM)

### Required Elements in Every Email:

✅ **Physical Address** (footer):

```
Halogate
[Business Address]
[City, State, ZIP]
```

✅ **Unsubscribe Link** (footer):

```
Don't want to receive these emails? [Unsubscribe]
```

✅ **Clear Sender Identity** (from line):

- Use real person name or "Halogate Team"
- Never misleading subject lines

✅ **Opt-In Confirmation** (double opt-in):

- Send confirmation email after signup
- Only add to list after click

### GDPR Compliance Checklist:

- [ ] Privacy policy link in footer
- [ ] Data processing agreement with SendGrid
- [ ] Consent checkbox on signup forms
- [ ] Easy unsubscribe mechanism
- [ ] Data export capability (if requested)

---

## Part 9: Email Analytics & KPIs

### Key Metrics to Track:

**Deliverability**:

- Delivery rate: >99% (ideal)
- Bounce rate: <2%
- Spam complaint rate: <0.1%

**Engagement**:

- Open rate: 25-35% (B2B average)
- Click-through rate: 3-5%
- Unsubscribe rate: <0.5%

**Conversions**:

- Email → Website visit: 10-15%
- Email → Demo booking: 2-5%
- Email → Paid customer: 0.5-1%

### SendGrid Dashboard Views:

1. **Campaign Performance** (weekly newsletter stats)
2. **Automation Performance** (nurture sequence stats)
3. **Engagement Over Time** (trend analysis)
4. **Geographic Distribution** (where opens happen)

---

## Part 10: Launch Checklist

### Pre-Launch (Do First):

- [ ] Create SendGrid account
- [ ] Add DNS records (SPF, DKIM, DMARC)
- [ ] Verify domain authentication (wait 24-48h)
- [ ] Create sender identities
- [ ] Set up contact lists and custom fields
- [ ] Design email templates in SendGrid
- [ ] Integrate SendGrid API with backend
- [ ] Test send to internal emails

### Launch Week 1:

- [ ] Send welcome email to existing contacts (if any)
- [ ] Set up automated sequences (scorecard, blog download)
- [ ] Schedule first newsletter (Friday 10 AM EST)
- [ ] Monitor deliverability metrics

### Ongoing Optimization:

- [ ] Weekly: Review open/click rates, optimize subject lines
- [ ] Monthly: Clean list (remove bounces), segment analysis
- [ ] Quarterly: A/B test email designs, update templates

---

## Configuration Files Reference

**DNS Records** (add to your DNS provider):

- `/docs/EMAIL_DNS_RECORDS.txt` (copy-paste ready)

**SendGrid Templates** (HTML):

- `/docs/email-templates/welcome.html`
- `/docs/email-templates/scorecard-results.html`
- `/docs/email-templates/newsletter.html`
- `/docs/email-templates/demo-confirmation.html`

**API Integration Code**:

- `/server/services/email.ts`
- `/server/routes/email.ts`

---

## Support Resources

**SendGrid Documentation**: https://docs.sendgrid.com/
**DNS Verification Help**: https://docs.sendgrid.com/ui/account-and-settings/how-to-set-up-domain-authentication
**Template Design**: https://mc.sendgrid.com/dynamic-templates

**Need Help?**

- SendGrid Support: support@sendgrid.com
- DNS Issues: Contact your DNS provider (Cloudflare, Route53, etc.)

---

**Status**: Email infrastructure setup guide complete
**Next Steps**:

1. Create SendGrid account
2. Add DNS records
3. Design templates
4. Integrate API
5. Test sends

**Estimated Setup Time**: 4-6 hours (including DNS propagation wait)
