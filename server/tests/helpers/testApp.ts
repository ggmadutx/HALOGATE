/**
 * Test App Helper
 *
 * Provides a configured Express app instance for integration testing
 * with authentication mocking and test database setup.
 */

import express, { type Express } from "express";
import { createServer } from "http";
import { registerRoutes } from "../../routes";
import { testAuthMiddleware } from "./testAuthMiddleware";

/**
 * Creates an Express app configured for testing
 * @returns Configured Express app instance
 */
export async function createTestApp(): Promise<Express> {
  const app = express();
  const httpServer = createServer(app);

  // Setup middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Add test auth middleware (must be before routes)
  app.use(testAuthMiddleware);

  // Register all routes
  await registerRoutes(httpServer, app);

  return app;
}

/**
 * Mock user for testing
 */
export const mockUser = {
  id: "test-user-123",
  email: "test@example.com",
  firstName: "Test",
  lastName: "User",
  role: "admin",
  status: "active",
  orgProfileId: "test-org-123",
};

/**
 * Mock organization for testing
 */
export const mockOrg = {
  id: "test-org-123",
  name: "Test Organization",
  status: "active",
};
