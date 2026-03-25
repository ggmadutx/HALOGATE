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
  EyeOff,
  Bell,
  CheckCircle2
} from "lucide-react";

export default function InsightLiabilityOfSilence() {
  useEffect(() => {
    document.title = "The Liability of Silence: Why Hiding the Mess Costs More | Halogate Research";
    const descriptionContent = "Uber paid $148M because a CISO buried a breach. The cover-up always costs more than the crime. Learn about the legal risks of non-disclosure.";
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
        { label: "The Liability of Silence" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-liability-of-silence">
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
              The Liability of Silence: How "Hiding the Mess" Costs More Than the Breach
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Uber paid $148M because a CISO buried a breach. The cover-up always costs more than the crime.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Transparency isn't just a value — it's a legal survival strategy in the era of 72-hour notification windows.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The instinct to "contain and conceal" a security incident is a natural human reaction, but in the current regulatory climate, it is a fatal mistake. Modern data protection laws, including GDPR and the SEC's cybersecurity rules, have established strict, short windows for disclosure. Failure to meet these deadlines, or worse, active concealment, transforms a technical failure into a criminal or regulatory disaster.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the landmark Joe Sullivan (Uber CISO) case, the math of obstruction versus disclosure, and the specific requirements of the GDPR 72-hour and SEC 4-day rules. We argue that the only way to avoid the "false certification trap" is to build a disclosure-ready evidence chain that provides immutable proof of incident detection and response.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">CISO Liability</Badge>
                <Badge variant="secondary">Disclosure Rules</Badge>
                <Badge variant="secondary">GDPR Article 33</Badge>
                <Badge variant="secondary">SEC Cyber Rules</Badge>
                <Badge variant="secondary">Incident Response</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <EyeOff className="h-7 w-7 text-amber-500" /> 1. The Joe Sullivan Case (Uber CISO Conviction)
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In May 2023, former Uber CISO Joe Sullivan was sentenced to three years of probation and a fine for his role in concealing a 2016 data breach. The key issue was not the breach itself, but the decision to pay the hackers $100,000 via a bug bounty program in exchange for their silence and the signing of non-disclosure agreements.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The Sullivan case sent shockwaves through the security industry. It established that CISOs can be held personally and criminally liable for "misprision of a felony" (concealing a crime) and obstruction of justice when they fail to disclose material incidents to regulators.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-blue-500" /> 2. What Obstruction Costs vs. Disclosure
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The financial math of silence is overwhelmingly negative. Uber ultimately paid $148 million to settle with 50 states and the District of Columbia over the 2016 breach concealment. By contrast, organizations that disclose promptly often see significantly lower fines and faster resolution.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">The Cost of Concealment</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Regulatory Multipliers:</strong> Fines are typically 2-10x higher when concealment is proven.</li>
                  <li><strong>Personal Prosecution:</strong> Direct legal action against executives (as seen in SolarWinds and Uber).</li>
                  <li><strong>Loss of Trust:</strong> Market valuation drops are deeper and more prolonged after a "cover-up" is revealed.</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Bell className="h-7 w-7 text-purple-500" /> 3. GDPR 72-Hour Notification Requirement
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Under GDPR Article 33, a data controller must notify the supervisory authority of a personal data breach "without undue delay and, where feasible, not later than 72 hours after having become aware of it."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              "Becoming aware" is a critical legal threshold. Regulators increasingly look at system logs to determine exactly when the organization *should* have known about the breach. If logs show an alert was triggered on Monday, but notification happened on Friday, the organization is already in violation of Article 33.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Shield className="h-7 w-7 text-teal-500" /> 4. SEC 4-Day Material Disclosure Rule
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In December 2023, the SEC's new rules went into effect, requiring public companies to disclose a material cybersecurity incident within four business days of determining that the incident is material.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The "determination of materiality" is the new battlefield. Executives who delay this determination to buy time for "hiding the mess" are walking into a trap. The SEC expects a documented process for materiality assessment that is consistent across incidents.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 5. The False Certification Trap
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The most dangerous moment for an executive is when they sign a periodic certification (like SOX 302 or 906) while an incident is being "managed" internally without disclosure. This creates a "false certification," which carries severe criminal penalties and is often the easiest charge for a prosecutor to prove.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Lock className="h-7 w-7 text-indigo-500" /> 6. Building a Disclosure-Ready Evidence Chain
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To defend against claims of concealment, an organization needs an immutable record of its discovery and response process. This requires:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Timestamped Detection:</strong> Cryptographic proof of exactly when an incident was flagged.</li>
              <li><strong>Materiality Audit Trail:</strong> A record of the materiality assessment process, including the data considered and the participants.</li>
              <li><strong>Notification Proof:</strong> Verified records of when regulators and affected parties were contacted.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: The Transparent Defense
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Transparency is your best defense. Halogate's cryptographic evidence mesh provides the immutable timeline you need to prove you met your disclosure obligations, protecting you from charges of concealment and obstruction.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Master Your Disclosure Timeline</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Don't let silence become a liability. Build a disclosure-ready response framework with cryptographic proof of every step.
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
