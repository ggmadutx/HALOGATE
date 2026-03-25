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
  ArrowRight,
  Search,
  Zap,
  Target,
  Layers,
  CheckCircle2,
  PieChart,
  Activity
} from "lucide-react";

export default function InsightSamplingNotSecurity() {
  useEffect(() => {
    document.title = "Sampling is Not Security: Why Checking 10/10,000 Fails | Halogate Research";
    const descriptionContent = "SOC 2 sampling methodology gives you a 0.1% view of your control environment. Courts look at the other 99.9%. Learn why 100% testing is the new standard.";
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
        { label: "Sampling is Not Security" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-sampling-not-security">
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
              Sampling is Not Security: Why "Checking 10 Out of 10,000" Doesn't Stand Up in Court
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              SOC 2 sampling methodology gives you a 0.1% view of your control environment. Courts look at the other 99.9%.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Statistical probability is not a defense against a specific technical failure.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The foundational methodology of modern auditing—statistical sampling—was designed for manual processes and paper records. In today's hyper-scaled, automated environments, checking a handful of samples to validate thousands of transactions is statistically irrelevant and legally vulnerable. Regulators and courts are increasingly rejecting "audit reports" that rely on sampling as proof of reasonable security when a breach occurred in the untested population.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper analyzes the math of what sampling misses, the shift from statistical to cryptographic proof, and the regulatory trajectory toward "100% testing." We propose a continuous testing architecture that validates every control execution, every time, providing a standard of proof that traditional audits cannot match.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GRC Methodology</Badge>
                <Badge variant="secondary">Audit Sampling</Badge>
                <Badge variant="secondary">100% Testing</Badge>
                <Badge variant="secondary">SOC 2 Compliance</Badge>
                <Badge variant="secondary">Statistical Proof</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <PieChart className="h-7 w-7 text-amber-500" /> 1. How SOC 2 Sampling Works (AICPA Methodology)
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Under AICPA standards, an auditor selects a sample size based on the frequency of the control. If a control happens daily, the auditor might check 25 to 40 samples for the entire year. If it happens thousands of times an hour (like an access check or an encryption event), the auditor still only checks a few dozen samples.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              This methodology assumes that if the samples are correct, the entire population is likely correct. While this works for manual payroll checks, it fails for automated infrastructure where a single misconfigured script can affect 10,000 items simultaneously—and those items might not be in the auditor's sample.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Activity className="h-7 w-7 text-blue-500" /> 2. The Math of What Sampling Misses
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              If you have 10,000 access events and an auditor samples 25, there is a 99.75% chance that any specific event (including the one that led to a breach) was never looked at.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Sampling Visibility Gap</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>The Needle in the Haystack:</strong> Security failures are often outliers, not systemic patterns. Sampling is designed to find systemic patterns, not outliers.</li>
                  <li><strong>Temporal Gaps:</strong> A control can fail for two hours on a Tuesday and then be "fixed" by an automated script. Sampling rarely catches these transient failures.</li>
                  <li><strong>Selection Bias:</strong> Even with "random" sampling, the population from which samples are drawn is often curated by the entity being audited.</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <AlertTriangle className="h-7 w-7 text-purple-500" /> 3. Real Enforcement Where Sampling Failed
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In several high-profile breaches, the affected companies had clean SOC 2 Type II reports from major audit firms. The post-incident investigations revealed that the vulnerability had existed for months but was never selected in the auditor's sample.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators are taking notice. In recent consent decrees, the FTC and SEC have criticized "standard audit procedures" as insufficient for high-risk data environments, demanding instead "automated, continuous monitoring of all critical controls."
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Scale className="h-7 w-7 text-teal-500" /> 4. Why Regulators Are Moving Beyond Sampling
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Frameworks like MiCA, DORA, and the updated SEC rules emphasize "effectiveness" rather than "compliance." You can be "compliant" with an audit standard while having an "ineffective" control environment. Regulators now want proof of 100% control execution for critical functions (like key management and asset segregation).
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Layers className="h-7 w-7 text-amber-500" /> 5. 100% Continuous Testing Architecture
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The only way to achieve 100% testing is through automation. This involves:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Event-Driven Validation:</strong> Every time a control is triggered, it is automatically validated against the policy.</li>
              <li><strong>Cryptographic Anchoring:</strong> The result of every validation is hashed and anchored, creating a 100% population record.</li>
              <li><strong>Real-Time Analytics:</strong> Moving from "did we pass?" to "how many exceptions did we have today?"</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Lock className="h-7 w-7 text-indigo-500" /> 6. Statistical vs. Cryptographic Proof
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Statistical proof says: "Based on 25 samples, we are 95% confident the population is correct."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Cryptographic proof says: "Here is the Merkle root for 10,000 events. Here is the proof for event #7,432. It is mathematically impossible for this record to be incorrect."
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: Total Visibility
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Move beyond sampling. Halogate's cryptographic evidence mesh provides 100% testing coverage for your critical controls, giving you a standard of proof that stands up in any court.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Achieve 100% Control Confidence</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Don't leave your defense to chance. Transition from statistical sampling to cryptographic certainty.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Technical Briefing <ArrowRight className="ml-2 h-4 w-4" />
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
