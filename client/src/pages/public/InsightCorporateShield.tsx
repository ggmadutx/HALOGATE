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
  ArrowRight
} from "lucide-react";

export default function InsightCorporateShield() {
  useEffect(() => {
    document.title = "The End of the Corporate Shield: Why CISOs Are Now Personally Liable | Halogate Research";
    const descriptionContent = "The corporate veil isn't protecting you anymore. Here's the legal architecture that changed everything for CISOs and executives.";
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
        { label: "The End of the Corporate Shield" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-corporate-shield">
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
              The End of the Corporate Shield: Why CISOs Are Now Personally Liable
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              The corporate veil isn't protecting you anymore. Here's the legal architecture that changed everything.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "I was just doing my job" is no longer a legal defense.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                For decades, the Chief Information Security Officer (CISO) operated under the assumption of the "Corporate Shield"—the legal principle that individual employees are generally not personally liable for actions taken on behalf of their employer. However, a seismic shift in regulatory enforcement, particularly by the US Securities and Exchange Commission (SEC) and EU data protection authorities, has dismantled this protection.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the evolution of personal liability for cybersecurity executives. We analyze landmark cases such as the SEC's charges against SolarWinds and its CISO Timothy Brown, the UK ICO's stance on individual liability, and the specific mandates of GDPR Article 83. We conclude with a framework for cryptographic proof as the only reliable mechanism for individual executive defense in an era of personal accountability.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">C-Suite Liability</Badge>
                <Badge variant="secondary">SEC Enforcement</Badge>
                <Badge variant="secondary">GDPR Article 83</Badge>
                <Badge variant="secondary">SolarWinds</Badge>
                <Badge variant="secondary">Personal Protection</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The Old Assumption: The Veil of Protection
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Historically, when a data breach occurred, the company paid the fine, the company's insurance covered the loss, and the individual executive walked away—perhaps with a bruised reputation, but with their personal assets and freedom intact. This was the "corporate shield" in action.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators traditionally targeted the entity, not the individual, under the doctrine of *respondeat superior*. But that era has ended. As cyberattacks have become matters of national security and economic stability, regulators have realized that targeting companies alone isn't changing behavior fast enough. To create real change, they are now targeting the decision-makers personally.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Gavel className="h-7 w-7 text-blue-500" /> 2. The SEC's New Posture: SolarWinds and Beyond
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The most significant signal of this shift came when the US SEC charged SolarWinds and its CISO, Timothy Brown, with fraud and internal control failures related to allegedly known cybersecurity risks and vulnerabilities.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2">Key Precedents from SolarWinds Case</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Internal Awareness vs. External Disclosure:</strong> The SEC alleged that internal communications showed knowledge of risks that were omitted from public filings.</li>
                  <li><strong>Individual Charges:</strong> The CISO was charged personally, not just the company.</li>
                  <li><strong>Focus on "Reasonableness":</strong> The standard is no longer "did you prevent a breach?" but "were your statements about your security posture reasonable based on what you knew?"</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Scale className="h-7 w-7 text-purple-500" /> 3. EU and UK: GDPR and Individual Liability
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              While the SEC focus is on investor protection, European and UK regulators are focusing on data protection accountability. GDPR Article 83 allows for fines to be imposed on "controllers and processors," but member states have increasingly looked at the individuals behind the decisions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-purple-500" /> UK ICO Stance
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    The UK Information Commissioner's Office (ICO) has stated that where an offense is committed with the consent or connivance of, or to be attributable to any neglect on the part of, any director, manager, or officer, they can be prosecuted as well as the company.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Lock className="h-5 w-5 text-purple-500" /> GDPR Article 83
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    The "accountability principle" requires that compliance be demonstrated. If a CISO signs off on a compliance report that is later found to be fundamentally inaccurate, they face personal exposure under national implementing laws.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Shield className="h-7 w-7 text-teal-500" /> 4. The "Reasonable Executive" Standard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Courts and regulators are settling on a new standard of "reasonable executive behavior." This involves:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Continuous Knowledge:</strong> Ignorance is no longer an excuse. You are expected to have visibility into your control effectiveness.</li>
              <li><strong>Truthful Reporting:</strong> Aligning internal risk assessments with external compliance attestations.</li>
              <li><strong>Due Diligence:</strong> Providing evidence that you took proactive steps to verify controls, rather than just accepting manual spreadsheets from subordinates.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <FileCheck className="h-7 w-7 text-indigo-500" /> 5. Implementation: Cryptographic Defense
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In an environment of personal liability, "taking someone's word for it" is professional suicide. Executives need a mechanism to prove their own due diligence.
            </p>
            <Card className="border-indigo-500/30 bg-indigo-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Protect Your Personal Interests</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Halogate provides the cryptographic audit trail you need to prove exactly what you knew, when you knew it, and the actions you took—creating an immutable record for your personal defense.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Executive Briefing <ArrowRight className="ml-2 h-4 w-4" />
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
