/**
 * Export Endpoints — Unit Tests
 *
 * Tests the CSV column contracts and formatting for all export route types.
 * Replicates formatCSV inline (kept in sync with contentExportRoutes.ts).
 */

import { describe, it, expect } from "vitest";

// ─── Replicate formatCSV from contentExportRoutes.ts ─────────────────────────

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

// ─── Column contract helpers ──────────────────────────────────────────────────

const CONTROLS_HEADERS = [
  "ID",
  "Name",
  "Description",
  "Category",
  "Framework",
  "Status",
  "Priority",
  "Implementation Status",
];
const POLICIES_HEADERS = [
  "ID",
  "Title",
  "Type",
  "Status",
  "Version",
  "Created At",
  "Updated At",
  "Owner",
];
const EVIDENCE_HEADERS = [
  "ID",
  "Title",
  "Document Type",
  "Status",
  "File Name",
  "Uploaded By",
  "Created At",
  "Expiry Date",
  "Linked Controls",
];
const AUDIT_TRAIL_HEADERS = [
  "ID",
  "Action",
  "Entity Type",
  "Entity ID",
  "User ID",
  "Changes",
  "IP Address",
  "Created At",
];

// ─── Controls export ──────────────────────────────────────────────────────────

describe("Controls CSV export", () => {
  it("produces the correct column headers", () => {
    const csv = formatCSV(CONTROLS_HEADERS, []);
    expect(csv).toBe(CONTROLS_HEADERS.join(","));
  });

  it("row count matches input array", () => {
    const rows = [
      [
        "ctrl-1",
        "Access Control",
        "Restrict access",
        "Technical",
        "ISO 27001",
        "active",
        "high",
        "implemented",
      ],
      [
        "ctrl-2",
        "Encryption",
        "Encrypt at rest",
        "Technical",
        "SOC 2",
        "active",
        "critical",
        "in_progress",
      ],
    ];
    const csv = formatCSV(CONTROLS_HEADERS, rows);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(3); // 1 header + 2 data rows
  });

  it("null implementation status renders as empty string", () => {
    const rows = [
      ["ctrl-3", "Audit Logging", "Log events", "Technical", "ISO 27001", "draft", "medium", null],
    ];
    const csv = formatCSV(CONTROLS_HEADERS, rows);
    expect(csv.split("\n")[1]).toMatch(/,$/); // last field is empty
  });
});

// ─── Policies export ──────────────────────────────────────────────────────────

describe("Policies CSV export", () => {
  it("produces the correct column headers", () => {
    const csv = formatCSV(POLICIES_HEADERS, []);
    expect(csv).toBe(POLICIES_HEADERS.join(","));
  });

  it("ISO date strings are preserved verbatim", () => {
    const isoDate = "2025-06-01T00:00:00.000Z";
    const rows = [
      ["pol-1", "Privacy Policy", "privacy", "active", "2.0", isoDate, isoDate, "admin"],
    ];
    const csv = formatCSV(POLICIES_HEADERS, rows);
    expect(csv).toContain(isoDate);
  });

  it("policy title containing a comma is quoted", () => {
    const rows = [["pol-2", "Access, Audit Policy", "security", "draft", "1.0", "", "", "owner"]];
    const csv = formatCSV(POLICIES_HEADERS, rows);
    expect(csv).toContain('"Access, Audit Policy"');
  });
});

// ─── Evidence export ──────────────────────────────────────────────────────────

describe("Evidence CSV export", () => {
  it("produces the correct column headers", () => {
    const csv = formatCSV(EVIDENCE_HEADERS, []);
    expect(csv).toBe(EVIDENCE_HEADERS.join(","));
  });

  it("linked controls field with multiple IDs is quoted when it contains commas", () => {
    const rows = [
      [
        "ev-1",
        "SOC 2 Report",
        "report",
        "approved",
        "soc2.pdf",
        "auditor",
        "2025-01-01",
        "",
        "ctrl-1, ctrl-2",
      ],
    ];
    const csv = formatCSV(EVIDENCE_HEADERS, rows);
    expect(csv).toContain('"ctrl-1, ctrl-2"');
  });

  it("undefined expiry date renders as empty string", () => {
    const rows = [
      [
        "ev-2",
        "Screenshot",
        "screenshot",
        "pending",
        "img.png",
        "user",
        "2025-03-01",
        undefined,
        "",
      ],
    ];
    const csv = formatCSV(EVIDENCE_HEADERS, rows);
    const dataRow = csv.split("\n")[1];
    // expiry date (index 7) should be empty between the two surrounding commas
    const fields = dataRow.split(",");
    expect(fields[7]).toBe("");
  });
});

// ─── Audit trail export ───────────────────────────────────────────────────────

describe("Audit trail CSV export", () => {
  it("produces the correct column headers", () => {
    const csv = formatCSV(AUDIT_TRAIL_HEADERS, []);
    expect(csv).toBe(AUDIT_TRAIL_HEADERS.join(","));
  });

  it("changes field with JSON-like content is quoted when it contains double quotes", () => {
    const rows = [
      [
        "log-1",
        "UPDATE",
        "policy",
        "pol-1",
        "user-1",
        '{"field":"value"}',
        "127.0.0.1",
        "2025-01-01",
      ],
    ];
    const csv = formatCSV(AUDIT_TRAIL_HEADERS, rows);
    expect(csv).toContain('"{');
  });

  it("full 50-row export has correct line count", () => {
    const rows = Array.from({ length: 50 }, (_, i) => [
      `log-${i}`,
      "VIEW",
      "control",
      `ctrl-${i}`,
      "user-1",
      "",
      "10.0.0.1",
      "2025-01-01",
    ]);
    const csv = formatCSV(AUDIT_TRAIL_HEADERS, rows);
    expect(csv.split("\n")).toHaveLength(51); // 1 header + 50 rows
  });
});
