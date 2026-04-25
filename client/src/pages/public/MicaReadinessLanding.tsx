import { Link } from "wouter";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowRight,
  Check,
  Building2,
  FileText,
  Shield,
  ShieldCheck,
  Calculator,
  CheckCircle2,
  Globe,
  Calendar,
  BarChart3,
  AlertTriangle,
  ListChecks,
  FileDown,
} from "lucide-react";

export default function MicaReadinessLanding() {
  const scrollToLifecycle = () => {
    const element = document.getElementById("lifecycle");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "MiCA Readiness", href: "/mica-readiness" }]}>
      {/* Section 1 — Hero */}
      <section className="relative overflow-hidden bg-[#0a0a0f] text-white py-24 px-6 border-b border-white/5">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent"></div>
        </div>

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <span className="text-xs font-medium text-teal-400 font-mono tracking-wider uppercase">
              Regulation (EU) 2023/1114 · Fully applicable from 30 December 2024
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
            MiCA is in force.
            <br />
            <span className="text-gray-400">Where does your business stand?</span>
          </h1>

          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            Free MiCA readiness assessment — gap analysis across all 5 obligation areas, scored by
            category, with a branded scorecard for your board. Takes 8 minutes.
          </p>

          <div className="flex flex-col items-center gap-6">
            <Button
              asChild
              size="lg"
              className="min-h-12 px-10 text-lg bg-teal-600 hover:bg-teal-500 text-white border-0 shadow-lg shadow-teal-500/20"
              data-testid="button-take-assessment-hero"
            >
              <Link href="/mica-assessment">
                Take the Free Assessment
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>

            <button
              onClick={scrollToLifecycle}
              className="text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-2 text-sm font-medium"
              data-testid="link-scroll-to-lifecycle"
            >
              See what Halogate covers
              <ArrowRight className="w-4 h-4 rotate-90" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 2 — Authority Strip */}
      <section className="bg-[#111118] py-8 px-6 border-b border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { text: "Covers all 9 Titles of MiCA", icon: CheckCircle2 },
              { text: "CASP · ART Issuer · EMT Issuer", icon: Building2 },
              { text: "27 EU Member State NCAs", icon: Globe },
              { text: "Fully applicable: 30 Dec 2024", icon: Calendar },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 text-gray-400">
                <item.icon className="w-5 h-5 text-teal-500 shrink-0" />
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 — What the Assessment Measures */}
      <section className="py-24 px-6 bg-white dark:bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-4">What the assessment covers</h2>
            <div className="h-1 w-20 bg-teal-500 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Governance & Organisational Setup",
                icon: Building2,
                articles: "Art. 68–76",
                description:
                  "Management body fit-and-proper requirements, conflicts of interest policy, remuneration framework, and internal governance controls.",
              },
              {
                title: "White Paper Obligations",
                icon: FileText,
                articles: "Art. 6–21",
                description:
                  "Crypto-asset white paper drafting, required disclosures, NCA notification prior to public offer, ongoing update obligations.",
              },
              {
                title: "ICT & DORA Resilience",
                icon: Shield,
                articles: "DORA Art. 6–23",
                description:
                  "ICT risk management framework, incident classification and 24-hour NCA notification, penetration testing, third-party ICT risk.",
              },
              {
                title: "AML/CFT & Travel Rule",
                icon: ShieldCheck,
                articles: "TFR Art. 14–16",
                description:
                  "Transfer of Funds Regulation compliance, originator/beneficiary data requirements, VASP due diligence, transaction monitoring.",
              },
              {
                title: "Prudential Requirements",
                icon: Calculator,
                articles: "Art. 67, Art. 83",
                description:
                  "Minimum capital adequacy, professional indemnity insurance, custody and safeguarding arrangements, reserve requirements for ART/EMT issuers.",
              },
            ].map((card, idx) => (
              <Card
                key={idx}
                className="bg-gray-50 dark:bg-white/[0.02] border-gray-200 dark:border-white/5 hover-elevate transition-all overflow-hidden"
                data-testid={`card-assessment-category-${idx}`}
              >
                <CardHeader className="pb-4">
                  <div className="w-12 h-12 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mb-4">
                    <card.icon className="w-6 h-6 text-teal-500" />
                  </div>
                  <CardTitle className="text-xl mb-1">{card.title}</CardTitle>
                  <span className="text-xs font-mono text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                    {card.articles}
                  </span>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {card.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4 — MiCA Lifecycle Timeline */}
      <section id="lifecycle" className="py-24 px-6 bg-gray-50 dark:bg-[#0d0d12]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              The full MiCA lifecycle — Halogate covers every phase
            </h2>
            <div className="h-1 w-20 bg-teal-500 rounded-full mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] overflow-hidden">
            {[
              {
                title: "Pre-Authorization",
                items: [
                  "Gap Assessment & Scoring",
                  "White Paper Drafting",
                  "Governance Framework Setup",
                  "NCA Application Preparation",
                  "Executive Liability Mapping",
                ],
              },
              {
                title: "Authorization",
                items: [
                  "CASP Licensing Workflow",
                  "Capital & PI Insurance Tracking",
                  "Custody Arrangements",
                  "Safeguarding Proof",
                ],
              },
              {
                title: "Ongoing Compliance",
                items: [
                  "NCA Passport (27 states)",
                  "24h Incident Notification",
                  "Travel Rule Gateway",
                  "Reserve Monitoring",
                  "Annual White Paper Updates",
                ],
              },
            ].map((phase, idx) => (
              <div
                key={idx}
                className={`p-8 ${idx !== 2 ? "border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-white/10" : ""}`}
                data-testid={`lifecycle-phase-${idx}`}
              >
                <h3 className="text-lg font-bold mb-8 text-gray-900 dark:text-white uppercase tracking-widest text-xs font-mono text-teal-500">
                  {phase.title}
                </h3>
                <ul className="space-y-4">
                  {phase.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-teal-500 mt-1 shrink-0" />
                      <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — What You Receive */}
      <section className="py-24 px-6 bg-white dark:bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl font-bold mb-4">Your assessment results</h2>
            <div className="h-1 w-20 bg-teal-500 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {[
              {
                title: "Readiness Score",
                icon: BarChart3,
                description: "Overall score out of 100, broken down by category",
              },
              {
                title: "Gap Analysis",
                icon: AlertTriangle,
                description: "Identified gaps with severity ratings (Critical/High/Medium)",
              },
              {
                title: "Priority Actions",
                icon: ListChecks,
                description: "Top 5 immediate steps specific to your entity type",
              },
              {
                title: "Branded Scorecard",
                icon: FileDown,
                description:
                  "Downloadable PDF with your company name, date, and scores — ready to share with your board",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-6 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/[0.01]"
                data-testid={`result-item-${idx}`}
              >
                <div className="w-12 h-12 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shrink-0">
                  <item.icon className="w-6 h-6 text-teal-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 text-center italic">
            "When you create your Halogate account, your assessment results automatically configure
            your MiCA Mission Control."
          </p>
        </div>
      </section>

      {/* Section 6 — Closing CTA */}
      <section className="bg-[#0a0a0f] text-white py-24 px-6 text-center border-t border-white/5">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Your MiCA authorisation journey starts here.</h2>
          <p className="text-xl text-gray-400 mb-10">
            No account required. 8 minutes. Results you can share with your board.
          </p>
          <Button
            asChild
            size="lg"
            className="min-h-12 px-10 text-lg bg-teal-600 hover:bg-teal-500 text-white border-0"
            data-testid="button-take-assessment-footer"
          >
            <Link href="/mica-assessment">
              Take the Free Assessment
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
