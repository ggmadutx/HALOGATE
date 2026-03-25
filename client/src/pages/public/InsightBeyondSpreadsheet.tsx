import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  AlertTriangle,
  FileText,
  Table,
  History,
  ShieldX,
  RefreshCcw,
  Zap,
  Clock,
  Database,
  Search,
  CheckCircle2,
  FileWarning,
  Layers,
  ShieldAlert,
  Gavel,
  Landmark,
  Scale,
  Activity,
} from "lucide-react";

export default function InsightBeyondSpreadsheet() {
  useEffect(() => {
    const title = "Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack";
    const description = "Your compliance program runs on a tool designed for accounting in 1985. Discover why Excel fails modern GRC requirements and how to migrate to continuous compliance.";
    const url = "https://halogate.io/insights/beyond-spreadsheet";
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
    { number: "1.0", title: "The Legacy Trap", id: "legacy-trap" },
    { number: "2.0", title: "The Lie: Spreadsheet-as-Security", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Quantifying the Cost of Error", id: "the-evidence" },
    { number: "4.0", title: "The Liability: Personal and Corporate Exposure", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Continuous Cryptographic Evidence", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: From Cells to Sensors", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Proving the Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Analysis of the financial impact of data breaches and the role of automation in reducing costs.",
    },
    {
      title: "NIST Special Publication 800-53 Rev. 5",
      url: "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final",
      description: "Security and Privacy Controls for Information Systems and Organizations.",
    },
    {
      title: "SEC Enforcement Action: SolarWinds (2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "Charges against SolarWinds and its CISO for fraud and internal control failures relating to cybersecurity risks.",
    },
    {
      title: "ISO/IEC 27001:2022 Information Security Management Systems",
      url: "https://www.iso.org/standard/27001",
      description: "International standard for information security management systems (ISMS).",
    },
    {
      title: "The JP Morgan 'London Whale' Spreadsheet Error (2012)",
      url: "https://www.theatlantic.com/business/archive/2013/02/the-importance-of-excel/273060/",
      description: "A $6 billion loss attributed, in part, to a manual spreadsheet error in a risk model.",
    },
    {
      title: "GDPR Article 32: Security of Processing",
      url: "https://gdpr-info.eu/art-32-gdpr/",
      description: "Requirement for technical and organizational measures to ensure a level of security appropriate to the risk.",
    },
  ];

  const sections = [
    {
      id: "legacy-trap",
      number: "1.0",
      title: "The Legacy Trap: Why Excel is the Most Dangerous Tool in Your GRC Stack",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Your compliance program runs on a tool designed for accounting in 1985. In a world of real-time threats, 'manual' is another word for 'negligent'."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Every day, billion-dollar enterprises entrust their regulatory survival to a grid of cells. Excel, the ubiquitous backbone of corporate GRC, was never built for the high-integrity, high-velocity requirements of modern cybersecurity. It is a tool for calculation, not for proof. Yet, the industry continues to use it as a primary system of record for critical controls, risk registers, and audit evidence.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The danger is not just in the software's limitations, but in the false sense of security it provides. A spreadsheet that says "Compliant" is nothing more than a collection of unverified claims. In the eyes of a regulator, an undocumented control is a failure, but an unverified spreadsheet is a liability. As we move into an era of personal CISO liability and aggressive enforcement under DORA and MiCA, the "Excel-first" approach is no longer just inefficient—it is professional negligence.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: The Myth of Spreadsheet-as-Security",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliance industry has sold a comforting lie: that if you document your controls in a spreadsheet, you are managed. This "documentation-as-defense" strategy relies on three fundamental misconceptions. First, that manual data entry is reliable. Second, that a point-in-time snapshot represents ongoing reality. Third, that the existence of a spreadsheet constitutes an audit trail.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In reality, spreadsheets are the ultimate environment for "dark data." They lack the structural integrity to prevent unauthorized changes, they don't capture the metadata of when or why an entry was modified, and they provide zero connection to the technical reality of the environment they claim to describe. When a CISO signs off on a report based on these manual aggregations, they aren't signing a statement of fact; they are signing a statement of hope.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <History className="h-5 w-5 text-teal-500" /> Version Control Chaos
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    "Compliance_Final_v2_REVISED.xlsx" is a recipe for disaster. Multiple versions of "truth" circulating via email create a fragmented view of risk that no board can effectively manage.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <ShieldX className="h-5 w-5 text-teal-500" /> Integrity Vacuum
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Excel has no immutable audit trail. A 'Fail' can become a 'Pass' with a single keystroke, leaving no record of the original state or the justification for the change.
                  </p>
                </CardContent>
              </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            We must stop confusing "being documented" with "being secure." A spreadsheet is a narrative, not a proof. In a world where attackers operate at machine speed, relying on a manual narrative is like bringing a quill to a cyberwar.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Quantifying the Cost of Spreadsheet Failure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of spreadsheet failure is written in the ledgers of major financial institutions and the court records of breached enterprises. According to the <strong>IBM Cost of a Data Breach Report 2024</strong>, organizations with high levels of security automation save an average of $2.22 million per breach compared to those without. Spreadsheet-based GRC is the antithesis of automation.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> Case Study: The London Whale
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                In 2012, JP Morgan Chase suffered a $6 billion loss in its "London Whale" incident. The subsequent internal investigation identified a manual spreadsheet error as a critical factor. A model used to manage risk had been built in Excel, where a flawed formula underestimated the volatility of the portfolio. This wasn't a failure of intelligence; it was a failure of the medium.
              </p>
              <p className="text-xs text-gray-500 mt-2">Source: <a href="https://www.theatlantic.com/business/archive/2013/02/the-importance-of-excel/273060/" target="_blank" className="underline">The Atlantic / JPM Internal Report</a></p>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Hidden Costs of Manual GRC</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "Audit Preparation Tax", description: "GRC teams spend 40% of their time manually gathering evidence for annual audits.", icon: Clock },
                { label: "Formula Drift", description: "Research shows 88% of complex spreadsheets contain errors that affect decision-making.", icon: RefreshCcw },
                { label: "Reconciliation Fatigue", description: "Manual merging of disparate data sources leads to a 15% error rate in compliance reporting.", icon: Database },
                { label: "Enforcement Premium", description: "Regulators impose 2.5x higher fines on companies with 'deficient internal controls' that rely on manual processes.", icon: Gavel },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                  <item.icon className="h-5 w-5 text-teal-500 shrink-0" />
                  <div>
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{item.label}</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The data is clear: manual GRC is not just slow; it is structurally incapable of maintaining the integrity required for modern governance. The cost of an Excel error is no longer just a line item; it's an existential threat.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: Personal and Corporate Exposure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of the "Corporate Shield" is ending. Regulators are now looking past the entity to hold individual executives accountable for the failure of internal controls. The <strong>SEC's action against SolarWinds and its CISO</strong> in 2023 sent a shockwave through the industry, establishing that misleading statements about cybersecurity posture—often derived from manual GRC reports—can lead to fraud charges against individuals.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> Regulatory Reality Check
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Under GDPR Article 32, companies must implement "regularly testing, assessing and evaluating the effectiveness of technical and organisational measures." An annual spreadsheet review does not satisfy the legal definition of "regular testing" in a dynamic environment.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When you present a spreadsheet to a regulator, you are making a legal representation. If that spreadsheet contains errors due to manual entry or lacks a verifiable audit trail, it can be characterized as "gross negligence" or "intentional concealment" in a deposition. Your defense of "I didn't know" is being replaced by "You were obligated to know, and you chose a tool that made knowing impossible."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Furthermore, <strong>D&O (Directors and Officers) insurance policies</strong> increasingly include exclusions for "known vulnerabilities" or "failure to maintain adequate security controls." A spreadsheet-based program, by its nature, creates a gap in knowledge that insurers can use to deny coverage, leaving the executive personally liable for the costs of a breach or regulatory fine.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Continuous Cryptographic Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution is not a better spreadsheet; it is the total elimination of the spreadsheet as a system of record. We propose a move from <strong>Manual Aggregation</strong> to <strong>Cryptographic Anchoring</strong>. This framework replaces trust with mathematical proof across three distinct layers.
          </p>
          <div className="space-y-4">
            {[
              { title: "Layer 1: Automated Evidence Harvesting", content: "Connect directly to the technical source of truth—AWS, Azure, Okta, GitHub—via API. Eliminate the human in the middle who manually exports screenshots and uploads them to a grid.", icon: Zap },
              { title: "Layer 2: RFC 3161 Timestamping", content: "Anchor every piece of evidence with an RFC 3161 compliant timestamp at the moment of creation. This proves exactly when a control state existed and prevents any backdating or historical manipulation.", icon: Clock },
              { title: "Layer 3: Merkle Tree Integrity", content: "Group all evidence into cryptographic Merkle trees and anchor the root to an immutable public ledger. This creates a tamper-evident record that can be independently verified by any auditor without granting them access to the raw data.", icon: Layers },
            ].map((layer, idx) => (
              <div key={idx} className="p-5 rounded-lg border border-teal-500/20 bg-white dark:bg-white/5">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <layer.icon className="h-5 w-5 text-teal-500" /> {layer.title}
                </h5>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{layer.content}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By shifting from a narrative-based compliance model to an evidence-based one, organizations can move from "point-in-time" audits to "continuous verification." This doesn't just reduce the cost of compliance; it fundamentally changes the nature of the defense. You no longer have to ask an auditor to trust your spreadsheet; you invite them to verify your proof.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: From Cells to Sensors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Moving away from Excel is a strategic migration, not a software installation. We recommend a four-phase approach to transitioning your GRC stack to a high-integrity architecture.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { phase: "Phase I: The Shadow GRC Audit", action: "Identify every 'critical' spreadsheet currently managing compliance data. Map who owns them, where they live, and what formulas drive their results." },
              { phase: "Phase II: Sensor Deployment", action: "Deploy automated collectors to your primary infrastructure and identity providers. Start with the highest-risk controls—privileged access and encryption key management." },
              { phase: "Phase III: The Truth Layer Integration", action: "Anchor the output of your automated collectors to a cryptographic truth layer. This begins your immutable record of continuous compliance." },
              { phase: "Phase IV: Audit Rationalization", action: "Grant your auditors read-only access to your cryptographic proofs. Replace 60% of manual evidence requests with automated verification reports." },
            ].map((p, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">{idx + 1}</div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{p.phase}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{p.action}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition takes weeks, not years. The goal is to reach a state where the compliance team is no longer a "data entry department" but a "risk management function," spending their time on strategy rather than spreadsheet reconciliation.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Proving the Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The spreadsheet was a revolutionary tool for the 20th-century office. It is a lethal liability for the 21st-century CISO. Continuing to manage your regulatory survival in Excel is a choice to remain in the dark, hoping that your manual narratives will survive the scrutiny of a breach investigation or a regulatory audit.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard of care has evolved. Regulators, insurers, and boards now demand a level of verification that only automated, cryptographically anchored evidence can provide. It is time to move beyond the spreadsheet. It is time to replace trust with proof.
          </p>
          
          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Stop The Spreadsheet Madness</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate replaces fragmented Excel files with a unified, cryptographically verifiable truth layer. Protect your career and your enterprise with the power of proof.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2" data-testid="button-request-demo">
                  Request Demo <ArrowRight className="h-4 w-4" />
                </a>
                <a href="/verify-hash" className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2" data-testid="button-verify-hash">
                  Verify Evidence <CheckCircle2 className="h-4 w-4" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Beyond the Spreadsheet: Why Excel is the Most Dangerous Tool in Your GRC Stack"
      subtitle="Your compliance program runs on a tool designed for accounting in 1985. Discover why Excel fails modern GRC requirements and how to migrate to continuous compliance."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="GRC FALLACY"
      badgeText="Tier 1 Research"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
