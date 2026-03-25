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
  Fingerprint,
  Users,
  Key,
  Lock,
  Zap,
  ArrowRight,
  ShieldCheck,
  Search
} from "lucide-react";

export default function InsightIdentitySprawl() {
  useEffect(() => {
    document.title = "Identity Sprawl: Non-Human Identities (NHI) | Halogate Insights";
    const descriptionContent = "Understanding the explosion of Non-Human Identities in 2026 and how to manage the resulting security and compliance risks.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    }
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Identity Sprawl" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-identity-sprawl">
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
              Identity Sprawl
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              The Explosion of Non-Human Identities in Your 2026 Stack
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Your human employees have 1 identity each. Your AI agents, service accounts, and API keys have thousands. None of them are audited.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The enterprise perimeter has dissolved into a sea of Non-Human Identities (NHIs). Service accounts, API keys, CI/CD pipelines, and now autonomous AI agents represent the fastest-growing attack surface in the modern stack. By 2026, NHIs are expected to outnumber human identities by a ratio of 50:1.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the "Identity Sprawl" crisis. We demonstrate why traditional IAM (Identity and Access Management) systems fail to manage NHIs and how this sprawl creates massive regulatory blind spots under SOC 2 and DORA. We propose a Cryptographic Identity Framework to bring NHIs under the same level of scrutiny as human employees.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Non-Human Identities (NHI)</Badge>
                <Badge variant="secondary">IAM</Badge>
                <Badge variant="secondary">AI Security</Badge>
                <Badge variant="secondary">Secrets Management</Badge>
                <Badge variant="secondary">NHI Governance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The NHI Explosion
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Modern cloud-native architectures rely on thousands of inter-connected services. Each connection requires an identity—a service account, a token, or a certificate. The rise of autonomous AI agents has accelerated this sprawl. An agent might spin up its own sub-agents, each requiring its own credentials to access specific databases or APIs.
            </p>
            <Card className="mb-8 border-amber-500/20">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">NHI vs. Human Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-4 border rounded-lg bg-blue-500/5 border-blue-500/20">
                    <p className="font-bold text-blue-600 mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4" /> Human Identity
                    </p>
                    <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                      <li>• High friction (MFA, passwords)</li>
                      <li>• Predictable behavior (working hours)</li>
                      <li>• Low volume (1:1 ratio)</li>
                      <li>• Monitored by HR / IAM</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                    <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                      <Fingerprint className="h-4 w-4" /> Non-Human Identity (NHI)
                    </p>
                    <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                      <li>• Zero friction (static keys, tokens)</li>
                      <li>• High velocity (thousands of ops/sec)</li>
                      <li>• High volume (50:1 ratio)</li>
                      <li>• Often unmonitored / "Shadow NHI"</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Key className="h-7 w-7 text-teal-500" /> 2. The Privilege Creep Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              NHIs are rarely subject to the same "Least Privilege" audits as humans. Once an API key is created for a developer project, it often persists indefinitely with the same permissions, even if the project is complete. This "Privilege Creep" is a goldmine for attackers, who move laterally through the stack by compromising over-privileged service accounts.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Lock className="h-7 w-7 text-blue-500" /> 3. Secrets Sprawl and Compliance Gaps
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              From a compliance perspective (DORA, SOC 2), NHIs are identities that must be governed. Yet most organizations cannot even list all their active NHIs. Secrets are hard-coded in repositories, stored in unencrypted environment variables, or cached in CI/CD logs.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              NIST's identity framework (SP 800-63) increasingly emphasizes the need for automated NHI governance. Organizations must move toward short-lived credentials and machine-to-machine (M2M) authentication that is cryptographically tied to the requesting service's identity.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-purple-500" /> 4. Implementation Path: Cryptographic NHI Governance
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Taming identity sprawl requires a fundamental shift in how we authenticate non-human actors:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Search className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Discovery & Inventory</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Automated scanning of cloud environments and repositories to map every service account and API key.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Just-in-Time (JIT) Access</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Replacing static secrets with short-lived tokens that expire immediately after the task is completed.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-primary/5 border-primary/20 p-8">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">Master Your Machine Identities</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Don't let NHIs become a silent threat. Halogate provides the visibility and cryptographic governance needed for a secure, compliant stack.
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
