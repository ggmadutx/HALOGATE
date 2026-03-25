import { useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  Table, 
  FileWarning, 
  History, 
  ShieldX, 
  RefreshCcw, 
  Zap, 
  ArrowRight,
  Database
} from "lucide-react";
import { Link } from "wouter";

export default function InsightBeyondSpreadsheet() {
  useEffect(() => {
    document.title = "Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack | Halogate Insights";
    const descriptionContent = "Your compliance program runs on a tool designed for accounting in 1985. Discover why Excel fails modern GRC requirements and how to migrate to continuous compliance.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Beyond the Spreadsheet" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-beyond-spreadsheet">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 14 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Your compliance program runs on a tool designed for accounting in 1985. And you wonder why it fails.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "The most expensive 'free' tool in your enterprise is the one that creates an invisible trail of unverified assumptions."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Governance, Risk, and Compliance (GRC) has traditionally relied on manual data entry into spreadsheets. While Excel is a powerful tool for financial modeling, its application as a system of record for regulatory compliance introduces systemic risks that modern frameworks—such as GDPR, DORA, and MiCA—no longer tolerate. This paper explores the inherent failures of spreadsheet-based GRC, from version control disasters to the absence of verifiable audit trails, and outlines the transition to a cryptographically anchored continuous compliance architecture.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GRC Methodology</Badge>
                <Badge variant="secondary">Operational Risk</Badge>
                <Badge variant="secondary">Data Integrity</Badge>
                <Badge variant="secondary">Excel Risk</Badge>
                <Badge variant="secondary">Continuous Compliance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The Legacy Trap: How Excel Became GRC's Default
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Excel's ubiquity is its greatest strength and its most significant liability. Because every employee already has it installed, it became the path of least resistance for tracking controls, risks, and audit findings. However, a tool designed for tabular calculation is fundamentally ill-equipped to serve as a high-integrity evidence repository.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <History className="h-5 w-5 text-amber-500" /> Version Control Failures
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    "Compliance_Final_v2_Johns_Edits_REVISED.xlsx" is not a version control strategy. Without a centralized database, organizations operate on fragmented, often contradictory snapshots of their compliance posture.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <ShieldX className="h-5 w-5 text-amber-500" /> No Immutable Audit Trail
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    In a spreadsheet, anyone with access can change a 'Fail' to a 'Pass' without leaving a trace of the original value, the author of the change, or the justification.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Table className="h-7 w-7 text-blue-500" /> 2. The Collaboration Disaster
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Modern GRC requires input from IT, Legal, HR, and Operations. Spreadsheets force a sequential workflow or a chaotic multi-user environment where data is easily overwritten or corrupted. 
            </p>
            <Card className="mb-8 border-blue-500/20">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4">Common Spreadsheet Risks in Compliance</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <FileWarning className="h-5 w-5 text-blue-500 mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Formula Errors</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">A single misplaced parenthesis in a risk scoring formula can hide critical vulnerabilities from the Board for years.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Database className="h-5 w-5 text-blue-500 mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Manual Reconciliation Cost</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">GRC teams spend up to 40% of their time manually merging data from various spreadsheets rather than managing actual risk.</p>
                    </div>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <RefreshCcw className="h-7 w-7 text-teal-500" /> 3. The Point-in-Time Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A spreadsheet is a static snapshot. It tells you what someone thought the state was on the day they typed it. In a world of continuous deployment and rapid-fire cyber threats, "last month's spreadsheet" is dangerously obsolete.
            </p>
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg border border-teal-500/20 mb-8">
              <h3 className="font-semibold mb-3">The Shift to Continuous GRC</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                To move beyond spreadsheets, organizations must adopt an architecture that connects directly to technical environments, pulling real-time evidence and anchoring it cryptographically to prove its state at any given second.
              </p>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Zap className="h-7 w-7 text-indigo-500" /> 4. The Migration Path
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Moving from Excel to a unified GRC platform doesn't have to be a "big bang" migration. Successful transitions follow a structured framework:
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 border rounded-md">
                <div className="bg-indigo-500 text-white w-8 h-8 rounded-full flex items-center justify-center shrink-0">1</div>
                <div>
                  <p className="font-medium">Inventory Your Shadow GRC</p>
                  <p className="text-sm text-gray-500">Identify all critical compliance data currently residing in uncontrolled spreadsheets.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 border rounded-md">
                <div className="bg-indigo-500 text-white w-8 h-8 rounded-full flex items-center justify-center shrink-0">2</div>
                <div>
                  <p className="font-medium">Define Unified Data Models</p>
                  <p className="text-sm text-gray-500">Normalize how risks and controls are described across the entire organization.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 border rounded-md">
                <div className="bg-indigo-500 text-white w-8 h-8 rounded-full flex items-center justify-center shrink-0">3</div>
                <div>
                  <p className="font-medium">Automate Evidence Collection</p>
                  <p className="text-sm text-gray-500">Replace manual status updates with direct API-driven evidence from your tech stack.</p>
                </div>
              </div>
            </div>
          </section>

          <Separator className="my-12" />

          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-0">
              <div className="p-8 md:p-12 relative z-10">
                <h2 className="text-3xl font-bold mb-4">Stop Auditing via Email and Excel</h2>
                <p className="text-lg opacity-90 mb-8 max-w-2xl">
                  Halogate replaces fragmented spreadsheets with a cryptographically verifiable truth layer. Move from "we think we're compliant" to "here is the mathematical proof."
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" variant="secondary" asChild className="gap-2">
                    <Link href="/request-demo">
                      Request Demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white gap-2" asChild>
                    <Link href="/verify-hash">
                      Verify Evidence <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-12 flex justify-between items-center">
            <Link href="/insights" className="text-teal-500 hover:text-teal-600 flex items-center gap-2 font-medium">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
            <div className="text-right">
              <p className="font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
