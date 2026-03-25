import { useEffect } from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Clock, 
  Calendar, 
  Scale, 
  Search, 
  ShieldCheck, 
  Lock, 
  AlertCircle, 
  ArrowRight,
  Database,
  Layers
} from "lucide-react";
import { Link } from "wouter";

export default function InsightAuditorsLie() {
  useEffect(() => {
    document.title = "The Auditor's Lie: Why Documentation Isn't Security | Halogate Insights";
    const descriptionContent = "Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. Discover the gap between audit reports and cryptographic truth.";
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
        { label: "The Auditor's Lie" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-auditors-lie">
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
              The Auditor's Lie: Why Auditors Don't Care If You're Secure — Only If You're Documented
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. That's a problem.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "An audit report is a certificate of process, not a guarantee of outcome."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The modern compliance industry is built on a fundamental misunderstanding of the auditor's role. Organizations treat SOC 2, ISO 27001, and SOX reports as proof of security, while auditors view them as professional opinions on documentation and process. This paper deconstructs the "evidence collection theater," exposes the limitations of sampling methodology, and introduces the cryptographic evidence standard as the only way to bridge the gap between audit reports and operational truth.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Audit Methodology</Badge>
                <Badge variant="secondary">SOC 2</Badge>
                <Badge variant="secondary">Evidence Integrity</Badge>
                <Badge variant="secondary">Liability Management</Badge>
                <Badge variant="secondary">Cryptographic Truth</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Search className="h-7 w-7 text-amber-500" /> 1. The Evidence Collection Theater
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In a traditional audit, thousands of hours are spent on "evidence collection." This process is largely performative. Organizations scramble to produce screenshots, PDFs, and export logs that prove a control was active at a specific point in time.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-500" /> Sampling Limitations
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Auditors typically sample 25-40 items out of a population of thousands. If the 25 are correct, the entire population is deemed "compliant." This is a statistical convenience, not a security guarantee.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-amber-500" /> Auditor Liability Shield
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Most audit engagement letters contain clauses that limit the auditor's liability. They are not insurers; their job is to provide an opinion based on the evidence you provide. If you provide flawed evidence and they don't catch it, the liability remains yours.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-blue-500" /> 2. When Audit Reports Become Liability Confessions
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The "Management Responsibility" paragraph in a SOC 2 report is critical. It explicitly states that management—not the auditor—is responsible for the design and implementation of controls. If a breach occurs, the SEC and other regulators will look past the "Clean" audit opinion to see if management was negligent in what they represented to the auditor.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">The Documentation Trap</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Organizations often focus so much on "getting the clean report" that they ignore the actual security posture. This creates a paper trail of "successful" audits that can be used against an executive to prove they were aware of the requirements but failed to implement them effectively beyond the documentation level.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Layers className="h-7 w-7 text-teal-500" /> 3. The Continuous Audit Alternative
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A real audit shouldn't happen once a year. It should happen every second. A continuous audit would involve:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="p-4 border rounded-md">
                <p className="font-bold mb-1">100% Population Testing</p>
                <p className="text-sm text-gray-500">Every single event, account, and transaction is verified against the control framework.</p>
              </div>
              <div className="p-4 border rounded-md">
                <p className="font-bold mb-1">Real-Time Evidence Anchoring</p>
                <p className="text-sm text-gray-500">Evidence is hashed and recorded on an immutable ledger at the moment of creation.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Lock className="h-7 w-7 text-indigo-500" /> 4. The Cryptographic Evidence Standard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The future of compliance is not more documentation; it's less. When you can cryptographically prove that a control was active, you don't need a 200-page report to describe it. 
            </p>
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg border border-indigo-500/20">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Database className="h-5 w-5 text-indigo-500" /> The Shift to Verifiable Truth
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Halogate's approach uses Merkle trees and blockchain anchoring to create a "Truth Layer" for compliance. This allows auditors to verify the integrity of the entire population of evidence without manual sampling. 
              </p>
              <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                <li>• No more backdating concerns</li>
                <li>• No more "did we catch everything" anxiety</li>
                <li>• Immediate regulatory defense capability</li>
              </ul>
            </div>
          </section>

          <Separator className="my-12" />

          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-0">
              <div className="p-8 md:p-12 relative z-10">
                <h2 className="text-3xl font-bold mb-4">Stop The Evidence Collection Theater</h2>
                <p className="text-lg opacity-90 mb-8 max-w-2xl">
                  Halogate provides the cryptographic evidence standard that auditors can't ignore and regulators trust. Move beyond point-in-time audits to continuous, verifiable truth.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" variant="secondary" asChild className="gap-2">
                    <Link href="/request-demo">
                      Request Demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white gap-2" asChild>
                    <Link href="/verify-hash">
                      Verify Evidence <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-12 flex justify-between items-center">
            <Link href="/insights" className="text-teal-500 hover:text-teal-600 flex items-center gap-2 font-medium">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
            <div className="text-right">
              <p className="font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
