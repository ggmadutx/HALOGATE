import crypto from "crypto";
import { db } from "../db";
import { merkleTrees, merkleProofs, anchoringCertificates } from "@shared/schema";
import { merkleTreeService } from "../services/merkleTreeService";
import { logger } from "../logger";
import { sql } from "drizzle-orm";

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function randomHex(bytes: number): string {
  return crypto.randomBytes(bytes).toString("hex");
}

const TREE_CONFIGS = [
  {
    type: "compliance_evidence",
    chain: "ethereum-sepolia",
    blockNumber: "6842391",
    anchoredAt: new Date("2026-02-15T09:30:00Z"),
    leaves: [
      { title: "GDPR Data Protection Policy v4.2", type: "policy" },
      { title: "Annual Privacy Impact Assessment 2026", type: "assessment" },
      { title: "SOC 2 Type II Audit Report Q1-2026", type: "audit_report" },
      { title: "Data Processing Agreement - CloudVault Inc", type: "agreement" },
      { title: "Employee Privacy Training Completion Records", type: "training" },
      { title: "Incident Response Plan v3.1", type: "procedure" },
    ],
  },
  {
    type: "audit_trail",
    chain: "ethereum-sepolia",
    blockNumber: "6843102",
    anchoredAt: new Date("2026-02-16T14:15:00Z"),
    leaves: [
      { title: "Access Control Review - January 2026", type: "review" },
      { title: "Vendor Risk Assessment - FinSecure Ltd", type: "assessment" },
      { title: "Change Management Log - Sprint 42", type: "log" },
      { title: "Penetration Test Report - External Network", type: "test_report" },
      { title: "Business Continuity Test Results", type: "test_report" },
    ],
  },
  {
    type: "policy_attestation",
    chain: "ethereum-sepolia",
    blockNumber: "6844217",
    anchoredAt: new Date("2026-02-17T08:45:00Z"),
    leaves: [
      { title: "Acceptable Use Policy - Board Approved", type: "policy" },
      { title: "Information Security Policy v5.0", type: "policy" },
      { title: "Data Retention Schedule - Updated Feb 2026", type: "schedule" },
      { title: "Third-Party Risk Management Framework", type: "framework" },
    ],
  },
  {
    type: "compliance_evidence",
    chain: "base-sepolia",
    blockNumber: "5928401",
    anchoredAt: new Date("2026-02-18T11:20:00Z"),
    leaves: [
      { title: "MiCA Compliance Self-Assessment", type: "assessment" },
      { title: "DORA ICT Risk Management Framework", type: "framework" },
      { title: "Cross-Border Data Transfer Impact Assessment", type: "assessment" },
    ],
  },
  {
    type: "audit_trail",
    chain: "ethereum-sepolia",
    blockNumber: "6845890",
    anchoredAt: new Date("2026-02-19T16:00:00Z"),
    leaves: [
      { title: "ISO 27001 Internal Audit Findings", type: "audit_report" },
      { title: "NIST CSF Gap Analysis - February 2026", type: "assessment" },
      { title: "Cryptographic Key Rotation Log", type: "log" },
      { title: "Cloud Infrastructure Security Scan Results", type: "test_report" },
      { title: "DSAR Processing Compliance Report", type: "report" },
      { title: "Privacy by Design Review - Product Launch", type: "review" },
      { title: "Board Risk Committee Minutes Q1-2026", type: "minutes" },
    ],
  },
];

const EXPLORER_URLS: Record<string, string> = {
  "ethereum-sepolia": "https://sepolia.etherscan.io/tx/",
  "base-sepolia": "https://sepolia.basescan.org/tx/",
};

export async function seedVerificationData(): Promise<void> {
  try {
    const [existing] = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
    if (Number(existing?.count || 0) > 0) {
      logger.info("[VerificationSeed] Verification data already exists, skipping");
      return;
    }

    logger.info(
      "[VerificationSeed] Seeding verification data with mathematically valid Merkle trees...",
    );

    for (const config of TREE_CONFIGS) {
      const txHash = "0x" + randomHex(32);
      const explorerBase = EXPLORER_URLS[config.chain] || EXPLORER_URLS["ethereum-sepolia"];
      const explorerUrl = explorerBase + txHash;

      const leaves = config.leaves.map((leaf) => ({
        hash: sha256(
          `${config.type}:${leaf.title}:${leaf.type}:${config.anchoredAt.toISOString()}`,
        ),
        title: leaf.title,
        type: leaf.type,
      }));

      const treeResult = merkleTreeService.buildTree(leaves);

      const treeId = await merkleTreeService.persistTree({
        orgId: "1",
        treeType: config.type,
        merkleRoot: treeResult.root,
        leafCount: leaves.length,
        treeDepth: treeResult.depth,
        hashAlgorithm: "sha256",
        chain: config.chain,
        transactionHash: txHash,
        blockNumber: config.blockNumber,
        explorerUrl,
        anchoredAt: config.anchoredAt,
      });

      const leafHashes = leaves.map((l) => l.hash);
      const proofIds = await merkleTreeService.persistProofs(treeId, leaves, leafHashes);

      const certLeafIndex = 0;
      const certProofId = proofIds[certLeafIndex];
      if (certProofId) {
        const certId = `HG-CERT-${randomHex(4).toUpperCase()}`;
        const proofPath = merkleTreeService.generateProof(certLeafIndex, leafHashes);

        await db.insert(anchoringCertificates).values({
          certificateId: certId,
          treeId,
          proofId: certProofId,
          orgId: "1",
          documentHash: leaves[certLeafIndex].hash,
          documentTitle: leaves[certLeafIndex].title,
          merkleRoot: treeResult.root,
          proofPath,
          chain: config.chain,
          transactionHash: txHash,
          blockNumber: config.blockNumber,
          explorerUrl,
          hashAlgorithm: "sha256",
          anchoredAt: config.anchoredAt,
          verificationUrl: null,
        });

        logger.info(`[VerificationSeed] Generated certificate ${certId} for tree ${treeId}`);
      }
    }

    const [treeCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
    const [proofCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleProofs);
    const [certCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(anchoringCertificates);

    logger.info(
      `[VerificationSeed] Complete: ${treeCount?.count} trees, ${proofCount?.count} proofs, ${certCount?.count} certificates`,
    );
  } catch (error: any) {
    logger.error("[VerificationSeed] Error seeding verification data:", error.message);
  }
}
