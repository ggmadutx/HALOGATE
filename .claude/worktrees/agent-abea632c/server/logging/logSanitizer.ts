/**
 * Log Sanitizer - Prevents PII leakage in error logs
 * 
 * This module provides sanitization utilities for logging.
 * Uses the centralized PII masking patterns from lib/piiMasking.ts.
 */

import {
  maskPii,
  maskPiiInObject,
  containsPii,
  sanitizeError,
  SENSITIVE_FIELD_NAMES,
} from '../lib/piiMasking';

/**
 * Sanitize a string by replacing PII patterns
 * @deprecated Use maskPii from lib/piiMasking instead
 */
export function sanitizeString(input: string): string {
  return maskPii(input);
}

/**
 * Deep sanitize an object, redacting sensitive keys
 */
export function sanitizeObject(obj: unknown, depth = 0): unknown {
  if (depth > 10) return '[MAX_DEPTH_EXCEEDED]';
  
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return maskPii(obj);
  }
  
  if (typeof obj === 'number' || typeof obj === 'boolean') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, depth + 1));
  }
  
  if (typeof obj === 'object') {
    const sanitized: Record<string, unknown> = {};
    
    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();
      
      if (SENSITIVE_FIELD_NAMES.has(lowerKey) || SENSITIVE_FIELD_NAMES.has(key)) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'string') {
        sanitized[key] = maskPii(value);
      } else {
        sanitized[key] = sanitizeObject(value, depth + 1);
      }
    }
    
    return sanitized;
  }
  
  return String(obj);
}

/**
 * Safe logging wrapper - sanitizes all arguments before logging
 */
export function safeLog(level: 'log' | 'warn' | 'error' | 'info', ...args: unknown[]): void {
  const sanitizedArgs = args.map(arg => {
    if (typeof arg === 'string') {
      return maskPii(arg);
    }
    if (arg instanceof Error) {
      return sanitizeError(arg);
    }
    if (typeof arg === 'object') {
      return sanitizeObject(arg);
    }
    return arg;
  });
  
  console[level](...sanitizedArgs);
}

/**
 * Convenience wrappers
 */
export const safeLogInfo = (...args: unknown[]) => safeLog('info', ...args);
export const safeLogWarn = (...args: unknown[]) => safeLog('warn', ...args);
export const safeLogError = (...args: unknown[]) => safeLog('error', ...args);

/**
 * Check if a string contains potential PII (for validation)
 */
export function containsPII(input: string): boolean {
  return containsPii(input);
}

export { sanitizeError };
