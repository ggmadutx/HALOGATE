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
  Scale,
  Lock,
  Gavel,
  FileCheck,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Search,
  Zap,
  CheckCircle2,
  Landmark
} from "lucide-react";

export default function InsightCSuiteNegligence() {
  useEffect(() => {
    document.title = "C-Suite Negligence: When 'I Didn't Know' Becomes Gross Negligence | Halogate Research";
    const descriptionContent = "Ignorance of your security posture isn't an excuse anymore — it's evidence of negligence. Learn how GRC data impacts executive liability.";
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
        { label: "C-Suite Negligence" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-csuite-negligence">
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
              C-Suite Negligence: When "I Didn't Know" Becomes Gross Negligence in a Deposition
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Ignorance of your security posture isn't an excuse anymore — it's evidence of negligence.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              In a modern regulatory environment, "plausible deniability" is a confession of systemic failure.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The historical defense of "plausible deniability" for C-suite executives is rapidly being reclassified as "gross negligence" by regulators and courts. As cybersecurity becomes central to fiduciary duty, the standard for executive awareness has shifted from passive receipt of reports to proactive verification of security posture.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper explores the legal evolution of the "knowledge" standard in corporate governance, focusing on the Caremark standard in Delaware law and the SEC's "reasonable investigation" requirements. We analyze how fragmented GRC data creates liability traps and propose a cryptographic framework for building a defensible executive evidence record.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">C-Suite Liability</Badge>
                <Badge variant="secondary">Gross Negligence</Badge>
                <Badge variant="secondary">Caremark Standard</Badge>
                <Badge variant="secondary">SEC Compliance</Badge>
                <Badge variant="secondary">Fiduciary Duty</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The "I Didn't Know" Defense
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              For decades, corporate officers could claim ignorance of technical failures as a shield against personal liability. If a breach occurred, the blame stopped at the CISO or the IT director. However, recent enforcement actions suggest that ignorance of a material risk is now considered a failure of oversight.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When an executive says "I didn't know," the follow-up question in a deposition is increasingly "Why didn't you know?" If the answer is that the systems were too complex or the reporting was too manual, it is no longer accepted as a valid excuse. Instead, it is viewed as evidence that the executive failed to implement a "reasonable information and reporting system."
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Gavel className="h-7 w-7 text-blue-500" /> 2. What Courts Require Executives to Know
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The standard for "required knowledge" has evolved. Regulators now expect executives to have a "real-time" understanding of their organization's critical risks.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">The New Knowledge Standard</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Material Risks:</strong> Knowledge of risks that could significantly impact financial performance or operations.</li>
                  <li><strong>Control Effectiveness:</strong> Not just that controls exist, but whether they are actually working today.</li>
                  <li><strong>Regulatory Deadlines:</strong> Awareness of reporting obligations and the status of compliance evidence.</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Landmark className="h-7 w-7 text-purple-500" /> 3. The Caremark Standard (Delaware Corporate Law)
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The landmark 1996 Delaware Court of Chancery decision in *In re Caremark International Inc. Derivative Litigation* established that directors have a fiduciary duty to ensure that the corporation has reporting systems in place.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In the context of cybersecurity, the "Caremark duty" means that boards and executives must not only have a policy but must also monitor that policy's implementation. A "sustained or systemic failure" to exercise oversight can lead to personal liability for directors.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Shield className="h-7 w-7 text-teal-500" /> 4. SEC's "Reasonable Investigation" Standard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The SEC's recent focus on cybersecurity disclosure (including the 4-day material breach notification rule) places a premium on executive awareness. Under Section 11 of the Securities Act, executives can be liable for material misstatements in registration statements unless they can prove they performed a "reasonable investigation."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A "reasonable investigation" requires more than just asking the CISO for a verbal update. It requires a documented, verifiable process of verifying that the statements made to investors match the internal reality of the company's security posture.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Zap className="h-7 w-7 text-amber-500" /> 5. How AI-Assisted GRC Creates Plausible Deniability
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Ironically, the move toward automated GRC and AI-assisted compliance can sometimes create *new* layers of plausible deniability—or new pitfalls. If an AI agent reports that everything is "green," but the underlying data is flawed, who is responsible?
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The legal answer is: the human in the loop. Executives cannot delegate their fiduciary duty to an algorithm. However, an AI system that provides *cryptographic proof* of its findings allows an executive to transition from blind trust to verified oversight.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Search className="h-7 w-7 text-indigo-500" /> 6. Building an Executive-Accessible Evidence Dashboard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To defend against claims of negligence, C-suite executives need a "truth layer" that is independent of the teams being audited. This requires:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Direct Data Feeds:</strong> Moving away from curated spreadsheets to direct evidence anchoring.</li>
              <li><strong>Immutable Audit Trails:</strong> Cryptographic records of what was reported to the C-suite and when.</li>
              <li><strong>Exception Alerting:</strong> Real-time notifications when critical controls fail, ensuring "I didn't know" is never the reality.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: The Defensible C-Suite
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Defending against negligence charges requires proof of due diligence. Halogate's cryptographic evidence mesh provides the immutable record necessary to demonstrate that the C-suite exercised its oversight duty effectively.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Exercise Your Oversight Duty</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Transition from plausible deniability to cryptographic proof. Protect your personal liability and your organization's reputation.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Executive Briefing <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/verify-hash">
                    <Button variant="outline" data-testid="button-verify-hash">
                      Verify Evidence <Search className="ml-2 h-4 w-4" />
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
