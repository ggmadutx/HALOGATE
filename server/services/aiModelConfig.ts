/**
 * Central AI Model Configuration
 *
 * Single source of truth for which models Griot/agent services call.
 * Pinned to dated snapshots so audit trails are reproducible (EU AI Act Art 12,
 * NIST AI RMF MEASURE 2.7). Never use `-latest` aliases — they roll forward
 * silently and break replayability of compliance decisions.
 */

export const AI_MODELS = {
  anthropic: {
    // Claude Sonnet 4.5 — pinned dated snapshot
    sonnet: "claude-sonnet-4-5-20250929",
    // Use the same snapshot for haiku-class until we add a separate tier
    haiku: "claude-sonnet-4-5-20250929",
  },
  vertex: {
    // Gemini 1.5 — pinned snapshots
    pro: "gemini-1.5-pro-002",
    flash: "gemini-1.5-flash-002",
  },
  gemini: {
    pro: "gemini-2.5-flash",
    flash: "gemini-2.5-flash",
  },
} as const;

/**
 * Default sampling temperature for compliance reasoning.
 * Compliance/legal output must be near-deterministic; only narrative
 * briefings (agent_briefing) get a higher temperature.
 */
export const DEFAULT_TEMPERATURE = 0.1;
export const NARRATIVE_TEMPERATURE = 0.4;

/**
 * Hard cap on user-supplied input length sent to LLMs (denial-of-wallet defence).
 */
export const MAX_USER_INPUT_CHARS = 8000;

/**
 * Returns true when the runtime is production. Used to refuse the
 * SimulationProvider in prod (it returns confidently-cited fictional findings).
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
