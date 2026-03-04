/**
 * Unit tests for tenantDataPortability.ts
 *
 * Tests the two exported pure utility functions:
 *   - sanitizeForExport: strips sensitive fields, converts Dates to ISO strings
 *   - convertToCSV: serialises record arrays to RFC-4180 CSV
 */

import { describe, it, expect, vi } from 'vitest';

// Minimal db mock — pure functions under test never call the db
vi.mock('../../db', () => ({
  db: {
    select: vi.fn(),
    query: {},
  },
}));

vi.mock('../../logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { sanitizeForExport, convertToCSV } from '../../services/tenantDataPortability';

// ─── sanitizeForExport ────────────────────────────────────────────────────────

describe('sanitizeForExport', () => {
  it('removes every SENSITIVE_FIELD', () => {
    const record = {
      id: 'safe',
      totpSecret: 'a',
      totpBackupCodes: 'b',
      securityQuestions: 'c',
      passwordHash: 'd',
      apiKey: 'e',
      secretKey: 'f',
      encryptionKey: 'g',
    };
    const [result] = sanitizeForExport([record]);
    expect(result).toEqual({ id: 'safe' });
  });

  it('preserves non-sensitive scalar fields', () => {
    const data = [{ id: '1', orgProfileId: 'org-1', status: 'active', title: 'My Policy' }];
    expect(sanitizeForExport(data)[0]).toEqual(data[0]);
  });

  it('converts Date objects to ISO strings', () => {
    const date = new Date('2026-01-15T10:00:00.000Z');
    const [result] = sanitizeForExport([{ id: '1', createdAt: date }]);
    expect(result.createdAt).toBe('2026-01-15T10:00:00.000Z');
  });

  it('keeps null values as-is', () => {
    const [result] = sanitizeForExport([{ id: '1', description: null }]);
    expect(result.description).toBeNull();
  });

  it('keeps undefined values as-is', () => {
    const [result] = sanitizeForExport([{ id: '1', notes: undefined }]);
    expect(result.notes).toBeUndefined();
  });

  it('preserves nested objects', () => {
    const [result] = sanitizeForExport([{ id: '1', metadata: { key: 'value' } }]);
    expect(result.metadata).toEqual({ key: 'value' });
  });

  it('handles an empty array', () => {
    expect(sanitizeForExport([])).toEqual([]);
  });

  it('processes multiple records independently', () => {
    const data = [
      { id: '1', name: 'Alice', passwordHash: 'h1' },
      { id: '2', name: 'Bob',   apiKey: 'k2' },
    ];
    const result = sanitizeForExport(data);
    expect(result[0]).toEqual({ id: '1', name: 'Alice' });
    expect(result[1]).toEqual({ id: '2', name: 'Bob' });
  });
});

// ─── convertToCSV ─────────────────────────────────────────────────────────────

describe('convertToCSV', () => {
  it('returns empty string for an empty array', () => {
    expect(convertToCSV([], 'policies')).toBe('');
  });

  it('creates a header row from object keys', () => {
    const csv = convertToCSV([{ id: '1', name: 'Policy A', status: 'published' }], 'policies');
    const header = csv.split('\n')[0];
    expect(header).toContain('id');
    expect(header).toContain('name');
    expect(header).toContain('status');
  });

  it('writes data values in the second row', () => {
    const csv = convertToCSV([{ id: '1', name: 'Policy A', status: 'published' }], 'policies');
    const dataRow = csv.split('\n')[1];
    expect(dataRow).toContain('1');
    expect(dataRow).toContain('Policy A');
    expect(dataRow).toContain('published');
  });

  it('produces N+1 lines for N records (header + rows)', () => {
    const data = [
      { id: '1', name: 'Alpha' },
      { id: '2', name: 'Beta' },
      { id: '3', name: 'Gamma' },
    ];
    const lines = convertToCSV(data, 'policies').split('\n');
    expect(lines).toHaveLength(4); // 1 header + 3 data
  });

  it('wraps values containing commas in double-quotes', () => {
    const csv = convertToCSV([{ id: '1', name: 'Policy, A' }], 'policies');
    expect(csv).toContain('"Policy, A"');
  });

  it('escapes embedded double-quotes by doubling them', () => {
    const csv = convertToCSV([{ id: '1', name: 'Policy "A"' }], 'policies');
    expect(csv).toContain('"Policy ""A"""');
  });

  it('wraps values containing newlines in double-quotes', () => {
    const csv = convertToCSV([{ id: '1', name: 'Line1\nLine2' }], 'policies');
    expect(csv).toContain('"Line1\nLine2"');
  });

  it('serialises object values as JSON strings', () => {
    const csv = convertToCSV([{ id: '1', metadata: { key: 'value' } }], 'policies');
    // RFC 4180: object is JSON-serialised then wrapped in double-quotes with internal quotes doubled
    expect(csv).toContain('"{""key"":""value""}"');
  });

  it('outputs empty string for null values', () => {
    const csv = convertToCSV([{ id: '1', description: null }], 'policies');
    // null → empty field; header has 2 cols so data row should be "1,"
    const dataRow = csv.split('\n')[1];
    expect(dataRow.endsWith(',')).toBe(true);
  });

  it('collects all keys across records with different shapes', () => {
    const data = [
      { id: '1', name: 'Alpha' },
      { id: '2', name: 'Beta', extra: 'x' },
    ];
    const header = convertToCSV(data, 'policies').split('\n')[0];
    expect(header).toContain('extra');
  });
});
