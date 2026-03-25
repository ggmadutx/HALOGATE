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
  Zap,
  ShieldCheck,
  Power,
  ArrowLeft,
  Timer,
  CheckCircle2,
  AlertTriangle,
  Fingerprint,
  Users,
  Scale
} from "lucide-react";

export default function InsightKillSwitches() {
  useEffect(() => {
    document.title = "Kill Switches for Agents: Managing Automated GRC Risk | Halogate Research";
    const descriptionContent = "An AI agent that cannot be stopped is a liability waiting to escalate. Learn why every automated GRC system needs a hard stop and how to implement cryptographically verifiable kill switches.";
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
        { label: "Kill Switches for Agents" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-kill-switches">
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
              Kill Switches for Agents: Why Every Automated GRC System Needs a Hard Stop
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              An AI agent that cannot be stopped is not a compliance tool — it's a liability waiting to escalate.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Trust is good. A kill switch is better."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                As AI agents move from advisory roles to autonomous decision-making in GRC, the potential for systemic failure increases. Whether due to hallucination, data poisoning, or unanticipated edge cases, an autonomous agent can rapidly propagate errors across an entire control environment before human operators can intervene.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper examines the necessity of agent "kill switches" in highly regulated environments. We analyze types of kill switches (rate limiting, circuit breakers, hard stops) and their alignment with the EU AI Act and GDPR Article 22. We also provide technical guidance on implementing cryptographically verifiable kill switch activation and resumption protocols to ensure that intervention is both effective and auditable.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Kill Switches</Badge>
                <Badge variant="secondary">Autonomous AI</Badge>
                <Badge variant="secondary">EU AI Act</Badge>
                <Badge variant="secondary">GDPR Article 22</Badge>
                <Badge variant="secondary">Human-in-the-Loop</Badge>
                <Badge variant="secondary">GRC Risk</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Power className="h-7 w-7 text-red-500" /> 1. Why Kill Switches Matter
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In a GRC context, an autonomous agent might be tasked with automatically updating firewall rules, approving access requests, or reporting compliance status to regulators. If such an agent enters a dysfunctional state, the consequences can be catastrophic.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6 text-center">
                  <Zap className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold mb-2">Error Propagation</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">AI agents operate at a speed that makes manual intervention impossible once an error cycle begins. A kill switch is the only way to prevent a single mistake from becoming a systemic breach.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6 text-center">
                  <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-3" />
                  <h3 className="font-bold mb-2">Liability Escalation</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Failing to stop a known malfunctioning agent is a direct path to a finding of gross negligence in any regulatory proceeding or courtroom.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Timer className="h-7 w-7 text-blue-500" /> 2. Types of Kill Switches
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A hard "off" button is rarely the most effective solution. Organizations should implement a tiered approach to agent control:
            </p>
            <div className="space-y-4 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Rate Limiting & Throttling</p>
                <p className="text-sm text-gray-600">Automatically slowing down the agent's decision-making if it exceeds a certain volume or if confidence scores drop below a predefined threshold.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Circuit Breakers</p>
                <p className="text-sm text-gray-600">Automatically suspending specific functionalities (e.g., "stop all automated firewall updates") while leaving the rest of the agent operational.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2">Human-in-the-Loop (HITL) Forced Handover</p>
                <p className="text-sm text-gray-600">Instantly moving the agent into an advisory-only mode where every action requires explicit human approval via a secure signature.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Scale className="h-7 w-7 text-purple-500" /> 3. Regulatory Requirements
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The ability to intervene in automated decision-making is not just a best practice—it's a legal requirement in many jurisdictions.
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-purple-500 mt-1 shrink-0" />
                <span><strong>EU AI Act Article 9:</strong> High-risk AI systems must implement risk management measures, including the ability for human oversight to override or stop the system.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-purple-500 mt-1 shrink-0" />
                <span><strong>GDPR Article 22:</strong> Data subjects have the right to human intervention in automated individual decision-making that significantly affects them.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Fingerprint className="h-7 w-7 text-indigo-500" /> 4. Verifiable Activation
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A kill switch activation is itself a critical compliance event. It must be cryptographically verifiable to ensure that it was activated by an authorized individual and that the action was recorded immutably.
            </p>
            <div className="p-6 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-500" /> Multi-Signature Kill Switches
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                For mission-critical GRC agents, activation should require multiple signatures (e.g., CISO + Head of Legal) using hardware-bound keys. This prevents accidental activation while providing an indisputable audit trail of the intervention.
              </p>
              <p className="text-sm text-gray-600 italic border-l-2 border-indigo-500/30 pl-4">
                "The kill switch was activated at 10:15:02 UTC by [Signature A] and [Signature B]. The agent was completely halted at 10:15:03 UTC. Verification hash: [hash]."
              </p>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Take Control of Your Autonomous Risk</h2>
              <p className="text-xl mb-8 opacity-90">
                Implement cryptographically verifiable kill switches for your GRC agents today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Demo
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-intervention">
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Power className="h-6 w-6 text-gray-400" />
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
