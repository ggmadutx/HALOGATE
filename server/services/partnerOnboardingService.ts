/**
 * Partner Onboarding Automation Service
 * Handles automatic partner activation, code generation, portal access, demo provisioning
 */

import { db } from "../db";
import { eq, and, sql, like } from "drizzle-orm";
import {
  resellerPartners,
  users,
  orgProfiles,
  partnerOnboardingStatus,
  partnerOnboardingTasks,
} from "@shared/schema";
import type {
  PartnerOnboardingStatus,
  PartnerOnboardingTask,
} from "@shared/schema-partner-extensions";
import { sendEmail } from "./emailService";
import { nanoid } from "nanoid";
import { hash } from "@node-rs/argon2";
import { logger } from "../logger";
import crypto from "crypto";

// ============================================================================
// TYPES
// ============================================================================

interface OnboardPartnerInput {
  partnerId: string;
  contactName: string;
  contactEmail: string;
  companyName: string;
}

interface WelcomeEmailSchedule {
  emailType: string;
  dayOffset: number;
  subject: string;
  sendFunction: (partner: any, onboardingStatus: any) => Promise<void>;
}

// ============================================================================
// PARTNER CODE GENERATION
// ============================================================================

/**
 * Generate unique partner code from company name
 * Format: COMPANY-### (e.g., "MRKS-001", "CHNL-002")
 */
export async function generatePartnerCode(companyName: string): Promise<string> {
  // Extract company abbreviation (first 4 letters of first word, uppercase)
  const abbreviation = companyName
    .split(" ")[0]
    .substring(0, 4)
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

  // Find highest existing sequence number for this abbreviation
  const existingCodes = await db
    .select({ partnerCode: resellerPartners.partnerCode })
    .from(resellerPartners)
    .where(like(resellerPartners.partnerCode, abbreviation + "-%"));

  let maxSequence = 0;
  existingCodes.forEach((row) => {
    const match = row.partnerCode?.match(/-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxSequence) maxSequence = num;
    }
  });

  const nextSequence = maxSequence + 1;
  const partnerCode = `${abbreviation}-${String(nextSequence).padStart(3, "0")}`;

  return partnerCode;
}

// ============================================================================
// ONBOARD PARTNER (Main Entry Point)
// ============================================================================

/**
 * Execute complete partner onboarding automation
 * Called when partner application is approved
 */
export async function onboardPartner(
  input: OnboardPartnerInput
): Promise<{
  partnerCode: string;
  userId: string;
  demoOrgId: string;
  onboardingStatusId: string;
}> {
  // Step 1: Generate partner code
  const partnerCode = await generatePartnerCode(input.companyName);

  // Update partner record with code
  await db
    .update(resellerPartners)
    .set({
      partnerCode,
      status: "active",
      approvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(resellerPartners.id, input.partnerId));

  // Step 2: Create portal user account
  const userId = await provisionPortalAccess({
    partnerId: input.partnerId,
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    partnerCode,
  });

  // Step 3: Create demo environment
  const demoOrgId = await createDemoEnvironment({
    partnerId: input.partnerId,
    partnerCode,
    companyName: input.companyName,
  });

  // Step 4: Create onboarding status record
  const [onboardingStatus] = await db
    .insert(partnerOnboardingStatus)
    .values({
      id: nanoid(),
      partnerId: input.partnerId,
      partnerCodeGenerated: true,
      portalAccessProvisioned: true,
      demoEnvironmentCreated: true,
      welcomeEmailSent: false, // Will be set after email sends
      onboardingChecklistCreated: false, // Will be set after tasks created
      onboardingStatus: "in_progress",
      onboardingStartedAt: new Date(),
    })
    .returning();

  // Step 5: Send welcome email sequence
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, input.partnerId))
    .limit(1);

  if (partner.length) {
    await sendWelcomeEmailSequence(partner[0], onboardingStatus);
  }

  // Step 6: Create onboarding checklist
  await createOnboardingChecklist(input.partnerId);

  // Update onboarding status with checklist created flag
  await db
    .update(partnerOnboardingStatus)
    .set({
      onboardingChecklistCreated: true,
      updatedAt: new Date(),
    })
    .where(eq(partnerOnboardingStatus.partnerId, input.partnerId));

  return {
    partnerCode,
    userId,
    demoOrgId,
    onboardingStatusId: onboardingStatus.id,
  };
}

// ============================================================================
// PORTAL ACCESS PROVISIONING
// ============================================================================

async function provisionPortalAccess(input: {
  partnerId: string;
  contactName: string;
  contactEmail: string;
  partnerCode: string;
}): Promise<string> {
  // Check if user already exists
  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, input.contactEmail))
    .limit(1);

  if (existingUsers.length) {
    // Update existing user to grant partner access
    await db
      .update(users)
      .set({
        role: "partner",
        updatedAt: new Date(),
      })
      .where(eq(users.id, existingUsers[0].id));

    return existingUsers[0].id;
  }

  // Create new user account
  const temporaryPassword = generateTemporaryPassword();
  const hashedPassword = await hash(temporaryPassword, {
    memoryCost: 19456,
    timeCost: 2,
    outputLen: 32,
    parallelism: 1,
  });

  const [newUser] = await db
    .insert(users)
    .values({
      id: nanoid(),
      email: input.contactEmail,
      username: input.contactEmail.split("@")[0],
      password: hashedPassword,
      role: "partner",
      fullName: input.contactName,
    })
    .returning();

  // Send password setup email
  await sendPasswordSetupEmail({
    email: input.contactEmail,
    name: input.contactName,
    partnerCode: input.partnerCode,
    temporaryPassword,
  });

  return newUser.id;
}

function generateTemporaryPassword(): string {
  // Generate a 32-character secure random password using cryptographic randomness
  const password = crypto.randomBytes(24).toString('base64url');
  return password;
}

async function sendPasswordSetupEmail(input: {
  email: string;
  name: string;
  partnerCode: string;
  temporaryPassword: string;
}) {
  await sendEmail({
    to: input.email,
    subject: "Welcome to Halogate Partner Portal - Set Your Password",
    html: `
      <h2>Welcome to Halogate Partner Portal!</h2>
      <p>Hi ${input.name},</p>

      <p>Your partner account has been activated! Here are your login credentials:</p>

      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Partner Code:</strong> ${input.partnerCode}</p>
        <p><strong>Email:</strong> ${input.email}</p>
        <p><strong>Temporary Password:</strong> <code style="background: #fff; padding: 4px 8px; border-radius: 4px;">${input.temporaryPassword}</code></p>
      </div>

      <p><a href="https://app.halogate.io/partners/login" style="display: inline-block; background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Log In to Portal</a></p>

      <p><strong>Important:</strong> Please change your password immediately after logging in.</p>

      <p>What's Next:</p>
      <ol>
        <li>Log in and complete your profile</li>
        <li>Review your onboarding checklist</li>
        <li>Access your demo environment</li>
        <li>Schedule your onboarding call</li>
      </ol>

      <p>Questions? Reply to this email or visit our <a href="https://app.halogate.io/partners/support">Partner Support Center</a>.</p>

      <p>Welcome aboard!<br>Halogate Partner Success Team</p>
    `,
  });
}

// ============================================================================
// DEMO ENVIRONMENT CREATION
// ============================================================================

async function createDemoEnvironment(input: {
  partnerId: string;
  partnerCode: string;
  companyName: string;
}): Promise<string> {
  // Create demo organization profile
  const [demoOrg] = await db
    .insert(orgProfiles)
    .values({
      id: nanoid(),
      orgName: `${input.companyName} - Demo Environment`,
      isDemo: true,
      demoExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
      demoResetCount: 0,
      demoOwnerPartnerId: input.partnerId,
      demoScenario: "crypto_exchange", // Default scenario
    } as any)
    .returning();

  // Note: Demo environment seeding will be handled by demoEnvironmentService
  // This just creates the org profile placeholder

  return demoOrg.id;
}

// ============================================================================
// WELCOME EMAIL SEQUENCE
// ============================================================================

async function sendWelcomeEmailSequence(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  // Email 1: Welcome (sent immediately)
  await sendWelcomeEmail(partner, onboardingStatus);

  // Update welcome email sent flag
  await db
    .update(partnerOnboardingStatus)
    .set({
      welcomeEmailSent: true,
      updatedAt: new Date(),
    })
    .where(eq(partnerOnboardingStatus.id, onboardingStatus.id));

  // Schedule follow-up emails
  // Note: In production, use a job queue (Bull, BullMQ) to schedule these
  // For now, these will be sent manually or via cron job
  scheduleFollowUpEmails(partner, onboardingStatus);
}

function scheduleFollowUpEmails(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  // Email schedule:
  // Day 0: Welcome email (sent above)
  // Day 3: Training reminder
  // Day 7: First client reminder
  // Day 14: Onboarding call reminder

  const emailSchedule: WelcomeEmailSchedule[] = [
    {
      emailType: "training_reminder",
      dayOffset: 3,
      subject: "Start Your Partner Training - Get Certified",
      sendFunction: sendTrainingReminderEmail,
    },
    {
      emailType: "first_client_reminder",
      dayOffset: 7,
      subject: "Ready to Submit Your First Client?",
      sendFunction: sendFirstClientReminderEmail,
    },
    {
      emailType: "onboarding_call_reminder",
      dayOffset: 14,
      subject: "Let's Schedule Your Partner Success Call",
      sendFunction: sendOnboardingCallReminderEmail,
    },
  ];

  // In production, this would queue jobs in a job queue
  // For now, log the schedule
  logger.info(`Scheduled ${emailSchedule.length} follow-up emails for partner ${partner.id}`);
}

async function sendWelcomeEmail(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  await sendEmail({
    to: partner.contactEmail,
    subject: `Welcome to Halogate Partner Network - ${partner.partnerCode}`,
    html: `
      <h2>Welcome to the Halogate Partner Network!</h2>
      <p>Hi ${partner.contactName},</p>

      <p>Congratulations! Your partnership application has been approved. We're excited to have ${partner.companyName} join our growing network of compliance experts.</p>

      <div style="background: #f0f9ff; border-left: 4px solid #0066cc; padding: 20px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Your Partner Details</h3>
        <p><strong>Partner Code:</strong> ${partner.partnerCode}</p>
        <p><strong>Partner Tier:</strong> ${partner.tier.charAt(0).toUpperCase() + partner.tier.slice(1)}</p>
        <p><strong>Status:</strong> Active</p>
      </div>

      <h3>What Happens Next?</h3>

      <p><strong>1. Complete Your Onboarding Checklist (10 tasks)</strong><br>
      We've created a personalized checklist to get you selling fast.<br>
      <a href="https://app.halogate.io/partners/onboarding">View Checklist</a></p>

      <p><strong>2. Access Your Demo Environment</strong><br>
      Your private demo tenant is ready with sample data for prospect presentations.<br>
      <a href="https://app.halogate.io/partners/demos">Launch Demo</a></p>

      <p><strong>3. Start Partner Training (3-4 hours)</strong><br>
      Learn the platform, crypto compliance frameworks, and sales techniques.<br>
      <a href="https://app.halogate.io/partners/training">Begin Training</a></p>

      <p><strong>4. Download Your Sales Kit</strong><br>
      Get sales decks, battle cards, ROI calculators, and lead magnets.<br>
      <a href="https://app.halogate.io/partners/resources">Download Kit</a></p>

      <h3>Your Partner Benefits</h3>
      <ul>
        <li><strong>Commission:</strong> ${getCommissionRate(partner.tier)} on all client subscriptions</li>
        <li><strong>MDF Budget:</strong> Marketing development funds for approved activities</li>
        <li><strong>Co-Marketing:</strong> Joint webinars, case studies, and content</li>
        <li><strong>Deal Registration:</strong> Protected margin on registered opportunities</li>
        <li><strong>Partner Success Manager:</strong> Dedicated support contact</li>
      </ul>

      <h3>Quick Links</h3>
      <p>
        <a href="https://app.halogate.io/partners/dashboard">Partner Dashboard</a> |
        <a href="https://app.halogate.io/partners/clients">Submit a Client</a> |
        <a href="https://app.halogate.io/partners/mdf">Request MDF</a> |
        <a href="https://app.halogate.io/partners/support">Get Support</a>
      </p>

      <p>We'll check in with you in a few days to see how you're progressing. In the meantime, if you have any questions, just reply to this email.</p>

      <p>Let's grow together!</p>

      <p>Best,<br>
      Halogate Partner Success Team<br>
      partners@halogate.io</p>
    `,
  });
}

async function sendTrainingReminderEmail(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Start Your Partner Training - Get Certified",
    html: `
      <h2>Ready to Get Certified?</h2>
      <p>Hi ${partner.contactName},</p>

      <p>It's been a few days since you joined the partner program. Have you started your training yet?</p>

      <p>Our partner training takes just 3-4 hours and covers everything you need to start selling:</p>

      <ul>
        <li><strong>Module 1: Platform Foundations (90 min)</strong> - Halogate features and workflows</li>
        <li><strong>Module 2: Compliance Frameworks (60 min)</strong> - MiCA, DORA, GDPR, AML/CTF basics</li>
        <li><strong>Module 3: Demo Scripts (45 min)</strong> - How to run effective product demos</li>
      </ul>

      <p><a href="https://app.halogate.io/partners/training" style="display: inline-block; background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Start Training Now</a></p>

      <p><strong>Why Get Certified?</strong></p>
      <ul>
        <li>Earn your "Certified Halogate Partner" badge</li>
        <li>Unlock higher commission tiers</li>
        <li>Gain confidence in client conversations</li>
        <li>Access advanced sales resources</li>
      </ul>

      <p>Need help? Reply to this email and we'll get you on track.</p>

      <p>Thanks,<br>Halogate Partner Success Team</p>
    `,
  });
}

async function sendFirstClientReminderEmail(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Ready to Submit Your First Client?",
    html: `
      <h2>Let's Get Your First Client Onboarded!</h2>
      <p>Hi ${partner.contactName},</p>

      <p>You've been a partner for a week now. Do you have any prospects ready to evaluate Halogate?</p>

      <h3>How to Submit a Client</h3>

      <p><strong>Step 1: Qualify the Opportunity</strong><br>
      Make sure they fit our ICP (crypto exchange, DeFi protocol, wallet provider, stablecoin issuer, etc.)</p>

      <p><strong>Step 2: Run a Demo</strong><br>
      Use your demo environment to show them the platform in action.<br>
      <a href="https://app.halogate.io/partners/demos">Launch Demo</a></p>

      <p><strong>Step 3: Submit via Portal</strong><br>
      Register the deal to protect your margin and submit the client info.<br>
      <a href="https://app.halogate.io/partners/clients/submit">Submit Client</a></p>

      <p><strong>Step 4: We Take It From Here</strong><br>
      Our team will handle contracting, payment processing, and onboarding.</p>

      <h3>Need Help Closing?</h3>

      <p>Use these tools to accelerate the sales cycle:</p>
      <ul>
        <li><a href="https://app.halogate.io/partners/resources/roi-calculator">ROI Calculator</a> - Show the business case</li>
        <li><a href="https://app.halogate.io/partners/resources/battle-cards">Battle Cards</a> - Handle objections and competitive threats</li>
        <li><a href="https://app.halogate.io/partners/resources/case-studies">Case Studies</a> - Prove success with similar companies</li>
      </ul>

      <p>Questions? Reply to this email or schedule a call with your Partner Success Manager.</p>

      <p>Best,<br>Halogate Partner Success Team</p>
    `,
  });
}

async function sendOnboardingCallReminderEmail(
  partner: any,
  onboardingStatus: PartnerOnboardingStatus
) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Let's Schedule Your Partner Success Call",
    html: `
      <h2>Time for Your Partner Success Call</h2>
      <p>Hi ${partner.contactName},</p>

      <p>It's been two weeks since you joined the partner program. We'd love to connect and see how things are going!</p>

      <h3>What We'll Cover (30 minutes)</h3>

      <ul>
        <li>Review your onboarding progress</li>
        <li>Answer any questions about the platform or program</li>
        <li>Discuss your target prospects and sales strategy</li>
        <li>Identify co-marketing opportunities</li>
        <li>Set goals for your first quarter</li>
      </ul>

      <p><a href="https://calendly.com/halogate-partners/success-call" style="display: inline-block; background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Schedule Your Call</a></p>

      <p><strong>Before the Call:</strong></p>
      <ul>
        <li>Complete your onboarding checklist (if you haven't already)</li>
        <li>Think about 2-3 target prospects you want to discuss</li>
        <li>Review any questions or challenges you've encountered</li>
      </ul>

      <p>Looking forward to connecting!</p>

      <p>Best,<br>
      Halogate Partner Success Team<br>
      partners@halogate.io</p>
    `,
  });
}

function getCommissionRate(tier: string): string {
  const rates: Record<string, string> = {
    registered: "10%",
    silver: "15%",
    gold: "20%",
    platinum: "25%",
  };
  return rates[tier] || "10%";
}

// ============================================================================
// ONBOARDING CHECKLIST CREATION
// ============================================================================

async function createOnboardingChecklist(partnerId: string) {
  const tasks = [
    {
      title: "Set up your portal account",
      description: "Log in and change your temporary password to something secure.",
      priority: "high",
      category: "setup",
      dueDate: addDays(new Date(), 1),
      sortOrder: 1,
    },
    {
      title: "Complete your partner profile",
      description: "Add company details, certifications, and service areas.",
      priority: "high",
      category: "setup",
      dueDate: addDays(new Date(), 3),
      sortOrder: 2,
    },
    {
      title: "Complete Module 1: Platform Foundations",
      description: "Learn Halogate's core features and workflows (90 minutes).",
      priority: "high",
      category: "training",
      dueDate: addDays(new Date(), 7),
      sortOrder: 3,
    },
    {
      title: "Complete Module 2: Compliance Frameworks",
      description: "Understand MiCA, DORA, GDPR, and AML/CTF basics (60 minutes).",
      priority: "high",
      category: "training",
      dueDate: addDays(new Date(), 7),
      sortOrder: 4,
    },
    {
      title: "Complete Module 3: Demo Scripts",
      description: "Practice running effective product demonstrations (45 minutes).",
      priority: "high",
      category: "training",
      dueDate: addDays(new Date(), 7),
      sortOrder: 5,
    },
    {
      title: "Explore your demo environment",
      description: "Log in to your demo tenant and familiarize yourself with the features.",
      priority: "medium",
      category: "sales",
      dueDate: addDays(new Date(), 7),
      sortOrder: 6,
    },
    {
      title: "Download partner sales kit",
      description: "Get sales decks, battle cards, ROI calculators, and lead magnets.",
      priority: "medium",
      category: "sales",
      dueDate: addDays(new Date(), 7),
      sortOrder: 7,
    },
    {
      title: "Pass certification exam",
      description: "Take the 30-question exam to earn your Certified Partner badge.",
      priority: "medium",
      category: "training",
      dueDate: addDays(new Date(), 14),
      sortOrder: 8,
    },
    {
      title: "Schedule partner success call",
      description: "Book a 30-minute call with your Partner Success Manager.",
      priority: "medium",
      category: "admin",
      dueDate: addDays(new Date(), 14),
      sortOrder: 9,
    },
    {
      title: "Submit your first client",
      description: "Register and submit your first prospect or client.",
      priority: "low",
      category: "sales",
      dueDate: addDays(new Date(), 30),
      sortOrder: 10,
    },
  ];

  const taskValues = tasks.map((task) => ({
    id: nanoid(),
    partnerId,
    taskTitle: task.title,
    taskDescription: task.description,
    status: "pending" as const,
    priority: task.priority,
    category: task.category,
    dueDate: task.dueDate.toISOString().split("T")[0] as any,
    sortOrder: task.sortOrder,
  }));

  await db.insert(partnerOnboardingTasks).values(taskValues);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// ============================================================================
// ONBOARDING STATUS TRACKING
// ============================================================================

export async function updateOnboardingProgress(
  partnerId: string,
  updates: Partial<PartnerOnboardingStatus>
): Promise<PartnerOnboardingStatus> {
  const [updated] = await db
    .update(partnerOnboardingStatus)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(partnerOnboardingStatus.partnerId, partnerId))
    .returning();

  return updated;
}

export async function getOnboardingStatus(
  partnerId: string
): Promise<PartnerOnboardingStatus | null> {
  const results = await db
    .select()
    .from(partnerOnboardingStatus)
    .where(eq(partnerOnboardingStatus.partnerId, partnerId))
    .limit(1);

  return results.length ? results[0] : null;
}

export async function getOnboardingTasks(
  partnerId: string
): Promise<PartnerOnboardingTask[]> {
  return await db
    .select()
    .from(partnerOnboardingTasks)
    .where(eq(partnerOnboardingTasks.partnerId, partnerId))
    .orderBy(partnerOnboardingTasks.sortOrder);
}

export async function completeOnboardingTask(
  taskId: string,
  partnerId: string
): Promise<PartnerOnboardingTask> {
  const [updated] = await db
    .update(partnerOnboardingTasks)
    .set({
      status: "completed",
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(partnerOnboardingTasks.id, taskId),
        eq(partnerOnboardingTasks.partnerId, partnerId)
      )
    )
    .returning();

  return updated;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  generatePartnerCode,
  onboardPartner,
  updateOnboardingProgress,
  getOnboardingStatus,
  getOnboardingTasks,
  completeOnboardingTask,
};
