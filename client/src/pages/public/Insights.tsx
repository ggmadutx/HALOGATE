import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import { ArrowRight, FileText, BookOpen, Lightbulb, Clock, Calendar } from "lucide-react";

interface InsightItem {
  id: string;
  title: string;
  description: string;
  type: "whitepaper" | "guide";
  slug: string;
  readTime: string;
  publishedDate: string;
  featured?: boolean;
}

const insights: InsightItem[] = [
  {
    id: "12",
    title: "Merkle Trees in Audit Preparation & Defense",
    description: "How cryptographic evidence structures transform compliance across EU and US regulatory frameworks. Covers Merkle proof mechanics, GDPR accountability, MiCA CASP obligations, DORA incident reporting, SOC 2 continuous assurance, SOX internal control attestation, and SEC digital asset enforcement.",
    type: "whitepaper" as const,
    slug: "merkle-tree-audit-defense",
    readTime: "30 min read",
    publishedDate: "March 2026",
    featured: true,
  },
  {
    id: "11",
    title: "Layer 5: When the Stack Travels but the Business Model Cannot",
    description: "A US-centric analysis of EU↔US regulatory and supervisory fragmentation. Decomposes compliance architecture into five layers to show why governance patterns and evidence systems port across borders — but licensing pathways, enforcement asymmetries, and local expectations do not. Co-developed with Antonio A. Batalla.",
    type: "whitepaper" as const,
    slug: "layer-5-fragmentation",
    readTime: "35 min read",
    publishedDate: "February 2026",
    featured: true,
  },
  {
    id: "10",
    title: "Two Watchdogs, One Market: How ESMA and the SEC Are Converging on Crypto Regulation",
    description: "A comparative regulatory analysis of the European Securities and Markets Authority (ESMA) and the U.S. Securities and Exchange Commission (SEC). Covers MiCA vs. Howey classification frameworks, enforcement philosophies, stablecoin regulation, cross-border compliance traps, and the 2026-2028 convergence roadmap.",
    type: "whitepaper" as const,
    slug: "esma-sec-convergence",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "9",
    title: "Governing the Autonomous Enterprise: Mapping Traditional Compliance Controls to AI Agent Architectures",
    description: "A comprehensive framework for extending SOC 2, ISO 27001, NIST CSF, and GDPR controls to autonomous AI agents. Includes control-by-control mapping, non-human identity management taxonomy, accountability models, and evidence requirements for AI agent governance.",
    type: "whitepaper" as const,
    slug: "governing-autonomous-enterprise",
    readTime: "40 min read",
    publishedDate: "February 2026",
  },
  {
    id: "8",
    title: "The DORA-MiCA Compliance Stack: A Unified Framework for CASPs",
    description: "A five-layer regulatory integration framework that eliminates the dual-layer compliance trap facing crypto-asset service providers under simultaneous DORA and MiCA obligations. Includes implementation roadmaps, cost analysis, and article-level regulatory mappings. Co-developed with Antonio Batalla.",
    type: "whitepaper",
    slug: "dora-mica-whitepaper",
    readTime: "25 min read",
    publishedDate: "February 2026",
  },
  {
    id: "6",
    title: "The 90-Day Compliance Gap: How OCC Interpretive Letters Created a Two-Speed Market",
    description: "How OCC Interpretive Letters 1184, 1186, and 1188 authorized digital asset banking, five crypto-native firms received national trust bank charters, and what traditional banks must do before GENIUS Act rules arrive in July 2026.",
    type: "whitepaper",
    slug: "great-reversal",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "5",
    title: "The Open Standards Opportunity: Why Privacy Compliance Needs an Industry-Wide Approach",
    description: "Analysis of structural inefficiencies in privacy compliance and a framework for open standards. Examines precedents from healthcare (FHIR), finance (ISO 20022), and identity (OAuth), with governance models and implementation roadmaps.",
    type: "whitepaper",
    slug: "open-standards-whitepaper",
    readTime: "25 min read",
    publishedDate: "February 2026",
  },
  {
    id: "3",
    title: "Compliance Theater: A Post-Mortem Analysis of Regulatory Failure in Digital Asset Custodians",
    description: "Research analysis of how FTX, Celsius, BlockFi, and Voyager passed compliance audits before collapsing with $16B+ in customer losses. Includes methodology, case studies, data tables, and 15 citations to court filings and regulatory actions.",
    type: "whitepaper",
    slug: "next-ftx",
    readTime: "35 min read",
    publishedDate: "February 2026",
  },
  {
    id: "1",
    title: "The Sullivan Precedent: When 'I Didn't Know' Becomes a Felony",
    description: "Your CISO could go to jail. The first criminal conviction of a Chief Security Officer changed everything for executive liability. Here's why your compliance program won't save you—and what will.",
    type: "whitepaper",
    slug: "sullivan-precedent",
    readTime: "30 min read",
    publishedDate: "January 2026",
  },
  {
    id: "2",
    title: "Why Screenshots Are Not Evidence",
    description: "Auditors accept them. Courts reject them. Learn why cryptographic proof is the new standard for compliance evidence and how forward-thinking organizations are making the shift.",
    type: "whitepaper",
    slug: "why-screenshots-are-not-evidence",
    readTime: "25 min read",
    publishedDate: "January 2026",
  },
];

const typeConfig = {
  whitepaper: {
    label: "Whitepaper",
    icon: FileText,
    color: "bg-teal-500/10 text-teal-500 border-teal-500/20",
  },
  guide: {
    label: "Guide",
    icon: BookOpen,
    color: "bg-green-500/10 text-green-500 border-green-500/20",
  },
};

export default function Insights() {
  const featuredInsight = insights.find((i) => i.featured);
  const otherInsights = insights.filter((i) => !i.featured);

  useEffect(() => {
    document.title = "Insights | Halogate - Privacy Compliance Research";

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    const descriptionContent = "Research whitepapers and deep dives into privacy compliance, blockchain regulation, and the future of audit evidence.";
    setMetaTag('description', descriptionContent, false);
    setMetaTag('og:title', 'Insights | Halogate - Privacy Compliance Research');
    setMetaTag('og:description', descriptionContent);
    setMetaTag('og:type', 'website');
    setMetaTag('og:site_name', 'Halogate');

    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout breadcrumbs={[{ label: "Insights" }]}>
      <div className="py-16 px-4 sm:px-6" data-testid="insights-page">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in-0 duration-700">
            <Badge className="mb-4 bg-teal-500/10 text-teal-400 border-teal-500/20" data-testid="badge-page-header">
              Research & Whitepapers
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-page-title">
              Insights
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-2">
              Your Compliance Program is a Liability, Not an Asset
            </p>
            <p className="text-base text-gray-500 dark:text-gray-500 max-w-xl mx-auto">
              Research-backed investigations into why traditional compliance fails and how cryptographic proof changes the game.
            </p>
          </div>

          {/* Featured Insight */}
          {featuredInsight && (
            <div className="mb-16">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-6">
                Featured
              </h2>
              <Link href={`/insights/${featuredInsight.slug}`} data-testid="link-featured-insight">
                <Card className="group cursor-pointer overflow-visible hover-elevate bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 transition-all" data-testid="card-featured-insight">
                  <CardHeader className="pb-4">
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                      <Badge variant="outline" className={typeConfig[featuredInsight.type].color}>
                        {(() => {
                          const Icon = typeConfig[featuredInsight.type].icon;
                          return <Icon className="mr-1 h-3 w-3" />;
                        })()}
                        {typeConfig[featuredInsight.type].label}
                      </Badge>
                      <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                        <Clock className="h-3 w-3" />
                        {featuredInsight.readTime}
                      </span>
                      <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-3 w-3" />
                        {featuredInsight.publishedDate}
                      </span>
                    </div>
                    <CardTitle className="text-2xl md:text-3xl group-hover:text-teal-500 transition-colors">
                      {featuredInsight.title}
                    </CardTitle>
                    <CardDescription className="text-base mt-3 text-gray-600 dark:text-gray-400">
                      {featuredInsight.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-teal-500 font-medium mt-6">
                      {featuredInsight.type === "guide" ? "Read the guide" : "Read the whitepaper"}
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          )}

          {/* Other Insights */}
          {otherInsights.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-6">
                All Insights
              </h2>
              <div className="grid gap-6 md:grid-cols-2 mb-8">
                {otherInsights.map((insight) => (
                  <Link key={insight.id} href={`/insights/${insight.slug}`} data-testid={`link-insight-${insight.id}`}>
                    <Card className="group h-full cursor-pointer overflow-visible hover-elevate bg-white/50 dark:bg-white/[0.02] border-gray-200 dark:border-white/10 transition-all" data-testid={`card-insight-${insight.id}`}>
                      <CardHeader>
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={typeConfig[insight.type].color}>
                            {typeConfig[insight.type].label}
                          </Badge>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {insight.readTime}
                          </span>
                          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar className="h-3 w-3" />
                            {insight.publishedDate}
                          </span>
                        </div>
                        <CardTitle className="text-lg group-hover:text-teal-500 transition-colors">
                          {insight.title}
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                          {insight.description}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Subscribe for Updates */}
          <div className="mt-16 text-center" data-testid="section-subscribe">
            <Card className="border-dashed bg-white/30 dark:bg-white/[0.01] border-gray-300 dark:border-white/10">
              <CardContent className="py-12">
                <Lightbulb className="mx-auto mb-4 h-12 w-12 text-gray-400 dark:text-gray-600" />
                <h3 className="mb-2 text-lg font-semibold">Subscribe for Updates</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Get notified when new research whitepapers and compliance guides are published.
                </p>
                <Button variant="outline" asChild data-testid="button-request-topic">
                  <Link href="/request-demo">
                    Request a Topic
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
