export const PLATFORM_STATS = {
  controls: "2,000+",
  frameworks: "75+",
  integrations: "170+",
  blockchainNetworks: "30+",
  policyTemplates: "330+",
  industries: "8+",
  jurisdictions: "40+",
} as const;

export const PLATFORM_STATS_DISPLAY = [
  { number: PLATFORM_STATS.jurisdictions, label: "Jurisdictions covered" },
  { number: PLATFORM_STATS.frameworks, label: "Regulatory frameworks" },
  { number: PLATFORM_STATS.controls, label: "Pre-built controls" },
  { number: PLATFORM_STATS.integrations, label: "Integration connectors" },
] as const;
