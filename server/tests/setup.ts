import { vi, beforeAll } from "vitest";

// Mock environment variables for testing
process.env.DATABASE_URL = process.env.DATABASE_URL || process.env.TEST_DATABASE_URL || "postgresql://neondb_owner:npg_8UP5HcAidglK@ep-green-bar-ah0mis00-pooler.c-3.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require";
process.env.NODE_ENV = "test";
process.env.GITHUB_TOKEN = process.env.GITHUB_TOKEN || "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";
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "test-secret-long-enough-to-pass-security-checks-1234567890";

// Add any global server mocks here
beforeAll(() => {
  // Global mocks for server tests if needed
});
