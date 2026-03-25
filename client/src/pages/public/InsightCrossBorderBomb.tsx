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
  Globe,
  ShieldAlert,
  Landmark,
  Scale,
  FileCheck,
  ShieldCheck,
  AlertCircle,
  Zap
} from "lucide-react";

export default function InsightCrossBorderBomb() {
  useEffect(() => {
    document.title = "The Cross-Border Ticking Bomb: US-EU Data Transfers | Halogate Insights";
    const descriptionContent =
      "Why your US-EU data transfers are likely illegal today and how to build a defensible cross-border transfer program using cryptographic safeguards.";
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
        { label: "The Cross-Border Ticking Bomb" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-cross-border-bomb">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 18 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The Cross-Border Ticking Bomb: Why Your US-EU Data Transfers Are Likely Illegal Today
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Schrems II invalidated Privacy Shield. Your legal team said you were covered. Are you sure?
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Geoffrey Madu, Founder & CEO, Halogate
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The legal landscape for transferring personal data from the EU to the US is a minefield of shifting adequacy decisions and invalidated frameworks. Since the landmark Schrems II ruling, the reliance on Standard Contractual Clauses (SCCs) alone has been insufficient without "supplementary measures" that provide a level of protection essentially equivalent to that guaranteed within the EU.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Despite the 2023 EU-US Data Privacy Framework, legal challenges persist, and the burden of proof for "appropriate safeguards" has shifted from legal promises to technical implementation. This paper analyzes why traditional transfer mechanisms are failing and how cryptographic sovereign key orchestration provides the "supplementary measures" required to make cross-border transfers legally defensible.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Cross-Border Transfer</Badge>
                <Badge variant="secondary">Schrems II</Badge>
                <Badge variant="secondary">GDPR Adequacy</Badge>
                <Badge variant="secondary">SCCs</Badge>
                <Badge variant="secondary">Data Sovereignty</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <ShieldAlert className="h-7 w-7 text-red-500" /> 1. The Post-Schrems II Reality
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When the CJEU invalidated the Privacy Shield, it sent a clear message: legal agreements are secondary to the reality of government surveillance. If a US company can be compelled to turn over EU data under FISA 702, then SCCs are just paper.
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
                <AlertCircle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">The TIA Requirement</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Organizations must perform a Transfer Impact Assessment (TIA) for every data flow. Most TIAs currently in use are generic templates that do not address the specific technical inability of the US importer to resist surveillance.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
                <AlertCircle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">The "Supplementary Measures" Gap</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">The EDPB guidelines state that if the destination country's law allows for access beyond what is strictly necessary and proportionate, technical measures (like encryption) must be implemented such that the importer cannot access the data.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-indigo-500" /> 2. Technical Safeguards vs. Legal Promises
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Adequacy is no longer a status; it is a technical configuration. The only way to ensure a US-based cloud provider cannot comply with a data request is to ensure they never have the keys to the data.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-indigo-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-indigo-500" /> Sovereign Key Orchestration
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    By keeping keys in the EU (or under the sole control of the EU exporter), the data transferred to the US is "blind" to the importer. This satisfies the EDPB requirement for effective technical measures.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-indigo-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-indigo-500" /> Verifiable Governance
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Cryptographic proof of where keys are generated and who has access to them provides the "demonstrable compliance" required by GDPR Article 5(2).
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Landmark className="h-7 w-7 text-teal-500" /> 3. Building a Defensible Program
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A defensible cross-border program moves beyond the "hope-based" compliance of the past.
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span>Inventory all cross-border data flows and their associated legal basis.</span>
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span>Replace generic TIAs with technical audits of encryption and key management.</span>
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span>Implement "Hold Your Own Key" (HYOK) for all high-risk data transfers.</span>
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span>Maintain an immutable record of all data access requests and their outcomes.</span>
              </li>
            </ul>
          </section>

          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Secure Your Data Transfers</h2>
              <p className="text-xl mb-8 opacity-90">
                Stop relying on paper shields. Use Halogate's cryptographic sovereign key orchestration.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/request-demo">Get a Transfer Audit</Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10" asChild>
                  <Link href="/integrations">Explore Key Orchestration</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mt-12 flex justify-between items-center">
            <Link href="/insights" className="text-teal-500 hover:text-teal-600 flex items-center gap-2 font-medium">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
