/**
 * Phase 4 Audit Certification Integration Tests
 *
 * Tests the complete audit certification system including:
 * 1. Evidence Chain Integrity - hash chain verification, anchoring
 * 2. Effectiveness Rollups - summary, locking, lock enforcement
 * 3. Auditor Evidence Requests - SLA tracking, overdue detection
 * 4. Multi-tenant Isolation - orgProfileId enforcement
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { db } from '../../db';
import { eq, and } from 'drizzle-orm';
import {
  evidenceChainEntries,
  evidenceIntegrityVerifications,
  controlEffectivenessRollups,
  auditorEvidenceRequests,
  auditorEvidenceResponses,
} from '@shared/schema-audit-phase4';
import { createTestApp, mockUser } from '../helpers/testApp';
import type { Express } from 'express';

const TEST_ORG_ID = mockUser.orgProfileId;
const OTHER_ORG_ID = 'other-org-isolation-test';
const TEST_CHAIN_ID = 'TEST-CHAIN-PHASE4';
const AUTH_HEADER = { 'x-test-auth': 'enabled', 'x-csrf-token': 'test-csrf-token-for-integration-tests' };

describe('Phase 4 Audit Certification - Integration Tests', () => {
  let app: Express;
  const createdEntryIds: number[] = [];
  const createdRollupIds: string[] = [];
  const createdRequestIds: string[] = [];

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await createTestApp();

    await cleanupTestData();
    await seedTestData();
  }, 30000);

  afterAll(async () => {
    await cleanupTestData();
  }, 15000);

  async function cleanupTestData() {
    await db.delete(auditorEvidenceResponses).where(eq(auditorEvidenceResponses.orgProfileId, TEST_ORG_ID));
    await db.delete(auditorEvidenceResponses).where(eq(auditorEvidenceResponses.orgProfileId, OTHER_ORG_ID));
    await db.delete(auditorEvidenceRequests).where(eq(auditorEvidenceRequests.orgProfileId, TEST_ORG_ID));
    await db.delete(auditorEvidenceRequests).where(eq(auditorEvidenceRequests.orgProfileId, OTHER_ORG_ID));
    await db.delete(controlEffectivenessRollups).where(eq(controlEffectivenessRollups.orgProfileId, TEST_ORG_ID));
    await db.delete(controlEffectivenessRollups).where(eq(controlEffectivenessRollups.orgProfileId, OTHER_ORG_ID));
    await db.delete(evidenceIntegrityVerifications).where(eq(evidenceIntegrityVerifications.orgProfileId, TEST_ORG_ID));
    await db.delete(evidenceIntegrityVerifications).where(eq(evidenceIntegrityVerifications.orgProfileId, OTHER_ORG_ID));
    await db.delete(evidenceChainEntries).where(eq(evidenceChainEntries.orgProfileId, TEST_ORG_ID));
    await db.delete(evidenceChainEntries).where(eq(evidenceChainEntries.orgProfileId, OTHER_ORG_ID));
  }

  async function seedTestData() {
    let previousHash: string | null = null;
    for (let seq = 1; seq <= 5; seq++) {
      const contentHash = crypto.createHash('sha256').update(`test-content-${seq}`).digest('hex');
      const hashInput = (previousHash || '') + contentHash;
      const chainHash = crypto.createHash('sha256').update(hashInput).digest('hex');

      const [entry] = await db.insert(evidenceChainEntries).values({
        orgProfileId: TEST_ORG_ID,
        chainId: TEST_CHAIN_ID,
        sequenceNumber: seq,
        evidenceType: 'control_test',
        sourceId: `SRC-TEST-${seq}`,
        sourceTitle: `Test Evidence #${seq}`,
        contentHash,
        previousHash,
        chainHash,
        signedBy: 'test-user',
        anchoredToBlockchain: seq <= 2,
        blockchainTxHash: seq <= 2 ? '0x' + crypto.randomBytes(32).toString('hex') : null,
      }).returning();
      createdEntryIds.push(entry.id);
      previousHash = chainHash;
    }

    const [otherEntry] = await db.insert(evidenceChainEntries).values({
      orgProfileId: OTHER_ORG_ID,
      chainId: 'OTHER-ORG-CHAIN',
      sequenceNumber: 1,
      evidenceType: 'policy',
      sourceId: 'SRC-OTHER-1',
      sourceTitle: 'Other Org Evidence',
      contentHash: crypto.createHash('sha256').update('other-content').digest('hex'),
      previousHash: null,
      chainHash: crypto.createHash('sha256').update('other-chain').digest('hex'),
      signedBy: 'other-user',
    }).returning();

    const rollupId = `RLP-TEST-${crypto.randomBytes(4).toString('hex')}`;
    createdRollupIds.push(rollupId);
    await db.insert(controlEffectivenessRollups).values({
      orgProfileId: TEST_ORG_ID,
      rollupId,
      controlId: 'A.5.1',
      controlName: 'Information Security Policy',
      framework: 'ISO 27001',
      periodStart: new Date('2025-01-01'),
      periodEnd: new Date('2025-12-31'),
      totalTests: 10,
      passedTests: 9,
      failedTests: 1,
      effectivenessPercent: 90,
      operatingStatus: 'partially_effective',
    });

    const lockedRollupId = `RLP-LOCKED-${crypto.randomBytes(4).toString('hex')}`;
    createdRollupIds.push(lockedRollupId);
    await db.insert(controlEffectivenessRollups).values({
      orgProfileId: TEST_ORG_ID,
      rollupId: lockedRollupId,
      controlId: 'A.6.1',
      controlName: 'Organization of Information Security',
      framework: 'ISO 27001',
      periodStart: new Date('2025-01-01'),
      periodEnd: new Date('2025-12-31'),
      totalTests: 8,
      passedTests: 8,
      failedTests: 0,
      effectivenessPercent: 100,
      operatingStatus: 'effective',
      lockedAt: new Date(),
      lockedBy: 'admin@test.com',
    });

    const otherRollupId = `RLP-OTHER-${crypto.randomBytes(4).toString('hex')}`;
    await db.insert(controlEffectivenessRollups).values({
      orgProfileId: OTHER_ORG_ID,
      rollupId: otherRollupId,
      controlId: 'A.5.1',
      controlName: 'Other Org Control',
      framework: 'ISO 27001',
      periodStart: new Date('2025-01-01'),
      periodEnd: new Date('2025-12-31'),
      totalTests: 5,
      passedTests: 5,
      failedTests: 0,
      effectivenessPercent: 100,
      operatingStatus: 'effective',
    });

    const overdueRequestId = crypto.randomUUID();
    createdRequestIds.push(overdueRequestId);
    await db.insert(auditorEvidenceRequests).values({
      orgProfileId: TEST_ORG_ID,
      requestId: overdueRequestId,
      requestNumber: 'AER-TEST-001',
      requestedBy: 'auditor@test.com',
      isoClause: 'A.5.1',
      controlReference: 'ISP-001',
      title: 'Overdue Evidence Request',
      description: 'This request is past due',
      priority: 'high',
      status: 'open',
      dueDate: new Date('2024-01-01'),
      assignedTo: 'analyst@test.com',
      slaDays: 5,
    });

    const futureRequestId = crypto.randomUUID();
    createdRequestIds.push(futureRequestId);
    await db.insert(auditorEvidenceRequests).values({
      orgProfileId: TEST_ORG_ID,
      requestId: futureRequestId,
      requestNumber: 'AER-TEST-002',
      requestedBy: 'auditor@test.com',
      isoClause: 'A.6.1',
      controlReference: 'OIS-001',
      title: 'Future Evidence Request',
      description: 'This request is not yet due',
      priority: 'medium',
      status: 'open',
      dueDate: new Date('2030-12-31'),
      assignedTo: 'analyst@test.com',
      slaDays: 10,
    });

    const otherOrgRequestId = crypto.randomUUID();
    await db.insert(auditorEvidenceRequests).values({
      orgProfileId: OTHER_ORG_ID,
      requestId: otherOrgRequestId,
      requestNumber: 'AER-OTHER-001',
      requestedBy: 'other-auditor@test.com',
      title: 'Other Org Request',
      description: 'Should not be visible',
      priority: 'low',
      status: 'open',
      dueDate: new Date('2030-12-31'),
      slaDays: 5,
    });
  }

  // ============================================================================
  // Section 1: Evidence Chain Integrity Tests
  // ============================================================================

  describe('Evidence Chain Integrity', () => {
    it('GET /api/evidence-chain/stats - returns chain statistics', async () => {
      const res = await request(app)
        .get('/api/evidence-chain/stats')
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body).toHaveProperty('totalChains');
      expect(res.body).toHaveProperty('totalEntries');
      expect(res.body).toHaveProperty('verifiedChains');
      expect(res.body).toHaveProperty('anchoredEntries');
      expect(res.body.totalChains).toBeGreaterThanOrEqual(1);
      expect(res.body.totalEntries).toBeGreaterThanOrEqual(5);
      expect(res.body.anchoredEntries).toBeGreaterThanOrEqual(2);
    });

    it('GET /api/evidence-chain/:chainId - returns entries for a chain', async () => {
      const res = await request(app)
        .get(`/api/evidence-chain/${TEST_CHAIN_ID}`)
        .set(AUTH_HEADER)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(5);
      expect(res.body[0].chainId).toBe(TEST_CHAIN_ID);
      expect(res.body[0].sequenceNumber).toBe(1);
      expect(res.body[4].sequenceNumber).toBe(5);
    });

    it('hash chain integrity is maintained - previousHash links correctly', async () => {
      const res = await request(app)
        .get(`/api/evidence-chain/${TEST_CHAIN_ID}`)
        .set(AUTH_HEADER)
        .expect(200);

      const entries = res.body;
      expect(entries[0].previousHash).toBeNull();

      for (let i = 1; i < entries.length; i++) {
        expect(entries[i].previousHash).toBe(entries[i - 1].chainHash);

        const expectedHashInput = entries[i - 1].chainHash + entries[i].contentHash;
        const expectedChainHash = crypto.createHash('sha256').update(expectedHashInput).digest('hex');
        expect(entries[i].chainHash).toBe(expectedChainHash);
      }
    });

    it('POST /api/evidence-chain/:chainId/verify - runs verification and returns integrity result', async () => {
      const res = await request(app)
        .post(`/api/evidence-chain/${TEST_CHAIN_ID}/verify`)
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body).toHaveProperty('chainIntact');
      expect(res.body).toHaveProperty('entriesVerified');
      expect(res.body.chainIntact).toBe(true);
      expect(res.body.entriesVerified).toBe(5);
      expect(res.body.brokenAtSequence).toBeNull();
    });

    it('POST /api/evidence-chain/:entryId/anchor - anchors an entry with blockchain tx hash', async () => {
      const unanchoredEntryId = createdEntryIds[2];
      const res = await request(app)
        .post(`/api/evidence-chain/${unanchoredEntryId}/anchor`)
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body.anchoredToBlockchain).toBe(true);
      expect(res.body.blockchainTxHash).toBeTruthy();
      expect(res.body.blockchainTxHash).toMatch(/^0x[a-f0-9]{64}$/);
      expect(res.body.anchoredAt).toBeTruthy();
    });

    it('POST /api/evidence-chain/:chainId/verify - returns 404 for non-existent chain', async () => {
      await request(app)
        .post('/api/evidence-chain/NON-EXISTENT-CHAIN/verify')
        .set(AUTH_HEADER)
        .expect(404);
    });

    it('POST /api/evidence-chain/:entryId/anchor - returns 404 for non-existent entry', async () => {
      await request(app)
        .post('/api/evidence-chain/999999/anchor')
        .set(AUTH_HEADER)
        .expect(404);
    });
  });

  // ============================================================================
  // Section 2: Effectiveness Rollup Tests
  // ============================================================================

  describe('Effectiveness Rollups', () => {
    it('GET /api/effectiveness-rollups/summary - returns summary stats', async () => {
      const res = await request(app)
        .get('/api/effectiveness-rollups/summary')
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body).toHaveProperty('totalControls');
      expect(res.body).toHaveProperty('effectiveCount');
      expect(res.body).toHaveProperty('partialCount');
      expect(res.body).toHaveProperty('ineffectiveCount');
      expect(res.body).toHaveProperty('overallEffectivenessPercent');
      expect(res.body).toHaveProperty('lockedCount');
      expect(res.body.totalControls).toBeGreaterThanOrEqual(2);
      expect(res.body.lockedCount).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/effectiveness-rollups - returns all rollups', async () => {
      const res = await request(app)
        .get('/api/effectiveness-rollups')
        .set(AUTH_HEADER)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(2);

      const rollupIds = res.body.map((r: any) => r.rollupId);
      expect(rollupIds).toContain(createdRollupIds[0]);
      expect(rollupIds).toContain(createdRollupIds[1]);
    });

    it('POST /api/effectiveness-rollups/:rollupId/lock - locks a rollup', async () => {
      const rollupId = createdRollupIds[0];
      const res = await request(app)
        .post(`/api/effectiveness-rollups/${rollupId}/lock`)
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body.lockedAt).toBeTruthy();
      expect(res.body.lockedBy).toBeTruthy();
    });

    it('POST /api/effectiveness-rollups/:rollupId/lock - returns 400 for already locked rollup', async () => {
      const rollupId = createdRollupIds[1];
      const res = await request(app)
        .post(`/api/effectiveness-rollups/${rollupId}/lock`)
        .set(AUTH_HEADER)
        .expect(400);

      expect(res.body.error).toContain('already locked');
    });

    it('PATCH /api/effectiveness-rollups/:rollupId - should fail with 403 if rollup is locked', async () => {
      const lockedRollupId = createdRollupIds[1];
      const res = await request(app)
        .patch(`/api/effectiveness-rollups/${lockedRollupId}`)
        .set(AUTH_HEADER)
        .send({ auditorNotes: 'Should not be saved' })
        .expect(403);

      expect(res.body.error).toContain('locked');
    });

    it('PATCH /api/effectiveness-rollups/:rollupId - returns 404 for non-existent rollup', async () => {
      await request(app)
        .patch('/api/effectiveness-rollups/NON-EXISTENT-ROLLUP')
        .set(AUTH_HEADER)
        .send({ auditorNotes: 'test' })
        .expect(404);
    });
  });

  // ============================================================================
  // Section 3: Auditor Request SLA Tests
  // ============================================================================

  describe('Auditor Evidence Requests & SLA', () => {
    it('GET /api/auditor-requests/stats - returns stats including overdueCount and slaCompliancePercent', async () => {
      const res = await request(app)
        .get('/api/auditor-requests/stats')
        .set(AUTH_HEADER)
        .expect(200);

      expect(res.body).toHaveProperty('totalRequests');
      expect(res.body).toHaveProperty('openCount');
      expect(res.body).toHaveProperty('overdueCount');
      expect(res.body).toHaveProperty('slaCompliancePercent');
      expect(res.body.totalRequests).toBeGreaterThanOrEqual(2);
      expect(res.body.overdueCount).toBeGreaterThanOrEqual(1);
    });

    it('GET /api/auditor-requests - returns requests with computed isOverdue field', async () => {
      const res = await request(app)
        .get('/api/auditor-requests')
        .set(AUTH_HEADER)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(2);

      const overdueRequest = res.body.find((r: any) => r.requestId === createdRequestIds[0]);
      expect(overdueRequest).toBeDefined();
      expect(overdueRequest.isOverdue).toBe(true);

      const futureRequest = res.body.find((r: any) => r.requestId === createdRequestIds[1]);
      expect(futureRequest).toBeDefined();
      expect(futureRequest.isOverdue).toBe(false);
    });

    it('POST /api/auditor-requests - creates new request', async () => {
      const res = await request(app)
        .post('/api/auditor-requests')
        .set(AUTH_HEADER)
        .send({
          requestedBy: 'test-auditor@example.com',
          isoClause: 'A.8.1',
          controlReference: 'AM-001',
          title: 'Asset Management Evidence',
          description: 'Provide evidence of asset inventory management',
          priority: 'high',
          dueDate: new Date('2030-06-30').toISOString(),
          assignedTo: 'analyst@test.com',
          slaDays: 7,
        })
        .expect(201);

      expect(res.body).toHaveProperty('requestId');
      expect(res.body).toHaveProperty('requestNumber');
      expect(res.body.title).toBe('Asset Management Evidence');
      expect(res.body.status).toBe('open');
      expect(res.body.priority).toBe('high');
      createdRequestIds.push(res.body.requestId);
    });

    it('POST /api/auditor-requests/:requestId/responses - adds response to request', async () => {
      const requestId = createdRequestIds[0];
      const res = await request(app)
        .post(`/api/auditor-requests/${requestId}/responses`)
        .set(AUTH_HEADER)
        .send({
          responseType: 'document',
          title: 'Security Policy Document',
          description: 'Current information security policy v3.2',
          submittedBy: 'analyst@test.com',
        })
        .expect(201);

      expect(res.body).toHaveProperty('responseId');
      expect(res.body.requestId).toBe(requestId);
      expect(res.body.title).toBe('Security Policy Document');
      expect(res.body.evidenceHash).toBeTruthy();
    });

    it('overdue detection works correctly - past due requests have isOverdue=true', async () => {
      const pastDueRequestId = crypto.randomUUID();
      await db.insert(auditorEvidenceRequests).values({
        orgProfileId: TEST_ORG_ID,
        requestId: pastDueRequestId,
        requestNumber: 'AER-TEST-OVERDUE',
        requestedBy: 'auditor@test.com',
        title: 'Past Due Test',
        description: 'Overdue detection test',
        status: 'in_progress',
        dueDate: new Date('2023-01-01'),
        slaDays: 3,
      });
      createdRequestIds.push(pastDueRequestId);

      const res = await request(app)
        .get('/api/auditor-requests')
        .set(AUTH_HEADER)
        .expect(200);

      const overdueReq = res.body.find((r: any) => r.requestId === pastDueRequestId);
      expect(overdueReq).toBeDefined();
      expect(overdueReq.isOverdue).toBe(true);
    });

    it('accepted requests are NOT marked as overdue even if past due', async () => {
      const closedRequestId = crypto.randomUUID();
      await db.insert(auditorEvidenceRequests).values({
        orgProfileId: TEST_ORG_ID,
        requestId: closedRequestId,
        requestNumber: 'AER-TEST-CLOSED',
        requestedBy: 'auditor@test.com',
        title: 'Closed Past Due Test',
        description: 'Should not be overdue since accepted',
        status: 'accepted',
        dueDate: new Date('2023-01-01'),
        closedAt: new Date('2023-02-01'),
        slaDays: 5,
      });
      createdRequestIds.push(closedRequestId);

      const res = await request(app)
        .get('/api/auditor-requests')
        .set(AUTH_HEADER)
        .expect(200);

      const closedReq = res.body.find((r: any) => r.requestId === closedRequestId);
      expect(closedReq).toBeDefined();
      expect(closedReq.isOverdue).toBe(false);
    });
  });

  // ============================================================================
  // Section 4: Multi-tenant Isolation Tests
  // ============================================================================

  describe('Multi-tenant Isolation', () => {
    it('evidence chain endpoints only return data for the authenticated org', async () => {
      const res = await request(app)
        .get(`/api/evidence-chain/${TEST_CHAIN_ID}`)
        .set(AUTH_HEADER)
        .expect(200);

      for (const entry of res.body) {
        expect(entry.orgProfileId).toBe(TEST_ORG_ID);
      }
    });

    it('evidence chain stats do not include other org data', async () => {
      const res = await request(app)
        .get('/api/evidence-chain/stats')
        .set(AUTH_HEADER)
        .expect(200);

      const chainRes = await request(app)
        .get('/api/evidence-chain/chains')
        .set(AUTH_HEADER)
        .expect(200);

      const chainIds = chainRes.body.map((c: any) => c.chainId);
      expect(chainIds).not.toContain('OTHER-ORG-CHAIN');
    });

    it('effectiveness rollups only return data for the authenticated org', async () => {
      const res = await request(app)
        .get('/api/effectiveness-rollups')
        .set(AUTH_HEADER)
        .expect(200);

      for (const rollup of res.body) {
        expect(rollup.orgProfileId).toBe(TEST_ORG_ID);
      }
    });

    it('auditor requests only return data for the authenticated org', async () => {
      const res = await request(app)
        .get('/api/auditor-requests')
        .set(AUTH_HEADER)
        .expect(200);

      for (const req of res.body) {
        expect(req.orgProfileId).toBe(TEST_ORG_ID);
      }

      const otherOrgTitles = res.body.map((r: any) => r.title);
      expect(otherOrgTitles).not.toContain('Other Org Request');
    });

    it('unauthenticated requests are rejected with 401', async () => {
      await request(app)
        .get('/api/evidence-chain/stats')
        .expect(401);

      await request(app)
        .get('/api/effectiveness-rollups')
        .expect(401);

      await request(app)
        .get('/api/auditor-requests')
        .expect(401);
    });
  });
});
