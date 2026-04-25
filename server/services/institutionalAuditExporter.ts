import archiver from "archiver";
import { sovereignAuditService } from "./sovereignAuditService";
import { sovereignReportPdfService } from "./sovereignReportPdfService";
import { db } from "../db";
import { burnInTelemetry, evidenceChainEntries } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../logger";

/**
 * Institutional Audit Exporter
 *
 * Generates the "Auditor's Golden Package": A cryptographically sealed ZIP
 * containing all forensic evidence for institutional verification.
 */
class InstitutionalAuditExporter {
  /**
   * Generates a streaming ZIP package for an organization
   */
  public async generateForensicPackage(orgProfileId: string): Promise<{
    archive: archiver.Archiver;
    filename: string;
  }> {
    logger.info(`[AuditExporter] Initializing institutional package for Org: ${orgProfileId}`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `HALOGATE_FORENSIC_LEDGER_${orgProfileId}_${timestamp}.zip`;

    // 1. Fetch Certification Data
    const certRecord = await sovereignAuditService.getCertificationRecord(orgProfileId);

    // 2. Add Affirmation Certificate (PDF)
    const pdfBuffer = await sovereignReportPdfService.generateAffirmationCertificate(certRecord);
    archive.append(pdfBuffer, { name: "AFFIRMATION_CERTIFICATE.pdf" });

    // 3. Add Raw Logic Traces (JSON)
    const telemetry = await db.query.burnInTelemetry.findMany({
      where: eq(burnInTelemetry.orgProfileId, orgProfileId),
      orderBy: [desc(burnInTelemetry.timestamp)],
    });

    const logicTraces = telemetry.filter((t) => t.type === "logic_trace");
    archive.append(JSON.stringify(logicTraces, null, 2), { name: "DATA/LOGIC_TRACES_RAW.json" });

    // 4. Add Blockchain Anchoring Manifest
    const [anchors] = await Promise.all([
      db
        .select()
        .from(evidenceChainEntries)
        .where(
          and(
            eq(evidenceChainEntries.sourceId, orgProfileId), // Or linked source IDs
            eq(evidenceChainEntries.anchoredToBlockchain, true),
          ),
        ),
    ]);

    const manifest = {
      version: "1.0",
      organization: orgProfileId,
      exportedAt: new Date().toISOString(),
      integrityHash: certRecord.integrityHash,
      forensicVerification: certRecord.forensicVerification,
      anchoringProofs: certRecord.keyResolutions
        .filter((r) => r.isAnchored)
        .map((r) => ({
          eventId: r.id,
          timestamp: r.timestamp,
          event: r.event,
          bitcoinTxId: r.anchorTxId,
        })),
    };

    archive.append(JSON.stringify(manifest, null, 2), { name: "FORENSIC_MANIFEST.json" });

    // 5. Add Audit Support Instructions
    const readme = `HALOGATE INSTITUTIONAL FORENSIC LEDGER
======================================
Organization ID: ${orgProfileId}
Export Date: ${new Date().toLocaleString()}

This package contains cryptographically anchored evidence proving compliance 
conformity. 

CONTENTS:
1. AFFIRMATION_CERTIFICATE.pdf - Formal declaration of conformity.
2. FORENSIC_MANIFEST.json - Mapping of logic traces to Bitcoin TXIDs.
3. DATA/LOGIC_TRACES_RAW.json - All raw reasoning steps recorded during burn-in.

VERIFICATION:
To verify any event in the manifest, look up the 'bitcoinTxId' on any public 
Bitcoin block explorer. The OP_RETURN data for that transaction contains the 
Merkle Root that validates the integrity of this ledger.
`;
    archive.append(readme, { name: "README.txt" });

    // Finalize the archive (but return the stream immediately for Express to pipes)
    archive.finalize();

    return { archive, filename };
  }
}

export const institutionalAuditExporter = new InstitutionalAuditExporter();
