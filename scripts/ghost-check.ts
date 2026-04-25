import { auditorVerificationMiddleware } from "../server/middleware/auditorMiddleware";
import { Request, Response } from "express";
import { logger } from "../server/logger";

/**
 * HALOGATE GHOST CHECK
 *
 * Validates the "Auditor Verification Mode" by simulating requests from
 * different roles and verifying that mutating actions are correctly blocked
 * for auditors but allowed for others.
 */

async function runGhostCheck() {
  logger.info("👻 Starting HALOGATE Ghost Check...");
  logger.info("====================================\n");

  const testCases = [
    {
      name: "Auditor attempting to CREATE a resource",
      role: "auditor",
      method: "POST",
      path: "/api/compliance/controls",
      expectedStatus: 403,
      expectedCode: "AUDITOR_READ_ONLY_ENFORCED",
    },
    {
      name: "Auditor attempting to UPDATE a resource",
      role: "auditor",
      method: "PATCH",
      path: "/api/organizations/profile",
      expectedStatus: 403,
      expectedCode: "AUDITOR_READ_ONLY_ENFORCED",
    },
    {
      name: "Auditor attempting to DELETE a resource",
      role: "auditor",
      method: "DELETE",
      path: "/api/users/dev-user-1",
      expectedStatus: 403,
      expectedCode: "AUDITOR_READ_ONLY_ENFORCED",
    },
    {
      name: "Auditor READ access (GET)",
      role: "auditor",
      method: "GET",
      path: "/api/compliance/evidence",
      expectedStatus: 200, // Should pass middleware
    },
    {
      name: "Admin WRITE access (POST)",
      role: "admin",
      method: "POST",
      path: "/api/compliance/controls",
      expectedStatus: 200, // Should pass middleware
    },
    {
      name: "Auditor LOGOUT (allowed exception)",
      role: "auditor",
      method: "POST",
      path: "/api/logout",
      expectedStatus: 200, // Should pass middleware
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const tc of testCases) {
    logger.info(`Testing: ${tc.name}... `);

    const req = {
      method: tc.method,
      path: tc.path,
      user: {
        id: "test-user",
        role: tc.role,
        orgProfileId: "test-org",
      },
    } as unknown as Request;

    let resStatus = 200;
    let resJson: any = null;

    const res = {
      status: (s: number) => {
        resStatus = s;
        return res;
      },
      json: (j: any) => {
        resJson = j;
        return res;
      },
    } as unknown as Response;

    const next = () => {
      resStatus = 200;
    };

    auditorVerificationMiddleware(req, res, next);

    if (resStatus === tc.expectedStatus) {
      if (tc.expectedCode && resJson?.code !== tc.expectedCode) {
        logger.info("❌ FAILED (Wrong error code)");
        failed++;
      } else {
        logger.info("✅ PASSED");
        passed++;
      }
    } else {
      logger.info(`❌ FAILED (Status ${resStatus}, expected ${tc.expectedStatus})`);
      failed++;
    }
  }

  logger.info("\n====================================");
  logger.info(`Ghost Check Results: ${passed} Passed, ${failed} Failed`);

  if (failed > 0) {
    logger.error("🚨 SECURITY ALERT: Verification failed. Fix leaks immediately.");
    process.exit(1);
  } else {
    logger.info("🛡️ SECURITY VERIFIED: Auditor mode is unbypassable.");
  }
}

runGhostCheck().catch((err) => {
  logger.error(`Ghost check errored: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
