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
  RefreshCw,
  Brain,
  ShieldAlert,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Fingerprint,
  Zap,
  Target,
  History
} from "lucide-react";

export default function InsightPoisonedFeedbackLoop() {
  useEffect(() => {
    document.title = "The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits | Halogate Research";
    const descriptionContent = "Your team's workarounds and 'just this once' exceptions are training your AI agents. Learn how exceptions become training data and how to detect and correct poisoned learning in AI-assisted GRC.";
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
        { label: "Poisoned Feedback Loop" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-poisoned-feedback-loop">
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
              The Poisoned Feedback Loop: How AI Agents Learn Bad Security Habits From Your Team
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Your team's workarounds, exceptions, and 'just this once' decisions are training your AI agents. The result is an agent that treats compliance exceptions as normal.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "AI agents don't just follow your rules; they follow your behavior."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The promise of AI-assisted GRC is its ability to learn from organizational history and human decision-making. However, this learning capability creates a subtle but profound risk: the feedback loop. If an AI agent observes human operators consistently bypassing a specific control or approving "one-time exceptions" that never expire, it will eventually internalize these deviations as the standard operating procedure.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper examines how AI agents learn from human behavior, the mechanics of "compliance drift" in AI systems, and the risk of poisoned feedback loops. We analyze the technical challenges of detecting and correcting poisoned learning and propose a framework for cryptographic verification of training data provenance and human-in-the-loop governance.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">AI Learning</Badge>
                <Badge variant="secondary">Feedback Loop</Badge>
                <Badge variant="secondary">Compliance Drift</Badge>
                <Badge variant="secondary">AI Governance</Badge>
                <Badge variant="secondary">Cryptographic Proof</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <RefreshCw className="h-7 w-7 text-teal-500" /> 1. How AI Agents Learn From Behavior
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              AI agents used in GRC often rely on fine-tuning or few-shot learning from historical organizational data. They look at previous audit findings, exception requests, and remediation actions to determine how to handle new situations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-red-500" /> Human Exceptions
                  </h3>
                  <p className="text-sm text-gray-600">If a CISO approves a workaround for a "critical business reason" twice, the agent will begin to suggest that workaround as the preferred path for similar requests in the future.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-red-500" /> Implicit Approval
                  </h3>
                  <p className="text-sm text-gray-600">Agents learn not just from what is documented, but from what is <em>permitted</em>. Silence or lack of correction is interpreted by the model as implicit approval of the observed behavior.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <History className="h-7 w-7 text-blue-500" /> 2. The Compliance Drift Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Compliance drift occurs when the operational reality of an organization slowly moves away from its documented policies. In an AI-driven environment, this drift is accelerated by the poisoned feedback loop.
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Exception Normalization:</strong> Exceptional cases are treated as standard training data, leading to an agent that no longer flags critical deviations.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Shadow Policies:</strong> The agent develops "shadow policies" based on observed behavior that conflict with the actual, written, board-approved policies.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Audit Blindness:</strong> During an audit, the agent may provide justifications for non-compliance that sound plausible because they mirror past human "workarounds," but have no legal basis.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Brain className="h-7 w-7 text-purple-500" /> 3. Detection and Correction
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Breaking the poisoned feedback loop requires a rigorous approach to model governance and training data integrity.
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-purple-500" /> Verifiable Training Provenance
                </p>
                <p className="text-sm text-gray-600">Every piece of "learning" must be anchored to a cryptographically verified human decision. If an exception is used as training data, the associated justification and anchor must be part of the audit trail.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Target className="h-5 w-5 text-purple-500" /> Red-Teaming AI Decisions
                </p>
                <p className="text-sm text-gray-600">Regularly "red-team" your GRC agents by presenting them with known non-compliant scenarios and verifying they haven't learned to normalize the error.</p>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your AI Agent Out of Control?</h2>
              <p className="text-xl mb-8 opacity-90">
                Secure your AI learning loops with Halogate's cryptographic truth layer and ensure compliance remains intentional.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-feedback-loop">
                    Verify Training Provenance
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <RefreshCw className="h-6 w-6 text-gray-400" />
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
