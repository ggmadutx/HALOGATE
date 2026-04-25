# Email Templates Skill

## When to Use

Activate when the user asks to create, update, or review transactional email templates. Use for compliance notifications, audit alerts, breach notifications, partner invitations, and any automated email communications.

## Project Context

- **Email service**: AWS SES (Simple Email Service)
- **Not using**: Resend — all email goes through AWS SES
- **AWS SDK**: Already configured in the project
- **Template location**: Store email templates as functions that return HTML strings

## Email Categories for Compliance Platforms

### Critical Notifications (must send immediately)

- **Breach notification** — GDPR Art. 33 requires 72-hour notification to supervisory authority
- **DSAR received** — Data Subject Access Request acknowledgment
- **Incident escalation** — Security incident requiring immediate attention
- **Compliance deadline warning** — Regulatory filing deadline approaching

### Operational Notifications

- **Audit scheduled** — Upcoming audit notification to stakeholders
- **Finding assigned** — Audit finding or remediation task assigned
- **Control review due** — Periodic control review reminder
- **Evidence collection reminder** — Evidence upload deadline approaching
- **Policy approval required** — Policy document awaiting approval

### Partner/Client Communications

- **Partner invitation** — New partner onboarding invitation
- **Client onboarding welcome** — New client welcome with setup steps
- **QBR report ready** — Quarterly business review available
- **Compliance score update** — Client compliance posture change

### Administrative

- **User added to organization** — New team member notification
- **Role change** — Permission/role update notification
- **MFA enrollment reminder** — Security enrollment prompt
- **Payment receipt** — Billing confirmation

## HTML Email Template Structure

```typescript
interface EmailTemplateOptions {
  recipientName: string;
  subject: string;
  preheaderText?: string;
}

function baseTemplate(options: EmailTemplateOptions, bodyContent: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${options.subject}</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <![endif]-->
  <style>
    body { margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
    .header { background: #0f172a; padding: 24px 32px; }
    .header img { height: 32px; }
    .body { padding: 32px; }
    .footer { padding: 24px 32px; background: #f8fafc; color: #64748b; font-size: 12px; }
    h1 { color: #0f172a; font-size: 20px; margin: 0 0 16px; }
    p { color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 12px; }
    .btn { display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 14px; }
    .alert-critical { border-left: 4px solid #dc2626; padding: 12px 16px; background: #fef2f2; margin: 16px 0; }
    .alert-warning { border-left: 4px solid #f59e0b; padding: 12px 16px; background: #fffbeb; margin: 16px 0; }
    .alert-info { border-left: 4px solid #2563eb; padding: 12px 16px; background: #eff6ff; margin: 16px 0; }
    .metadata { background: #f8fafc; border-radius: 6px; padding: 16px; margin: 16px 0; }
    .metadata-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 13px; }
    .metadata-label { color: #64748b; }
    .metadata-value { color: #0f172a; font-weight: 500; }
  </style>
</head>
<body>
  ${options.preheaderText ? `<div style="display:none;max-height:0;overflow:hidden">${options.preheaderText}</div>` : ""}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5">
    <tr><td align="center" style="padding:32px 16px">
      <div class="container">
        <div class="header">
          <img src="https://www.halogate.io/images/halogate-logo.jpg" alt="Halogate" />
        </div>
        <div class="body">
          ${bodyContent}
        </div>
        <div class="footer">
          <p style="margin:0">Halogate Privacy Compliance Platform</p>
          <p style="margin:4px 0 0">This is an automated notification. Do not reply to this email.</p>
        </div>
      </div>
    </td></tr>
  </table>
</body>
</html>`;
}
```

## AWS SES Integration Pattern

```typescript
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const ses = new SESClient({ region: process.env.AWS_REGION || "us-east-1" });

async function sendEmail(to: string, subject: string, htmlBody: string) {
  const command = new SendEmailCommand({
    Destination: { ToAddresses: [to] },
    Message: {
      Subject: { Data: subject, Charset: "UTF-8" },
      Body: { Html: { Data: htmlBody, Charset: "UTF-8" } },
    },
    Source: process.env.SES_FROM_EMAIL || "noreply@halogate.io",
  });
  return ses.send(command);
}
```

## Design Rules

- Max width 600px for email client compatibility
- Use table-based layout for Outlook compatibility
- Inline critical styles, use `<style>` block as enhancement
- Test against: Gmail, Outlook (desktop + web), Apple Mail
- Include preheader text for inbox preview
- All images need `alt` text and absolute URLs
- CTA buttons: minimum 44px height, high contrast
- Keep copy terse — same philosophy as the app UI
- Include unsubscribe link for marketing emails (CAN-SPAM)
- Breach notifications must include: what happened, what data, what we're doing, what you should do, contact information (per GDPR Art. 34)
