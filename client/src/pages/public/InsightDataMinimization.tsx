import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  FileText,
  Clock,
  Calendar,
  Minimize2,
  ShieldCheck,
  Database,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Zap,
  Target,
  Search,
  Filter
} from "lucide-react";

export default function InsightDataMinimization() {
  useEffect(() => {
    document.title = "Data Minimization: Why 'Collecting Everything' is a Liability | Halogate Research";
    const descriptionContent = "The old strategy of collecting everything and figuring out uses later is now a major regulatory risk. Learn how GDPR, FTC, and others are enforcing data minimization and purpose limitation.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
    
    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Data Minimization Mandate" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-data-minimization">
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
              Data Minimization Is No Longer Optional: Why 'Collecting Everything' Is Now a Liability
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              The old strategy: collect everything, figure out uses later. The new reality: every unnecessary byte is regulatory exposure.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Data is not an asset; it is toxic waste that grows in danger as it accumulates."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                For decades, the "Big Data" mantra of collecting every possible signal from users has been the standard operating procedure for enterprises. However, under the GDPR's Article 5(1)(c) data minimization principle and increasing enforcement from the FTC, this strategy has inverted from a potential asset into a definite liability.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper explores the regulatory shift toward mandatory data minimization. We analyze the definition of "necessity" in regulatory terms, examine recent enforcement trends against unnecessary data collection, and provide technical guidance on automated data classification and purpose limitation tools. We also examine the unique challenges of data minimization in an AI and machine learning context.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Data Minimization</Badge>
                <Badge variant="secondary">GDPR Article 5</Badge>
                <Badge variant="secondary">FTC Enforcement</Badge>
                <Badge variant="secondary">Purpose Limitation</Badge>
                <Badge variant="secondary">AI Training Data</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Minimize2 className="h-7 w-7 text-teal-500" /> 1. The Minimization Mandate
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              GDPR Article 5(1)(c) is unambiguous: personal data shall be "adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed."
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" /> Defining "Necessity"
                  </h3>
                  <p className="text-sm text-gray-600">Regulators are increasingly rejecting the "just-in-case" defense. If you cannot prove that a piece of data is required to deliver the specific service requested, its collection is a violation.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Scale className="h-5 w-5 text-red-500" /> Proportionality Risk
                  </h3>
                  <p className="text-sm text-gray-600">Even if data is "necessary," its collection must be proportional. Collecting a user's full location history to deliver a one-time weather report is a classic example of non-proportionality.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Target className="h-7 w-7 text-blue-500" /> 2. Enforcement Trajectory
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The shift from "guidance" to "enforcement" is accelerating:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>FTC vs. Avast ($16.5M):</strong> Fined for collecting and selling user browsing data that was not necessary for the antivirus function and without proper disclosure.</span>
              </li>
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>GDPR Purpose Limitation:</strong> Multiple EU DPAs have issued fines for companies using data collected for one purpose (e.g., security) for a different, unstated purpose (e.g., marketing).</span>
              </li>
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>AI Training Sweeps:</strong> Regulators are beginning to ask how much personal data is being "hoovered" into LLM training sets without a valid legal basis or minimization effort.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Filter className="h-7 w-7 text-purple-500" /> 3. Technical Minimization Tools
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              How do you implement minimization across a massive enterprise dataset?
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Search className="h-5 w-5 text-purple-500" /> Automated Classification
                </p>
                <p className="text-sm text-gray-600">Using AI-driven discovery to map all data held and flag fields that don't map to a documented business purpose or legal basis.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Database className="h-5 w-5 text-purple-500" /> Just-in-Time Collection
                </p>
                <p className="text-sm text-gray-600">Architecture that only requests data at the moment it is needed for a specific transaction and discards it immediately after use (Ephemeral Data Processing).</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-indigo-500" /> 4. Verifiable Purpose Limitation
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The goal is to prove to a regulator that data was only used for its intended purpose. This requires:
            </p>
            <div className="p-6 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
              <h3 className="font-bold mb-4">The Verifiable Evidence Chain</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Halogate allows organizations to anchor data access requests to specific, pre-approved purposes. When a database is queried, the "purpose" is recorded and cryptographically anchored to a public blockchain.
              </p>
              <p className="text-sm text-gray-600 italic border-l-2 border-indigo-500/30 pl-4">
                "Evidence: Data Field [Email] accessed by [Process B] at [Timestamp] for Purpose [Order Confirmation]. Signature: [Anchor Hash]."
              </p>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your Data a Toxic Asset?</h2>
              <p className="text-xl mb-8 opacity-90">
                Shift from "collect everything" to verifiable data minimization today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-minimization">
                    Verify Minimization Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Minimize2 className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <p className="font-bold">Geoffrey Madu</p>
                <p className="text-sm text-gray-500">Founder & CEO, Halogate</p>
              </div>
            </div>
            <Link href="/insights">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Insights
              </Button>
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
