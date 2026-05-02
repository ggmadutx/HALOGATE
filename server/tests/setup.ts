import { beforeAll } from "vitest";

// SECURITY: NEVER commit real credentials in this file.
// CI must inject required secrets via GitHub Actions secrets.
// Local developers can set values in .env.test (which is gitignored).
//
// History note: the previous version of this file contained hardcoded
// production credentials (Neon DB password, GitHub PAT, etc.) and was
// lost in a force-push. Those credentials have since been rotated.
// This sanitized replacement uses placeholder values only.

process.env.NODE_ENV = "test";
process.env.SESSION_SECRET =
  process.env.SESSION_SECRET ||
  "test-only-session-secret-PLACEHOLDER-do-not-use-in-production-PLACEHOLDER";
process.env.FILE_ENCRYPTION_KEY =
  process.env.FILE_ENCRYPTION_KEY ||
  "0000000000000000000000000000000000000000000000000000000000000000";

// DATABASE_URL is intentionally NOT defaulted. Tests that need a real
// database must have it provided via env (TEST_DATABASE_URL or DATABASE_URL).
// Tests that don't need DB should mock at the drizzle / repository layer.

beforeAll(() => {
  // Global mocks for server tests can be added here as needed.
});
