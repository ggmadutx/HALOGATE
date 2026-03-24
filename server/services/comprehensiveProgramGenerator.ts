/**
 * Comprehensive Program Generator Service
 *
 * Generates complete compliance programs by combining:
 * 1. Base template (selected by primary industry)
 * 2. Service add-on modules (selected by additional_services)
 * 3. Priority/phasing system for implementation roadmap
 */

import {
  ProgramTemplate,
  ServiceModule,
  ProgramItem,
  BASE_TEMPLATE_REGISTRY,
  SERVICE_MODULE_REGISTRY,
} from '../documents/comprehensiveProgramTemplates';

export interface QuestionnaireResponses {
  org_industry?: string;
  additional_services?: string[];
  blockchain_focused?: boolean;
  org_size?: string;
  jurisdictions?: string[];
  [key: string]: any;
}

export interface GeneratedProgram {
  title: string;
  description: string;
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
}

/**
 * Map legacy industry values to new granular values
 */
function mapLegacyIndustryValue(industry: string): string {
  const legacyMapping: Record<string, string> = {
    'defi': 'defi_other',
    'nft': 'nft_other',
    'exchange': 'cex',
    'wallet': 'custody_wallet',
    'gaming': 'gaming_metaverse',
    'infrastructure': 'infrastructure_other',
  };

  return legacyMapping[industry] || industry;
}

/**
 * Generate a comprehensive compliance program based on questionnaire responses
 */
export function generateComprehensiveProgram(
  responses: QuestionnaireResponses
): GeneratedProgram {
  // Step 1: Get base template
  const primaryIndustry = mapLegacyIndustryValue(responses.org_industry || 'other');
  const baseTemplate = BASE_TEMPLATE_REGISTRY[primaryIndustry];

  if (!baseTemplate) {
    throw new Error(`No template found for industry: ${primaryIndustry}`);
  }

  // Step 2: Collect items from base template
  let allItems: ProgramItem[] = [...baseTemplate.items];

  // Step 3: Add service module items if blockchain_focused
  if (responses.blockchain_focused && responses.additional_services) {
    const selectedServices = Array.isArray(responses.additional_services)
      ? responses.additional_services
      : [responses.additional_services];

    // Filter out 'none'
    const validServices = selectedServices.filter(s => s !== 'none');

    for (const serviceId of validServices) {
      const serviceModule = SERVICE_MODULE_REGISTRY[serviceId];
      if (serviceModule) {
        // Add service module items with a prefix to avoid ID collisions
        const serviceItems = serviceModule.items.map(item => ({
          ...item,
          id: `${serviceId}_${item.id}`,
        }));
        allItems = [...allItems, ...serviceItems];
      }
    }
  }

  // Step 4: Remove duplicate items (by title)
  const uniqueItems = allItems.reduce((acc, item) => {
    const existing = acc.find(i => i.title === item.title);
    if (!existing) {
      acc.push(item);
    }
    return acc;
  }, [] as ProgramItem[]);

  // Step 5: Sort by priority (critical first) and category
  const priorityOrder = { critical: 0, high: 1, medium: 2 };
  const categoryOrder = {
    governance: 0,
    legal: 1,
    policies: 2,
    technical_controls: 3,
    operations: 4,
    monitoring: 5,
    audit_prep: 6,
  };

  const sortedItems = uniqueItems.sort((a, b) => {
    // First by priority
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    // Then by category
    return categoryOrder[a.category] - categoryOrder[b.category];
  });

  // Step 6: Calculate statistics
  const criticalCount = sortedItems.filter(i => i.priority === 'critical').length;
  const highCount = sortedItems.filter(i => i.priority === 'high').length;
  const mediumCount = sortedItems.filter(i => i.priority === 'medium').length;

  // Step 7: Group by category
  const itemsByCategory = sortedItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ProgramItem[]>);

  // Step 8: Group by priority
  const itemsByPriority = {
    critical: sortedItems.filter(i => i.priority === 'critical'),
    high: sortedItems.filter(i => i.priority === 'high'),
    medium: sortedItems.filter(i => i.priority === 'medium'),
  };

  // Step 9: Create implementation roadmap
  const roadmap = {
    phase1_critical: itemsByPriority.critical,
    phase2_high: itemsByPriority.high,
    phase3_medium: itemsByPriority.medium,
  };

  // Step 10: Estimate timeline (rough heuristic)
  const estimatedTimelineWeeks = Math.ceil(
    (criticalCount * 2 + highCount * 1.5 + mediumCount * 1) / 4
  );

  // Step 11: Build program title
  const serviceModuleNames = responses.additional_services
    ?.filter(s => s !== 'none')
    .map(s => SERVICE_MODULE_REGISTRY[s]?.name)
    .filter(Boolean) || [];

  const programTitle = serviceModuleNames.length > 0
    ? `${baseTemplate.name} + ${serviceModuleNames.join(', ')}`
    : baseTemplate.name;

  return {
    title: programTitle,
    description: `Comprehensive compliance program for ${baseTemplate.name}`,
    totalItems: sortedItems.length,
    criticalCount,
    highCount,
    mediumCount,
    estimatedTimelineWeeks,
    items: sortedItems,
    itemsByCategory,
    itemsByPriority,
    roadmap,
  };
}

/**
 * Get a summary of what the program covers (for display before generation)
 */
export function getProgramPreview(
  industry: string,
  additionalServices: string[] = []
): {
  baseTemplate: string;
  modules: string[];
  estimatedItems: number;
} {
  const mappedIndustry = mapLegacyIndustryValue(industry);
  const baseTemplate = BASE_TEMPLATE_REGISTRY[mappedIndustry];

  if (!baseTemplate) {
    return {
      baseTemplate: 'Unknown',
      modules: [],
      estimatedItems: 0,
    };
  }

  const validServices = additionalServices.filter(s => s !== 'none');
  const modules = validServices
    .map(s => SERVICE_MODULE_REGISTRY[s]?.name)
    .filter(Boolean);

  const baseItemCount = baseTemplate.items.length;
  const moduleItemCount = validServices.reduce((sum, serviceId) => {
    const module = SERVICE_MODULE_REGISTRY[serviceId];
    return sum + (module?.items.length || 0);
  }, 0);

  return {
    baseTemplate: baseTemplate.name,
    modules,
    estimatedItems: baseItemCount + moduleItemCount,
  };
}

/**
 * Export program to different formats
 */
export function exportProgramToCSV(program: GeneratedProgram): string {
  const headers = [
    'Priority',
    'Category',
    'Title',
    'Description',
    'Estimated Effort',
    'Frameworks',
    'Automatable',
    'Dependencies',
  ];

  const rows = program.items.map(item => [
    item.priority,
    item.category,
    item.title,
    item.description,
    item.estimatedEffort,
    item.frameworks.join('; '),
    item.automatable ? 'Yes' : 'No',
    item.dependencies?.join('; ') || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}

export function exportProgramToJSON(program: GeneratedProgram): string {
  return JSON.stringify(program, null, 2);
}

/**
 * Get compliance health score based on completed items
 */
export function calculateComplianceHealth(
  program: GeneratedProgram,
  completedItemIds: string[]
): {
  overallScore: number;
  criticalComplete: number;
  highComplete: number;
  mediumComplete: number;
  progressPercentage: number;
} {
  const completedSet = new Set(completedItemIds);

  const criticalComplete = program.itemsByPriority.critical.filter(
    i => completedSet.has(i.id)
  ).length;
  const highComplete = program.itemsByPriority.high.filter(
    i => completedSet.has(i.id)
  ).length;
  const mediumComplete = program.itemsByPriority.medium.filter(
    i => completedSet.has(i.id)
  ).length;

  // Weighted score: critical = 50%, high = 30%, medium = 20%
  const criticalWeight = 0.5;
  const highWeight = 0.3;
  const mediumWeight = 0.2;

  const criticalScore =
    program.criticalCount > 0
      ? (criticalComplete / program.criticalCount) * criticalWeight * 100
      : criticalWeight * 100;

  const highScore =
    program.highCount > 0
      ? (highComplete / program.highCount) * highWeight * 100
      : highWeight * 100;

  const mediumScore =
    program.mediumCount > 0
      ? (mediumComplete / program.mediumCount) * mediumWeight * 100
      : mediumWeight * 100;

  const overallScore = Math.round(criticalScore + highScore + mediumScore);

  const progressPercentage = Math.round(
    (completedItemIds.length / program.totalItems) * 100
  );

  return {
    overallScore,
    criticalComplete,
    highComplete,
    mediumComplete,
    progressPercentage,
  };
}

/**
 * Get next recommended actions (up to N items)
 */
export function getNextRecommendedActions(
  program: GeneratedProgram,
  completedItemIds: string[],
  limit: number = 5
): ProgramItem[] {
  const completedSet = new Set(completedItemIds);

  // Filter out completed items and items with unmet dependencies
  const availableItems = program.items.filter(item => {
    if (completedSet.has(item.id)) return false;

    // Check dependencies
    if (item.dependencies && item.dependencies.length > 0) {
      const allDependenciesMet = item.dependencies.every(depId =>
        completedSet.has(depId)
      );
      if (!allDependenciesMet) return false;
    }

    return true;
  });

  // Return top N by priority
  return availableItems.slice(0, limit);
}
