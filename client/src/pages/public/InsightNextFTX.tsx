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
  Scale,
  TrendingUp,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightNextFTX() {
  useEffect(() => {
    const title =
      "Systemic Risk Frameworks: A Post-Mortem Analysis of Custodial Failures in Digital Asset Markets";
    const description =
      "A research-oriented analysis of the 2022 digital asset collapse, examining the failure of traditional GRC models and the requirement for protocol-enforced compliance.";
    const url = "https://halogate.io/insights/next-ftx-already-compliant";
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
    {
      number: "1.0",
      title: "Introduction: The Paradox of Regulated Collapse",
      id: "regulated-collapse",
    },
    {
      number: "2.0",
      title: "The 2022 Liquidity Crisis: A Sequential Analysis",
      id: "liquidity-crisis",
    },
    {
      number: "3.0",
      title: "FTC and SEC vs. FTX: The Enforcement Reality",
      id: "enforcement-reality",
    },
    {
      number: "4.0",
      title: "The Structural Limits of SOC 2 and Traditional Audits",
      id: "audit-limits",
    },
    {
      number: "5.0",
      title: "Management Representation vs. Independent Verification",
      id: "management-representation",
    },
    { number: "6.0", title: "MiCA Article 59: The European Supervisory Model", id: "mica-model" },
    {
      number: "7.0",
      title: "Asset Segregation: Legal vs. Protocol Implementation",
      id: "asset-segregation",
    },
    {
      number: "8.0",
      title: "Proof of Reserves (PoR): Evolution of Methodology",
      id: "por-evolution",
    },
    {
      number: "9.0",
      title: "Real-Time Solvency Monitoring: Technical Requirements",
      id: "solvency-monitoring",
    },
    { number: "10.0", title: "Protocol-Enforced Compliance: The Path Forward", id: "path-forward" },
    {
      number: "11.0",
      title: "Conclusion: From Human Trust to Mathematical Truth",
      id: "conclusion",
    },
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
      description:
        "DOJ criminal indictment including wire fraud, securities fraud, and commingling of funds.",
    },
    {
      title: "John J. Ray III Declaration, FTX Bankruptcy (Nov. 17, 2022)",
      url: "https://pacer-documents.s3.amazonaws.com/180/696131/042020559376.pdf",
      description:
        "Restructuring CEO testimony: 'Never in my career have I seen such a complete failure of corporate controls.'",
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
      description:
        "Standards governing SOC 2 attestation procedures and their explicit limitations.",
    },
    {
      title: "MiCA Regulation (EU) 2023/1114",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description:
        "Markets in Crypto-Assets regulation requirements for CASP authorization and asset segregation.",
    },
  ];

  const sections = [
    {
      id: "regulated-collapse",
      number: "1.0",
      title: "Introduction: The Paradox of Regulated Collapse",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The collapse of major digital asset custodians in 2022—including FTX, Celsius, Voyager,
            and BlockFi—presented a fundamental paradox for global regulators. Many of these
            entities operated under multiple national licenses, maintained relationships with
            top-tier audit firms, and successfully completed periodic SOC 2 examinations.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This research examines the "Attestation Gap"—the space between formal GRC readiness and
            operational reality. We find that traditional audit and licensing models, designed for
            the transparency of legacy banking, are structurally inadequate for the high-velocity,
            offshore-friendly world of digital asset custody. The failure was not a lack of
            regulation, but a failure of the *supervisory model* to detect hidden risks in
            real-time.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> The Supervisory Failure
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                A license is a snapshot of readiness; it is not a continuous verification of
                solvency. In 2022, regulators and auditors were inspecting the "binders" while the
                "bits" were being commingled in secret.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "liquidity-crisis",
      number: "2.0",
      title: "The 2022 Liquidity Crisis: A Sequential Analysis",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The sequential collapse of these firms followed a predictable pattern: 1) Excessive
            leverage in proprietary trading, 2) Undisclosed asset commingling between custodial and
            trading arms, 3) A sharp decline in asset prices, and 4) A "run on the bank" as
            customers attempted to withdraw funds that were no longer liquid.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-teal-500" /> Systemic Contagion
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Interconnected lending relationships</li>
                  <li>• Lack of transparent collateralization</li>
                  <li>• Re-hypothecation of customer assets</li>
                  <li>• Proprietary token 'valuation' traps</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Observed Failures
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Complete lack of internal cash management</li>
                  <li>• Bypassing of multi-sig custodial protocols</li>
                  <li>• False reporting to investors and regulators</li>
                  <li>• Undisclosed offshore affiliate claims</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "enforcement-reality",
      number: "3.0",
      title: "FTC and SEC vs. FTX: The Enforcement Reality",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The DOJ's indictment in *United States v. Samuel Bankman-Fried* and the SEC's subsequent
            complaint detailed a "massive, years-long fraud" that involved the diversion of customer
            funds to Alameda Research for trading and venture investments.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Critically, the enforcement actions focused on the *misrepresentation* of the custodial
            relationship. FTX claimed to be a "neutral venue" while acting as a "secret funder" for
            its sister firm. This serves as a warning for current custodians: the legal
            classification of an asset (custodial vs. proprietary) is only as good as the technical
            segregation that enforces it.
          </p>
        </div>
      ),
    },
    {
      id: "audit-limits",
      number: "4.0",
      title: "The Structural Limits of SOC 2 and Traditional Audits",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            SOC 2 Type II examinations are designed to test the *existence* and *operational
            effectiveness* of internal controls. However, they are point-in-time exercises based on
            statistical sampling. If a CEO can bypass a control—as John J. Ray III alleged occurred
            at FTX—the audit remains technically "clean" despite the systemic risk.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Eye className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The Sampling Blind Spot</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Traditional auditors sample a fraction of a year's transactions. In the digital
                asset world, where billions can be moved in a single second, sampling is an
                inadequate tool for detecting fraud.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "management-representation",
      number: "5.0",
      title: "Management Representation vs. Independent Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most GRC frameworks rely on "Management Representation Letters," where executives affirm
            the accuracy of the data provided to auditors. In the 2022 collapses, these letters were
            used to mask massive off-balance-sheet liabilities and inter-company loans.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The path forward requires a transition from "Representative Governance" to "Verifiable
            Governance," where the auditor's data is pulled directly from the source (the ledger)
            rather than being filtered through a management dashboard.
          </p>
        </div>
      ),
    },
    {
      id: "mica-model",
      number: "6.0",
      title: "MiCA Article 59: The European Supervisory Model",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EU's Markets in Crypto-Assets (MiCA) regulation introduces a more hands-on
            supervisory model in Article 59. It requires CASPs to have robust governance
            arrangements, including clear lines of responsibility and effective risk-assessment
            procedures.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While MiCA is a major step forward, its effectiveness will depend on the NCA's (National
            Competent Authority) ability to perform *continuous* supervision rather than periodic
            authorization reviews. The requirement for asset segregation (Article 70) must be
            supported by technical verification of on-chain balances.
          </p>
        </div>
      ),
    },
    {
      id: "asset-segregation",
      number: "7.0",
      title: "Asset Segregation: Legal vs. Protocol Implementation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            True asset segregation is not a clause in a Terms of Service; it is a configuration of
            the protocol. Legal segregation provides a claim in bankruptcy; protocol-level
            segregation prevents the bankruptcy from occurring.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <Scale className="h-4 w-4 text-teal-500" /> Legal Segregation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Defines customer assets as held in trust. Provides protection for creditors but
                  does nothing to stop a manager from commingling funds in a hot wallet.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-500" /> Protocol Segregation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Uses unique on-chain addresses for every customer. The custodian physically cannot
                  move funds without a verifiable, cryptographically signed request from the owner.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "por-evolution",
      number: "8.0",
      title: "Proof of Reserves (PoR): Evolution of Methodology",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Proof of Reserves (PoR) emerged as the industry's response to the FTX collapse. Early
            PoR attempts were flawed because they only showed assets, not liabilities. A modern PoR
            must include a Merkle Tree proof of the *entire* liability pool.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The next evolution is "Solvency Proof," which uses Zero-Knowledge Proofs (ZKPs) to prove
            that Assets &gt; Liabilities without revealing the individual balances or the total size
            of the exchange's books.
          </p>
        </div>
      ),
    },
    {
      id: "solvency-monitoring",
      number: "9.0",
      title: "Real-Time Solvency Monitoring: Technical Requirements",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A compliant 2026 custodian must move to real-time solvency monitoring. This requires a
            technical stack capable of: 1) Continuous indexing of on-chain assets, 2) Real-time
            tracking of off-chain liabilities, and 3) An automated alert system that triggers if the
            solvency ratio drops below a predefined threshold (e.g., 105%).
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Activity className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The Solvency Dashboard</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Regulators of the future will not ask for a report; they will subscribe to a
                real-time, ZK-proven feed of the custodian's solvency status.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "path-forward",
      number: "10.0",
      title: "Protocol-Enforced Compliance: The Path Forward",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ultimate solution is "Protocol-Enforced Compliance." This means that the rules of
            the license (e.g., "no commingling," "maximum 10:1 leverage") are coded directly into
            the smart contracts or the multi-sig signing policies.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If a custodian attempts to take an action that violates their regulatory mandate, the
            protocol itself rejects the transaction. This moves the regulator from an "auditor" to
            an "observer of the code."
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: From Human Trust to Mathematical Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The collapses of 2022 proved that human-centered trust is a systemic risk. The next
            major failure will not be prevented by more paper; it will be prevented by more math.
            The transition to a "Truth Layer" for digital asset custody is the only way to restore
            the systemic confidence required for global adoption.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the real-time witnessing and solvency proofing required to turn
            "Compliance Theater" into "Cryptographic Reality." Don't trust the representative;
            verify the reserve.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Eliminate Custodial Counterparty Risk</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Implement real-time solvency proofing and protocol-enforced asset segregation today.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Explore Truth Layer</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Systemic Risk Frameworks: A Post-Mortem of Custodial Failures"
      tagline="A research-oriented analysis of the 2022 digital asset collapse and the requirement for protocol-enforced compliance."
      readTime="20 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The 2022 digital asset liquidity crisis resulted in the collapse of four major custodians
          despite their extensive regulatory licenses and top-tier audit relationships. This paper
          performs a post-mortem analysis of the "Attestation Gap," demonstrating how traditional
          GRC models fail to detect off-chain liabilities and custodial commingling. We propose a
          new framework for "Protocol-Enforced Compliance" and real-time solvency proofing as the
          only viable supervisory model for the digital asset era.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on a review of bankruptcy filings from FTX, Celsius, Voyager, and BlockFi, as well as SEC and DOJ enforcement complaints and AICPA SOC 2 examination standards."
    />
  );
}
