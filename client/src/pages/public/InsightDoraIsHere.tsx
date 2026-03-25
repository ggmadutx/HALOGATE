import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  Shield,
  AlertTriangle,
  Zap,
  ShieldCheck,
  Target,
  Layout,
  Table,
  Globe,
  Landmark,
  CheckCircle2
} from "lucide-react";

export default function InsightDoraIsHere() {
  useEffect(() => {
    document.title = "DORA is Here: Resilience is Not a 'Policy,' It's an Architecture | Halogate Insights";
    const descriptionContent =
      "Understanding the Digital Operational Resilience Act (DORA). Moving from binder-based compliance to architectural resilience in financial services. Regulation (EU) 2022/2554 analysis.";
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
        { label: "DORA is Here" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-dora-is-here">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 20 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              DORA is Here: Resilience is Not a "Policy," It's an Architecture
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              If your GRC is a binder on a shelf, you aren't resilient — you're lucky.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "DORA doesn't ask if you have an incident response plan. It asks if you can prove your systems will continue operating when—not if—they fail."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The Digital Operational Resilience Act (DORA) entered into force on January 17, 2025. It represents the most comprehensive shift in financial regulation in a decade, moving the focus from financial solvency to operational durability. DORA applies to over 22,000 entities across the EU, including banks, insurance firms, and Crypto-Asset Service Providers (CASPs).
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper analyzes the five pillars of DORA, the new "Testing Mandate," and why traditional GRC "policies" are insufficient to meet the technical resilience requirements of <strong>Regulation (EU) 2022/2554</strong>. We propose a transition from "Policy-Based Compliance" to "Architecture-Based Resilience."
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">DORA</Badge>
                <Badge variant="secondary">EU 2022/2554</Badge>
                <Badge variant="secondary">Operational Resilience</Badge>
                <Badge variant="secondary">ICT Risk</Badge>
                <Badge variant="secondary">TLPT</Badge>
                <Badge variant="secondary">Financial Services</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Landmark className="h-7 w-7 text-amber-500" /> 1. What DORA Actually Is
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              DORA ([Regulation (EU) 2022/2554](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554)) is not a checklist. It is a mandate for <strong>Inherent Resilience</strong>. It applies to virtually all EU financial sector entities and their ICT third-party providers.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <Card className="border-amber-500/20">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Pillar 1: ICT Risk Management</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Continuous monitoring, detection, and protection measures (Articles 5-16).</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Pillar 2: Incident Reporting</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Classification and reporting of major incidents within tight windows (Articles 17-23).</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Pillar 3: Resilience Testing</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Mandatory vulnerability scans and Threat-Led Penetration Testing (TLPT) (Articles 24-27).</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Pillar 4: Third-Party Risk</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Direct oversight of critical ICT providers like cloud platforms (Articles 28-44).</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Pillar 5: Info Sharing</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Voluntary sharing of cyber threat intelligence among entities (Articles 45-49).</p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20 bg-amber-500/5">
                <CardContent className="p-4">
                  <h4 className="font-bold text-amber-600 dark:text-amber-400 mb-2">In Scope</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">22,000+ banks, CASPs, insurance firms, and their tech vendors.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Target className="h-7 w-7 text-teal-500" /> 2. The Testing Mandate
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              DORA Article 24 requires a "sound and comprehensive digital operational resilience testing programme." This isn't an annual event; it's a continuous capability.
            </p>
            <Card className="mb-8 border-teal-500/20">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Threat-Led Penetration Testing (TLPT)</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  For significant entities, Article 26 mandates TLPT at least every three years. These aren't standard pentests; they are intelligence-led, red-team exercises that test the organization's actual defensive response capabilities in real-time.
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 w-[75%]" />
                  </div>
                  <span className="text-sm font-medium text-teal-600">High Complexity</span>
                </div>
              </CardContent>
            </Card>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Layout className="h-7 w-7 text-blue-500" /> 3. Policy vs Architecture
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The fundamental shift DORA demands is the move from documenting what you *plan* to do, to proving what your system *does* automatically.
            </p>
            <div className="overflow-x-auto mb-8">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-left">
                    <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">DORA Pillar</th>
                    <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">The "Policy" Approach</th>
                    <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">The "Resilient" Approach</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr className="border-b border-gray-100 dark:border-gray-900">
                    <td className="py-3 px-4 font-medium">Risk Management</td>
                    <td className="py-3 px-4 text-gray-600">Annual PDF risk assessment</td>
                    <td className="py-3 px-4 text-teal-600 font-medium">Continuous, automated risk scoring</td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-900">
                    <td className="py-3 px-4 font-medium">Incident Mgmt</td>
                    <td className="py-3 px-4 text-gray-600">Manual helpdesk tickets</td>
                    <td className="py-3 px-4 text-teal-600 font-medium">Automated detection & classification</td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-900">
                    <td className="py-3 px-4 font-medium">Third-Party Risk</td>
                    <td className="py-3 px-4 text-gray-600">Vendor questionnaires</td>
                    <td className="py-3 px-4 text-teal-600 font-medium">Real-time posture monitoring</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-purple-500" /> 4. Implementation Path
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              DORA compliance requires a "Continuous Resilience" architecture. Halogate's approach ensures that when examiners ask for evidence, you have cryptographically verifiable proof—not just plans.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Automated asset discovery & classification</p>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Real-time incident detection & classification</p>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Immutable, anchored compliance evidence</p>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-600 dark:text-gray-400">Continuous third-party posture monitoring</p>
              </div>
            </div>

            <Card className="bg-blue-600 text-white overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Assess Your DORA Readiness</h3>
                    <p className="text-blue-50/90 max-w-xl">
                      Moving from binder-based compliance to architectural resilience. See how Halogate helps you meet the DORA standard.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                    <Button asChild variant="secondary" size="lg" className="font-bold">
                      <Link href="/request-demo">Request Demo</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="bg-white/10 border-white/20 hover:bg-white/20 text-white font-bold">
                      <Link href="/verify-hash">Verify Resilience</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="flex justify-between items-center py-8 border-t border-gray-200 dark:border-gray-800">
            <Link href="/insights" className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2">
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
