import type { Express, Request, Response } from "express";
import { isAuthenticated, requirePlatformRole } from "./shared/middleware";
import { clientCommunicationsService } from "../client/clientCommunications";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerClientCommunicationsRoutes(app: Express): void {
  app.get(
    "/api/platform/communications/stats",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const stats = clientCommunicationsService.getStats();
        res.json(stats);
      } catch (error) {
        logger.error("Error fetching communications stats:", error);
        res.status(500).json({ error: "Failed to fetch stats" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/qbrs",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const qbrs = clientCommunicationsService.getAllQBRReports();
        res.json(qbrs);
      } catch (error) {
        logger.error("Error fetching QBRs:", error);
        res.status(500).json({ error: "Failed to fetch QBRs" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/qbrs/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const qbr = clientCommunicationsService.getQBRReport(req.params.id);
        if (!qbr) {
          return res.status(404).json({ error: "QBR not found" });
        }
        res.json(qbr);
      } catch (error) {
        logger.error("Error fetching QBR:", error);
        res.status(500).json({ error: "Failed to fetch QBR" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/qbrs",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { clientId, clientName, performanceData } = req.body;
        if (!clientId || !clientName) {
          return res.status(400).json({ error: "clientId and clientName are required" });
        }
        const qbr = clientCommunicationsService.generateQBRReport(
          clientId,
          clientName,
          performanceData,
        );
        res.status(201).json(qbr);
      } catch (error) {
        logger.error("Error generating QBR:", error);
        res.status(500).json({ error: "Failed to generate QBR" });
      }
    }),
  );

  app.patch(
    "/api/platform/communications/qbrs/:id/status",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status } = req.body;
        const qbr = clientCommunicationsService.updateQBRStatus(req.params.id, status);
        if (!qbr) {
          return res.status(404).json({ error: "QBR not found" });
        }
        res.json(qbr);
      } catch (error) {
        logger.error("Error updating QBR status:", error);
        res.status(500).json({ error: "Failed to update QBR status" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/qbrs/:id/download",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const content = clientCommunicationsService.generateQBRPDFContent(req.params.id);
        if (!content) {
          return res.status(404).json({ error: "QBR not found" });
        }
        res.setHeader("Content-Type", "text/plain");
        res.setHeader("Content-Disposition", `attachment; filename="qbr_${req.params.id}.txt"`);
        res.send(content);
      } catch (error) {
        logger.error("Error downloading QBR:", error);
        res.status(500).json({ error: "Failed to download QBR" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/qbrs/:id/ticket",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { ticketType, title, description, priority } = req.body;
        const ticket = clientCommunicationsService.createTicketFromQBR(req.params.id, {
          ticketType,
          title,
          description,
          priority,
        });
        if (!ticket) {
          return res.status(404).json({ error: "QBR not found" });
        }
        res.status(201).json(ticket);
      } catch (error) {
        logger.error("Error creating ticket from QBR:", error);
        res.status(500).json({ error: "Failed to create ticket" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/surveys",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const surveys = clientCommunicationsService.getAllSurveys();
        res.json(surveys);
      } catch (error) {
        logger.error("Error fetching surveys:", error);
        res.status(500).json({ error: "Failed to fetch surveys" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/surveys/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const survey = clientCommunicationsService.getSurvey(req.params.id);
        if (!survey) {
          return res.status(404).json({ error: "Survey not found" });
        }
        res.json(survey);
      } catch (error) {
        logger.error("Error fetching survey:", error);
        res.status(500).json({ error: "Failed to fetch survey" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/surveys",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { clientId, clientName, goLiveDate } = req.body;
        if (!clientId || !clientName || !goLiveDate) {
          return res
            .status(400)
            .json({ error: "clientId, clientName, and goLiveDate are required" });
        }
        const survey = clientCommunicationsService.scheduleSurvey(
          clientId,
          clientName,
          new Date(goLiveDate),
        );
        res.status(201).json(survey);
      } catch (error) {
        logger.error("Error scheduling survey:", error);
        res.status(500).json({ error: "Failed to schedule survey" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/surveys/:id/send",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const survey = clientCommunicationsService.sendSurvey(req.params.id);
        if (!survey) {
          return res.status(404).json({ error: "Survey not found" });
        }
        res.json(survey);
      } catch (error) {
        logger.error("Error sending survey:", error);
        res.status(500).json({ error: "Failed to send survey" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/surveys/:id/respond",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { responses } = req.body;
        const survey = clientCommunicationsService.submitSurveyResponse(req.params.id, responses);
        if (!survey) {
          return res.status(404).json({ error: "Survey not found" });
        }
        res.json(survey);
      } catch (error) {
        logger.error("Error submitting survey response:", error);
        res.status(500).json({ error: "Failed to submit survey response" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/reminders",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const reminders = clientCommunicationsService.getAllReminders();
        res.json(reminders);
      } catch (error) {
        logger.error("Error fetching reminders:", error);
        res.status(500).json({ error: "Failed to fetch reminders" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/reminders/pending",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const reminders = clientCommunicationsService.getPendingReminders();
        res.json(reminders);
      } catch (error) {
        logger.error("Error fetching pending reminders:", error);
        res.status(500).json({ error: "Failed to fetch pending reminders" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/reminders/upcoming",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const reminders = clientCommunicationsService.getUpcomingReminders();
        res.json(reminders);
      } catch (error) {
        logger.error("Error fetching upcoming reminders:", error);
        res.status(500).json({ error: "Failed to fetch upcoming reminders" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/reminders",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { clientId, clientName, type, scheduledFor, metadata } = req.body;
        if (!clientId || !clientName || !type || !scheduledFor) {
          return res
            .status(400)
            .json({ error: "clientId, clientName, type, and scheduledFor are required" });
        }
        const reminder = clientCommunicationsService.createReminder({
          clientId,
          clientName,
          type,
          scheduledFor,
          metadata: metadata || {},
        });
        res.status(201).json(reminder);
      } catch (error) {
        logger.error("Error creating reminder:", error);
        res.status(500).json({ error: "Failed to create reminder" });
      }
    }),
  );

  app.patch(
    "/api/platform/communications/reminders/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status } = req.body;
        const reminder = clientCommunicationsService.updateReminderStatus(req.params.id, status);
        if (!reminder) {
          return res.status(404).json({ error: "Reminder not found" });
        }
        res.json(reminder);
      } catch (error) {
        logger.error("Error updating reminder:", error);
        res.status(500).json({ error: "Failed to update reminder" });
      }
    }),
  );

  app.post(
    "/api/platform/communications/reminders/qbr",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { clientId, clientName } = req.body;
        if (!clientId || !clientName) {
          return res.status(400).json({ error: "clientId and clientName are required" });
        }
        const reminder = clientCommunicationsService.scheduleQBRReminder(clientId, clientName);
        res.status(201).json(reminder);
      } catch (error) {
        logger.error("Error scheduling QBR reminder:", error);
        res.status(500).json({ error: "Failed to schedule QBR reminder" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/tickets",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tickets = clientCommunicationsService.getAllTickets();
        res.json(tickets);
      } catch (error) {
        logger.error("Error fetching tickets:", error);
        res.status(500).json({ error: "Failed to fetch tickets" });
      }
    }),
  );

  app.get(
    "/api/platform/communications/tickets/open",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tickets = clientCommunicationsService.getOpenTickets();
        res.json(tickets);
      } catch (error) {
        logger.error("Error fetching open tickets:", error);
        res.status(500).json({ error: "Failed to fetch open tickets" });
      }
    }),
  );

  app.patch(
    "/api/platform/communications/tickets/:id",
    isAuthenticated,
    requirePlatformRole(),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { status } = req.body;
        const ticket = clientCommunicationsService.updateTicketStatus(req.params.id, status);
        if (!ticket) {
          return res.status(404).json({ error: "Ticket not found" });
        }
        res.json(ticket);
      } catch (error) {
        logger.error("Error updating ticket:", error);
        res.status(500).json({ error: "Failed to update ticket" });
      }
    }),
  );
}
