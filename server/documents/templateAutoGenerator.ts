/**
 * Template Auto-Generator System
 *
 * Automatically generates policy and assessment templates based on
 * identified coverage gaps in the Template Landscape.
 */

import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { logger } from "../logger";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface TemplateGap {
  id: string;
  type: "jurisdiction" | "framework" | "industry";
  name: string;
  aliases?: string[];
  priority: "high" | "medium" | "low";
  description: string;
  suggestedTemplateCount: number;
}

export interface GeneratedTemplate {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  jurisdiction: string;
  framework: string;
  version: string;
  lastUpdated: string;
  sections: number;
  wordCount: number;
  complexity: "basic" | "intermediate" | "advanced";
  description: string;
  applicableTo: string[];
  requiredFor: string[];
  relatedTemplates: string[];
  downloadCount: number;
  rating: number;
  tags: string[];
}

export interface GenerationResult {
  success: boolean;
  gapId: string;
  templatesGenerated: number;
  templates: GeneratedTemplate[];
  error?: string;
}

const TEMPLATE_GENERATION_PROMPT = `You are an expert privacy and compliance consultant. Generate professional policy templates for the given gap.

For each template, provide a JSON object with these exact fields:
- id: unique identifier following pattern "pol-{category}-{specific}-001" (e.g., "pol-eprivacy-cookie-001")
- name: descriptive template name
- category: one of "Privacy Governance", "Jurisdiction-Specific", "Industry-Specific", "Operational Procedures", "Regulatory Compliance"
- subcategory: specific subcategory matching the gap type
- jurisdiction: geographic scope (e.g., "European Union", "Global", "United States")
- framework: applicable regulatory framework(s)
- version: "1.0"
- lastUpdated: today's date in YYYY-MM-DD format
- sections: number of sections (typically 5-15)
- wordCount: estimated word count (typically 1500-4500)
- complexity: "basic", "intermediate", or "advanced"
- description: 2-3 sentence description of the template's purpose and coverage
- applicableTo: array of applicable industries/roles
- requiredFor: array of regulations/standards requiring this template
- relatedTemplates: array of related template IDs (can be empty)
- downloadCount: 0
- rating: 0
- tags: array of relevant keywords

Return ONLY a valid JSON array of template objects. No markdown, no explanations.`;

export async function generateTemplatesForGap(gap: TemplateGap): Promise<GenerationResult> {
  try {
    const templateCount = gap.suggestedTemplateCount || 5;

    const prompt = `${TEMPLATE_GENERATION_PROMPT}

Gap Details:
- Type: ${gap.type}
- Name: ${gap.name}
- Priority: ${gap.priority}
- Description: ${gap.description}

Generate exactly ${templateCount} unique, professional policy templates to address this gap.
Today's date: ${new Date().toISOString().split("T")[0]}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are an expert compliance template generator. Always respond with valid JSON only.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content || "[]";

    let templates: GeneratedTemplate[];
    try {
      const cleanedContent = content
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      templates = JSON.parse(cleanedContent);
    } catch (parseError) {
      logger.error("Failed to parse AI response:", parseError);
      return {
        success: false,
        gapId: gap.id,
        templatesGenerated: 0,
        templates: [],
        error: "Failed to parse AI-generated templates",
      };
    }

    if (!Array.isArray(templates)) {
      templates = [templates];
    }

    const validatedTemplates = templates.map((t, index) => ({
      ...t,
      id: t.id || `pol-auto-${gap.id}-${String(index + 1).padStart(3, "0")}`,
      downloadCount: 0,
      rating: 0,
      version: t.version || "1.0",
      lastUpdated: t.lastUpdated || new Date().toISOString().split("T")[0],
    }));

    return {
      success: true,
      gapId: gap.id,
      templatesGenerated: validatedTemplates.length,
      templates: validatedTemplates,
    };
  } catch (error) {
    logger.error("Template generation error:", error);
    return {
      success: false,
      gapId: gap.id,
      templatesGenerated: 0,
      templates: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function appendTemplatesToFile(templates: GeneratedTemplate[]): Promise<boolean> {
  try {
    const filePath = path.join(process.cwd(), "server/templateLibrary/policyTemplates.ts");
    const content = fs.readFileSync(filePath, "utf-8");

    const lastTemplateClosingBracket = content.lastIndexOf("  },");
    if (lastTemplateClosingBracket === -1) {
      logger.error("Could not find insertion point in policyTemplates.ts");
      return false;
    }

    const templateStrings = templates
      .map(
        (t) => `  {
    id: "${t.id}",
    name: "${t.name}",
    category: "${t.category}",
    subcategory: "${t.subcategory}",
    jurisdiction: "${t.jurisdiction}",
    framework: "${t.framework}",
    version: "${t.version}",
    lastUpdated: "${t.lastUpdated}",
    sections: ${t.sections},
    wordCount: ${t.wordCount},
    complexity: "${t.complexity}",
    description: "${t.description.replace(/"/g, '\\"')}",
    applicableTo: ${JSON.stringify(t.applicableTo)},
    requiredFor: ${JSON.stringify(t.requiredFor)},
    relatedTemplates: ${JSON.stringify(t.relatedTemplates)},
    downloadCount: ${t.downloadCount},
    rating: ${t.rating},
    tags: ${JSON.stringify(t.tags)}
  }`,
      )
      .join(",\n");

    const insertPosition = lastTemplateClosingBracket + 4;
    const newContent =
      content.slice(0, insertPosition) +
      ",\n  // ==================== AUTO-GENERATED TEMPLATES ====================\n" +
      templateStrings +
      content.slice(insertPosition);

    fs.writeFileSync(filePath, newContent);
    return true;
  } catch (error) {
    logger.error("Failed to append templates to file:", error);
    return false;
  }
}

export function getKnownGaps(): TemplateGap[] {
  return [
    {
      id: "eprivacy",
      type: "framework",
      name: "ePrivacy Directive",
      aliases: ["eprivacy", "e-privacy", "eprivacy directive", "eu eprivacy"],
      priority: "high",
      description:
        "Insufficient ePrivacy Directive framework coverage. Develop additional ePrivacy Directive-aligned templates.",
      suggestedTemplateCount: 10,
    },
    {
      id: "telecom",
      type: "industry",
      name: "Telecommunications",
      aliases: ["telecom", "telco", "telecommunications industry"],
      priority: "medium",
      description:
        "Telecommunications industry needs more specialized templates. Create industry-specific templates for Telecommunications.",
      suggestedTemplateCount: 8,
    },
    {
      id: "media",
      type: "industry",
      name: "Media & Entertainment",
      aliases: ["media", "entertainment", "media industry", "media entertainment"],
      priority: "medium",
      description:
        "Media & Entertainment industry needs more specialized templates. Create industry-specific templates for Media & Entertainment.",
      suggestedTemplateCount: 8,
    },
    {
      id: "ai-act",
      type: "framework",
      name: "EU AI Act",
      aliases: [
        "ai act",
        "artificial intelligence act",
        "ai regulation",
        "ai governance",
        "eu ai act",
      ],
      priority: "high",
      description: "AI governance and EU AI Act compliance templates for AI risk management.",
      suggestedTemplateCount: 10,
    },
    {
      id: "dora",
      type: "framework",
      name: "DORA",
      aliases: [
        "digital operational resilience act",
        "digital operational resilience",
        "dora regulation",
      ],
      priority: "high",
      description:
        "Digital Operational Resilience Act templates for financial services ICT risk management.",
      suggestedTemplateCount: 8,
    },
  ];
}
