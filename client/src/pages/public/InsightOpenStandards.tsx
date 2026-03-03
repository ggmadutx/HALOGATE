import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Clock, Calendar, Lightbulb, Share2, FileText, Mail } from "lucide-react";
import { Link } from "wouter";

export default function InsightOpenStandards() {
  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "The Open Standards Opportunity" },
      ]}
    >
      <div className="py-12 px-4 sm:px-6" data-testid="insight-open-standards-page">
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" className="mb-8 -ml-4" asChild data-testid="link-back-to-insights">
            <Link href="/insights">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Insights
            </Link>
          </Button>

          <article>
            <header className="mb-12">
              <Badge className="mb-4 bg-purple-500/10 text-purple-400 border-purple-500/20" data-testid="badge-blog-type">
                <Lightbulb className="mr-1 h-3 w-3" />
                Blog
              </Badge>
              <h1 className="text-3xl md:text-4xl font-bold mb-6" data-testid="text-article-title">
                The Open Standards Opportunity: Why Privacy Compliance Needs an Industry-Wide Approach
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  12 min read
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  February 2026
                </span>
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Privacy compliance is fragmented and expensive. Every organization reinvents the same frameworks in isolation. What if we collaborated on shared infrastructure instead?
              </p>
            </header>

            <div className="prose prose-lg dark:prose-invert max-w-none">
              <h2>The Problem Nobody Talks About</h2>
              <p>
                Here's an uncomfortable truth: the privacy compliance industry is wildly inefficient.
              </p>
              <p>
                Every time a new regulation takes effect, organizations across the industry independently interpret the same text, create the same control mappings, and build the same spreadsheets. Consultants develop proprietary frameworks. Auditors recreate verifications. The wheel spins endlessly.
              </p>
              <p>
                This fragmentation creates a hidden tax on everyone.
              </p>

              <h2>The Multiplication Problem</h2>
              <p>
                Consider what happens when GDPR, MiCA, DORA, or any significant regulation lands:
              </p>
              <ul>
                <li><strong>Interpretation duplication</strong>: Legal and compliance teams everywhere parse the same regulatory language</li>
                <li><strong>Control mapping recreation</strong>: Every organization builds their own crosswalks between frameworks</li>
                <li><strong>Evidence format chaos</strong>: No standard way to present compliance proof across auditors</li>
                <li><strong>Audit inefficiency</strong>: Every engagement starts from scratch</li>
              </ul>
              <p>
                When we multiply this across every regulation, every jurisdiction, and every compliance cycle, the cumulative inefficiency is significant. And ultimately, organizations—not consultants—bear this cost.
              </p>

              <h2>What Open Standards Could Look Like</h2>
              <p>
                We're not proposing that compliance become commoditized. We're proposing that <strong>infrastructure become shared</strong> while <strong>execution remains competitive</strong>.
              </p>
              <p>
                Think about how software development evolved:
              </p>

              <div className="overflow-x-auto my-8">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 pr-4 font-semibold">Software Development</th>
                      <th className="text-left py-3 font-semibold">Compliance Equivalent</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <td className="py-3 pr-4">Open-source libraries (React, PostgreSQL)</td>
                      <td className="py-3">Open control libraries</td>
                    </tr>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <td className="py-3 pr-4">API specifications (REST, GraphQL)</td>
                      <td className="py-3">Evidence format standards</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4">Shared protocols (HTTP, TLS)</td>
                      <td className="py-3">Regulatory mapping conventions</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>
                The existence of open-source libraries didn't eliminate competition—it elevated the entire industry by removing duplicative infrastructure work.
              </p>

              <h3>The Building Blocks</h3>
              <p>
                <strong>1. Open Control Libraries</strong>: Community-maintained mappings showing how controls satisfy requirements across frameworks (GDPR ↔ SOC 2 ↔ ISO 27001 ↔ MiCA)
              </p>
              <p>
                <strong>2. Standardized Evidence Formats</strong>: Common specifications for how compliance evidence is structured, timestamped, and verified—enabling interoperability across tools and auditors
              </p>
              <p>
                <strong>3. Regulatory Interpretation Registries</strong>: Shared documentation of common interpretations, flagging areas of uncertainty and tracking regulatory clarifications
              </p>
              <p>
                <strong>4. Mutual Recognition Frameworks</strong>: Reducing redundant assessments when organizations share vendors or face overlapping requirements
              </p>

              <h2>Who Should Be at the Table?</h2>
              <p>
                Building this requires collaboration across traditional boundaries:
              </p>
              <ul>
                <li><strong>Privacy professionals</strong> bringing real-world requirements</li>
                <li><strong>Auditors</strong> contributing rigor and verification standards</li>
                <li><strong>Regulators</strong> providing authoritative guidance</li>
                <li><strong>Technology vendors</strong> enabling implementation and tooling</li>
                <li><strong>Researchers</strong> offering methodology and measurement</li>
              </ul>
              <p>
                No single organization can build this. But together? It's entirely achievable.
              </p>

              <h2>The Controversy</h2>
              <p>
                Let's address the objections:
              </p>
              <p>
                <strong>"This reduces competitive moats."</strong> If your value proposition is secret control mappings, you're competing on obscurity, not expertise. Open standards elevate the floor—differentiation becomes execution, insight, and relationships.
              </p>
              <p>
                <strong>"Competitors won't collaborate."</strong> Because the alternative is worse for everyone. Fragmented compliance raises costs industry-wide and slows innovation. Collaboration on infrastructure frees resources for differentiation where it matters.
              </p>
              <p>
                <strong>"Quality will suffer."</strong> This is a governance challenge, not an inherent flaw. Open-source software demonstrates that community projects can achieve higher quality than proprietary alternatives—when governance is right.
              </p>

              <h2>The Vision</h2>
              <p>
                Imagine a future where:
              </p>
              <ul>
                <li>A startup founder accesses the same control library used by Fortune 500 companies</li>
                <li>A DPO exports evidence in a format any auditor can verify</li>
                <li>An auditor focuses on substantive assessment rather than format translation</li>
                <li>A regulator references clear, community-documented interpretations</li>
              </ul>
              <p>
                This isn't utopian—it's the trajectory every maturing industry follows. Finance has SWIFT. Healthcare has FHIR. Identity has OAuth.
              </p>
              <p>
                Privacy compliance is ready for its standardization moment.
              </p>

              <h2>What We're Doing About It</h2>
              <p>
                Halogate is committed to contributing to an open compliance ecosystem:
              </p>
              <ul>
                <li><strong>Open control mappings</strong>: We're preparing to release our cross-framework mappings under an open license</li>
                <li><strong>Evidence format specification</strong>: We're documenting our approach for community input</li>
                <li><strong>Working group participation</strong>: We're ready to join or convene working groups on these challenges</li>
              </ul>
              <p>
                But we can't build this alone.
              </p>

              <h2>Join the Conversation</h2>
              <p>
                What standards would make your job easier? What's the first problem we should solve together? Who else should be at the table?
              </p>
            </div>

            <Card className="mt-12 bg-teal-500/5 border-teal-500/20" data-testid="card-whitepaper-cta">
              <CardContent className="py-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Want the full analysis?</h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Read our complete whitepaper with precedent analysis, governance models, implementation roadmaps, and 10 citations.
                    </p>
                  </div>
                  <Button className="bg-teal-600 hover:bg-teal-700 whitespace-nowrap" asChild data-testid="button-read-whitepaper">
                    <Link href="/insights/open-standards-whitepaper">
                      <FileText className="mr-2 h-4 w-4" />
                      Read the Whitepaper
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm" data-testid="button-share">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                  <Button variant="outline" size="sm" asChild data-testid="button-contact">
                    <a href="mailto:standards@halogate.io">
                      <Mail className="mr-2 h-4 w-4" />
                      Contact Us
                    </a>
                  </Button>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  standards@halogate.io
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </PublicLayout>
  );
}
