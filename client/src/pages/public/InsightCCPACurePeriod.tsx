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
  Scale,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Gavel,
  CheckCircle2,
  AlertTriangle,
  FileWarning,
  Zap,
  Shield
} from "lucide-react";

export default function InsightCCPACurePeriod() {
  useEffect(() => {
    document.title = "The CCPA 'Cure Period' Is Dead | Halogate Research";
    const descriptionContent = "California's 30-day cure period is gone. You no longer get a warning before the fine. You get the fine. Learn how CPRA changed the enforcement landscape and why continuous compliance is the only risk strategy.";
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
        { label: "CCPA Cure Period" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-ccpa-cure-period">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 13 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The CCPA 'Cure Period' Is Dead: Why Regulators Have Ended Grace Periods
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              California's 30-day cure period is gone. You no longer get a warning before the fine. You get the fine.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "The age of 'we'll fix it if we get caught' has come to an end."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The original California Consumer Privacy Act (CCPA) offered a safety net for organizations: the 30-day "cure period." If a regulator identified a violation, the company had 30 days to fix it before facing fines. This provision encouraged a reactive compliance posture where organizations waited for a warning before taking action.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                With the implementation of the California Privacy Rights Act (CPRA), this cure period has been eliminated for most violations. Regulators can now issue fines immediately upon discovery. This whitepaper analyzes the impact of this change on corporate risk strategy, examines recent enforcement actions from the CPPA, and explains why a continuous compliance posture is now the only defensible strategy for organizations operating in California and beyond.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">CCPA</Badge>
                <Badge variant="secondary">CPRA</Badge>
                <Badge variant="secondary">CPPA Enforcement</Badge>
                <Badge variant="secondary">Privacy Compliance</Badge>
                <Badge variant="secondary">Regulatory Risk</Badge>
                <Badge variant="secondary">Continuous Compliance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Gavel className="h-7 w-7 text-teal-500" /> 1. The Death of the Cure Period
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The 30-day cure period was a defining feature of the original CCPA, but it was heavily criticized by privacy advocates for being too lenient. The CPRA amendment, which took effect in January 2023, largely eliminated it.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-500" /> Immediate Fines
                  </h3>
                  <p className="text-sm text-gray-600">The California Privacy Protection Agency (CPPA) now has the power to issue fines of up to $2,500 per violation (and $7,500 for intentional violations) without a prior warning.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <FileWarning className="h-5 w-5 text-red-500" /> Discretionary Grace
                  </h3>
                  <p className="text-sm text-gray-600">While the CPPA has <em>discretion</em> to grant a cure period, they are under no obligation to do so. Their enforcement trajectory suggests they are moving away from grace periods entirely.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-blue-500" /> 2. Enforcement Signals
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Recent actions from the California Attorney General and the CPPA demonstrate a shift toward aggressive, immediate enforcement:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Sephora ($1.2M):</strong> The first major CCPA enforcement action focused on Global Privacy Control (GPC) signals and third-party data sales. This sent a clear signal that technical failures would be met with financial penalties.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>DoorDash ($375k):</strong> Focused on the sale of personal information in a marketing cooperative without proper disclosure and opt-out.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>CPPA Sweep on Employee Data:</strong> The agency has launched a sweep focusing on how companies are handling employee data, a sector that was previously exempt but is now fully under CPRA.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Zap className="h-7 w-7 text-purple-500" /> 3. Why Reactive Compliance is No Longer Viable
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The "we'll fix it later" strategy is now a $5M (or more) liability waiting to happen.
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">The Multiplier Effect</p>
                <p className="text-sm text-gray-600">CCPA fines are "per violation." A single bug in a consent manager that affects 10,000 users can technically be calculated as 10,000 violations, leading to astronomical fine totals.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Discovery Risk</p>
                <p className="text-sm text-gray-600">Regulators are using automated tools to scan websites for Global Privacy Control (GPC) support, "Do Not Sell" links, and dark patterns. Discovery is now instantaneous.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-indigo-500" /> 4. Continuous Compliance: The Only Strategy
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In an environment with no grace periods, your compliance posture must be perfect at all times. This requires:
            </p>
            <ol className="list-decimal list-inside space-y-4 text-gray-700 dark:text-gray-300 ml-4 mb-8">
              <li><strong>Real-Time Monitoring:</strong> Automated tools to detect configuration drift in consent managers and privacy UIs.</li>
              <li><strong>Verifiable Audit Trails:</strong> Cryptographic proof that opt-outs were respected and data was handled according to policy.</li>
              <li><strong>Zero-Trust Privacy:</strong> Architecture where privacy controls are baked into the data layer, not just the front end.</li>
            </ol>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Stop Waiting for a Warning</h2>
              <p className="text-xl mb-8 opacity-90">
                Shift to continuous compliance today and eliminate the risk of immediate CCPA fines.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-integrity">
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Shield className="h-6 w-6 text-gray-400" />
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
