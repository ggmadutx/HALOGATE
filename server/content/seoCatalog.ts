export type SeoKind = "blog" | "insight";

export interface SeoSource {
  kind: SeoKind;
  slug: string;
  sourcePath: string;
}

export const SEO_SOURCES: SeoSource[] = [
  { kind: "blog", slug: "the-assistant-clicked-yes", sourcePath: "docs/blog/cursor-and-claude-can-call-the-tool.md" },
  { kind: "blog", slug: "the-400-refund-your-agent-should-never-send", sourcePath: "docs/blog/the-400-refund-your-agent-should-never-send.md" },
  { kind: "blog", slug: "your-mcp-server-can-move-money", sourcePath: "docs/blog/your-mcp-server-can-move-money.md" },
  { kind: "blog", slug: "the-agent-named-25-the-payload-said-400", sourcePath: "docs/blog/the-agent-named-25-the-payload-said-400.md" },
  { kind: "blog", slug: "after-the-refund-what-can-you-still-prove", sourcePath: "docs/blog/after-the-refund-what-can-you-still-prove.md" },
  { kind: "blog", slug: "dora-ict-risk-management-crypto", sourcePath: "docs/blog/dora-ict-risk-management-crypto.md" },
  { kind: "blog", slug: "mica-authorization-casps-guide", sourcePath: "docs/blog/mica-authorization-casps-guide.md" },
  { kind: "blog", slug: "howey-analysis-multi-stakeholder-compliance", sourcePath: "docs/blog/howey-analysis-multi-stakeholder-compliance.md" },
  { kind: "blog", slug: "dao-governance-eu-regulation", sourcePath: "docs/blog/dao-governance-eu-regulation.md" },
  { kind: "blog", slug: "travel-rule-implementation-checklist", sourcePath: "docs/blog/travel-rule-implementation-checklist.md" },
  { kind: "blog", slug: "open-standards-opportunity", sourcePath: "docs/blog/open-standards-opportunity.md" },
  { kind: "insight", slug: "why-screenshots-are-not-evidence", sourcePath: "docs/whitepaper-why-screenshots-are-not-evidence.md" },
  { kind: "insight", slug: "sullivan-precedent", sourcePath: "docs/whitepaper-sullivan-precedent.md" },
  { kind: "insight", slug: "sullivan-precedent-final", sourcePath: "docs/SULLIVAN_WHITEPAPER_FINAL.md" },
  { kind: "insight", slug: "layer-5-regulatory-fragmentation", sourcePath: "docs/sec-cftc/layer-5-whitepaper.md" },
  { kind: "insight", slug: "sullivan-precedent-article", sourcePath: "docs/SULLIVAN_LINKEDIN_ARTICLE.md" },
  { kind: "insight", slug: "merkle-tree-audit-evidence", sourcePath: "docs/linkedin-merkle-tree-audit-article.md" },
  { kind: "insight", slug: "merkle-tree-digital-trust", sourcePath: "docs/linkedin-merkle-tree-article-v2.md" },
  { kind: "insight", slug: "esma-sec-crypto-market", sourcePath: "docs/marketing/linkedin-esma-sec-article.md" },
  { kind: "insight", slug: "digital-insider", sourcePath: "docs/articles/4.1-digital-insider.md" },
  { kind: "insight", slug: "agentic-data-poisoning", sourcePath: "docs/articles/4.2-agentic-data-poisoning.md" },
  { kind: "insight", slug: "unauditable-agent", sourcePath: "docs/articles/4.3-unauditable-agent.md" },
  { kind: "insight", slug: "autonomous-liability", sourcePath: "docs/articles/4.4-autonomous-liability.md" },
  { kind: "insight", slug: "swiss-cheese-defense", sourcePath: "docs/articles/4.5-swiss-cheese-defense.md" },
  { kind: "insight", slug: "identity-sprawl", sourcePath: "docs/articles/4.6-identity-sprawl.md" },
  { kind: "insight", slug: "ai-hallucinations-grc", sourcePath: "docs/articles/4.7-ai-hallucinations-grc.md" },
  { kind: "insight", slug: "poisoned-feedback-loop", sourcePath: "docs/articles/4.8-poisoned-feedback-loop.md" },
  { kind: "insight", slug: "kill-switches", sourcePath: "docs/articles/4.9-kill-switches.md" },
  { kind: "insight", slug: "prompt-injection-data-leak", sourcePath: "docs/articles/4.10-prompt-injection-data-leak.md" },
];
