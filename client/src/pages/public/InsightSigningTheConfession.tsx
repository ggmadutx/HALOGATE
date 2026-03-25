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
  PenTool,
  AlertTriangle,
  FileCheck,
  Search,
  Lock,
  ShieldCheck,
  Scale,
  ArrowRight,
  ClipboardCheck
} from "lucide-react";

export default function InsightSigningTheConfession() {
  useEffect(() => {
    document.title = "Signing the Confession: The Hidden Legal Risk of SOC 2 Reports | Halogate Research";
    const descriptionContent = "When you sign off on a compliance report you can't independently verify, you're not protecting yourself — you're creating a paper trail.";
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
        { label: "Signing the Confession" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-signing-the-confession">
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
              Signing the Confession: The Hidden Legal Risk of SOC 2 Reports
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              When you sign off on a compliance report you can't independently verify, you're not protecting yourself — you're creating a paper trail.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Management is responsible for..." are the most dangerous words an executive can sign.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                In the world of corporate compliance, the Management Representation Letter and the Assertion of Management are standard documents. Executives sign them every year as part of SOC 2, SOX, and ISO audits. However, as the SEC and other regulators increase scrutiny on cybersecurity disclosures, these signatures are being transformed from routine formalities into evidence of fraud.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper explores the "signing problem": the legal gap between what an executive attests to and what they actually know. We analyze the specific language of management responsibility paragraphs, the limitations of auditor sampling, and how a signed but unverified report becomes a "confession" in the eyes of a regulator if a breach later reveals control failures. We conclude with a roadmap for cryptographic verification that allows executives to sign with confidence.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">SOC 2 Risk</Badge>
                <Badge variant="secondary">Management Attestation</Badge>
                <Badge variant="secondary">SEC Disclosures</Badge>
                <Badge variant="secondary">Auditor Liability</Badge>
                <Badge variant="secondary">Verification Architecture</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <PenTool className="h-7 w-7 text-amber-500" /> 1. The Routine of Risk
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Every SOC 2 Type II report contains a section titled "Assertion of Management." It states that management is responsible for the design and operating effectiveness of the controls. When an executive signs this, they are making a formal legal statement.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The problem is that most executives are signing based on "summary reports" and "verbal assurances" from their teams. They haven't seen the evidence. They haven't verified the logs. They are trusting a manual process that is notoriously prone to error and selective reporting.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <AlertTriangle className="h-7 w-7 text-red-500" /> 2. When Attestations Become False Statements
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Under new SEC rules and global regulations, a material misstatement in a cybersecurity disclosure can lead to personal liability. If you sign an assertion saying your access controls are "operating effectively" while internal emails show you knew about a systemic vulnerability in your IAM system, you have signed a false statement.
            </p>
            <Card className="mb-8 border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">The Liability Trap</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Search className="h-5 w-5 text-red-500 mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">Auditor Limitations</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Auditors use sampling. If they sample 25 records and all are good, they report "effective." But if the 26th record—the one they didn't see—was the vulnerability that caused the breach, your signature is what remains.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Scale className="h-5 w-5 text-red-500 mt-1 shrink-0" />
                    <div>
                      <p className="font-medium">The Management Paragraph</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Audit reports explicitly state that management, not the auditor, is responsible for the controls. The auditor's job is to express an opinion. Your job is to be right.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <ClipboardCheck className="h-7 w-7 text-blue-500" /> 3. Beyond Sampling: Continuous Verification
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The only way to bridge the "signing gap" is to move from sampling-based trust to continuous cryptographic verification. If an executive can see a real-time dashboard showing that 100% of controls are being anchored and verified daily, the signature becomes a statement of fact rather than a leap of faith.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-teal-500" /> 4. Cryptographic Audit Trails: The Executive's Shield
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A cryptographically anchored audit trail provides the executive with:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Independent Verification:</strong> The ability to verify controls without relying on manual reports from IT.</li>
              <li><strong>Temporal Integrity:</strong> Proof that the controls were working *at the time* of the attestation.</li>
              <li><strong>Defense-in-Depth:</strong> A mathematical record that can be presented to regulators to prove the reasonableness of the signature.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Lock className="h-7 w-7 text-indigo-500" /> 5. Implementation: The Path to Verified Signatures
            </h2>
            <Card className="border-indigo-500/30 bg-indigo-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Never Sign Blind Again</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Halogate gives executives the "Truth Layer" they need to verify compliance reports before they sign, turning a legal liability into a verified defense.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Verification Demo <ArrowRight className="ml-2 h-4 w-4" />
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
