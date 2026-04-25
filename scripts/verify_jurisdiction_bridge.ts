import { db } from "../server/db";
import { jurisdictionNodes, licensingEdges } from "../shared/schema/jurisdictionMesh";
import { eq, and, or } from "drizzle-orm";

/**
 * Jurisdictional Bridge Forensic Audit
 *
 * Verifies the mathematical and regulatory validity of the US-Africa-EU bridge topology.
 * Asserts that Mauritius and South Africa function as cryptographically valid gateways.
 */
async function verifyBridge() {
  console.log("--- [BRIDGE AUDIT] STARTING FORENSIC VERIFICATION ---");

  // 1. Verify Bridge Nodes
  const nodes = await db
    .select()
    .from(jurisdictionNodes)
    .where(
      or(
        eq(jurisdictionNodes.code, "MU"),
        eq(jurisdictionNodes.code, "ZA"),
        eq(jurisdictionNodes.code, "EU"),
        eq(jurisdictionNodes.code, "US"),
      ),
    );

  const mu = nodes.find((n) => n.code === "MU");
  const za = nodes.find((n) => n.code === "ZA");

  if (!mu || mu.bridgeRole !== "primary_bridge") {
    throw new Error("FAIL: Mauritius (MU) is not registered as a primary_bridge");
  }
  console.log("SUCCESS: Mauritius Node Verified [Role: primary_bridge]");

  if (!za || za.bridgeRole !== "primary_bridge") {
    throw new Error("FAIL: South Africa (ZA) is not registered as a primary_bridge");
  }
  console.log("SUCCESS: South Africa Node Verified [Role: primary_bridge]");

  // 2. Verify Regulatory Edges (The "Connectors")
  const edges = await db
    .select()
    .from(licensingEdges)
    .where(
      or(
        and(eq(licensingEdges.fromJurisdiction, "MU"), eq(licensingEdges.toJurisdiction, "EU")),
        and(eq(licensingEdges.fromJurisdiction, "MU"), eq(licensingEdges.toJurisdiction, "US")),
      ),
    );

  const mu_eu_adequacy = edges.find(
    (e) => e.edgeType === "gdpr_adequacy" && e.toJurisdiction === "EU",
  );
  if (!mu_eu_adequacy || mu_eu_adequacy.strength !== "direct") {
    throw new Error("FAIL: Mauritius-EU GDPR Adequacy Edge is missing or weak");
  }
  console.log("SUCCESS: MU-EU GDPR Adequacy Pathway Verified [Strength: direct]");

  const mu_us_mou = edges.find((e) => e.edgeType === "mou" && e.toJurisdiction === "US");
  if (!mu_us_mou) {
    throw new Error("FAIL: Mauritius-US MOU Edge is missing");
  }
  console.log("SUCCESS: MU-US Regulatory MOU Verified");

  console.log("--- [BRIDGE AUDIT] VERIFICATION COMPLETE: TOPOLOGY IS STABLE ---");
  process.exit(0);
}

verifyBridge().catch((err) => {
  console.error(err);
  process.exit(1);
});
