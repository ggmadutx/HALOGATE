export type SeoKind = "blog" | "insight";

export interface SeoSource {
  kind: SeoKind;
  slug: string;
  sourcePath: string;
}

export const SEO_SOURCES: SeoSource[] = [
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
];
