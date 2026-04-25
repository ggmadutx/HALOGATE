/**
 * Authentication Mocking Utilities
 *
 * Provides utilities for mocking authentication in integration tests
 */

import { vi } from "vitest";
import type { Request } from "express";

/**
 * Mock authenticated user data
 */
export interface MockUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  status: string;
  orgProfileId?: string;
}

/**
 * Creates a mock authenticated request
 */
export function mockAuthenticatedRequest(
  user: MockUser,
  req: Partial<Request> = {},
): Partial<Request> {
  return {
    ...req,
    isAuthenticated: vi.fn().mockReturnValue(true),
    user,
    session: {
      ...req.session,
      cookie: {
        ...req.session?.cookie,
        maxAge: 86400000, // 24 hours
      } as any,
      regenerate: vi.fn((cb) => cb()),
      destroy: vi.fn((cb) => cb()),
      reload: vi.fn((cb) => cb()),
      resetMaxAge: vi.fn(),
      save: vi.fn((cb) => cb()),
      touch: vi.fn(),
      id: "test-session-id",
    } as any,
  };
}

/**
 * Creates a mock unauthenticated request
 */
export function mockUnauthenticatedRequest(req: Partial<Request> = {}): Partial<Request> {
  return {
    ...req,
    isAuthenticated: vi.fn().mockReturnValue(false),
    user: undefined,
  };
}

/**
 * Mock session data for testing
 */
export function createMockSession(userId: string) {
  return {
    id: `session-${userId}`,
    userId,
    cookie: {
      maxAge: 86400000,
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
    },
    regenerate: vi.fn((cb) => cb()),
    destroy: vi.fn((cb) => cb()),
    reload: vi.fn((cb) => cb()),
    resetMaxAge: vi.fn(),
    save: vi.fn((cb) => cb()),
    touch: vi.fn(),
  };
}

/**
 * Creates a mock authentication cookie string
 */
export function createAuthCookie(sessionId: string = "test-session"): string {
  // In a real scenario, this would be a signed cookie
  // For testing, we'll use a simple format
  return `connect.sid=s%3A${sessionId}.${Buffer.from(sessionId).toString("base64")}`;
}
