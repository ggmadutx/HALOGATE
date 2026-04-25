import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  FileText,
  Clock,
  Calendar,
  Shield,
  AlertTriangle,
  Zap,
  ShieldCheck,
  Target,
  Layout,
  Globe,
  Landmark,
  CheckCircle2,
  ArrowRight,
  Gavel,
  ShieldAlert,
  Activity,
  Network,
  Search,
  FileCheck,
  Lock,
  Eye,
  Server,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function InsightDoraIsHere() {
  useEffect(() => {
    const title = "DORA is Here: Resilience is Not a 'Policy,' It's an Architecture";
    const description =
      "Understanding the Digital Operational Resilience Act (DORA). Moving from binder-based compliance to architectural resilience in financial services. Regulation (EU) 2022/2554 analysis.";
    const url = "https://halogate.io/insights/dora-is-here";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:type", "article");
    setMetaTag("og:url", url);
    setMetaTag("og:image", image);
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", title, false);
    setMetaTag("twitter:description", description, false);
    setMetaTag("twitter:image", image, false);
    setMetaTag("description", description, false);

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The End of the 'Paper Shield'", id: "end-of-paper-shield" },
    { number: "2.0", title: "DORA: The Five Pillars of Resilience", id: "five-pillars" },
    { number: "3.0", title: "Article 24: The Testing Mandate", id: "testing-mandate" },
    { number: "4.0", title: "Critical ICT Providers: The New Oversight", id: "third-party-risk" },
    {
      number: "5.0",
      title: "Policy vs. Architecture: The $10M Difference",
      id: "policy-vs-architecture",
    },
    { number: "6.0", title: "Case Study: The Cloud Failure Scenario", id: "case-study-failure" },
    {
      number: "7.0",
      title: "Solution: Continuous Resilience Monitoring",
      id: "solution-resilience",
    },
    {
      number: "8.0",
      title: "Implementation Roadmap: The Road to 2026",
      id: "implementation-roadmap",
    },
  ];

  const citations = [
    {
      title: "Regulation (EU) 2022/2554: Digital Operational Resilience Act (DORA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description: "The full text of the DORA regulation establishing the resilience framework.",
    },
    {
      title: "ESMA/EBA/EIOPA Final Report on Draft RTS on ICT Risk Management",
      url: "https://www.esma.europa.eu/press-news/esma-news/esas-publish-first-set-final-draft-technical-standards-under-dora",
      description: "Technical standards for ICT risk management and incident reporting under DORA.",
    },
    {
      title: "FSB Guidance on Cyber Incident Response and Recovery",
      url: "https://www.fsb.org/2020/10/effective-practices-for-cyber-incident-response-and-recovery-final-report/",
      description: "Global standards for financial stability in the face of cyber attacks.",
    },
    {
      title: "ECB Guide to On-Site Inspections and Internal Model Investigations",
      url: "https://www.bankingsupervision.europa.eu/ecb/pub/pdf/ssm.guide_on-site_inspections.en.pdf",
      description: "European Central Bank's procedures for auditing operational resilience.",
    },
    {
      title: "PWC DORA Readiness Survey 2024",
      url: "https://www.pwc.com/gx/en/industries/financial-services/dora.html",
      description: "Analysis of financial sector readiness for DORA compliance.",
    },
    {
      title: "NIST SP 800-160 Vol. 2: Developing Cyber-Resilient Systems",
      url: "https://csrc.nist.gov/publications/detail/sp/800-160/vol-2-rev-1/final",
      description: "Federal guidance on architectural patterns for system resilience.",
    },
  ];

  const sections = [
    {
      id: "end-of-paper-shield",
      number: "1.0",
      title: "The End of the 'Paper Shield'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For decades, compliance in the financial sector was a "Paper Shield" exercise. You wrote
            a policy, you put it in a binder, and you showed it to an auditor once a year. If you
            had the right words on the page, you were "compliant."
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The Reality Check
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "DORA doesn't ask if you have an incident response plan. It asks if you can prove
                your systems will continue operating when—not if—they fail."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As of January 2025, the Digital Operational Resilience Act (DORA) has made the Paper
            Shield obsolete. DORA represents a fundamental shift from{" "}
            <strong>solvency-based regulation</strong> to{" "}
            <strong>operational durability regulation</strong>. The regulator no longer just cares
            about your balance sheet; they care about your uptime, your latency, and your
            cryptographic proof of integrity during a catastrophe.
          </p>
        </div>
      ),
    },
    {
      id: "five-pillars",
      number: "2.0",
      title: "DORA: The Five Pillars of Resilience",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            DORA is structured around five core pillars that define the lifecycle of operational
            resilience. These are not silos; they are an integrated architecture.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="p-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-teal-500" /> ICT Risk Management
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Continuous monitoring, detection, and protection measures (Articles 5-16).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="p-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-teal-500" /> Incident Reporting
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Classification and reporting of major incidents within tight windows (Articles
                  17-23).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="p-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Resilience Testing
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Mandatory vulnerability scans and Threat-Led Penetration Testing (TLPT) (Articles
                  24-27).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="p-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Network className="h-4 w-4 text-teal-500" /> Third-Party Risk
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Direct oversight of critical ICT providers like cloud platforms (Articles 28-44).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="p-5">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-teal-500" /> Info Sharing
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Voluntary sharing of cyber threat intelligence among entities (Articles 45-49).
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="p-5">
                <h4 className="font-bold text-teal-600 dark:text-teal-400 mb-2">Scope</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  22,000+ banks, CASPs, insurance firms, and their tech vendors.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "testing-mandate",
      number: "3.0",
      title: "Article 24: The Testing Mandate",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            DORA Article 24 requires a "sound and comprehensive digital operational resilience
            testing programme." This is not an annual pentest event; it's a{" "}
            <strong>continuous capability</strong>.
          </p>
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-violet-500" /> Threat-Led Penetration Testing
              (TLPT)
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              For significant entities, Article 26 mandates TLPT at least every three years. These
              are red-team exercises led by external providers, supervised by the NCA, and designed
              to test the *actual* defensive response of the organization. If your security team has
              never defended against a live, intelligence-led attack, you are not DORA-ready.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "third-party-risk",
      number: "4.0",
      title: "Critical ICT Providers: The New Oversight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            DORA removes the "Cloud Blind Spot." Under Articles 28-44, financial entities are
            directly responsible for the entire chain of ICT sub-processors. You cannot "outsource"
            your resilience liability.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ESAs (European Supervisory Authorities) now have direct oversight powers over
            "critical ICT third-party service providers." This includes the power to request
            information, conduct on-site inspections, and issue fines of up to 1% of average daily
            turnover for non-compliance.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Register of Information
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Organizations must maintain a live, auditable register of all ICT contractual
                  arrangements, including sub-processors of critical functions.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Exit Strategies
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Contracts must include clear, tested exit strategies that allow for the migration
                  of functions without disruption.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "policy-vs-architecture",
      number: "5.0",
      title: "Policy vs. Architecture: The $10M Difference",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental shift DORA demands is the move from documenting what you *plan* to do,
            to proving what your system *does* automatically.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-left">
                  <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">DORA Pillar</th>
                  <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                    The "Policy" Approach
                  </th>
                  <th className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                    The "Resilient" Approach
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr className="border-b border-gray-100 dark:border-gray-900">
                  <td className="py-3 px-4 font-medium">Risk Management</td>
                  <td className="py-3 px-4 text-gray-600 italic">"We review risk annually."</td>
                  <td className="py-3 px-4 text-teal-600 font-bold">
                    Continuous, automated risk scoring.
                  </td>
                </tr>
                <tr className="border-b border-gray-100 dark:border-gray-900">
                  <td className="py-3 px-4 font-medium">Incident Reporting</td>
                  <td className="py-3 px-4 text-gray-600 italic">"Call the legal team."</td>
                  <td className="py-3 px-4 text-teal-600 font-bold">
                    Automated detection & classification.
                  </td>
                </tr>
                <tr className="border-b border-gray-100 dark:border-gray-900">
                  <td className="py-3 px-4 font-medium">Resilience Testing</td>
                  <td className="py-3 px-4 text-gray-600 italic">"We do a yearly pentest."</td>
                  <td className="py-3 px-4 text-teal-600 font-bold">
                    Continuous vulnerability management.
                  </td>
                </tr>
                <tr className="border-b border-gray-100 dark:border-gray-900">
                  <td className="py-3 px-4 font-medium">Third-Party Risk</td>
                  <td className="py-3 px-4 text-gray-600 italic">"We have a questionnaire."</td>
                  <td className="py-3 px-4 text-teal-600 font-bold">
                    Real-time posture monitoring.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: "case-study-failure",
      number: "6.0",
      title: "Case Study: The Cloud Failure Scenario",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Imagine a major outage in AWS eu-central-1. A Paper Shield organization has a "BCP
            Policy" that says they will fail over to Azure. But they've never tested the failover,
            the terraform scripts are 18 months old, and the database replication hasn't been
            verified.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">The DORA Failure</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Under DORA, this organization is not just "unlucky"; they are in{" "}
                <strong>regulatory default</strong>. DORA Article 11 requires that BCP/DR plans be
                tested "at least yearly" and that the testing include "the backup and restoration of
                ICT systems and data." If the failover fails, the policy was a lie.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-resilience",
      number: "7.0",
      title: "Solution: Continuous Resilience Monitoring",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            DORA compliance requires a "Continuous Resilience" architecture. Halogate's platform
            ensures that when examiners ask for evidence, you have cryptographically verifiable
            proof—not just plans.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Activity className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Real-time Incident Detection</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Automated classification and reporting of incidents based on DORA RTS thresholds.
                  No more 72-hour reporting scrambles.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Server className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Automated Asset Register</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  A live, cryptographically anchored register of all ICT assets and third-party
                  contracts, satisfying Article 28 requirements.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "implementation-roadmap",
      number: "8.0",
      title: "Implementation Roadmap: The Road to 2026",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The DORA clock is ticking. For organizations not yet fully aligned, the next 12 months
            are critical.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Q1: Gap Analysis</h5>
              <p className="text-xs text-gray-600">
                Audit existing ICT risk management against DORA Articles 5-16. Identify "Paper
                Shields" that lack technical enforcement.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Q2: Register Build-out</h5>
              <p className="text-xs text-gray-600">
                Map the entire supply chain. Identify all sub-processors for critical functions and
                build the Article 28 Information Register.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Q3: Resilience Testing</h5>
              <p className="text-xs text-gray-600">
                Execute the first DORA-style DR test. Prove that data can be restored and services
                failed over within established RTOs.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Q4: Regulatory Dry-Run</h5>
              <p className="text-xs text-gray-600">
                Simulate a major incident. Test the automated classification, internal reporting,
                and external notification workflows.
              </p>
            </div>
          </div>
          <Card className="bg-primary text-primary-foreground border-none mt-8">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Are You Resilient or Just "Lucky"?</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Move from binder-based compliance to architectural resilience. See how Halogate
                helps you meet the DORA standard and survive the next crisis.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="font-bold"
                    data-testid="button-request-demo"
                  >
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                    data-testid="button-verify-resilience"
                  >
                    Verify Resilience Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="DORA is Here: Resilience is Not a 'Policy,' It's an Architecture"
      subtitle="If your GRC is a binder on a shelf, you aren't resilient — you're lucky."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="20 min read"
      abstract="The Digital Operational Resilience Act (DORA) represents the most comprehensive shift in financial regulation in a decade, moving the focus from financial solvency to operational durability. DORA applies to over 22,000 entities across the EU, including banks, insurance firms, and Crypto-Asset Service Providers (CASPs). This whitepaper analyzes the five pillars of DORA and why traditional GRC 'policies' are insufficient to meet the technical resilience requirements of Regulation (EU) 2022/2554."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
