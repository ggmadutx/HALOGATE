import type { Express, Request, Response } from "express";
import { z } from "zod";
import { storage } from "../storage";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { cache } from "../lib/cache";
import {
  COMPREHENSIVE_PRIVACY_CONTROLS,
  getControlStats,
} from "../compliance-data/privacyControlsData";
import {
  insertPrivacyControlSchema,
  insertControlEvidenceSchema,
  insertControlAssessmentSchema,
  insertPrivacyLinterScanSchema,
} from "@shared/schema";
import { Document, Header } from "docx";
import crypto from "crypto";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerLevel2ComplianceControlRoutes(app: Express): void {
  // Privacy Controls Matrix (PCM) Routes
  // Sprint 3.3: Added caching for privacy controls list
  app.get(
    "/api/privacy-controls",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId || "";
        const cacheKey = `privacy-controls:list:${orgProfileId}`;

        // Try to get from cache
        const cached = await cache.get(cacheKey);
        if (cached) {
          return res.json(cached);
        }

        // Cache miss - fetch from database
        const controls = await storage.getPrivacyControls(orgProfileId);

        // Store in cache (10 minute TTL - controls change moderately)
        await cache.set(cacheKey, controls, { ttl: 600 });

        res.json(controls);
      } catch (error) {
        logger.error("Error fetching privacy controls:", error);
        res.status(500).json({ error: "Failed to fetch controls" });
      }
    }),
  );

  app.get(
    "/api/privacy-controls/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const tenantId = typeof req.query.tenantId === "string" ? req.query.tenantId : undefined;
        const control = await storage.getPrivacyControl(id);
        if (!control) {
          return res.status(404).json({ error: "Control not found" });
        }
        // Tenant authorization: platform staff (halogate_*) may read across
        // tenants only when an explicit tenantId is supplied AND it matches
        // the record's tenant. All other users must match their own tenant.
        const user = req.user as any;
        const userRole = user?.role;
        const isPlatformStaff =
          user?.isPlatformAdmin === true ||
          userRole === "halogate_admin" ||
          userRole === "halogate_support" ||
          userRole === "halogate_staff";
        if (isPlatformStaff) {
          if (!tenantId || control.orgProfileId !== tenantId) {
            return res.status(404).json({ error: "Control not found" });
          }
        } else {
          const dbUser = await storage.getUser(user?.claims?.sub);
          const userTenant = dbUser?.orgProfileId;
          if (!userTenant || control.orgProfileId !== userTenant) {
            return res.status(404).json({ error: "Control not found" });
          }
        }
        res.json(control);
      } catch (error) {
        logger.error("Error fetching privacy control:", error);
        res.status(500).json({ error: "Failed to fetch control" });
      }
    }),
  );

  app.post(
    "/api/privacy-controls",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyControlSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const control = await storage.createPrivacyControl(req.body);

        // Cache invalidation: Clear privacy controls cache
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        if (dbUser?.orgProfileId) {
          const { invalidatePrivacyControlCaches } = await import("./lib/cache-invalidation");
          await invalidatePrivacyControlCaches(dbUser.orgProfileId);
        }

        res.status(201).json(control);
      } catch (error) {
        logger.error("Error creating privacy control:", error);
        res.status(500).json({ error: "Failed to create control" });
      }
    }),
  );

  app.patch(
    "/api/privacy-controls/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyControlSchema.partial()),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const updateData: any = { ...req.body };
        if (req.body.status === "verified") {
          updateData.lastAssessedAt = new Date();
          updateData.lastAssessedBy = user?.claims?.sub;
        }
        const updated = await storage.updatePrivacyControl(id, updateData);
        if (!updated) {
          return res.status(404).json({ error: "Control not found" });
        }

        // Cache invalidation: Clear privacy controls cache
        const dbUser = await storage.getUser(user?.claims?.sub);
        if (dbUser?.orgProfileId) {
          const { invalidatePrivacyControlCaches } = await import("./lib/cache-invalidation");
          await invalidatePrivacyControlCaches(dbUser.orgProfileId);
        }

        res.json(updated);
      } catch (error) {
        logger.error("Error updating privacy control:", error);
        res.status(500).json({ error: "Failed to update control" });
      }
    }),
  );

  // Control Evidence Routes
  app.get(
    "/api/privacy-controls/:controlId/evidence",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlId } = req.params;
        const evidence = await storage.getControlEvidence(controlId);
        res.json(evidence);
      } catch (error) {
        logger.error("Error fetching control evidence:", error);
        res.status(500).json({ error: "Failed to fetch evidence" });
      }
    }),
  );

  app.post(
    "/api/privacy-controls/:controlId/evidence",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertControlEvidenceSchema.omit({ controlId: true })),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlId } = req.params;
        const user = req.user as any;
        const evidence = await storage.createControlEvidence({
          ...req.body,
          controlId,
          uploadedBy: user?.claims?.sub,
        });
        res.status(201).json(evidence);
      } catch (error) {
        logger.error("Error creating control evidence:", error);
        res.status(500).json({ error: "Failed to create evidence" });
      }
    }),
  );

  app.patch(
    "/api/control-evidence/:id",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const user = req.user as any;
        const updateData: any = { ...req.body };
        if (req.body.verifiedBy !== undefined) {
          updateData.verifiedBy = user?.claims?.sub;
          updateData.verifiedAt = new Date();
        }
        const updated = await storage.updateControlEvidence(id, updateData);
        if (!updated) {
          return res.status(404).json({ error: "Evidence not found" });
        }
        res.json(updated);
      } catch (error) {
        logger.error("Error updating control evidence:", error);
        res.status(500).json({ error: "Failed to update evidence" });
      }
    }),
  );

  app.delete(
    "/api/control-evidence/:id",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const deleted = await storage.deleteControlEvidence(id);
        if (!deleted) {
          return res.status(404).json({ error: "Evidence not found" });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error deleting control evidence:", error);
        res.status(500).json({ error: "Failed to delete evidence" });
      }
    }),
  );

  // Control Assessments Routes
  app.get(
    "/api/privacy-controls/:controlId/assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlId } = req.params;
        const user = req.user as any;
        const dbUser = user?.id ? await storage.getUser(user.id) : null;
        const orgProfileId = dbUser?.orgProfileId || undefined;
        const assessments = await storage.getControlAssessments(controlId, orgProfileId);
        res.json(assessments);
      } catch (error) {
        logger.error("Error fetching control assessments:", error);
        res.status(500).json({ error: "Failed to fetch assessments" });
      }
    }),
  );

  app.post(
    "/api/privacy-controls/:controlId/assessments",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertControlAssessmentSchema.omit({ controlId: true })),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { controlId } = req.params;
        const user = req.user as any;
        const assessment = await storage.createControlAssessment({
          ...req.body,
          controlId,
          assessorId: user?.claims?.sub,
        });
        res.status(201).json(assessment);
      } catch (error) {
        logger.error("Error creating control assessment:", error);
        res.status(500).json({ error: "Failed to create assessment" });
      }
    }),
  );

  // Privacy Linter Scans Routes
  app.get(
    "/api/privacy-linter-scans",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "auditor"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scans = await storage.getPrivacyLinterScans();
        res.json(scans);
      } catch (error) {
        logger.error("Error fetching privacy linter scans:", error);
        res.status(500).json({ error: "Failed to fetch scans" });
      }
    }),
  );

  app.post(
    "/api/privacy-linter-scans",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"),
    validateBody(insertPrivacyLinterScanSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const scan = await storage.createPrivacyLinterScan({
          ...req.body,
          scannedBy: user?.claims?.sub,
        });
        res.status(201).json(scan);
      } catch (error) {
        logger.error("Error creating privacy linter scan:", error);
        res.status(500).json({ error: "Failed to create scan" });
      }
    }),
  );

  // Privacy Linter - Run scan on code content
  app.post(
    "/api/privacy-linter-scans/analyze",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    async (req: Request, res: Response) => {
      try {
        const { code, fileName } = req.body;
        const user = req.user as any;

        if (!code || !fileName) {
          return res.status(400).json({ error: "Code and fileName are required" });
        }

        // Forbidden patterns from P-01 Privacy-by-Design Linter
        const forbiddenPatterns = [
          {
            name: "Email Address",
            pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
            severity: "high",
          },
          { name: "SSN Pattern", pattern: /\b\d{3}-\d{2}-\d{4}\b/g, severity: "critical" },
          {
            name: "Private Key",
            pattern: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g,
            severity: "critical",
          },
          { name: "AWS Access Key", pattern: /AKIA[0-9A-Z]{16}/g, severity: "critical" },
          {
            name: "Generic API Key",
            pattern: /[aA][pP][iI]_?[kK][eE][yY]\s*[:=]\s*['"][^'"]+['"]/g,
            severity: "high",
          },
          {
            name: "Password Field",
            pattern: /password\s*[:=]\s*['"][^'"]+['"]/gi,
            severity: "critical",
          },
          {
            name: "Phone Number",
            pattern: /\b\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
            severity: "medium",
          },
          { name: "Credit Card", pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, severity: "critical" },
          {
            name: "Console Log PII",
            pattern:
              /console\.(log|info|warn|error)\s*\([^)]*(?:email|password|ssn|phone|address|name)[^)]*\)/gi,
            severity: "high",
          },
          {
            name: "Hardcoded Secret",
            pattern: /(?:secret|token|key)\s*[:=]\s*['"][A-Za-z0-9+/=]{20,}['"]/gi,
            severity: "critical",
          },
          {
            name: "Wallet Address Logging",
            pattern: /console\.(log|info)\s*\([^)]*(?:wallet|address|0x[a-fA-F0-9]{40})[^)]*\)/gi,
            severity: "high",
          },
          {
            name: "Unencrypted PII Variable",
            pattern:
              /(?:const|let|var)\s+(?:userEmail|realName|userPhone|userSSN|userAddress)\s*=/gi,
            severity: "high",
          },
        ];

        const violations: Array<{
          pattern: string;
          match: string;
          line: number;
          severity: string;
        }> = [];
        const lines = code.split("\n");

        for (const { name, pattern, severity } of forbiddenPatterns) {
          lines.forEach((line: string, lineIndex: number) => {
            const matches = line.match(pattern);
            if (matches) {
              matches.forEach((match: string) => {
                violations.push({
                  pattern: name,
                  match: match.length > 50 ? match.substring(0, 50) + "..." : match,
                  line: lineIndex + 1,
                  severity,
                });
              });
            }
          });
        }

        const passed = violations.length === 0;
        const scanResult = passed ? "PASSED" : `FAILED: ${violations.length} violation(s) found`;

        // Save scan to database
        const scan = await storage.createPrivacyLinterScan({
          contractName: fileName,
          contractPath: fileName,
          scanResult,
          violations,
          scannedBy: user?.claims?.sub,
          passed,
        });

        res.json({
          scan,
          violations,
          passed,
          summary: {
            total: violations.length,
            critical: violations.filter((v) => v.severity === "critical").length,
            high: violations.filter((v) => v.severity === "high").length,
            medium: violations.filter((v) => v.severity === "medium").length,
          },
        });
      } catch (error) {
        logger.error("Error analyzing code:", error);
        res.status(500).json({ error: "Failed to analyze code" });
      }
    },
  );

  // Privacy Linter - Get pre-commit hook script
  app.get(
    "/api/privacy-linter/pre-commit-hook",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      const script = `#!/bin/bash
# Halogate P-01 Privacy-by-Design Linter
# Control: TECH-05 Zero-Knowledge Logs
# Framework: GDPR Art. 25 (Privacy by Design)

echo "Running Halogate Privacy Scan..."

# Email pattern detection
PII_EMAIL=$(git diff --cached | grep -E '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}')

# SSN pattern detection
PII_SSN=$(git diff --cached | grep -E '\\b[0-9]{3}-[0-9]{2}-[0-9]{4}\\b')

# Private key detection
SECRET_KEY=$(git diff --cached | grep -E '-----BEGIN.*PRIVATE KEY-----')

# AWS key detection
AWS_KEY=$(git diff --cached | grep -E 'AKIA[0-9A-Z]{16}')

# Console.log with PII
CONSOLE_PII=$(git diff --cached | grep -iE 'console\\.(log|info).*\\(.*email.*\\)')

if [ ! -z "$PII_EMAIL" ]; then
  echo "❌ HALOGATE ERROR: Potential PII (Email) detected in staged files."
  echo "Privacy Control TECH-05: All PII must be routed through the Halogate Vault."
  exit 1
fi

if [ ! -z "$PII_SSN" ]; then
  echo "❌ HALOGATE ERROR: SSN pattern detected in staged files."
  echo "Privacy Control: Social Security Numbers are classified as SECRET data."
  exit 1
fi

if [ ! -z "$SECRET_KEY" ]; then
  echo "❌ HALOGATE ERROR: Private key detected in staged files."
  echo "Privacy Control SEC-03: Use HSM/KMS for key management."
  exit 1
fi

if [ ! -z "$AWS_KEY" ]; then
  echo "❌ HALOGATE ERROR: AWS Access Key detected in staged files."
  echo "Privacy Control: Use environment variables or secrets manager."
  exit 1
fi

if [ ! -z "$CONSOLE_PII" ]; then
  echo "❌ HALOGATE ERROR: Console logging of PII detected."
  echo "Privacy Control TECH-05: Zero-Knowledge Logs required."
  exit 1
fi

echo "✅ Halogate Privacy Scan Passed."
exit 0`;

      res.setHeader("Content-Type", "text/plain");
      res.send(script);
    }),
  );

  // Privacy Linter - Get GitHub Actions workflow
  app.get(
    "/api/privacy-linter/github-action",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      const workflow = `name: Halogate Privacy Audit

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  halogate-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0

      - name: Halogate PII Pattern Scan
        run: |
          echo "🔒 Running Halogate Privacy Scan..."
          
          # Check for email patterns
          if grep -rE '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' --include="*.ts" --include="*.js" --include="*.sol" .; then
            echo "⚠️ Warning: Email pattern detected"
          fi
          
          # Check for SSN patterns
          if grep -rE '\\b[0-9]{3}-[0-9]{2}-[0-9]{4}\\b' --include="*.ts" --include="*.js" .; then
            echo "❌ Error: SSN pattern detected"
            exit 1
          fi
          
          # Check for private keys
          if grep -rE '-----BEGIN.*PRIVATE KEY-----' .; then
            echo "❌ Error: Private key detected"
            exit 1
          fi
          
          echo "✅ Halogate Privacy Scan Passed"

      - name: Halogate Secret & PII Deep Scan
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: \${{ github.event.repository.default_branch }}
          head: HEAD
          extra_args: --debug --only-verified`;

      res.setHeader("Content-Type", "text/plain");
      res.send(workflow);
    }),
  );

  // Seed default privacy controls if none exist
  app.post(
    "/api/privacy-controls/seed",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "User must complete onboarding first" });
        }

        const existing = await storage.getPrivacyControls(orgProfileId);
        if (existing.length > 0) {
          return res.status(400).json({ error: "Controls already exist" });
        }

        const defaultControls = [
          // Domain 1: Governance & Program Management
          {
            controlId: "GOV-01",
            domain: "governance" as const,
            title: "DPO Appointment",
            description:
              "Formal designation of a Data Protection Officer with direct board access. The DPO must have authority to oversee privacy compliance across all departments.",
            frameworkMapping: "GDPR Art. 37",
            evidenceRequired: [
              "DPO Appointment Letter",
              "Board Reporting Structure",
              "DPO Contact Registry",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "GOV-02",
            domain: "governance" as const,
            title: "Privacy Impact Assessment (DPIA)",
            description:
              "Mandatory DPIA for high-risk processing activities including wallet-identity linkage, cross-border transfers, and biometric processing.",
            frameworkMapping: "ISO 27701 6.3.1.1",
            evidenceRequired: ["DPIA Template", "Completed DPIA Records", "Risk Mitigation Plans"],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "GOV-03",
            domain: "governance" as const,
            title: "Vendor Risk Management",
            description:
              "Privacy-focused due diligence on all sub-processors including SOC 2/ISO 27001 verification and signed Data Processing Agreements.",
            frameworkMapping: "NIST ID.IM-P2",
            evidenceRequired: [
              "Vendor Risk Assessment Reports",
              "Signed DPAs",
              "Sub-processor Registry",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "GOV-04",
            domain: "governance" as const,
            title: "Records of Processing Activities (RoPA)",
            description:
              "Maintain an Article 30 compliant record of all data flows, processing activities, legal bases, and retention periods.",
            frameworkMapping: "GDPR Art. 30",
            evidenceRequired: [
              "RoPA Document",
              "Data Flow Diagrams",
              "Processing Activity Inventory",
            ],
            frequency: "monthly" as const,
            status: "not_implemented" as const,
          },
          // Domain 2: Data Lifecycle & Technical Privacy
          {
            controlId: "TECH-01",
            domain: "technical_privacy" as const,
            title: "Data Minimization",
            description:
              "Automatic truncation or hashing of PII at the ingest layer. Only collect data strictly necessary for the specified purpose.",
            frameworkMapping: "GDPR Art. 5(1)(c)",
            evidenceRequired: ["Ingest Layer Config", "Data Field Inventory", "Minimization Rules"],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "TECH-02",
            domain: "technical_privacy" as const,
            title: "Crypto-Erasure (Shredding)",
            description:
              "Verified deletion of encryption keys to render data unrecoverable. Keys must be destroyed using NIST SP 800-88 compliant methods.",
            frameworkMapping: "NIST PR.DS-P2",
            evidenceRequired: ["Key Deletion Logs", "Destruction Certificates", "Audit Trail"],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "TECH-03",
            domain: "technical_privacy" as const,
            title: "Pseudonymization",
            description:
              "Separation of PII from public wallet addresses using internal UUIDs. Linkage tables must be encrypted and access-controlled.",
            frameworkMapping: "ISO 27701 7.5.1",
            evidenceRequired: ["UUID Mapping Schema", "Encryption Config", "Access Logs"],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "TECH-04",
            domain: "technical_privacy" as const,
            title: "Data Residency (Geofencing)",
            description:
              "Technical geofencing to ensure EU data stays on EU servers. Implement region-based routing for all PII processing.",
            frameworkMapping: "SOC 2 (Privacy)",
            evidenceRequired: [
              "Infrastructure Diagram",
              "Geofencing Rules",
              "Region Compliance Report",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "TECH-05",
            domain: "technical_privacy" as const,
            title: "Zero-Knowledge Logs",
            description:
              "Scrubbing of emails, IPs, and other PII from all application and error logs before SIEM ingestion.",
            frameworkMapping: "NIST PR.AC-P1",
            evidenceRequired: [
              "Log Scrubbing Config",
              "Sample Redacted Logs",
              "SIEM Integration Docs",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          // Domain 3: Individual Rights
          {
            controlId: "RIGHT-01",
            domain: "individual_rights" as const,
            title: "DSAR Automation",
            description:
              "Programmatic fulfillment of Data Access and Portability requests within regulatory timeframes (30 days GDPR, 45 days CCPA).",
            frameworkMapping: "GDPR Art. 15/20",
            evidenceRequired: [
              "DSAR Workflow Docs",
              "Response Time Metrics",
              "Export Format Samples",
            ],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "RIGHT-02",
            domain: "individual_rights" as const,
            title: "Right to be Forgotten",
            description:
              "Automated crypto-shredding workflow triggered by account deletion requests. Must include verification and confirmation steps.",
            frameworkMapping: "GDPR Art. 17",
            evidenceRequired: [
              "Deletion Workflow",
              "Shredding Certificates",
              "User Confirmation Emails",
            ],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "RIGHT-03",
            domain: "individual_rights" as const,
            title: "Consent Preference Center",
            description:
              "Granular opt-in/opt-out controls for marketing, analytics, and third-party sharing. Must support withdrawal of consent.",
            frameworkMapping: "ISO 27701 7.3.2",
            evidenceRequired: [
              "Consent UI Screenshots",
              "Preference Database Schema",
              "Withdrawal Logs",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "RIGHT-04",
            domain: "individual_rights" as const,
            title: "Notice Transparency",
            description:
              "Just-in-time privacy notices at the point of data collection. Clear disclosure of purpose, retention, and rights.",
            frameworkMapping: "NIST GV.PO-P1",
            evidenceRequired: [
              "Privacy Notice Templates",
              "Collection Point Inventory",
              "User Survey Results",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          // Domain 4: Security & Incident Response
          {
            controlId: "SEC-01",
            domain: "security_incident" as const,
            title: "72-Hour Breach Notification",
            description:
              "Technical workflow to detect and report PII breaches to Data Protection Authorities within 72 hours of discovery.",
            frameworkMapping: "GDPR Art. 33",
            evidenceRequired: [
              "Incident Response Playbook",
              "Notification Templates",
              "DPA Contact Registry",
            ],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "SEC-02",
            domain: "security_incident" as const,
            title: "Need-to-Know Access Control (IAM)",
            description:
              "Strict need-to-know access to the PII Vault with multi-factor authentication required for all access.",
            frameworkMapping: "SOC 2 (Security)",
            evidenceRequired: [
              "IAM Policy Document",
              "MFA Enrollment Logs",
              "Access Review Reports",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "SEC-03",
            domain: "security_incident" as const,
            title: "Encryption-at-Rest",
            description:
              "AES-256 encryption for all data stored in the Halogate Vault. Keys must be managed in HSM or KMS.",
            frameworkMapping: "NIST PR.DS-P1",
            evidenceRequired: ["Encryption Configuration", "KMS/HSM Logs", "Key Rotation Schedule"],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "SEC-04",
            domain: "security_incident" as const,
            title: "Immutable Audit Logging",
            description:
              "Tamper-proof logs of every PII access or modification event. Logs must be retained for minimum 7 years.",
            frameworkMapping: "ISO 27001 A.12.4",
            evidenceRequired: [
              "Audit Log Samples",
              "Log Integrity Verification",
              "Retention Policy",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
        ];

        for (const control of defaultControls) {
          await storage.createPrivacyControl({ ...control, orgProfileId });
        }

        res
          .status(201)
          .json({ message: "Privacy controls seeded successfully", count: defaultControls.length });
      } catch (error) {
        logger.error("Error seeding privacy controls:", error);
        res.status(500).json({ error: "Failed to seed controls" });
      }
    }),
  );

  // Seed comprehensive industry-standard privacy controls (NIST, ISO 27701, SOC 2, Big 4)
  app.post(
    "/api/privacy-controls/seed/comprehensive",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "User must complete onboarding first" });
        }

        const existing = await storage.getPrivacyControls(orgProfileId);
        const existingIds = new Set(existing.map((c) => c.controlId));

        let addedCount = 0;
        let skippedCount = 0;

        for (const control of COMPREHENSIVE_PRIVACY_CONTROLS) {
          if (!existingIds.has(control.controlId)) {
            await storage.createPrivacyControl({ ...control, orgProfileId });
            addedCount++;
          } else {
            skippedCount++;
          }
        }

        const stats = getControlStats();

        res.status(201).json({
          message: "Comprehensive privacy controls seeded successfully",
          added: addedCount,
          skipped: skippedCount,
          total: COMPREHENSIVE_PRIVACY_CONTROLS.length,
          byDomain: stats.byDomain,
          frameworks: [
            "NIST Privacy Framework",
            "ISO 27701:2025",
            "SOC 2 Type II",
            "Big 4 Framework",
            "Blockchain-Specific",
          ],
        });
      } catch (error) {
        logger.error("Error seeding comprehensive privacy controls:", error);
        res.status(500).json({ error: "Failed to seed comprehensive controls" });
      }
    }),
  );

  // Get privacy controls statistics
  app.get("/api/privacy-controls/stats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      const orgProfileId = dbUser?.orgProfileId || "";
      const controls = await storage.getPrivacyControls(orgProfileId);
      const byDomain: Record<string, number> = {};
      const byStatus: Record<string, number> = {};
      const byFrequency: Record<string, number> = {};

      for (const control of controls) {
        byDomain[control.domain] = (byDomain[control.domain] || 0) + 1;
        byStatus[control.status || "not_implemented"] =
          (byStatus[control.status || "not_implemented"] || 0) + 1;
        byFrequency[control.frequency] = (byFrequency[control.frequency] || 0) + 1;
      }

      const verified = controls.filter((c) => c.status === "verified").length;
      const implemented = controls.filter(
        (c) => c.status === "implemented" || c.status === "verified",
      ).length;
      const complianceScore =
        controls.length > 0 ? Math.round((implemented / controls.length) * 100) : 0;

      res.json({
        total: controls.length,
        byDomain,
        byStatus,
        byFrequency,
        complianceScore,
        verified,
        implemented,
        inProgress: controls.filter((c) => c.status === "in_progress").length,
        notStarted: controls.filter((c) => c.status === "not_implemented").length,
      });
    } catch (error) {
      logger.error("Error fetching control stats:", error);
      res.status(500).json({ error: "Failed to fetch control statistics" });
    }
  });

  // Seed CIS Controls v8.1 - Control 3: Data Protection
  app.post(
    "/api/privacy-controls/seed/cis-v8",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        // CIS Critical Security Controls v8.1 - Control 3: Data Protection
        // Based on Data Management Policy Template v8.1
        const cisControls = [
          // CIS Safeguard 3.1 - Establish and Maintain Data Management Process
          {
            controlId: "CIS-3.1",
            domain: "governance" as const,
            title: "Establish and Maintain Data Management Process",
            description:
              "Establish and maintain a documented data management process that addresses data sensitivity, data ownership, handling procedures, retention limits, and disposal requirements. The process must be based on sensitivity classifications and retention standards aligned with legal, regulatory, and business requirements. The data management lifecycle includes: Data Acquisition (gathering and organizing information), Data Inventory (cataloging all enterprise data), Data Classification (assigning sensitivity levels), Data Protection (implementing security controls), Data Handling (secure processing/storage/transmission), and Data Disposal (secure removal from systems). Review and update documentation annually or when significant enterprise changes occur.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.1",
            evidenceRequired: [
              "Data Management Policy Document",
              "Data Classification Schema",
              "Data Retention Schedule",
              "Data Disposal Procedures",
              "Annual Review Records",
              "Data Owner Assignments",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          // CIS Safeguard 3.2 - Establish and Maintain a Data Inventory
          {
            controlId: "CIS-3.2",
            domain: "data_minimization" as const,
            title: "Establish and Maintain a Data Inventory",
            description:
              "Establish and maintain a comprehensive data inventory based on the enterprise's data management process. At minimum, inventory all sensitive data including: unique identifier (filename or ID), data type (Financial, PII, Trade Secrets, etc.), data owner (individual or business unit), data classification/label (sensitive vs. non-sensitive), data location (storage system), data retention period, and data format. For blockchain enterprises, include wallet-identity linkage data, on-chain vs. off-chain designations, and crypto-asset transaction records. Review and update inventory annually with priority on sensitive data.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.2",
            evidenceRequired: [
              "Data Inventory Spreadsheet/Database",
              "Data Owner Registry",
              "Sensitive Data Classification Records",
              "Data Location Mapping",
              "Inventory Review Logs",
              "Metadata Documentation",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          // CIS Safeguard 3.3 - Configure Data Access Control Lists
          {
            controlId: "CIS-3.3",
            domain: "access_control" as const,
            title: "Configure Data Access Control Lists",
            description:
              "Configure data access control lists (ACLs) based on a user's need-to-know principle. Apply access permissions to all data storage locations including: local file systems, remote file systems, centralized databases, cloud storage, enterprise applications, laptops, smartphones, and tablets. Access must be commensurate with user role and data sensitivity. For blockchain enterprises, implement wallet-based access controls, smart contract permission layers, and role-based access to PII vault systems. Regularly review and update ACLs to ensure principle of least privilege.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.3",
            evidenceRequired: [
              "Access Control List Documentation",
              "Role-Based Access Matrix",
              "Access Review Logs",
              "Permission Change Records",
              "Database ACL Exports",
              "Application Access Reports",
            ],
            frequency: "monthly" as const,
            status: "not_implemented" as const,
          },
          // CIS Safeguard 3.4 - Enforce Data Retention
          {
            controlId: "CIS-3.4",
            domain: "data_minimization" as const,
            title: "Enforce Data Retention",
            description:
              "Retain data according to the enterprise's documented data management process, establishing both minimum and maximum retention timelines. Consider legal requirements (GDPR, CCPA, financial regulations), regulatory mandates (SOX, HIPAA), and business needs. Create a data retention schedule that includes: department name, file type, data label/classification, media format, and retention period. For blockchain enterprises, address the immutability paradox by implementing crypto-shredding (key deletion) to render on-chain data unlinkable when retention periods expire. Document exceptions for data subject to legal holds.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.4",
            evidenceRequired: [
              "Data Retention Policy",
              "Retention Schedule by Data Type",
              "Legal/Regulatory Retention Requirements",
              "Retention Period Enforcement Logs",
              "Exception Documentation",
              "Crypto-Shredding Key Deletion Records",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          // CIS Safeguard 3.5 - Securely Dispose of Data
          {
            controlId: "CIS-3.5",
            domain: "data_minimization" as const,
            title: "Securely Dispose of Data",
            description:
              "Securely dispose of data as outlined in the enterprise's documented data management process, using methods commensurate with data sensitivity. Disposal methods by media type: (1) Paper/Printed Media: cross-cut shredding, locked shredding bins, or incineration; (2) SSDs/DVDs/USB: physical destruction via shredding, crushing, or disassembly; (3) HDDs/Magnetic Media: overwriting (sector-by-sector binary write) or physical destruction (crushing, degaussing); (4) Tape Cartridges: degaussing or physical destruction; (5) Cloud/Third-Party: request certified deletion methods and obtain proof of destruction. All destruction must be logged in the data inventory. For blockchain: implement crypto-shredding by destroying encryption keys per NIST SP 800-88 guidelines.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.5",
            evidenceRequired: [
              "Data Disposal Procedures Document",
              "Destruction Method Matrix by Media Type",
              "Destruction Certificates",
              "Disposal Audit Logs",
              "Third-Party Destruction Confirmations",
              "Crypto-Shredding Key Destruction Records",
              "NIST SP 800-88 Compliance Evidence",
            ],
            frequency: "per_request" as const,
            status: "not_implemented" as const,
          },
          // CIS Safeguard 3.6 - Encrypt Data on End-User Devices
          {
            controlId: "CIS-3.6",
            domain: "key_management" as const,
            title: "Encrypt Data on End-User Devices",
            description:
              "Encrypt all data on end-user devices containing sensitive data using full-disk encryption or file-level encryption. Approved encryption implementations include: Windows BitLocker, Apple FileVault, Linux dm-crypt/LUKS. Encryption must meet minimum standards: AES-256 for data at rest, TLS 1.2+ for data in transit. For blockchain enterprises, extend encryption requirements to hardware wallets, key storage systems, and any device with access to wallet-identity linkage data. Implement centralized key management and recovery procedures. Verify encryption status during device enrollment and periodic compliance checks.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.6",
            evidenceRequired: [
              "Encryption Policy Document",
              "Device Encryption Status Reports",
              "Encryption Configuration Standards",
              "Key Management Procedures",
              "Recovery Key Escrow Documentation",
              "Encryption Compliance Audit Logs",
            ],
            frequency: "continuous" as const,
            status: "not_implemented" as const,
          },
          // Additional CIS v8.1 Control 3 Implementation Group 1 Controls
          {
            controlId: "CIS-3.7",
            domain: "governance" as const,
            title: "Data Classification Labels",
            description:
              "Establish and enforce data classification labels for sensitive data based on legal, regulatory, and business requirements. At minimum, use two categories: Sensitive and Non-Sensitive. For mature enterprises, implement additional classification levels: Public (freely shareable), Internal (business use only), Confidential (restricted access), and Secret (highest protection). Labels must be consistently applied across all data formats and storage locations. For blockchain enterprises, classify: public on-chain data, pseudonymous wallet addresses, PII in off-chain vaults, and financial transaction records. Review classification schema annually and train all employees on proper labeling procedures.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.7 (IG2)",
            evidenceRequired: [
              "Data Classification Policy",
              "Classification Label Definitions",
              "Classification Application Guidelines",
              "Employee Training Records",
              "Classification Review Logs",
              "Label Enforcement Audit Reports",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
          {
            controlId: "CIS-3.8",
            domain: "logging" as const,
            title: "Document Data Flows",
            description:
              "Document data flows including how data enters, transits, and exits the enterprise. Data flow documentation must cover: data sources (internal creation, external acquisition, sensor collection), data destinations (storage systems, processing applications, third-party transfers), data transformations (aggregation, anonymization, encryption), and data egress points (APIs, file transfers, cloud services). For blockchain enterprises, document: on-chain transaction flows, off-chain data processing pipelines, wallet-identity linkage points, oracle data feeds, and cross-chain bridge transfers. Update data flow diagrams when significant changes occur and review annually.",
            frameworkMapping: "CIS Controls v8.1 Safeguard 3.8 (IG2)",
            evidenceRequired: [
              "Data Flow Diagrams",
              "Data Source Inventory",
              "Data Egress Point Registry",
              "Third-Party Data Transfer Agreements",
              "Transformation Process Documentation",
              "Annual Review Records",
            ],
            frequency: "annually" as const,
            status: "not_implemented" as const,
          },
        ];

        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        const orgProfileId = dbUser?.orgProfileId;

        if (!orgProfileId) {
          return res.status(400).json({ error: "User must complete onboarding first" });
        }

        let addedCount = 0;
        const existing = await storage.getPrivacyControls(orgProfileId);
        const existingIds = existing.map((c) => c.controlId);

        for (const control of cisControls) {
          if (!existingIds.includes(control.controlId)) {
            await storage.createPrivacyControl({ ...control, orgProfileId });
            addedCount++;
          }
        }

        res.status(201).json({
          message: "CIS Controls v8.1 seeded successfully",
          added: addedCount,
          total: cisControls.length,
          skipped: cisControls.length - addedCount,
        });
      } catch (error) {
        logger.error("Error seeding CIS controls:", error);
        res.status(500).json({ error: "Failed to seed CIS controls" });
      }
    }),
  );
}
