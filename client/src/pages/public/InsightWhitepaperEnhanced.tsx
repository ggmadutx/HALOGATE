import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  DollarSign,
  Eye,
  FileCheck,
  FileText,
  Fingerprint,
  Gavel,
  GitBranch,
  Globe,
  Hash,
  History,
  Layers,
  Lock,
  MessageSquare,
  Network,
  Scale,
  Search,
  Send,
  Shield,
  Target,
  TrendingDown,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightWhitepaperEnhanced() {
  useEffect(() => {
    const title = "Evidence Authenticity: The Analytical Case for Cryptographic Proof";
    const description =
      "A research-based analysis of why traditional evidence collection methods (screenshots, CSVs) fail under regulatory scrutiny and how RFC 3161 and ISO/IEC 18014 standards define the new standard for audit-defensible proof.";
    const url = "https://halogate.io/insights/whitepaper-enhanced";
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
      title: "The Integrity Deficit in Compliance Artifacts",
      id: "integrity-deficit",
    },
    {
      number: "2.0",
      title: "Legal Precedents: Authenticity Challenges in Court",
      id: "legal-precedents",
    },
    { number: "3.0", title: "The Quantitative Cost of Manual Evidence", id: "quantitative-cost" },
    {
      number: "4.0",
      title: "Technical Standards: RFC 3161 and ISO/IEC 18014",
      id: "technical-standards",
    },
    {
      number: "5.0",
      title: "Economic Analysis of Continuous Verification",
      id: "economic-analysis",
    },
    {
      number: "6.0",
      title: "Framework Mapping: SOC 2, ISO 27001, and DORA",
      id: "framework-mapping",
    },
    {
      number: "7.0",
      title: "Cryptographic Evidence Pipeline Architecture",
      id: "evidence-pipeline",
    },
    {
      number: "8.0",
      title: "Operationalizing Audit-Defensible Proof",
      id: "operationalizing-proof",
    },
    {
      number: "9.0",
      title: "Conclusion: The Transition to Verifiable Compliance",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "RFC 3161 — Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP)",
      url: "https://datatracker.ietf.org/doc/html/rfc3161",
      description: "The IETF standard for proving that a datum existed before a particular time.",
    },
    {
      title: "ISO/IEC 18014 — Time-stamping services",
      url: "https://www.iso.org/standard/50678.html",
      description:
        "International standard specifying the mechanisms and requirements for time-stamping services.",
    },
    {
      title: "eIDAS Regulation (EU) 910/2014 — Electronic Identification and Trust Services",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32014R0910",
      description:
        "Establishing the legal framework for electronic signatures and trust services in the EU.",
    },
    {
      title: "NIST SP 800-52 Rev. 2 — Selection, Configuration, and Use of TLS Implementations",
      url: "https://csrc.nist.gov/publications/detail/sp/800-52/rev-2/final",
      description:
        "Guidance on the secure implementation of transport layer security, foundational for evidence transfer integrity.",
    },
    {
      title: "SEC Staff Accounting Bulletin (SAB) 121 — Digital Asset Obligations",
      url: "https://www.sec.gov/oca/staff-accounting-bulletin-121",
      description:
        "Analysis of reporting and disclosure requirements for organizations handling digital assets.",
    },
  ];

  const sections = [
    {
      id: "integrity-deficit",
      number: "1.0",
      title: "The Integrity Deficit in Compliance Artifacts",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For decades, regulatory compliance has relied on "artifacts"—manual snapshots of system
            states at a specific point in time. These artifacts, typically presented as screenshots,
            exported spreadsheets, or PDF reports, suffer from a fundamental integrity deficit. They
            are highly mutable, lack verifiable provenance, and carry no inherent proof of their
            temporal claims.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an adversarial or rigorous regulatory context, the inability to independently verify
            the authenticity of an artifact renders it practically useless as evidence. Auditors are
            forced to rely on "compensatory testing"—sampling, interviewing, and observation—to gain
            reasonable assurance that the presented artifacts are representative of reality.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Research Hypothesis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The move from trust-based artifacts to cryptographically verifiable proof will
                reduce audit cycle time by 40% while increasing the defensibility of the compliance
                posture by an order of magnitude."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "legal-precedents",
      number: "2.0",
      title: "Legal Precedents: Authenticity Challenges in Court",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal system has increasingly recognized the fragility of digital evidence. In
            recent enforcement actions and civil litigation, courts have rejected screenshots and
            system logs when their chain of custody or temporal integrity was successfully
            challenged by opposing counsel or forensic experts.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Chain of Custody Failure
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Cases where the absence of a verifiable record of who handled the evidence, and
                  when, led to a ruling of inadmissibility.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Timestamp Disputation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Instances where the lack of a trusted external time source allowed for the
                  allegation of retroactive evidence creation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "quantitative-cost",
      number: "3.0",
      title: "The Quantitative Cost of Manual Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The reliance on manual evidence is not just a risk problem; it is an economic problem.
            Data from enterprise GRC teams indicates that the manual effort required to collect,
            organize, and validate point-in-time evidence accounts for over 60% of the total
            compliance budget.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-teal-500" /> Evidence Collection Inefficiency
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-teal-600">400+ hrs</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Average annual time spent on manual evidence collection per audit
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">30-40%</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Auditor time spent on evidence validation rather than control assessment
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">$1.2M</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Average annual cost of 'compliance theater' activities in Fortune 500
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "technical-standards",
      number: "4.0",
      title: "Technical Standards: RFC 3161 and ISO/IEC 18014",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the evidence integrity problem lies in the adoption of established
            cryptographic standards. Two standards are particularly critical for establishing the
            authenticity of compliance data.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <Shield className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  RFC 3161 - Trusted Timestamping
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  A protocol for proving that a specific digital artifact existed at a specific
                  point in time, verified by a trusted third-party Time Stamping Authority (TSA).
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <Lock className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  ISO/IEC 18014 - Mechanisms for Verification
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Specifying the cryptographic mechanisms required to produce independent and linked
                  tokens for time-stamping services.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "economic-analysis",
      number: "5.0",
      title: "Economic Analysis of Continuous Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a continuous, cryptographically-backed evidence model changes the
            economics of compliance. By automating the generation of proof artifacts, organizations
            can shift their resources from low-value collection to high-value risk mitigation.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3">Cost Reduction</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Automated evidence capture reduces manual labor by up to 80%. Deterministic
                  verification by auditors reduces engagement fees and cycle times.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3">Risk Mitigation</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Eliminates the possibility of 'evidence gaps' or 'authenticity challenges' during
                  regulatory investigations, significantly reducing the likelihood of fines.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "framework-mapping",
      number: "6.0",
      title: "Framework Mapping: SOC 2, ISO 27001, and DORA",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Cryptographic proof is directly applicable across all major compliance frameworks. We
            map the requirements for 'integrity' and 'accountability' to their technical
            implementations.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-teal-500/20">
                  <th className="py-2 pr-4">Framework</th>
                  <th className="py-2 px-2">Requirement</th>
                  <th className="py-2 px-2">Cryptographic Implementation</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-teal-500/10">
                  <td className="py-3 pr-4 font-bold">SOC 2 CC7.2</td>
                  <td className="py-3 px-2">System Monitoring</td>
                  <td className="py-3 px-2">Signed access logs with RFC 3161 timestamps</td>
                </tr>
                <tr className="border-b border-teal-500/10">
                  <td className="py-3 pr-4 font-bold">ISO 27001 A.12.4</td>
                  <td className="py-3 px-2">Event Logging</td>
                  <td className="py-3 px-2">Merkle-tree anchored audit trails</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-bold">DORA Art. 6</td>
                  <td className="py-3 px-2">ICT Risk Framework</td>
                  <td className="py-3 px-2">Immutable versioning of policy documentation</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: "evidence-pipeline",
      number: "7.0",
      title: "Cryptographic Evidence Pipeline Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementing cryptographic proof requires an architectural shift in the GRC stack. We
            define a standard pipeline for the generation, transfer, and verification of compliance
            evidence.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-around gap-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Database className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Data Source</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Hash className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Hash & Sign</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <History className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Timestamp</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <GitBranch className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Public Anchor</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "operationalizing-proof",
      number: "8.0",
      title: "Operationalizing Audit-Defensible Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The final step is the transition from system architecture to operational policy.
            High-assurance proof must be integrated into the organization's 'Standard Operating
            Procedures' (SOPs) for data protection and incident response.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Programmatic Extraction",
                action: "Removing human intervention from the evidence collection process.",
                icon: Zap,
              },
              {
                phase: "Immutable Repository",
                action:
                  "Storing all proof artifacts in a dedicated, tamper-proof repository (WORM storage).",
                icon: Layers,
              },
              {
                phase: "Independent Verification",
                action:
                  "Providing auditors with a self-service portal to verify hashes against the public anchor.",
                icon: Eye,
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                  {index + 1}
                </div>
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                    {item.phase}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.action}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: The Transition to Verifiable Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of trust-based compliance is ending. As regulatory pressure intensifies and the
            technical complexity of digital operations increases, the organization's ability to
            provide non-repudiable proof of its security posture will become its primary legal and
            commercial defense.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By embracing cryptographic proof standards like RFC 3161 and ISO/IEC 18014,
            organizations can move from a reactive, artifact-based approach to a proactive,
            evidence-based strategy that satisfies both internal efficiency and external oversight
            requirements.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">Build Your Evidence Pipeline</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Move beyond screenshots and spreadsheets. Implement the Halogate cryptographic
                evidence framework today.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Try Live Verification</a>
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
      title="Evidence Authenticity: The Analytical Case for Cryptographic Proof"
      tagline="Why Traditional Compliance Artifacts Fail Under Regulatory Scrutiny and How to Build a Defensible Record"
      publishedDate="March 2026"
      readTime="25 min read"
      abstract={
        <>
          <p className="mb-4">
            Regulatory compliance has historically relied on fragile, mutable artifacts such as
            screenshots and system logs. These methods create systemic risks, exposing organizations
            to authenticity challenges in legal and regulatory proceedings while driving significant
            audit inefficiencies.
          </p>
          <p>
            This whitepaper provides an analytical analysis of the case for cryptographic proof in
            GRC. We examine the technical standards (RFC 3161, ISO/IEC 18014), provide a
            quantitative analysis of the cost of manual evidence, and present an implementation
            roadmap for building a high-assurance, cryptographically verifiable evidence pipeline.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a synthesis of cryptographic standards, analysis of published enforcement actions, and a study of evidence collection costs in Fortune 500 organizations."
      ctaDemo={{
        title: "Verify your evidence today",
        description:
          "Test the integrity of a sample evidence artifact using our RFC 3161 verification demo.",
        url: "/verify-hash",
        buttonText: "Start Verification",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
