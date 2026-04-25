/**
 * FEATURE DISCOVERY SERVICE
 *
 * Programmatic feature discovery and deep linking helper.
 * Helps developers navigate the codebase and find related features.
 *
 * See also:
 * - FEATURE_INDEX.md - Complete feature catalog
 * - DEEP_LINKING_GUIDE.md - Integration patterns
 */

export interface Feature {
  id: string;
  name: string;
  category: "aws" | "compliance" | "privacy" | "risk" | "vendor" | "training" | "blockchain";
  filePath: string;
  apiRoute?: string;
  description: string;
  relatedFeatures: string[];
  dbTables?: string[];
}

export interface FeatureRelationship {
  from: string;
  to: string;
  relationship: "upstream" | "downstream" | "parallel" | "dependency";
  description: string;
}

/**
 * Complete feature registry
 */
export const FEATURES: Feature[] = [
  // CONTROL MAPPING & VALIDATION
  {
    id: "control-validation",
    name: "Control Mapping Validation System",
    category: "compliance",
    filePath: "server/services/controlValidationService.ts",
    apiRoute: "/api/controls/*",
    description: "AI-powered control validation with confidence-based routing",
    relatedFeatures: [
      "control-import",
      "expert-review",
      "framework-versions",
      "evidence-management",
    ],
    dbTables: ["control_mappings", "control_mapping_reviews", "control_mapping_audit_log"],
  },
  {
    id: "control-import",
    name: "Control Import Service",
    category: "compliance",
    filePath: "server/services/controlImportService.ts",
    apiRoute: "/api/controls/import/csv",
    description: "CSV import with AI mapping to 55+ frameworks",
    relatedFeatures: ["control-validation", "aws-bedrock", "framework-versions"],
    dbTables: ["control_mappings"],
  },
  {
    id: "expert-review",
    name: "Expert Review Service",
    category: "compliance",
    filePath: "server/services/expertReviewService.ts",
    apiRoute: "/api/controls/reviews/*",
    description: "Expert review workflow with credential verification",
    relatedFeatures: ["control-validation", "control-import"],
    dbTables: ["control_mapping_reviews", "expert_credentials"],
  },
  {
    id: "framework-versions",
    name: "Framework Version Service",
    category: "compliance",
    filePath: "server/services/frameworkVersionService.ts",
    apiRoute: "/api/frameworks/*",
    description: "Framework version tracking and staleness detection",
    relatedFeatures: ["control-validation", "control-import"],
    dbTables: ["framework_versions"],
  },

  // AWS SERVICES
  {
    id: "aws-bedrock",
    name: "AWS Bedrock Service",
    category: "aws",
    filePath: "server/aws/awsBedrockService.ts",
    description: "AI-powered compliance assistance using Claude",
    relatedFeatures: ["control-import", "policy-generation", "gap-analysis"],
  },
  {
    id: "aws-s3",
    name: "AWS S3 Service",
    category: "aws",
    filePath: "server/awsS3Service.ts",
    description: "Document storage with multi-tenant isolation",
    relatedFeatures: ["evidence-management", "dsar", "audit-readiness", "breach-management"],
  },
  {
    id: "aws-ses",
    name: "AWS SES Service",
    category: "aws",
    filePath: "server/awsSESService.ts",
    description: "Email notifications for compliance events",
    relatedFeatures: ["dsar", "breach-management", "consent-management"],
  },
  {
    id: "aws-macie",
    name: "AWS Macie Service",
    category: "aws",
    filePath: "server/aws/awsMacieService.ts",
    apiRoute: "/api/data-discovery/macie/*",
    description: "PII discovery and sensitive data classification",
    relatedFeatures: ["dsar", "data-inventory", "redaction"],
    dbTables: ["dataDiscoveryFindings"],
  },

  // PRIVACY FEATURES
  {
    id: "dsar",
    name: "DSAR System",
    category: "privacy",
    filePath: "server/routes/dsar.ts",
    apiRoute: "/api/dsar/*",
    description: "Data Subject Access Request processing",
    relatedFeatures: ["data-discovery", "redaction", "consent-management", "aws-macie", "aws-s3"],
    dbTables: ["dsarRequests", "dsarResponseTemplates", "dsarSlaConfig"],
  },
  {
    id: "breach-management",
    name: "Breach Management System",
    category: "privacy",
    filePath: "server/services/breachSlaMonitorService.ts",
    apiRoute: "/api/breach/*",
    description: "GDPR 72-hour breach notification tracking",
    relatedFeatures: ["evidence-management", "risk-register", "aws-ses"],
    dbTables: ["breachIncidents", "breachNotifications"],
  },
  {
    id: "consent-management",
    name: "Consent Management System",
    category: "privacy",
    filePath: "server/services/consentExpiryMonitorService.ts",
    apiRoute: "/api/consent/*",
    description: "Multi-purpose consent tracking with expiry monitoring",
    relatedFeatures: ["privacy-notices", "dsar"],
    dbTables: ["consentRecords", "consentPreferences"],
  },
  {
    id: "dpa-management",
    name: "DPA Management System",
    category: "privacy",
    filePath: "server/services/dpaExpiryMonitorService.ts",
    apiRoute: "/api/dpa/*",
    description: "Data Processing Agreement lifecycle tracking",
    relatedFeatures: ["vendor-management", "risk-register"],
    dbTables: ["dataProcessingAgreements", "dpaEngagements"],
  },

  // RISK & SECURITY
  {
    id: "risk-register",
    name: "Privacy Risk Register",
    category: "risk",
    filePath: "server/risk-register-routes.ts",
    apiRoute: "/api/risk-register/*",
    description: "Centralized risk tracking with DPIA automation",
    relatedFeatures: ["control-validation", "breach-management", "vendor-management"],
    dbTables: ["privacyRiskRegister", "dataProtectionImpactAssessments"],
  },
  {
    id: "evidence-management",
    name: "Evidence Management System",
    category: "compliance",
    filePath: "server/services/evidenceManagementService.ts",
    apiRoute: "/api/evidence/*",
    description: "Evidence collection and linking to controls",
    relatedFeatures: ["control-validation", "audit-readiness", "aws-s3"],
    dbTables: ["evidenceItems", "evidencePackages", "controlEvidence"],
  },
  {
    id: "audit-readiness",
    name: "Audit Readiness System",
    category: "compliance",
    filePath: "server/services/auditReadinessService.ts",
    apiRoute: "/api/audit-readiness/*",
    description: "Audit preparation and evidence packaging",
    relatedFeatures: ["evidence-management", "control-validation", "aws-s3"],
    dbTables: ["auditReadinessScores", "auditFindings", "auditorExports"],
  },

  // VENDOR MANAGEMENT
  {
    id: "vendor-management",
    name: "Vendor Management System",
    category: "vendor",
    filePath: "server/services/vendorManagementService.ts",
    apiRoute: "/api/vendor/*",
    description: "Vendor risk assessment and management",
    relatedFeatures: ["dpa-management", "risk-register"],
    dbTables: ["vendorRegistry", "vendorAssessments"],
  },

  // POLICY & DOCUMENTATION
  {
    id: "policy-management",
    name: "Policy Management System",
    category: "compliance",
    filePath: "server/routes/templateLibrary.ts",
    apiRoute: "/api/policy/*",
    description: "5000+ policy templates with approval workflows",
    relatedFeatures: ["privacy-notices", "training"],
    dbTables: ["policyTemplates", "policyDrafts", "policyVersionHistory"],
  },
  {
    id: "privacy-notices",
    name: "Privacy Notice Management",
    category: "privacy",
    filePath: "server/privacy-notice-routes.ts",
    apiRoute: "/api/privacy-notices/*",
    description: "Privacy notice version control and publishing",
    relatedFeatures: ["consent-management", "policy-management"],
    dbTables: ["privacyNotices"],
  },

  // TRAINING
  {
    id: "training",
    name: "Training & Compliance Training",
    category: "training",
    filePath: "server/seeds/trainingCenterSeed.ts",
    apiRoute: "/api/training/*",
    description: "Compliance training with progress tracking",
    relatedFeatures: ["policy-management", "evidence-management"],
    dbTables: ["trainingModules", "trainingProgress", "trainingAssignments"],
  },

  // RCSA
  {
    id: "rcsa",
    name: "RCSA System",
    category: "risk",
    filePath: "server/rcsa-routes.ts",
    apiRoute: "/api/rcsa/*",
    description: "Risk and Control Self-Assessment",
    relatedFeatures: ["control-validation", "evidence-management", "risk-register"],
    dbTables: ["organizationRcsaControls"],
  },
];

/**
 * Feature relationships
 */
export const RELATIONSHIPS: FeatureRelationship[] = [
  // Control Validation Workflow
  {
    from: "control-import",
    to: "control-validation",
    relationship: "downstream",
    description: "Imports feed into validation",
  },
  {
    from: "control-validation",
    to: "expert-review",
    relationship: "downstream",
    description: "Low-confidence mappings require review",
  },
  {
    from: "control-validation",
    to: "evidence-management",
    relationship: "downstream",
    description: "Validated controls need evidence",
  },
  {
    from: "control-validation",
    to: "audit-readiness",
    relationship: "downstream",
    description: "Validated controls exported for audits",
  },

  // DSAR Workflow
  {
    from: "aws-macie",
    to: "dsar",
    relationship: "upstream",
    description: "Discovers PII for DSAR responses",
  },
  {
    from: "dsar",
    to: "redaction",
    relationship: "downstream",
    description: "Redacts PII before export",
  },
  { from: "dsar", to: "aws-s3", relationship: "dependency", description: "Stores DSAR exports" },
  {
    from: "dsar",
    to: "aws-ses",
    relationship: "dependency",
    description: "Sends confirmation emails",
  },

  // Risk Management
  {
    from: "risk-register",
    to: "vendor-management",
    relationship: "parallel",
    description: "Vendor risks tracked in register",
  },
  {
    from: "breach-management",
    to: "risk-register",
    relationship: "downstream",
    description: "Breaches create risk entries",
  },
  {
    from: "vendor-management",
    to: "dpa-management",
    relationship: "downstream",
    description: "Vendors require DPAs",
  },

  // Evidence Chain
  {
    from: "control-validation",
    to: "evidence-management",
    relationship: "downstream",
    description: "Controls need evidence",
  },
  {
    from: "evidence-management",
    to: "audit-readiness",
    relationship: "downstream",
    description: "Evidence packaged for audits",
  },
  {
    from: "evidence-management",
    to: "aws-s3",
    relationship: "dependency",
    description: "Evidence stored in S3",
  },

  // AI/AWS Dependencies
  {
    from: "control-import",
    to: "aws-bedrock",
    relationship: "dependency",
    description: "Uses Bedrock for AI mapping",
  },
  {
    from: "framework-versions",
    to: "control-validation",
    relationship: "upstream",
    description: "Provides framework currency data",
  },
];

/**
 * Find a feature by ID
 */
export function findFeature(id: string): Feature | undefined {
  return FEATURES.find((f) => f.id === id);
}

/**
 * Find features by category
 */
export function findFeaturesByCategory(category: Feature["category"]): Feature[] {
  return FEATURES.filter((f) => f.category === category);
}

/**
 * Get related features
 */
export function getRelatedFeatures(featureId: string): Feature[] {
  const feature = findFeature(featureId);
  if (!feature) return [];

  return feature.relatedFeatures.map((id) => findFeature(id)).filter(Boolean) as Feature[];
}

/**
 * Get upstream features (features that feed into this one)
 */
export function getUpstreamFeatures(featureId: string): Feature[] {
  const upstreamIds = RELATIONSHIPS.filter(
    (r) => r.to === featureId && r.relationship === "upstream",
  ).map((r) => r.from);

  return upstreamIds.map((id) => findFeature(id)).filter(Boolean) as Feature[];
}

/**
 * Get downstream features (features that this one feeds into)
 */
export function getDownstreamFeatures(featureId: string): Feature[] {
  const downstreamIds = RELATIONSHIPS.filter(
    (r) => r.from === featureId && r.relationship === "downstream",
  ).map((r) => r.to);

  return downstreamIds.map((id) => findFeature(id)).filter(Boolean) as Feature[];
}

/**
 * Get dependencies (features this one depends on)
 */
export function getDependencies(featureId: string): Feature[] {
  const depIds = RELATIONSHIPS.filter(
    (r) => r.from === featureId && r.relationship === "dependency",
  ).map((r) => r.to);

  return depIds.map((id) => findFeature(id)).filter(Boolean) as Feature[];
}

/**
 * Get feature path for a workflow
 */
export function getWorkflowPath(startFeatureId: string, endFeatureId: string): string[] {
  // Simple BFS to find path
  const visited = new Set<string>();
  const queue: Array<{ id: string; path: string[] }> = [
    { id: startFeatureId, path: [startFeatureId] },
  ];

  while (queue.length > 0) {
    const { id, path } = queue.shift()!;

    if (id === endFeatureId) {
      return path;
    }

    if (visited.has(id)) continue;
    visited.add(id);

    const downstream = getDownstreamFeatures(id);
    const deps = getDependencies(id);

    [...downstream, ...deps].forEach((feature) => {
      queue.push({ id: feature.id, path: [...path, feature.id] });
    });
  }

  return []; // No path found
}

/**
 * Search features by keyword
 */
export function searchFeatures(keyword: string): Feature[] {
  const lowerKeyword = keyword.toLowerCase();
  return FEATURES.filter(
    (f) =>
      f.name.toLowerCase().includes(lowerKeyword) ||
      f.description.toLowerCase().includes(lowerKeyword) ||
      f.apiRoute?.toLowerCase().includes(lowerKeyword),
  );
}

/**
 * Get feature by file path
 */
export function findFeatureByFilePath(filePath: string): Feature | undefined {
  return FEATURES.find((f) => f.filePath === filePath);
}

/**
 * Get feature by API route
 */
export function findFeatureByApiRoute(route: string): Feature | undefined {
  return FEATURES.find((f) => f.apiRoute && route.startsWith(f.apiRoute.replace("/*", "")));
}

/**
 * Generate feature documentation
 */
export function generateFeatureDocs(featureId: string): string {
  const feature = findFeature(featureId);
  if (!feature) return "Feature not found";

  const related = getRelatedFeatures(featureId);
  const upstream = getUpstreamFeatures(featureId);
  const downstream = getDownstreamFeatures(featureId);
  const deps = getDependencies(featureId);

  let docs = `# ${feature.name}\n\n`;
  docs += `**Category**: ${feature.category}\n`;
  docs += `**File**: ${feature.filePath}\n`;
  if (feature.apiRoute) docs += `**API**: ${feature.apiRoute}\n`;
  docs += `\n${feature.description}\n\n`;

  if (upstream.length > 0) {
    docs += `## Upstream Features (feeds into this feature)\n`;
    upstream.forEach((f) => (docs += `- **${f.name}** (${f.filePath})\n`));
    docs += `\n`;
  }

  if (downstream.length > 0) {
    docs += `## Downstream Features (this feature feeds into)\n`;
    downstream.forEach((f) => (docs += `- **${f.name}** (${f.filePath})\n`));
    docs += `\n`;
  }

  if (deps.length > 0) {
    docs += `## Dependencies\n`;
    deps.forEach((f) => (docs += `- **${f.name}** (${f.filePath})\n`));
    docs += `\n`;
  }

  if (related.length > 0) {
    docs += `## Related Features\n`;
    related.forEach((f) => (docs += `- **${f.name}** (${f.filePath})\n`));
    docs += `\n`;
  }

  if (feature.dbTables && feature.dbTables.length > 0) {
    docs += `## Database Tables\n`;
    feature.dbTables.forEach((t) => (docs += `- ${t}\n`));
    docs += `\n`;
  }

  return docs;
}

/**
 * CLI helper - export for scripts
 */
export default {
  findFeature,
  findFeaturesByCategory,
  getRelatedFeatures,
  getUpstreamFeatures,
  getDownstreamFeatures,
  getDependencies,
  getWorkflowPath,
  searchFeatures,
  findFeatureByFilePath,
  findFeatureByApiRoute,
  generateFeatureDocs,
  FEATURES,
  RELATIONSHIPS,
};
