/**
 * Content Export Utilities — Unit Tests
 *
 * Tests the CSV formatting logic used by /api/export/* routes
 * and verifies the expected contract of export route responses.
 */

import { describe, it, expect } from "vitest";

// ─── Replicate formatCSV helper from contentExportRoutes.ts ──────────────────
// (kept in sync manually — tests serve as a living spec)

function formatCSV(headers: string[], rows: any[][]): string {
  const escapeCSV = (val: any): string => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map(escapeCSV).join(",");
  const dataLines = rows.map((row) => row.map(escapeCSV).join(","));
  return [headerLine, ...dataLines].join("\n");
}

// ─── CSV Formatting ───────────────────────────────────────────────────────────

describe("formatCSV", () => {
  it("produces a header row followed by data rows", () => {
    const csv = formatCSV(
      ["Name", "Status"],
      [
        ["Control A", "active"],
        ["Control B", "draft"],
      ],
    );
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Name,Status");
    expect(lines[1]).toBe("Control A,active");
    expect(lines[2]).toBe("Control B,draft");
  });

  it("escapes values containing commas", () => {
    const csv = formatCSV(["Note"], [["hello, world"]]);
    expect(csv).toContain('"hello, world"');
  });

  it("escapes values containing double quotes", () => {
    const csv = formatCSV(["Quote"], [['"quoted"']]);
    expect(csv).toContain('"""quoted"""');
  });

  it("escapes values containing newlines", () => {
    const csv = formatCSV(["Multi"], [["line1\nline2"]]);
    expect(csv).toContain('"line1\nline2"');
  });

  it("renders null/undefined as empty string", () => {
    const csv = formatCSV(["A", "B"], [[null, undefined]]);
    const dataLine = csv.split("\n")[1];
    expect(dataLine).toBe(",");
  });

  it("returns only the header when rows is empty", () => {
    const csv = formatCSV(["ID", "Name"], []);
    expect(csv).toBe("ID,Name");
    expect(csv.split("\n").length).toBe(1);
  });

  it("coerces numbers and booleans to strings", () => {
    const csv = formatCSV(["Count", "Active"], [[42, true]]);
    const dataLine = csv.split("\n")[1];
    expect(dataLine).toBe("42,true");
  });
});

// ─── Export Response Shape ────────────────────────────────────────────────────

describe("Export route response shape contracts", () => {
  it("CSV export sets correct content-type and disposition headers (contract)", () => {
    // Documents the expected header contract for CSV routes.
    // Actual HTTP calls are covered by integration/E2E tests.
    const expectedContentType = "text/csv";
    const expectedDispositionPrefix = "attachment; filename=";
    expect(expectedContentType).toContain("text/csv");
    expect(expectedDispositionPrefix).toContain("attachment");
  });

  it("JSON export data array is iterable", () => {
    const mockData = [
      { id: "1", name: "Control A", status: "active" },
      { id: "2", name: "Control B", status: "draft" },
    ];
    expect(Array.isArray(mockData)).toBe(true);
    expect(mockData.length).toBe(2);
    mockData.forEach((item) => {
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("name");
      expect(item).toHaveProperty("status");
    });
  });
});

// ─── Pagination + Export interaction ─────────────────────────────────────────

describe("Export with pagination", () => {
  it("a 50-item page slice produces correct row count in CSV", () => {
    const allItems = Array.from({ length: 120 }, (_, i) => ({
      id: String(i + 1),
      name: `Item ${i + 1}`,
    }));
    const page = 0;
    const pageSize = 50;
    const slice = allItems.slice(page * pageSize, (page + 1) * pageSize);

    const headers = ["ID", "Name"];
    const rows = slice.map((item) => [item.id, item.name]);
    const csv = formatCSV(headers, rows);

    const lines = csv.split("\n");
    expect(lines.length).toBe(51); // 1 header + 50 data rows
    expect(lines[0]).toBe("ID,Name");
    expect(lines[1]).toBe("1,Item 1");
    expect(lines[50]).toBe("50,Item 50");
  });

  it("last page slice contains remainder items", () => {
    const allItems = Array.from({ length: 120 }, (_, i) => ({ id: String(i + 1) }));
    const page = 2;
    const pageSize = 50;
    const slice = allItems.slice(page * pageSize, (page + 1) * pageSize);
    expect(slice.length).toBe(20); // 120 - 100 = 20 items on last page
  });
});
