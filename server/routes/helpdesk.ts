import crypto from "crypto";
import { storage } from "../storage";
import { nanoid } from "nanoid";
import type { Express, Response } from "express";
import {
  isAuthenticated,
  requirePlatformRole,
  validateBody,
  type AuthenticatedRequest,
} from "./shared/middleware";
import { crossPortalEventService } from "../services/crossPortalEventService";
import {
  insertSlaPolicySchema,
  insertCannedResponseSchema,
  insertClientInvitationSchema,
  insertSupportTicketSchema,
  insertTicketCommentSchema,
  TIER_SEAT_CONFIG,
  ROLE_METADATA,
  isRoleAvailableForTier,
} from "@shared/schema";
import type { SubscriptionTier, UserRole } from "@shared/schema";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerHelpdeskRoutes(app: Express): void {
  // ===== HELPDESK / SUPPORT TICKET SYSTEM =====

  // Generate unique ticket number
  function generateTicketNumber(): string {
    const prefix = "TKT";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
    return `${prefix}-${timestamp}-${random}`;
  }

  // GET /api/support/tickets - List tickets (filtered by user role/org)
  app.get("/api/support/tickets", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;
      const { status, priority, category } = req.query;

      const filters: any = {};

      // Filter based on user role
      const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
      const isPlatformAdmin =
        user.platformRole === "platform_admin" || user.platformRole === "platform_operator";

      if (isHalogateAdmin || isPlatformAdmin) {
        // Platform admins and Halogate admins see all tickets
        if (status) filters.status = status as string;
        if (priority) filters.priority = priority as string;
      } else if (user.resellerPartnerId) {
        // Resellers see tickets from their clients
        filters.resellerPartnerId = user.resellerPartnerId;
        if (status) filters.status = status as string;
        if (priority) filters.priority = priority as string;
      } else if (user.orgProfileId) {
        // Regular tenants see only their own tickets
        filters.orgProfileId = user.orgProfileId;
        if (status) filters.status = status as string;
        if (priority) filters.priority = priority as string;
      } else {
        return res.status(403).json({ error: "No organization context" });
      }

      const tickets = await storage.getSupportTickets(filters);
      res.json(tickets);
    } catch (error) {
      logger.error("Error fetching support tickets:", error);
      res.status(500).json({ error: "Failed to fetch support tickets" });
    }
  });

  // GET /api/support/tickets/stats - Get ticket statistics
  app.get("/api/support/tickets/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      const filters: any = {};
      const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
      const isPlatformAdmin =
        user.platformRole === "platform_admin" || user.platformRole === "platform_operator";

      if (!isHalogateAdmin && !isPlatformAdmin) {
        if (user.resellerPartnerId) {
          filters.resellerPartnerId = user.resellerPartnerId;
        } else if (user.orgProfileId) {
          filters.orgProfileId = user.orgProfileId;
        }
      }

      const stats = await storage.getTicketStats(filters);
      res.json(stats);
    } catch (error) {
      logger.error("Error fetching ticket stats:", error);
      res.status(500).json({ error: "Failed to fetch ticket statistics" });
    }
  });

  // GET /api/support/tickets/:id - Get single ticket
  app.get("/api/support/tickets/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;
      const ticket = await storage.getSupportTicket(req.params.id);

      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }

      // Check access
      const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
      const isPlatformAdmin =
        user.platformRole === "platform_admin" || user.platformRole === "platform_operator";
      const isResellerWithAccess =
        user.resellerPartnerId && ticket.resellerPartnerId === user.resellerPartnerId;
      const isOrgMember = user.orgProfileId && ticket.orgProfileId === user.orgProfileId;
      const isAssigned = ticket.assignedToUserId === user.id;

      if (
        !isHalogateAdmin &&
        !isPlatformAdmin &&
        !isResellerWithAccess &&
        !isOrgMember &&
        !isAssigned
      ) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Fetch comments (internal notes only visible to admins/assigned)
      const includeInternal = isHalogateAdmin || isPlatformAdmin || isAssigned;
      const comments = await storage.getTicketComments(ticket.id, includeInternal);

      res.json({ ...ticket, comments });
    } catch (error) {
      logger.error("Error fetching ticket:", error);
      res.status(500).json({ error: "Failed to fetch ticket" });
    }
  });

  // POST /api/support/tickets - Create new ticket
  app.post(
    "/api/support/tickets",
    isAuthenticated,
    validateBody(insertSupportTicketSchema.partial({ orgProfileId: true })),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const ticketData = req.body;

        // Set org profile from user if not provided
        if (!ticketData.orgProfileId && user.orgProfileId) {
          ticketData.orgProfileId = user.orgProfileId;
        }

        if (!ticketData.orgProfileId) {
          return res.status(400).json({ error: "Organization profile required" });
        }

        // Set creator
        ticketData.createdByUserId = user.id;

        // Check if submitted through reseller
        if (user.resellerPartnerId) {
          ticketData.resellerPartnerId = user.resellerPartnerId;
        }

        // Look up SLA based on priority and org subscription tier
        const orgProfile = await storage.getOrgProfile(ticketData.orgProfileId);
        const subscriptionTier = orgProfile?.subscriptionTier || "diy";
        const slaPolicy = await storage.getSlaPolicy(
          ticketData.priority || "medium",
          subscriptionTier,
        );

        if (slaPolicy) {
          const now = new Date();
          ticketData.slaResponseDeadline = new Date(
            now.getTime() + slaPolicy.responseTimeMinutes * 60000,
          );
          ticketData.slaResolutionDeadline = new Date(
            now.getTime() + slaPolicy.resolutionTimeMinutes * 60000,
          );
        }

        const ticketNumber = generateTicketNumber();
        const ticket = await storage.createSupportTicket({ ...ticketData, ticketNumber });

        // Trigger automation for new tickets
        // Trigger automation for new tickets
        triggerAutomation(
          AUTOMATION_EVENTS.TICKET_CREATED as any,
          {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            priority: ticket.priority || "medium",
            category: ticket.category,
            orgProfileId: ticket.orgProfileId,
          },
          ticket.orgProfileId || undefined,
        );

        // Publish cross-portal event for real-time visibility
        await crossPortalEventService.publishEvent(
          "ticket.created",
          {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            subject: ticket.subject,
            priority: ticket.priority,
            category: ticket.category,
            orgProfileId: ticket.orgProfileId,
          },
          {
            sourcePortal: "customer",
            sourceUserId: user.id,
            sourceOrgId: ticket.orgProfileId,
          },
        );

        // Log customer activity for success tracking
        if (ticket.orgProfileId) {
          const { customerSuccessService } = await import("./customerSuccessService");
          await customerSuccessService.logActivity({
            orgProfileId: ticket.orgProfileId,
            eventType: "support_ticket",
            eventCategory: "support",
            metadata: { ticketId: ticket.id, priority: ticket.priority },
          });

          // Create alert for high-priority tickets
          if (["high", "urgent", "critical"].includes(ticket.priority || "")) {
            await customerSuccessService.createAlert({
              orgProfileId: ticket.orgProfileId,
              alertType: "high_priority_ticket",
              severity: ticket.priority === "critical" ? "critical" : "high",
              title: `High-priority support ticket: ${ticket.ticketNumber}`,
              description: `Customer submitted ${ticket.priority} priority ticket: ${ticket.subject}`,
              metadata: { ticketId: ticket.id, ticketNumber: ticket.ticketNumber },
            });
          }
        }

        res.status(201).json(ticket);
      } catch (error) {
        logger.error("Error creating ticket:", error);
        res.status(500).json({ error: "Failed to create ticket" });
      }
    }),
  );

  // PATCH /api/support/tickets/:id - Update ticket (status, priority, assignment)
  app.patch("/api/support/tickets/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;
      const ticket = await storage.getSupportTicket(req.params.id);

      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }

      // Only admins, operators, or assigned agents can update tickets
      const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
      const isPlatformAdmin =
        user.platformRole === "platform_admin" || user.platformRole === "platform_operator";
      const isAssigned = ticket.assignedToUserId === user.id;
      const isOrgMember = user.orgProfileId && ticket.orgProfileId === user.orgProfileId;

      if (!isHalogateAdmin && !isPlatformAdmin && !isAssigned && !isOrgMember) {
        return res.status(403).json({ error: "Access denied" });
      }

      const updateData: any = {};
      const allowedFields = ["status", "priority", "assignedToUserId", "tags", "slaBreached"];

      // Org members can only close/reopen their tickets (admins can do everything)
      if (!isHalogateAdmin && !isPlatformAdmin && !isAssigned) {
        if (req.body.status && ["closed", "reopened"].includes(req.body.status)) {
          updateData.status = req.body.status;
        } else {
          return res.status(403).json({ error: "You can only close or reopen your tickets" });
        }
      } else {
        for (const field of allowedFields) {
          if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
          }
        }
      }

      // Track resolution time
      if (updateData.status === "resolved" || updateData.status === "closed") {
        updateData.resolvedAt = new Date();
      }

      // Track first response
      if (req.body.firstResponseAt === true && !ticket.firstResponseAt) {
        updateData.firstResponseAt = new Date();
      }

      // Check SLA breach
      if (!ticket.slaBreached) {
        const now = new Date();
        if (ticket.slaResolutionDeadline && now > new Date(ticket.slaResolutionDeadline)) {
          updateData.slaBreached = true;
        }
      }

      const updated = await storage.updateSupportTicket(req.params.id, updateData);

      // Create status history record if status changed
      if (updateData.status && updateData.status !== ticket.status) {
        await storage.createTicketStatusHistory({
          ticketId: ticket.id,
          previousStatus: ticket.status,
          newStatus: updateData.status,
          changedByUserId: user.id,
          changeReason: req.body.statusChangeNotes || null,
        });
      }

      // Trigger automation for status changes
      if (updateData.status) {
        triggerAutomation(
          AUTOMATION_EVENTS.TICKET_UPDATED as any,
          {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            previousStatus: ticket.status,
            newStatus: updateData.status,
            updatedBy: user.id,
          },
          ticket.orgProfileId || undefined,
        );

        // Publish cross-portal event based on status change
        let eventType: "ticket.updated" | "ticket.escalated" | "ticket.resolved" = "ticket.updated";
        if (updateData.status === "resolved" || updateData.status === "closed") {
          eventType = "ticket.resolved";
        } else if (updateData.status === "escalated") {
          eventType = "ticket.escalated";
        }

        await crossPortalEventService.publishEvent(
          eventType,
          {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            previousStatus: ticket.status,
            newStatus: updateData.status,
            orgProfileId: ticket.orgProfileId,
          },
          {
            sourcePortal: "admin",
            sourceUserId: user.id,
            sourceOrgId: ticket.orgProfileId,
          },
        );
      }

      res.json(updated);
    } catch (error) {
      logger.error("Error updating ticket:", error);
      res.status(500).json({ error: "Failed to update ticket" });
    }
  });

  // GET /api/support/tickets/:id/history - Get ticket status history with user info
  // Sprint 3.3: Optimized to eliminate N+1 query pattern (was 1+N queries, now 1 query with JOIN)
  app.get(
    "/api/support/tickets/:id/history",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user;
        const ticket = await storage.getSupportTicket(req.params.id);

        if (!ticket) {
          return res.status(404).json({ error: "Ticket not found" });
        }

        // Check access
        const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
        const isPlatformAdmin =
          user.platformRole === "platform_admin" || user.platformRole === "platform_operator";
        const isResellerWithAccess =
          user.resellerPartnerId && ticket.resellerPartnerId === user.resellerPartnerId;
        const isOrgMember = user.orgProfileId && ticket.orgProfileId === user.orgProfileId;
        const isAssigned = ticket.assignedToUserId === user.id;

        if (
          !isHalogateAdmin &&
          !isPlatformAdmin &&
          !isResellerWithAccess &&
          !isOrgMember &&
          !isAssigned
        ) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Use optimized method that JOINs ticket_status_history with users in single query
        const enrichedHistory = await storage.getTicketStatusHistoryWithUsers(req.params.id);

        res.json(enrichedHistory);
      } catch (error) {
        logger.error("Error fetching ticket history:", error);
        res.status(500).json({ error: "Failed to fetch ticket history" });
      }
    },
  );

  // POST /api/support/tickets/:id/comments - Add comment to ticket
  app.post(
    "/api/support/tickets/:id/comments",
    isAuthenticated,
    validateBody(insertTicketCommentSchema.partial({ ticketId: true, authorUserId: true })),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const ticket = await storage.getSupportTicket(req.params.id);

        if (!ticket) {
          return res.status(404).json({ error: "Ticket not found" });
        }

        // Check access
        const isHalogateAdmin = user.role === "halogate_admin" || user.role === "halogate_support";
        const isPlatformAdmin =
          user.platformRole === "platform_admin" || user.platformRole === "platform_operator";
        const isResellerWithAccess =
          user.resellerPartnerId && ticket.resellerPartnerId === user.resellerPartnerId;
        const isOrgMember = user.orgProfileId && ticket.orgProfileId === user.orgProfileId;
        const isAssigned = ticket.assignedToUserId === user.id;

        if (
          !isHalogateAdmin &&
          !isPlatformAdmin &&
          !isResellerWithAccess &&
          !isOrgMember &&
          !isAssigned
        ) {
          return res.status(403).json({ error: "Access denied" });
        }

        // Internal notes only by admins/agents
        if (req.body.isInternal && !isHalogateAdmin && !isPlatformAdmin && !isAssigned) {
          return res.status(403).json({ error: "Only support staff can add internal notes" });
        }

        const commentData = {
          ...req.body,
          ticketId: req.params.id,
          authorUserId: user.id,
          authorType:
            isHalogateAdmin || isPlatformAdmin || isAssigned
              ? "agent"
              : isResellerWithAccess
                ? "reseller"
                : "customer",
        };

        const comment = await storage.createTicketComment(commentData);

        // Mark first response if this is from support
        if ((isHalogateAdmin || isPlatformAdmin || isAssigned) && !ticket.firstResponseAt) {
          await storage.updateSupportTicket(ticket.id, { firstResponseAt: new Date() });
        }

        // Update ticket to in_progress if it was open
        if (ticket.status === "open" && (isPlatformAdmin || isAssigned)) {
          await storage.updateSupportTicket(ticket.id, { status: "in_progress" });
        }

        // Publish cross-portal event for comment added
        await crossPortalEventService.publishEvent(
          "ticket.comment_added",
          {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            commentId: comment.id,
            authorType: commentData.authorType,
            isInternal: req.body.isInternal || false,
            orgProfileId: ticket.orgProfileId,
          },
          {
            sourcePortal: commentData.authorType === "customer" ? "customer" : "admin",
            sourceUserId: user.id,
            sourceOrgId: ticket.orgProfileId,
          },
        );

        res.status(201).json(comment);
      } catch (error) {
        logger.error("Error adding comment:", error);
        res.status(500).json({ error: "Failed to add comment" });
      }
    }),
  );

  // GET /api/support/sla-policies - List SLA policies (admin only)
  app.get(
    "/api/support/sla-policies",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const policies = await storage.getSlaPolicies();
        res.json(policies);
      } catch (error) {
        logger.error("Error fetching SLA policies:", error);
        res.status(500).json({ error: "Failed to fetch SLA policies" });
      }
    }),
  );

  // POST /api/support/sla-policies - Create SLA policy (admin only)
  app.post(
    "/api/support/sla-policies",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(insertSlaPolicySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const policy = await storage.createSlaPolicy(req.body);
        res.status(201).json(policy);
      } catch (error) {
        logger.error("Error creating SLA policy:", error);
        res.status(500).json({ error: "Failed to create SLA policy" });
      }
    }),
  );

  // GET /api/support/canned-responses - List canned responses
  app.get("/api/support/canned-responses", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      // Only admins and operators can see canned responses
      if (user.platformRole !== "platform_admin" && user.platformRole !== "platform_operator") {
        return res.status(403).json({ error: "Access denied" });
      }

      const category = req.query.category as string | undefined;
      const responses = await storage.getCannedResponses(category);
      res.json(responses);
    } catch (error) {
      logger.error("Error fetching canned responses:", error);
      res.status(500).json({ error: "Failed to fetch canned responses" });
    }
  });

  // POST /api/support/canned-responses - Create canned response (admin only)
  app.post(
    "/api/support/canned-responses",
    isAuthenticated,
    requirePlatformRole(),
    validateBody(insertCannedResponseSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const user = req.user;
        const responseData = { ...req.body, createdByUserId: user.id };
        const response = await storage.createCannedResponse(responseData);
        res.status(201).json(response);
      } catch (error) {
        logger.error("Error creating canned response:", error);
        res.status(500).json({ error: "Failed to create canned response" });
      }
    }),
  );

  // PATCH /api/support/canned-responses/:id - Update canned response (admin only)
  app.patch(
    "/api/support/canned-responses/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const response = await storage.updateCannedResponse(req.params.id, req.body);
        if (!response) {
          return res.status(404).json({ error: "Canned response not found" });
        }
        res.json(response);
      } catch (error) {
        logger.error("Error updating canned response:", error);
        res.status(500).json({ error: "Failed to update canned response" });
      }
    }),
  );

  // POST /api/support/canned-responses/:id/use - Increment usage counter
  app.post(
    "/api/support/canned-responses/:id/use",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const existing = await storage.getCannedResponse(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Canned response not found" });
        }

        const response = await storage.updateCannedResponse(req.params.id, {
          usageCount: (existing.usageCount || 0) + 1,
        });
        res.json(response);
      } catch (error) {
        logger.error("Error updating canned response usage:", error);
        res.status(500).json({ error: "Failed to update usage count" });
      }
    },
  );

  // ============================================================================
  // CLIENT INVITATIONS - Access Provisioning
  // ============================================================================

  // GET /api/invitations - List all invitations (admin only)
  app.get("/api/invitations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      // Only Halogate admins can see all invitations
      if (user.role !== "halogate_admin" && user.role !== "halogate_support") {
        return res.status(403).json({ error: "Access denied" });
      }

      const { orgProfileId, status } = req.query;
      const invitations = await storage.getClientInvitations({
        orgProfileId: orgProfileId as string | undefined,
        status: status as string | undefined,
      });

      res.json(invitations);
    } catch (error) {
      logger.error("Error fetching invitations:", error);
      res.status(500).json({ error: "Failed to fetch invitations" });
    }
  });

  // GET /api/invitations/:id - Get single invitation
  app.get("/api/invitations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (user.role !== "halogate_admin" && user.role !== "halogate_support") {
        return res.status(403).json({ error: "Access denied" });
      }

      const invitation = await storage.getClientInvitation(req.params.id);
      if (!invitation) {
        return res.status(404).json({ error: "Invitation not found" });
      }

      res.json(invitation);
    } catch (error) {
      logger.error("Error fetching invitation:", error);
      res.status(500).json({ error: "Failed to fetch invitation" });
    }
  });

  // POST /api/invitations - Create new invitation (admin only)
  app.post("/api/invitations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (user.role !== "halogate_admin" && user.role !== "halogate_support") {
        return res.status(403).json({ error: "Access denied" });
      }

      const {
        orgProfileId,
        email,
        firstName,
        lastName,
        role,
        notes,
        expirationHours = 72,
      } = req.body;

      if (!orgProfileId || !email) {
        return res.status(400).json({ error: "orgProfileId and email are required" });
      }

      // Verify org profile exists
      const orgProfile = await storage.getOrgProfile(orgProfileId);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }

      // Generate secure token
      const token = nanoid(32);

      // Calculate expiration (default 72 hours)
      const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);

      const invitation = await storage.createClientInvitation({
        orgProfileId,
        email,
        firstName,
        lastName,
        role: role || "viewer",
        token,
        expiresAt,
        invitedByUserId: user.id,
        notes,
      });

      // Create audit log
      await storage.createAuditLog({
        action: "client_invitation_created",
        resourceType: "client_invitation",
        resourceId: invitation.id,
        userId: user.id,
        details: { email, orgProfileId, role: role || "viewer" },
      });

      res.status(201).json(invitation);
    } catch (error) {
      logger.error("Error creating invitation:", error);
      res.status(500).json({ error: "Failed to create invitation" });
    }
  });

  // GET /api/invitations/validate/:token - Validate invitation token (public)
  app.get(
    "/api/invitations/validate/:token",
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const invitation = await storage.getClientInvitationByToken(req.params.token);

        if (!invitation) {
          return res.status(404).json({ error: "Invitation not found", valid: false });
        }

        if (invitation.status !== "pending") {
          return res.status(400).json({
            error: `Invitation already ${invitation.status}`,
            valid: false,
            status: invitation.status,
          });
        }

        if (new Date(invitation.expiresAt) < new Date()) {
          // Mark as expired
          await storage.updateClientInvitation(invitation.id, { status: "expired" });
          return res
            .status(400)
            .json({ error: "Invitation has expired", valid: false, status: "expired" });
        }

        // Get org profile for display
        const orgProfile = await storage.getOrgProfile(invitation.orgProfileId);

        res.json({
          valid: true,
          invitation: {
            id: invitation.id,
            email: invitation.email,
            firstName: invitation.firstName,
            lastName: invitation.lastName,
            role: invitation.role,
            expiresAt: invitation.expiresAt,
            orgName: orgProfile?.name || "Unknown Organization",
          },
        });
      } catch (error) {
        logger.error("Error validating invitation:", error);
        res.status(500).json({ error: "Failed to validate invitation" });
      }
    }),
  );

  // POST /api/invitations/accept/:token - Accept invitation (authenticated user)
  app.post(
    "/api/invitations/accept/:token",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user;
        const invitation = await storage.getClientInvitationByToken(req.params.token);

        if (!invitation) {
          return res.status(404).json({ error: "Invitation not found" });
        }

        if (invitation.status !== "pending") {
          return res.status(400).json({ error: `Invitation already ${invitation.status}` });
        }

        if (new Date(invitation.expiresAt) < new Date()) {
          await storage.updateClientInvitation(invitation.id, { status: "expired" });
          return res.status(400).json({ error: "Invitation has expired" });
        }

        // Accept the invitation
        const accepted = await storage.acceptClientInvitation(req.params.token, user.id);

        if (!accepted) {
          return res.status(400).json({ error: "Failed to accept invitation" });
        }

        // Link user to org and set role
        await storage.updateUser(user.id, {
          orgProfileId: invitation.orgProfileId,
          role: invitation.role,
        });

        // Create audit log
        await storage.createAuditLog({
          action: "client_invitation_accepted",
          resourceType: "client_invitation",
          resourceId: invitation.id,
          userId: user.id,
          details: {
            email: invitation.email,
            orgProfileId: invitation.orgProfileId,
            role: invitation.role,
          },
        });

        res.json({
          success: true,
          message: "Invitation accepted successfully",
          orgProfileId: invitation.orgProfileId,
          role: invitation.role,
        });
      } catch (error) {
        logger.error("Error accepting invitation:", error);
        res.status(500).json({ error: "Failed to accept invitation" });
      }
    },
  );

  // POST /api/invitations/:id/revoke - Revoke invitation (admin only)
  app.post("/api/invitations/:id/revoke", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (user.role !== "halogate_admin" && user.role !== "halogate_support") {
        return res.status(403).json({ error: "Access denied" });
      }

      const { reason } = req.body;
      const revoked = await storage.revokeClientInvitation(req.params.id, user.id, reason);

      if (!revoked) {
        return res.status(404).json({ error: "Invitation not found" });
      }

      // Create audit log
      await storage.createAuditLog({
        action: "client_invitation_revoked",
        resourceType: "client_invitation",
        resourceId: revoked.id,
        userId: user.id,
        details: { reason },
      });

      res.json(revoked);
    } catch (error) {
      logger.error("Error revoking invitation:", error);
      res.status(500).json({ error: "Failed to revoke invitation" });
    }
  });

  // POST /api/invitations/:id/resend - Resend invitation with new token (admin only)
  app.post("/api/invitations/:id/resend", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (user.role !== "halogate_admin" && user.role !== "halogate_support") {
        return res.status(403).json({ error: "Access denied" });
      }

      const existing = await storage.getClientInvitation(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Invitation not found" });
      }

      if (existing.status === "accepted") {
        return res.status(400).json({ error: "Cannot resend an already accepted invitation" });
      }

      // Generate new token and extend expiration
      const newToken = nanoid(32);
      const newExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

      const updated = await storage.updateClientInvitation(req.params.id, {
        token: newToken,
        expiresAt: newExpiresAt,
        status: "pending",
      });

      // Create audit log
      await storage.createAuditLog({
        action: "client_invitation_resent",
        resourceType: "client_invitation",
        resourceId: existing.id,
        userId: user.id,
        details: { email: existing.email },
      });

      res.json(updated);
    } catch (error) {
      logger.error("Error resending invitation:", error);
      res.status(500).json({ error: "Failed to resend invitation" });
    }
  });

  // ============================================================================
  // TEAM MANAGEMENT - Organization Admin Endpoints
  // ============================================================================

  // GET /api/team - List all team members in the user's organization
  app.get("/api/team", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      const teamMembers = await storage.getUsersByOrgProfile(user.orgProfileId);
      res.json(teamMembers);
    } catch (error) {
      logger.error("Error fetching team members:", error);
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  // GET /api/team/seat-usage - Get seat usage and tier info for the user's organization
  app.get("/api/team/seat-usage", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      // Get org profile to determine tier
      const orgProfile = await storage.getOrgProfile(user.orgProfileId);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }

      const tier = (orgProfile.subscriptionTier || "diy") as SubscriptionTier;
      const tierConfig = TIER_SEAT_CONFIG[tier];

      // Get active users and pending invitations
      const teamMembers = await storage.getUsersByOrgProfile(user.orgProfileId);
      const activeUsers = teamMembers.filter(
        (m) => m.status === "active" || m.status === "invited",
      );

      const pendingInvitations = await storage.getClientInvitations({
        orgProfileId: user.orgProfileId,
        status: "pending",
      });

      // Count role usage
      const roleCounts: Record<string, number> = {};
      let specialistCount = 0;
      let datastewardCount = 0;

      for (const member of activeUsers) {
        const memberRole = member.role as UserRole;
        roleCounts[memberRole] = (roleCounts[memberRole] || 0) + 1;

        const roleMetadata = ROLE_METADATA[memberRole];
        if (roleMetadata?.isSpecialist) {
          specialistCount++;
        }
        if (memberRole === "data_steward") {
          datastewardCount++;
        }
      }

      // Count pending invitation roles
      const pendingRoleCounts: Record<string, number> = {};
      let pendingSpecialistCount = 0;
      let pendingDatastewardCount = 0;

      for (const invitation of pendingInvitations) {
        const inviteRole = invitation.role as UserRole;
        pendingRoleCounts[inviteRole] = (pendingRoleCounts[inviteRole] || 0) + 1;

        const roleMetadata = ROLE_METADATA[inviteRole];
        if (roleMetadata?.isSpecialist) {
          pendingSpecialistCount++;
        }
        if (inviteRole === "data_steward") {
          pendingDatastewardCount++;
        }
      }

      const currentSeatCount = activeUsers.length + pendingInvitations.length;

      res.json({
        tier,
        tierConfig: {
          monthlyPrice: tierConfig.monthlyPrice,
          totalSeats: tierConfig.totalSeats,
          specialistSeats: tierConfig.specialistSeats,
          datastewardSeats: tierConfig.datastewardSeats,
          description: tierConfig.description,
        },
        usage: {
          currentSeats: currentSeatCount,
          availableSeats: Math.max(0, tierConfig.totalSeats - currentSeatCount),
          activeUsers: activeUsers.length,
          pendingInvitations: pendingInvitations.length,
          specialistSeatsUsed: specialistCount + pendingSpecialistCount,
          specialistSeatsAvailable: Math.max(
            0,
            tierConfig.specialistSeats - specialistCount - pendingSpecialistCount,
          ),
          datastewardSeatsUsed: datastewardCount + pendingDatastewardCount,
          datastewardSeatsAvailable: Math.max(
            0,
            tierConfig.datastewardSeats - datastewardCount - pendingDatastewardCount,
          ),
        },
        roleCounts,
        pendingRoleCounts,
        availableRoles: tierConfig.availableRoles,
        roleMetadata: Object.fromEntries(
          tierConfig.availableRoles.map((role) => [role, ROLE_METADATA[role]]),
        ),
      });
    } catch (error) {
      logger.error("Error fetching seat usage:", error);
      res.status(500).json({ error: "Failed to fetch seat usage" });
    }
  });

  // GET /api/team/invitations - List all pending invitations for the user's organization
  app.get("/api/team/invitations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      const { status } = req.query;
      const invitations = await storage.getClientInvitations({
        orgProfileId: user.orgProfileId,
        status: status as string | undefined,
      });

      res.json(invitations);
    } catch (error) {
      logger.error("Error fetching team invitations:", error);
      res.status(500).json({ error: "Failed to fetch team invitations" });
    }
  });

  // POST /api/team/invitations - Create a new team invitation (admin only)
  app.post("/api/team/invitations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      if (user.role !== "admin") {
        return res.status(403).json({ error: "Only organization admins can create invitations" });
      }

      const { email, firstName, lastName, role, notes, expirationHours = 72 } = req.body;

      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      // Get org profile to determine tier and validate limits
      const orgProfile = await storage.getOrgProfile(user.orgProfileId);
      if (!orgProfile) {
        return res.status(404).json({ error: "Organization not found" });
      }

      const tier = (orgProfile.subscriptionTier || "diy") as SubscriptionTier;
      const tierConfig = TIER_SEAT_CONFIG[tier];
      const requestedRole = (role || "viewer") as UserRole;

      // Check if role is available for this tier
      if (!isRoleAvailableForTier(requestedRole, tier)) {
        return res.status(403).json({
          error: `The "${ROLE_METADATA[requestedRole]?.label || requestedRole}" role is not available on the ${tier} plan`,
          code: "ROLE_NOT_AVAILABLE",
          upgradeRequired: true,
          requiredTier: ROLE_METADATA[requestedRole]?.minimumTier,
        });
      }

      // Get current seat usage
      const teamMembers = await storage.getUsersByOrgProfile(user.orgProfileId);
      const activeUsers = teamMembers.filter(
        (m) => m.status === "active" || m.status === "invited",
      );

      const pendingInvitations = await storage.getClientInvitations({
        orgProfileId: user.orgProfileId,
        status: "pending",
      });

      const currentSeatCount = activeUsers.length + pendingInvitations.length;

      // Check total seat limit
      if (currentSeatCount >= tierConfig.totalSeats) {
        return res.status(402).json({
          error: `Seat limit reached. Your ${tier} plan includes ${tierConfig.totalSeats} seats. Upgrade to add more team members.`,
          code: "SEAT_LIMIT_REACHED",
          upgradeRequired: true,
          currentSeats: currentSeatCount,
          maxSeats: tierConfig.totalSeats,
        });
      }

      // Check specialist seat limit for specialist roles
      const roleMetadata = ROLE_METADATA[requestedRole];
      if (roleMetadata?.isSpecialist) {
        let specialistCount = 0;

        // Count active specialist users
        for (const member of activeUsers) {
          const memberRole = member.role as UserRole;
          if (ROLE_METADATA[memberRole]?.isSpecialist) {
            specialistCount++;
          }
        }

        // Count pending specialist invitations
        for (const invitation of pendingInvitations) {
          const inviteRole = invitation.role as UserRole;
          if (ROLE_METADATA[inviteRole]?.isSpecialist) {
            specialistCount++;
          }
        }

        if (specialistCount >= tierConfig.specialistSeats) {
          return res.status(402).json({
            error: `Specialist seat limit reached. Your ${tier} plan includes ${tierConfig.specialistSeats} specialist seats (DPO, Privacy Manager, Security Architect). Upgrade to add more specialists.`,
            code: "SPECIALIST_SEAT_LIMIT_REACHED",
            upgradeRequired: true,
            currentSpecialistSeats: specialistCount,
            maxSpecialistSeats: tierConfig.specialistSeats,
          });
        }
      }

      // Check data steward seat limit
      if (requestedRole === "data_steward") {
        let datastewardCount = 0;

        for (const member of activeUsers) {
          if (member.role === "data_steward") {
            datastewardCount++;
          }
        }

        for (const invitation of pendingInvitations) {
          if (invitation.role === "data_steward") {
            datastewardCount++;
          }
        }

        if (datastewardCount >= tierConfig.datastewardSeats) {
          return res.status(402).json({
            error: `Data Steward seat limit reached. Your ${tier} plan includes ${tierConfig.datastewardSeats} Data Steward seats. Upgrade to add more.`,
            code: "DATASTEWARD_SEAT_LIMIT_REACHED",
            upgradeRequired: true,
            currentDatastewardSeats: datastewardCount,
            maxDatastewardSeats: tierConfig.datastewardSeats,
          });
        }
      }

      // Generate secure token
      const token = nanoid(32);

      // Calculate expiration (default 72 hours)
      const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);

      const invitation = await storage.createClientInvitation({
        orgProfileId: user.orgProfileId,
        email,
        firstName,
        lastName,
        role: requestedRole,
        token,
        expiresAt,
        invitedByUserId: user.id,
        notes,
      });

      // Create audit log
      await storage.createAuditLog({
        action: "team_invitation_created",
        resourceType: "client_invitation",
        resourceId: invitation.id,
        userId: user.id,
        details: { email, orgProfileId: user.orgProfileId, role: requestedRole },
      });

      res.status(201).json(invitation);
    } catch (error) {
      logger.error("Error creating team invitation:", error);
      res.status(500).json({ error: "Failed to create team invitation" });
    }
  });

  // POST /api/team/invitations/:id/revoke - Revoke a pending invitation (admin only)
  app.post(
    "/api/team/invitations/:id/revoke",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user;

        if (!user.orgProfileId) {
          return res.status(400).json({ error: "You are not associated with any organization" });
        }

        if (user.role !== "admin") {
          return res.status(403).json({ error: "Only organization admins can revoke invitations" });
        }

        const invitationId = req.params.id;
        const { reason } = req.body;

        const revoked = await storage.revokeClientInvitation(invitationId, user.id, reason);

        if (!revoked) {
          return res.status(404).json({ error: "Invitation not found" });
        }

        // Create audit log
        await storage.createAuditLog({
          action: "team_invitation_revoked",
          resourceType: "client_invitation",
          resourceId: invitationId,
          userId: user.id,
          details: { reason, orgProfileId: user.orgProfileId },
        });

        res.json(revoked);
      } catch (error) {
        logger.error("Error revoking team invitation:", error);
        res.status(500).json({ error: "Failed to revoke team invitation" });
      }
    },
  );

  // PATCH /api/team/members/:id - Update team member role (admin only)
  app.patch("/api/team/members/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;
      const userId = user?.claims?.sub || user?.id;
      const targetMemberId = req.params.id;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      if (user.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Only organization admins can update team member roles" });
      }

      // Prevent self-demotion
      if (targetMemberId === userId) {
        return res.status(400).json({ error: "You cannot change your own role" });
      }

      const { role } = req.body;

      if (!role) {
        return res.status(400).json({ error: "Role is required" });
      }

      // Verify target member is in same org
      const targetMember = await storage.getUser(targetMemberId);
      if (!targetMember || targetMember.orgProfileId !== user.orgProfileId) {
        return res.status(404).json({ error: "Team member not found" });
      }

      const updated = await storage.updateUser(targetMemberId, { role });

      if (!updated) {
        return res.status(500).json({ error: "Failed to update team member" });
      }

      // Create audit log
      await storage.createAuditLog({
        action: "team_member_role_updated",
        resourceType: "user",
        resourceId: targetMemberId,
        userId: user.id,
        details: {
          newRole: role,
          previousRole: targetMember.role,
          orgProfileId: user.orgProfileId,
        },
      });

      if (role !== targetMember.role) {
        try {
          const { trainingAutomationService } =
            await import("../services/trainingAutomationService");
          await trainingAutomationService.onUserRoleChanged(
            targetMemberId,
            role,
            user.orgProfileId,
            userId,
          );
        } catch (trainingError) {
          logger.warn(
            `[TeamManagement] Training automation failed for role change of user ${targetMemberId}:`,
            trainingError,
          );
        }
      }

      res.json(updated);
    } catch (error) {
      logger.error("Error updating team member role:", error);
      res.status(500).json({ error: "Failed to update team member role" });
    }
  });
  app.delete("/api/team/members/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user;
      const userId = user?.claims?.sub || user?.id;
      const targetMemberId = req.params.id;

      if (!user.orgProfileId) {
        return res.status(400).json({ error: "You are not associated with any organization" });
      }

      if (user.role !== "admin") {
        return res.status(403).json({ error: "Only administrators can deactivate team members" });
      }

      if (targetMemberId === userId) {
        return res.status(400).json({ error: "You cannot deactivate your own account" });
      }

      const targetMember = await storage.getUser(targetMemberId);
      if (!targetMember || targetMember.orgProfileId !== user.orgProfileId) {
        return res.status(404).json({ error: "Team member not found in your organization" });
      }

      const updated = await storage.updateUser(targetMemberId, {
        status: "deactivated",
        deactivatedAt: new Date(),
        deactivatedById: userId,
      });

      await storage.createAuditLog({
        userId: userId,
        userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
        action: "TEAM_MEMBER_DEACTIVATED",
        resourceType: "user",
        resourceId: targetMemberId,
        resourceName:
          `${targetMember.firstName || ""} ${targetMember.lastName || ""}`.trim() ||
          targetMember.email,
        details: { status: "deactivated" },
        ipAddress: req.ip || null,
        userAgent: req.headers["user-agent"] || null,
      });

      res.json(updated);
    } catch (error) {
      logger.error("Error deactivating team member:", error);
      res.status(500).json({ error: "Failed to deactivate team member" });
    }
  });

  // POST /api/team/members/:id/reactivate - Reactivate deactivated member (admin only)
  app.post(
    "/api/team/members/:id/reactivate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user;
        const userId = user?.claims?.sub || user?.id;
        const targetMemberId = req.params.id;

        if (!user.orgProfileId) {
          return res.status(400).json({ error: "You are not associated with any organization" });
        }

        if (user.role !== "admin") {
          return res.status(403).json({ error: "Only administrators can reactivate team members" });
        }

        const targetMember = await storage.getUser(targetMemberId);
        if (!targetMember || targetMember.orgProfileId !== user.orgProfileId) {
          return res.status(404).json({ error: "Team member not found in your organization" });
        }

        if (targetMember.status !== "deactivated") {
          return res.status(400).json({ error: "Only deactivated members can be reactivated" });
        }

        const updated = await storage.updateUser(targetMemberId, {
          status: "active",
          deactivatedAt: null,
          deactivatedById: null,
        });

        await storage.createAuditLog({
          userId: userId,
          userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
          action: "TEAM_MEMBER_REACTIVATED",
          resourceType: "user",
          resourceId: targetMemberId,
          resourceName:
            `${targetMember.firstName || ""} ${targetMember.lastName || ""}`.trim() ||
            targetMember.email,
          details: { status: "active" },
          ipAddress: req.ip || null,
          userAgent: req.headers["user-agent"] || null,
        });

        res.json(updated);
      } catch (error) {
        logger.error("Error reactivating team member:", error);
        res.status(500).json({ error: "Failed to reactivate team member" });
      }
    },
  );

  // ============================================================================

  app.get("/api/controls/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { getFrameworkStats } = await import("../ai/aiControlSuggestions");
      const stats = await getFrameworkStats();
      res.json(stats);
    } catch (error: any) {
      logger.error("Error getting framework stats:", error);
      res.status(500).json({ error: error.message || "Failed to get framework stats" });
    }
  });
  // Auto-seed support tickets on startup
}
