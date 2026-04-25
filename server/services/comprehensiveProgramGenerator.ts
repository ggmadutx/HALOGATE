/**
 * Comprehensive Program Generator Service
 *
 * Two operating modes:
 *  1. Template mode  — original industry-template approach (blockchain/Web3 use cases)
 *  2. Framework-driven mode — structures the program around real control domains from
 *     HIPAA, SOC 2, ISO 27001, GDPR, NIST-CSF, etc.
 *
 * Bidirectional / gap-closure: when `existingFrameworks` is supplied (e.g. an African
 * company that already holds NDPA compliance and is targeting GDPR), corridor
 * transferability rules credit already-satisfied controls so the program shows only
 * what actually needs new work.
 */

import {
  ProgramTemplate,
  ServiceModule,
  ProgramItem,
  BASE_TEMPLATE_REGISTRY,
  SERVICE_MODULE_REGISTRY,
} from "../documents/comprehensiveProgramTemplates";
import { ALL_CONTROLS } from "../compliance-controls/index";
import type { ControlDefinition } from "../compliance-controls/types";
import {
  CORRIDOR_RULES,
  getCorridorRules,
  isMauritiusBridgeRecommended,
  type CorridorTransferability,
} from "../lib/corridorTransferability";

export interface QuestionnaireResponses {
  org_industry?: string;
  additional_services?: string[];
  blockchain_focused?: boolean;
  org_size?: string;
  jurisdictions?: string[];
  /** Target compliance frameworks (HIPAA, SOC2, ISO27001, GDPR, NIST-CSF …). When
   *  supplied the generator uses framework-driven mode instead of industry templates. */
  frameworkIds?: string[];
  /** Frameworks the organization already holds (NDPA, POPIA, Kenya_DPA, SOC2 …).
   *  Enables gap-closure mode: transferable controls are credited and only genuine
   *  gaps are flagged as needing new work. */
  existingFrameworks?: string[];
  [key: string]: any;
}

export interface GeneratedProgram {
  title: string;
  description: string;
  mode: "template" | "framework-driven" | "gap-closure";
  targetFrameworks?: string[];
  existingFrameworks?: string[];
  /** Combined overlap score across all applicable corridors (0–100). */
  corridorOverlapPercent?: number;
  /** True when the Mauritius VAITOS bridge would shorten the compliance path. */
  mauritiusBridgeRecommended?: boolean;
  totalItems: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  estimatedTimelineWeeks: number;
  items: ProgramItem[];
  itemsByCategory: Record<string, ProgramItem[]>;
  itemsByPriority: Record<string, ProgramItem[]>;
  roadmap: {
    phase1_critical: ProgramItem[];
    phase2_high: ProgramItem[];
    phase3_medium: ProgramItem[];
  };
  /** Items already satisfied by the org's existing frameworks (gap-closure mode). */
  creditedItems?: ProgramItem[];
  /** Items with no existing coverage — the true gaps requiring new work. */
  gapItems?: ProgramItem[];
}

// ---------------------------------------------------------------------------
// Domain → priority mappings per framework
// ---------------------------------------------------------------------------

const FRAMEWORK_DOMAIN_PRIORITY: Record<string, Record<string, "critical" | "high" | "medium">> = {
  HIPAA: {
    "Administrative Safeguards": "high",
    "Physical Safeguards": "medium",
    "Technical Safeguards": "critical",
    "Organizational Requirements": "high",
    "Policies and Procedures": "medium",
    Documentation: "medium",
  },
  SOC2: {
    "Control Environment": "critical",
    Communication: "high",
    "Risk Assessment": "critical",
    Monitoring: "high",
    "Control Activities": "critical",
    "Access Controls": "critical",
    Authentication: "critical",
    "System Operations": "high",
    "Change Management": "high",
    Availability: "high",
    Confidentiality: "high",
    "Processing Integrity": "high",
    Privacy: "medium",
    "Audit Trail": "high",
    "Application Security": "critical",
    "Backup and Recovery": "high",
    "Business Continuity": "high",
    "Consent Management": "medium",
    "Complaint Management": "medium",
    "Automated Processing": "medium",
    "Organizational Controls": "high",
    "People Controls": "medium",
    "Physical Controls": "medium",
    "Technological Controls": "critical",
  },
  ISO27001: {
    "Organizational Controls": "high",
    "People Controls": "medium",
    "Physical Controls": "medium",
    "Technological Controls": "critical",
    "Information Security Policies": "high",
    "Organization of Information Security": "high",
    "Human Resource Security": "medium",
    "Asset Management": "high",
    "Access Control": "critical",
    Cryptography: "critical",
    "Physical and Environmental Security": "medium",
    "Operations Security": "critical",
    "Communications Security": "high",
    "System Acquisition, Development and Maintenance": "high",
    "Supplier Relationships": "high",
    "Information Security Incident Management": "critical",
    "Business Continuity Management": "high",
    Compliance: "high",
  },
  GDPR: {
    "Lawfulness of Processing": "critical",
    "Data Subject Rights": "critical",
    "Data Protection by Design": "high",
    "Data Protection Officer": "high",
    "International Transfers": "critical",
    "Security of Processing": "critical",
    "Controller and Processor": "high",
    "Data Breach Notification": "critical",
    "Records of Processing": "high",
    Accountability: "high",
    Consent: "critical",
    "Children's Data": "high",
    "Automated Decision Making": "high",
  },
  "NIST-CSF": {
    Identify: "high",
    Protect: "critical",
    Detect: "critical",
    Respond: "critical",
    Recover: "high",
    Govern: "high",
  },
};

// Fallback priority when domain not in the map
function domainToPriority(frameworkId: string, domain: string): "critical" | "high" | "medium" {
  const map = FRAMEWORK_DOMAIN_PRIORITY[frameworkId] ?? FRAMEWORK_DOMAIN_PRIORITY["SOC2"];
  return map[domain] ?? "medium";
}

// Map ControlDefinition.category to ProgramItem.category
function controlCategoryToProgramCategory(
  cat: ControlDefinition["category"],
): ProgramItem["category"] {
  switch (cat) {
    case "technical":
      return "technical_controls";
    case "physical":
      return "operations";
    case "contractual":
      return "legal";
    case "procedural":
      return "policies";
    case "organizational":
      return "governance";
    default:
      return "policies";
  }
}

function priorityToEffort(priority: "critical" | "high" | "medium"): string {
  switch (priority) {
    case "critical":
      return "1–3 weeks";
    case "high":
      return "3–7 days";
    case "medium":
      return "1–3 days";
  }
}

// ---------------------------------------------------------------------------
// Corridor transferability application
// ---------------------------------------------------------------------------

function applyTransferability(
  item: ProgramItem,
  corridors: CorridorTransferability[],
  existingFrameworkNames: string[],
): ProgramItem {
  const titleLower = item.title.toLowerCase();

  for (const corridor of corridors) {
    // Check shared controls
    for (const rule of corridor.sharedControls) {
      if (titleLower.includes(rule.pattern.toLowerCase())) {
        return {
          ...item,
          transferabilityStatus: rule.transferability,
          creditedFrom:
            corridor.sourceFrameworks
              .filter((sf) => existingFrameworkNames.includes(sf))
              .join(", ") || corridor.sourceFrameworks[0],
          transferabilityNote: rule.note,
        };
      }
    }
    // Check critical gaps — these explicitly need new work
    for (const gap of corridor.criticalGaps) {
      if (titleLower.includes(gap.pattern.toLowerCase())) {
        return {
          ...item,
          transferabilityStatus: "gap",
          transferabilityNote: gap.description,
        };
      }
    }
  }
  return item;
}

// ---------------------------------------------------------------------------
// Framework-driven program generation
// ---------------------------------------------------------------------------

function generateFrameworkDrivenProgram(responses: QuestionnaireResponses): GeneratedProgram {
  const { frameworkIds = [], existingFrameworks = [] } = responses;

  // Resolve applicable corridors
  const corridors: CorridorTransferability[] = [];
  for (const targetId of frameworkIds) {
    const rule = getCorridorRules(existingFrameworks, targetId);
    if (rule && !corridors.find((c) => c.corridorId === rule.corridorId)) {
      corridors.push(rule);
    }
  }

  const isGapClosure = existingFrameworks.length > 0;
  const overlapPercent = corridors.length
    ? Math.round(corridors.reduce((sum, c) => sum + c.overlapPercent, 0) / corridors.length)
    : undefined;

  const mauritiusBridge = isMauritiusBridgeRecommended(existingFrameworks, frameworkIds);

  let allItems: ProgramItem[] = [];

  for (const frameworkId of frameworkIds) {
    const controls: ControlDefinition[] =
      (ALL_CONTROLS[frameworkId] as unknown as ControlDefinition[]) ?? [];
    for (const control of controls) {
      const priority = domainToPriority(frameworkId, control.domain ?? "");
      let item: ProgramItem = {
        id: `${frameworkId}-${control.id}`,
        title: control.name,
        description: control.description,
        priority,
        category: controlCategoryToProgramCategory(control.category),
        estimatedEffort: priorityToEffort(priority),
        frameworks: [frameworkId],
        automatable: control.category === "technical",
        controlRef: (control as any).ref,
        domain: control.domain,
      };
      if (isGapClosure && corridors.length > 0) {
        item = applyTransferability(item, corridors, existingFrameworks);
      }
      allItems.push(item);
    }
  }

  // Deduplicate by title (same control surfaced by multiple frameworks)
  allItems = allItems.reduce((acc, item) => {
    const existing = acc.find((i) => i.title === item.title);
    if (!existing) {
      acc.push(item);
    } else {
      // Merge frameworks
      existing.frameworks = [...new Set([...existing.frameworks, ...item.frameworks])];
    }
    return acc;
  }, [] as ProgramItem[]);

  return buildGeneratedProgram(
    allItems,
    responses,
    isGapClosure ? "gap-closure" : "framework-driven",
    frameworkIds,
    existingFrameworks,
    overlapPercent,
    mauritiusBridge,
  );
}

// ---------------------------------------------------------------------------
// Shared output builder (both modes feed into this)
// ---------------------------------------------------------------------------

function buildGeneratedProgram(
  allItems: ProgramItem[],
  responses: QuestionnaireResponses,
  mode: GeneratedProgram["mode"],
  targetFrameworks?: string[],
  existingFrameworks?: string[],
  corridorOverlapPercent?: number,
  mauritiusBridgeRecommended?: boolean,
): GeneratedProgram {
  const priorityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2 };
  const categoryOrder: Record<string, number> = {
    governance: 0,
    legal: 1,
    policies: 2,
    technical_controls: 3,
    operations: 4,
    monitoring: 5,
    audit_prep: 6,
  };

  const sorted = [...allItems].sort((a, b) => {
    const pd = priorityOrder[a.priority] - priorityOrder[b.priority];
    return pd !== 0 ? pd : (categoryOrder[a.category] ?? 9) - (categoryOrder[b.category] ?? 9);
  });

  const criticalCount = sorted.filter((i) => i.priority === "critical").length;
  const highCount = sorted.filter((i) => i.priority === "high").length;
  const mediumCount = sorted.filter((i) => i.priority === "medium").length;

  const itemsByCategory = sorted.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, ProgramItem[]>,
  );

  const itemsByPriority = {
    critical: sorted.filter((i) => i.priority === "critical"),
    high: sorted.filter((i) => i.priority === "high"),
    medium: sorted.filter((i) => i.priority === "medium"),
  };

  const roadmap = {
    phase1_critical: itemsByPriority.critical,
    phase2_high: itemsByPriority.high,
    phase3_medium: itemsByPriority.medium,
  };

  const estimatedTimelineWeeks = Math.ceil(
    (criticalCount * 2 + highCount * 1.5 + mediumCount * 1) / 4,
  );

  // Gap-closure split
  const creditedItems = sorted.filter(
    (i) => i.transferabilityStatus === "full" || i.transferabilityStatus === "partial",
  );
  const gapItems = sorted.filter(
    (i) => i.transferabilityStatus === "gap" || !i.transferabilityStatus,
  );

  const title = targetFrameworks?.length
    ? `${targetFrameworks.join(" + ")} Compliance Program`
    : buildTemplateTitle(responses);

  const descParts: string[] = [];
  if (existingFrameworks?.length) {
    descParts.push(`Gap-closure program starting from ${existingFrameworks.join(", ")} compliance`);
    if (corridorOverlapPercent) {
      descParts.push(`(~${corridorOverlapPercent}% controls already satisfied)`);
    }
  } else if (targetFrameworks?.length) {
    descParts.push(`Framework-driven compliance program targeting ${targetFrameworks.join(", ")}`);
  } else {
    descParts.push("Comprehensive compliance program");
  }
  if (mauritiusBridgeRecommended) {
    descParts.push(
      "• Mauritius VAITOS bridge recommended — 82% EU overlap, GDPR adequacy status shortens your path to GDPR/MiCA compliance.",
    );
  }

  return {
    title,
    description: descParts.join(" "),
    mode,
    ...(targetFrameworks?.length ? { targetFrameworks } : {}),
    ...(existingFrameworks?.length ? { existingFrameworks } : {}),
    ...(corridorOverlapPercent !== undefined ? { corridorOverlapPercent } : {}),
    ...(mauritiusBridgeRecommended ? { mauritiusBridgeRecommended } : {}),
    totalItems: sorted.length,
    criticalCount,
    highCount,
    mediumCount,
    estimatedTimelineWeeks,
    items: sorted,
    itemsByCategory,
    itemsByPriority,
    roadmap,
    ...(mode === "gap-closure" ? { creditedItems, gapItems } : {}),
  };
}

function buildTemplateTitle(responses: QuestionnaireResponses): string {
  const primaryIndustry = mapLegacyIndustryValue(responses.org_industry || "other");
  const baseTemplate = BASE_TEMPLATE_REGISTRY[primaryIndustry];
  const serviceModuleNames =
    responses.additional_services
      ?.filter((s) => s !== "none")
      .map((s) => SERVICE_MODULE_REGISTRY[s]?.name)
      .filter(Boolean) ?? [];
  return serviceModuleNames.length > 0
    ? `${baseTemplate?.name ?? primaryIndustry} + ${serviceModuleNames.join(", ")}`
    : (baseTemplate?.name ?? primaryIndustry);
}

// ---------------------------------------------------------------------------
// Legacy industry-template path (unchanged behaviour)
// ---------------------------------------------------------------------------

function mapLegacyIndustryValue(industry: string): string {
  const legacyMapping: Record<string, string> = {
    defi: "defi_other",
    nft: "nft_other",
    exchange: "cex",
    wallet: "custody_wallet",
    gaming: "gaming_metaverse",
    infrastructure: "infrastructure_other",
  };
  return legacyMapping[industry] || industry;
}

function generateTemplateProgram(responses: QuestionnaireResponses): GeneratedProgram {
  const primaryIndustry = mapLegacyIndustryValue(responses.org_industry || "other");
  const baseTemplate = BASE_TEMPLATE_REGISTRY[primaryIndustry];
  if (!baseTemplate) {
    throw new Error(`No template found for industry: ${primaryIndustry}`);
  }

  let allItems: ProgramItem[] = [...baseTemplate.items];

  if (responses.blockchain_focused && responses.additional_services) {
    const validServices = (
      Array.isArray(responses.additional_services)
        ? responses.additional_services
        : [responses.additional_services]
    ).filter((s) => s !== "none");

    for (const serviceId of validServices) {
      const serviceModule = SERVICE_MODULE_REGISTRY[serviceId];
      if (serviceModule) {
        allItems = [
          ...allItems,
          ...serviceModule.items.map((item) => ({ ...item, id: `${serviceId}_${item.id}` })),
        ];
      }
    }
  }

  // Deduplicate
  allItems = allItems.reduce((acc, item) => {
    if (!acc.find((i) => i.title === item.title)) acc.push(item);
    return acc;
  }, [] as ProgramItem[]);

  return buildGeneratedProgram(allItems, responses, "template");
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

/**
 * Generate a compliance program. When `responses.frameworkIds` is provided the
 * generator uses real control definitions (framework-driven / gap-closure mode).
 * Otherwise it falls back to the original industry-template approach.
 */
export function generateComprehensiveProgram(responses: QuestionnaireResponses): GeneratedProgram {
  if (responses.frameworkIds && responses.frameworkIds.length > 0) {
    return generateFrameworkDrivenProgram(responses);
  }
  return generateTemplateProgram(responses);
}

// ---------------------------------------------------------------------------
// Preview helper
// ---------------------------------------------------------------------------

export function getProgramPreview(
  industry: string,
  additionalServices: string[] = [],
  frameworkIds: string[] = [],
): {
  baseTemplate: string;
  modules: string[];
  estimatedItems: number;
  frameworks?: string[];
} {
  if (frameworkIds.length > 0) {
    const totalControls = frameworkIds.reduce((sum, fid) => {
      const controls = (ALL_CONTROLS[fid] as unknown as ControlDefinition[]) ?? [];
      return sum + controls.length;
    }, 0);
    return {
      baseTemplate: frameworkIds.join(" + "),
      modules: [],
      estimatedItems: totalControls,
      frameworks: frameworkIds,
    };
  }

  const mappedIndustry = mapLegacyIndustryValue(industry);
  const baseTemplate = BASE_TEMPLATE_REGISTRY[mappedIndustry];
  if (!baseTemplate) {
    return { baseTemplate: "Unknown", modules: [], estimatedItems: 0 };
  }

  const validServices = additionalServices.filter((s) => s !== "none");
  const modules = validServices
    .map((s) => SERVICE_MODULE_REGISTRY[s]?.name)
    .filter(Boolean) as string[];
  const moduleItemCount = validServices.reduce(
    (sum, sid) => sum + (SERVICE_MODULE_REGISTRY[sid]?.items.length ?? 0),
    0,
  );

  return {
    baseTemplate: baseTemplate.name,
    modules,
    estimatedItems: baseTemplate.items.length + moduleItemCount,
  };
}

// ---------------------------------------------------------------------------
// CSV / JSON export helpers (unchanged)
// ---------------------------------------------------------------------------

export function exportProgramToCSV(program: GeneratedProgram): string {
  const headers = [
    "Priority",
    "Category",
    "Title",
    "Description",
    "Estimated Effort",
    "Frameworks",
    "Automatable",
    "Dependencies",
    "Transfer Status",
    "Credited From",
  ];
  const rows = program.items.map((item) => [
    item.priority,
    item.category,
    item.title,
    item.description,
    item.estimatedEffort,
    item.frameworks.join("; "),
    item.automatable ? "Yes" : "No",
    item.dependencies?.join("; ") || "",
    item.transferabilityStatus || "",
    item.creditedFrom || "",
  ]);
  return [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
}

export function exportProgramToJSON(program: GeneratedProgram): string {
  return JSON.stringify(program, null, 2);
}

// ---------------------------------------------------------------------------
// Health + next-actions helpers (unchanged)
// ---------------------------------------------------------------------------

export function calculateComplianceHealth(
  program: GeneratedProgram,
  completedItemIds: string[],
): {
  overallScore: number;
  criticalComplete: number;
  highComplete: number;
  mediumComplete: number;
  progressPercentage: number;
} {
  const completedSet = new Set(completedItemIds);
  const criticalComplete = program.itemsByPriority.critical.filter((i) =>
    completedSet.has(i.id),
  ).length;
  const highComplete = program.itemsByPriority.high.filter((i) => completedSet.has(i.id)).length;
  const mediumComplete = program.itemsByPriority.medium.filter((i) =>
    completedSet.has(i.id),
  ).length;

  const criticalScore =
    program.criticalCount > 0 ? (criticalComplete / program.criticalCount) * 0.5 * 100 : 50;
  const highScore = program.highCount > 0 ? (highComplete / program.highCount) * 0.3 * 100 : 30;
  const mediumScore =
    program.mediumCount > 0 ? (mediumComplete / program.mediumCount) * 0.2 * 100 : 20;

  return {
    overallScore: Math.round(criticalScore + highScore + mediumScore),
    criticalComplete,
    highComplete,
    mediumComplete,
    progressPercentage: Math.round(
      (completedItemIds.length / Math.max(program.totalItems, 1)) * 100,
    ),
  };
}

export function getNextRecommendedActions(
  program: GeneratedProgram,
  completedItemIds: string[],
  limit = 5,
): ProgramItem[] {
  const completedSet = new Set(completedItemIds);
  return program.items
    .filter((item) => {
      if (completedSet.has(item.id)) return false;
      if (item.transferabilityStatus === "full") return false; // already satisfied
      if (item.dependencies?.length) {
        return item.dependencies.every((dep) => completedSet.has(dep));
      }
      return true;
    })
    .slice(0, limit);
}
