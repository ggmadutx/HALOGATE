import { vi, beforeAll } from "vitest";

// Mock environment variables for testing
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.TEST_DATABASE_URL ||
  "postgresql://neondb_owner:npg_8UP5HcAidglK@ep-green-bar-ah0mis00-pooler.c-3.us-east-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require";
process.env.NODE_ENV = "test";
process.env.GITHUB_TOKEN = process.env.GITHUB_TOKEN || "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";
process.env.SESSION_SECRET =
  process.env.SESSION_SECRET || "test-secret-long-enough-to-pass-security-checks-1234567890";
process.env.FILE_ENCRYPTION_KEY =
  process.env.FILE_ENCRYPTION_KEY ||
  "7f3c7641a4e225f45e7653a770db07c8594c1d84ce35241ff34e0a9b54ad79e3";
process.env.EVENT_BUS_SECRET =
  process.env.EVENT_BUS_SECRET || "test-event-bus-secret-must-be-at-least-32-chars-long";

// Add any global server mocks here
beforeAll(() => {
  // Global mocks for server tests if needed
});
