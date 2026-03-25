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
  Settings,
  ShieldCheck,
  Brain,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Zap,
  Target,
  FileSearch,
  Users
} from "lucide-react";

export default function InsightADMT() {
  useEffect(() => {
    document.title = "Automated Decision Making: ADMT Regulation in CA and EU | Halogate Research";
    const descriptionContent = "Your algorithms are making decisions about people's lives. Both California and Europe have decided that's a regulated activity. Learn about GDPR Article 22, CPRA ADMT rules, and building an ADMT compliance architecture.";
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
        { label: "Automated Decision Making" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-admt">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 15 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Automated Decision Making: The New Regulatory Target in California and Europe
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Your algorithms are making decisions about people's lives. Both California and Europe have decided that's a regulated activity.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "When an algorithm says 'no,' the law requires you to explain why."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Automated Decision-Making Technology (ADMT)—from credit scoring and insurance underwriting to recruitment algorithms and pricing models—has moved to the forefront of the regulatory agenda. In both the European Union and California, new rules are mandating increased transparency, opt-out rights, and "explainability" for automated systems that significantly affect individuals.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper explores the regulatory landscape of ADMT, focusing on GDPR Article 22 and the emerging CPRA regulations. We analyze the technical requirements for algorithmic transparency, the right to opt-out of automated processing, and the "explainability" mandate of GDPR Recital 71. Finally, we provide a framework for building an ADMT compliance architecture that satisfies these multi-jurisdictional requirements.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">ADMT</Badge>
                <Badge variant="secondary">GDPR Article 22</Badge>
                <Badge variant="secondary">CPRA</Badge>
                <Badge variant="secondary">Algorithmic Transparency</Badge>
                <Badge variant="secondary">Explainability</Badge>
                <Badge variant="secondary">EU AI Act</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Settings className="h-7 w-7 text-teal-500" /> 1. What is ADMT?
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Automated Decision-Making Technology is broadly defined as any system that uses computation to make a decision or assist in making a decision that produces legal or similarly significant effects on a person.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-blue-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Brain className="h-5 w-5 text-blue-500" /> Algorithmic Decisions
                  </h3>
                  <p className="text-sm text-gray-600">This includes "black-box" AI models where the decision logic is not explicitly programmed but learned from data.</p>
                </CardContent>
              </Card>
              <Card className="border-blue-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" /> Assisted Decisions
                  </h3>
                  <p className="text-sm text-gray-600">Even if a human makes the final choice, if an algorithm significantly influences that choice (e.g., by ranking candidates), it may fall under ADMT rules.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-blue-500" /> 2. Regulatory Requirements
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The two primary frameworks for ADMT regulation are now harmonizing on several key pillars:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>GDPR Article 22:</strong> Grants individuals the right "not to be subject to a decision based solely on automated processing" which produces legal effects. It requires the right to human intervention.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>CPRA (California):</strong> Introduced specific rules for ADMT, including the right for consumers to opt-out of the use of ADMT and the right to access information about how the technology works.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
                <span><strong>EU AI Act:</strong> High-risk AI systems (including those used in employment, finance, and education) face extensive transparency and risk management requirements.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <FileSearch className="h-7 w-7 text-purple-500" /> 3. Explainability and Transparency
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              GDPR Recital 71 establishes a "right to an explanation" of the decision reached after assessment. This is not just about showing the code, but explaining the logic in a way the average person can understand.
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Meaningful Logic</p>
                <p className="text-sm text-gray-600">You must provide "meaningful information about the logic involved" in the decision, including the key variables that influenced the outcome.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Impact Assessments</p>
                <p className="text-sm text-gray-600">Both California and Europe require regular Algorithmic Impact Assessments (AIAs) to ensure the technology is not producing biased or discriminatory outcomes.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-indigo-500" /> 4. Building an ADMT Compliance Architecture
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To be defensible, your ADMT implementation must include:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <Users className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Human Intervention Hooks</p>
                  <p className="text-sm text-gray-600">A clear, documented process for users to request human review of an automated decision, with the ability to override the algorithm.</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <Zap className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Verifiable Explanations</p>
                  <p className="text-sm text-gray-600">Halogate enables cryptographically anchored "decision snapshots," providing proof of exactly what inputs were used and what logic was applied at the moment of the decision.</p>
                </div>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your Algorithm Legally Defensible?</h2>
              <p className="text-xl mb-8 opacity-90">
                Secure your automated decisions with Halogate's cryptographic transparency framework.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-decision">
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Settings className="h-6 w-6 text-gray-400" />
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
