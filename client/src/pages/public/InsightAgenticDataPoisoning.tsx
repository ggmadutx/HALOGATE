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
  Brain,
  Database,
  ShieldAlert,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Fingerprint,
  Zap,
  Target,
  Network
} from "lucide-react";

export default function InsightAgenticDataPoisoning() {
  useEffect(() => {
    document.title = "Agentic Data Poisoning: Corrupting Your GRC Status | Halogate Research";
    const descriptionContent = "AI agents learn from your data. If that data is wrong — intentionally or accidentally — your compliance decisions are built on a poisoned foundation. Learn how to detect and mitigate agentic data poisoning.";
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
        { label: "Agentic Data Poisoning" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-agentic-data-poisoning">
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
              Agentic Data Poisoning: How One Bad Memory Corrupts Your Entire GRC Status
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              AI agents learn from your data. If that data is wrong — intentionally or accidentally — your compliance decisions are built on a poisoned foundation.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "The integrity of an AI decision is only as strong as the provenance of the data that informed it."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                As organizations increasingly deploy AI agents for GRC (Governance, Risk, and Compliance) automation, a new class of threat has emerged: Agentic Data Poisoning. Unlike traditional data corruption, which may cause a system to crash, agentic poisoning subtly alters the AI's understanding of reality, leading to systematically flawed compliance decisions that appear legitimate.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper explores the mechanics of agentic data poisoning, focusing on the vulnerabilities in Retrieval-Augmented Generation (RAG) and long-term agent memory. We analyze attack vectors, propagation through agent chains, and the impact on automated GRC. Finally, we propose a framework for cryptographic data provenance to ensure that AI agents only learn from verified, authentic sources.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Agentic AI</Badge>
                <Badge variant="secondary">Data Poisoning</Badge>
                <Badge variant="secondary">RAG Security</Badge>
                <Badge variant="secondary">GRC Automation</Badge>
                <Badge variant="secondary">Cryptographic Provenance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Brain className="h-7 w-7 text-teal-500" /> 1. What is Agentic Data Poisoning?
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Agentic data poisoning occurs when an AI agent consumes incorrect or malicious information and incorporates it into its persistent memory or decision-making context. This is particularly dangerous for GRC agents, which are often tasked with interpreting complex regulations and assessing control effectiveness.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-red-500" /> RAG Vulnerabilities
                  </h3>
                  <p className="text-sm text-gray-600">Retrieval-Augmented Generation (RAG) models are highly susceptible. If a poisoned document is indexed, the agent will retrieve it as a "fact" and use it to justify a non-compliant decision.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Network className="h-5 w-5 text-red-500" /> Chain Propagation
                  </h3>
                  <p className="text-sm text-gray-600">One poisoned fact can propagate across a chain of agents. Agent A learns a lie; Agent B trusts Agent A's output; Agent C makes a critical risk decision based on that lie.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Database className="h-7 w-7 text-blue-500" /> 2. Attack Vectors and Sources
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Poisoning can be intentional (malicious actors) or accidental (configuration drift or human error).
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Policy Drift:</strong> An outdated policy document is left in the agent's knowledge base, causing it to assess current controls against obsolete standards.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>Credential Sabotage:</strong> A disgruntled admin inserts "exceptions" into the control database that the AI agent interprets as legitimate, pre-approved deviations.</span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>External API Poisoning:</strong> The agent retrieves regulatory updates from a compromised or unverified external source, leading to incorrect legal interpretations.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Target className="h-7 w-7 text-purple-500" /> 3. Detection and Mitigation
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Detecting agentic poisoning requires moving beyond simple syntax checks to semantic and cryptographic verification.
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-purple-500" /> Cryptographic Provenance
                </p>
                <p className="text-sm text-gray-600">Every piece of data used by the agent must have a cryptographic signature from a verified source. The agent should refuse to ingest or retrieve any document that lacks a valid, anchored signature.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-purple-500" /> Human-in-the-Loop Validation
                </p>
                <p className="text-sm text-gray-600">Agents should surface the "source of truth" for critical decisions, allowing human auditors to verify that the retrieved data is both current and authentic.</p>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your AI GRC Built on Sand?</h2>
              <p className="text-xl mb-8 opacity-90">
                Secure your agentic workflows with Halogate's cryptographic truth layer.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-provenance">
                    Verify Data Provenance
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Brain className="h-6 w-6 text-gray-400" />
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
