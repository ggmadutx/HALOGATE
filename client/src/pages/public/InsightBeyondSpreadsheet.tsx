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
  Network,
  Lock,
  Eye,
  TrendingUp,
  BarChart3,
} from "lucide-react";

export default function InsightBeyondSpreadsheet() {
  useEffect(() => {
    const title = "GRC Tooling Evolution: From Manual Spreadsheets to Continuous Verification";
    const description =
      "An analytical study of the structural limitations of manual spreadsheet-based GRC programs and the transition to cryptographically verifiable evidence architectures.";
    const url = "https://halogate.io/insights/beyond-spreadsheet";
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
      title: "GRC Tooling Evolution: An Architectural Overview",
      id: "grc-evolution",
    },
    {
      number: "2.0",
      title: "Structural Limitations of Spreadsheet-Based GRC",
      id: "structural-limitations",
    },
    {
      number: "3.0",
      title: "Quantitative Analysis of Manual Data Entry Error Rates",
      id: "error-analysis",
    },
    { number: "4.0", title: "The Fiduciary Cost of Information Asymmetry", id: "fiduciary-cost" },
    {
      number: "5.0",
      title: "Regulatory Expectations for Systemic Internal Controls",
      id: "regulatory-expectations",
    },
    {
      number: "6.0",
      title: "Transitioning to Continuous Cryptographic Evidence",
      id: "cryptographic-evidence",
    },
    {
      number: "7.0",
      title: "Integration Patterns for API-Driven Control Harvesting",
      id: "integration-patterns",
    },
    {
      number: "8.0",
      title: "The Role of Merkle Trees in High-Integrity Auditing",
      id: "merkle-trees",
    },
    {
      number: "9.0",
      title: "Fiduciary Accountability in the Post-SolarWinds Era",
      id: "fiduciary-accountability",
    },
    {
      number: "10.0",
      title: "Economic Modeling of Automated GRC Deployment",
      id: "economic-modeling",
    },
    {
      number: "11.0",
      title: "Conclusion: Proving Truth in the Digital Enterprise",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Analysis of the financial impact of data breaches and the role of automation in reducing costs.",
    },
    {
      title: "NIST Special Publication 800-53 Rev. 5",
      url: "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final",
      description: "Security and Privacy Controls for Information Systems and Organizations.",
    },
    {
      title: "SEC Enforcement Action: SolarWinds (2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description:
        "Charges against SolarWinds and its CISO for fraud and internal control failures relating to cybersecurity risks.",
    },
    {
      title: "ISO/IEC 27001:2022 Information Security Management Systems",
      url: "https://www.iso.org/standard/27001",
      description: "International standard for information security management systems (ISMS).",
    },
    {
      title: "The JP Morgan 'London Whale' Spreadsheet Error (2012)",
      url: "https://www.theatlantic.com/business/archive/2013/02/the-importance-of-excel/273060/",
      description:
        "A $6 billion loss attributed, in part, to a manual spreadsheet error in a risk model.",
    },
    {
      title: "GDPR Article 32: Security of Processing",
      url: "https://gdpr-info.eu/art-32-gdpr/",
      description:
        "Requirement for technical and organizational measures to ensure a level of security appropriate to the risk.",
    },
  ];

  const sections = [
    {
      id: "grc-evolution",
      number: "1.0",
      title: "GRC Tooling Evolution: An Architectural Overview",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-teal-500" /> Research Perspective
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                \"As technical environments increase in complexity and scale, the reliance on manual
                data entry for critical GRC oversight introduces significant systemic risk.\"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evolution of Governance, Risk, and Compliance (GRC) tools has historically lagged
            behind the technical platforms they oversee. While enterprise infrastructure has
            transitioned from on-premise servers to elastic, cloud-native architectures, the
            methodology for verifying the controls on that infrastructure has largely remained
            rooted in manual processes. This divergence creates an "oversight debt" where the speed
            of technical change exceeds the speed of regulatory verification.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This whitepaper analyzes the transition from Phase 1 GRC (Manual/Spreadsheet-based) to
            Phase 2 GRC (Workflow/Tool-based) and finally to Phase 3 GRC (Continuous/Verifiable).
            Phase 3 represents a fundamental architectural shift: moving from a narrative-based
            compliance model to an evidence-based one, where truth is derived from technical
            telemetry rather than human representation.
          </p>
        </div>
      ),
    },
    {
      id: "structural-limitations",
      number: "2.0",
      title: "Structural Limitations of Spreadsheet-Based GRC",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Spreadsheets, while powerful for accounting and ad-hoc calculation, lack the structural
            integrity required for a system of record in a high-compliance environment. The primary
            limitations are three-fold:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <History className="h-5 w-5 text-teal-500" /> Integrity Vacuum
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Spreadsheets lack an immutable audit trail. Changes to data or formulas can be
                  made without permanent attribution or justification, rendering the 'truth'
                  malleable.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <ShieldX className="h-5 w-5 text-teal-500" /> Version Proliferation
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  The 'truth' in a manual program is often fragmented across multiple file versions
                  (e.g., 'Risk_Register_Final_v3.xlsx'), leading to critical information asymmetry.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "error-analysis",
      number: "3.0",
      title: "Quantitative Analysis of Manual Data Entry Error Rates",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Empirical studies on spreadsheet reliability indicate a consistent and high error rate
            in manual data entry. Research into complex financial models shows that approximately
            88% of spreadsheets contain significant errors. In a GRC context, these errors translate
            into misreported risk postures and failed internal controls.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> The JP Morgan 'London Whale'
                Analysis
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                The $6 billion loss suffered by JP Morgan in 2012 was attributed, in part, to a
                manual spreadsheet error in a Value at Risk (VaR) model. The error involved a flawed
                copy-paste operation between spreadsheets, which significantly underestimated the
                volatility of the portfolio. This incident illustrates the 'low-frequency,
                high-impact' risk inherent in manual GRC tools.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Source:{" "}
                <a
                  href="https://www.theatlantic.com/business/archive/2013/02/the-importance-of-excel/273060/"
                  target="_blank"
                  className="underline font-bold"
                >
                  The Importance of Excel, The Atlantic
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "fiduciary-cost",
      number: "4.0",
      title: "The Fiduciary Cost of Information Asymmetry",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Information asymmetry occurs when the technical reality of the environment diverges from
            the governance team's understanding. When GRC relies on manual reporting cycles (e.g.,
            monthly or quarterly), the Board of Directors is effectively making decisions based on
            stale data.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                label: "Oversight Gap",
                description:
                  "The time delay between a control failure and its appearance on a manual dashboard.",
                icon: Clock,
              },
              {
                label: "Reconciliation Debt",
                description:
                  "The labor cost required to merge disparate manual reports into a single GRC view.",
                icon: RefreshCcw,
              },
              {
                label: "Audit Tax",
                description:
                  "The internal resource cost of manually harvesting evidence for external auditors.",
                icon: Database,
              },
              {
                label: "Liability Premium",
                description:
                  "Higher insurance costs associated with un-verifiable internal control frameworks.",
                icon: Gavel,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <item.icon className="h-5 w-5 text-teal-500 shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-gray-900 dark:text-white">
                    {item.label}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-expectations",
      number: "5.0",
      title: "Regulatory Expectations for Systemic Internal Controls",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under <strong>GDPR Article 32</strong> and the{" "}
            <strong>EU Digital Operational Resilience Act (DORA)</strong>, organizations are
            required to implement "regular testing, assessing and evaluating the effectiveness of
            technical and organisational measures." An annual spreadsheet review is increasingly
            found to be insufficient to satisfy this legal standard.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> Legal Precedent
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Regulators now look for 'systemic' internal controls—those integrated into the
                technical architecture—rather than 'narrative' controls that exist only in policy
                documents. The absence of automated verification is frequently cited as a factor in
                'gross negligence' findings following material breaches.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "cryptographic-evidence",
      number: "6.0",
      title: "Transitioning to Continuous Cryptographic Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the spreadsheet problem is a transition to{" "}
            <strong>Continuous Cryptographic Evidence (CCE)</strong>. This framework replaces manual
            claims with mathematical proofs anchored to an immutable ledger. This allows an
            organization to prove its state without granting auditors unrestricted access to its
            production environments.
          </p>
          <div className="space-y-4">
            {[
              {
                title: "Automated Evidence Harvesting",
                content:
                  "Harvesting telemetry directly from source APIs (e.g., AWS CloudTrail, Okta Logs) to eliminate human-in-the-middle error.",
                icon: Zap,
              },
              {
                title: "Immutable Timestamping",
                content:
                  "Anchoring every piece of evidence with an RFC 3161 compliant timestamp to prove when the control state existed.",
                icon: Clock,
              },
              {
                title: "Cryptographic Hashing",
                content:
                  "Creating a unique mathematical fingerprint (SHA-256) of every evidence artifact to ensure its integrity over time.",
                icon: Lock,
              },
            ].map((pillar, idx) => (
              <div
                key={idx}
                className="p-5 rounded-lg border border-teal-500/20 bg-white dark:bg-white/5"
              >
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <pillar.icon className="h-5 w-5 text-teal-500" /> {pillar.title}
                </h5>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {pillar.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "integration-patterns",
      number: "7.0",
      title: "Integration Patterns for API-Driven Control Harvesting",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Continuous GRC deployment relies on established integration patterns. Instead of
            'exporting a report,' the GRC tool becomes an active participant in the technical stack,
            utilizing Webhooks and event streams to monitor control health in real-time.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <h4 className="font-bold text-gray-900 dark:text-white mb-6 text-center flex items-center justify-center gap-2">
                <Network className="h-5 w-5 text-teal-500" /> GRC-Stack Integration Pattern
              </h4>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Database className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Cloud Native API
                  </span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-20 h-20 rounded-xl bg-teal-600 shadow-xl flex items-center justify-center">
                    <Layers className="h-10 w-10 text-white" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Evidence Orchestrator
                  </span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Lock className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Immutable Truth Layer
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "merkle-trees",
      number: "8.0",
      title: "The Role of Merkle Trees in High-Integrity Auditing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Merkle Trees allow for the aggregation of thousands of pieces of evidence into a single
            cryptographic root. This root can then be anchored to a public blockchain (e.g., Dusk
            Network). This allows an auditor to verify the integrity of the entire dataset without
            ever seeing the raw data—a critical requirement for privacy-preserving audits.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By walking the Merkle proof, an auditor can mathematically confirm that a specific
            evidence artifact was part of the anchored set at a specific time. This replaces the
            'trust me' narrative of a spreadsheet with 'verify this proof' for the auditor.
          </p>
        </div>
      ),
    },
    {
      id: "fiduciary-accountability",
      number: "9.0",
      title: "Fiduciary Accountability in the Post-SolarWinds Era",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2023 <strong>SEC charges against SolarWinds and its CISO</strong> established a new
            threshold for fiduciary accountability. The SEC alleged that internal communications
            contradicted the external representations of cybersecurity risk. When GRC relies on
            manual reporting, this divergence is almost inevitable.
          </p>
          <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/20">
            <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" /> Fiduciary Risk
            </h5>
            <p className="text-xs text-gray-700 dark:text-gray-300 italic">
              "Fiduciaries have an obligation to ensure that the risk oversight mechanisms they
              deploy are structurally capable of providing a true and accurate view of the
              organization's risk posture. Manual spreadsheets do not meet this standard in a
              dynamic technical environment."
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "economic-modeling",
      number: "10.0",
      title: "Economic Modeling of Automated GRC Deployment",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While the initial deployment of automated GRC requires capital expenditure, the{" "}
            <strong>IBM Cost of a Data Breach Report 2024</strong> indicates a dramatic Return on
            Investment (ROI). Organizations with high levels of GRC automation identified breaches
            100 days faster than those without.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-gray-50 dark:bg-white/5 border-none">
              <CardContent className="py-6">
                <h4 className="font-bold text-center mb-4 text-sm">
                  Breach Containment Time (Days)
                </h4>
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-full flex justify-around items-end gap-1 h-32">
                    <div className="w-1/3 bg-red-500/40 h-full rounded-t-sm flex items-end justify-center pb-2">
                      <span className="text-[10px] font-bold">300+</span>
                    </div>
                    <div className="w-1/3 bg-teal-500/60 h-2/3 rounded-t-sm flex items-end justify-center pb-2">
                      <span className="text-[10px] font-bold">200</span>
                    </div>
                    <div className="w-1/3 bg-teal-500/90 h-1/3 rounded-t-sm flex items-end justify-center pb-2">
                      <span className="text-[10px] font-bold">100</span>
                    </div>
                  </div>
                  <div className="w-full flex justify-around text-[10px] text-gray-500 text-center">
                    <span className="w-1/3">Manual GRC</span>
                    <span className="w-1/3">Phase 2 GRC</span>
                    <span className="w-1/3">Continuous GRC</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                The 'containment gap' represents the primary driver of breach costs. By reducing
                this gap through real-time monitoring, organizations can effectively de-risk their
                entire digital operation.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Proving Truth in the Digital Enterprise",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The spreadsheet was the foundational tool of 20th-century administration. For the
            21st-century digital enterprise, it has become a primary liability. Transitioning to a
            high-integrity, continuous GRC framework is not merely a technical optimization; it is a
            fundamental requirement for professional and organizational survival in an era of
            personal liability and automated threats.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of 'trust' in GRC is being replaced by the era of 'proof.' The organizations
            that thrive will be those that embrace the power of continuous cryptographic evidence.
          </p>

          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10 text-center">
              <h2 className="text-3xl font-bold mb-4">Evolve Your GRC Stack Today</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
                Halogate replaces manual spreadsheets with a high-integrity truth layer. Protect
                your career and your enterprise with the power of verifiable proof.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/request-demo"
                  className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2"
                  data-testid="button-request-demo"
                >
                  Request Strategy Session <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/verify-hash"
                  className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2"
                  data-testid="button-verify-hash"
                >
                  Verify Proof <CheckCircle2 className="h-4 w-4" />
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
      title="GRC Tooling Evolution: From Manual Spreadsheets to Continuous Verification"
      tagline="An analytical study of the structural limitations of manual GRC and the transition to cryptographically verifiable evidence architectures."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      publishedDate="March 2026"
      readTime="18 min read"
      abstract={
        <>
          Every day, billion-dollar enterprises entrust their regulatory survival to manual
          spreadsheet-based GRC programs. This methodology, designed for 20th-century accounting, is
          structurally incapable of maintaining the integrity required for modern cybersecurity
          oversight. This whitepaper analyzes the quantitative error rates of manual GRC, evaluates
          the fiduciary costs of information asymmetry, and provides a technological roadmap for
          transitioning to continuous cryptographic evidence architectures.
        </>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research builds on the analysis of NIST SP 800-53 Rev. 5, SEC 2023 enforcement actions, and historical case studies of spreadsheet-driven risk failures. Economic modeling is based on IBM 2024 breach data."
    />
  );
}
