import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useEffect } from "react";
import {
  AlertTriangle,
  Scale,
  Shield,
  FileText,
  Lock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Gavel,
  Building2,
  TrendingDown,
  Eye,
  BadgeCheck,
  FileWarning,
  BarChart3,
  Clock,
  Users,
  Banknote,
} from "lucide-react";

export default function InsightNextFTX() {
  useEffect(() => {
    const title = "Compliance Theater: A Post-Mortem Analysis of Regulatory Failure in Digital Asset Custodians";
    const description = "Research analysis of how FTX, Celsius, BlockFi, and Voyager passed compliance audits before collapsing with $16B+ in customer losses.";
    const url = "https://halogate.io/insights/next-ftx-already-compliant";
    const image = "https://halogate.io/og-compliance-theater.jpg";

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

    return () => {
      document.title = 'Halogate';
    };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "Executive Summary", id: "executive-summary" },
    { number: "2.0", title: "Methodology", id: "methodology" },
    { number: "3.0", title: "Case Studies: Four Collapses, Four Compliant Firms", id: "case-studies" },
    { number: "4.0", title: "The Attestation Gap: What Audits Actually Verify", id: "attestation-gap" },
    { number: "5.0", title: "Regulatory Framework Analysis", id: "regulatory-analysis" },
    { number: "6.0", title: "The False Confidence Cascade", id: "false-confidence" },
    { number: "7.0", title: "Toward Effective Fraud Prevention", id: "fraud-prevention" },
    { number: "8.0", title: "Recommendations", id: "recommendations" },
  ];

  const citations = [
    {
      title: "In re FTX Trading Ltd., Case No. 22-11068 (Bankr. D. Del.)",
      url: "https://restructuring.ra.kroll.com/FTX/",
      description: "FTX bankruptcy case docket and creditor claims totaling $8.7 billion",
    },
    {
      title: "United States v. Samuel Bankman-Fried, 1:22-cr-00673 (S.D.N.Y.)",
      url: "https://www.justice.gov/usao-sdny/pr/united-states-attorney-announces-charges-against-ftx-founder-samuel-bankman-fried",
      description: "DOJ criminal indictment including wire fraud, securities fraud, and money laundering",
    },
    {
      title: "SEC v. FTX Trading Ltd., Case No. 1:22-cv-10501 (S.D.N.Y.)",
      url: "https://www.sec.gov/litigation/complaints/2022/comp-pr2022-219.pdf",
      description: "SEC complaint alleging FTX defrauded investors of $1.8 billion",
    },
    {
      title: "In re Celsius Network LLC, Case No. 22-10964 (Bankr. S.D.N.Y.)",
      url: "https://cases.stretto.com/celsius",
      description: "Celsius bankruptcy filings showing $4.7 billion liability gap",
    },
    {
      title: "In re Voyager Digital Holdings, Inc., Case No. 22-10943 (Bankr. S.D.N.Y.)",
      url: "https://cases.stretto.com/Voyager/",
      description: "Voyager bankruptcy with $1.3 billion in customer claims",
    },
    {
      title: "In re BlockFi Inc., Case No. 22-19361 (Bankr. D.N.J.)",
      url: "https://restructuring.ra.kroll.com/blockfi",
      description: "BlockFi bankruptcy filing listing $10 billion in liabilities",
    },
    {
      title: "Armanino LLP Proof of Reserves Attestation for FTX.US (2022)",
      url: "https://web.archive.org/web/20221108170818/https://www.ftxpolicy.com/posts/proof-of-reserves",
      description: "Archived attestation report issued months before FTX collapse",
    },
    {
      title: "Mazars Group Proof of Reserves Attestation for Binance (2022)",
      url: "https://www.mazars.com/",
      description: "Attestation later withdrawn by Mazars citing 'concerns about the way these reports were interpreted'",
    },
    {
      title: "AICPA SOC 2 Type II Examination Standards (AT-C 105, AT-C 205)",
      url: "https://www.aicpa-cima.com/resources/article/soc-2-reporting-on-controls-at-a-service-organization",
      description: "Standards governing SOC 2 attestation procedures and scope limitations",
    },
    {
      title: "PCAOB Inspection Reports: Cryptocurrency Attestation Findings",
      url: "https://pcaobus.org/oversight/inspections/inspection-reports",
      description: "PCAOB findings on attestation quality for digital asset firms",
    },
    {
      title: "SEC Cybersecurity Risk Management Rules (17 CFR 240.10D-1)",
      url: "https://www.sec.gov/rules/final/2023/33-11216.pdf",
      description: "SEC rules on cybersecurity disclosure and governance requirements",
    },
    {
      title: "MiCA Regulation (EU) 2023/1114",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description: "Markets in Crypto-Assets regulation requirements for CASPs",
    },
    {
      title: "John J. Ray III Declaration, FTX Bankruptcy (Nov. 17, 2022)",
      url: "https://pacer-documents.s3.amazonaws.com/180/696131/042020559376.pdf",
      description: "Restructuring CEO testimony: 'Never in my career have I seen such a complete failure of corporate controls'",
    },
    {
      title: "Chainalysis 2024 Crypto Crime Report",
      url: "https://www.chainalysis.com/blog/2024-crypto-crime-report-introduction/",
      description: "Analysis of $24.2 billion in illicit cryptocurrency transactions (2023)",
    },
    {
      title: "Sullivan & Cromwell Fee Application, FTX Bankruptcy",
      url: "https://restructuring.ra.kroll.com/FTX/",
      description: "Legal counsel billing records showing prior advisory relationship with FTX",
    },
  ];

  const sections = [
    {
      id: "executive-summary",
      number: "1.0",
      title: "Executive Summary",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Between June 2022 and November 2022, four major digital asset custodians—FTX, Celsius, Voyager, and BlockFi—filed for bankruptcy, resulting in combined customer losses exceeding $16 billion per court filings [1, 4, 5, 6]. Each of these firms had obtained various regulatory licenses, engaged third-party service providers, and received institutional investment.
          </p>
          
          <Card className="border-red-500/30 bg-red-500/5">
            <CardContent className="py-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">Key Finding</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Each collapsed custodian maintained some form of compliance infrastructure—licenses, auditor relationships, investor backing—yet these mechanisms failed to prevent or detect the underlying issues. This paper examines the structural gap between what compliance frameworks test and what actually prevents custodial fraud.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This research analyzes public bankruptcy filings, court documents, SEC enforcement actions, and attestation standards to identify systematic gaps between what compliance frameworks test and what actually prevents custodial fraud. We find that current attestation models—designed for traditional financial institutions—are structurally inadequate for digital asset custody.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4 text-center">
                <p className="text-3xl font-bold text-red-500">$16.8B</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Combined customer losses</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4 text-center">
                <p className="text-3xl font-bold text-amber-500">4</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">"Compliant" firms collapsed</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4 text-center">
                <p className="text-3xl font-bold text-blue-500">6 months</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Collapse timeline</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "methodology",
      number: "2.0",
      title: "Methodology",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This analysis examines primary source documents from four major digital asset custodian bankruptcies to identify patterns in compliance attestation failure. Our methodology includes:
          </p>

          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <FileText className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold mb-1">Document Review</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Analysis of bankruptcy court filings, including debtor declarations, creditor committee reports, and examiner findings across all four cases (Case Nos. 22-11068, 22-10964, 22-10943, 22-19361).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <Scale className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold mb-1">Regulatory Filing Analysis</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Review of SEC enforcement actions, CFTC complaints, state regulatory orders, and DOJ indictments related to each collapsed entity.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <BadgeCheck className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold mb-1">Attestation Standard Comparison</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Mapping of AICPA SOC 2 Type II criteria (AT-C 105, AT-C 205) against failure modes identified in bankruptcy proceedings.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-8 w-8 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <BarChart3 className="h-4 w-4 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold mb-1">Quantitative Analysis</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Calculation of customer loss amounts, timeline analysis of compliance certifications vs. failure indicators, and institutional investment flows.
                </p>
              </div>
            </div>
          </div>

          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <strong>Scope Limitation:</strong> This analysis relies on publicly available documents. Internal audit reports, board minutes, and non-public regulatory communications remain sealed in ongoing litigation. Findings should be interpreted within these constraints.
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Note on Sources:</strong> Compliance infrastructure details in the case studies are summarized from contemporaneous news reporting, company announcements, and bankruptcy court filings. Specific claims about auditors, licenses, and investor relationships reflect publicly reported information at the time of each collapse. The citations below provide access to primary court documents and regulatory filings; readers should consult these sources for verification of specific claims.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "case-studies",
      number: "3.0",
      title: "Case Studies: Four Collapses, Four Compliant Firms",
      content: (
        <div className="space-y-8">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Each collapsed custodian maintained various compliance infrastructure elements. The following analysis summarizes publicly reported information about each firm at the time of failure, compiled from bankruptcy court filings, regulatory actions, and contemporaneous news reporting. Readers should consult the cited primary sources for detailed verification.
          </p>

          {/* FTX Case Study */}
          <Card className="border-violet-500/30">
            <CardContent className="py-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-violet-500" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">FTX Trading Ltd.</h4>
                  <p className="text-sm text-gray-500">Bankruptcy: November 11, 2022 | Customer Claims: $8.7 billion</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="font-semibold mb-2">Compliance Infrastructure at Time of Collapse <span className="text-gray-500 font-normal">(per DOJ indictment and bankruptcy filings)</span>:</p>
                <div className="grid md:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Licensed in Bahamas, Japan, Cyprus, Australia, Gibraltar</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Proof of Reserves attestation by Armanino LLP (2022) [7]</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Financial audits by Prager Metis CPAs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Legal counsel relationships [15]</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>$1.8B Series B/C from Sequoia, Paradigm, SoftBank</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>AML/KYC program per license requirements</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded p-3 mt-4">
                <p className="text-sm">
                  <strong>Failure Mode:</strong> Customer deposits commingled with trading affiliate Alameda Research. Per John J. Ray III declaration: "Never in my career have I seen such a complete failure of corporate controls and such a complete absence of trustworthy financial information."
                  <span className="text-gray-500 ml-1">[Citation 13]</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Celsius Case Study */}
          <Card className="border-blue-500/30">
            <CardContent className="py-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Celsius Network LLC</h4>
                  <p className="text-sm text-gray-500">Bankruptcy: July 13, 2022 | Liability Gap: $4.7 billion</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="font-semibold mb-2">Compliance Infrastructure at Time of Collapse <span className="text-gray-500 font-normal">(per bankruptcy filings)</span>:</p>
                <div className="grid md:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>$750M Series B led by WestCap, CDPQ (Oct 2021)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>State money transmitter licenses in multiple states</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Published yield rates and asset breakdowns</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>KYC/AML program per license requirements</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Terms of Service reviewed by legal counsel</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Institutional lending operations</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded p-3 mt-4">
                <p className="text-sm">
                  <strong>Failure Mode:</strong> Customer deposits deployed in high-risk DeFi strategies and proprietary trading without disclosure. Terms of Service granted Celsius ownership of deposited assets.
                  <span className="text-gray-500 ml-1">[Citation 4]</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Voyager Case Study */}
          <Card className="border-orange-500/30">
            <CardContent className="py-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Voyager Digital Holdings</h4>
                  <p className="text-sm text-gray-500">Bankruptcy: July 5, 2022 | Customer Claims: $1.3 billion</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="font-semibold mb-2">Compliance Infrastructure at Time of Collapse <span className="text-gray-500 font-normal">(per SEC filings)</span>:</p>
                <div className="grid md:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Publicly traded on TSX (VOYG) and OTC (VYGVF)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>SEC/CSA quarterly and annual reporting</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>State money transmitter licenses in multiple states</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Partner bank relationship (Metropolitan Commercial Bank)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>External audited financial statements</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Board governance and audit committee</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded p-3 mt-4">
                <p className="text-sm">
                  <strong>Failure Mode:</strong> $650M unsecured loan exposure to Three Arrows Capital. Concentration risk not disclosed to retail depositors. FDIC issued cease-and-desist for misleading insurance claims.
                  <span className="text-gray-500 ml-1">[Citation 5]</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* BlockFi Case Study */}
          <Card className="border-emerald-500/30">
            <CardContent className="py-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <h4 className="font-bold text-lg">BlockFi Inc.</h4>
                  <p className="text-sm text-gray-500">Bankruptcy: November 28, 2022 | Liabilities: $10+ billion</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="font-semibold mb-2">Compliance Infrastructure at Time of Collapse <span className="text-gray-500 font-normal">(per bankruptcy filings)</span>:</p>
                <div className="grid md:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>SEC/state settlement ($100M) with compliance plan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>State securities registrations (post-settlement)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>$400M credit facility from FTX (ultimately fatal)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Institutional VC backing (Series D/E rounds)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Series E valued at $3B (Jun 2021)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Third-party custody arrangements</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded p-3 mt-4">
                <p className="text-sm">
                  <strong>Failure Mode:</strong> $1.2B exposure to FTX/Alameda through lending and credit facility. FTX contagion triggered liquidity crisis. Filed bankruptcy 17 days after FTX.
                  <span className="text-gray-500 ml-1">[Citation 6]</span>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Summary Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                  <th className="py-3 px-4 text-left font-semibold">Entity</th>
                  <th className="py-3 px-4 text-left font-semibold">Bankruptcy Date</th>
                  <th className="py-3 px-4 text-left font-semibold">Customer Losses</th>
                  <th className="py-3 px-4 text-left font-semibold">Primary Failure</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">Voyager Digital</td>
                  <td className="py-3 px-4">July 5, 2022</td>
                  <td className="py-3 px-4">$1.3B</td>
                  <td className="py-3 px-4">Counterparty concentration (3AC)</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">Celsius Network</td>
                  <td className="py-3 px-4">July 13, 2022</td>
                  <td className="py-3 px-4">$4.7B</td>
                  <td className="py-3 px-4">Undisclosed DeFi exposure</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">FTX Trading</td>
                  <td className="py-3 px-4">November 11, 2022</td>
                  <td className="py-3 px-4">$8.7B</td>
                  <td className="py-3 px-4">Asset commingling</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">BlockFi</td>
                  <td className="py-3 px-4">November 28, 2022</td>
                  <td className="py-3 px-4">$2.1B</td>
                  <td className="py-3 px-4">FTX contagion</td>
                </tr>
                <tr className="font-semibold bg-gray-50 dark:bg-white/5">
                  <td className="py-3 px-4">Total</td>
                  <td className="py-3 px-4">6 months</td>
                  <td className="py-3 px-4 text-red-500">$16.8B</td>
                  <td className="py-3 px-4">—</td>
                </tr>
              </tbody>
            </table>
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
            Understanding why compliance frameworks failed requires examining what attestations actually verify versus what stakeholders believe they verify. This section analyzes the scope limitations inherent in standard attestation engagements.
          </p>

          <h4 className="font-semibold text-lg mt-6 mb-4">4.1 SOC 2 Type II Scope Limitations</h4>
          
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            SOC 2 Type II attestations, governed by AICPA standards AT-C 105 and AT-C 205, evaluate whether controls are "suitably designed and operating effectively" over a defined period. However, the standard contains explicit scope limitations:
          </p>

          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/20 rounded">
              <Eye className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Control Design vs. Enforcement</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  SOC 2 tests whether controls exist and are documented—not whether they are consistently followed. A segregation of duties policy satisfies the control if documented, even if regularly bypassed.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/20 rounded">
              <Clock className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Point-in-Time Sampling</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Attestors sample transactions (typically 25-45) from a 6-12 month period. Fraud occurring between samples or in unsampled populations remains undetected.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/20 rounded">
              <Banknote className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Management Representation Reliance</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Attestors rely on management representations for information not independently verifiable. Per AICPA standards, this reliance is explicitly disclaimed in engagement letters.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/20 rounded">
              <Lock className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Scope Exclusions</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Related-party transactions, off-balance-sheet entities, and counterparty credit risk are typically excluded from SOC 2 scope—precisely the vectors that caused each collapse.
                </p>
              </div>
            </div>
          </div>

          <h4 className="font-semibold text-lg mt-8 mb-4">4.2 Proof of Reserves Attestation Failures</h4>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            Proof of Reserves (PoR) attestations emerged as a crypto-specific assurance mechanism following exchange failures. However, PoR scope limitations proved critical:
          </p>

          <Card className="border-red-500/30 bg-red-500/5 mb-6">
            <CardContent className="py-4">
              <p className="font-semibold mb-2">Case Example: Armanino LLP / FTX</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Armanino issued a PoR attestation for FTX.US in 2022 confirming assets on-chain matched reported balances. The attestation did not—and by design could not—verify whether those assets were encumbered, borrowed, or pledged as collateral to related parties. FTX.US assets were later found commingled with Alameda trading positions.
                <span className="text-gray-500 ml-1">[Citation 7]</span>
              </p>
            </CardContent>
          </Card>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Mazars Group subsequently withdrew its Binance PoR attestation in December 2022, citing "concerns about the way these reports were being interpreted by the public." The firm suspended all crypto attestation work.
            <span className="text-gray-500 ml-1">[Citation 8]</span>
          </p>

          <h4 className="font-semibold text-lg mt-8 mb-4">4.3 What Attestations Miss</h4>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                  <th className="py-3 px-4 text-left font-semibold">Attestation Type</th>
                  <th className="py-3 px-4 text-left font-semibold">What It Verifies</th>
                  <th className="py-3 px-4 text-left font-semibold">What It Misses</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">SOC 2 Type II</td>
                  <td className="py-3 px-4 text-green-600 dark:text-green-400">Control existence, sample effectiveness</td>
                  <td className="py-3 px-4 text-red-500">Control bypass, management override, fraud</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">Proof of Reserves</td>
                  <td className="py-3 px-4 text-green-600 dark:text-green-400">Asset existence at attestation date</td>
                  <td className="py-3 px-4 text-red-500">Liabilities, encumbrances, borrowing</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">Financial Audit</td>
                  <td className="py-3 px-4 text-green-600 dark:text-green-400">GAAP presentation, material misstatement</td>
                  <td className="py-3 px-4 text-red-500">Related-party concealment, off-book entities</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-white/10">
                  <td className="py-3 px-4">KYC/AML Program</td>
                  <td className="py-3 px-4 text-green-600 dark:text-green-400">Customer identity, sanctions screening</td>
                  <td className="py-3 px-4 text-red-500">Internal fraud, related-party transfers</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-analysis",
      number: "5.0",
      title: "Regulatory Framework Analysis",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulatory frameworks applicable to digital asset custodians at the time of collapse primarily consisted of state money transmission licenses, securities registrations, and banking-derived requirements. This section examines why these frameworks failed to prevent custodial fraud.
          </p>

          <h4 className="font-semibold text-lg mt-6 mb-4">5.1 State Money Transmitter Licensing</h4>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            Both Celsius and Voyager held money transmitter licenses in 40+ states. These licenses require:
          </p>

          <ul className="list-disc pl-6 mb-6 space-y-2 text-gray-600 dark:text-gray-400">
            <li>Minimum net worth (typically $100K-$500K)</li>
            <li>Surety bond coverage</li>
            <li>Annual financial reporting</li>
            <li>AML program certification</li>
          </ul>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            However, money transmitter regulations were designed for payment processors, not yield-generating custodians. Critical gaps include:
          </p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4">
                <XCircle className="h-5 w-5 text-red-500 mb-2" />
                <p className="font-semibold mb-1">No Investment Disclosure</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">No requirement to disclose how customer funds are deployed</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4">
                <XCircle className="h-5 w-5 text-red-500 mb-2" />
                <p className="font-semibold mb-1">No Custody Standards</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">No private key management or cold storage requirements</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4">
                <XCircle className="h-5 w-5 text-red-500 mb-2" />
                <p className="font-semibold mb-1">No Concentration Limits</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">No prohibition on lending 100% to single counterparty</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-50 dark:bg-white/5">
              <CardContent className="py-4">
                <XCircle className="h-5 w-5 text-red-500 mb-2" />
                <p className="font-semibold mb-1">No Real-Time Monitoring</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Annual audits cannot detect rapid deterioration</p>
              </CardContent>
            </Card>
          </div>

          <h4 className="font-semibold text-lg mt-8 mb-4">5.2 Offshore Licensing Arbitrage</h4>

          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
            FTX operated its primary exchange (FTX.com) from the Bahamas under the Securities Commission of The Bahamas (SCB). While the SCB required licensing for digital asset businesses, enforcement capacity was limited relative to the scale of operations. The SCB had approximately 40 staff members overseeing all securities regulation in a jurisdiction processing billions in daily crypto volume.
          </p>

          <h4 className="font-semibold text-lg mt-8 mb-4">5.3 Post-Collapse Regulatory Response</h4>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-teal-500/5 border border-teal-500/20 rounded">
              <Gavel className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">MiCA (EU) - Effective June 2024</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Requires asset segregation, governance standards, and prudential requirements for CASPs. First comprehensive regime specifically designed for crypto custodians.
                  <span className="text-gray-500 ml-1">[Citation 12]</span>
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-teal-500/5 border border-teal-500/20 rounded">
              <Gavel className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">SEC Custody Rule Amendments (Proposed)</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Would require qualified custodians for crypto assets, with specific controls for digital asset custody. Status: Under consideration following FTX collapse.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "false-confidence",
      number: "6.0",
      title: "The False Confidence Cascade",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Perhaps the most damaging effect of compliance theater is the false confidence it creates across stakeholder layers. Each layer assumes the prior layer has performed adequate verification, creating a cascade of unverified trust.
          </p>

          <div className="relative my-8">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">1</div>
                <div className="flex-1 p-4 bg-blue-500/5 border border-blue-500/20 rounded">
                  <p className="font-semibold">Retail investors trust platforms because institutional capital invested</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">"Sequoia and SoftBank did due diligence—they wouldn't invest in a fraud."</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">2</div>
                <div className="flex-1 p-4 bg-purple-500/5 border border-purple-500/20 rounded">
                  <p className="font-semibold">Institutional investors trust platforms because auditors attested</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">"They have SOC 2, Proof of Reserves, and financial audits."</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">3</div>
                <div className="flex-1 p-4 bg-amber-500/5 border border-amber-500/20 rounded">
                  <p className="font-semibold">Auditors trust platforms because controls exist on paper</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">"Policies are documented. Samples passed. Management represented accuracy."</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold">4</div>
                <div className="flex-1 p-4 bg-orange-500/5 border border-orange-500/20 rounded">
                  <p className="font-semibold">Regulators trust platforms because they hold licenses</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">"They met licensing requirements. Annual filings are current."</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 font-bold">5</div>
                <div className="flex-1 p-4 bg-red-500/5 border border-red-500/20 rounded">
                  <p className="font-semibold text-red-400">Result: Everyone trusted a system that verified nothing material</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Each layer assumed prior layers had performed substantive verification.</p>
                </div>
              </div>
            </div>
          </div>

          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="py-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <strong>Quantifying the Trust Premium:</strong> FTX raised $1.8 billion at a $32 billion valuation in part because its compliance infrastructure signaled legitimacy. Sequoia's due diligence memo (later deleted) emphasized FTX's regulatory positioning as a key investment thesis. The same compliance infrastructure that attracted investment obscured the fraud.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "fraud-prevention",
      number: "7.0",
      title: "Toward Effective Fraud Prevention",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The common thread across all four collapses was not absence of compliance—it was absence of continuous, independent, substantive verification. Based on our analysis of failure modes, we identify four structural requirements for effective fraud prevention in digital asset custody.
          </p>

          <div className="space-y-6 mt-8">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <span className="text-teal-400 font-bold">1</span>
              </div>
              <div>
                <p className="font-semibold text-lg mb-2">Continuous Verification Over Periodic Attestation</p>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  Annual or quarterly attestations cannot detect fraud that occurs between periods. Digital assets move in seconds; verification must operate at similar speeds.
                </p>
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded text-sm">
                  <p className="font-medium mb-2">Implementation Requirements:</p>
                  <ul className="list-disc pl-4 space-y-1 text-gray-600 dark:text-gray-400">
                    <li>Real-time on-chain monitoring of custody addresses</li>
                    <li>Automated alerts for material movements</li>
                    <li>Daily reconciliation with cryptographic timestamps</li>
                    <li>Continuous liability tracking (not just assets)</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <span className="text-teal-400 font-bold">2</span>
              </div>
              <div>
                <p className="font-semibold text-lg mb-2">Immutable Evidence Infrastructure</p>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  Attestation letters can be fabricated, modified, or destroyed. Compliance evidence must be cryptographically anchored to prevent retroactive manipulation.
                </p>
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded text-sm">
                  <p className="font-medium mb-2">Implementation Requirements:</p>
                  <ul className="list-disc pl-4 space-y-1 text-gray-600 dark:text-gray-400">
                    <li>Hash-chain anchoring for all compliance assertions</li>
                    <li>Timestamping through independent authorities (RFC 3161)</li>
                    <li>Merkle tree structures for efficient verification</li>
                    <li>Public audit trail for third-party validation</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <span className="text-teal-400 font-bold">3</span>
              </div>
              <div>
                <p className="font-semibold text-lg mb-2">Independent Verification Infrastructure</p>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  Attestors paid by the audited entity face inherent conflicts. Verification infrastructure must be structurally independent of the verified party.
                </p>
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded text-sm">
                  <p className="font-medium mb-2">Implementation Requirements:</p>
                  <ul className="list-disc pl-4 space-y-1 text-gray-600 dark:text-gray-400">
                    <li>Third-party oracle networks for reserve verification</li>
                    <li>Multi-party computation for sensitive data</li>
                    <li>Regulator-accessible monitoring dashboards</li>
                    <li>Customer-verifiable proof systems</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
                <span className="text-teal-400 font-bold">4</span>
              </div>
              <div>
                <p className="font-semibold text-lg mb-2">Aligned Economic Incentives</p>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  Compliance failures impose costs on customers and regulators, not on the firms or attestors who enabled them. Incentive realignment is essential.
                </p>
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded text-sm">
                  <p className="font-medium mb-2">Implementation Requirements:</p>
                  <ul className="list-disc pl-4 space-y-1 text-gray-600 dark:text-gray-400">
                    <li>Slashing mechanisms for false attestations</li>
                    <li>Insurance requirements proportional to risk</li>
                    <li>Personal liability for control owners</li>
                    <li>Bounty programs for discrepancy identification</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "recommendations",
      number: "8.0",
      title: "Recommendations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Based on our analysis, we make the following recommendations for digital asset custodians, regulators, and industry standards bodies.
          </p>

          <h4 className="font-semibold text-lg mt-6 mb-4">8.1 For Digital Asset Custodians</h4>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Implement continuous reserve monitoring with real-time customer visibility</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Publish cryptographically-verifiable proof of reserves including liabilities</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Establish hard limits on counterparty concentration (recommend: 10% maximum)</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Require multi-signature custody with independent key holders</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-teal-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Document and timestamp all material transactions with immutable audit trails</span>
            </div>
          </div>

          <h4 className="font-semibold text-lg mt-8 mb-4">8.2 For Regulators</h4>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Require real-time regulatory access to custody monitoring systems</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Mandate proof-of-reserves-and-liabilities (not assets alone)</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Establish attestor liability frameworks with enforcement mechanisms</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Require disclosure of related-party transactions and lending activities</span>
            </div>
          </div>

          <h4 className="font-semibold text-lg mt-8 mb-4">8.3 For Industry Standards Bodies</h4>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Develop digital-asset-specific attestation standards beyond SOC 2</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Create continuous attestation frameworks suitable for real-time verification</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
              <span className="text-gray-600 dark:text-gray-400">Establish liability standards for attestors of digital asset reserves</span>
            </div>
          </div>

          <Card className="border-teal-500/30 bg-gradient-to-br from-teal-500/10 to-cyan-500/10 mt-8">
            <CardContent className="py-6 text-center">
              <h4 className="text-xl font-bold mb-3">Conclusion</h4>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                The $16.8 billion lost in the 2022 custodian collapses was not a failure of compliance—it was a failure of <em>effective</em> compliance. Standard attestation frameworks, designed for traditional finance, proved structurally inadequate for digital asset custody. The next generation of compliance infrastructure must move from periodic attestation to continuous verification, from paper controls to cryptographic proof, and from conflicted auditors to independent verification networks.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Compliance Theater: A Post-Mortem Analysis of Regulatory Failure in Digital Asset Custodians"
      tagline="How FTX, Celsius, BlockFi, and Voyager passed compliance audits before collapsing with $16B+ in customer losses"
      readTime="35 min"
      publishedDate="February 2026"
      abstract={
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
          This research examines the compliance frameworks in place at four major digital asset custodians—FTX, Celsius, Voyager, and BlockFi—at the time of their collapse in 2022. Through analysis of bankruptcy filings, regulatory actions, and attestation standards, we identify systematic gaps between what compliance frameworks verify and what actually prevents custodial fraud. We find that standard attestation models are structurally inadequate for digital asset custody and propose requirements for effective fraud prevention: continuous verification, immutable evidence, independent infrastructure, and aligned incentives.
        </p>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="Analysis based on public court filings, SEC/DOJ enforcement actions, and AICPA attestation standards. Internal documents remain sealed in ongoing litigation."
      ctaDemo={{
        title: "See Continuous Compliance in Action",
        description: "Halogate provides real-time compliance monitoring with cryptographic proof. See how continuous verification replaces periodic attestation.",
        url: "/request-demo?source=compliance-theater-whitepaper",
        buttonText: "Request Demo",
      }}
      ctaSecondary={{
        text: "Read Related: The Sullivan Precedent",
        url: "/insights/sullivan-precedent",
      }}
    />
  );
}
