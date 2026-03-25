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
  Lock,
  Zap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Gavel,
  Building2,
  Eye,
  BadgeCheck,
  FileWarning,
  BarChart3,
  Users,
  Banknote,
  Search,
  Activity,
  Network,
  Scale
} from "lucide-react";

export default function InsightNextFTX() {
  useEffect(() => {
    const title = "Compliance Theater: A Post-Mortem Analysis of Regulatory Failure";
    const description = "Research analysis of how FTX, Celsius, BlockFi, and Voyager collapsed despite having 'compliance infrastructure.' Why current audits fail to detect custodial fraud.";
    const url = "https://halogate.io/insights/next-ftx-already-compliant";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('og:title', title);
    setMetaTag('og:description', description);
    setMetaTag('og:type', 'article');
    setMetaTag('og:url', url);
    setMetaTag('og:image', image);
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', title, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', image, false);
    setMetaTag('description', description, false);

    return () => { document.title = 'Halogate'; };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The High Cost of Compliance Theater", id: "executive-summary" },
    { number: "2.0", title: "Methodology: Analyzing the 2022 Collapse", id: "methodology" },
    { number: "3.0", title: "Case Studies: Four Collapses, Four 'Compliant' Firms", id: "case-studies" },
    { number: "4.0", title: "The Attestation Gap: What Audits Actually Verify", id: "attestation-gap" },
    { number: "5.0", title: "The Liability of Management Representation", id: "management-representation" },
    { number: "6.0", title: "Regulatory Failure: Why Licenses Aren't Passports", id: "regulatory-analysis" },
    { number: "7.0", title: "The Solution Framework: Cryptographic Proof of Reserves", id: "solution-framework" },
    { number: "8.0", title: "Conclusion: Moving Beyond the Spreadsheet", id: "conclusion" },
  ];

  const citations = [
    {
      title: "In re FTX Trading Ltd., Case No. 22-11068 (Bankr. D. Del.)",
      url: "https://restructuring.ra.kroll.com/FTX/",
      description: "FTX bankruptcy case docket and creditor claims.",
    },
    {
      title: "United States v. Samuel Bankman-Fried, 1:22-cr-00673 (S.D.N.Y.)",
      url: "https://www.justice.gov/usao-sdny/pr/united-states-attorney-announces-charges-against-ftx-founder-samuel-bankman-fried",
      description: "DOJ criminal indictment including wire fraud, securities fraud, and commingling of funds.",
    },
    {
      title: "John J. Ray III Declaration, FTX Bankruptcy (Nov. 17, 2022)",
      url: "https://pacer-documents.s3.amazonaws.com/180/696131/042020559376.pdf",
      description: "Restructuring CEO testimony: 'Never in my career have I seen such a complete failure of corporate controls.'",
    },
    {
      title: "SEC v. FTX Trading Ltd., Case No. 1:22-cv-10501 (S.D.N.Y.)",
      url: "https://www.sec.gov/litigation/complaints/2022/comp-pr2022-219.pdf",
      description: "SEC complaint alleging FTX defrauded investors of $1.8 billion.",
    },
    {
      title: "Armanino LLP Proof of Reserves Attestation for FTX.US (2022)",
      url: "https://web.archive.org/web/20221108170818/https://www.ftxpolicy.com/posts/proof-of-reserves",
      description: "Archived attestation report issued months before the FTX collapse.",
    },
    {
      title: "AICPA SOC 2 Type II Examination Standards (AT-C 105, AT-C 205)",
      url: "https://www.aicpa-cima.com/resources/article/soc-2-reporting-on-controls-at-a-service-organization",
      description: "Standards governing SOC 2 attestation procedures and their explicit limitations.",
    },
    {
      title: "MiCA Regulation (EU) 2023/1114",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description: "Markets in Crypto-Assets regulation requirements for CASP authorization and asset segregation.",
    },
  ];

  const sections = [
    {
      id: "executive-summary",
      number: "1.0",
      title: "The High Cost of Compliance Theater",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Between June and November 2022, the digital asset sector experienced a catastrophic failure of trust. Four major custodians—FTX, Celsius, Voyager, and BlockFi—filed for bankruptcy, resulting in combined customer losses exceeding $16 billion.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Paradox
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The next FTX is already 'compliant.' They have the licenses, they have the audits, and they have the investor backing. That is precisely why they are dangerous."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard industry response—"we need more regulation"—misses the point. These firms *were* regulated. They had state money transmitter licenses, offshore exchange authorizations, and Big Four auditing relationships. This paper explores why current compliance frameworks act as "theater" rather than "security," and why we must move from <strong>attestation</strong> to <strong>cryptographic proof</strong>.
          </p>
        </div>
      ),
    },
    {
      id: "methodology",
      number: "2.0",
      title: "Methodology: Analyzing the 2022 Collapse",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This analysis examines primary source documents from the four major digital asset custodian bankruptcies to identify patterns in compliance failure. Our methodology includes a review of:
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Search className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold text-sm">Court Docket Review</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Analysis of debtor declarations, creditor reports, and examiner findings (Case Nos. 22-11068, 22-10964, 22-10943, 22-19361).</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Gavel className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold text-sm">Regulatory Filing Audit</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Review of SEC enforcement actions, DOJ indictments, and state regulatory orders related to each entity.</p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "case-studies",
      number: "3.0",
      title: "Case Studies: Four Collapses, Four 'Compliant' Firms",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Public records indicate that each firm maintained extensive "Compliance Theater" at the time of failure.
          </p>
          <div className="space-y-4">
            <Card className="border-violet-500/20 bg-violet-500/5">
              <CardContent className="py-5">
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-2">FTX: The License Collector</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400"><strong>Infrastructure:</strong> Licensed in Bahamas, Japan, Cyprus, Australia, Gibraltar. Proof of Reserves attestation by Armanino LLP (2022). $1.8B Series B/C from Sequoia, SoftBank.</p>
                <p className="text-xs text-red-500 mt-2 font-bold">Failure: Asset commingling and complete lack of internal controls (Ray III Declaration).</p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-5">
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-2">Celsius: The Regulated Lender</h5>
                <p className="text-xs text-gray-600 dark:text-gray-400"><strong>Infrastructure:</strong> $750M Series B led by WestCap/CDPQ. State money transmitter licenses in 30+ states. Terms of Service reviewed by major law firms.</p>
                <p className="text-xs text-red-500 mt-2 font-bold">Failure: Undisclosed high-risk DeFi strategies and proprietary trading with customer deposits.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "attestation-gap",
      number: "4.0",
      title: "The Attestation Gap: What Audits Actually Verify",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The failure of audits (SOC 2, Proof of Reserves) in 2022 was not a "mistake" by auditors; it was a <strong>structural scope limitation</strong>.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2"><Eye className="h-4 w-4 text-amber-500" /> Control vs. Enforcement</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">SOC 2 tests if a control *exists* and is *documented*. It does not test if the CEO can (and does) bypass that control to move $8B in secret.</p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" /> Point-in-Time Sampling</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">Auditors sample ~25 transactions from a year. Fraud occurring in the 10,000 unsampled transactions remains undetected.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "management-representation",
      number: "5.0",
      title: "The Liability of Management Representation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The dirty secret of GRC is <strong>Management Representation</strong>. When an auditor cannot independently verify a data point (like whether an offshore affiliate has a hidden claim on assets), they ask management to sign a "Rep Letter."
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">The 'Rep Letter' Loophole</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In a system built on trust, a dishonest manager can simply lie to the auditor. The auditor is protected by the Rep Letter; the customer is left holding the bag. This is the definition of Compliance Theater.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "regulatory-analysis",
      number: "6.0",
      title: "Regulatory Failure: Why Licenses Aren't Passports",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators (OCC, SEC, MiCA) are currently focused on <strong>Authorization</strong>—who is allowed to play. They have neglected <strong>Supervision</strong>—how the game is played in real-time.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A license is a snapshot of readiness at the time of application. It does not prevent "Style Drift" or secret risk accumulation. The **MiCA Article 59** authorization process is rigorous, but it remains a "Binder-Based" exercise.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "7.0",
      title: "The Solution Framework: Cryptographic Proof of Reserves",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To end the cycle of collapse, we must replace <strong>attestation</strong> (humans checking papers) with <strong>proof</strong> (math checking keys).
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Network className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">On-Chain Asset Segregation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Every customer has a unique, cryptographically segregated sub-account. The custodian *physically cannot* commingle funds at the protocol level.</p>
              </div>
            </div>
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Activity className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Real-time Solvency Proof</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Continuous, zero-knowledge proofs that assets > liabilities. If the gap narrows by even $1, the alert is fired instantly—not in next year's audit.</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: Moving Beyond the Spreadsheet",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lessons of 2022 are clear: any system that relies on a human to "tell the truth" will eventually fail. The future of custodial safety lies in <strong>Protocol-Enforced Compliance</strong>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
            "We are building the tools to make the next FTX a mathematical impossibility," says Geoffrey Madu, CEO of Halogate.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Don't Trust. Verify.</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Stop relying on theater. Implement the cryptographic truth layer for your digital asset operations.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" className="font-bold" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 font-bold" data-testid="button-verify-truth">
                    Explore Truth Layer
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
      title="Compliance Theater: A Post-Mortem Analysis of Regulatory Failure in Digital Asset Custodians"
      subtitle="The next FTX is already 'compliant.' Current audits fail to detect the systemic risks that lead to collapse."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="20 min read"
      abstract="Between June and November 2022, four major digital asset custodians collapsed despite having extensive compliance infrastructure. This paper analyzes public bankruptcy filings, court documents, and attestation standards to identify the structural 'Attestation Gap.' We find that current models—designed for traditional institutions—are structurally inadequate for digital asset custody and propose a transition to cryptographic proof of reserves."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
