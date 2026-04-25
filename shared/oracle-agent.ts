/**
 * Oracle Agent: Strategic Crosswalking & Deduplication Engine
 *
 * Maps single technical controls and evidence to multiple framework requirements.
 * This ensures that a US Enterprise can achieve SOC 2, HIPAA, and ISO 27001
 * readiness through a single execution stream.
 */

export interface OracleMapping {
  evidenceCode: string;
  frameworkMappings: {
    framework: string;
    controlId: string;
    description: string;
  }[];
}

/**
 * Epistemic Decay Thresholds (in hours)
 * Defined per framework category to ensure truth integrity.
 */
export const DECAY_THRESHOLDS: Record<string, number> = {
  soc2: 24, // SOC 2 Technical Evidence
  hipaa: 2160, // HIPAA Policies (90 days = 2160h)
  iso27001: 720, // ISO 27001 Operational Controls (30 days)
  nist: 168, // NIST CSF High-Priority (7 days)
  default: 48, // General Default
};

export const ORACLE_MAPPINGS: OracleMapping[] = [
  {
    evidenceCode: "PASSKEYS_MFA",
    frameworkMappings: [
      { framework: "soc2", controlId: "CC6.1", description: "Logical Access Security" },
      {
        framework: "hipaa",
        controlId: "164.312.d",
        description: "Person or Entity Authentication",
      },
      { framework: "iso27001", controlId: "A.9.4.2", description: "Secure Log-on Procedures" },
    ],
  },
  {
    evidenceCode: "NEON_BYOK_ENCRYPTION",
    frameworkMappings: [
      { framework: "soc2", controlId: "CC6.6", description: "Logical Access & Encryption" },
      {
        framework: "hipaa",
        controlId: "164.312.a.2.iv",
        description: "Encryption and Decryption (Addressable)",
      },
      { framework: "iso27001", controlId: "A.8.2.3", description: "Protection of Assets" },
    ],
  },
  {
    evidenceCode: "SOVEREIGN_SIGN_POLL",
    frameworkMappings: [
      {
        framework: "soc2",
        controlId: "CC1.1",
        description: "Tone at the Top / Commitment to Integrity",
      },
      { framework: "hipaa", controlId: "164.308.a.1", description: "Security Management Process" },
      {
        framework: "iso27001",
        controlId: "Clause 5.2",
        description: "Policy / Management Commitment",
      },
    ],
  },
  {
    evidenceCode: "HIPAA_BAA_SIGNED",
    frameworkMappings: [
      {
        framework: "hipaa",
        controlId: "164.308.b.1",
        description: "Business Associate Agreements",
      },
      { framework: "soc2", controlId: "CC9.2", description: "Vendor Risk Management" },
      {
        framework: "iso27001",
        controlId: "A.15.1.1",
        description: "Information Security Policy for Supplier Relationships",
      },
    ],
  },
];

/**
 * Returns all frameworks affected by a specific technical evidence code.
 */
export function getFrameworksForEvidence(evidenceCode: string): string[] {
  const mapping = ORACLE_MAPPINGS.find((m) => m.evidenceCode === evidenceCode);
  return mapping ? mapping.frameworkMappings.map((f) => f.framework) : [];
}

/**
 * Returns the specific control ID for a given evidence code and framework.
 */
export function getControlsForEvidence(evidenceCode: string, framework: string): string | null {
  const mapping = ORACLE_MAPPINGS.find((m) => m.evidenceCode === evidenceCode);
  if (!mapping) return null;
  const frameworkMapping = mapping.frameworkMappings.find((f) => f.framework === framework);
  return frameworkMapping ? frameworkMapping.controlId : null;
}

/**
 * Calculates cross-framework coverage for a set of completed evidence codes.
 */
export function calculateCoverage(completedCodes: string[]) {
  const coverage: Record<string, Set<string>> = {
    soc2: new Set(),
    hipaa: new Set(),
    iso27001: new Set(),
    nist: new Set(),
  };

  completedCodes.forEach((code) => {
    const mapping = ORACLE_MAPPINGS.find((m) => m.evidenceCode === code);
    if (mapping) {
      mapping.frameworkMappings.forEach((f) => {
        if (coverage[f.framework]) {
          coverage[f.framework].add(f.controlId);
        }
      });
    }
  });

  return Object.fromEntries(Object.entries(coverage).map(([fw, controls]) => [fw, controls.size]));
}

/**
 * Calculates a Truth Confidence Score based on data age and framework thresholds.
 * Returns a score (0-100), a state label, and a color theme.
 */
export function getTruthConfidence(lastVerifiedAt: string | Date, framework: string = "default") {
  const date = typeof lastVerifiedAt === "string" ? new Date(lastVerifiedAt) : lastVerifiedAt;
  const now = new Date();
  const hoursAgo = Math.max(0, (now.getTime() - date.getTime()) / (1000 * 60 * 60));
  const threshold = DECAY_THRESHOLDS[framework.toLowerCase()] || DECAY_THRESHOLDS.default;

  if (hoursAgo > threshold * 2) {
    return {
      score: 45,
      label: "Stale Data",
      color: "text-red-600 border-red-200 bg-red-50",
      status: "critical",
    };
  } else if (hoursAgo > threshold) {
    return {
      score: 75,
      label: "Verifying...",
      color: "text-amber-600 border-amber-200 bg-amber-50",
      status: "warning",
    };
  } else if (hoursAgo > threshold / 2) {
    return {
      score: 95,
      label: "Solid",
      color: "text-blue-600 border-blue-200 bg-blue-50",
      status: "healthy",
    };
  }

  return {
    score: 100,
    label: "High Confidence",
    color: "text-green-600 border-green-200 bg-green-50",
    status: "healthy",
  };
}
