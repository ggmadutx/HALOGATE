import { sql } from "drizzle-orm";
import { db } from "../db";
import { complianceFrameworks } from "../../shared/schema";
import { logger } from "../logger";
import {
  HIPAA_CONTROLS,
  GLBA_CONTROLS,
  CIS_CONTROLS_V8,
  FFIEC_CONTROLS,
  HITRUST_CSF_CONTROLS,
  BLOCKCHAIN_PRIVACY_CONTROLS,
  type ComprehensiveControl,
} from "../compliance-data/comprehensive-controls-library";
import {
  NIST_AI_RMF_CONTROLS,
  ISO_42001_CONTROLS,
} from "../ai/ai-framework-controls";
import { IAM_ACCESS_REVIEW_CONTROLS } from "../compliance-data/iam-access-review-controls";

/**
 * Wires the pre-authored control sets in `comprehensive-controls-library.ts`
 * (and its companion files) into the live `compliance_controls` table.
 *
 * Strategy
 * --------
 * Only seed sets that are **not** already populated under another seed path,
 * to avoid duplicating frameworks like NIST CSF 2.0, ISO 27001:2022, SOC 2,
 * GDPR, PCI DSS, MiCA, DORA, NIS2, EU AI Act, etc. — those already have
 * full control inventories from earlier seeders.
 *
 * Fresh sets shipped here:
 *   - HIPAA               (framework row exists, 0 controls today → +71)
 *   - GLBA Safeguards     (framework row exists, 0 controls today → +35)
 *   - CIS Controls v8     (framework row exists, 0 controls today → +129)
 *   - FFIEC IT Handbook   (NEW framework row + 53 controls)
 *   - HITRUST CSF v11     (framework row exists, 8 → +56 additive controlIds)
 *   - Blockchain Privacy  (NEW framework row + 15 controls)
 *   - NIST AI RMF 1.0     (NEW framework row + ~38 controls)
 *   - ISO/IEC 42001:2023  (NEW framework row + ~31 controls)
 *   - IAM Access Review   (NEW framework row + 25 controls)
 *
 * All inserts use `onConflictDoNothing` on the unique controlId / shortCode
 * keys so the seed is restart-safe and additive.
 */

interface FrameworkSeed {
  shortCode: string;
  name: string;
  description: string;
  jurisdiction: string;
  // DB enum is currently {security, privacy, operational, blockchain} — broader
  // categories declared in shared/schema/core.ts have never been pushed.
  category: "security" | "privacy" | "operational" | "blockchain";
  blockchainRelevant: boolean;
  estimatedMonths: number;
  ensureRow: boolean; // true → insert framework row if missing
}

interface ControlSetEntry {
  fw: FrameworkSeed;
  controls: ComprehensiveControl[];
}

const CONTROL_SETS: ControlSetEntry[] = [
  {
    fw: {
      shortCode: "HIPAA",
      name: "HIPAA",
      description:
        "Health Insurance Portability and Accountability Act — Privacy, Security, and Breach Notification Rules covering protected health information (PHI). 45 CFR Parts 160 and 164.",
      jurisdiction: "United States",
      category: "privacy",
      blockchainRelevant: false,
      estimatedMonths: 9,
      ensureRow: false, // already exists
    },
    controls: HIPAA_CONTROLS,
  },
  {
    fw: {
      shortCode: "GLBA",
      name: "GLBA",
      description:
        "Gramm-Leach-Bliley Act — Safeguards Rule (16 CFR 314) and Privacy Rule (16 CFR 313). Includes the FTC Safeguards Rule 2023 amendments requiring a designated Qualified Individual, written information security program, MFA, encryption, and incident-response plan.",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 6,
      ensureRow: false, // already exists
    },
    controls: GLBA_CONTROLS,
  },
  {
    fw: {
      shortCode: "CIS-V8",
      name: "CIS Controls v8",
      description:
        "Center for Internet Security Critical Security Controls v8 — 18 controls / 153 safeguards covering implementation groups IG1, IG2, IG3 across asset inventory, secure configuration, vulnerability management, incident response, and penetration testing.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 6,
      ensureRow: false, // already exists
    },
    controls: CIS_CONTROLS_V8,
  },
  {
    fw: {
      shortCode: "FFIEC-IT",
      name: "FFIEC IT Examination Handbook",
      description:
        "Federal Financial Institutions Examination Council IT Examination Handbook — booklets covering Information Security, Business Continuity Management, Audit, Operations, Outsourcing Technology Services, and Architecture/Infrastructure/Operations. Mandatory baseline for federally-supervised banks, thrifts, and credit unions.",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 9,
      ensureRow: true,
    },
    controls: FFIEC_CONTROLS,
  },
  {
    fw: {
      shortCode: "HITRUST",
      name: "HITRUST Common Security Framework",
      description:
        "HITRUST CSF v11 — harmonized control framework integrating HIPAA, NIST 800-53, ISO 27001, PCI DSS, GDPR, and 40+ other authoritative sources. Used for HITRUST CSF Certification (e1, i1, r2 assessments).",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 12,
      ensureRow: false, // already exists
    },
    controls: HITRUST_CSF_CONTROLS,
  },
  {
    fw: {
      shortCode: "BLOCKCHAIN-PRIV",
      name: "Blockchain Privacy & Confidentiality",
      description:
        "Privacy and confidentiality control set for blockchain / distributed-ledger environments — addresses on-chain personal data minimisation, off-chain reference architectures, zero-knowledge proofs, mixer/tumbler controls, GDPR right-to-erasure tension, and Travel Rule data sharing.",
      jurisdiction: "Global",
      category: "privacy",
      blockchainRelevant: true,
      estimatedMonths: 6,
      ensureRow: true,
    },
    controls: BLOCKCHAIN_PRIVACY_CONTROLS,
  },
  {
    fw: {
      shortCode: "NIST-AI-RMF",
      name: "NIST AI Risk Management Framework 1.0",
      description:
        "NIST AI RMF 1.0 (NIST AI 100-1, January 2023) — voluntary framework organised around four functions: GOVERN, MAP, MEASURE, MANAGE. Increasingly referenced by US federal procurement, EU AI Act bridging guidance, and state-level AI laws.",
      jurisdiction: "United States",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 6,
      ensureRow: true,
    },
    controls: NIST_AI_RMF_CONTROLS,
  },
  {
    fw: {
      shortCode: "ISO-42001",
      name: "ISO/IEC 42001:2023 (AI Management System)",
      description:
        "ISO/IEC 42001:2023 — first international certifiable management-system standard for Artificial Intelligence. Establishes requirements for an AI Management System (AIMS) covering AI governance, risk, lifecycle, third-party AI, and continual improvement.",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 12,
      ensureRow: true,
    },
    controls: ISO_42001_CONTROLS,
  },
  {
    fw: {
      shortCode: "IAM-AR",
      name: "IAM Access Review Baseline",
      description:
        "Identity and Access Management access-review control baseline — covers periodic access certifications, joiner-mover-leaver, segregation of duties, privileged access management, and just-in-time access. Maps to SOC 2 CC6, ISO 27001 A.9, NIST AC, and HIPAA §164.308(a)(4).",
      jurisdiction: "Global",
      category: "operational",
      blockchainRelevant: false,
      estimatedMonths: 3,
      ensureRow: true,
    },
    controls: IAM_ACCESS_REVIEW_CONTROLS,
  },
];

function mapPriorityToSeverity(priority: string | undefined): string {
  switch (priority) {
    case "critical":
      return "critical";
    case "high":
      return "high";
    case "low":
      return "low";
    default:
      return "medium";
  }
}

function controlToRow(
  control: ComprehensiveControl,
  frameworkShortCode: string,
) {
  return {
    controlId: control.controlId,
    name: control.title,
    description: control.description || null,
    objective: control.implementationGuidance || null,
    category: control.category || "organizational",
    domain: control.subcategory || null,
    framework: frameworkShortCode,
    regulatoryReference: Array.isArray(control.regulationMappings)
      ? control.regulationMappings.join(", ")
      : null,
    severity: mapPriorityToSeverity(control.priority),
    implementationStatus: "not_started",
    evidence: control.evidenceRequired
      ? JSON.stringify(control.evidenceRequired)
      : null,
    notes: JSON.stringify({
      frameworkVersion: control.frameworkVersion,
      frequency: control.frequency,
      automationLevel: control.automationLevel,
      maturityLevel: control.maturityLevel,
      industryRelevance: control.industryRelevance,
    }),
  };
}

export async function seedComprehensiveControlsLibrary() {
  logger.info(
    "📚 Wiring comprehensive-controls-library.ts into compliance_controls table...",
  );

  // 1) Ensure framework rows exist for any new frameworks.
  let frameworkRowsInserted = 0;
  for (const entry of CONTROL_SETS) {
    if (!entry.fw.ensureRow) continue;
    const result = await db
      .insert(complianceFrameworks)
      .values({
        name: entry.fw.name,
        shortCode: entry.fw.shortCode,
        category: entry.fw.category as any,
        description: entry.fw.description,
        jurisdiction: entry.fw.jurisdiction,
        blockchainRelevant: entry.fw.blockchainRelevant,
        estimatedMonths: entry.fw.estimatedMonths,
        controlCount: entry.controls.length,
        isActive: true,
      })
      .onConflictDoNothing()
      .returning({ id: complianceFrameworks.id });
    if (result.length > 0) frameworkRowsInserted += 1;
  }
  if (frameworkRowsInserted > 0) {
    logger.info(
      `  ✅ Inserted ${frameworkRowsInserted} new framework rows (FFIEC-IT / Blockchain-Priv / NIST-AI-RMF / ISO-42001 / IAM-AR)`,
    );
  }

  // 2) Insert controls for every set.
  //
  // We use raw parameterised SQL here instead of Drizzle's `.insert(table)
  // .values(rows)` builder because the TS-side `complianceControls` schema
  // declares columns (e.g. `org_profile_id`, `freshness_status`) that have
  // never been pushed to the live DB. Drizzle would project those columns
  // in the generated INSERT and the query would fail with 42703. Naming
  // only the live columns explicitly keeps this seed resilient to that
  // drift without touching the global schema file.
  let totalInserted = 0;
  const perSetCounts: Record<string, number> = {};

  for (const entry of CONTROL_SETS) {
    const records = entry.controls.map((c) =>
      controlToRow(c, entry.fw.shortCode),
    );
    let setInserted = 0;
    for (const r of records) {
      const result: any = await db.execute(sql`
        INSERT INTO compliance_controls (
          control_id, name, description, objective, category, domain,
          framework, regulatory_reference, severity, implementation_status,
          evidence, notes
        ) VALUES (
          ${r.controlId}, ${r.name}, ${r.description}, ${r.objective},
          ${r.category}, ${r.domain}, ${r.framework}, ${r.regulatoryReference},
          ${r.severity}, ${r.implementationStatus}, ${r.evidence}, ${r.notes}
        )
        ON CONFLICT (control_id) DO NOTHING
        RETURNING id
      `);
      const rowsAffected = Array.isArray(result?.rows)
        ? result.rows.length
        : Array.isArray(result)
          ? result.length
          : 0;
      if (rowsAffected > 0) setInserted += 1;
    }
    perSetCounts[entry.fw.shortCode] = setInserted;
    totalInserted += setInserted;
  }

  for (const [code, count] of Object.entries(perSetCounts)) {
    logger.info(`    - ${code}: +${count} controls`);
  }
  logger.info(
    `  ✅ Comprehensive controls library wired: +${totalInserted} controls total`,
  );
}
