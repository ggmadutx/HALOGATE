import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { db } from '../db';
import { merkleTrees, merkleProofs, anchoringCertificates, chainEvidence, bitcoinAnchors, evidenceVerificationPackages } from '@shared/schema';
import { eq, sql, desc, and } from 'drizzle-orm';
import { merkleTreeService } from '../services/merkleTreeService';
import { bitcoinAnchoringService } from '../services/bitcoinAnchoringService';
import { logger } from '../logger';
import { asyncHandler } from "../asyncHandler";

const router = Router();

// ─── Rate limiting (in-memory, resets on restart) ────────────────────────────
// Keyed by IP. Each entry: { count, windowStart }
const rateLimitStore = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function verifyRateLimit(req: Request, res: Response, next: () => void): void {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
    next();
    return;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
    return;
  }

  entry.count++;
  next();
}

// Prune stale entries every hour to prevent unbounded memory growth
setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [ip, entry] of rateLimitStore) {
    if (entry.windowStart < cutoff) rateLimitStore.delete(ip);
  }
}, 60 * 60 * 1000);

const SIGNING_KEY = process.env.FILE_ENCRYPTION_KEY
  ? crypto.createHash('sha256')
      .update('certificate-signing:' + process.env.FILE_ENCRYPTION_KEY)
      .digest()
  : null;

const EXPLORER_URLS: Record<string, string> = {
  'bitcoin': 'https://mempool.space/tx/',
  'ethereum-sepolia': 'https://sepolia.etherscan.io/tx/',
  'base-sepolia': 'https://sepolia.basescan.org/tx/',
};

router.get('/verify/:certificateId', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { certificateId } = req.params;
    const [certificate] = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.certificateId, certificateId));

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    const anchoredOnChain = !!certificate.transactionHash;

    // Recompute HMAC to verify certificate integrity when signing key is available
    let signatureValid: boolean | null = null;
    if (SIGNING_KEY && certificate.signature) {
      const canonicalPayload = JSON.stringify({
        certificateId: certificate.certificateId,
        documentHash: certificate.documentHash,
        merkleRoot: certificate.merkleRoot,
        chain: certificate.chain,
        transactionHash: certificate.transactionHash,
        blockNumber: certificate.blockNumber,
        anchoredAt: certificate.anchoredAt instanceof Date ? certificate.anchoredAt.toISOString() : certificate.anchoredAt,
      });
      const hmac = crypto.createHmac('sha256', SIGNING_KEY);
      hmac.update(canonicalPayload);
      signatureValid = certificate.signature === hmac.digest('hex');
    }

    // isValid: anchored on-chain AND signature intact (if verifiable)
    const isValid = anchoredOnChain && (signatureValid === null || signatureValid === true);

    res.json({
      certificateId: certificate.certificateId,
      isValid,
      anchoredOnChain,
      signatureValid,
      issuedAt: certificate.anchoredAt,
      expiresAt: certificate.expiresAt || null,
      documentHash: certificate.documentHash,
      blockchainTxHash: certificate.transactionHash,
      chain: certificate.chain,
      blockNumber: certificate.blockNumber,
      merkleRoot: certificate.merkleRoot,
      signatureAlgorithm: certificate.signatureAlgorithm || null,
      verificationUrl: certificate.verificationUrl || null,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error looking up certificate:', error.message);
    res.status(500).json({ error: 'Failed to look up certificate' });
  }
});

router.get('/verify/signature/:certificateId', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { certificateId } = req.params;
    const [certificate] = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.certificateId, certificateId));

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    if (!SIGNING_KEY) {
      return res.json({
        valid: false,
        certificateId: certificate.certificateId,
        signatureAlgorithm: certificate.signatureAlgorithm || null,
        signingKeyId: certificate.signingKeyId || null,
        reason: 'Signing key not available for verification',
      });
    }

    const canonicalPayload = JSON.stringify({
      certificateId: certificate.certificateId,
      documentHash: certificate.documentHash,
      merkleRoot: certificate.merkleRoot,
      chain: certificate.chain,
      transactionHash: certificate.transactionHash,
      blockNumber: certificate.blockNumber,
      anchoredAt: certificate.anchoredAt instanceof Date ? certificate.anchoredAt.toISOString() : certificate.anchoredAt,
    });
    const hmac = crypto.createHmac('sha256', SIGNING_KEY);
    hmac.update(canonicalPayload);
    const recomputedSignature = hmac.digest('hex');

    const valid = certificate.signature === recomputedSignature;

    res.json({
      valid,
      certificateId: certificate.certificateId,
      signatureAlgorithm: certificate.signatureAlgorithm || null,
      signingKeyId: certificate.signingKeyId || null,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error verifying signature:', error.message);
    res.status(500).json({ error: 'Failed to verify signature' });
  }
});

router.get('/verify/hash/:documentHash', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { documentHash } = req.params;
    const normalizedHash = documentHash.startsWith('0x') ? documentHash.slice(2) : documentHash;

    const certificates = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.documentHash, normalizedHash));

    if (certificates.length === 0) {
      const withPrefix = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.documentHash, '0x' + normalizedHash));

      if (withPrefix.length === 0) {
        return res.status(404).json({ error: 'No certificates found for this document hash', documentHash });
      }
      return res.json({ certificates: withPrefix, count: withPrefix.length });
    }

    res.json({ certificates, count: certificates.length });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error looking up by document hash:', error.message);
    res.status(500).json({ error: 'Failed to look up by document hash' });
  }
});

router.get('/verify/tx/:transactionHash', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { transactionHash } = req.params;

    const certificates = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.transactionHash, transactionHash));

    if (certificates.length === 0) {
      const trees = await db
        .select()
        .from(merkleTrees)
        .where(eq(merkleTrees.transactionHash, transactionHash));

      if (trees.length === 0) {
        return res.status(404).json({ error: 'No records found for this transaction hash', transactionHash });
      }

      return res.json({ trees, certificates: [], count: trees.length });
    }

    res.json({ certificates, count: certificates.length });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error looking up by tx hash:', error.message);
    res.status(500).json({ error: 'Failed to look up by transaction hash' });
  }
});

router.get('/search', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || '').trim();

    if (!query) {
      return res.status(400).json({ error: 'Missing search query parameter "q"' });
    }

    if (query.startsWith('HG-CERT-')) {
      const [certificate] = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.certificateId, query));

      if (certificate) {
        return res.json({ type: 'certificate', result: certificate });
      }
    }

    if (query.startsWith('0x') && query.length === 66) {
      const certs = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.transactionHash, query));

      if (certs.length > 0) {
        return res.json({ type: 'transaction', results: certs });
      }
    }

    const normalizedHash = query.startsWith('0x') ? query.slice(2) : query;
    const hashCerts = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.documentHash, normalizedHash));

    if (hashCerts.length > 0) {
      return res.json({ type: 'document_hash', results: hashCerts });
    }

    const hashCerts2 = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.documentHash, '0x' + normalizedHash));

    if (hashCerts2.length > 0) {
      return res.json({ type: 'document_hash', results: hashCerts2 });
    }

    return res.status(404).json({ error: 'No matching records found', query });
  } catch (error: any) {
    logger.error('[VerificationAPI] Search error:', error.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

router.post('/verify/proof', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { documentHash, proofPath, merkleRoot } = req.body;

    if (!documentHash || !proofPath || !merkleRoot) {
      return res.status(400).json({ error: 'Missing required fields: documentHash, proofPath, merkleRoot' });
    }

    const valid = merkleTreeService.verifyProof(documentHash, proofPath, merkleRoot);

    res.json({ valid, documentHash, merkleRoot });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error verifying proof:', error.message);
    res.status(500).json({ error: 'Failed to verify proof' });
  }
});

router.get('/trees', asyncHandler(async (req: Request, res: Response) => {
  try {
    const typeFilter = req.query.type as string | undefined;

    let query = db
      .select({
        id: merkleTrees.id,
        treeType: merkleTrees.treeType,
        merkleRoot: merkleTrees.merkleRoot,
        leafCount: merkleTrees.leafCount,
        chain: merkleTrees.chain,
        anchoredAt: merkleTrees.anchoredAt,
      })
      .from(merkleTrees);

    let trees;
    if (typeFilter) {
      trees = await query.where(eq(merkleTrees.treeType, typeFilter));
    } else {
      trees = await query;
    }

    res.json(trees);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching trees:', error.message);
    res.status(500).json({ error: 'Failed to fetch merkle trees' });
  }
}));

router.get('/trees/:treeId', asyncHandler(async (req: Request, res: Response) => {
  try {
    const treeId = parseInt(req.params.treeId, 10);
    if (isNaN(treeId)) {
      return res.status(400).json({ error: 'Invalid tree ID' });
    }

    const [tree] = await db.select().from(merkleTrees).where(eq(merkleTrees.id, treeId));
    if (!tree) {
      return res.status(404).json({ error: 'Tree not found' });
    }

    const proofs = await db.select().from(merkleProofs).where(eq(merkleProofs.treeId, treeId));

    res.json({ ...tree, proofs });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching tree details:', error.message);
    res.status(500).json({ error: 'Failed to fetch tree details' });
  }
}));

router.get('/trees/:treeId/proofs/:leafIndex', asyncHandler(async (req: Request, res: Response) => {
  try {
    const treeId = parseInt(req.params.treeId, 10);
    const leafIndex = parseInt(req.params.leafIndex, 10);

    if (isNaN(treeId) || isNaN(leafIndex)) {
      return res.status(400).json({ error: 'Invalid tree ID or leaf index' });
    }

    const [proof] = await db
      .select()
      .from(merkleProofs)
      .where(and(eq(merkleProofs.treeId, treeId), eq(merkleProofs.leafIndex, leafIndex)));

    if (!proof) {
      return res.status(404).json({ error: 'Proof not found' });
    }

    res.json(proof);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching proof:', error.message);
    res.status(500).json({ error: 'Failed to fetch proof' });
  }
}));

router.get('/certificates', asyncHandler(async (req: Request, res: Response) => {
  try {
    const treeIdFilter = req.query.treeId as string | undefined;

    let certificates;
    if (treeIdFilter) {
      const treeId = parseInt(treeIdFilter, 10);
      if (isNaN(treeId)) {
        return res.status(400).json({ error: 'Invalid treeId filter' });
      }
      certificates = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.treeId, treeId));
    } else {
      certificates = await db.select().from(anchoringCertificates);
    }

    res.json(certificates);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching certificates:', error.message);
    res.status(500).json({ error: 'Failed to fetch certificates' });
  }
}));

router.post('/certificates/generate', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { proofId } = req.body;

    if (!proofId || typeof proofId !== 'number') {
      return res.status(400).json({ error: 'Missing or invalid proofId' });
    }

    const certificateId = await merkleTreeService.generateCertificate(proofId);

    if (!certificateId) {
      return res.status(404).json({ error: 'Proof or tree not found for the given proofId' });
    }

    const [certificate] = await db
      .select()
      .from(anchoringCertificates)
      .where(eq(anchoringCertificates.id, certificateId));

    res.json(certificate);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error generating certificate:', error.message);
    res.status(500).json({ error: 'Failed to generate certificate' });
  }
}));

router.get('/anchors', asyncHandler(async (_req: Request, res: Response) => {
  try {
    const result = await db.execute(sql`SELECT * FROM audit_trail_anchors ORDER BY id`);
    const rows = (result.rows || result) as any[];

    const anchors = (rows || []).map((anchor: any) => {
      const chain = anchor.chain || 'ethereum-sepolia';
      const explorerBase = EXPLORER_URLS[chain] || EXPLORER_URLS['ethereum-sepolia'];
      const explorerUrl = anchor.transaction_hash ? explorerBase + anchor.transaction_hash : null;
      return { ...anchor, explorer_url: explorerUrl };
    });

    res.json(anchors);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching anchors:', error.message);
    res.status(500).json({ error: 'Failed to fetch anchors' });
  }
}));

router.get('/stats', asyncHandler(async (_req: Request, res: Response) => {
  try {
    const [treeCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
    const [proofCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleProofs);
    const [certCount] = await db.select({ count: sql<number>`count(*)` }).from(anchoringCertificates);

    let anchorCount = 0;
    try {
      const anchorResult = await db.execute(sql`SELECT count(*) as count FROM audit_trail_anchors`);
      const anchorRows = (anchorResult.rows || anchorResult) as any[];
      anchorCount = Number(anchorRows[0]?.count || 0);
    } catch {
      anchorCount = 0;
    }

    res.json({
      totalTrees: Number(treeCount?.count || 0),
      totalProofs: Number(proofCount?.count || 0),
      totalCertificates: Number(certCount?.count || 0),
      totalAnchors: anchorCount,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching stats:', error.message);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}));

router.post('/verify/recompute', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { certificateId, documentHash } = req.body;

    if (!certificateId && !documentHash) {
      return res.status(400).json({ error: 'Provide either certificateId or documentHash' });
    }

    let certificate: any = null;

    if (certificateId) {
      const [cert] = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.certificateId, certificateId));
      certificate = cert;
    } else if (documentHash) {
      const normalizedHash = documentHash.startsWith('0x') ? documentHash.slice(2) : documentHash;
      const [cert] = await db
        .select()
        .from(anchoringCertificates)
        .where(eq(anchoringCertificates.documentHash, normalizedHash));
      certificate = cert;
    }

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found', certificateId, documentHash });
    }

    const evidenceRecords = await db
      .select()
      .from(chainEvidence)
      .where(eq(chainEvidence.dataHash, certificate.documentHash));

    let recomputedHash: string | null = null;
    let sourceDataFound = false;

    if (evidenceRecords.length > 0) {
      const evidenceRecord = evidenceRecords[0];
      if (evidenceRecord.rawPayload) {
        sourceDataFound = true;
        const payloadString = JSON.stringify(evidenceRecord.rawPayload, Object.keys(evidenceRecord.rawPayload).sort());
        recomputedHash = crypto.createHash('sha256').update(payloadString).digest('hex');
      }
    }

    if (!sourceDataFound) {
      const storedHash = certificate.documentHash;
      const merkleRootRecomputed = crypto.createHash('sha256').update(storedHash).digest('hex');
      const merkleRootMatches = merkleRootRecomputed === certificate.merkleRoot;

      return res.json({
        certificateId: certificate.certificateId,
        storedDocumentHash: storedHash,
        storedMerkleRoot: certificate.merkleRoot,
        merkleRootRecomputed,
        merkleRootIntegrity: merkleRootMatches ? 'verified' : 'mismatch',
        sourceDataAvailable: false,
        isSimulated: certificate.verificationUrl === 'SIMULATION_MODE:not_anchored_on_chain',
        message: merkleRootMatches
          ? 'Merkle root integrity verified - hash correctly derives to stored merkle root'
          : 'Merkle root mismatch - stored hash does not derive to expected merkle root',
      });
    }

    const hashMatches = recomputedHash === certificate.documentHash;

    const merkleRootRecomputed = crypto.createHash('sha256').update(certificate.documentHash).digest('hex');
    const merkleRootMatches = merkleRootRecomputed === certificate.merkleRoot;

    res.json({
      certificateId: certificate.certificateId,
      storedDocumentHash: certificate.documentHash,
      recomputedHash,
      hashIntegrity: hashMatches ? 'verified' : 'tampered',
      storedMerkleRoot: certificate.merkleRoot,
      merkleRootRecomputed,
      merkleRootIntegrity: merkleRootMatches ? 'verified' : 'mismatch',
      sourceDataAvailable: true,
      isSimulated: certificate.verificationUrl === 'SIMULATION_MODE:not_anchored_on_chain',
      message: hashMatches
        ? 'Integrity verified - recomputed hash matches stored hash'
        : 'INTEGRITY FAILURE - recomputed hash does not match stored hash, evidence may be tampered',
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error recomputing hash:', error.message);
    res.status(500).json({ error: 'Failed to verify hash integrity' });
  }
});

router.get('/chain/integrity/:orgId', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { orgId } = req.params;

    const records = await db
      .select()
      .from(chainEvidence)
      .where(eq(chainEvidence.orgProfileId, orgId))
      .orderBy(chainEvidence.createdAt);

    if (records.length === 0) {
      return res.status(404).json({ error: 'No chain evidence found for this organization' });
    }

    let chainValid = true;
    const chainLinks: Array<{
      id: string;
      dataHash: string;
      previousHash: string | null;
      expectedPreviousHash: string | null;
      linkValid: boolean;
    }> = [];

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const expectedPreviousHash = i === 0 ? null : records[i - 1].dataHash;
      const linkValid = record.previousHash === expectedPreviousHash;

      if (!linkValid) chainValid = false;

      chainLinks.push({
        id: record.id,
        dataHash: record.dataHash,
        previousHash: record.previousHash,
        expectedPreviousHash,
        linkValid,
      });
    }

    res.json({
      orgId,
      totalRecords: records.length,
      chainIntegrity: chainValid ? 'valid' : 'broken',
      chainLinks,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error checking chain integrity:', error.message);
    res.status(500).json({ error: 'Failed to verify chain integrity' });
  }
}));

router.post('/seed', asyncHandler(async (_req: Request, res: Response) => {
  try {
    await merkleTreeService.seedFromExistingAnchors();
    const [treeCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleTrees);
    const [proofCount] = await db.select({ count: sql<number>`count(*)` }).from(merkleProofs);
    res.json({
      message: 'Seeding complete',
      trees: Number(treeCount?.count || 0),
      proofs: Number(proofCount?.count || 0),
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error seeding:', error.message);
    res.status(500).json({ error: 'Failed to seed: ' + error.message });
  }
}));

// ─── Bitcoin Anchoring Public Endpoints (T003) ─────────────────────────────

router.get('/bitcoin/anchors', verifyRateLimit, async (_req: Request, res: Response) => {
  try {
    const anchors = await bitcoinAnchoringService.getAnchorHistory(undefined, 25);
    res.json({ anchors });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching Bitcoin anchors:', error.message);
    res.status(500).json({ error: 'Failed to fetch Bitcoin anchors' });
  }
});

router.get('/bitcoin/anchors/:txId', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { txId } = req.params;
    const [anchor] = await db.select().from(bitcoinAnchors)
      .where(eq(bitcoinAnchors.bitcoinTxId, txId))
      .limit(1);

    if (!anchor) {
      return res.status(404).json({ error: 'Anchor not found' });
    }

    res.json({
      ...anchor,
      explorerUrl: `https://mempool.space/tx/${anchor.bitcoinTxId}`,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching Bitcoin anchor by txId:', error.message);
    res.status(500).json({ error: 'Failed to fetch Bitcoin anchor' });
  }
});

router.post('/bitcoin/verify-package', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { package: pkg } = req.body;
    if (!pkg || !pkg.documentHash || !pkg.tenantProof) {
      return res.status(400).json({ error: 'Invalid verification package format' });
    }

    const result = bitcoinAnchoringService.verifyPackageIndependently(pkg);
    res.json({
      valid: result.valid,
      steps: result.steps,
      verifiedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error verifying package:', error.message);
    res.status(500).json({ error: 'Failed to verify package' });
  }
});

router.get('/bitcoin/stats', verifyRateLimit, async (_req: Request, res: Response) => {
  try {
    const status = await bitcoinAnchoringService.getAnchorStatus();
    const [totalEvidence] = await db.select({ count: sql<number>`count(*)` }).from(evidenceVerificationPackages);
    const [totalAnchors] = await db.select({ count: sql<number>`count(*)` }).from(bitcoinAnchors).where(eq(bitcoinAnchors.status, 'confirmed'));

    res.json({
      totalAnchors: Number(totalAnchors?.count || 0),
      totalEvidenceItems: Number(totalEvidence?.count || 0),
      lastAnchor: status.lastAnchor,
      nextScheduled: status.nextScheduled,
      pendingCount: status.pendingCount,
    });
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching Bitcoin stats:', error.message);
    res.status(500).json({ error: 'Failed to fetch Bitcoin stats' });
  }
});

router.get('/bitcoin/certificate/:certificateId', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { certificateId } = req.params;
    const pkg = await bitcoinAnchoringService.getPackageByCertificateId(certificateId);

    if (!pkg) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(pkg);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching certificate:', error.message);
    res.status(500).json({ error: 'Failed to fetch certificate' });
  }
});

// ─── W3C Verifiable Credential export ────────────────────────────────────────

/**
 * GET /api/public/verification/vc/:certificateId
 *
 * Returns a W3C Verifiable Credential (JSON-LD) for the given evidence
 * verification package. The credential is unsigned (proof-of-concept without
 * a DID key); production deployments should attach a linked-data proof using
 * the operator's DID and a signing key from AWS KMS.
 *
 * Spec: https://www.w3.org/TR/vc-data-model/
 */
router.get('/vc/:certificateId', verifyRateLimit, async (req: Request, res: Response) => {
  try {
    const { certificateId } = req.params;
    const pkg = await bitcoinAnchoringService.getPackageByCertificateId(certificateId);

    if (!pkg) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    const packageJson = pkg.packageJson as any;

    // Build W3C VC 1.1 document
    const vc = {
      '@context': [
        'https://www.w3.org/2018/credentials/v1',
        'https://w3id.org/security/suites/ed25519-2020/v1',
      ],
      type: ['VerifiableCredential', 'ComplianceEvidenceCredential'],
      id: `urn:halogate:certificate:${certificateId}`,
      issuer: 'did:web:halogate.io',
      issuanceDate: packageJson.generatedAt || new Date().toISOString(),
      credentialSubject: {
        id: `urn:halogate:org:${pkg.orgId}`,
        type: 'ComplianceEvidenceRecord',
        certificateId,
        documentHash: pkg.documentHash,
        documentTitle: pkg.documentTitle || null,
        documentType: pkg.documentType || null,
        platform: 'Halogate',
        signingMode: packageJson.signingMode || 'simulation',
        isSimulated: pkg.isSimulated,
        merkleProof: {
          tenantMerkleRoot: pkg.tenantMerkleRoot,
          metaMerkleRoot: pkg.metaMerkleRoot || null,
        },
        bitcoinAnchor: packageJson.bitcoinAnchor
          ? {
              txId: packageJson.bitcoinAnchor.txId,
              blockHeight: packageJson.bitcoinAnchor.blockHeight,
              blockHash: packageJson.bitcoinAnchor.blockHash,
              blockTimestamp: packageJson.bitcoinAnchor.blockTimestamp,
              confirmations: packageJson.bitcoinAnchor.confirmations,
              explorerUrl: packageJson.bitcoinAnchor.explorerUrl,
            }
          : null,
        verificationStatus: pkg.verificationStatus,
        verificationInstructions: packageJson.verificationInstructions || null,
      },
      // proof section is intentionally omitted — add a linked-data proof
      // (e.g. Ed25519Signature2020) in production via a DID + KMS signing step
    };

    res.setHeader('Content-Type', 'application/ld+json');
    res.json(vc);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error generating VC:', error.message);
    res.status(500).json({ error: 'Failed to generate Verifiable Credential' });
  }
});

router.get('/regulatory-impact', verifyRateLimit, async (_req: Request, res: Response) => {
  try {
    const { regulatoryImpactAnalysis, regulatoryUpdates } = await import('@shared/schema');
    
    const analyses = await db
      .select({
        id: regulatoryImpactAnalysis.id,
        updateId: regulatoryImpactAnalysis.updateId,
        riskAssessment: regulatoryImpactAnalysis.riskAssessment,
        actionRequired: regulatoryImpactAnalysis.actionRequired,
        actionDescription: regulatoryImpactAnalysis.actionDescription,
        status: regulatoryImpactAnalysis.status,
        createdAt: regulatoryImpactAnalysis.createdAt,
        updateTitle: regulatoryUpdates.title,
        regulation: regulatoryUpdates.regulation,
        impactLevel: regulatoryUpdates.impactLevel,
        publishedDate: regulatoryUpdates.publishedDate
      })
      .from(regulatoryImpactAnalysis)
      .leftJoin(regulatoryUpdates, eq(regulatoryImpactAnalysis.updateId, regulatoryUpdates.id))
      .orderBy(desc(regulatoryImpactAnalysis.createdAt))
      .limit(10);

    res.json(analyses);
  } catch (error: any) {
    logger.error('[VerificationAPI] Error fetching regulatory impact:', error.message);
    res.status(500).json({ error: 'Failed to fetch regulatory impact data' });
  }
});

export default router;
