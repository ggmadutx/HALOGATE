import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requirePlatformRole } from "./helpers";
import { storage } from "../storage";
import { z } from "zod";
import { generateDiagramPdf } from "../services/diagramPdfService";
import { asyncHandler } from "../asyncHandler";

const createDiagramSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum([
    "data_flow",
    "workflow",
    "risk_assessment",
    "compliance_architecture",
    "incident_response",
    "org_chart",
    "infrastructure",
    "process_map",
  ]),
  description: z.string().optional(),
  isTemplate: z.boolean().optional(),
  metadata: z.record(z.unknown()).optional(),
});

const updateDiagramSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  isPublic: z.boolean().optional(),
  isTemplate: z.boolean().optional(),
  metadata: z.record(z.unknown()).optional(),
});

const saveDiagramGraphSchema = z.object({
  nodes: z.array(z.record(z.unknown())),
  edges: z.array(z.record(z.unknown())),
});

const PLATFORM_ORG_ID = "halogate-platform";

export function registerDiagramRoutes(app: Express) {
  // List diagrams for org
  app.get("/api/diagrams", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const type = req.query.type as string | undefined;
      const diagrams = await storage.getDiagrams(orgProfileId, type);
      res.json(diagrams);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Get single diagram with nodes and edges
  app.get("/api/diagrams/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const diagram = await storage.getDiagram(req.params.id, orgProfileId);
      if (!diagram) {
        return res.status(404).json({ error: "Diagram not found" });
      }
      const nodes = await storage.getDiagramNodes(req.params.id);
      const edges = await storage.getDiagramEdges(req.params.id);
      res.json({ ...diagram, nodes, edges });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Create diagram
  app.post("/api/diagrams", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const validation = createDiagramSchema.safeParse(req.body);
      if (!validation.success) {
        return res
          .status(400)
          .json({ error: "Validation failed", details: validation.error.issues });
      }
      const data = { ...validation.data, orgProfileId, createdBy: userId };
      const diagram = await storage.createDiagram(data);
      res.status(201).json(diagram);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Update diagram
  app.patch("/api/diagrams/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const validation = updateDiagramSchema.safeParse(req.body);
      if (!validation.success) {
        return res
          .status(400)
          .json({ error: "Validation failed", details: validation.error.issues });
      }
      const diagram = await storage.updateDiagram(req.params.id, orgProfileId, validation.data);
      res.json(diagram);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Delete diagram
  app.delete("/api/diagrams/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      await storage.deleteDiagram(req.params.id, orgProfileId);
      res.status(204).send();
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Save diagram graph (bulk save nodes + edges)
  app.put("/api/diagrams/:id/graph", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const validation = saveDiagramGraphSchema.safeParse(req.body);
      if (!validation.success) {
        return res
          .status(400)
          .json({ error: "Validation failed", details: validation.error.issues });
      }
      const { nodes, edges } = validation.data;
      const result = await storage.saveDiagramGraph(req.params.id, orgProfileId, nodes, edges);
      res.json(result);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // Download diagram as PDF with SHA-256 hash stamp
  app.get("/api/diagrams/:id/pdf", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const orgProfileId = dbUser?.orgProfileId;
      if (!orgProfileId) {
        return res.status(403).json({ error: "No organization associated with user" });
      }
      const diagram = await storage.getDiagram(req.params.id, orgProfileId);
      if (!diagram) {
        return res.status(404).json({ error: "Diagram not found" });
      }
      const nodes = await storage.getDiagramNodes(req.params.id);
      const edges = await storage.getDiagramEdges(req.params.id);
      const { buffer, hash, filename } = await generateDiagramPdf({
        diagram: {
          id: diagram.id,
          name: diagram.name,
          type: diagram.type,
          description: diagram.description,
          orgProfileId: diagram.orgProfileId,
          createdAt: diagram.createdAt,
          updatedAt: diagram.updatedAt,
        },
        nodes: nodes.map((n: Record<string, unknown>) => ({
          id: n.id,
          type: n.type,
          data: n.data,
          positionX: n.positionX,
          positionY: n.positionY,
        })),
        edges: edges.map((e: Record<string, unknown>) => ({
          id: e.id,
          sourceNodeId: e.sourceNodeId,
          targetNodeId: e.targetNodeId,
          label: e.label,
          type: e.type,
        })),
      });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("X-Evidence-Hash", hash);
      res.setHeader("X-Hash-Algorithm", "SHA-256");
      res.send(buffer);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ error: errMsg });
    }
  });

  // ============================================
  // Admin Diagram Routes (Platform-scoped)
  // ============================================

  app.get(
    "/api/admin/diagrams",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const type = req.query.type as string | undefined;
        const diagrams = await storage.getDiagrams(PLATFORM_ORG_ID, type);
        res.json(diagrams);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  app.get(
    "/api/admin/diagrams/:id",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const diagram = await storage.getDiagram(req.params.id, PLATFORM_ORG_ID);
        if (!diagram) {
          return res.status(404).json({ error: "Diagram not found" });
        }
        const nodes = await storage.getDiagramNodes(req.params.id);
        const edges = await storage.getDiagramEdges(req.params.id);
        res.json({ ...diagram, nodes, edges });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  app.post(
    "/api/admin/diagrams",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const userId = user?.claims?.sub;
        const validation = createDiagramSchema.safeParse(req.body);
        if (!validation.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: validation.error.issues });
        }
        const data = {
          ...validation.data,
          orgProfileId: PLATFORM_ORG_ID,
          createdBy: userId || "admin",
        };
        const diagram = await storage.createDiagram(data);
        res.status(201).json(diagram);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  app.patch(
    "/api/admin/diagrams/:id",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validation = updateDiagramSchema.safeParse(req.body);
        if (!validation.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: validation.error.issues });
        }
        const diagram = await storage.updateDiagram(
          req.params.id,
          PLATFORM_ORG_ID,
          validation.data,
        );
        res.json(diagram);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  app.delete(
    "/api/admin/diagrams/:id",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        await storage.deleteDiagram(req.params.id, PLATFORM_ORG_ID);
        res.status(204).send();
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  app.put(
    "/api/admin/diagrams/:id/graph",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validation = saveDiagramGraphSchema.safeParse(req.body);
        if (!validation.success) {
          return res
            .status(400)
            .json({ error: "Validation failed", details: validation.error.issues });
        }
        const { nodes, edges } = validation.data;
        const result = await storage.saveDiagramGraph(req.params.id, PLATFORM_ORG_ID, nodes, edges);
        res.json(result);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );

  // Download admin diagram as PDF with SHA-256 hash stamp
  app.get(
    "/api/admin/diagrams/:id/pdf",
    isAuthenticated,
    requirePlatformRole("halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const diagram = await storage.getDiagram(req.params.id, PLATFORM_ORG_ID);
        if (!diagram) {
          return res.status(404).json({ error: "Diagram not found" });
        }
        const nodes = await storage.getDiagramNodes(req.params.id);
        const edges = await storage.getDiagramEdges(req.params.id);
        const { buffer, hash, filename } = await generateDiagramPdf({
          diagram: {
            id: diagram.id,
            name: diagram.name,
            type: diagram.type,
            description: diagram.description,
            orgProfileId: diagram.orgProfileId,
            createdAt: diagram.createdAt,
            updatedAt: diagram.updatedAt,
          },
          nodes: nodes.map((n: Record<string, unknown>) => ({
            id: n.id,
            type: n.type,
            data: n.data,
            positionX: n.positionX,
            positionY: n.positionY,
          })),
          edges: edges.map((e: Record<string, unknown>) => ({
            id: e.id,
            sourceNodeId: e.sourceNodeId,
            targetNodeId: e.targetNodeId,
            label: e.label,
            type: e.type,
          })),
        });
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("X-Evidence-Hash", hash);
        res.setHeader("X-Hash-Algorithm", "SHA-256");
        res.send(buffer);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({ error: errMsg });
      }
    }),
  );
}
