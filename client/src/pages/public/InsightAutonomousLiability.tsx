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
  AlertTriangle,
  Scale,
  ShieldAlert,
  Gavel,
  ShieldCheck,
  Zap,
  ArrowRight,
  UserCheck,
  Bot
} from "lucide-react";

export default function InsightAutonomousLiability() {
  useEffect(() => {
    document.title = "Autonomous Liability: AI & GDPR Compliance | Halogate Insights";
    const descriptionContent = "Exploring the legal responsibility gap when AI agents violate GDPR Article 17 and other regulatory frameworks.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    }
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Autonomous Liability" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-autonomous-liability">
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
              Autonomous Liability
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Who Goes to Jail When an AI Agent Violates GDPR?
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Your AI agent deleted the wrong data. Or kept data it should have deleted. The regulator doesn't care that it was "automated".
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The shift from human-operated software to autonomous AI agents creates a dangerous responsibility gap. Under GDPR, the "Data Controller" is responsible for all processing activities—even those delegated to a black-box model. When an AI agent fails to respect a Right to Erasure request (Article 17) or makes an unlawful automated decision (Article 22), the liability doesn't vanish into the cloud.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper analyzes the controller/processor liability framework in the age of agentic AI. We examine real-world regulatory enforcement against algorithmic systems and argue that the "I didn't know the AI did that" defense is legally dead. We propose an Accountability Architecture that couples automation with cryptographic oversight.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GDPR Article 17</Badge>
                <Badge variant="secondary">AI Liability</Badge>
                <Badge variant="secondary">Controller Responsibility</Badge>
                <Badge variant="secondary">Algorithmic Governance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The Responsibility Gap in AI Compliance
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In traditional software, liability is often clear: a bug in the code is the responsibility of the vendor or the operator. AI agents introduce a layer of autonomy that complicates this. If an agent "learns" to ignore certain deletion requests because it deems them low-priority, who is responsible for the resulting GDPR violation?
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators are increasingly clear: **Automation does not equal absolution.** GDPR Article 5(2) places the burden of proof squarely on the controller. If you cannot demonstrate that your agent is compliant, you are, by default, non-compliant.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-teal-500" /> 2. GDPR Article 17 and the AI Complexity
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The "Right to be Forgotten" (Article 17) is particularly challenging for AI agents. An agent might have access to personal data across dozens of disparate systems—backups, vector databases, log files, and cached prompts. A human might miss a record; an AI agent might miss an entire category of records because of a semantic misunderstanding.
            </p>
            <Card className="mb-8 border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-red-900 dark:text-red-400 flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5" /> The Failed "Automation" Defense
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  "The AI agent decided the data was necessary for the public interest, so it didn't delete it." 
                  <br /><br />
                  Unless the controller has explicitly programmed and verified the legal basis for that exception, this is a multi-million euro mistake. Regulators view "unsupervised autonomy" as a failure of organizational and technical measures (Article 32).
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Gavel className="h-7 w-7 text-blue-500" /> 3. Enforcement Trends: Algorithmic Accountability
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              We are entering an era of "Algorithmic Gavel." Data Protection Authorities (DPAs) in Italy, France, and Germany have already issued fines for algorithmic bias and lack of transparency in automated decision-making. The standard being applied is "Explainable Accountability"—the ability to reconstruct the legal reasoning of an automated system on demand.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-purple-500" /> 4. Building Accountable AI Systems
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To survive a regulatory audit of an AI-driven compliance program, organizations must move from "Set and Forget" to "Observe and Prove."
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Human-in-the-Loop Verification</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Implementing a "veto" or "approval" stage for high-impact AI decisions (like mass data deletion or account suspension).
                  </p>
                </CardContent>
              </Card>
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Bot className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Immutable Decision Trails</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Capturing the agent's reasoning and anchoring it cryptographically so it cannot be retroactively altered to fit a legal defense.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-primary/5 border-primary/20 p-8">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">Don't Get Trapped by Autonomy</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Ensure your AI agents are assets, not liabilities. Halogate provides the tools to build provable, accountable AI systems.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button asChild data-testid="button-request-demo">
                    <Link href="/request-demo">Request Demo <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                  <Button variant="outline" asChild data-testid="button-verify-hash">
                    <Link href="/verify-hash">Verify Evidence</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-12 pt-12 border-t flex justify-between items-center">
            <Link href="/insights" className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
