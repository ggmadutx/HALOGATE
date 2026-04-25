import type { Express, Request, Response } from "express";
import { eq, desc } from "drizzle-orm";
import { logger } from "../logger";
import { db } from "../db";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated } from "./shared/middleware";
import { requirePlatformRole } from "./shared/middleware";

export function registerDemoRequestRoutes(app: Express) {
  app.get(
    "/api/halogate-admin/demo-requests",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { demoRequests } = await import("@shared/schema");
        const results = await db
          .select()
          .from(demoRequests)
          .orderBy(desc(demoRequests.createdAt))
          .limit(500);
        res.json(results);
      } catch (error) {
        logger.error("Error fetching demo requests:", error);
        res.status(500).json({ error: "Failed to fetch demo requests" });
      }
    }),
  );

  app.patch(
    "/api/halogate-admin/demo-requests/:id/status",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ["new", "contacted", "scheduled", "completed", "declined"];
        if (!status || !validStatuses.includes(status)) {
          return res
            .status(400)
            .json({ error: "Invalid status. Must be one of: " + validStatuses.join(", ") });
        }
        const { demoRequests, demoRequestFollowUps } = await import("@shared/schema");
        const [updated] = await db
          .update(demoRequests)
          .set({ status, updatedAt: new Date() })
          .where(eq(demoRequests.id, id))
          .returning();
        if (!updated) {
          return res.status(404).json({ error: "Demo request not found" });
        }
        const dbUser = (req as any).dbUser;
        await db.insert(demoRequestFollowUps).values({
          demoRequestId: id,
          action: "status_changed",
          notes: `Status changed to ${status}`,
          performedBy: dbUser?.email || dbUser?.username || "admin",
        });
        res.json(updated);
      } catch (error) {
        logger.error("Error updating demo request status:", error);
        res.status(500).json({ error: "Failed to update demo request status" });
      }
    }),
  );

  app.post(
    "/api/halogate-admin/demo-requests/:id/follow-up",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { action, notes } = req.body;
        const validActions = ["email_sent", "call_scheduled", "note_added", "status_changed"];
        if (!action || !validActions.includes(action)) {
          return res
            .status(400)
            .json({ error: "Invalid action. Must be one of: " + validActions.join(", ") });
        }
        const { demoRequests, demoRequestFollowUps } = await import("@shared/schema");
        const [demoRequest] = await db.select().from(demoRequests).where(eq(demoRequests.id, id));
        if (!demoRequest) {
          return res.status(404).json({ error: "Demo request not found" });
        }
        const dbUser = (req as any).dbUser;
        const [followUp] = await db
          .insert(demoRequestFollowUps)
          .values({
            demoRequestId: id,
            action,
            notes: notes || null,
            performedBy: dbUser?.email || dbUser?.username || "admin",
          })
          .returning();

        if (action === "email_sent" && demoRequest.workEmail) {
          try {
            const { awsSESService } = await import("../aws/awsSESService");
            const fromEmail = process.env.SES_FROM_EMAIL || "notifications@halogate.io";
            await awsSESService.sendEmail({
              from: { email: fromEmail, displayName: "Halogate Team" },
              to: [{ email: demoRequest.workEmail }],
              content: {
                subject: `Following up on your demo request - Halogate`,
                htmlBody: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
                  <div style="background: linear-gradient(135deg, #0d9488, #14b8a6); padding: 24px; border-radius: 8px 8px 0 0;">
                    <h1 style="color: white; margin: 0; font-size: 20px;">Demo Request Follow-Up</h1>
                  </div>
                  <div style="background: #f9fafb; padding: 24px; border: 1px solid #e5e7eb; border-top: 0; border-radius: 0 0 8px 8px;">
                    <p>Hi ${demoRequest.fullName},</p>
                    <p>Thank you for your interest in Halogate. We wanted to follow up on your demo request for <strong>${demoRequest.companyName}</strong>.</p>
                    ${notes ? `<p>${notes}</p>` : "<p>We'd love to schedule a time to walk you through our platform. Please reply to this email or book a time directly.</p>"}
                    <p style="margin-top: 24px;">Best regards,<br/>The Halogate Team</p>
                  </div>
                </div>
              `,
                textBody: `Hi ${demoRequest.fullName},\n\nThank you for your interest in Halogate. We wanted to follow up on your demo request for ${demoRequest.companyName}.\n\n${notes || "We'd love to schedule a time to walk you through our platform."}\n\nBest regards,\nThe Halogate Team`,
              },
              tags: { type: "demo_follow_up", requestId: id },
            });
            logger.info(
              `[Demo Follow-Up] Email sent to ${demoRequest.workEmail} for request ${id}`,
            );
          } catch (emailError) {
            logger.error(`[Demo Follow-Up] Failed to send email for request ${id}:`, emailError);
          }
        }

        res.json(followUp);
      } catch (error) {
        logger.error("Error recording follow-up:", error);
        res.status(500).json({ error: "Failed to record follow-up" });
      }
    }),
  );

  app.get(
    "/api/halogate-admin/demo-requests/:id/follow-ups",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { demoRequestFollowUps } = await import("@shared/schema");
        const results = await db
          .select()
          .from(demoRequestFollowUps)
          .where(eq(demoRequestFollowUps.demoRequestId, id))
          .orderBy(desc(demoRequestFollowUps.createdAt));
        res.json(results);
      } catch (error) {
        logger.error("Error fetching follow-ups:", error);
        res.status(500).json({ error: "Failed to fetch follow-ups" });
      }
    }),
  );
}
