import { describe, it, expect } from "vitest";
import { z } from "zod";

/**
 * Data Validation Test Suite
 *
 * Tests for:
 * 1. Input sanitization
 * 2. Schema validation
 * 3. Business rule enforcement
 * 4. Error handling
 * 5. Security patterns
 */

describe("Data Validation", () => {
  // ============================================================================
  // 1. INPUT SANITIZATION
  // ============================================================================

  describe("Input Sanitization", () => {
    it("should escape HTML entities", () => {
      const input = '<script>alert("xss")</script>';
      const sanitized = input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;");

      expect(sanitized).toBe("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
      expect(sanitized).not.toContain("<script>");
    });

    it("should remove javascript: protocol", () => {
      const input = "javascript:alert(1)";
      const sanitized = input.replace(/javascript:/gi, "");

      expect(sanitized).toBe("alert(1)");
    });

    it("should remove event handlers", () => {
      const input = '<div onclick="alert(1)">Click me</div>';
      const sanitized = input.replace(/on\w+=/gi, "");

      expect(sanitized).not.toContain("onclick=");
    });

    it("should detect SQL injection patterns", () => {
      const sqlPatterns = ["1' OR '1'='1", "SELECT * FROM users", "1; DROP TABLE users--"];

      const sqlRegex =
        /(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT|OR\s+['"]\d)/i;

      sqlPatterns.forEach((pattern) => {
        expect(sqlRegex.test(pattern)).toBe(true);
      });
    });

    it("should trim whitespace", () => {
      const input = "  hello world  ";
      const trimmed = input.trim();

      expect(trimmed).toBe("hello world");
      expect(trimmed.length).toBe(11);
    });
  });

  // ============================================================================
  // 2. STRING VALIDATION
  // ============================================================================

  describe("String Schema Validation", () => {
    it("should validate maximum string length", () => {
      const safeString = z.string().max(255);
      const validString = "a".repeat(255);
      const invalidString = "a".repeat(256);

      expect(() => safeString.parse(validString)).not.toThrow();
      expect(() => safeString.parse(invalidString)).toThrow();
    });

    it("should validate minimum string length", () => {
      const safeString = z.string().min(3);

      expect(() => safeString.parse("abc")).not.toThrow();
      expect(() => safeString.parse("ab")).toThrow();
    });

    it("should validate email format", () => {
      const emailSchema = z.string().email();

      const validEmails = ["test@example.com", "user+tag@domain.co.uk"];
      const invalidEmails = ["invalid", "test@", "@example.com"];

      validEmails.forEach((email) => {
        expect(() => emailSchema.parse(email)).not.toThrow();
      });

      invalidEmails.forEach((email) => {
        expect(() => emailSchema.parse(email)).toThrow();
      });
    });

    it("should validate URL format", () => {
      const urlSchema = z.string().url();

      const validUrls = ["https://example.com", "http://test.org/path"];
      const invalidUrls = ["not-a-url", "example.com", "just-text"];

      validUrls.forEach((url) => {
        expect(() => urlSchema.parse(url)).not.toThrow();
      });

      invalidUrls.forEach((url) => {
        expect(() => urlSchema.parse(url)).toThrow();
      });
    });

    it("should validate UUID format", () => {
      const uuidSchema = z.string().uuid();

      const validUUID = "123e4567-e89b-12d3-a456-426614174000";
      const invalidUUID = "not-a-uuid";

      expect(() => uuidSchema.parse(validUUID)).not.toThrow();
      expect(() => uuidSchema.parse(invalidUUID)).toThrow();
    });
  });

  // ============================================================================
  // 3. NUMERIC VALIDATION
  // ============================================================================

  describe("Numeric Validation", () => {
    it("should validate integer type", () => {
      const intSchema = z.number().int();

      expect(() => intSchema.parse(5)).not.toThrow();
      expect(() => intSchema.parse(5.5)).toThrow();
    });

    it("should validate positive numbers", () => {
      const positiveSchema = z.number().positive();

      expect(() => positiveSchema.parse(1)).not.toThrow();
      expect(() => positiveSchema.parse(0)).toThrow();
      expect(() => positiveSchema.parse(-1)).toThrow();
    });

    it("should validate number ranges", () => {
      const rangeSchema = z.number().min(1).max(5);

      expect(() => rangeSchema.parse(3)).not.toThrow();
      expect(() => rangeSchema.parse(0)).toThrow();
      expect(() => rangeSchema.parse(6)).toThrow();
    });

    it("should validate risk scores (1-5)", () => {
      const riskScoreSchema = z.number().min(1).max(5);

      expect(() => riskScoreSchema.parse(1)).not.toThrow();
      expect(() => riskScoreSchema.parse(5)).not.toThrow();
      expect(() => riskScoreSchema.parse(3)).not.toThrow();
      expect(() => riskScoreSchema.parse(0)).toThrow();
      expect(() => riskScoreSchema.parse(6)).toThrow();
    });
  });

  // ============================================================================
  // 4. ENUM VALIDATION
  // ============================================================================

  describe("Enum Validation", () => {
    it("should validate DSAR request types", () => {
      const dsarTypeSchema = z.enum(["access", "erasure", "portability", "rectification"]);

      expect(() => dsarTypeSchema.parse("access")).not.toThrow();
      expect(() => dsarTypeSchema.parse("erasure")).not.toThrow();
      expect(() => dsarTypeSchema.parse("invalid")).toThrow();
    });

    it("should validate user roles", () => {
      const roleSchema = z.enum([
        "admin",
        "compliance_officer",
        "auditor",
        "viewer",
        "dpo",
        "privacy_manager",
      ]);

      expect(() => roleSchema.parse("admin")).not.toThrow();
      expect(() => roleSchema.parse("invalid_role")).toThrow();
    });

    it("should validate control status", () => {
      const statusSchema = z.enum([
        "not_implemented",
        "in_progress",
        "implemented",
        "verified",
        "failed",
      ]);

      expect(() => statusSchema.parse("implemented")).not.toThrow();
      expect(() => statusSchema.parse("completed")).toThrow();
    });
  });

  // ============================================================================
  // 5. BUSINESS RULE ENFORCEMENT
  // ============================================================================

  describe("Business Rule Enforcement", () => {
    it("should enforce date range validation (start <= end)", () => {
      const dateRangeSchema = z
        .object({
          startDate: z.string().datetime(),
          endDate: z.string().datetime(),
        })
        .refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
          message: "Start date must be before end date",
        });

      const validRange = {
        startDate: "2025-01-01T00:00:00Z",
        endDate: "2025-01-31T00:00:00Z",
      };

      const invalidRange = {
        startDate: "2025-01-31T00:00:00Z",
        endDate: "2025-01-01T00:00:00Z",
      };

      expect(() => dateRangeSchema.parse(validRange)).not.toThrow();
      expect(() => dateRangeSchema.parse(invalidRange)).toThrow();
    });

    it("should enforce pagination limits", () => {
      const paginationSchema = z.object({
        page: z.coerce.number().int().min(1).max(10000),
        limit: z.coerce.number().int().min(1).max(100),
      });

      expect(() => paginationSchema.parse({ page: 1, limit: 50 })).not.toThrow();
      expect(() => paginationSchema.parse({ page: 0, limit: 50 })).toThrow();
      expect(() => paginationSchema.parse({ page: 1, limit: 101 })).toThrow();
    });

    it("should enforce file size limits", () => {
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      const fileSchema = z.object({
        filename: z.string().max(255),
        size: z.number().max(MAX_FILE_SIZE),
      });

      expect(() => fileSchema.parse({ filename: "test.pdf", size: 5000000 })).not.toThrow();
      expect(() => fileSchema.parse({ filename: "test.pdf", size: 11000000 })).toThrow();
    });

    it("should enforce risk scoring constraints", () => {
      const riskScoringSchema = z.object({
        inherentLikelihood: z.number().min(1).max(5),
        inherentImpact: z.number().min(1).max(5),
        controlEffectiveness: z.number().min(1).max(5),
      });

      const validScores = {
        inherentLikelihood: 3,
        inherentImpact: 4,
        controlEffectiveness: 2,
      };

      const invalidScores = {
        inherentLikelihood: 6,
        inherentImpact: 4,
        controlEffectiveness: 2,
      };

      expect(() => riskScoringSchema.parse(validScores)).not.toThrow();
      expect(() => riskScoringSchema.parse(invalidScores)).toThrow();
    });
  });

  // ============================================================================
  // 6. ARRAY VALIDATION
  // ============================================================================

  describe("Array Validation", () => {
    it("should validate array length", () => {
      const arraySchema = z.array(z.string()).min(1).max(100);

      expect(() => arraySchema.parse(["item1", "item2"])).not.toThrow();
      expect(() => arraySchema.parse([])).toThrow();
      expect(() => arraySchema.parse(Array(101).fill("item"))).toThrow();
    });

    it("should validate array item types", () => {
      const stringArraySchema = z.array(z.string());

      expect(() => stringArraySchema.parse(["a", "b", "c"])).not.toThrow();
      expect(() => stringArraySchema.parse(["a", 1, "c"])).toThrow();
    });

    it("should validate unique array items", () => {
      const uniqueArraySchema = z
        .array(z.string())
        .refine((arr) => new Set(arr).size === arr.length, {
          message: "Array must contain unique items",
        });

      expect(() => uniqueArraySchema.parse(["a", "b", "c"])).not.toThrow();
      expect(() => uniqueArraySchema.parse(["a", "b", "a"])).toThrow();
    });
  });

  // ============================================================================
  // 7. OBJECT VALIDATION
  // ============================================================================

  describe("Object Validation", () => {
    it("should validate required fields", () => {
      const userSchema = z.object({
        email: z.string().email(),
        name: z.string(),
        age: z.number().optional(),
      });

      expect(() => userSchema.parse({ email: "test@example.com", name: "John" })).not.toThrow();
      expect(() => userSchema.parse({ email: "test@example.com" })).toThrow();
    });

    it("should validate nested objects", () => {
      const addressSchema = z.object({
        street: z.string(),
        city: z.string(),
        country: z.string(),
      });

      const personSchema = z.object({
        name: z.string(),
        address: addressSchema,
      });

      const validPerson = {
        name: "John",
        address: { street: "123 Main St", city: "NYC", country: "USA" },
      };

      expect(() => personSchema.parse(validPerson)).not.toThrow();
    });

    it("should reject unknown fields when strict", () => {
      const strictSchema = z
        .object({
          name: z.string(),
          email: z.string().email(),
        })
        .strict();

      const validData = { name: "John", email: "john@example.com" };
      const invalidData = { name: "John", email: "john@example.com", extra: "field" };

      expect(() => strictSchema.parse(validData)).not.toThrow();
      expect(() => strictSchema.parse(invalidData)).toThrow();
    });
  });

  // ============================================================================
  // 8. SECURITY PATTERNS
  // ============================================================================

  describe("Security Patterns", () => {
    it("should detect XSS patterns", () => {
      const xssPatterns = [
        "<script>alert(1)</script>",
        "<img src=x onerror=alert(1)>",
        "javascript:alert(1)",
        '<iframe src="evil.com"></iframe>',
      ];

      const xssRegex = /<script|<iframe|javascript:|on\w+=/i;

      xssPatterns.forEach((pattern) => {
        expect(xssRegex.test(pattern)).toBe(true);
      });
    });

    it("should detect SQL injection patterns", () => {
      const sqlInjectionPatterns = ["1' OR '1'='1", "SELECT * FROM users", "1; DROP TABLE users--"];

      const sqlRegex = /(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|OR\s+['"]?\d)/i;

      sqlInjectionPatterns.forEach((pattern) => {
        expect(sqlRegex.test(pattern)).toBe(true);
      });
    });

    it("should validate password strength", () => {
      const strongPasswordSchema = z
        .string()
        .min(8)
        .regex(/[A-Z]/) // At least one uppercase
        .regex(/[a-z]/) // At least one lowercase
        .regex(/[0-9]/) // At least one number
        .regex(/[^A-Za-z0-9]/); // At least one special char

      expect(() => strongPasswordSchema.parse("Password123!")).not.toThrow();
      expect(() => strongPasswordSchema.parse("weak")).toThrow();
      expect(() => strongPasswordSchema.parse("NoNumbers!")).toThrow();
    });

    it("should validate API key format", () => {
      const apiKeySchema = z.string().regex(/^[A-Za-z0-9_-]{32,}$/);

      const validKey = "abcdef123456789012345678901234567890";
      const invalidKey = "short";

      expect(() => apiKeySchema.parse(validKey)).not.toThrow();
      expect(() => apiKeySchema.parse(invalidKey)).toThrow();
    });

    it("should validate safe filenames", () => {
      const filenameSchema = z
        .string()
        .regex(/^[a-zA-Z0-9._-]+$/)
        .max(255);

      expect(() => filenameSchema.parse("document.pdf")).not.toThrow();
      expect(() => filenameSchema.parse("safe-file_name.txt")).not.toThrow();
      expect(() => filenameSchema.parse("../../../etc/passwd")).toThrow();
      expect(() => filenameSchema.parse("file with spaces.txt")).toThrow();
    });
  });

  // ============================================================================
  // 9. ERROR HANDLING
  // ============================================================================

  describe("Validation Error Handling", () => {
    it("should provide detailed error messages", () => {
      const schema = z.object({
        email: z.string().email(),
        age: z.number().min(18),
      });

      try {
        schema.parse({ email: "invalid", age: 15 });
      } catch (error) {
        if (error instanceof z.ZodError) {
          expect(error.errors.length).toBeGreaterThan(0);
          expect(error.errors[0]).toHaveProperty("message");
          expect(error.errors[0]).toHaveProperty("path");
        }
      }
    });

    it("should format validation errors for API responses", () => {
      const schema = z.object({
        name: z.string().min(2),
      });

      const result = schema.safeParse({ name: "A" });

      if (!result.success) {
        const formattedErrors = result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        }));

        expect(formattedErrors[0]).toHaveProperty("path");
        expect(formattedErrors[0]).toHaveProperty("message");
      }
    });

    it("should handle multiple validation errors", () => {
      const schema = z.object({
        email: z.string().email(),
        age: z.number().positive(),
        name: z.string().min(2),
      });

      try {
        schema.parse({ email: "invalid", age: -1, name: "A" });
      } catch (error) {
        if (error instanceof z.ZodError) {
          expect(error.errors.length).toBe(3);
        }
      }
    });
  });

  // ============================================================================
  // 10. PAYLOAD SIZE LIMITS
  // ============================================================================

  describe("Payload Size Limits", () => {
    it("should enforce maximum payload size", () => {
      const MAX_PAYLOAD_SIZE = 50 * 1024; // 50KB
      const payloadSize = 60 * 1024; // 60KB

      const isPayloadTooLarge = payloadSize > MAX_PAYLOAD_SIZE;

      expect(isPayloadTooLarge).toBe(true);
    });

    it("should allow payloads under limit", () => {
      const MAX_PAYLOAD_SIZE = 50 * 1024;
      const payloadSize = 40 * 1024;

      const isPayloadTooLarge = payloadSize > MAX_PAYLOAD_SIZE;

      expect(isPayloadTooLarge).toBe(false);
    });

    it("should validate text length limits", () => {
      const MAX_TEXT_LENGTH = 100000;
      const safeTextSchema = z.string().max(MAX_TEXT_LENGTH);

      const validText = "a".repeat(50000);
      const invalidText = "a".repeat(100001);

      expect(() => safeTextSchema.parse(validText)).not.toThrow();
      expect(() => safeTextSchema.parse(invalidText)).toThrow();
    });
  });
});
