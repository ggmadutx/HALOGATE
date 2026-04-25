import type { Express, Request, Response } from "express";
import { z } from "zod";
import crypto from "node:crypto";
import { storage } from "../storage";
import { logger } from "../logger";
import { createRateLimit, RateLimitPresets } from "../middleware/rateLimit";
import { awsSESService as AWSSESServiceInstance } from "../aws/awsSESService";
import { db } from "../db";
import { pageViews } from "@shared/schema";
import { asyncHandler } from "../asyncHandler";

const demoRequestSchema = z.object({
  companyName: z.string().min(1).max(500),
  websiteUrl: z.string().url().optional(),
  industry: z.string().min(1).max(200),
  companySize: z.string().min(1).max(100),
  complianceChallenges: z.union([z.string().max(2000), z.array(z.string().max(200))]).optional(),
  annualBudget: z.string().max(200).optional(),
  timeline: z.string().max(200).optional(),
  fullName: z.string().min(1).max(300),
  workEmail: z.string().email(),
  phone: z.string().max(50).optional(),
  jobTitle: z.string().max(200).optional(),
  referralSource: z.string().max(200).optional(),
  preferredTimeSlots: z.union([z.string(), z.array(z.string())]).optional(),
  timezone: z.string().max(100).optional(),
});

const waitlistSchema = z.object({
  email: z.string().email(),
  companyName: z.string().max(500).optional(),
  segment: z.string().max(200).optional(),
});

const complianceCalculatorSchema = z.object({
  companyType: z.enum([
    "crypto_exchange",
    "defi_protocol",
    "nft_marketplace",
    "dao",
    "custodian",
    "stablecoin_issuer",
  ]),
  jurisdictions: z.array(z.enum(["EU", "UK", "US", "APAC", "LATAM", "MENA", "AFRICA"])).min(1),
  cryptoActivities: z
    .array(
      z.enum([
        "trading",
        "custody",
        "staking",
        "lending",
        "payments",
        "nft_minting",
        "token_issuance",
        "derivatives",
        "margin_trading",
      ]),
    )
    .min(1),
});

const trialSignupSchema = z.object({
  companyName: z.string().min(1).max(500),
  email: z.string().email(),
  password: z.string().min(1).max(500),
  companyType: z.string().min(1).max(200),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions" }),
  }),
});

const consultationRequestSchema = z.object({
  fullName: z.string().min(1).max(300),
  workEmail: z.string().email(),
  phone: z.string().max(50).optional(),
  companyName: z.string().min(1).max(500),
  jobTitle: z.string().max(200).optional(),
  companySize: z.string().max(100).optional(),
  primaryRegulations: z.array(z.string()).optional(),
  auditDate: z.string().max(200).optional(),
  currentTools: z.string().max(1000).optional(),
  biggestChallenge: z.string().max(2000).optional(),
  preferredTimeSlot: z.string().max(200).optional(),
  timezone: z.string().max(100).optional(),
  additionalNotes: z.string().max(5000).optional(),
  recommendedTier: z.string().max(200).optional(),
  complexityScore: z.number().optional(),
  source: z.string().max(200).optional(),
});

const partnerApplicationSchema = z.object({
  companyName: z.string().min(1).max(500),
  website: z.string().url().optional().or(z.literal("")),
  contactName: z.string().min(1).max(300),
  contactEmail: z.string().email(),
  contactPhone: z.string().max(50).optional(),
  companyType: z.string().min(1).max(200),
  whyPartner: z.string().max(2000).optional(),
});

async function sendLeadNotification(
  type: "demo" | "consultation",
  requestId: string,
  data: Record<string, any>,
): Promise<void> {
  try {
    const ses = AWSSESServiceInstance;
    const notifyEmail = process.env.LEAD_NOTIFY_EMAIL || "team@halogate.io";
    const fromEmail = process.env.SES_FROM_EMAIL || "notifications@halogate.io";

    const challengesList = Array.isArray(data.complianceChallenges)
      ? data.complianceChallenges.join(", ")
      : data.complianceChallenges || "Not specified";

    const subject =
      type === "demo"
        ? `New Demo Request: ${data.companyName} [${requestId}]`
        : `New Consultation Request: ${data.companyName} [${requestId}]`;

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0d9488, #14b8a6); padding: 24px; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 20px;">New ${type === "demo" ? "Demo" : "Consultation"} Request</h1>
          <p style="color: rgba(255,255,255,0.85); margin: 4px 0 0; font-size: 14px;">Request ID: ${requestId}</p>
        </div>
        <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-top: 0; border-radius: 0 0 8px 8px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px; width: 140px;">Contact</td><td style="padding: 8px 0; font-weight: 600;">${data.fullName}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Email</td><td style="padding: 8px 0;"><a href="mailto:${data.workEmail}" style="color: #0d9488;">${data.workEmail}</a></td></tr>
            ${data.phone ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Phone</td><td style="padding: 8px 0;">${data.phone}</td></tr>` : ""}
            <tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Company</td><td style="padding: 8px 0; font-weight: 600;">${data.companyName}</td></tr>
            ${data.jobTitle ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Title</td><td style="padding: 8px 0;">${data.jobTitle}</td></tr>` : ""}
            ${data.industry ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Industry</td><td style="padding: 8px 0;">${data.industry}</td></tr>` : ""}
            ${data.companySize ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Company Size</td><td style="padding: 8px 0;">${data.companySize}</td></tr>` : ""}
            ${data.complianceChallenges ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Challenges</td><td style="padding: 8px 0;">${challengesList}</td></tr>` : ""}
            ${data.annualBudget ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Budget</td><td style="padding: 8px 0;">${data.annualBudget}</td></tr>` : ""}
            ${data.timeline ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Timeline</td><td style="padding: 8px 0;">${data.timeline}</td></tr>` : ""}
            ${data.biggestChallenge ? `<tr><td style="padding: 8px 0; color: #6b7280; font-size: 13px;">Biggest Challenge</td><td style="padding: 8px 0;">${data.biggestChallenge}</td></tr>` : ""}
          </table>
          <p style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 12px;">
            Submitted at ${new Date().toISOString()} • Respond within 24 hours
          </p>
        </div>
      </div>
    `;

    const textBody = `New ${type === "demo" ? "Demo" : "Consultation"} Request [${requestId}]\n\nContact: ${data.fullName}\nEmail: ${data.workEmail}\nCompany: ${data.companyName}\n${data.industry ? `Industry: ${data.industry}\n` : ""}${data.companySize ? `Size: ${data.companySize}\n` : ""}${data.complianceChallenges ? `Challenges: ${challengesList}\n` : ""}`;

    await ses.sendEmail({
      from: { email: fromEmail, displayName: "Halogate Notifications" },
      to: [{ email: notifyEmail }],
      content: { subject, htmlBody, textBody },
      tags: { type: `lead_${type}`, requestId },
    });

    logger.info(`[Lead Notification] Email sent for ${requestId}`);
  } catch (error) {
    logger.error(`[Lead Notification] Failed to send email for ${requestId}:`, error);
  }
}

export async function registerPublicApiRoutes(app: Express): Promise<void> {
  // Rate limiting: 10 demo requests per IP per hour (compensating control for CSRF exemption)
  const demoRequestRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: "Too many demo requests from this IP. Please try again later.",
  });

  // Rate limiting: 20 waitlist signups per IP per hour (compensating control for CSRF exemption)
  const waitlistRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20,
    message: "Too many waitlist signup attempts from this IP. Please try again later.",
  });

  // Rate limiting: 50 compliance calculator requests per IP per hour (compensating control for CSRF exemption)
  const complianceCalculatorRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50,
    message: "Too many compliance calculator requests from this IP. Please try again later.",
  });

  // Rate limiting: 10 trial signups per IP per hour (compensating control for CSRF exemption)
  const trialSignupRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: "Too many trial signup attempts from this IP. Please try again later.",
  });

  // Rate limiting: 5 consultation requests per IP per hour (compensating control for CSRF exemption)
  const consultationRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: "Too many consultation requests from this IP. Please try again later.",
  });

  // Rate limiting: 5 partner applications per IP per hour (compensating control for CSRF exemption)
  const partnerApplicationRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: "Too many partner applications from this IP. Please try again later.",
  });

  app.post("/api/demo-requests", demoRequestRateLimit, async (req: Request, res: Response) => {
    try {
      const parsed = demoRequestSchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

      const {
        companyName,
        websiteUrl,
        industry,
        companySize,
        complianceChallenges,
        annualBudget,
        timeline,
        fullName,
        workEmail,
        phone,
        jobTitle,
        referralSource,
        preferredTimeSlots,
        timezone,
      } = parsed.data;

      const timestamp = Date.now().toString(36).toUpperCase();
      const random = crypto.randomBytes(3).toString("hex").toUpperCase();
      const requestId = `DEMO-${timestamp}-${random}`;

      logger.info("[Demo Request]", {
        requestId,
        companyName,
        industry,
        companySize,
        timeline,
        referralSource,
        submittedAt: new Date().toISOString(),
      });

      sendLeadNotification("demo", requestId, {
        fullName,
        workEmail,
        phone,
        companyName,
        jobTitle,
        industry,
        companySize,
        complianceChallenges,
        annualBudget,
        timeline,
      }).catch((err) => logger.warn("[PublicApi] Demo lead notification failed:", err?.message));

      res.status(201).json({
        success: true,
        requestId,
        message: "Demo request submitted successfully. Our team will contact you within 24 hours.",
      });
    } catch (error) {
      logger.error("Error submitting demo request:", error);
      res.status(500).json({ error: "Failed to submit demo request" });
    }
  });

  app.post(
    "/api/consultation-requests",
    consultationRateLimit,
    async (req: Request, res: Response) => {
      try {
        const parsed = consultationRequestSchema.safeParse(req.body);
        if (!parsed.success)
          return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

        const {
          fullName,
          workEmail,
          phone,
          companyName,
          jobTitle,
          companySize,
          primaryRegulations,
          auditDate,
          currentTools,
          biggestChallenge,
          preferredTimeSlot,
          timezone,
          additionalNotes,
          recommendedTier,
          complexityScore,
          source,
        } = parsed.data;

        const timestamp = Date.now().toString(36).toUpperCase();
        const random = crypto.randomBytes(3).toString("hex").toUpperCase();
        const requestId = `CONSULT-${timestamp}-${random}`;

        logger.info("[Consultation Request]", {
          requestId,
          companyName,
          companySize,
          primaryRegulations,
          recommendedTier,
          complexityScore,
          source,
          submittedAt: new Date().toISOString(),
        });

        sendLeadNotification("consultation", requestId, {
          fullName,
          workEmail,
          phone,
          companyName,
          jobTitle,
          companySize,
          biggestChallenge,
        }).catch((err) =>
          logger.warn("[PublicApi] Consultation lead notification failed:", err?.message),
        );

        res.status(201).json({
          success: true,
          requestId,
          message:
            "Consultation request submitted successfully. Our team will contact you within 24 hours.",
        });
      } catch (error) {
        logger.error("Error submitting consultation request:", error);
        res.status(500).json({ error: "Failed to submit consultation request" });
      }
    },
  );

  app.post("/api/waitlist", waitlistRateLimit, async (req: Request, res: Response) => {
    try {
      const parsed = waitlistSchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

      const { email, companyName, segment } = parsed.data;

      const timestamp = Date.now().toString(36).toUpperCase();
      const random = crypto.randomBytes(3).toString("hex").toUpperCase();
      const waitlistId = `WL-${timestamp}-${random}`;

      logger.info("[Waitlist Signup]", {
        waitlistId,
        email,
        companyName: companyName || null,
        segment: segment || null,
        submittedAt: new Date().toISOString(),
      });

      res.status(201).json({
        success: true,
        waitlistId,
        message: "You have been added to the waitlist! We will notify you when spots open.",
      });
    } catch (error) {
      logger.error("Error submitting waitlist signup:", error);
      res.status(500).json({ error: "Failed to join waitlist" });
    }
  });

  const { getDuskNetworkStatus, getAllDuskNetworkStatus } = await import("../services/duskNetwork");

  app.get(
    "/api/public/dusk/status/:network",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const network = req.params.network as "mainnet" | "testnet";
        if (network !== "mainnet" && network !== "testnet") {
          return res.status(400).json({ error: "Invalid network. Use mainnet or testnet" });
        }
        const status = await getDuskNetworkStatus(network);
        res.json(status);
      } catch (error: any) {
        logger.error("Error fetching Dusk network status:", error);
        res.status(500).json({ error: error.message || "Failed to fetch Dusk network status" });
      }
    }),
  );

  app.get(
    "/api/public/dusk/status",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = await getAllDuskNetworkStatus();
        res.json(status);
      } catch (error: any) {
        logger.error("Error fetching Dusk network status:", error);
        res.status(500).json({ error: error.message || "Failed to fetch Dusk network status" });
      }
    }),
  );

  const {
    getAllChainStatuses,
    getChainStatus,
    getChainStatusesByCategory,
    getAvailableChains,
    getChainCount,
  } = await import("../services/multiChainNetwork");

  app.get(
    "/api/public/chains",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const chains = getAvailableChains();
        const count = getChainCount();
        res.json({ chains, count });
      } catch (error: any) {
        logger.error("Error fetching available chains:", error);
        res.status(500).json({ error: error.message || "Failed to fetch chains" });
      }
    }),
  );

  app.get(
    "/api/public/chains/status",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const statuses = await getAllChainStatuses();
        const connected = statuses.filter((s: any) => s.status === "connected").length;
        res.json({
          total: statuses.length,
          connected,
          statuses,
        });
      } catch (error: any) {
        logger.error("Error fetching chain statuses:", error);
        res.status(500).json({ error: error.message || "Failed to fetch chain statuses" });
      }
    }),
  );

  app.get(
    "/api/public/chains/status/:chainId",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const status = await getChainStatus(req.params.chainId);
        if (!status) {
          return res.status(404).json({ error: "Chain not found" });
        }
        res.json(status);
      } catch (error: any) {
        logger.error("Error fetching chain status:", error);
        res.status(500).json({ error: error.message || "Failed to fetch chain status" });
      }
    }),
  );

  app.get(
    "/api/public/chains/category/:category",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const statuses = await getChainStatusesByCategory(req.params.category);
        res.json({ category: req.params.category, statuses });
      } catch (error: any) {
        logger.error("Error fetching chain statuses by category:", error);
        res.status(500).json({ error: error.message || "Failed to fetch chain statuses" });
      }
    }),
  );

  app.post(
    "/api/public/compliance-calculator",
    complianceCalculatorRateLimit,
    async (req: Request, res: Response) => {
      try {
        const parsed = complianceCalculatorSchema.safeParse(req.body);
        if (!parsed.success)
          return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

        const { companyType, jurisdictions, cryptoActivities } = parsed.data;

        const applicableRegulations: Array<{
          name: string;
          description: string;
          priority: "critical" | "high" | "medium";
        }> = [];

        if (jurisdictions.includes("EU")) {
          applicableRegulations.push(
            {
              name: "MiCA",
              description: "Markets in Crypto-Assets Regulation",
              priority: "critical",
            },
            {
              name: "DORA",
              description: "Digital Operational Resilience Act",
              priority: "critical",
            },
            { name: "GDPR", description: "General Data Protection Regulation", priority: "high" },
            { name: "AMLD6", description: "6th Anti-Money Laundering Directive", priority: "high" },
          );
        }

        if (jurisdictions.includes("UK")) {
          applicableRegulations.push(
            {
              name: "FCA Crypto Rules",
              description: "Financial Conduct Authority Crypto Asset Requirements",
              priority: "critical",
            },
            { name: "UK MLR", description: "UK Money Laundering Regulations", priority: "high" },
            {
              name: "UK GDPR",
              description: "UK General Data Protection Regulation",
              priority: "high",
            },
          );
        }

        if (jurisdictions.includes("US")) {
          applicableRegulations.push(
            {
              name: "SEC Registration",
              description: "Securities and Exchange Commission Requirements",
              priority: "critical",
            },
            {
              name: "FinCEN MSB",
              description: "Money Services Business Registration",
              priority: "critical",
            },
            {
              name: "State Licensing",
              description: "State-by-state money transmitter licenses",
              priority: "high",
            },
            {
              name: "BSA/AML",
              description: "Bank Secrecy Act Anti-Money Laundering",
              priority: "high",
            },
          );
        }

        if (jurisdictions.includes("APAC")) {
          applicableRegulations.push(
            {
              name: "MAS Guidelines",
              description: "Monetary Authority of Singapore Crypto Guidelines",
              priority: "high",
            },
            {
              name: "JFSA Rules",
              description: "Japan Financial Services Agency Requirements",
              priority: "high",
            },
            {
              name: "HKMA Framework",
              description: "Hong Kong Monetary Authority Crypto Framework",
              priority: "medium",
            },
          );
        }

        if (cryptoActivities.includes("trading") || cryptoActivities.includes("payments")) {
          applicableRegulations.push({
            name: "Travel Rule",
            description: "FATF Travel Rule for Virtual Asset Transfers",
            priority: "critical",
          });
        }

        const baseControls: Record<string, number> = {
          crypto_exchange: 85,
          defi_protocol: 65,
          nft_marketplace: 45,
          dao: 40,
          custodian: 95,
          stablecoin_issuer: 110,
        };

        const activityControls: Record<string, number> = {
          trading: 15,
          custody: 25,
          staking: 10,
          lending: 20,
          payments: 15,
          nft_minting: 8,
          token_issuance: 30,
          derivatives: 25,
          margin_trading: 20,
        };

        let estimatedControls = baseControls[companyType] || 50;
        cryptoActivities.forEach((activity: string) => {
          estimatedControls += activityControls[activity] || 5;
        });
        estimatedControls += jurisdictions.length * 12;

        let baseWeeks = 8;
        if (estimatedControls > 150) baseWeeks = 24;
        else if (estimatedControls > 100) baseWeeks = 16;
        else if (estimatedControls > 70) baseWeeks = 12;

        const estimatedTimeline = {
          weeks: baseWeeks,
          phases: [
            { name: "Assessment & Gap Analysis", weeks: Math.ceil(baseWeeks * 0.2) },
            { name: "Policy Development", weeks: Math.ceil(baseWeeks * 0.25) },
            { name: "Control Implementation", weeks: Math.ceil(baseWeeks * 0.35) },
            { name: "Testing & Validation", weeks: Math.ceil(baseWeeks * 0.2) },
          ],
        };

        let recommendedTier: "Starter" | "Professional" | "Enterprise";
        let tierReason: string;

        if (jurisdictions.length >= 3 || estimatedControls > 120 || jurisdictions.includes("US")) {
          recommendedTier = "Enterprise";
          tierReason = "Multi-jurisdiction operations with complex regulatory requirements";
        } else if (jurisdictions.length >= 2 || estimatedControls > 80) {
          recommendedTier = "Professional";
          tierReason = "Growing compliance needs across multiple frameworks";
        } else {
          recommendedTier = "Starter";
          tierReason = "Foundational compliance program for single-jurisdiction operations";
        }

        res.json({
          success: true,
          data: {
            applicableRegulations,
            estimatedControls,
            estimatedTimeline,
            recommendedTier,
            tierReason,
            summary: {
              companyType,
              jurisdictionCount: jurisdictions.length,
              activityCount: cryptoActivities.length,
              regulationCount: applicableRegulations.length,
              criticalRegulations: applicableRegulations.filter((r) => r.priority === "critical")
                .length,
            },
          },
        });
      } catch (error) {
        logger.error("Error calculating compliance requirements:", error);
        res.status(500).json({ error: "Failed to calculate compliance requirements" });
      }
    },
  );

  app.post(
    "/api/public/trial/signup",
    trialSignupRateLimit,
    async (req: Request, res: Response) => {
      try {
        const parsed = trialSignupSchema.safeParse(req.body);
        if (!parsed.success)
          return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

        const { companyName, email, companyType } = parsed.data;

        const trialStartDate = new Date();
        const trialExpirationDate = new Date();
        trialExpirationDate.setDate(trialExpirationDate.getDate() + 14);

        res.json({
          success: true,
          data: {
            organizationId: `trial-org-${Date.now()}`,
            companyName,
            email,
            companyType,
            trialStartDate: trialStartDate.toISOString(),
            trialExpirationDate: trialExpirationDate.toISOString(),
            trialDaysRemaining: 14,
            planType: "trial",
          },
          message: "Trial account created successfully",
        });
      } catch (error) {
        logger.error("Error creating trial account:", error);
        res.status(500).json({ error: "Failed to create trial account" });
      }
    },
  );

  const pageviewRateLimit = createRateLimit({
    windowMs: 60 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP. Please try again later.",
  });

  const pageviewSchema = z.object({
    path: z.string().min(1).max(2000),
    referrer: z.string().max(2000).optional(),
    title: z.string().max(500).optional(),
  });

  app.post(
    "/api/public/analytics/pageview",
    pageviewRateLimit,
    async (req: Request, res: Response) => {
      try {
        const parsed = pageviewSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

        const { path, referrer } = parsed.data;
        const userAgent = req.headers["user-agent"] || null;

        db.insert(pageViews)
          .values({
            path,
            referrer: referrer || null,
            userAgent: userAgent,
          })
          .catch((err) => {
            logger.error("[Analytics] Failed to insert pageview:", err);
          });

        res.status(204).end();
      } catch (error) {
        logger.error("[Analytics] Error processing pageview:", error);
        res.status(204).end();
      }
    },
  );

  app.post(
    "/api/partner-applications",
    partnerApplicationRateLimit,
    async (req: Request, res: Response) => {
      try {
        const parsed = partnerApplicationSchema.safeParse(req.body);
        if (!parsed.success)
          return res.status(400).json({ error: "Invalid request", details: parsed.error.issues });

        const {
          companyName,
          website,
          contactName,
          contactEmail,
          contactPhone,
          companyType,
          whyPartner,
        } = parsed.data;

        const timestamp = Date.now().toString(36).toUpperCase();
        const random = crypto.randomBytes(3).toString("hex").toUpperCase();
        const partnerCode = `HP-${timestamp}-${random}`;

        const partner = await storage.createResellerPartner({
          companyName,
          partnerCode,
          contactName,
          contactEmail,
          contactPhone: contactPhone || null,
          website: website || null,
          companyType,
          tier: "registered",
          discountPercentage: 20,
          mdfPercentage: 0,
          certifiedMembers: 0,
          isActive: false,
          notes: whyPartner ? `Application reason: ${whyPartner}` : null,
        });

        res.status(201).json({
          success: true,
          message:
            "Partner application submitted successfully. Our team will review and contact you within 48 hours.",
          applicationId: partner.id,
          partnerCode: partner.partnerCode,
        });
      } catch (error) {
        logger.error("Error creating partner application:", error);
        res.status(500).json({ error: "Failed to submit partner application" });
      }
    },
  );
}
