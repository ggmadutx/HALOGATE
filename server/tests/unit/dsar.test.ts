import { describe, it, expect, beforeEach, vi } from "vitest";
import { addDays, isBefore, isAfter } from "date-fns";

/**
 * DSAR (Data Subject Access Request) Processing Tests
 *
 * Tests for GDPR compliance logic including:
 * - 30-day response deadline (GDPR Article 12(3))
 * - Request validation
 * - Status transitions
 * - SLA tracking
 * - Multi-jurisdiction support
 * - Template management
 * - Ticket generation
 * - Extension handling
 */

describe("DSAR Processing", () => {
  describe("SLA Deadline Calculation", () => {
    it("should calculate 30-day deadline correctly", () => {
      const requestDate = new Date("2025-01-01T00:00:00Z");
      const expectedDeadline = addDays(requestDate, 30);

      expect(expectedDeadline).toEqual(new Date("2025-01-31T00:00:00Z"));
    });

    it("should mark request as within SLA when under 30 days", () => {
      const requestDate = new Date("2025-01-01");
      const checkDate = new Date("2025-01-15"); // 14 days later
      const deadline = addDays(requestDate, 30);

      const isWithinSLA = isBefore(checkDate, deadline);
      expect(isWithinSLA).toBe(true);
    });

    it("should mark request as SLA breach when over 30 days", () => {
      const requestDate = new Date("2025-01-01");
      const checkDate = new Date("2025-02-05"); // 35 days later
      const deadline = addDays(requestDate, 30);

      const isBreach = isAfter(checkDate, deadline);
      expect(isBreach).toBe(true);
    });
  });

  describe("DSAR Request Lifecycle", () => {
    it("should start in pending status", () => {
      const dsarRequest = {
        id: 1,
        status: "pending",
        createdAt: new Date(),
      };

      expect(dsarRequest.status).toBe("pending");
    });

    it("should allow valid status transitions", () => {
      const validTransitions = [
        { from: "pending", to: "in_progress" },
        { from: "in_progress", to: "completed" },
        { from: "in_progress", to: "rejected" },
        { from: "pending", to: "rejected" },
      ];

      validTransitions.forEach(({ from, to }) => {
        const isValid = isValidTransition(from, to);
        expect(isValid).toBe(true);
      });
    });

    it("should reject invalid status transitions", () => {
      const invalidTransitions = [
        { from: "completed", to: "pending" },
        { from: "completed", to: "in_progress" },
        { from: "rejected", to: "pending" },
        { from: "rejected", to: "in_progress" },
      ];

      invalidTransitions.forEach(({ from, to }) => {
        const isValid = isValidTransition(from, to);
        expect(isValid).toBe(false);
      });
    });
  });

  describe("DSAR Type Validation", () => {
    const validTypes = ["access", "rectification", "erasure", "portability", "restriction"];

    it("should accept all valid GDPR request types", () => {
      validTypes.forEach((type) => {
        expect(isValidDsarType(type)).toBe(true);
      });
    });

    it("should reject invalid request types", () => {
      const invalidTypes = ["invalid", "delete", "view", ""];

      invalidTypes.forEach((type) => {
        expect(isValidDsarType(type)).toBe(false);
      });
    });
  });

  describe("Priority Assignment", () => {
    it("should assign urgent priority to requests mentioning vulnerable data", () => {
      const sensitivePhrases = [
        "health data",
        "medical records",
        "biometric data",
        "genetic information",
      ];

      sensitivePhrases.forEach((phrase) => {
        const priority = calculatePriority(phrase);
        expect(priority).toBe("urgent");
      });
    });

    it("should assign high priority to requests from minors", () => {
      const requestData = {
        description: "I need my data",
        requesterAge: 15,
      };

      const priority = calculatePriority(requestData.description, requestData.requesterAge);
      expect(priority).toBe("high");
    });

    it("should assign normal priority to standard requests", () => {
      const standardRequest = "I would like to access my personal information";
      const priority = calculatePriority(standardRequest);
      expect(priority).toBe("normal");
    });
  });

  describe("Data Collection Scope", () => {
    it("should identify required data sources for access request", () => {
      const requestType = "access";
      const expectedSources = [
        "user_profiles",
        "activity_logs",
        "consent_records",
        "communications",
        "third_party_sharing",
      ];

      const sources = getRequiredDataSources(requestType);
      expect(sources).toEqual(expect.arrayContaining(expectedSources));
    });

    it("should identify minimal sources for erasure request", () => {
      const requestType = "erasure";
      const sources = getRequiredDataSources(requestType);

      // Erasure should identify what to delete, not collect everything
      expect(sources.length).toBeGreaterThan(0);
      expect(sources).toContain("user_profiles");
    });
  });

  describe("Response Template Selection", () => {
    it("should select appropriate template for access request", () => {
      const requestType = "access";
      const template = selectResponseTemplate(requestType);

      expect(template).toHaveProperty("subject");
      expect(template).toHaveProperty("body");
      expect(template.subject).toContain("Data Access Request");
    });

    it("should select rejection template when applicable", () => {
      const requestData = {
        type: "erasure",
        hasLegalObligation: true, // Cannot erase due to legal requirement
      };

      const template = selectResponseTemplate(requestData.type, requestData.hasLegalObligation);
      expect(template.subject).toContain("Unable to Process");
    });
  });

  // ============================================================================
  // ENHANCED TESTS
  // ============================================================================

  describe("Jurisdiction-Specific SLA", () => {
    it("should calculate 30-day deadline for GDPR", () => {
      const jurisdiction = "gdpr";
      const requestDate = new Date("2025-01-01");
      const deadline = calculateJurisdictionDeadline(jurisdiction, requestDate);

      expect(deadline).toEqual(addDays(requestDate, 30));
    });

    it("should calculate 45-day deadline for CCPA", () => {
      const jurisdiction = "ccpa";
      const requestDate = new Date("2025-01-01");
      const deadline = calculateJurisdictionDeadline(jurisdiction, requestDate);

      expect(deadline).toEqual(addDays(requestDate, 45));
    });

    it("should calculate 15-day deadline for LGPD", () => {
      const jurisdiction = "lgpd";
      const requestDate = new Date("2025-01-01");
      const deadline = calculateJurisdictionDeadline(jurisdiction, requestDate);

      expect(deadline).toEqual(addDays(requestDate, 15));
    });

    it("should calculate 15-day deadline for PIPL", () => {
      const jurisdiction = "pipl";
      const requestDate = new Date("2025-01-01");
      const deadline = calculateJurisdictionDeadline(jurisdiction, requestDate);

      expect(deadline).toEqual(addDays(requestDate, 15));
    });

    it("should default to 30 days for unknown jurisdiction", () => {
      const jurisdiction = "other";
      const requestDate = new Date("2025-01-01");
      const deadline = calculateJurisdictionDeadline(jurisdiction, requestDate);

      expect(deadline).toEqual(addDays(requestDate, 30));
    });
  });

  describe("Ticket Number Generation", () => {
    it("should generate unique ticket numbers", () => {
      const ticket1 = generateTicketNumber();
      const ticket2 = generateTicketNumber();

      expect(ticket1).not.toBe(ticket2);
      expect(ticket1).toMatch(/^DSAR-\d{4}-\d{3}$/);
    });

    it("should include year in ticket number", () => {
      const currentYear = new Date().getFullYear();
      const ticket = generateTicketNumber();

      expect(ticket).toContain(currentYear.toString());
    });

    it("should format ticket number correctly", () => {
      const ticket = generateTicketNumber();

      expect(ticket).toMatch(/^DSAR-\d{4}-\d{3}$/);
    });
  });

  describe("SLA Status Tracking", () => {
    it("should mark as on_track when > 3 days remaining", () => {
      const requestDate = new Date("2025-01-01");
      const currentDate = new Date("2025-01-10"); // 21 days remaining
      const deadline = addDays(requestDate, 30);

      const status = calculateSLAStatus(currentDate, deadline, false);
      expect(status).toBe("on_track");
    });

    it("should mark as at_risk when 0-3 days remaining", () => {
      const requestDate = new Date("2025-01-01");
      const currentDate = new Date("2025-01-29"); // 2 days remaining
      const deadline = addDays(requestDate, 30);

      const status = calculateSLAStatus(currentDate, deadline, false);
      expect(status).toBe("at_risk");
    });

    it("should mark as breached when past deadline", () => {
      const requestDate = new Date("2025-01-01");
      const currentDate = new Date("2025-02-05"); // 5 days past deadline
      const deadline = addDays(requestDate, 30);

      const status = calculateSLAStatus(currentDate, deadline, false);
      expect(status).toBe("breached");
    });

    it("should mark as extended when extension granted", () => {
      const requestDate = new Date("2025-01-01");
      const currentDate = new Date("2025-01-29");
      const deadline = addDays(requestDate, 30);

      const status = calculateSLAStatus(currentDate, deadline, true);
      expect(status).toBe("extended");
    });

    it("should mark as completed when request is closed", () => {
      const status = calculateSLAStatus(new Date(), new Date(), false, true);
      expect(status).toBe("completed");
    });
  });

  describe("Extension Handling", () => {
    it("should allow extension for GDPR requests", () => {
      const jurisdiction = "gdpr";
      const canExtend = isExtensionAllowed(jurisdiction);

      expect(canExtend).toBe(true);
    });

    it("should extend GDPR deadline to 60 days", () => {
      const jurisdiction = "gdpr";
      const requestDate = new Date("2025-01-01");
      const originalDeadline = addDays(requestDate, 30);
      const extendedDeadline = calculateExtendedDeadline(jurisdiction, originalDeadline);

      expect(extendedDeadline).toEqual(addDays(requestDate, 60));
    });

    it("should extend CCPA deadline to 90 days", () => {
      const jurisdiction = "ccpa";
      const requestDate = new Date("2025-01-01");
      const originalDeadline = addDays(requestDate, 45);
      const extendedDeadline = calculateExtendedDeadline(jurisdiction, originalDeadline);

      expect(extendedDeadline).toEqual(addDays(requestDate, 90));
    });

    it("should require extension reason", () => {
      const extensionData = {
        isExtended: true,
        extensionReason: "Complex request requires additional time",
      };

      expect(extensionData.extensionReason).toBeTruthy();
      expect(extensionData.extensionReason.length).toBeGreaterThan(10);
    });
  });

  describe("Request Type Validation", () => {
    it("should validate all DSAR types", () => {
      const types = ["access", "erasure", "portability", "rectification"];

      types.forEach((type) => {
        expect(isValidDsarType(type)).toBe(true);
      });
    });

    it("should reject invalid DSAR types", () => {
      const invalidTypes = ["delete", "view", "update", "invalid"];

      invalidTypes.forEach((type) => {
        expect(isValidDsarType(type)).toBe(false);
      });
    });
  });

  describe("Blockchain Disclosure", () => {
    it("should require blockchain disclosure for erasure requests with wallet", () => {
      const request = {
        type: "erasure",
        walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5",
        blockchainDisclosure: true,
      };

      expect(request.blockchainDisclosure).toBe(true);
    });

    it("should validate wallet address format", () => {
      const validWallet = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb5";
      const isValid = validateWalletAddress(validWallet);

      expect(isValid).toBe(true);
    });

    it("should reject invalid wallet addresses", () => {
      const invalidWallets = [
        "742d35Cc6634C0532925a3b844Bc9e7595f0bEb5", // Missing 0x
        "0x742d35Cc", // Too short
        "0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG", // Invalid characters
      ];

      invalidWallets.forEach((wallet) => {
        expect(validateWalletAddress(wallet)).toBe(false);
      });
    });
  });

  describe("Template Placeholder Replacement", () => {
    it("should replace requester name placeholder", () => {
      const template = "Dear {{requester_name}}, your request has been received.";
      const data = { requester_name: "John Doe" };

      const result = replacePlaceholders(template, data);
      expect(result).toBe("Dear John Doe, your request has been received.");
    });

    it("should replace multiple placeholders", () => {
      const template =
        "Hello {{requester_name}}, your ticket {{ticket_number}} is {{request_type}}.";
      const data = {
        requester_name: "Jane Smith",
        ticket_number: "DSAR-2025-001",
        request_type: "access",
      };

      const result = replacePlaceholders(template, data);
      expect(result).toContain("Jane Smith");
      expect(result).toContain("DSAR-2025-001");
      expect(result).toContain("access");
    });

    it("should leave unmatched placeholders as-is", () => {
      const template = "Dear {{requester_name}}, ref: {{unknown_field}}";
      const data = { requester_name: "John Doe" };

      const result = replacePlaceholders(template, data);
      expect(result).toContain("John Doe");
      expect(result).toContain("{{unknown_field}}");
    });
  });

  describe("Public Submission Validation", () => {
    it("should validate required fields for public submission", () => {
      const submission = {
        type: "access",
        requesterName: "John Doe",
        requesterEmail: "john@example.com",
        description: "I need access to my data",
      };

      const isValid = validatePublicSubmission(submission);
      expect(isValid).toBe(true);
    });

    it("should reject submission without required fields", () => {
      const invalidSubmissions = [
        { type: "access", requesterName: "John" }, // Missing email
        { requesterName: "John", requesterEmail: "john@example.com" }, // Missing type
        { type: "access", requesterEmail: "john@example.com" }, // Missing name
      ];

      invalidSubmissions.forEach((submission) => {
        expect(validatePublicSubmission(submission)).toBe(false);
      });
    });

    it("should validate email format", () => {
      const validEmails = ["test@example.com", "user+tag@domain.co.uk"];
      const invalidEmails = ["invalid", "test@", "@example.com", "test @example.com"];

      validEmails.forEach((email) => {
        expect(isValidEmail(email)).toBe(true);
      });

      invalidEmails.forEach((email) => {
        expect(isValidEmail(email)).toBe(false);
      });
    });
  });

  describe("Response Time Calculation", () => {
    it("should calculate response time in days", () => {
      const createdAt = new Date("2025-01-01");
      const completedAt = new Date("2025-01-15");

      const days = calculateResponseTime(createdAt, completedAt);
      expect(days).toBe(14);
    });

    it("should handle same-day completion", () => {
      const createdAt = new Date("2025-01-01T09:00:00");
      const completedAt = new Date("2025-01-01T17:00:00");

      const days = calculateResponseTime(createdAt, completedAt);
      expect(days).toBe(0);
    });
  });

  describe("SLA Breach Analytics", () => {
    it("calculates 100% compliance rate when all requests are on time", () => {
      const requests = [
        { completedAt: new Date("2025-01-20"), deadline: new Date("2025-01-31") },
        { completedAt: new Date("2025-01-25"), deadline: new Date("2025-01-31") },
        { completedAt: new Date("2025-01-28"), deadline: new Date("2025-01-31") },
      ];
      const rate = calculateComplianceRate(requests);
      expect(rate).toBe(100);
    });

    it("calculates 0% compliance rate when all requests breach", () => {
      const requests = [
        { completedAt: new Date("2025-02-05"), deadline: new Date("2025-01-31") },
        { completedAt: new Date("2025-02-10"), deadline: new Date("2025-01-31") },
      ];
      const rate = calculateComplianceRate(requests);
      expect(rate).toBe(0);
    });

    it("calculates partial compliance rate correctly", () => {
      const requests = [
        { completedAt: new Date("2025-01-20"), deadline: new Date("2025-01-31") }, // on time
        { completedAt: new Date("2025-01-20"), deadline: new Date("2025-01-31") }, // on time
        { completedAt: new Date("2025-02-05"), deadline: new Date("2025-01-31") }, // breach
        { completedAt: new Date("2025-02-10"), deadline: new Date("2025-01-31") }, // breach
      ];
      const rate = calculateComplianceRate(requests);
      expect(rate).toBe(50);
    });

    it("returns 100 for an empty request list", () => {
      const rate = calculateComplianceRate([]);
      expect(rate).toBe(100);
    });

    it("flags a request as urgent when it breaches SLA", () => {
      const deadline = new Date("2025-01-31");
      const evaluationDate = new Date("2025-02-05");
      expect(isUrgentBreach(evaluationDate, deadline)).toBe(true);
    });

    it("does not flag on-time requests as urgent", () => {
      const deadline = new Date("2025-01-31");
      const evaluationDate = new Date("2025-01-20");
      expect(isUrgentBreach(evaluationDate, deadline)).toBe(false);
    });

    it("flags requests within 24 hours of deadline as urgent", () => {
      const deadline = new Date("2025-01-31T12:00:00Z");
      const evaluationDate = new Date("2025-01-31T00:00:00Z"); // 12h remaining
      expect(isUrgentBreach(evaluationDate, deadline)).toBe(true);
    });
  });

  describe("Extension Notification Timing", () => {
    it("allows extension notification when within the initial GDPR window", () => {
      const requestDate = new Date("2025-01-01");
      const initialDeadline = addDays(requestDate, 30);
      const notificationDate = new Date("2025-01-15"); // day 14 — well within 30 days
      expect(isExtensionNotificationTimely(notificationDate, initialDeadline)).toBe(true);
    });

    it("rejects extension notification sent after the initial deadline", () => {
      const requestDate = new Date("2025-01-01");
      const initialDeadline = addDays(requestDate, 30);
      const notificationDate = new Date("2025-02-05"); // after deadline — too late
      expect(isExtensionNotificationTimely(notificationDate, initialDeadline)).toBe(false);
    });

    it("accepts extension notification sent on the deadline day itself", () => {
      const requestDate = new Date("2025-01-01");
      const initialDeadline = addDays(requestDate, 30); // 2025-01-31
      const notificationDate = new Date("2025-01-31");
      expect(isExtensionNotificationTimely(notificationDate, initialDeadline)).toBe(true);
    });

    it("CCPA extended deadline does not exceed 90 days from request", () => {
      const requestDate = new Date("2025-01-01");
      const initialDeadline = addDays(requestDate, 45);
      const extendedDeadline = calculateExtendedDeadline("ccpa", initialDeadline);
      const totalDays = calculateResponseTime(requestDate, extendedDeadline);
      expect(totalDays).toBeLessThanOrEqual(90);
    });

    it("GDPR extended deadline does not exceed 60 days from request", () => {
      const requestDate = new Date("2025-01-01");
      const initialDeadline = addDays(requestDate, 30);
      const extendedDeadline = calculateExtendedDeadline("gdpr", initialDeadline);
      const totalDays = calculateResponseTime(requestDate, extendedDeadline);
      expect(totalDays).toBeLessThanOrEqual(60);
    });
  });
});

// Helper functions for tests
function isValidTransition(from: string, to: string): boolean {
  const validTransitions: Record<string, string[]> = {
    pending: ["in_progress", "rejected"],
    in_progress: ["completed", "rejected"],
    completed: [],
    rejected: [],
  };

  return validTransitions[from]?.includes(to) || false;
}

function isValidDsarType(type: string): boolean {
  const validTypes = ["access", "rectification", "erasure", "portability", "restriction"];
  return validTypes.includes(type);
}

function calculatePriority(description: string, age?: number): "normal" | "high" | "urgent" {
  const sensitiveKeywords = ["health", "medical", "biometric", "genetic"];

  if (sensitiveKeywords.some((keyword) => description.toLowerCase().includes(keyword))) {
    return "urgent";
  }

  if (age !== undefined && age < 18) {
    return "high";
  }

  return "normal";
}

function getRequiredDataSources(requestType: string): string[] {
  const baseSources = ["user_profiles", "activity_logs", "consent_records"];

  if (requestType === "access") {
    return [...baseSources, "communications", "third_party_sharing", "audit_logs"];
  }

  return baseSources;
}

function selectResponseTemplate(
  requestType: string,
  hasLegalObligation?: boolean,
): { subject: string; body: string } {
  if (hasLegalObligation) {
    return {
      subject: "Unable to Process Your Request",
      body: "We are unable to fulfill your request due to legal obligations.",
    };
  }

  if (requestType === "access") {
    return {
      subject: "Your Data Access Request Response",
      body: "Attached you will find all personal data we hold about you.",
    };
  }

  return {
    subject: "Request Processed",
    body: "Your request has been processed.",
  };
}

// Enhanced helper functions
function calculateJurisdictionDeadline(jurisdiction: string, requestDate: Date): Date {
  const sladays: Record<string, number> = {
    gdpr: 30,
    uk_gdpr: 30,
    ccpa: 45,
    cpra: 45,
    lgpd: 15,
    pipl: 15,
    vcdpa: 45,
    cpa: 45,
    ctdpa: 45,
    ucpa: 45,
    other: 30,
  };

  const days = sladays[jurisdiction] || 30;
  return addDays(requestDate, days);
}

function generateTicketNumber(): string {
  const year = new Date().getFullYear();
  const sequence = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `DSAR-${year}-${sequence}`;
}

function calculateSLAStatus(
  currentDate: Date,
  deadline: Date,
  isExtended: boolean,
  isCompleted?: boolean,
): string {
  if (isCompleted) {
    return "completed";
  }

  if (isExtended) {
    return "extended";
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysRemaining = Math.ceil((deadline.getTime() - currentDate.getTime()) / msPerDay);

  if (daysRemaining < 0) {
    return "breached";
  }

  if (daysRemaining <= 3) {
    return "at_risk";
  }

  return "on_track";
}

function isExtensionAllowed(jurisdiction: string): boolean {
  const allowExtension = ["gdpr", "uk_gdpr", "ccpa", "cpra", "vcdpa", "cpa", "ctdpa", "ucpa"];
  return allowExtension.includes(jurisdiction);
}

function calculateExtendedDeadline(jurisdiction: string, originalDeadline: Date): Date {
  const extensionDays: Record<string, number> = {
    gdpr: 30, // 30 + 30 = 60 total
    uk_gdpr: 30,
    ccpa: 45, // 45 + 45 = 90 total
    cpra: 45,
    vcdpa: 45,
    cpa: 45,
    ctdpa: 45,
    ucpa: 45,
  };

  const days = extensionDays[jurisdiction] || 30;
  return addDays(originalDeadline, days);
}

function validateWalletAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

function replacePlaceholders(template: string, data: Record<string, string>): string {
  let result = template;
  Object.keys(data).forEach((key) => {
    const placeholder = `{{${key}}}`;
    result = result.replace(new RegExp(placeholder, "g"), data[key]);
  });
  return result;
}

function validatePublicSubmission(submission: any): boolean {
  return !!(submission.type && submission.requesterName && submission.requesterEmail);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function calculateResponseTime(createdAt: Date, completedAt: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((completedAt.getTime() - createdAt.getTime()) / msPerDay);
}

function calculateComplianceRate(requests: Array<{ completedAt: Date; deadline: Date }>): number {
  if (requests.length === 0) return 100;
  const onTime = requests.filter((r) => !isAfter(r.completedAt, r.deadline)).length;
  return Math.round((onTime / requests.length) * 100);
}

function isUrgentBreach(evaluationDate: Date, deadline: Date): boolean {
  const msPerHour = 60 * 60 * 1000;
  const hoursRemaining = (deadline.getTime() - evaluationDate.getTime()) / msPerHour;
  return hoursRemaining <= 24; // at risk within 24 h or already breached
}

function isExtensionNotificationTimely(notificationDate: Date, initialDeadline: Date): boolean {
  return !isAfter(notificationDate, initialDeadline);
}
