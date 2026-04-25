/**
 * Halogate Legal Collision Resolver
 *
 * Detects and resolves conflicts between global privacy regulations when
 * a user's location, citizenship, or data processing spans multiple jurisdictions.
 *
 * Key Collision Types:
 * - GDPR Art 17 (Right to be Forgotten) vs PIPL Art 40 (Data Localization)
 * - CCPA (Do Not Sell) vs PIPL (State Access)
 * - Cross-border data transfer restrictions
 */

export interface RegulationRule {
  id: string;
  regulation: string;
  article: string;
  action:
    | "DELETE"
    | "RETAIN"
    | "RETAIN_LOCAL"
    | "ANONYMIZE"
    | "RESTRICT_TRANSFER"
    | "CONSENT_REQUIRED"
    | "NOTIFY";
  priority: number;
  region: string;
  description: string;
  halogateControl: string;
}

export interface CollisionResult {
  status: "CLEAR" | "COLLISION_DETECTED" | "POTENTIAL_CONFLICT";
  conflictPair?: [string, string];
  riskLevel?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  recommendedFix?: string;
  details?: string;
  affectedRegulations: string[];
  resolutionStrategy?: ResolutionStrategy;
}

export interface InfrastructureCode {
  type: "terraform" | "kubernetes" | "policy";
  name: string;
  description: string;
  code: string;
}

export interface ResolutionStrategy {
  name: string;
  description: string;
  technicalApproach: string;
  controls: string[];
  implementationSteps: string[];
  infrastructureCode?: InfrastructureCode[];
}

export interface UserContext {
  userRegion: string;
  userCitizenship?: string;
  dataLocations: string[];
  processingPurposes: string[];
}

// Global Rules Registry - Maps regulation articles to their requirements
export const RULES_REGISTRY: Record<string, RegulationRule> = {
  // EU/UK - GDPR
  "GDPR-17": {
    id: "GDPR-17",
    regulation: "GDPR",
    article: "Article 17",
    action: "DELETE",
    priority: 1,
    region: "EU",
    description: "Right to Erasure (Right to be Forgotten)",
    halogateControl: "P-03 Crypto-Shredder",
  },
  "GDPR-44": {
    id: "GDPR-44",
    regulation: "GDPR",
    article: "Article 44-49",
    action: "RESTRICT_TRANSFER",
    priority: 1,
    region: "EU",
    description: "Cross-border transfer restrictions",
    halogateControl: "Regional Vault Sharding",
  },

  // China - PIPL
  "PIPL-40": {
    id: "PIPL-40",
    regulation: "PIPL",
    article: "Article 40",
    action: "RETAIN_LOCAL",
    priority: 1,
    region: "CN",
    description: "Mandatory Data Localization for Critical Information",
    halogateControl: "CN Regional Vault Node",
  },
  "PIPL-38": {
    id: "PIPL-38",
    regulation: "PIPL",
    article: "Article 38",
    action: "CONSENT_REQUIRED",
    priority: 1,
    region: "CN",
    description: "Cross-border transfer requires separate consent",
    halogateControl: "Consent Gate (CN-Specific)",
  },

  // USA - CCPA/CPRA
  "CCPA-1798.120": {
    id: "CCPA-1798.120",
    regulation: "CCPA",
    article: "Section 1798.120",
    action: "RESTRICT_TRANSFER",
    priority: 2,
    region: "US-CA",
    description: "Right to Opt-Out of Sale/Sharing",
    halogateControl: "Consent Gate (GPC Signal)",
  },

  // India - DPDPA
  "DPDPA-8": {
    id: "DPDPA-8",
    regulation: "DPDPA",
    article: "Section 8",
    action: "NOTIFY",
    priority: 1,
    region: "IN",
    description: "72-hour breach notification requirement",
    halogateControl: "Privacy Ledger (Instant Forensics)",
  },

  // Brazil - LGPD
  "LGPD-18": {
    id: "LGPD-18",
    regulation: "LGPD",
    article: "Article 18",
    action: "DELETE",
    priority: 2,
    region: "BR",
    description: "Data subject rights including deceased persons",
    halogateControl: "Tier 3 Heir-Key (Legacy Access)",
  },

  // Japan - APPI
  "APPI-27": {
    id: "APPI-27",
    regulation: "APPI",
    article: "Article 27",
    action: "ANONYMIZE",
    priority: 2,
    region: "JP",
    description: "Third-party disclosure restrictions",
    halogateControl: "K-Anonymity Engine",
  },

  // Saudi Arabia - PDPL
  "PDPL-29": {
    id: "PDPL-29",
    regulation: "PDPL",
    article: "Article 29",
    action: "RETAIN_LOCAL",
    priority: 1,
    region: "SA",
    description: "Data localization for sensitive data",
    halogateControl: "SA Regional Vault Node",
  },
};

// Known Hard Conflicts between regulations
export const HARD_CONFLICTS: Array<{
  ruleA: string;
  ruleB: string;
  riskLevel: "HIGH" | "CRITICAL";
  description: string;
  resolution: ResolutionStrategy;
}> = [
  {
    ruleA: "GDPR-17",
    ruleB: "PIPL-40",
    riskLevel: "CRITICAL",
    description: "GDPR requires deletion capability, PIPL requires local data retention",
    resolution: {
      name: "Halogate Bridge Sharding",
      description: "Implement geo-partitioned data with region-specific key management",
      technicalApproach:
        "Create separate data vaults per jurisdiction with independent encryption keys. EU data uses GDPR-compliant crypto-shredding, CN data maintains local copy with state-access provisions.",
      controls: [
        "P-03 Crypto-Shredder",
        "Regional Vault Sharding",
        "Cross-Border Transfer Gateway",
      ],
      implementationSteps: [
        "Deploy CN Regional Vault Node for PIPL-40 compliance",
        "Implement Crypto-Shredder for EU data instances",
        "Configure Cross-Border Transfer Gateway with consent tracking",
        "Enable Privacy Ledger for audit trail across jurisdictions",
        "Set up automated jurisdiction detection for new data subjects",
      ],
      infrastructureCode: [
        {
          type: "terraform",
          name: "Multi-Region AWS KMS Setup",
          description:
            "Terraform configuration for EU and China data islands with region-specific encryption keys",
          code: `provider "aws" {
  alias  = "eu_west"
  region = "eu-central-1" # Germany (GDPR Compliance)
}

provider "aws" {
  alias  = "china_north"
  region = "cn-north-1"   # Beijing (PIPL Compliance)
}

# --- EU Vault Key (Primary) ---
resource "aws_kms_key" "halogate_eu" {
  provider     = aws.eu_west
  description  = "Halogate EU Data Key"
  multi_region = true # Allows replication but keeps material local
  
  policy = <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Principal": {"AWS": "arn:aws:iam::YOUR_ACCOUNT:role/DPO-EU"}, "Action": "kms:*", "Resource": "*" }
  ]
}
EOF
}

# --- China Vault Key (Replica) ---
resource "aws_kms_replica_key" "halogate_cn" {
  provider        = aws.china_north
  description     = "Halogate China Data Key"
  primary_key_arn = aws_kms_key.halogate_eu.arn # Linked for tracking, isolated for usage
}`,
        },
        {
          type: "kubernetes",
          name: "Sovereignty Gate Network Policy",
          description:
            "Kubernetes NetworkPolicy ensuring China Node data never routes to EU logging servers",
          code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: halogate-sovereignty-gate
  namespace: regional-vault-cn
spec:
  podSelector:
    matchLabels:
      app: halogate-vault
  policyTypes:
    - Egress
  egress:
    # ONLY allow egress to local China storage and China-based APIs
    - to:
        - ipBlock:
            cidr: 10.1.0.0/16 # Internal China VPC range
      ports:
        - protocol: TCP
          port: 443
    # BLOCK all traffic to EU or US-based endpoints`,
        },
        {
          type: "policy",
          name: "Cross-Border Data Flow Policy",
          description:
            "Data flow mechanisms and privacy enforcement rules for cross-border transfers",
          code: `# Halogate Cross-Border Data Flow Policy

## Traffic Routing
| Direction    | Mechanism        | Privacy Enforcement                                    |
|-------------|------------------|--------------------------------------------------------|
| User → Node | Geo-DNS (Route53)| Traffic terminates at closest regional boundary        |
| Node → Node | TLS 1.3 + mTLS   | Only anonymized metadata syncs, never PII              |
| DPO → Node  | RBAC             | EU DPO cannot access China Node without local auth     |

## Audit Trail Integration
- All regional operations logged to unified Privacy Ledger
- Cross-border transfer attempts automatically flagged
- Real-time compliance status per jurisdiction`,
        },
      ],
    },
  },
  {
    ruleA: "GDPR-44",
    ruleB: "PIPL-38",
    riskLevel: "HIGH",
    description:
      "Both regulations restrict cross-border transfers with different consent requirements",
    resolution: {
      name: "Dual Consent Gateway",
      description: "Implement jurisdiction-aware consent collection with separate flows",
      technicalApproach:
        "Prior-blocking consent gates that satisfy both GDPR SCCs and PIPL separate consent requirements",
      controls: ["Consent Gate", "Privacy Ledger", "Transfer Impact Assessment"],
      implementationSteps: [
        "Create separate consent flows for EU→CN and CN→EU transfers",
        "Implement Transfer Impact Assessment automation",
        "Configure consent versioning with regulatory mapping",
        "Deploy real-time consent status API",
      ],
    },
  },
  {
    ruleA: "CCPA-1798.120",
    ruleB: "PIPL-40",
    riskLevel: "HIGH",
    description: "CCPA opt-out conflicts with PIPL state access requirements for CN citizens",
    resolution: {
      name: "Citizenship-Based Routing",
      description: "Route data based on citizenship with appropriate compliance controls",
      technicalApproach:
        "Implement citizenship detection at ingestion with jurisdiction-specific processing paths",
      controls: ["Data Classification Engine", "Consent Gate (GPC)", "CN Regional Vault"],
      implementationSteps: [
        "Add citizenship field to data subject profile",
        "Configure routing rules based on citizenship + location",
        "Implement GPC signal detection for US data subjects",
        "Enable PIPL compliance mode for CN citizens",
      ],
    },
  },
];

// Region mappings for detection
const REGION_MAPPINGS: Record<string, string[]> = {
  EU: [
    "DE",
    "FR",
    "IT",
    "ES",
    "NL",
    "BE",
    "AT",
    "PL",
    "SE",
    "DK",
    "FI",
    "IE",
    "PT",
    "GR",
    "CZ",
    "HU",
    "RO",
    "BG",
    "SK",
    "SI",
    "HR",
    "LT",
    "LV",
    "EE",
    "CY",
    "MT",
    "LU",
  ],
  UK: ["GB"],
  CN: ["CN"],
  US: ["US"],
  "US-CA": ["US-CA"],
  IN: ["IN"],
  BR: ["BR"],
  JP: ["JP"],
  SA: ["SA"],
  AU: ["AU"],
};

export class HalogateCollisionResolver {
  private rulesRegistry: Record<string, RegulationRule>;
  private hardConflicts: typeof HARD_CONFLICTS;

  constructor() {
    this.rulesRegistry = RULES_REGISTRY;
    this.hardConflicts = HARD_CONFLICTS;
  }

  /**
   * Get the regulatory region code for a given country/region
   */
  private getRegulatorRegion(countryCode: string): string[] {
    const regions: string[] = [];
    for (const [region, countries] of Object.entries(REGION_MAPPINGS)) {
      if (countries.includes(countryCode) || region === countryCode) {
        regions.push(region);
      }
    }
    // Check if it's a parent region like "EU"
    if (REGION_MAPPINGS[countryCode]) {
      regions.push(countryCode);
    }
    return regions.length > 0 ? regions : [countryCode];
  }

  /**
   * Get applicable rules for a given set of regions
   */
  private getApplicableRules(regions: string[]): RegulationRule[] {
    return Object.values(this.rulesRegistry).filter((rule) =>
      regions.some((r) => r === rule.region || this.getRegulatorRegion(r).includes(rule.region)),
    );
  }

  /**
   * Analyze potential collisions between user context and regulations
   */
  analyzeCollision(context: UserContext): CollisionResult {
    const allRegions = new Set<string>();

    // Add user region
    this.getRegulatorRegion(context.userRegion).forEach((r) => allRegions.add(r));

    // Add citizenship region if different
    if (context.userCitizenship) {
      this.getRegulatorRegion(context.userCitizenship).forEach((r) => allRegions.add(r));
    }

    // Add data location regions
    context.dataLocations.forEach((loc) => {
      this.getRegulatorRegion(loc).forEach((r) => allRegions.add(r));
    });

    const regions = Array.from(allRegions);
    const applicableRules = this.getApplicableRules(regions);
    const affectedRegulations = Array.from(new Set(applicableRules.map((r) => r.regulation)));

    // Check for known hard conflicts
    for (const conflict of this.hardConflicts) {
      const hasRuleA = applicableRules.some((r) => r.id === conflict.ruleA);
      const hasRuleB = applicableRules.some((r) => r.id === conflict.ruleB);

      if (hasRuleA && hasRuleB) {
        return {
          status: "COLLISION_DETECTED",
          conflictPair: [conflict.ruleA, conflict.ruleB],
          riskLevel: conflict.riskLevel,
          recommendedFix: conflict.resolution.name,
          details: conflict.description,
          affectedRegulations,
          resolutionStrategy: conflict.resolution,
        };
      }
    }

    // Check for potential conflicts (different DELETE/RETAIN actions)
    const deleteRules = applicableRules.filter((r) => r.action === "DELETE");
    const retainRules = applicableRules.filter(
      (r) => r.action === "RETAIN" || r.action === "RETAIN_LOCAL",
    );

    if (deleteRules.length > 0 && retainRules.length > 0) {
      return {
        status: "POTENTIAL_CONFLICT",
        conflictPair: [deleteRules[0].id, retainRules[0].id],
        riskLevel: "MEDIUM",
        recommendedFix: "Regional Vault Sharding",
        details: `Potential conflict between ${deleteRules[0].regulation} deletion requirements and ${retainRules[0].regulation} retention requirements`,
        affectedRegulations,
      };
    }

    return {
      status: "CLEAR",
      affectedRegulations,
    };
  }

  /**
   * Analyze collisions for a list of selected regulations
   */
  analyzeRegulationSet(regulations: string[]): CollisionResult[] {
    const results: CollisionResult[] = [];

    // Check each pair of regulations for conflicts
    for (const conflict of this.hardConflicts) {
      const ruleA = this.rulesRegistry[conflict.ruleA];
      const ruleB = this.rulesRegistry[conflict.ruleB];

      if (
        ruleA &&
        ruleB &&
        regulations.includes(ruleA.regulation) &&
        regulations.includes(ruleB.regulation)
      ) {
        results.push({
          status: "COLLISION_DETECTED",
          conflictPair: [conflict.ruleA, conflict.ruleB],
          riskLevel: conflict.riskLevel,
          recommendedFix: conflict.resolution.name,
          details: conflict.description,
          affectedRegulations: [ruleA.regulation, ruleB.regulation],
          resolutionStrategy: conflict.resolution,
        });
      }
    }

    return results;
  }

  /**
   * Get all rules for a specific regulation
   */
  getRulesForRegulation(regulation: string): RegulationRule[] {
    return Object.values(this.rulesRegistry).filter((r) => r.regulation === regulation);
  }

  /**
   * Get recommended Halogate controls for a set of regulations
   */
  getRecommendedControls(regulations: string[]): string[] {
    const controls = new Set<string>();

    for (const reg of regulations) {
      const rules = this.getRulesForRegulation(reg);
      rules.forEach((r) => controls.add(r.halogateControl));
    }

    // Add conflict resolution controls
    const collisions = this.analyzeRegulationSet(regulations);
    for (const collision of collisions) {
      if (collision.resolutionStrategy) {
        collision.resolutionStrategy.controls.forEach((c) => controls.add(c));
      }
    }

    return Array.from(controls);
  }
}

// Export singleton instance
export const collisionResolver = new HalogateCollisionResolver();
