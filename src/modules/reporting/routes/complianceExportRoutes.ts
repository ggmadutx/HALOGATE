import { Router } from "express";
import { complianceExportService } from "../services/complianceExportService";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { AuditLogService } from "../services/auditLogService";
import { logger } from "../logger";

const router = Router();

router.get("/export/:type/:id", async (req, res) => {
  try {
    const orgProfileId = getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(403).json({ error: "Organization context required" });
    }

    const { type, id } = req.params;
    let result;

    switch (type) {
      case "eu-ai-act-fria":
        result = await complianceExportService.exportEuFriaDocx(id, orgProfileId);
        break;
      case "texas-traiga":
        result = await complianceExportService.exportTexasTraigaDocx(id, orgProfileId);
        break;
      case "ndpa-car":
        result = await complianceExportService.exportNdpaCarDocx(id, orgProfileId);
        break;
      case "ndpa-dtia":
        result = await complianceExportService.exportNdpaDtiaDocx(id, orgProfileId);
        break;
      case "texas-tcdpa":
        result = await complianceExportService.exportTexasTcdpaDocx(id, orgProfileId);
        break;
      case "gdpr-dpia":
        result = await complianceExportService.exportGdprDpiaDocx(id, orgProfileId);
        break;
      // Add other Tier 2 cases here
      default:
        return res.status(400).json({ error: "Unsupported export type" });
    }

    // Audit the export event
    await AuditLogService.logMutation({
      req,
      action: "export",
      resourceType: `compliance_${type}`,
      resourceId: id,
      resourceName: result.filename,
    });

    res.setHeader("Content-Type", result.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename=${result.filename}`);
    res.send(result.buffer);
  } catch (error) {
    logger.error("Error exporting compliance document:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
