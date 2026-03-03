/**
 * MARKETING EMAIL TEMPLATES
 *
 * Production-ready email templates for Rainmaker GTM Phase 3
 * Integrates with existing AWS SES service
 *
 * Templates:
 * 1. Welcome Email (newsletter signup)
 * 2. Scorecard Results (compliance assessment results)
 * 3. Demo Confirmation (meeting booked)
 * 4. Newsletter (weekly content)
 */

import { EmailTemplate } from "../aws/awsSESService";

// ==================== WELCOME EMAIL ====================
export const welcomeEmailTemplate: EmailTemplate = {
  name: "halogate_welcome",
  subject: "Welcome to Halogate - Your Compliance Intelligence Starts Now",
  htmlPart: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Welcome to Halogate</h1>
              <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">Transform compliance from a cost center to a revenue driver</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">Hi {{name}},</p>

              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                You're now part of an exclusive community of compliance leaders who understand that regulatory excellence is a competitive advantage, not a checkbox exercise.
              </p>

              <div style="background-color: #f9fafb; border-left: 4px solid #3b82f6; padding: 20px; margin: 30px 0;">
                <h3 style="margin: 0 0 15px 0; color: #1f2937; font-size: 18px;">What You Get:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #4b5563; line-height: 1.8;">
                  <li><strong>Weekly Intelligence Briefings</strong> - Regulatory updates that actually matter</li>
                  <li><strong>Exclusive Research</strong> - Deep dives like "The Sullivan Precedent" analysis</li>
                  <li><strong>Actionable Frameworks</strong> - MiCA, DORA, Travel Rule implementation guides</li>
                  <li><strong>Early Access</strong> - New tools and assessments before anyone else</li>
                </ul>
              </div>

              <h3 style="margin: 30px 0 15px 0; color: #1f2937; font-size: 20px;">Start Here:</h3>

              <!-- CTA Buttons -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
                <tr>
                  <td style="padding: 10px;">
                    <a href="https://halogate.io/compliance-scorecard?utm_source=email&utm_medium=welcome&utm_campaign=nurture" style="display: block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 16px 24px; border-radius: 6px; text-align: center; font-weight: 600; font-size: 16px;">
                      Take the 3-Minute Compliance Scorecard →
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px;">
                    <a href="https://halogate.io/insights/sullivan-precedent?utm_source=email&utm_medium=welcome&utm_campaign=nurture" style="display: block; background-color: #ffffff; color: #3b82f6; text-decoration: none; padding: 16px 24px; border-radius: 6px; text-align: center; font-weight: 600; font-size: 16px; border: 2px solid #3b82f6;">
                      Read: The Sullivan Precedent Analysis
                    </a>
                  </td>
                </tr>
              </table>

              <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 20px; margin: 30px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                  <strong>🎯 Pro Tip:</strong> Complete your Compliance Scorecard first. It takes 3 minutes and gives you a personalized roadmap. 67% of companies who complete it book a demo within 7 days.
                </p>
              </div>

              <p style="margin: 30px 0 10px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Questions? Just reply to this email - I read every response.
              </p>

              <p style="margin: 20px 0 0 0; color: #374151; font-size: 16px; line-height: 1.6;">
                <strong>Building compliance that drives revenue,</strong><br>
                The Halogate Team
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                Halogate | Compliance Intelligence for Crypto
              </p>
              <p style="margin: 0 0 15px 0; color: #9ca3af; font-size: 12px;">
                You're receiving this because you subscribed at halogate.io
              </p>
              <a href="{{unsubscribe_url}}" style="color: #6b7280; font-size: 12px; text-decoration: underline;">Unsubscribe</a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
  textPart: `Welcome to Halogate

Hi {{name}},

You're now part of an exclusive community of compliance leaders who understand that regulatory excellence is a competitive advantage, not a checkbox exercise.

WHAT YOU GET:
- Weekly Intelligence Briefings - Regulatory updates that actually matter
- Exclusive Research - Deep dives like "The Sullivan Precedent" analysis
- Actionable Frameworks - MiCA, DORA, Travel Rule implementation guides
- Early Access - New tools and assessments before anyone else

START HERE:

1. Take the 3-Minute Compliance Scorecard
   https://halogate.io/compliance-scorecard?utm_source=email&utm_medium=welcome&utm_campaign=nurture

2. Read: The Sullivan Precedent Analysis
   https://halogate.io/insights/sullivan-precedent?utm_source=email&utm_medium=welcome&utm_campaign=nurture

PRO TIP: Complete your Compliance Scorecard first. It takes 3 minutes and gives you a personalized roadmap. 67% of companies who complete it book a demo within 7 days.

Questions? Just reply to this email - I read every response.

Building compliance that drives revenue,
The Halogate Team

---
Halogate | Compliance Intelligence for Crypto
Unsubscribe: {{unsubscribe_url}}
  `,
};

// ==================== SCORECARD RESULTS EMAIL ====================
export const scorecardResultsTemplate: EmailTemplate = {
  name: "halogate_scorecard_results",
  subject: "Your Compliance Score: {{score}}/100 - {{severity_label}}",
  htmlPart: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

          <!-- Header with Score -->
          <tr>
            <td style="background-color: {{header_color}}; padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700;">Your Compliance Score</h1>
              <div style="margin: 20px 0;">
                <div style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); border-radius: 50%; padding: 30px; backdrop-filter: blur(10px);">
                  <span style="color: #ffffff; font-size: 64px; font-weight: 800;">{{score}}</span>
                  <span style="color: #ffffff; font-size: 32px; font-weight: 400;">/100</span>
                </div>
              </div>
              <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 18px; font-weight: 600;">{{severity_label}}</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">Hi {{name}},</p>

              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Thank you for completing the Halogate Compliance Scorecard. Your assessment reveals both strengths and critical gaps in your compliance program.
              </p>

              <!-- Category Breakdown -->
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 25px; margin: 30px 0;">
                <h3 style="margin: 0 0 20px 0; color: #1f2937; font-size: 20px;">Category Breakdown</h3>

                <div style="margin-bottom: 20px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #4b5563; font-size: 14px; font-weight: 600;">Legal & Regulatory</span>
                    <span style="color: #1f2937; font-size: 14px; font-weight: 700;">{{legal_score}}%</span>
                  </div>
                  <div style="background-color: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div style="background-color: {{legal_color}}; height: 100%; width: {{legal_score}}%;"></div>
                  </div>
                </div>

                <div style="margin-bottom: 20px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #4b5563; font-size: 14px; font-weight: 600;">ICT & Operations</span>
                    <span style="color: #1f2937; font-size: 14px; font-weight: 700;">{{ict_score}}%</span>
                  </div>
                  <div style="background-color: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div style="background-color: {{ict_color}}; height: 100%; width: {{ict_score}}%;"></div>
                  </div>
                </div>

                <div style="margin-bottom: 20px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #4b5563; font-size: 14px; font-weight: 600;">Financial Crime</span>
                    <span style="color: #1f2937; font-size: 14px; font-weight: 700;">{{financial_score}}%</span>
                  </div>
                  <div style="background-color: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div style="background-color: {{financial_color}}; height: 100%; width: {{financial_score}}%;"></div>
                  </div>
                </div>

                <div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="color: #4b5563; font-size: 14px; font-weight: 600;">Governance & Risk</span>
                    <span style="color: #1f2937; font-size: 14px; font-weight: 700;">{{governance_score}}%</span>
                  </div>
                  <div style="background-color: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div style="background-color: {{governance_color}}; height: 100%; width: {{governance_score}}%;"></div>
                  </div>
                </div>
              </div>

              <!-- Critical Gaps -->
              <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 15px 0; color: #991b1b; font-size: 18px;">🚨 Critical Gaps Identified</h3>
                <ul style="margin: 0; padding-left: 20px; color: #7f1d1d; line-height: 1.8;">
                  {{#each critical_gaps}}
                    <li>{{this}}</li>
                  {{/each}}
                </ul>
              </div>

              <!-- Recommendations -->
              <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 15px 0; color: #166534; font-size: 18px;">✅ Priority Actions</h3>
                <ol style="margin: 0; padding-left: 20px; color: #14532d; line-height: 1.8;">
                  {{#each recommendations}}
                    <li><strong>{{this}}</strong></li>
                  {{/each}}
                </ol>
              </div>

              <!-- The Reality Check -->
              <div style="background-color: #fef3c7; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 30px 0;">
                <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 18px;">💡 The Reality Check</h3>
                <p style="margin: 0 0 15px 0; color: #78350f; font-size: 15px; line-height: 1.6;">
                  <strong>A score of {{score}}/100 means:</strong>
                </p>
                <p style="margin: 0; color: #78350f; font-size: 15px; line-height: 1.6;">
                  {{reality_check_message}}
                </p>
              </div>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td style="padding: 10px;">
                    <a href="https://halogate.io/demo?utm_source=email&utm_medium=scorecard&utm_campaign=results&score={{score}}" style="display: block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 18px 24px; border-radius: 6px; text-align: center; font-weight: 700; font-size: 18px;">
                      Book a 30-Minute Strategy Call →
                    </a>
                    <p style="margin: 10px 0 0 0; text-align: center; color: #6b7280; font-size: 13px;">
                      See how to close these gaps in 90 days
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin: 30px 0 10px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                We'll walk you through a personalized remediation roadmap in our call. No sales pitch - just a practical plan you can execute immediately.
              </p>

              <p style="margin: 20px 0 0 0; color: #374151; font-size: 16px; line-height: 1.6;">
                <strong>Ready to turn compliance into a competitive advantage?</strong><br>
                The Halogate Team
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                Halogate | Compliance Intelligence for Crypto
              </p>
              <p style="margin: 0 0 15px 0; color: #9ca3af; font-size: 12px;">
                Assessment ID: {{assessment_id}}
              </p>
              <a href="{{unsubscribe_url}}" style="color: #6b7280; font-size: 12px; text-decoration: underline;">Unsubscribe</a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
  textPart: `YOUR COMPLIANCE SCORE: {{score}}/100 - {{severity_label}}

Hi {{name}},

Thank you for completing the Halogate Compliance Scorecard. Your assessment reveals both strengths and critical gaps in your compliance program.

CATEGORY BREAKDOWN:
- Legal & Regulatory: {{legal_score}}%
- ICT & Operations: {{ict_score}}%
- Financial Crime: {{financial_score}}%
- Governance & Risk: {{governance_score}}%

CRITICAL GAPS IDENTIFIED:
{{#each critical_gaps}}
- {{this}}
{{/each}}

PRIORITY ACTIONS:
{{#each recommendations}}
{{@index}}. {{this}}
{{/each}}

THE REALITY CHECK:
A score of {{score}}/100 means: {{reality_check_message}}

NEXT STEP:
Book a 30-Minute Strategy Call to see how to close these gaps in 90 days.
https://halogate.io/demo?utm_source=email&utm_medium=scorecard&utm_campaign=results&score={{score}}

We'll walk you through a personalized remediation roadmap in our call. No sales pitch - just a practical plan you can execute immediately.

Ready to turn compliance into a competitive advantage?
The Halogate Team

---
Halogate | Compliance Intelligence for Crypto
Assessment ID: {{assessment_id}}
Unsubscribe: {{unsubscribe_url}}
  `,
};

// ==================== DEMO CONFIRMATION EMAIL ====================
export const demoConfirmationTemplate: EmailTemplate = {
  name: "halogate_demo_confirmation",
  subject: "Demo Confirmed: {{demo_date}} at {{demo_time}} with {{host_name}}",
  htmlPart: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 30px; text-align: center;">
              <div style="font-size: 48px; margin-bottom: 15px;">✅</div>
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Demo Confirmed!</h1>
              <p style="margin: 10px 0 0 0; color: #d1fae5; font-size: 16px;">We're looking forward to meeting you</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">Hi {{name}},</p>

              <p style="margin: 0 0 30px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Your demo is confirmed. Here are the details:
              </p>

              <!-- Meeting Details Card -->
              <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 2px solid #3b82f6; border-radius: 12px; padding: 30px; margin: 30px 0;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #bfdbfe;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 600;">📅 DATE:</span>
                      <div style="color: #1f2937; font-size: 18px; font-weight: 700; margin-top: 5px;">{{demo_date}}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #bfdbfe;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 600;">⏰ TIME:</span>
                      <div style="color: #1f2937; font-size: 18px; font-weight: 700; margin-top: 5px;">{{demo_time}} ({{timezone}})</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #bfdbfe;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 600;">👤 HOST:</span>
                      <div style="color: #1f2937; font-size: 18px; font-weight: 700; margin-top: 5px;">{{host_name}}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 600;">⏱️ DURATION:</span>
                      <div style="color: #1f2937; font-size: 18px; font-weight: 700; margin-top: 5px;">30 minutes</div>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Meeting Link CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                <tr>
                  <td style="padding: 10px;">
                    <a href="{{meeting_link}}" style="display: block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 18px 24px; border-radius: 6px; text-align: center; font-weight: 700; font-size: 18px;">
                      Join Meeting →
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 10px;">
                    <a href="{{calendar_link}}" style="display: block; background-color: #ffffff; color: #3b82f6; text-decoration: none; padding: 16px 24px; border-radius: 6px; text-align: center; font-weight: 600; font-size: 16px; border: 2px solid #3b82f6;">
                      📅 Add to Calendar
                    </a>
                  </td>
                </tr>
              </table>

              <!-- What to Expect -->
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 25px; margin: 30px 0;">
                <h3 style="margin: 0 0 15px 0; color: #1f2937; font-size: 18px;">What We'll Cover (30 Minutes)</h3>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 8px 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                      <strong style="color: #1f2937;">Minutes 0-5:</strong> Your current compliance challenges
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                      <strong style="color: #1f2937;">Minutes 5-15:</strong> Live walkthrough of Halogate platform
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                      <strong style="color: #1f2937;">Minutes 15-25:</strong> Custom roadmap for your organization
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                      <strong style="color: #1f2937;">Minutes 25-30:</strong> Pricing, implementation timeline, Q&A
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Preparation Tips -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 16px;">💡 Get the Most Value:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #78350f; line-height: 1.8; font-size: 14px;">
                  <li>Have your compliance scorecard results handy (if completed)</li>
                  <li>Know your top 3 regulatory concerns (MiCA, DORA, Travel Rule, etc.)</li>
                  <li>Invite your Head of Compliance or CISO to join</li>
                  <li>Prepare questions about implementation timeline</li>
                </ul>
              </div>

              <!-- Reschedule Option -->
              <p style="margin: 30px 0 10px 0; color: #6b7280; font-size: 14px; line-height: 1.6; text-align: center;">
                Need to reschedule? <a href="{{reschedule_link}}" style="color: #3b82f6; text-decoration: underline;">Click here</a>
              </p>

              <p style="margin: 30px 0 0 0; color: #374151; font-size: 16px; line-height: 1.6;">
                <strong>See you soon,</strong><br>
                {{host_name}} & The Halogate Team
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                Halogate | Compliance Intelligence for Crypto
              </p>
              <p style="margin: 0 0 15px 0; color: #9ca3af; font-size: 12px;">
                Meeting ID: {{meeting_id}}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
  textPart: `DEMO CONFIRMED!

Hi {{name}},

Your demo is confirmed. Here are the details:

📅 DATE: {{demo_date}}
⏰ TIME: {{demo_time}} ({{timezone}})
👤 HOST: {{host_name}}
⏱️ DURATION: 30 minutes

JOIN MEETING:
{{meeting_link}}

ADD TO CALENDAR:
{{calendar_link}}

WHAT WE'LL COVER (30 MINUTES):
- Minutes 0-5: Your current compliance challenges
- Minutes 5-15: Live walkthrough of Halogate platform
- Minutes 15-25: Custom roadmap for your organization
- Minutes 25-30: Pricing, implementation timeline, Q&A

GET THE MOST VALUE:
- Have your compliance scorecard results handy (if completed)
- Know your top 3 regulatory concerns (MiCA, DORA, Travel Rule, etc.)
- Invite your Head of Compliance or CISO to join
- Prepare questions about implementation timeline

Need to reschedule? {{reschedule_link}}

See you soon,
{{host_name}} & The Halogate Team

---
Halogate | Compliance Intelligence for Crypto
Meeting ID: {{meeting_id}}
  `,
};

// ==================== NEWSLETTER TEMPLATE ====================
export const newsletterTemplate: EmailTemplate = {
  name: "halogate_newsletter",
  subject: "{{newsletter_title}} | Compliance Intelligence {{week_label}}",
  htmlPart: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 40px 30px;">
              <h1 style="margin: 0 0 10px 0; color: #ffffff; font-size: 32px; font-weight: 800;">{{newsletter_title}}</h1>
              <p style="margin: 0; color: #94a3b8; font-size: 14px; font-weight: 500;">COMPLIANCE INTELLIGENCE {{week_label}}</p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">

              <!-- Featured Article -->
              <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-radius: 12px; padding: 30px; margin: 0 0 40px 0;">
                <div style="color: #3b82f6; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">📌 Featured This Week</div>
                <h2 style="margin: 0 0 15px 0; color: #1f2937; font-size: 24px; font-weight: 700; line-height: 1.3;">{{featured_title}}</h2>
                <p style="margin: 0 0 20px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">{{featured_excerpt}}</p>
                <a href="{{featured_link}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                  Read Full Article →
                </a>
              </div>

              <!-- Regulatory Updates Section -->
              <div style="margin: 40px 0;">
                <h3 style="margin: 0 0 20px 0; color: #1f2937; font-size: 20px; font-weight: 700; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">📋 Regulatory Updates</h3>

                {{#each regulatory_updates}}
                <div style="margin-bottom: 25px; padding-bottom: 25px; border-bottom: 1px solid #f3f4f6;">
                  <h4 style="margin: 0 0 10px 0; color: #1f2937; font-size: 18px; font-weight: 600;">{{this.title}}</h4>
                  <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">{{this.source}} | {{this.date}}</p>
                  <p style="margin: 0 0 10px 0; color: #4b5563; font-size: 15px; line-height: 1.6;">{{this.summary}}</p>
                  <a href="{{this.link}}" style="color: #3b82f6; font-size: 14px; font-weight: 600; text-decoration: none;">Read more →</a>
                </div>
                {{/each}}
              </div>

              <!-- Industry Insights Section -->
              <div style="margin: 40px 0;">
                <h3 style="margin: 0 0 20px 0; color: #1f2937; font-size: 20px; font-weight: 700; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">💡 Industry Insights</h3>

                {{#each insights}}
                <div style="margin-bottom: 20px;">
                  <h4 style="margin: 0 0 8px 0; color: #1f2937; font-size: 16px; font-weight: 600;">{{this.title}}</h4>
                  <p style="margin: 0 0 10px 0; color: #4b5563; font-size: 14px; line-height: 1.6;">{{this.description}}</p>
                  <a href="{{this.link}}" style="color: #3b82f6; font-size: 13px; font-weight: 600; text-decoration: none;">Read more →</a>
                </div>
                {{/each}}
              </div>

              <!-- Upcoming Events/Webinars -->
              {{#if upcoming_events}}
              <div style="background-color: #fef3c7; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 30px 0;">
                <h3 style="margin: 0 0 15px 0; color: #92400e; font-size: 18px; font-weight: 700;">📅 Upcoming Events</h3>
                {{#each upcoming_events}}
                <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #fde68a;">
                  <div style="color: #78350f; font-size: 15px; font-weight: 600;">{{this.title}}</div>
                  <div style="color: #92400e; font-size: 13px; margin: 5px 0;">{{this.date}} at {{this.time}}</div>
                  <a href="{{this.registration_link}}" style="color: #b45309; font-size: 13px; font-weight: 600; text-decoration: underline;">Register Now →</a>
                </div>
                {{/each}}
              </div>
              {{/if}}

              <!-- Resource of the Week -->
              <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 25px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 10px 0; color: #166534; font-size: 18px; font-weight: 700;">📚 Resource of the Week</h3>
                <div style="color: #14532d; font-size: 16px; font-weight: 600; margin-bottom: 10px;">{{resource_title}}</div>
                <p style="margin: 0 0 15px 0; color: #15803d; font-size: 14px; line-height: 1.6;">{{resource_description}}</p>
                <a href="{{resource_link}}" style="display: inline-block; background-color: #16a34a; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                  Download Now →
                </a>
              </div>

              <!-- Quick Links -->
              <div style="margin: 40px 0 30px 0;">
                <h3 style="margin: 0 0 15px 0; color: #1f2937; font-size: 18px; font-weight: 600;">🔗 Quick Links</h3>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 8px 0;">
                      <a href="https://halogate.io/blog?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}" style="color: #3b82f6; font-size: 14px; text-decoration: none;">→ Browse All Articles</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <a href="https://halogate.io/compliance-scorecard?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}" style="color: #3b82f6; font-size: 14px; text-decoration: none;">→ Take Compliance Scorecard</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <a href="https://halogate.io/demo?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}" style="color: #3b82f6; font-size: 14px; text-decoration: none;">→ Book a Demo</a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Footer Message -->
              <div style="background-color: #f9fafb; border-radius: 8px; padding: 20px; margin: 30px 0; text-align: center;">
                <p style="margin: 0 0 10px 0; color: #4b5563; font-size: 14px; line-height: 1.6;">
                  <strong>Have feedback or want to see specific topics covered?</strong>
                </p>
                <p style="margin: 0; color: #6b7280; font-size: 13px;">
                  Reply to this email - we read every response
                </p>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #1f2937; padding: 30px; text-align: center;">
              <p style="margin: 0 0 10px 0; color: #d1d5db; font-size: 14px; font-weight: 600;">
                Halogate | Compliance Intelligence for Crypto
              </p>
              <p style="margin: 0 0 15px 0; color: #9ca3af; font-size: 12px;">
                Turning regulatory complexity into competitive advantage
              </p>
              <div style="margin: 20px 0;">
                <a href="https://linkedin.com/company/halogate" style="color: #60a5fa; font-size: 12px; text-decoration: none; margin: 0 10px;">LinkedIn</a>
                <a href="https://twitter.com/halogate" style="color: #60a5fa; font-size: 12px; text-decoration: none; margin: 0 10px;">Twitter</a>
                <a href="https://halogate.io/blog" style="color: #60a5fa; font-size: 12px; text-decoration: none; margin: 0 10px;">Blog</a>
              </div>
              <p style="margin: 15px 0 0 0; color: #6b7280; font-size: 11px;">
                <a href="{{unsubscribe_url}}" style="color: #9ca3af; text-decoration: underline;">Unsubscribe</a> |
                <a href="https://halogate.io/privacy" style="color: #9ca3af; text-decoration: underline;">Privacy Policy</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
  textPart: `{{newsletter_title}}
COMPLIANCE INTELLIGENCE {{week_label}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 FEATURED THIS WEEK

{{featured_title}}

{{featured_excerpt}}

Read full article: {{featured_link}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 REGULATORY UPDATES

{{#each regulatory_updates}}
{{this.title}}
{{this.source}} | {{this.date}}
{{this.summary}}
Read more: {{this.link}}

{{/each}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 INDUSTRY INSIGHTS

{{#each insights}}
{{this.title}}
{{this.description}}
Read more: {{this.link}}

{{/each}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

{{#if upcoming_events}}
📅 UPCOMING EVENTS

{{#each upcoming_events}}
{{this.title}}
{{this.date}} at {{this.time}}
Register: {{this.registration_link}}

{{/each}}
{{/if}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📚 RESOURCE OF THE WEEK

{{resource_title}}
{{resource_description}}
Download: {{resource_link}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔗 QUICK LINKS

→ Browse All Articles: https://halogate.io/blog?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}
→ Take Compliance Scorecard: https://halogate.io/compliance-scorecard?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}
→ Book a Demo: https://halogate.io/demo?utm_source=email&utm_medium=newsletter&utm_campaign={{campaign_id}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Have feedback or want to see specific topics covered?
Reply to this email - we read every response.

Halogate | Compliance Intelligence for Crypto
Turning regulatory complexity into competitive advantage

Unsubscribe: {{unsubscribe_url}}
Privacy Policy: https://halogate.io/privacy
  `,
};

// Export all templates
export const marketingTemplates = [
  welcomeEmailTemplate,
  scorecardResultsTemplate,
  demoConfirmationTemplate,
  newsletterTemplate,
];
