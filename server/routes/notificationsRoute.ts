import { Router, Request, Response } from "express";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { sendSuccess, sendError, sendNotFound } from "../services/responseHelpers";
import { logger } from "../logger";
import { storage } from "../storage";

const router = Router();

function getUserId(req: Request): string | null {
  return (req as any).user?.claims?.sub || (req as any).user?.id || null;
}

function getOrgProfileId(req: Request): string | null {
  return (
    (req as any).user?.claims?.metadata?.orgProfileId || (req as any).user?.orgProfileId || null
  );
}

/**
 * GET /api/notifications
 * Returns the authenticated user's notifications (newest first)
 */
router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) return sendError(res, "User identity required", 403);

      const orgProfileId = getOrgProfileId(req) ?? undefined;
      const items = await storage.getNotifications(userId, orgProfileId);

      const unread = items.filter((n) => !n.isRead).length;
      return sendSuccess(res, { notifications: items, unreadCount: unread });
    } catch (error) {
      logger.error("[Notifications] Failed to fetch notifications:", error);
      return sendError(res, "Failed to fetch notifications");
    }
  }),
);

/**
 * GET /api/notifications/unread-count
 * Returns just the unread badge count — lightweight poll endpoint
 */
router.get(
  "/unread-count",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) return sendError(res, "User identity required", 403);
      const count = await storage.getUnreadNotificationCount(userId);
      return sendSuccess(res, { count });
    } catch (error) {
      logger.error("[Notifications] Failed to get unread count:", error);
      return sendError(res, "Failed to get unread count");
    }
  }),
);

/**
 * PATCH /api/notifications/:id/read
 * Marks a single notification as read
 */
router.patch(
  "/:id/read",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return sendError(res, "Invalid notification id", 400);
      const updated = await storage.markNotificationRead(id);
      if (!updated) return sendNotFound(res, "Notification");
      return sendSuccess(res, updated);
    } catch (error) {
      logger.error("[Notifications] Failed to mark notification read:", error);
      return sendError(res, "Failed to update notification");
    }
  }),
);

/**
 * POST /api/notifications/mark-all-read
 * Marks all of the user's notifications as read
 */
router.post(
  "/mark-all-read",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) return sendError(res, "User identity required", 403);
      await storage.markAllNotificationsRead(userId);
      return sendSuccess(res, { ok: true });
    } catch (error) {
      logger.error("[Notifications] Failed to mark all read:", error);
      return sendError(res, "Failed to mark all as read");
    }
  }),
);

/**
 * DELETE /api/notifications/:id
 * Deletes a notification
 */
router.delete(
  "/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return sendError(res, "Invalid notification id", 400);
      await storage.deleteNotification(id);
      return sendSuccess(res, { ok: true });
    } catch (error) {
      logger.error("[Notifications] Failed to delete notification:", error);
      return sendError(res, "Failed to delete notification");
    }
  }),
);

export default router;
