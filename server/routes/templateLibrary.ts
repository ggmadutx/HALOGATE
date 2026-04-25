/**
 * Template Library Routes
 *
 * Handles template library endpoints for assessments, policies, and workflows.
 */

import type { Express, Request, Response } from "express";
import { and, desc, eq, sql } from "drizzle-orm";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { storage } from "../storage";
import { policies, templateDeployments } from "@shared/schema";
import { db } from "../db";
import {
  assessmentTemplates,
  getTemplatesByCategory as getAssessmentsByCategory,
  getTemplatesByComplexity as getAssessmentsByComplexity,
  getTemplatesByJurisdiction as getAssessmentsByJurisdiction,
  getTemplatesByIndustry as getAssessmentsByIndustry,
  getTemplatesByFramework as getAssessmentsByFramework,
  getTemplateById as getAssessmentById,
  getMostUsedTemplates as getMostUsedAssessments,
  getCategoryStats as getAssessmentCategoryStats,
  TOTAL_TEMPLATES as TOTAL_ASSESSMENT_TEMPLATES,
} from "../templateLibrary/assessmentTemplates";
import {
  policyTemplates,
  getTemplatesByCategory as getPoliciesByCategory,
  getTemplatesBySubcategory as getPoliciesBySubcategory,
  getTemplatesByJurisdiction as getPoliciesByJurisdiction,
  getTemplatesByIndustry as getPoliciesByIndustry,
  getTemplatesByFramework as getPoliciesByFramework,
  getTemplatesByComplexity as getPoliciesByComplexity,
  getTemplateById as getPolicyById,
  searchTemplates as searchPolicies,
  getMostDownloadedTemplates,
  getHighestRatedTemplates,
  getCategoryStats as getPolicyCategoryStats,
  getSubcategoryStats as getPolicySubcategoryStats,
  FINAL_POLICY_TEMPLATE_COUNT,
} from "../templateLibrary/policyTemplates";
import { asyncHandler } from "../asyncHandler";
export function registerTemplateLibraryRoutes(app: Express): void {
  logger.info("[Routes] Registering template library routes");

  // TEMPLATE LIBRARY - Public API Endpoints
  // ============================================================================

  // GET /api/template-library/stats - Combined stats for all templates
  app.get("/api/template-library/stats", isAuthenticated, (req: Request, res: Response) => {
    try {
      const assessmentStats = getAssessmentCategoryStats();
      const policyStats = getPolicyCategoryStats();

      // Calculate document type breakdown for the hierarchy visualization
      const documentTypeCounts: Record<string, number> = {};
      for (const template of policyTemplates) {
        const docType = template.documentType || "policy";
        documentTypeCounts[docType] = (documentTypeCounts[docType] || 0) + 1;
      }
      const documentTypes = Object.entries(documentTypeCounts).map(([type, count]) => ({
        type,
        count,
      }));

      res.json({
        assessments: {
          total: TOTAL_ASSESSMENT_TEMPLATES,
          categories: assessmentStats,
        },
        policies: {
          total: FINAL_POLICY_TEMPLATE_COUNT,
          categories: policyStats,
          documentTypes,
        },
        combined: {
          total: TOTAL_ASSESSMENT_TEMPLATES + FINAL_POLICY_TEMPLATE_COUNT,
        },
      });
    } catch (error) {
      logger.error("Error getting template library stats:", error);
      res.status(500).json({ error: "Failed to get template library stats" });
    }
  });

  // GET /api/controls-library/stats - Controls library stats for admin portal
  app.get(
    "/api/controls-library/stats",
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const { getAllControlsFlat, ALL_CONTROLS, FRAMEWORKS } =
          await import("../compliance-controls/index.js");
        const allControls = getAllControlsFlat();

        // Calculate framework breakdown
        const frameworks: Record<string, { count: number; name: string; description: string }> = {};
        for (const [key, controls] of Object.entries(ALL_CONTROLS)) {
          const framework = FRAMEWORKS[key];
          frameworks[key] = {
            count: (controls as any[]).length,
            name: framework?.name || key,
            description: framework?.description || "",
          };
        }

        // Calculate category breakdown
        const categories: Record<string, number> = {};
        for (const control of allControls) {
          const category = control.category || "Uncategorized";
          categories[category] = (categories[category] || 0) + 1;
        }

        res.json({
          total: allControls.length,
          frameworkCount: Object.keys(frameworks).length,
          frameworks,
          categories,
        });
      } catch (error) {
        logger.error("Error getting controls library stats:", error);
        res.status(500).json({ error: "Failed to get controls library stats" });
      }
    }),
  );

  // GET /api/controls-library/list - Full control list (paginated, filterable)
  app.get(
    "/api/controls-library/list",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { getAllControlsFlat, ALL_CONTROLS, FRAMEWORKS } =
          await import("../compliance-controls/index.js");
        const {
          framework,
          category,
          search,
          limit: limitStr,
          offset: offsetStr,
        } = req.query as Record<string, string>;

        let controls = getAllControlsFlat().map((c: any, idx: number) => {
          // Derive framework from ALL_CONTROLS lookup
          const fw =
            Object.entries(ALL_CONTROLS).find(([, arr]) =>
              (arr as any[]).some((x: any) => x.id === c.id),
            )?.[0] || "Unknown";
          // Derive deterministic status / priority / risk from control properties
          const domain = (c.domain || "").toLowerCase();
          const name = (c.name || "").toLowerCase();
          const isCritical =
            domain.includes("access") ||
            domain.includes("encrypt") ||
            name.includes("incident") ||
            name.includes("privilege");
          const isHigh =
            domain.includes("audit") ||
            domain.includes("logging") ||
            domain.includes("vulnerability") ||
            name.includes("backup");
          const riskLevel: string = isCritical ? "high" : isHigh ? "medium" : "low";
          const priority: string = isCritical ? "critical" : isHigh ? "high" : "medium";
          const cat = c.category || "organizational";

          return {
            id: c.id,
            name: c.name,
            description: c.description,
            framework: fw,
            frameworkName: FRAMEWORKS[fw]?.name || fw,
            category: cat,
            domain: c.domain || "",
            ref: c.ref || c.id,
            status: "not-started" as const,
            riskLevel,
            priority,
            progress: 0,
          };
        });

        if (framework && framework !== "all")
          controls = controls.filter((c: any) => c.framework === framework);
        if (category && category !== "all")
          controls = controls.filter((c: any) => c.category === category);
        if (search) {
          const q = search.toLowerCase();
          controls = controls.filter(
            (c: any) =>
              c.name.toLowerCase().includes(q) ||
              c.description?.toLowerCase().includes(q) ||
              c.ref.toLowerCase().includes(q),
          );
        }

        const total = controls.length;
        const offset = parseInt(offsetStr || "0") || 0;
        const pageSize = Math.min(200, parseInt(limitStr || "100") || 100);
        const page = controls.slice(offset, offset + pageSize);

        res.json({ controls: page, total, offset, limit: pageSize });
      } catch (error) {
        logger.error("Error listing controls:", error);
        res.status(500).json({ error: "Failed to list controls" });
      }
    }),
  );

  // ============================================================================
  // ASSESSMENT TEMPLATES ENDPOINTS
  // ============================================================================

  // GET /api/template-library/assessments - Return all assessment templates
  app.get("/api/template-library/assessments", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { category, complexity, jurisdiction, industry, framework, limit } = req.query;

      let results = [...assessmentTemplates];

      if (category) {
        results = results.filter((t) => t.category === category);
      }
      if (complexity) {
        results = results.filter((t) => t.complexity === complexity);
      }
      if (jurisdiction) {
        results = results.filter((t) =>
          t.jurisdiction?.toLowerCase().includes((jurisdiction as string).toLowerCase()),
        );
      }
      if (industry) {
        results = results.filter((t) =>
          t.industry?.toLowerCase().includes((industry as string).toLowerCase()),
        );
      }
      if (framework) {
        results = results.filter(
          (t) =>
            t.framework.toLowerCase().includes((framework as string).toLowerCase()) ||
            t.regulatoryAlignment.some((r) =>
              r.toLowerCase().includes((framework as string).toLowerCase()),
            ),
        );
      }

      if (limit) {
        results = results.slice(0, parseInt(limit as string, 10));
      }

      res.json({
        templates: results,
        total: results.length,
        allTotal: TOTAL_ASSESSMENT_TEMPLATES,
      });
    } catch (error) {
      logger.error("Error getting assessment templates:", error);
      res.status(500).json({ error: "Failed to get assessment templates" });
    }
  });

  // GET /api/template-library/assessments/categories - Get category stats
  app.get("/api/template-library/assessments/categories", (req: Request, res: Response) => {
    try {
      const stats = getAssessmentCategoryStats();
      res.json(stats);
    } catch (error) {
      logger.error("Error getting assessment category stats:", error);
      res.status(500).json({ error: "Failed to get assessment category stats" });
    }
  });

  // GET /api/template-library/assessments/search - Search assessment templates
  app.get(
    "/api/template-library/assessments/search",
    isAuthenticated,
    (req: Request, res: Response) => {
      try {
        const { q } = req.query;

        if (!q || typeof q !== "string") {
          return res.json({ templates: assessmentTemplates, total: assessmentTemplates.length });
        }

        const query = q.toLowerCase();
        const results = assessmentTemplates.filter(
          (t) =>
            t.name.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query) ||
            t.framework.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query) ||
            t.regulatoryAlignment.some((r) => r.toLowerCase().includes(query)) ||
            t.sectionsList.some((s) => s.toLowerCase().includes(query)) ||
            t.jurisdiction?.toLowerCase().includes(query) ||
            t.industry?.toLowerCase().includes(query),
        );

        res.json({
          templates: results,
          total: results.length,
          query: q,
        });
      } catch (error) {
        logger.error("Error searching assessment templates:", error);
        res.status(500).json({ error: "Failed to search assessment templates" });
      }
    },
  );

  // GET /api/template-library/assessments/:id - Get specific assessment template
  app.get("/api/template-library/assessments/:id", (req: Request, res: Response) => {
    try {
      const template = getAssessmentById(req.params.id);

      if (!template) {
        return res.status(404).json({ error: "Assessment template not found" });
      }

      res.json(template);
    } catch (error) {
      logger.error("Error getting assessment template:", error);
      res.status(500).json({ error: "Failed to get assessment template" });
    }
  });

  // ============================================================================
  // POLICY TEMPLATES ENDPOINTS
  // ============================================================================

  // GET /api/template-library/policies - Return all policy templates
  app.get("/api/template-library/policies", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { category, subcategory, complexity, jurisdiction, industry, framework, limit, sort } =
        req.query;

      let results = [...policyTemplates];

      if (category) {
        results = results.filter((t) => t.category === category);
      }
      if (subcategory) {
        results = results.filter((t) => t.subcategory === subcategory);
      }
      if (complexity) {
        results = results.filter((t) => t.complexity === complexity);
      }
      if (jurisdiction) {
        results = results.filter((t) =>
          t.jurisdiction?.toLowerCase().includes((jurisdiction as string).toLowerCase()),
        );
      }
      if (industry) {
        results = results.filter((t) =>
          t.industry?.toLowerCase().includes((industry as string).toLowerCase()),
        );
      }
      if (framework) {
        results = results.filter((t) =>
          t.framework.toLowerCase().includes((framework as string).toLowerCase()),
        );
      }

      // Sort options
      if (sort === "downloads") {
        results.sort((a, b) => b.downloadCount - a.downloadCount);
      } else if (sort === "rating") {
        results.sort((a, b) => b.rating - a.rating);
      } else if (sort === "recent") {
        results.sort(
          (a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
        );
      }

      if (limit) {
        results = results.slice(0, parseInt(limit as string, 10));
      }

      res.json({
        templates: results,
        total: results.length,
        allTotal: FINAL_POLICY_TEMPLATE_COUNT,
      });
    } catch (error) {
      logger.error("Error getting policy templates:", error);
      res.status(500).json({ error: "Failed to get policy templates" });
    }
  });

  // GET /api/template-library/policies/categories - Get category and subcategory stats
  app.get("/api/template-library/policies/categories", (req: Request, res: Response) => {
    try {
      const categoryStats = getPolicyCategoryStats();
      const subcategoryStats = getPolicySubcategoryStats();

      res.json({
        categories: categoryStats,
        subcategories: subcategoryStats,
      });
    } catch (error) {
      logger.error("Error getting policy category stats:", error);
      res.status(500).json({ error: "Failed to get policy category stats" });
    }
  });

  // GET /api/template-library/policies/search - Search policy templates
  app.get(
    "/api/template-library/policies/search",
    isAuthenticated,
    (req: Request, res: Response) => {
      try {
        const { q } = req.query;

        if (!q || typeof q !== "string") {
          return res.json({ templates: policyTemplates, total: policyTemplates.length });
        }

        const results = searchPolicies(q);

        res.json({
          templates: results,
          total: results.length,
          query: q,
        });
      } catch (error) {
        logger.error("Error searching policy templates:", error);
        res.status(500).json({ error: "Failed to search policy templates" });
      }
    },
  );

  // GET /api/template-library/policies/:id - Get specific policy template
  app.get("/api/template-library/policies/:id", (req: Request, res: Response) => {
    try {
      const template = getPolicyById(req.params.id);

      if (!template) {
        return res.status(404).json({ error: "Policy template not found" });
      }

      res.json(template);
    } catch (error) {
      logger.error("Error getting policy template:", error);
      res.status(500).json({ error: "Failed to get policy template" });
    }
  });

  // ============================================================================
  // UNIFIED TEMPLATE LIBRARY ENDPOINTS
  // ============================================================================

  // Deployment tracking is persisted in the template_deployments table

  // GET /api/template-library/templates - List all templates with optional filtering
  app.get("/api/template-library/templates", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { category, search, type, complexity, jurisdiction, industry } = req.query;

      // Combine policy templates with type field
      const policiesWithType = policyTemplates.map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        framework: t.framework,
        complexity: t.complexity,
        description: t.description,
        type: "policy" as const,
        sections: t.sections,
        wordCount: t.wordCount,
        version: t.version,
        lastUpdated: t.lastUpdated,
        applicableTo: t.applicableTo,
        requiredFor: t.requiredFor,
        relatedTemplates: t.relatedTemplates,
        downloadCount: t.downloadCount,
        rating: t.rating,
        tags: t.tags,
        subcategory: t.subcategory,
        jurisdiction: t.jurisdiction,
        industry: t.industry,
      }));

      // Combine assessment templates with type field
      const assessmentsWithType = assessmentTemplates.map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        framework: t.framework,
        complexity:
          t.complexity === "low"
            ? "basic"
            : t.complexity === "medium"
              ? "intermediate"
              : "advanced",
        description: t.description,
        type: "assessment" as const,
        sections: t.sections,
        estimatedTime: t.estimatedTime,
        useCount: t.useCount,
        sectionsList: t.sectionsList,
        regulatoryAlignment: t.regulatoryAlignment,
        jurisdiction: t.jurisdiction,
        industry: t.industry,
      }));

      let results: any[] = [...policiesWithType, ...assessmentsWithType];

      // Filter by type
      if (type) {
        results = results.filter((t) => t.type === type);
      }

      // Filter by category
      if (category) {
        results = results.filter((t) =>
          t.category.toLowerCase().includes((category as string).toLowerCase()),
        );
      }

      // Filter by complexity
      if (complexity) {
        const complexityMap: Record<string, string[]> = {
          basic: ["basic", "low"],
          intermediate: ["intermediate", "medium"],
          advanced: ["advanced", "high"],
        };
        const allowedComplexities = complexityMap[complexity as string] || [complexity];
        results = results.filter((t) => allowedComplexities.includes(t.complexity));
      }

      // Filter by jurisdiction
      if (jurisdiction) {
        results = results.filter((t) =>
          t.jurisdiction?.toLowerCase().includes((jurisdiction as string).toLowerCase()),
        );
      }

      // Filter by industry
      if (industry) {
        results = results.filter((t) =>
          t.industry?.toLowerCase().includes((industry as string).toLowerCase()),
        );
      }

      // Search filter
      if (search) {
        const query = (search as string).toLowerCase();
        results = results.filter(
          (t) =>
            t.name.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query) ||
            t.framework.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query) ||
            (t.tags && t.tags.some((tag: string) => tag.toLowerCase().includes(query))) ||
            (t.regulatoryAlignment &&
              t.regulatoryAlignment.some((r: string) => r.toLowerCase().includes(query))),
        );
      }

      res.json({
        templates: results,
        total: results.length,
        breakdown: {
          policies: results.filter((t) => t.type === "policy").length,
          assessments: results.filter((t) => t.type === "assessment").length,
        },
      });
    } catch (error) {
      logger.error("Error getting unified templates:", error);
      res.status(500).json({ error: "Failed to get templates" });
    }
  });

  // GET /api/template-library/templates/:id - Get single template by ID
  app.get("/api/template-library/templates/:id", isAuthenticated, (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Try to find in policy templates first
      const policyTemplate = getPolicyById(id);
      if (policyTemplate) {
        return res.json({
          ...policyTemplate,
          type: "policy",
        });
      }

      // Try to find in assessment templates
      const assessmentTemplate = getAssessmentById(id);
      if (assessmentTemplate) {
        return res.json({
          ...assessmentTemplate,
          type: "assessment",
        });
      }

      return res.status(404).json({ error: "Template not found" });
    } catch (error) {
      logger.error("Error getting template:", error);
      res.status(500).json({ error: "Failed to get template" });
    }
  });

  // POST /api/template-library/templates/:id/deploy - Deploy template to Policy Documents
  app.post(
    "/api/template-library/templates/:id/deploy",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const userId = (req as any).user?.id;

        // Try to find the template in policy templates
        const policyTemplate = getPolicyById(id);
        if (policyTemplate) {
          // Create a new policy from the template
          const newPolicy = await storage.createPolicy({
            title: policyTemplate.name,
            type: policyTemplate.subcategory || policyTemplate.category,
            content: policyTemplate.description,
            version: policyTemplate.version,
            status: "draft",
            createdBy: userId,
          });

          // Track deployment in DB
          const orgProfileId = (req as any).orgProfileId;
          if (orgProfileId) {
            await db.insert(templateDeployments).values({
              orgProfileId,
              userId: userId || null,
              templateId: id,
              templateName: policyTemplate.name,
              templateType: "policy",
            });
          }

          return res.json({
            success: true,
            policy: newPolicy,
            message: `Policy "${policyTemplate.name}" deployed successfully`,
          });
        }

        // Try to find in assessment templates
        const assessmentTemplate = getAssessmentById(id);
        if (assessmentTemplate) {
          // For assessments, create a policy document representing the assessment
          const newPolicy = await storage.createPolicy({
            title: assessmentTemplate.name,
            type: `Assessment - ${assessmentTemplate.category}`,
            content: `${assessmentTemplate.description}\n\nSections:\n${assessmentTemplate.sectionsList.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nRegulatory Alignment: ${assessmentTemplate.regulatoryAlignment.join(", ")}`,
            version: "1.0",
            status: "draft",
            createdBy: userId,
          });

          // Track deployment in DB
          const orgProfileId = (req as any).orgProfileId;
          if (orgProfileId) {
            await db.insert(templateDeployments).values({
              orgProfileId,
              userId: userId || null,
              templateId: id,
              templateName: assessmentTemplate.name,
              templateType: "assessment",
            });
          }

          return res.json({
            success: true,
            policy: newPolicy,
            message: `Assessment "${assessmentTemplate.name}" deployed as policy document`,
          });
        }

        return res.status(404).json({ error: "Template not found" });
      } catch (error) {
        logger.error("Error deploying template:", error);
        res.status(500).json({ error: "Failed to deploy template" });
      }
    },
  );

  // GET /api/template-library/usage - Get template usage statistics
  app.get("/api/template-library/usage", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = (req as any).orgProfileId;

      // Query deployment counts from DB, scoped to org if available
      const deploymentRows = orgProfileId
        ? await db
            .select({
              templateId: templateDeployments.templateId,
              templateName: templateDeployments.templateName,
              templateType: templateDeployments.templateType,
              count: sql<number>`count(*)::int`,
            })
            .from(templateDeployments)
            .where(eq(templateDeployments.orgProfileId, orgProfileId))
            .groupBy(
              templateDeployments.templateId,
              templateDeployments.templateName,
              templateDeployments.templateType,
            )
        : [];

      const topDeployed = deploymentRows
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
        .map((r) => {
          const template = getPolicyById(r.templateId) || getAssessmentById(r.templateId);
          return {
            templateId: r.templateId,
            name: r.templateName,
            type: r.templateType,
            deployments: r.count,
            category: template?.category || "Unknown",
          };
        });

      const recentRows = orgProfileId
        ? await db
            .select()
            .from(templateDeployments)
            .where(eq(templateDeployments.orgProfileId, orgProfileId))
            .orderBy(desc(templateDeployments.deployedAt))
            .limit(20)
        : [];

      const totalDeployments = deploymentRows.reduce((a, b) => a + b.count, 0);

      // Also include pre-existing download/use counts from template data
      const topPolicies = [...policyTemplates]
        .sort((a, b) => b.downloadCount - a.downloadCount)
        .slice(0, 5)
        .map((t) => ({
          templateId: t.id,
          name: t.name,
          type: "policy",
          downloads: t.downloadCount,
          rating: t.rating,
          category: t.category,
        }));

      const topAssessments = [...assessmentTemplates]
        .sort((a, b) => b.useCount - a.useCount)
        .slice(0, 5)
        .map((t) => ({
          templateId: t.id,
          name: t.name,
          type: "assessment",
          useCount: t.useCount,
          category: t.category,
        }));

      res.json({
        recentDeployments: recentRows,
        topDeployed,
        topPoliciesByDownloads: topPolicies,
        topAssessmentsByUse: topAssessments,
        totalDeployments,
        uniqueTemplatesDeployed: deploymentRows.length,
      });
    } catch (error) {
      logger.error("Error getting usage statistics:", error);
      res.status(500).json({ error: "Failed to get usage statistics" });
    }
  });

  // GET /api/template-library/gaps - Compliance gap analysis across jurisdictions, frameworks, and industries
  app.get("/api/template-library/gaps", (req: Request, res: Response) => {
    try {
      // Define expected coverage based on industry standards
      const expectedJurisdictions = [
        "EU/EEA",
        "United States",
        "United Kingdom",
        "California",
        "Brazil",
        "Canada",
        "Australia",
        "Singapore",
        "Japan",
        "South Korea",
        "China",
        "India",
        "Switzerland",
        "Multi-Jurisdictional",
        "Global",
      ];

      const expectedFrameworks = [
        "GDPR",
        "CCPA",
        "CPRA",
        "HIPAA",
        "SOC 2",
        "ISO 27001",
        "ISO 27701",
        "PCI DSS",
        "NIST CSF",
        "NIST Privacy Framework",
        "LGPD",
        "PIPEDA",
        "PDPA",
        "POPIA",
        "MiCA",
        "DORA",
        "UK GDPR",
        "ePrivacy Directive",
        "FERPA",
        "GLBA",
        "FTC Act",
        "COPPA",
        "BIPA",
        "APEC Privacy Framework",
      ];

      const expectedIndustries = [
        "Healthcare",
        "Financial Services",
        "Technology",
        "Retail",
        "E-Commerce",
        "Education",
        "Government",
        "Manufacturing",
        "Energy",
        "Telecommunications",
        "Media & Entertainment",
        "Real Estate",
        "Legal Services",
        "Nonprofit",
        "Blockchain/Crypto",
        "Insurance",
        "Pharmaceuticals",
        "Transportation",
      ];

      // Extract unique values from all templates
      const allTemplates = [...policyTemplates, ...assessmentTemplates];

      // Count templates per jurisdiction
      const jurisdictionCounts = new Map<string, number>();
      allTemplates.forEach((t) => {
        if (t.jurisdiction) {
          jurisdictionCounts.set(t.jurisdiction, (jurisdictionCounts.get(t.jurisdiction) || 0) + 1);
        }
        // Also check framework for jurisdiction hints
        const frameworkLower = t.framework.toLowerCase();
        if (frameworkLower.includes("gdpr"))
          jurisdictionCounts.set("EU/EEA", (jurisdictionCounts.get("EU/EEA") || 0) + 1);
        if (frameworkLower.includes("ccpa") || frameworkLower.includes("cpra"))
          jurisdictionCounts.set("California", (jurisdictionCounts.get("California") || 0) + 1);
        if (frameworkLower.includes("lgpd"))
          jurisdictionCounts.set("Brazil", (jurisdictionCounts.get("Brazil") || 0) + 1);
        if (frameworkLower.includes("pipeda"))
          jurisdictionCounts.set("Canada", (jurisdictionCounts.get("Canada") || 0) + 1);
        if (frameworkLower.includes("multi-jurisdictional"))
          jurisdictionCounts.set(
            "Multi-Jurisdictional",
            (jurisdictionCounts.get("Multi-Jurisdictional") || 0) + 1,
          );
      });

      // Count templates per framework
      const frameworkCounts = new Map<string, number>();
      allTemplates.forEach((t) => {
        const frameworks = t.framework.split(/[+,&]/).map((f) => f.trim());
        frameworks.forEach((f) => {
          if (f) frameworkCounts.set(f, (frameworkCounts.get(f) || 0) + 1);
        });
        // Also check regulatoryAlignment for assessment templates
        if ("regulatoryAlignment" in t && Array.isArray(t.regulatoryAlignment)) {
          t.regulatoryAlignment.forEach((r: string) => {
            frameworkCounts.set(r, (frameworkCounts.get(r) || 0) + 1);
          });
        }
        // Check requiredFor for policy templates
        if ("requiredFor" in t && Array.isArray(t.requiredFor)) {
          t.requiredFor.forEach((r: string) => {
            frameworkCounts.set(r, (frameworkCounts.get(r) || 0) + 1);
          });
        }
      });

      // Count templates per industry
      const industryCounts = new Map<string, number>();
      allTemplates.forEach((t) => {
        if (t.industry) {
          industryCounts.set(t.industry, (industryCounts.get(t.industry) || 0) + 1);
        }
        // Also check applicableTo for policy templates
        if ("applicableTo" in t && Array.isArray(t.applicableTo)) {
          t.applicableTo.forEach((a: string) => {
            if (expectedIndustries.some((i) => a.toLowerCase().includes(i.toLowerCase()))) {
              industryCounts.set(a, (industryCounts.get(a) || 0) + 1);
            }
          });
        }
        // Check category for industry hints
        const categoryLower = t.category.toLowerCase();
        if (categoryLower.includes("healthcare") || categoryLower.includes("hipaa"))
          industryCounts.set("Healthcare", (industryCounts.get("Healthcare") || 0) + 1);
        if (categoryLower.includes("financial") || categoryLower.includes("banking"))
          industryCounts.set(
            "Financial Services",
            (industryCounts.get("Financial Services") || 0) + 1,
          );
        if (categoryLower.includes("blockchain") || categoryLower.includes("crypto"))
          industryCounts.set(
            "Blockchain/Crypto",
            (industryCounts.get("Blockchain/Crypto") || 0) + 1,
          );
      });

      // Helper function to calculate gap analysis for a dimension
      const calculateGapAnalysis = (
        expected: string[],
        counts: Map<string, number>,
        minTemplatesPerItem: number,
      ) => {
        return expected
          .map((item) => {
            const covered = counts.get(item) || 0;
            const percentage = Math.min(100, Math.round((covered / minTemplatesPerItem) * 100));

            let priority: "high" | "medium" | "low";
            if (percentage < 30) priority = "high";
            else if (percentage < 70) priority = "medium";
            else priority = "low";

            return {
              name: item,
              covered,
              total: minTemplatesPerItem,
              percentage,
              priority,
              status: percentage >= 100 ? "complete" : percentage >= 50 ? "partial" : "gap",
            };
          })
          .sort((a, b) => a.percentage - b.percentage);
      };

      // Calculate gap analysis for each dimension
      const jurisdictionGaps = calculateGapAnalysis(expectedJurisdictions, jurisdictionCounts, 5);
      const frameworkGaps = calculateGapAnalysis(expectedFrameworks, frameworkCounts, 8);
      const industryGaps = calculateGapAnalysis(expectedIndustries, industryCounts, 4);

      // Calculate overall coverage
      const totalCovered =
        jurisdictionGaps.reduce((sum, j) => sum + j.covered, 0) +
        frameworkGaps.reduce((sum, f) => sum + f.covered, 0) +
        industryGaps.reduce((sum, i) => sum + i.covered, 0);

      const totalExpected =
        expectedJurisdictions.length * 5 +
        expectedFrameworks.length * 8 +
        expectedIndustries.length * 4;

      const overallPercentage = Math.round((totalCovered / totalExpected) * 100);

      // Generate recommendations based on gaps
      const recommendations: Array<{
        area: string;
        priority: "high" | "medium" | "low";
        description: string;
        action: string;
      }> = [];

      // Add high-priority jurisdiction gaps
      jurisdictionGaps
        .filter((j) => j.priority === "high")
        .slice(0, 3)
        .forEach((j) => {
          recommendations.push({
            area: j.name,
            priority: "high",
            description: `Limited template coverage for ${j.name} jurisdiction`,
            action: `Add ${j.total - j.covered} more templates for ${j.name} compliance`,
          });
        });

      // Add high-priority framework gaps
      frameworkGaps
        .filter((f) => f.priority === "high")
        .slice(0, 3)
        .forEach((f) => {
          recommendations.push({
            area: f.name,
            priority: "high",
            description: `Insufficient ${f.name} framework coverage`,
            action: `Develop additional ${f.name}-aligned templates`,
          });
        });

      // Add industry gaps
      industryGaps
        .filter((i) => i.priority === "high")
        .slice(0, 2)
        .forEach((i) => {
          recommendations.push({
            area: i.name,
            priority: "medium",
            description: `${i.name} industry needs more specialized templates`,
            action: `Create industry-specific templates for ${i.name}`,
          });
        });

      // Identify missing areas (zero coverage)
      const missingJurisdictions = jurisdictionGaps
        .filter((j) => j.covered === 0)
        .map((j) => j.name);
      const missingFrameworks = frameworkGaps.filter((f) => f.covered === 0).map((f) => f.name);
      const missingIndustries = industryGaps.filter((i) => i.covered === 0).map((i) => i.name);

      res.json({
        jurisdictions: {
          items: jurisdictionGaps,
          totalCoverage: Math.round(
            jurisdictionGaps.reduce((sum, j) => sum + j.percentage, 0) / jurisdictionGaps.length,
          ),
          highPriorityCount: jurisdictionGaps.filter((j) => j.priority === "high").length,
          missingAreas: missingJurisdictions,
        },
        frameworks: {
          items: frameworkGaps,
          totalCoverage: Math.round(
            frameworkGaps.reduce((sum, f) => sum + f.percentage, 0) / frameworkGaps.length,
          ),
          highPriorityCount: frameworkGaps.filter((f) => f.priority === "high").length,
          missingAreas: missingFrameworks,
        },
        industries: {
          items: industryGaps,
          totalCoverage: Math.round(
            industryGaps.reduce((sum, i) => sum + i.percentage, 0) / industryGaps.length,
          ),
          highPriorityCount: industryGaps.filter((i) => i.priority === "high").length,
          missingAreas: missingIndustries,
        },
        overallCoverage: {
          percentage: overallPercentage,
          totalTemplates: allTemplates.length,
          policyTemplates: policyTemplates.length,
          assessmentTemplates: assessmentTemplates.length,
          status:
            overallPercentage >= 80
              ? "excellent"
              : overallPercentage >= 60
                ? "good"
                : overallPercentage >= 40
                  ? "moderate"
                  : "needs improvement",
        },
        recommendations: recommendations.slice(0, 8),
        summary: {
          jurisdictionsCovered: jurisdictionGaps.filter((j) => j.status !== "gap").length,
          jurisdictionsTotal: expectedJurisdictions.length,
          frameworksCovered: frameworkGaps.filter((f) => f.status !== "gap").length,
          frameworksTotal: expectedFrameworks.length,
          industriesCovered: industryGaps.filter((i) => i.status !== "gap").length,
          industriesTotal: expectedIndustries.length,
        },
      });
    } catch (error) {
      logger.error("Error calculating template gaps:", error);
      res.status(500).json({ error: "Failed to calculate template gaps" });
    }
  });

  // GET /api/template-library/export - Export templates as CSV or PDF
  app.get(
    "/api/template-library/export",
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const format = (req.query.format as string) || "csv";
        const type = (req.query.type as string) || "all";
        const category = req.query.category as string | undefined;

        // Get templates based on type filter
        const templates: any[] = [];

        if (type === "all" || type === "policies") {
          const policies = category
            ? policyTemplates.filter((p) =>
                p.category.toLowerCase().includes(category.toLowerCase()),
              )
            : policyTemplates;
          templates.push(
            ...policies.map((p) => ({
              id: p.id,
              name: p.name,
              type: "Policy",
              category: p.category,
              framework: p.framework,
              complexity: p.complexity,
              description: p.description,
            })),
          );
        }

        if (type === "all" || type === "assessments") {
          const assessments = category
            ? assessmentTemplates.filter((a) =>
                a.category.toLowerCase().includes(category.toLowerCase()),
              )
            : assessmentTemplates;
          templates.push(
            ...assessments.map((a) => ({
              id: a.id,
              name: a.name,
              type: "Assessment",
              category: a.category,
              framework: a.framework,
              complexity:
                a.complexity === "low"
                  ? "basic"
                  : a.complexity === "high"
                    ? "advanced"
                    : "intermediate",
              description: a.description,
            })),
          );
        }

        if (format === "csv") {
          // Generate CSV
          const headers = [
            "ID",
            "Name",
            "Type",
            "Category",
            "Framework",
            "Complexity",
            "Description",
          ];
          const csvRows = [headers.join(",")];

          templates.forEach((t) => {
            const row = [
              '"' + t.id + '"',
              '"' + t.name.replace(/"/g, '""') + '"',
              '"' + t.type + '"',
              '"' + t.category.replace(/"/g, '""') + '"',
              '"' + t.framework.replace(/"/g, '""') + '"',
              '"' + t.complexity + '"',
              '"' + t.description.replace(/"/g, '""').replace(/\n/g, " ") + '"',
            ];
            csvRows.push(row.join(","));
          });

          const csvContent = csvRows.join("\n");

          res.setHeader("Content-Type", "text/csv");
          res.setHeader(
            "Content-Disposition",
            'attachment; filename="template-library-export-' + Date.now() + '.csv"',
          );
          return res.send(csvContent);
        }

        if (format === "pdf") {
          const pdfUtils = await import("../lib/pdfUtils");

          const policyCount = templates.filter((t) => t.type === "Policy").length;
          const assessmentCount = templates.filter((t) => t.type === "Assessment").length;

          const { ctx, promise: pdfPromise } = pdfUtils.createProfessionalPdf({
            title: "Template Library Report",
            classification: "internal",
            size: "A4",
          });

          pdfUtils.drawCoverPage(ctx, { title: "Template Library Report" });

          pdfUtils.drawKeyValueTable(ctx, [
            { label: "Total Templates", value: String(templates.length) },
            { label: "Policy Templates", value: String(policyCount) },
            { label: "Assessment Templates", value: String(assessmentCount) },
          ]);
          ctx.y += 8;

          const byCategory = templates.reduce(
            (acc, t) => {
              if (!acc[t.category]) acc[t.category] = [];
              acc[t.category].push(t);
              return acc;
            },
            {} as Record<string, any[]>,
          );

          Object.entries(byCategory).forEach(([categoryName, categoryTemplates]) => {
            pdfUtils.drawSectionHeading(ctx, categoryName, 2);
            const headers = ["ID", "Type", "Framework", "Complexity"];
            const rows = categoryTemplates.map((t: any) => [
              t.id,
              t.type,
              t.framework,
              t.complexity,
            ]);
            const cw = ctx.contentWidth;
            pdfUtils.drawTable(ctx, headers, rows, [cw * 0.15, cw * 0.2, cw * 0.35, cw * 0.3]);
          });

          pdfUtils.finalizePdf(ctx);
          const pdfBuffer = await pdfPromise;

          res.setHeader("Content-Type", "application/pdf");
          res.setHeader(
            "Content-Disposition",
            'attachment; filename="template-library-report-' + Date.now() + '.pdf"',
          );
          res.setHeader("Content-Length", pdfBuffer.length);
          return res.send(pdfBuffer);
        }

        res.status(400).json({ error: "Invalid format. Use 'csv' or 'pdf'" });
      } catch (error) {
        logger.error("Error exporting templates:", error);
        res.status(500).json({ error: "Failed to export templates" });
      }
    }),
  );
}
