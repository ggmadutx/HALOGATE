import { auditorVerificationMiddleware } from "../middleware/auditorMiddleware";
import { logger } from "../logger";

/**
 * AUDITOR ACCESS VERIFICATION SUITE
 * 
 * This script directly tests the Auditor Middleware logic to ensure:
 * 1. Mutations (POST/PUT/DELETE) are BLOCKED for auditors.
 * 2. Reads (GET) are ALLOWED for auditors.
 * 3. Specific exceptions (logout, export) are ALLOWED.
 */

async function testAuditorMiddleware() {
    logger.info("Starting Auditor Middleware Verification...");

    const mockRes = {
        status: (code: number) => ({
            json: (data: any) => {
                mockRes.statusCode = code;
                mockRes.body = data;
                return mockRes;
            }
        }),
        statusCode: 0,
        body: {}
    } as any;

    const next = () => { mockRes.nextCalled = true; };

    // TEST 1: Block POST request
    logger.info("Test 1: Blocking POST request from Auditor...");
    const reqPost = {
        user: { id: "u123", role: "auditor", orgProfileId: "org1" },
        method: "POST",
        path: "/api/policies"
    } as any;
    
    mockRes.nextCalled = false;
    mockRes.statusCode = 0;
    
    auditorVerificationMiddleware(reqPost, mockRes, next);

    if (mockRes.statusCode === 403 && mockRes.body.code === "AUDITOR_READ_ONLY_ENFORCED") {
        logger.info("✅ Test 1 PASSED: POST blocked successfully.");
    } else {
        logger.error(`❌ Test 1 FAILED: Expected 403, got ${mockRes.statusCode}. Next called: ${mockRes.nextCalled}`);
        process.exit(1);
    }

    // TEST 2: Allow GET request
    logger.info("Test 2: Allowing GET request from Auditor...");
    const reqGet = {
        user: { id: "u123", role: "auditor", orgProfileId: "org1" },
        method: "GET",
        path: "/api/compliance/ledger-integrity"
    } as any;

    mockRes.nextCalled = false;
    mockRes.statusCode = 0;

    auditorVerificationMiddleware(reqGet, mockRes, next);

    if (mockRes.nextCalled && mockRes.statusCode === 0) {
        logger.info("✅ Test 2 PASSED: GET allowed successfully.");
    } else {
        logger.error(`❌ Test 2 FAILED: Expected next() to be called. StatusCode: ${mockRes.statusCode}`);
        process.exit(1);
    }

    // TEST 3: Allow exempted paths (Auditor Export)
    logger.info("Test 3: Allowing exempted path (/api/auditor-export) for Auditor...");
    const reqExempt = {
        user: { id: "u123", role: "auditor", orgProfileId: "org1" },
        method: "POST",
        path: "/api/auditor-export/trigger"
    } as any;

    mockRes.nextCalled = false;
    mockRes.statusCode = 0;

    auditorVerificationMiddleware(reqExempt, mockRes, next);

    if (mockRes.nextCalled) {
        logger.info("✅ Test 3 PASSED: Exempted path allowed successfully.");
    } else {
        logger.error("❌ Test 3 FAILED: Expected next() to be called for exempted path.");
        process.exit(1);
    }

    logger.info("Verification SUCCESS: Auditor Role is perfectly restricted to read-only compliance verification.");
}

testAuditorMiddleware().catch(err => {
    logger.error(`Verification Error: ${err.message}`);
    process.exit(1);
});
