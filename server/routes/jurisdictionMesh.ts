/**
 * Jurisdiction Mesh API Routes
 *
 * REST endpoints for the US-EU-Africa market access topology.
 * Provides pathway recommendations, jurisdiction data, and
 * cross-border compliance guidance.
 * Last Updated: 2026-04-08T13:52:00Z
 */

import { Router } from "express";
import {
  JURISDICTION_NODES,
  LICENSING_EDGES,
  MARKET_ACCESS_PATHWAYS,
  getPathwaysByOrigin,
  getEdgesBetween,
  getPrimaryBridges,
  getAllBridges,
  getRecommendedUSToEUPathway,
  getJurisdictionById,
  getMeshSummary,
  JurisdictionRegion,
} from "../compliance-controls/jurisdiction-mesh";
import {
  ALL_AFRICA_EU_BRIDGE_CONTROLS,
  MAURITIUS_VAITOS_CONTROLS,
  MICA_THIRD_COUNTRY_CONTROLS,
  CROSS_BORDER_DATA_BRIDGE_CONTROLS,
  AFRICA_EU_BRIDGE_SUMMARY,
  getCriticalEUAccessControls,
} from "../compliance-controls/africa/africa-eu-bridge";
import { getMeshFrameworks, getAfricanBridgeFrameworks } from "../../shared/regulatoryData";
import { TaxonomyService, type Jurisdiction } from "../services/taxonomyService";
import { burnInTelemetryService } from "../services/burnInTelemetryService";
import { logger } from "../logger";
import { isAuthenticated } from "./shared/middleware";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { jurisdictionReadinessStorage } from "../storage/jurisdictionReadinessStorage";
import { asyncHandler } from "../asyncHandler";

const router = Router();

/**
 * GET /api/jurisdiction-mesh/summary
 * Returns the high-level mesh topology summary
 */
router.get("/summary", (req, res) => {
  res.json(getMeshSummary());
});

/**
 * GET /api/jurisdiction-mesh/jurisdictions
 * Returns all jurisdiction nodes in the mesh
 */
router.get("/jurisdictions", (req, res) => {
  res.json(JURISDICTION_NODES);
});

/**
 * GET /api/jurisdiction-mesh/jurisdictions/:id
 * Returns a specific jurisdiction node
 */
router.get("/jurisdictions/:id", (req, res) => {
  const jurisdiction = getJurisdictionById(req.params.id.toUpperCase());
  if (!jurisdiction) {
    return res.status(404).json({ error: "Jurisdiction not found" });
  }
  res.json(jurisdiction);
});

/**
 * GET /api/jurisdiction-mesh/bridges
 * Returns all bridge jurisdictions (primary + secondary)
 */
router.get("/bridges", (req, res) => {
  const { type } = req.query;
  if (type === "primary") {
    return res.json(getPrimaryBridges());
  }
  res.json(getAllBridges());
});

/**
 * GET /api/jurisdiction-mesh/edges
 * Returns all licensing edges in the mesh
 * Optional query: ?from=US&to=EU
 */
router.get("/edges", (req, res) => {
  const { from, to } = req.query;
  if (from && to) {
    const edges = getEdgesBetween(String(from).toUpperCase(), String(to).toUpperCase());
    return res.json(edges);
  }
  res.json(LICENSING_EDGES);
});

/**
 * GET /api/jurisdiction-mesh/pathways
 * Returns all market access pathways
 * Optional query: ?origin=us|eu|africa
 */
router.get("/pathways", (req, res) => {
  const { origin } = req.query;
  if (origin) {
    const pathways = getPathwaysByOrigin(String(origin) as JurisdictionRegion);
    return res.json(pathways);
  }
  res.json(MARKET_ACCESS_PATHWAYS);
});

/**
 * GET /api/jurisdiction-mesh/pathways/recommended
 * Returns the recommended US → EU pathway (via Mauritius)
 */
router.get("/pathways/recommended", (req, res) => {
  res.json(getRecommendedUSToEUPathway());
});

/**
 * GET /api/jurisdiction-mesh/pathways/:id
 * Returns a specific pathway by ID
 */
router.get("/pathways/:id", (req, res) => {
  const pathway = MARKET_ACCESS_PATHWAYS.find((p) => p.id === req.params.id);
  if (!pathway) {
    return res.status(404).json({ error: "Pathway not found" });
  }
  res.json(pathway);
});

/**
 * GET /api/jurisdiction-mesh/controls/bridge
 * Returns all Africa-EU bridge compliance controls
 * Optional query: ?jurisdiction=MU|EU|CROSS_BORDER&priority=critical
 */
router.get("/controls/bridge", (req, res) => {
  const { jurisdiction, priority } = req.query;
  let controls = ALL_AFRICA_EU_BRIDGE_CONTROLS;

  if (jurisdiction === "MU") {
    controls = MAURITIUS_VAITOS_CONTROLS;
  } else if (jurisdiction === "EU") {
    controls = MICA_THIRD_COUNTRY_CONTROLS;
  } else if (jurisdiction === "CROSS_BORDER") {
    controls = CROSS_BORDER_DATA_BRIDGE_CONTROLS;
  }

  if (priority === "critical") {
    controls = controls.filter((c) => c.priority === "critical");
  }

  res.json(controls);
});

/**
 * GET /api/jurisdiction-mesh/controls/critical-eu-access
 * Returns the critical controls needed for EU market access
 */
router.get("/controls/critical-eu-access", (req, res) => {
  res.json(getCriticalEUAccessControls());
});

/**
 * GET /api/jurisdiction-mesh/bridge-summary
 * Returns the Africa-EU bridge summary statistics
 */
router.get("/bridge-summary", (req, res) => {
  res.json(AFRICA_EU_BRIDGE_SUMMARY);
});

/**
 * GET /api/jurisdiction-mesh/frameworks
 * Returns regulatory frameworks relevant to the mesh
 */
router.get("/frameworks", (req, res) => {
  res.json(getMeshFrameworks());
});

/**
 * GET /api/jurisdiction-mesh/frameworks/african-bridges
 * Returns African bridge jurisdiction frameworks
 */
router.get("/frameworks/african-bridges", (req, res) => {
  res.json(getAfricanBridgeFrameworks());
});

/**
 * GET /api/jurisdiction-mesh/taxonomy/jurisdictions
 * Returns all supported jurisdiction IDs for the taxonomy engine
 */
router.get("/taxonomy/jurisdictions", (req, res) => {
  res.json(TaxonomyService.getJurisdictions());
});

/**
 * GET /api/jurisdiction-mesh/taxonomy/manifest
 * Returns the full comprehensive taxonomy manifest
 */
router.get("/taxonomy/manifest", (req, res) => {
  const { jurisdiction } = req.query;
  if (jurisdiction) {
    try {
      return res.json(TaxonomyService.getManifest(jurisdiction as Jurisdiction));
    } catch (e) {
      return res.status(404).json({ error: "Jurisdiction not found" });
    }
  }
  res.status(400).json({ error: "Please specify a jurisdiction" });
});

/**
 * POST /api/jurisdiction-mesh/taxonomy/resolve
 * Resolves regulatory collisions and proof requirements across the mesh
 */
router.post("/taxonomy/resolve", isAuthenticated, async (req, res) => {
  const { jurisdictions } = req.body;
  const orgProfileId = await getSecureOrgProfileId(req);
  if (!jurisdictions || !Array.isArray(jurisdictions)) {
    return res.status(400).json({ error: "Invalid jurisdictions array" });
  }

  const resolution = TaxonomyService.getCollisionResolution(
    jurisdictions as Jurisdiction[],
    orgProfileId!,
  );
  const sovereign = TaxonomyService.getSovereignMetadata(jurisdictions as Jurisdiction[]);

  // Log to burn-in telemetry if orgProfileId is provided
  if (orgProfileId) {
    try {
      await burnInTelemetryService.logTaxonomyReasoning({
        orgProfileId,
        jurisdictions,
        resolution: resolution.resolutions.join("; ") || "Direct Jurisdictional Alignment",
        metadata: {
          sovereign,
          mandatoryProofs: resolution.mandatoryProofs,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (e: any) {
      // Non-blocking log failure
      logger.error(`[TAXONOMY API] Telemetry logging failed: ${e.message}`);
    }
  }

  res.json({
    ...resolution,
    sovereign,
  });
});

/**
 * POST /api/jurisdiction-mesh/assess
 * Assess which pathway is most suitable for an organization
 * Body: { originJurisdiction, targetMarket, entityType, hasAfricanPresence }
 */
router.post("/assess", (req, res) => {
  const { originJurisdiction, targetMarket, entityType, hasAfricanPresence } = req.body;

  let recommendedPathways = MARKET_ACCESS_PATHWAYS;
  let reasoning = "";

  if (originJurisdiction === "US" && targetMarket === "EU") {
    if (hasAfricanPresence) {
      // Already have African presence — recommend the bridge path
      recommendedPathways = [
        MARKET_ACCESS_PATHWAYS.find((p) => p.id === "US-EU-MAURITIUS-BRIDGE")!,
        MARKET_ACCESS_PATHWAYS.find((p) => p.id === "US-EU-SOUTH-AFRICA-BRIDGE")!,
      ].filter(Boolean);
      reasoning =
        "You have African presence — leverage it as an EU licensing bridge. The Mauritius or South Africa path is significantly faster and cheaper than building an EU subsidiary.";
    } else {
      recommendedPathways = [
        MARKET_ACCESS_PATHWAYS.find((p) => p.id === "US-EU-MAURITIUS-BRIDGE")!,
      ].filter(Boolean);
      reasoning =
        "Mauritius is the recommended bridge. Establish a Mauritius FSC VASP licence, then apply for MiCA Article 60 EU third-country recognition. Faster and lower cost than direct EU authorisation.";
    }
  } else if (originJurisdiction === "EU" && targetMarket === "US") {
    recommendedPathways = [MARKET_ACCESS_PATHWAYS.find((p) => p.id === "EU-US-MARKETING")!].filter(
      Boolean,
    );
    reasoning =
      "Register with FinCEN as an MSB and implement a Regulation S institutional programme. Your MiCA compliance is already a credibility signal to US institutional investors.";
  } else if (["MU", "ZA", "KE", "NG"].includes(originJurisdiction) && targetMarket === "US") {
    recommendedPathways = [
      MARKET_ACCESS_PATHWAYS.find((p) => p.id === "AFRICA-US-NOTORIETY")!,
    ].filter(Boolean);
    reasoning =
      "Achieve Halogate MiCA-alignment certification to become a sought-after EU bridge partner for US firms. This unlocks partnership enquiries and increases your valuation.";
  }

  res.json({
    recommended: recommendedPathways,
    reasoning,
    allPathways: MARKET_ACCESS_PATHWAYS,
  });
});

/**
 * GET /api/jurisdiction-mesh/readiness
 * Returns the organization's dynamic readiness state for all mesh entities
 */
router.get(
  "/readiness",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = await getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(401).json({ error: "Organization profile required" });
    }

    const readiness = await jurisdictionReadinessStorage.getReadiness(orgProfileId);
    res.json(readiness);
  }),
);

/**
 * POST /api/jurisdiction-mesh/readiness
 * Updates readiness state for mesh entities
 */
router.post(
  "/readiness",
  isAuthenticated,
  asyncHandler(async (req, res) => {
    const orgProfileId = await getSecureOrgProfileId(req);
    if (!orgProfileId) {
      return res.status(401).json({ error: "Organization profile required" });
    }

    const { items } = req.body;
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ error: "Invalid items array" });
    }

    const results = await jurisdictionReadinessStorage.bulkUpdateReadiness(orgProfileId, items);
    res.json({
      success: true,
      count: results.length,
      items: results,
    });
  }),
);

export default router;
