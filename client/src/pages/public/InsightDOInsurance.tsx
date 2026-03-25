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
  ShieldOff,
  AlertCircle,
  Gavel,
  History,
  ShieldCheck,
  FileSearch,
  ArrowRight,
  TrendingDown
} from "lucide-react";

export default function InsightDOInsurance() {
  useEffect(() => {
    document.title = "D&O Insurance is Not a Get-Out-of-Jail-Free Card | Halogate Research";
    const descriptionContent = "What your D&O policy actually excludes when a data crisis hits—and why most CISOs don't find out until it's too late.";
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
        { label: "D&O Insurance Gaps" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-do-insurance">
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
              D&O Insurance is Not a Get-Out-of-Jail-Free Card
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              What your policy actually excludes when a data crisis hits — and why most CISOs don't find out until it's too late.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Relying on insurance for personal liability is like bringing a paper umbrella to a hurricane.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Directors and Officers (D&O) insurance has long been the primary comfort for executives worried about corporate liability. However, the intersection of cyber-risk and individual executive accountability has exposed massive gaps in these policies. Many CISOs assume they are covered, only to find that standard exclusions for criminal acts, regulatory fines, and "prior known circumstances" leave them personally exposed.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper dissects the anatomy of a D&O policy in the context of a cybersecurity incident. We explore the specific exclusions that insurers are increasingly using to deny coverage to individuals, the "Cyber Liability Gap," and how the SolarWinds CISO case serves as a warning. Finally, we propose a new standard for defensible record-keeping that satisfies "due diligence" requirements even when insurance fails.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">D&O Insurance</Badge>
                <Badge variant="secondary">C-Suite Risk</Badge>
                <Badge variant="secondary">Liability Exclusions</Badge>
                <Badge variant="secondary">Due Diligence</Badge>
                <Badge variant="secondary">Executive Protection</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <ShieldOff className="h-7 w-7 text-red-500" /> 1. The Coverage Illusion
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              D&O insurance is designed to protect personal assets of executives from lawsuits alleging "wrongful acts." But "wrongful acts" has a specific legal definition that is narrowing every year as cyber-risks evolve. If a regulator alleges you were "reckless" or "willfully blind," your policy may evaporate exactly when you need it most.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <AlertCircle className="h-7 w-7 text-amber-500" /> 2. The Four Deadly Exclusions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Gavel className="h-5 w-5 text-amber-500" /> Criminal Acts Exclusion
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    If a regulator brings charges of fraud or criminal negligence, most D&O policies have a "conduct exclusion" that triggers upon a final adjudication or, in some cases, even a formal allegation.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-amber-500" /> Regulatory Fines Exclusion
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Many jurisdictions prohibit the insurance of regulatory fines (like GDPR fines) as a matter of public policy. If you are fined personally, the insurance cannot pay it.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <History className="h-5 w-5 text-amber-500" /> Prior Known Circumstances
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    If you knew about a vulnerability or a failed control and didn't disclose it to the insurer during the renewal process, any subsequent claim related to that risk can be denied.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <ShieldOff className="h-5 w-5 text-amber-500" /> The Cyber Liability Gap
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    D&O and Cyber insurance often point at each other. Cyber policies often exclude "management liability," while D&O policies often exclude "cyber incidents." This gap is where many executives fall.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <FileSearch className="h-7 w-7 text-blue-500" /> 3. The "Due Diligence" Standard of 2026
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To trigger coverage (or defend yourself if coverage is denied), you must prove you acted with "due diligence." In 2026, due diligence is not defined by "having a policy on the shelf." It is defined by "having a verified, continuous record of control effectiveness."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When the insurer asks, "What did you do to ensure this control was working?" an executive needs a better answer than "I asked my team and they said it was fine."
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-teal-500" /> 4. Cryptographic Proof: Your Real Insurance
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Cryptographic evidence creates an immutable, verifiable record of your due diligence. It proves:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li>Exactly when you reviewed a control.</li>
              <li>Exactly what data you relied on at that time.</li>
              <li>That the evidence has not been tampered with since your review.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <FileCheck className="h-7 w-7 text-indigo-500" /> 5. Implementation: Building the Defensible Record
            </h2>
            <Card className="border-indigo-500/30 bg-indigo-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Don't Wait for the Denial Letter</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Halogate's continuous evidence anchoring provides the mathematical proof of due diligence that D&O insurers demand—and the protection you need when they don't.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Policy Review <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="mt-16 pt-8 border-t">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-2">About the Author</p>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-600 font-bold">GM</div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
                  </div>
                </div>
              </div>
              <Link href="/insights">
                <Button variant="outline" className="no-default-hover-elevate">
                  Back to Insights
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
