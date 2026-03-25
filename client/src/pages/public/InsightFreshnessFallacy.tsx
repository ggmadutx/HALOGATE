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
  Timer,
  History,
  Activity,
  CheckCircle2,
  Bell
} from "lucide-react";

export default function InsightFreshnessFallacy() {
  useEffect(() => {
    document.title = "The Freshness Fallacy: Irrelevant 24-Hour Old Audit Data | Halogate Research";
    const descriptionContent = "Compliance posture changes faster than audit cycles. What was true yesterday may be false today. Learn about the importance of real-time evidence currency.";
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
        { label: "The Freshness Fallacy" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-freshness-fallacy">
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
              The Freshness Fallacy: If Your Audit Data Is 24 Hours Old, It's Irrelevant
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Compliance posture changes faster than audit cycles. What was true yesterday may be false today — and your audit doesn't know.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Evidence has a half-life. In a high-velocity environment, that half-life is measured in minutes, not months.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The concept of "current" compliance is a dangerous fallacy in modern IT environments. Traditional audits and even many "automated" GRC tools operate on daily or weekly refresh cycles. However, a security configuration change, a privileged access grant, or a patch failure can compromise an environment in seconds. Relying on 24-hour-old data means an organization is potentially operating in a state of "undetected non-compliance" for 99% of its operational time.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the rate of compliance degradation, the "audit lag" problem, and the emerging regulatory expectations for evidence currency. We propose a real-time compliance architecture that moves from periodic snapshots to continuous cryptographic streaming, ensuring that evidence is as fresh as the risks it mitigates.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GRC Methodology</Badge>
                <Badge variant="secondary">Evidence Currency</Badge>
                <Badge variant="secondary">Real-Time Monitoring</Badge>
                <Badge variant="secondary">Audit Lag</Badge>
                <Badge variant="secondary">Continuous Compliance</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Timer className="h-7 w-7 text-amber-500" /> 1. How Quickly Compliance Posture Degrades
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Compliance is not a static state; it is a dynamic equilibrium. In a modern environment, dozens of factors cause "compliance decay" every hour.
            </p>
            <Card className="mb-8 border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Drivers of Compliance Decay</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Auto-Scaling Events:</strong> New infrastructure instances might not inherit all security configurations correctly.</li>
                  <li><strong>Just-in-Time Access:</strong> Elevated permissions that are not automatically revoked create immediate non-compliance with the principle of least privilege.</li>
                  <li><strong>Zero-Day Vulnerabilities:</strong> A system that was "patched and compliant" at 9 AM is non-compliant by 11 AM when a new CVE is released.</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <History className="h-7 w-7 text-blue-500" /> 2. The Audit Lag Problem
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Audit lag is the time between a control failure and its detection by an auditor or GRC system. In traditional manual audits, this lag can be 6-12 months. In modern GRC tools, it is often 24 hours.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              For an attacker, a 24-hour window is an eternity. For a regulator, a 24-hour delay in detecting a material change is a failure of "timely oversight."
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Activity className="h-7 w-7 text-purple-500" /> 3. Real-Time Monitoring vs. Periodic
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Periodic monitoring is "check-box" compliance. Real-time monitoring is "operational" compliance. The difference is the ability to remediate before a risk matures into an incident.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Real-time monitoring requires an event-driven architecture where every change in state (a login, a config change, a data access) is immediately evaluated against the control framework.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Scale className="h-7 w-7 text-teal-500" /> 4. The SLA for Compliance Evidence
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Organizations are starting to define Service Level Agreements (SLAs) for their compliance evidence. For critical controls (like financial transaction signing or encryption key access), the required "freshness" might be sub-second. For less critical items, it might be hourly.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A 24-hour SLA is increasingly viewed as "unreasonable" for critical security controls in high-risk industries.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Bell className="h-7 w-7 text-amber-500" /> 5. Regulatory Expectations for Evidence Currency
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Newer regulations like MiCA (for crypto-assets) and DORA (for financial resilience) emphasize "continuous" and "real-time" obligations. The SEC's 4-day breach disclosure rule also implies that an organization must have a detection system that operates in near real-time to even begin the 4-day clock.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Layers className="h-7 w-7 text-indigo-500" /> 6. Continuous Compliance Architecture
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The architecture of the future is a "streaming evidence mesh." This involves:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Webhooks and Streams:</strong> Capturing data at the source as it happens.</li>
              <li><strong>Continuous Cryptographic Hashing:</strong> Maintaining a live Merkle tree that is updated with every event.</li>
              <li><strong>Zero-Lag Alerting:</strong> Triggering compliance workflows at the moment of control failure.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: The Fresh Defense
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              If your data isn't fresh, your defense is rotten. Halogate's real-time cryptographic evidence mesh ensures your compliance posture is always current, providing the "freshness" required for modern regulatory defense.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Eliminate Audit Lag</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Transition from periodic snapshots to real-time cryptographic certainty. Ensure your evidence is as fresh as your risks.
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
