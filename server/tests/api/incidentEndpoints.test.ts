import { describe, it, expect, vi } from "vitest";
import { z } from "zod";

const assignIncidentSchema = z.object({
  assigneeId: z.string().min(1),
  assigneeName: z.string().min(1),
  notes: z.string().optional(),
});

const escalateIncidentSchema = z.object({
  newSeverity: z.enum(["low", "medium", "high", "critical"]),
  reason: z.string().min(1),
  escalatedTo: z.string().optional(),
});

const resolveIncidentSchema = z.object({
  resolution: z.string().min(1),
  rootCause: z.string().min(1),
  lessonsLearned: z.string().optional(),
  preventiveMeasures: z.string().optional(),
});

const closeIncidentSchema = z.object({
  closingNotes: z.string().optional(),
  closedBy: z.string().optional(),
});

function validateStatusTransition(
  currentStatus: string,
  action: "resolve" | "close",
): { valid: boolean; error?: string } {
  if (action === "resolve") {
    if (currentStatus === "closed") {
      return { valid: false, error: "Cannot resolve a closed incident" };
    }
    return { valid: true };
  }

  if (action === "close") {
    if (currentStatus !== "recovered") {
      return {
        valid: false,
        error: `Incident must be resolved before closing. Current status: ${currentStatus}`,
      };
    }
    return { valid: true };
  }

  return { valid: false, error: "Unknown action" };
}

describe("Incident API Validation", () => {
  describe("Assign Incident Schema", () => {
    it("should validate valid assignment data", () => {
      const result = assignIncidentSchema.safeParse({
        assigneeId: "user-123",
        assigneeName: "John Doe",
      });
      expect(result.success).toBe(true);
    });

    it("should accept optional notes", () => {
      const result = assignIncidentSchema.safeParse({
        assigneeId: "user-123",
        assigneeName: "John Doe",
        notes: "Urgent assignment",
      });
      expect(result.success).toBe(true);
    });

    it("should reject empty assigneeId", () => {
      const result = assignIncidentSchema.safeParse({
        assigneeId: "",
        assigneeName: "John Doe",
      });
      expect(result.success).toBe(false);
    });

    it("should reject missing assigneeName", () => {
      const result = assignIncidentSchema.safeParse({
        assigneeId: "user-123",
      });
      expect(result.success).toBe(false);
    });

    it("should reject empty body", () => {
      const result = assignIncidentSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe("Escalate Incident Schema", () => {
    it("should validate valid escalation data", () => {
      const result = escalateIncidentSchema.safeParse({
        newSeverity: "critical",
        reason: "Data breach detected",
      });
      expect(result.success).toBe(true);
    });

    it("should accept all severity levels", () => {
      const severities = ["low", "medium", "high", "critical"] as const;
      severities.forEach((severity) => {
        const result = escalateIncidentSchema.safeParse({
          newSeverity: severity,
          reason: "Test escalation",
        });
        expect(result.success).toBe(true);
      });
    });

    it("should reject invalid severity", () => {
      const result = escalateIncidentSchema.safeParse({
        newSeverity: "extreme",
        reason: "Test",
      });
      expect(result.success).toBe(false);
    });

    it("should reject empty reason", () => {
      const result = escalateIncidentSchema.safeParse({
        newSeverity: "high",
        reason: "",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Resolve Incident Schema", () => {
    it("should validate valid resolution data", () => {
      const result = resolveIncidentSchema.safeParse({
        resolution: "Issue resolved by patching the vulnerability",
        rootCause: "Misconfigured firewall rule",
      });
      expect(result.success).toBe(true);
    });

    it("should accept optional lessons learned", () => {
      const result = resolveIncidentSchema.safeParse({
        resolution: "Fixed",
        rootCause: "Bug",
        lessonsLearned: "Need better monitoring",
        preventiveMeasures: "Added alerts",
      });
      expect(result.success).toBe(true);
    });

    it("should reject missing resolution", () => {
      const result = resolveIncidentSchema.safeParse({
        rootCause: "Bug",
      });
      expect(result.success).toBe(false);
    });

    it("should reject missing rootCause", () => {
      const result = resolveIncidentSchema.safeParse({
        resolution: "Fixed",
      });
      expect(result.success).toBe(false);
    });

    it("should reject empty body", () => {
      const result = resolveIncidentSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe("Close Incident Schema", () => {
    it("should validate valid closing data", () => {
      const result = closeIncidentSchema.safeParse({
        closingNotes: "Incident fully resolved",
        closedBy: "admin-user",
      });
      expect(result.success).toBe(true);
    });

    it("should accept empty body (all fields optional)", () => {
      const result = closeIncidentSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });

  describe("Status Transitions", () => {
    it("should allow resolving an open incident", () => {
      const result = validateStatusTransition("open", "resolve");
      expect(result.valid).toBe(true);
    });

    it("should allow resolving an investigating incident", () => {
      const result = validateStatusTransition("investigating", "resolve");
      expect(result.valid).toBe(true);
    });

    it("should not allow resolving a closed incident", () => {
      const result = validateStatusTransition("closed", "resolve");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("Cannot resolve a closed incident");
    });

    it("should allow closing a recovered incident", () => {
      const result = validateStatusTransition("recovered", "close");
      expect(result.valid).toBe(true);
    });

    it("should not allow closing an open incident", () => {
      const result = validateStatusTransition("open", "close");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("must be resolved before closing");
    });

    it("should not allow closing an investigating incident", () => {
      const result = validateStatusTransition("investigating", "close");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("must be resolved before closing");
    });

    it("should include current status in close error message", () => {
      const result = validateStatusTransition("open", "close");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("open");
    });
  });
});
