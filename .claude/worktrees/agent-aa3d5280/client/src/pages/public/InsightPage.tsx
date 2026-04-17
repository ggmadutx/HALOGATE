import { lazy, Suspense } from "react";
import { useParams, Link } from "wouter";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Registry: maps URL slug → dynamic import function.
// To add a new insight: add one entry here pointing to its component file.
const insightLoaders: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  "whitepaper":                    () => import("@/pages/public/InsightWhitepaperEnhanced"),
  "why-screenshots-are-not-evidence": () => import("@/pages/public/InsightWhitepaperEnhanced"),
  "sullivan-precedent":            () => import("@/pages/public/InsightSullivanPrecedent"),
  "next-ftx":                      () => import("@/pages/public/InsightNextFTX"),
  "open-standards-opportunity":    () => import("@/pages/public/InsightOpenStandards"),
  "open-standards-whitepaper":     () => import("@/pages/public/InsightOpenStandardsWhitepaper"),
  "great-reversal":                () => import("@/pages/public/InsightGreatReversal"),
  "banks-crypto-reversal":         () => import("@/pages/public/InsightBanksCryptoReversal"),
  "dora-mica-whitepaper":          () => import("@/pages/public/DoraMicaWhitepaper"),
  "governing-autonomous-enterprise": () => import("@/pages/public/InsightGoverningAutonomousEnterprise"),
  "esma-sec-convergence":          () => import("@/pages/public/InsightEsmaSec"),
  "layer-5-fragmentation":         () => import("@/pages/public/InsightLayer5Fragmentation"),
  "merkle-tree-audit-defense":     () => import("@/pages/public/InsightMerkleTreeAudit"),
  "transatlantic-cartography":     () => import("@/pages/public/InsightTransatlanticCartography"),
  "mathematics-of-deletion":       () => import("@/pages/public/InsightMathematicsOfDeletion"),
  "dora-is-here":                  () => import("@/pages/public/InsightDoraIsHere"),
  "corporate-shield-liability":    () => import("@/pages/public/InsightCorporateShield"),
  "do-insurance-gaps":             () => import("@/pages/public/InsightDOInsurance"),
  "signing-the-confession":        () => import("@/pages/public/InsightSigningTheConfession"),
  "beyond-the-spreadsheet":        () => import("@/pages/public/InsightBeyondSpreadsheet"),
  "checkbox-compliance-ransomware": () => import("@/pages/public/InsightCheckboxCompliance"),
  "the-auditors-lie":              () => import("@/pages/public/InsightAuditorsLie"),
  "sovereign-key-orchestration":   () => import("@/pages/public/InsightSovereignKey"),
  "the-truth-layer":               () => import("@/pages/public/InsightTruthLayer"),
  "zero-knowledge-audit":          () => import("@/pages/public/InsightZeroKnowledgeAudit"),
  "unauditable-agent":             () => import("@/pages/public/InsightUnauditableAgent"),
  "autonomous-liability":          () => import("@/pages/public/InsightAutonomousLiability"),
  "identity-sprawl-nhi":           () => import("@/pages/public/InsightIdentitySprawl"),
  "right-to-be-forgotten-myth":    () => import("@/pages/public/InsightRightToForgotten"),
  "cross-border-data-transfers":   () => import("@/pages/public/InsightCrossBorderBomb"),
  "proof-of-deletion-mandate":     () => import("@/pages/public/InsightProofOfDeletion"),
  "csuite-negligence":             () => import("@/pages/public/InsightCSuiteNegligence"),
  "ceo-fall-guy":                  () => import("@/pages/public/InsightCEOFallGuy"),
  "liability-of-silence":          () => import("@/pages/public/InsightLiabilityOfSilence"),
  "boardroom-disconnect":          () => import("@/pages/public/InsightBoardroomDisconnect"),
  "static-binders":                () => import("@/pages/public/InsightStaticBinders"),
  "sampling-not-security":         () => import("@/pages/public/InsightSamplingNotSecurity"),
  "freshness-fallacy":             () => import("@/pages/public/InsightFreshnessFallacy"),
  "fips-1402-level-3":             () => import("@/pages/public/InsightFIPS1402"),
  "identity-vs-role":              () => import("@/pages/public/InsightIdentityVsRole"),
  "functional-erasure":            () => import("@/pages/public/InsightFunctionalErasure"),
  "cryptographic-life-support":    () => import("@/pages/public/InsightCryptographicLifeSupport"),
  "agentic-data-poisoning":        () => import("@/pages/public/InsightAgenticDataPoisoning"),
  "poisoned-feedback-loop":        () => import("@/pages/public/InsightPoisonedFeedbackLoop"),
  "kill-switches-agents":          () => import("@/pages/public/InsightKillSwitches"),
  "ccpa-cure-period-dead":         () => import("@/pages/public/InsightCCPACurePeriod"),
  "dark-patterns-data":            () => import("@/pages/public/InsightDarkPatterns"),
  "data-minimization-mandate":     () => import("@/pages/public/InsightDataMinimization"),
  "automated-decision-making":     () => import("@/pages/public/InsightADMT"),
  "supply-chain-contamination":    () => import("@/pages/public/InsightSupplyChainContamination"),
};

// Cache lazy components so React doesn't recreate them on re-render
const componentCache = new Map<string, React.LazyExoticComponent<React.ComponentType>>();

function getComponent(slug: string): React.LazyExoticComponent<React.ComponentType> | null {
  const loader = insightLoaders[slug];
  if (!loader) return null;
  if (!componentCache.has(slug)) {
    componentCache.set(slug, lazy(loader));
  }
  return componentCache.get(slug)!;
}

function LoadingState() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Insights", href: "/insights" }, { label: "Loading..." }]}>
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-64 w-full mt-8" />
      </div>
    </PublicLayout>
  );
}

function NotFound() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Insights", href: "/insights" }, { label: "Not Found" }]}>
      <div className="max-w-4xl mx-auto px-4 py-32 text-center">
        <h1 className="text-2xl font-bold mb-4">Insight Not Found</h1>
        <p className="text-muted-foreground mb-8">
          This whitepaper doesn't exist or may have been moved.
        </p>
        <Button asChild>
          <Link href="/insights">Browse All Insights</Link>
        </Button>
      </div>
    </PublicLayout>
  );
}

export default function InsightPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  if (!slug) return <NotFound />;

  const Component = getComponent(slug);
  if (!Component) return <NotFound />;

  return (
    <Suspense fallback={<LoadingState />}>
      <Component />
    </Suspense>
  );
}
