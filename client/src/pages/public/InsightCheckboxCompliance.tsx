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
  ShieldAlert, 
  Target, 
  Zap, 
  Lock, 
  Activity, 
  Search, 
  ArrowRight,
  ShieldCheck,
  Eye
} from "lucide-react";
import { Link } from "wouter";

export default function InsightCheckboxCompliance() {
  useEffect(() => {
    document.title = "Checkbox Compliance is a Ransomware Invitation | Halogate Insights";
    const descriptionContent = "Passing your audit and being secure are not the same thing. Discover why checkbox compliance fails against modern attackers and how to implement continuous control testing.";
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
        { label: "Checkbox Compliance is a Ransomware Invitation" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-checkbox-compliance">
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
              Checkbox Compliance is a Ransomware Invitation
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Passing your audit and being secure are not the same thing. Attackers know the difference. Your GRC team might not.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Attackers don't check boxes. They look for the gap between your policy and your reality."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The GRC industry has created a "checkbox culture" where compliance is treated as an annual hurdle to be cleared rather than an operational discipline to be maintained. For ransomware groups and sophisticated threat actors, a "compliant" organization that relies on static documentation is a prime target. This paper analyzes the dangerous gap between documented compliance and operational security, providing a framework for continuous control testing and real-time posture management.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Security Culture</Badge>
                <Badge variant="secondary">Ransomware Defense</Badge>
                <Badge variant="secondary">Continuous Testing</Badge>
                <Badge variant="secondary">Audit Gap</Badge>
                <Badge variant="secondary">Operational Resilience</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <ShieldAlert className="h-7 w-7 text-red-500" /> 1. The Checkbox Trap
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Checkbox compliance occurs when an organization prioritizes the production of evidence for an auditor over the effectiveness of the underlying control. This creates a dangerous "theater of security" where everything looks perfect on paper, but the actual environment is riddled with vulnerabilities.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Eye className="h-5 w-5 text-red-500" /> What Attackers See
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Attackers study compliance frameworks to understand what "minimum viable security" looks like. They look for the areas where organizations tend to take shortcuts—often the very controls that are hardest to automate but easiest to document manually.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-red-500" /> Documented vs. Tested
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    A policy that says "MFA is required for all users" is compliance documentation. A script that verifies MFA is active on 100% of accounts every 5 minutes is operational security.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Target className="h-7 w-7 text-amber-500" /> 2. Real-World Failure: Compliant but Breached
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              History is littered with organizations that passed their SOC 2 or PCI-DSS audits weeks before a catastrophic breach. These failures almost always stem from lagging indicators.
            </p>
            <Card className="mb-8 border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">Note: This is a composite example of common failures</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                  An enterprise completes its annual security assessment. The auditor reviews a sample of 25 user accounts and finds MFA enabled. They check the box. Three weeks later, a ransomware group gains access through a "service account" created for a temporary project that was never in the auditor's sample and didn't have MFA. The organization was "compliant" but fundamentally insecure.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Activity className="h-7 w-7 text-teal-500" /> 3. From Static to Continuous
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The only way to close the ransomware invitation gap is to move from static, point-in-time assessments to continuous control monitoring (CCM).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="p-4 border-l-4 border-teal-500 bg-teal-500/5">
                <h4 className="font-bold mb-2">Static Compliance</h4>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Annual or Quarterly</li>
                  <li>• Sampling-based</li>
                  <li>• Manual evidence collection</li>
                  <li>• Lagging indicator</li>
                </ul>
              </div>
              <div className="p-4 border-l-4 border-teal-500 bg-teal-500/5">
                <h4 className="font-bold mb-2">Continuous Compliance</h4>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Real-time / Hourly</li>
                  <li>• 100% population coverage</li>
                  <li>• Automated API collection</li>
                  <li>• Leading indicator</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Zap className="h-7 w-7 text-indigo-500" /> 4. Real-Time Posture Management
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To defend against ransomware, your compliance posture must be visible to the security team in real-time. When a control fails, it should trigger an alert in the SOC, not a note in an auditor's report six months later.
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 ml-4">
              <li>Immediate detection of configuration drift</li>
              <li>Automated remediation of high-risk control failures</li>
              <li>Cryptographic anchoring of all state changes for defensible audit trails</li>
              <li>Direct mapping of technical state to regulatory obligations</li>
            </ul>
          </section>

          <Separator className="my-12" />

          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-0">
              <div className="p-8 md:p-12 relative z-10">
                <h2 className="text-3xl font-bold mb-4">Don't Just Pass Your Audit. Be Secure.</h2>
                <p className="text-lg opacity-90 mb-8 max-w-2xl">
                  Halogate transforms compliance from a static checklist into a continuous security shield. Secure your environment with cryptographically verified real-time monitoring.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" variant="secondary" asChild className="gap-2">
                    <Link href="/request-demo">
                      Request Demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white gap-2" asChild>
                    <Link href="/verify-hash">
                      Verify Posture <ArrowRight className="h-4 w-4" />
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
