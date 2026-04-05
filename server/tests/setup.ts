import { vi, beforeAll } from "vitest";

// Mock environment variables for testing
process.env.DATABASE_URL = "postgres://postgres:postgres@localhost:5432/halogate_test";
process.env.NODE_ENV = "test";

// Add any global server mocks here
beforeAll(() => {
  // Global mocks for server tests if needed
});
