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
  Shield,
  Search,
  Lock,
  Zap,
  ArrowRight,
  Brain,
  FileCheck,
  History,
  EyeOff
} from "lucide-react";

export default function InsightUnauditableAgent() {
  useEffect(() => {
    document.title = "The Unauditable Agent: Why Traditional Logs Fail AI | Halogate Insights";
    const descriptionContent = "Explaining the AI decision opacity problem and why traditional audit logs fail to capture AI decision paths for regulatory compliance.";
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
        { label: "The Unauditable Agent" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-unauditable-agent">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 16 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The Unauditable Agent
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Why Traditional Logs Fail to Capture AI Decision Paths
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Your SIEM captures what your AI agent did. It has no idea why. That gap is your regulatory exposure.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                As organizations transition from simple automation to autonomous AI agents, a critical gap has emerged in corporate governance: the "Black Box" problem. Traditional logging systems (SIEM, Syslog, CloudTrail) were designed for deterministic software—where Input A consistently leads to Output B via Path C. AI agents are probabilistic, not deterministic.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the failure of traditional audit trails in the context of the EU AI Act and GDPR Article 22. We demonstrate why simply logging "Agent X accessed Database Y" is insufficient for regulatory defense and propose a new standard: Immutable AI Decision Paths—a cryptographically anchored record of prompt context, model weights (where applicable), and final reasoning.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">AI Governance</Badge>
                <Badge variant="secondary">EU AI Act</Badge>
                <Badge variant="secondary">GDPR Article 22</Badge>
                <Badge variant="secondary">Audit Logs</Badge>
                <Badge variant="secondary">Explainability</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The AI Decision Opacity Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The fundamental challenge of auditing AI agents is that they do not follow a fixed code path. Instead, they navigate a high-dimensional probability space based on their training data and the specific context of the prompt. When an AI agent makes a decision—denying a loan, flagging a transaction as fraudulent, or selecting data for deletion—traditional logs only record the <em>outcome</em>.
            </p>
            <Card className="mb-8 border-amber-500/20">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white text-center">Outcome vs. Reasoning: The Audit Gap</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                  <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                    <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                      <EyeOff className="h-4 w-4" /> Traditional Log
                    </p>
                    <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                      <li>• Timestamp: 2026-03-15 14:02:01</li>
                      <li>• Actor: AI_Agent_01</li>
                      <li>• Action: DELETE_RECORD</li>
                      <li>• Target: User_88291</li>
                      <li>• Status: SUCCESS</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg bg-green-500/5 border-green-500/20">
                    <p className="font-bold text-green-600 mb-2 flex items-center gap-2">
                      <Brain className="h-4 w-4" /> The "Why" (Missing)
                    </p>
                    <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                      <li>• Context: Request received via API</li>
                      <li>• Reasoning: "User is in EU, requested erasure"</li>
                      <li>• Policy Check: "Matches GDPR Art. 17"</li>
                      <li>• Verification: "Confirmed by supervisor agent"</li>
                      <li>• Confidence Score: 0.98</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Shield className="h-7 w-7 text-teal-500" /> 2. Regulatory Requirements: The EU AI Act
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The EU AI Act classifies systems into risk categories. "High-risk" AI systems—those used in critical infrastructure, education, employment, and law enforcement—face stringent transparency and logging requirements. Specifically, Article 12 mandates that high-risk AI systems must technically allow for the <strong>automatic recording of events ('logs')</strong> over their lifetime.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Crucially, these logs must enable the monitoring of the AI system's operation in relation to its intended purpose and provide a sufficient level of traceability. If you cannot explain <em>why</em> an agent performed an action, you are in violation of the transparency mandate.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Lock className="h-7 w-7 text-blue-500" /> 3. The Path to Auditability: Immutable Decision Logging
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To close the regulatory gap, organizations must implement a "Truth Layer" for AI. This involves capturing more than just metadata; it requires an immutable record of the agent's internal state and reasoning process at the moment of decision.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-blue-500/20">
                <CardContent className="py-6 text-center">
                  <History className="h-8 w-8 text-blue-500 mx-auto mb-4" />
                  <h4 className="font-bold mb-2">Context Capture</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Storing the exact prompt, system instructions, and retrieved context (RAG) used for the decision.</p>
                </CardContent>
              </Card>
              <Card className="border-blue-500/20">
                <CardContent className="py-6 text-center">
                  <Search className="h-8 w-8 text-blue-500 mx-auto mb-4" />
                  <h4 className="font-bold mb-2">Reasoning Trace</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Recording the "Chain of Thought" or internal reasoning steps generated by the agent.</p>
                </CardContent>
              </Card>
              <Card className="border-blue-500/20">
                <CardContent className="py-6 text-center">
                  <FileCheck className="h-8 w-8 text-blue-500 mx-auto mb-4" />
                  <h4 className="font-bold mb-2">Cryptographic Anchor</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Hashing the entire decision path and anchoring it to a blockchain to prevent retroactive tampering.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Zap className="h-7 w-7 text-purple-500" /> 4. Implementation Path
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Building an auditable AI architecture requires integrating governance into the development lifecycle:
            </p>
            <ul className="space-y-4 text-gray-700 dark:text-gray-300">
              <li className="flex gap-3">
                <span className="font-bold text-teal-500">01.</span>
                <span>Define "Explainability" requirements for each agent based on its risk tier.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-teal-500">02.</span>
                <span>Implement a sidecar logging service that captures reasoning traces alongside standard logs.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-teal-500">03.</span>
                <span>Anchor these traces using a Merkle-tree structure to ensure integrity across millions of agent interactions.</span>
              </li>
            </ul>
          </section>

          <Card className="bg-primary/5 border-primary/20 p-8">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">Secure Your AI Governance</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Don't let your AI agents become a regulatory liability. Halogate provides the cryptographic foundation needed for auditable, compliant AI.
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
