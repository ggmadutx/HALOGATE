import { z } from "zod";
import { db } from "../db";
import { aiOutputValidations, type InsertAiOutputValidation, type AiOutputValidation } from "@shared/schema";
import { extractCitations, findInvalidCitations, validateTextCitations, type ExtractedCitation } from "../lib/regulationRegistry";
import { logger } from "../logger";
import crypto from "crypto";
import { eq, and, gte, sql, count } from "drizzle-orm";

export interface ValidationContext {
  aiService: string;
  contentType: string;
  contentId?: string;
  orgProfileId?: string;
  generationId?: number;
  modelName?: string;
  promptVersion?: string;
  expectedSchema?: z.ZodSchema;
  expectedSections?: string[];
  minWordCount?: number;
  contentCategory?: 'regulatory' | 'technical' | 'conversational';
}

export interface ValidationResult {
  status: 'passed' | 'warning' | 'failed';
  overallScore: number;
  structureValid: boolean;
  structureErrors: string[];
  citationsChecked: number;
  citationsValid: number;
  citationsInvalid: number;
  invalidCitations: string[];
  contentQualityScore: number;
  qualityIssues: string[];
  wordCount: number;
  minWordCountMet: boolean;
  completenessScore: number;
  missingElements: string[];
  hallucinationFlags: string[];
  hallucinationRisk: 'none' | 'low' | 'medium' | 'high';
  validatedAt: Date;
  validationId?: number;
}

const KNOWN_FRAMEWORKS = [
  "GDPR", "CCPA", "CPRA", "SOC2", "SOC 2", "ISO27001", "ISO 27001",
  "HIPAA", "MiCA", "DORA", "NIS2", "NIS 2", "PCI-DSS", "PCI DSS",
  "NIST", "NIST CSF", "NIST 800-53", "LGPD", "PIPEDA", "PDPA", "APPI",
  "POPIA", "FERPA", "GLBA", "FISMA", "FedRAMP", "CMMC", "CIS",
  "COBIT", "ITIL", "ISO 27701", "ISO 27018", "ISO 22301",
  "EU AI Act", "AI Act", "TCFD", "GRI", "SOX", "COSO",
];

const INFORMAL_TERMS = [
  "stuff", "things", "kinda", "lol", "gonna", "wanna", "idk",
  "tbh", "imo", "imho", "btw", "fyi", "omg", "smh", "ngl",
  "yolo", "bruh", "bro", "dude", "chill", "vibe", "lowkey",
  "highkey", "nah", "yeah", "yep", "nope", "dunno", "gotta",
];

const PLACEHOLDER_PATTERNS = [
  /\[TODO\]/gi,
  /\[INSERT\]/gi,
  /\[TBD\]/gi,
  /\[PLACEHOLDER\]/gi,
  /\[FILL IN\]/gi,
  /\[ADD HERE\]/gi,
  /\[YOUR .+?\]/gi,
  /\[COMPANY NAME\]/gi,
  /\[DATE\]/gi,
  /\[NAME\]/gi,
];

function toText(content: string | object): string {
  if (typeof content === "string") return content;
  try {
    return JSON.stringify(content, null, 2);
  } catch {
    return String(content);
  }
}

export function validateStructure(
  content: unknown,
  schema: z.ZodSchema
): { valid: boolean; errors: string[] } {
  try {
    schema.parse(content);
    return { valid: true, errors: [] };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errors = err.errors.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      return { valid: false, errors };
    }
    return { valid: false, errors: ["Unknown structure validation error"] };
  }
}

export function validateCitationsCheck(
  text: string
): { checked: number; valid: number; invalid: number; invalidList: string[] } {
  const result = validateTextCitations(text);
  return {
    checked: result.total,
    valid: result.valid.length,
    invalid: result.invalid.length,
    invalidList: result.invalid.map((c) => `${c.regulation} ${c.articleCode}`),
  };
}

export function assessContentQuality(
  text: string,
  context: ValidationContext
): { score: number; issues: string[]; wordCount: number; minWordCountMet: boolean } {
  const issues: string[] = [];
  let score = 100;

  const words = text.trim().split(/\s+/).filter((w) => w.length > 0);
  const wordCount = text.trim().length === 0 ? 0 : words.length;

  const defaultMin =
    context.contentCategory === 'conversational'
      ? 10
      : context.contentType === "policy_section" ||
        context.contentType === "gap_analysis"
      ? 200
      : 50;
  const minWordCount = context.minWordCount ?? defaultMin;
  const minWordCountMet = wordCount >= minWordCount;

  if (wordCount === 0) {
    issues.push("Content is empty");
    score = 0;
    return { score, issues, wordCount, minWordCountMet };
  }

  if (!minWordCountMet) {
    issues.push(
      `Word count ${wordCount} is below minimum ${minWordCount}`
    );
    score -= 20;
  }

  let placeholderCount = 0;
  for (const pattern of PLACEHOLDER_PATTERNS) {
    const matches = text.match(new RegExp(pattern.source, pattern.flags));
    if (matches) placeholderCount += matches.length;
  }
  if (placeholderCount > 0) {
    const ratio = placeholderCount / Math.max(wordCount / 10, 1);
    if (ratio > 0.5) {
      issues.push(
        `Content dominated by placeholders (${placeholderCount} found)`
      );
      score -= 30;
    } else if (placeholderCount >= 3) {
      issues.push(`Multiple placeholders detected (${placeholderCount})`);
      score -= 15;
    } else {
      issues.push(`Placeholder detected (${placeholderCount})`);
      score -= 5;
    }
  }

  if (context.contentCategory !== 'conversational') {
    const lowerText = text.toLowerCase();
    const foundInformal: string[] = [];
    for (const term of INFORMAL_TERMS) {
      const regex = new RegExp(`\\b${term}\\b`, "gi");
      if (regex.test(lowerText)) {
        foundInformal.push(term);
      }
    }
    if (foundInformal.length > 0) {
      issues.push(
        `Informal language detected: ${foundInformal.join(", ")}`
      );
      score -= Math.min(foundInformal.length * 5, 25);
    }
  }

  const sentences = text.split(/[.!?]+/).map((s) => s.trim().toLowerCase()).filter((s) => s.length > 10);
  const sentenceCounts = new Map<string, number>();
  for (const sentence of sentences) {
    sentenceCounts.set(sentence, (sentenceCounts.get(sentence) || 0) + 1);
  }
  const repeatedSentences = Array.from(sentenceCounts.entries()).filter(
    ([, count]) => count >= 3
  );
  if (repeatedSentences.length > 0) {
    issues.push(
      `Excessive repetition: ${repeatedSentences.length} sentence(s) repeated 3+ times`
    );
    score -= 20;
  }

  if (wordCount > 20 && wordCount < 500) {
    const lines = text.split("\n").filter((l) => l.trim().length > 0);
    const promptIndicators = [
      /^(generate|create|write|produce|draft)\s/i,
      /^(please|can you|could you)\s/i,
      /\bfor the following\b/i,
      /\bbased on\b.*\bgenerate\b/i,
    ];
    let promptHits = 0;
    for (const line of lines.slice(0, 3)) {
      for (const indicator of promptIndicators) {
        if (indicator.test(line)) promptHits++;
      }
    }
    if (promptHits >= 2) {
      issues.push("Content appears to echo the prompt rather than provide output");
      score -= 30;
    }
  }

  return { score: Math.max(score, 0), issues, wordCount, minWordCountMet };
}

export function scoreCompleteness(
  content: string | object,
  expectedSections: string[]
): { score: number; missing: string[] } {
  if (!expectedSections || expectedSections.length === 0) {
    return { score: 100, missing: [] };
  }

  const text = toText(content).toLowerCase();
  const missing: string[] = [];

  for (const section of expectedSections) {
    const sectionLower = section.toLowerCase();
    const patterns = [
      sectionLower,
      sectionLower.replace(/\s+/g, "_"),
      sectionLower.replace(/\s+/g, "-"),
    ];

    const found = patterns.some((p) => text.includes(p));

    if (!found) {
      const headerRegex = new RegExp(
        `(?:^|\\n)\\s*(?:#{1,6}\\s*)?${section.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
        "im"
      );
      if (!headerRegex.test(toText(content))) {
        missing.push(section);
      }
    }
  }

  const score =
    expectedSections.length > 0
      ? Math.round(
          ((expectedSections.length - missing.length) /
            expectedSections.length) *
            100
        )
      : 100;

  return { score, missing };
}

export function detectHallucinations(
  text: string
): { flags: string[]; risk: 'none' | 'low' | 'medium' | 'high' } {
  const flags: string[] = [];

  const citationResult = validateTextCitations(text);
  if (citationResult.invalid.length > 0) {
    for (const c of citationResult.invalid) {
      flags.push(`Invalid citation: ${c.regulation} ${c.articleCode}`);
    }
  }

  const frameworkRegex =
    /\b(?:comply with|compliance with|under|per|according to|as required by|mandated by)\s+(?:the\s+)?([A-Z][A-Za-z0-9\s\-/]+?)(?:\s+(?:regulation|framework|standard|directive|act|law|requirement))?(?:\s*[,.\)])/gi;
  let fwMatch: RegExpExecArray | null;
  const checkedFrameworks = new Set<string>();

  while ((fwMatch = frameworkRegex.exec(text)) !== null) {
    const ref = fwMatch[1].trim();
    if (ref.length < 3 || ref.length > 50) continue;
    if (checkedFrameworks.has(ref.toUpperCase())) continue;
    checkedFrameworks.add(ref.toUpperCase());

    const isKnown = KNOWN_FRAMEWORKS.some(
      (kf) => kf.toUpperCase() === ref.toUpperCase() ||
        ref.toUpperCase().includes(kf.toUpperCase())
    );

    if (!isKnown) {
      const looksLikeFramework =
        /^[A-Z]{2,}/.test(ref) ||
        /\d{4,}/.test(ref) ||
        /(?:ISO|IEC|IEEE|ANSI|BSI|DIN)\s/i.test(ref);
      if (looksLikeFramework) {
        flags.push(`Potentially fabricated framework reference: "${ref}"`);
      }
    }
  }

  const caseLawPattern =
    /\b(?:in the case of|in\s+\w+\s+v\.?\s+\w+|(?:the|a)\s+\w+\s+ruling|landmark\s+(?:case|ruling|decision))\b/gi;
  const caseLawMatches = text.match(caseLawPattern);
  if (caseLawMatches && caseLawMatches.length > 0) {
    for (const m of caseLawMatches) {
      flags.push(`Unverifiable legal reference: "${m.trim()}"`);
    }
  }

  const enforcementPattern =
    /(?:fined|penalized|sanctioned)\s+(?:\$|€|£)[\d,.]+\s+(?:million|billion|thousand)/gi;
  const enforcementMatches = text.match(enforcementPattern);
  if (enforcementMatches && enforcementMatches.length > 0) {
    for (const m of enforcementMatches) {
      flags.push(`Unverifiable enforcement claim: "${m.trim()}"`);
    }
  }

  const shallStatements = new Map<string, Set<string>>();
  const shallRegex =
    /\b(?:shall|must)\s+(not\s+)?(\w+(?:\s+\w+){0,3})/gi;
  let shallMatch: RegExpExecArray | null;
  while ((shallMatch = shallRegex.exec(text)) !== null) {
    const negated = !!shallMatch[1];
    const action = shallMatch[2].toLowerCase().trim();
    if (!shallStatements.has(action)) {
      shallStatements.set(action, new Set());
    }
    shallStatements.get(action)!.add(negated ? "negative" : "positive");
  }
  for (const [action, polarities] of shallStatements) {
    if (polarities.has("positive") && polarities.has("negative")) {
      flags.push(`Contradictory requirement: both "shall" and "shall not" for "${action}"`);
    }
  }

  let risk: 'none' | 'low' | 'medium' | 'high' = 'none';
  if (flags.length === 0) risk = 'none';
  else if (flags.length <= 2) risk = 'low';
  else if (flags.length <= 5) risk = 'medium';
  else risk = 'high';

  return { flags, risk };
}

function computeHallucinationPenalty(risk: 'none' | 'low' | 'medium' | 'high'): number {
  switch (risk) {
    case 'none': return 0;
    case 'low': return 15;
    case 'medium': return 40;
    case 'high': return 80;
  }
}

function computeOverallScore(
  structureValid: boolean,
  citationAccuracy: number,
  qualityScore: number,
  completenessScore: number,
  hallucinationRisk: 'none' | 'low' | 'medium' | 'high'
): number {
  const structureScore = structureValid ? 100 : 0;
  const hallucinationScore = 100 - computeHallucinationPenalty(hallucinationRisk);

  const weighted =
    structureScore * 0.2 +
    citationAccuracy * 0.25 +
    qualityScore * 0.25 +
    completenessScore * 0.2 +
    hallucinationScore * 0.1;

  return Math.round(Math.max(0, Math.min(100, weighted)));
}

function determineStatus(
  overallScore: number,
  structureValid: boolean,
  hadExpectedSchema: boolean,
  hallucinationRisk: 'none' | 'low' | 'medium' | 'high',
  wordCount: number,
  citationsChecked: number,
  citationsInvalid: number
): 'passed' | 'warning' | 'failed' {
  const hasCritical =
    (!structureValid && hadExpectedSchema) ||
    hallucinationRisk === 'high' ||
    wordCount === 0 ||
    (citationsChecked > 0 && citationsInvalid / citationsChecked > 0.5);

  if (hasCritical) return 'failed';
  if (overallScore >= 80) return 'passed';
  if (overallScore >= 60) return 'warning';
  return 'failed';
}

export async function persistValidation(
  result: ValidationResult,
  context: ValidationContext
): Promise<number> {
  try {
    const textForHash = typeof result === "object" ? JSON.stringify(result) : String(result);
    const inputHash = crypto
      .createHash("sha256")
      .update(textForHash)
      .digest("hex")
      .slice(0, 32);

    const record: InsertAiOutputValidation = {
      aiService: context.aiService,
      contentType: context.contentType,
      contentId: context.contentId ?? null,
      orgProfileId: context.orgProfileId ?? null,
      generationId: context.generationId ?? null,
      validationStatus: result.status,
      overallScore: result.overallScore,
      structureValid: result.structureValid,
      structureErrors: result.structureErrors.length > 0 ? result.structureErrors : null,
      citationsChecked: result.citationsChecked,
      citationsValid: result.citationsValid,
      citationsInvalid: result.citationsInvalid,
      invalidCitations: result.invalidCitations.length > 0 ? result.invalidCitations : null,
      contentQualityScore: result.contentQualityScore,
      qualityIssues: result.qualityIssues.length > 0 ? result.qualityIssues : null,
      wordCount: result.wordCount,
      minWordCountMet: result.minWordCountMet,
      completenessScore: result.completenessScore,
      missingElements: result.missingElements.length > 0 ? result.missingElements : null,
      hallucinationFlags: result.hallucinationFlags.length > 0 ? result.hallucinationFlags : null,
      hallucinationRisk: result.hallucinationRisk,
      modelName: context.modelName ?? null,
      promptVersion: context.promptVersion ?? null,
      inputHash,
    };

    const [inserted] = await db
      .insert(aiOutputValidations)
      .values(record)
      .returning({ id: aiOutputValidations.id });

    logger.info(
      `[AIOutputValidator] Persisted validation id=${inserted.id} status=${result.status} score=${result.overallScore} service=${context.aiService}`
    );

    return inserted.id;
  } catch (err) {
    logger.error(
      `[AIOutputValidator] Failed to persist validation: ${err instanceof Error ? err.message : "unknown error"}`
    );
    return -1;
  }
}

export async function validateAIOutput(
  content: string | object,
  context: ValidationContext
): Promise<ValidationResult> {
  logger.debug(
    `[AIOutputValidator] Validating output for service=${context.aiService} type=${context.contentType}`
  );

  const text = toText(content);

  let structureValid = true;
  let structureErrors: string[] = [];
  if (context.expectedSchema) {
    const structResult = validateStructure(content, context.expectedSchema);
    structureValid = structResult.valid;
    structureErrors = structResult.errors;
    if (!structureValid) {
      logger.warn(
        `[AIOutputValidator] Structure validation failed: ${structureErrors.join("; ")}`
      );
    }
  }

  const citationResult = validateCitationsCheck(text);

  const qualityResult = assessContentQuality(text, context);

  const completenessResult = scoreCompleteness(
    content,
    context.expectedSections ?? []
  );

  const hallucinationResult = detectHallucinations(text);

  const citationAccuracy =
    citationResult.checked > 0
      ? Math.round((citationResult.valid / citationResult.checked) * 100)
      : 100;

  const overallScore = computeOverallScore(
    structureValid,
    citationAccuracy,
    qualityResult.score,
    completenessResult.score,
    hallucinationResult.risk
  );

  const status = determineStatus(
    overallScore,
    structureValid,
    !!context.expectedSchema,
    hallucinationResult.risk,
    qualityResult.wordCount,
    citationResult.checked,
    citationResult.invalid
  );

  const result: ValidationResult = {
    status,
    overallScore,
    structureValid,
    structureErrors,
    citationsChecked: citationResult.checked,
    citationsValid: citationResult.valid,
    citationsInvalid: citationResult.invalid,
    invalidCitations: citationResult.invalidList,
    contentQualityScore: qualityResult.score,
    qualityIssues: qualityResult.issues,
    wordCount: qualityResult.wordCount,
    minWordCountMet: qualityResult.minWordCountMet,
    completenessScore: completenessResult.score,
    missingElements: completenessResult.missing,
    hallucinationFlags: hallucinationResult.flags,
    hallucinationRisk: hallucinationResult.risk,
    validatedAt: new Date(),
  };

  const validationId = await persistValidation(result, context);
  if (validationId > 0) {
    result.validationId = validationId;
  }

  logger.info(
    `[AIOutputValidator] Validation complete: status=${status} score=${overallScore} service=${context.aiService}`
  );

  return result;
}

export async function validatePolicyContent(
  content: string,
  context: Partial<ValidationContext>
): Promise<ValidationResult> {
  return validateAIOutput(content, {
    aiService: context.aiService ?? "aiTemplateService",
    contentType: context.contentType ?? "policy_section",
    minWordCount: context.minWordCount ?? 200,
    contentCategory: "regulatory",
    ...context,
  } as ValidationContext);
}

export async function validateControlSuggestion(
  content: string | object,
  context: Partial<ValidationContext>
): Promise<ValidationResult> {
  return validateAIOutput(content, {
    aiService: context.aiService ?? "aiControlSuggestions",
    contentType: context.contentType ?? "control_suggestion",
    minWordCount: context.minWordCount ?? 50,
    contentCategory: "regulatory",
    ...context,
  } as ValidationContext);
}

export async function validateRegulatoryAnalysis(
  content: string | object,
  context: Partial<ValidationContext>
): Promise<ValidationResult> {
  return validateAIOutput(content, {
    aiService: context.aiService ?? "aiRegulatoryAnalysis",
    contentType: context.contentType ?? "regulatory_alert",
    minWordCount: context.minWordCount ?? 100,
    contentCategory: "regulatory",
    ...context,
  } as ValidationContext);
}

export async function validateChatResponse(
  content: string,
  context: Partial<ValidationContext>
): Promise<ValidationResult> {
  return validateAIOutput(content, {
    aiService: context.aiService ?? "aiChat",
    contentType: context.contentType ?? "chat_response",
    minWordCount: context.minWordCount ?? 10,
    contentCategory: "conversational",
    ...context,
  } as ValidationContext);
}

export async function getValidationStats(
  filters?: { aiService?: string; orgProfileId?: string; since?: Date }
): Promise<{ total: number; passed: number; warnings: number; failed: number; avgScore: number }> {
  try {
    const conditions: any[] = [];
    if (filters?.aiService) {
      conditions.push(eq(aiOutputValidations.aiService, filters.aiService));
    }
    if (filters?.orgProfileId) {
      conditions.push(eq(aiOutputValidations.orgProfileId, filters.orgProfileId));
    }
    if (filters?.since) {
      conditions.push(gte(aiOutputValidations.createdAt, filters.since));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
      .select({
        total: count(),
        passed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'passed')`,
        warnings: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'warning')`,
        failed: sql<number>`count(*) filter (where ${aiOutputValidations.validationStatus} = 'failed')`,
        avgScore: sql<number>`coalesce(avg(${aiOutputValidations.overallScore}), 0)`,
      })
      .from(aiOutputValidations)
      .where(whereClause);

    const row = rows[0];
    return {
      total: Number(row?.total ?? 0),
      passed: Number(row?.passed ?? 0),
      warnings: Number(row?.warnings ?? 0),
      failed: Number(row?.failed ?? 0),
      avgScore: Math.round(Number(row?.avgScore ?? 0)),
    };
  } catch (err) {
    logger.error(
      `[AIOutputValidator] Failed to fetch stats: ${err instanceof Error ? err.message : "unknown"}`
    );
    return { total: 0, passed: 0, warnings: 0, failed: 0, avgScore: 0 };
  }
}

export async function getValidationById(
  id: number
): Promise<AiOutputValidation | null> {
  try {
    const [record] = await db
      .select()
      .from(aiOutputValidations)
      .where(eq(aiOutputValidations.id, id))
      .limit(1);

    return record ?? null;
  } catch (err) {
    logger.error(
      `[AIOutputValidator] Failed to fetch validation id=${id}: ${err instanceof Error ? err.message : "unknown"}`
    );
    return null;
  }
}

class AIOutputValidationService {
  validateAIOutput = validateAIOutput;
  validateStructure = validateStructure;
  validateCitations = validateCitationsCheck;
  assessContentQuality = assessContentQuality;
  scoreCompleteness = scoreCompleteness;
  detectHallucinations = detectHallucinations;
  persistValidation = persistValidation;
  validatePolicyContent = validatePolicyContent;
  validateControlSuggestion = validateControlSuggestion;
  validateRegulatoryAnalysis = validateRegulatoryAnalysis;
  validateChatResponse = validateChatResponse;
  getValidationStats = getValidationStats;
  getValidationById = getValidationById;
}

const aiOutputValidationService = new AIOutputValidationService();
export default aiOutputValidationService;
