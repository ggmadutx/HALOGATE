/**
 * HALOGATE Schema Index (The Source of Truth)
 * 
 * To combat schema fragmentation, this file indexes and classifies 
 * all 50+ schema segments across the shared/ directory.
 * 
 * USE THIS to verify column existence (Rule 2) and discover data models.
 */

export const SCHEMA_MANIFEST = {
  CORE: {
    base: "@shared/schema.ts",
    enums: "@shared/status-enums.ts",
    metrics: "@shared/validatedMetrics.ts",
  },
  GOVERNANCE: {
    regulatory: "@shared/regulatoryData.ts",
    links: "@shared/regulationLinks.ts",
    mica: [
      "@shared/schema-mica-completion.ts",
      "@shared/schema-mica-extended.ts",
      "@shared/schema-mica-governance.ts",
      "@shared/schema-mica-modules.ts"
    ],
    dora: [
      "@shared/schema-dora-completion.ts",
      "@shared/schema-dora-modules.ts",
      "@shared/schema-dora-resilience.ts"
    ],
    iso: [
      "@shared/schema-iso-completion.ts",
      "@shared/schema-iso-evidence.ts"
    ]
  },
  AUDIT: {
    readiness: "@shared/schema-audit-readiness.ts",
    phase2: "@shared/schema-audit-phase2.ts",
    phase4: "@shared/schema-audit-phase4.ts",
    evidence: "@shared/schema-evidence-packaging.ts",
    verification: "@shared/schema-verification.ts"
  },
  OPERATIONAL: {
    onboarding: "@shared/schema-onboarding.ts",
    enterpriseOrg: "@shared/schema/enterprise-org.ts",
    questionnaire: "@shared/questionnaire-data.ts",
    custody: "@shared/schema-custody.ts",
    kms: "@shared/schema-kms.ts",
    partner: "@shared/schema-partner-extensions.ts",
    documentation: "@shared/document-version-schema.ts"
  },
  AGENTS: {
    oracle: "@shared/oracle-agent.ts",
    oam: "@shared/oamSchemas.ts"
  },
  LEGACY_SEGMENTS: [
    "@shared/schema-casp-esma.ts",
    "@shared/schema-certification-gaps.ts",
    "@shared/schema-jurisdiction-readiness.ts",
    "@shared/schema-marketing.ts",
    "@shared/schema-occ-evidence.ts"
  ]
} as const;

// Domain mapping for validation
export const DOMAIN_SCHEMA_MAP = {
  "shared/schema/audit.ts": "Audit Engine",
  "shared/schema/compliance.ts": "Global Compliance",
  "shared/schema/regulatory.ts": "Regulatory Registry",
  "shared/schema/privacy.ts": "Privacy/DPA",
  "shared/schema/partner.ts": "Partner Network",
  "shared/schema/blockchain.ts": "Ledger/Anchoring"
};
