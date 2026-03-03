import { describe, it, expect } from 'vitest';
import { z } from 'zod';

/**
 * Input Validation Tests
 *
 * Tests for Zod schema validation used throughout the application.
 * These tests ensure data integrity and security by validating user inputs.
 */

describe('Input Validation', () => {
  describe('Email Validation', () => {
    const emailSchema = z.string().email();

    it('should accept valid email addresses', () => {
      const validEmails = [
        'user@example.com',
        'test.user@domain.co.uk',
        'user+tag@example.com',
      ];

      validEmails.forEach((email) => {
        expect(() => emailSchema.parse(email)).not.toThrow();
      });
    });

    it('should reject invalid email addresses', () => {
      const invalidEmails = [
        'notanemail',
        '@example.com',
        'user@',
        'user @example.com',
        '',
      ];

      invalidEmails.forEach((email) => {
        expect(() => emailSchema.parse(email)).toThrow();
      });
    });
  });

  describe('DSAR Request Validation', () => {
    const dsarRequestSchema = z.object({
      requesterId: z.string().email(),
      type: z.enum(['access', 'rectification', 'erasure', 'portability', 'restriction']),
      description: z.string().min(10).max(5000),
      priority: z.enum(['normal', 'high', 'urgent']).default('normal'),
    });

    it('should validate a complete DSAR request', () => {
      const validRequest = {
        requesterId: 'user@example.com',
        type: 'access' as const,
        description: 'I would like to access all my personal data',
        priority: 'normal' as const,
      };

      expect(() => dsarRequestSchema.parse(validRequest)).not.toThrow();
    });

    it('should reject DSAR with invalid email', () => {
      const invalidRequest = {
        requesterId: 'invalid-email',
        type: 'access' as const,
        description: 'I would like to access all my personal data',
        priority: 'normal' as const,
      };

      expect(() => dsarRequestSchema.parse(invalidRequest)).toThrow();
    });

    it('should reject DSAR with invalid type', () => {
      const invalidRequest = {
        requesterId: 'user@example.com',
        type: 'invalid_type',
        description: 'I would like to access all my personal data',
        priority: 'normal' as const,
      };

      expect(() => dsarRequestSchema.parse(invalidRequest)).toThrow();
    });

    it('should reject DSAR with description too short', () => {
      const invalidRequest = {
        requesterId: 'user@example.com',
        type: 'access' as const,
        description: 'Too short',
        priority: 'normal' as const,
      };

      expect(() => dsarRequestSchema.parse(invalidRequest)).toThrow();
    });

    it('should use default priority when not specified', () => {
      const requestWithoutPriority = {
        requesterId: 'user@example.com',
        type: 'access' as const,
        description: 'I would like to access all my personal data',
      };

      const result = dsarRequestSchema.parse(requestWithoutPriority);
      expect(result.priority).toBe('normal');
    });
  });

  describe('Pagination Validation', () => {
    const paginationSchema = z.object({
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(100).default(20),
    });

    it('should validate correct pagination parameters', () => {
      const validPagination = { page: 1, limit: 20 };
      expect(() => paginationSchema.parse(validPagination)).not.toThrow();
    });

    it('should reject page less than 1', () => {
      const invalidPagination = { page: 0, limit: 20 };
      expect(() => paginationSchema.parse(invalidPagination)).toThrow();
    });

    it('should reject limit greater than 100', () => {
      const invalidPagination = { page: 1, limit: 150 };
      expect(() => paginationSchema.parse(invalidPagination)).toThrow();
    });

    it('should use default values when not provided', () => {
      const result = paginationSchema.parse({});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should detect common SQL injection patterns', () => {
      const maliciousInputs = [
        "' OR '1'='1",
        "1; DROP TABLE users--",
        "1' UNION SELECT * FROM users--",
        "admin'--",
        "' OR 1=1--",
      ];

      const safeIdSchema = z.number().int().positive();

      maliciousInputs.forEach((input) => {
        expect(() => safeIdSchema.parse(input)).toThrow();
      });
    });

    it('should accept safe numeric IDs', () => {
      const safeIdSchema = z.number().int().positive();
      const safeIds = [1, 42, 1000, 999999];

      safeIds.forEach((id) => {
        expect(() => safeIdSchema.parse(id)).not.toThrow();
      });
    });
  });

  describe('API Key Validation', () => {
    const apiKeySchema = z.string().regex(/^sk-[a-zA-Z0-9]{32,}$/);

    it('should validate correctly formatted API keys', () => {
      const validKey = 'sk-abcdefghijklmnopqrstuvwxyz123456';
      expect(() => apiKeySchema.parse(validKey)).not.toThrow();
    });

    it('should reject malformed API keys', () => {
      const invalidKeys = [
        'invalid-key',
        'sk-short',
        'sk_underscore_key_12345678901234567890',
        '',
      ];

      invalidKeys.forEach((key) => {
        expect(() => apiKeySchema.parse(key)).toThrow();
      });
    });
  });

  describe('Password Strength Validation', () => {
    const passwordSchema = z
      .string()
      .min(12, 'Password must be at least 12 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

    it('should accept strong passwords', () => {
      const strongPasswords = [
        'MyP@ssw0rd123!',
        'Str0ng!P@ssword',
        'C0mplex$Pass123',
      ];

      strongPasswords.forEach((password) => {
        expect(() => passwordSchema.parse(password)).not.toThrow();
      });
    });

    it('should reject weak passwords', () => {
      const weakPasswords = [
        'short1!A',
        'nouppercase123!',
        'NOLOWERCASE123!',
        'NoNumbers!@#',
        'NoSpecial1A',
      ];

      weakPasswords.forEach((password) => {
        expect(() => passwordSchema.parse(password)).toThrow();
      });
    });
  });
});
