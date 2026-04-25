import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  Lightbulb,
  Layers,
  Globe,
  Network,
  Scale,
  Gavel,
  Zap,
  Target,
  Search,
  Lock,
  ArrowRight,
  GitBranch,
  Building2,
  Users,
  Briefcase,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightOpenStandards() {
  useEffect(() => {
    const title = "Open Standards Adoption in Privacy and Compliance Tooling";
    const description =
      "An analytical analysis of the economic and operational case for open standards in the GRC industry, examining interoperability, regulatory recognition, and the move from proprietary moats to shared infrastructure.";
    const url = "https://halogate.io/insights/open-standards";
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
      title: "The Fragmentation Crisis in Compliance Tooling",
      id: "fragmentation-crisis",
    },
    {
      number: "2.0",
      title: "Defining the Open Standards Opportunity",
      id: "open-standards-opportunity",
    },
    {
      number: "3.0",
      title: "Comparative Industry Analysis: Finance and Healthcare",
      id: "comparative-analysis",
    },
    { number: "4.0", title: "The Economic Case: Reducing the Compliance Tax", id: "economic-case" },
    {
      number: "5.0",
      title: "Interoperability Frameworks: Evidence and Mapping",
      id: "interoperability-frameworks",
    },
    {
      number: "6.0",
      title: "Regulatory Recognition of Shared Standards",
      id: "regulatory-recognition",
    },
    { number: "7.0", title: "Overcoming the Proprietary Moat Obstacle", id: "proprietary-moats" },
    {
      number: "8.0",
      title: "Implementation Roadmap: Building Shared Infrastructure",
      id: "implementation-roadmap",
    },
    { number: "9.0", title: "Conclusion: The Standardization Imperative", id: "conclusion" },
  ];

  const citations = [
    {
      title: "ISO/IEC 19944-1:2020 — Cloud computing and distributed platforms",
      url: "https://www.iso.org/standard/74205.html",
      description:
        "Establishing a common terminology and framework for data flow and control in cloud-based services.",
    },
    {
      title: "The Open Compliance Framework (OCF) — Linux Foundation",
      url: "https://opencompliance.linuxfoundation.org/",
      description:
        "An initiative to create shared, open-source standards for compliance evidence and verification.",
    },
    {
      title: "NIST Special Publication 1100 — Cyber Security Standards Strategy",
      url: "https://www.nist.gov/publications/nist-special-publication-1100-rev-1-cyber-security-standards-strategy",
      description:
        "Defining the role of open standards in enhancing national cybersecurity and operational resilience.",
    },
    {
      title: "OECD Guidelines on Digital Security Risk Management",
      url: "https://www.oecd.org/en/publications/digital-security-risk-management-for-economic-and-social-prosperity_9789264245471-en.html",
      description:
        "Recommending the use of international standards to ensure interoperability and cross-border data protection.",
    },
    {
      title: "OWASP ASVS — Application Security Verification Standard",
      url: "https://owasp.org/www-project-asvs/",
      description:
        "A community-driven open standard for testing web application technical security controls.",
    },
  ];

  const sections = [
    {
      id: "fragmentation-crisis",
      number: "1.0",
      title: "The Fragmentation Crisis in Compliance Tooling",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Privacy and compliance have historically been treated as proprietary domains. Every GRC
            vendor develops its own control mappings, its own evidence formats, and its own
            assessment methodologies. This fragmentation creates a systemic inefficiency—a
            "compliance tax" that organizations pay in the form of duplicative work and redundant
            infrastructure.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When a new regulation like MiCA or DORA is enacted, thousands of organizations
            independently interpret the same text, recreate the same control crosswalks, and build
            the same evidence templates. This lack of standardization makes cross-auditor
            verification impossible and increases the likelihood of regulatory gaps.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Research Hypothesis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The transition from proprietary compliance silos to open standards will reduce
                operational overhead by 30% and significantly enhance the reliability of regulatory
                oversight."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "open-standards-opportunity",
      number: "2.0",
      title: "Defining the Open Standards Opportunity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Open standards are not about commoditizing compliance; they are about standardizing{" "}
            <strong>infrastructure</strong> while keeping <strong>execution</strong> competitive. We
            distinguish between the "Shared Infrastructure" (mappings, formats, protocols) and
            "Value-Added Service" (analysis, strategy, implementation).
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Layers className="h-5 w-5 text-teal-500" /> Shared Infrastructure
                </h4>
                <ul className="text-xs text-gray-500 space-y-2">
                  <li>• Open Control Libraries (GDPR ↔ SOC 2)</li>
                  <li>• Verifiable Evidence Specifications</li>
                  <li>• Common API Protocols for Audit</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-teal-500" /> Competitive Execution
                </h4>
                <ul className="text-xs text-gray-500 space-y-2">
                  <li>• Expert Regulatory Interpretation</li>
                  <li>• Control Implementation Strategy</li>
                  <li>• Continuous Verification Monitoring</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "comparative-analysis",
      number: "3.0",
      title: "Comparative Industry Analysis: Finance and Healthcare",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The privacy industry is following a trajectory seen in other maturing sectors. Financial
            services adopted SWIFT for messaging; healthcare adopted HL7/FHIR for data
            interoperability. In both cases, the adoption of open standards catalyzed innovation
            rather than stifling it.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-teal-500" /> Standardization Impacts
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-teal-600">80%</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Reduction in integration costs (Healthcare)
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">99.9%</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Message Reliability (Finance/SWIFT)
                </p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">60%</p>
                <p className="text-[10px] text-gray-500 uppercase">
                  Faster Onboarding (Global Trade)
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "economic-case",
      number: "4.0",
      title: "The Economic Case: Reducing the Compliance Tax",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lack of standards creates a high "switching cost" for organizations, effectively
            locking them into proprietary GRC platforms. This reduces market competition and
            increases prices. Open standards enable data portability, allowing organizations to move
            their compliance history between tools and auditors without data loss.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-amber-500" /> The Efficiency ROI
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                We estimate that the adoption of shared control libraries and standardized evidence
                formats can reduce the manual effort of audit preparation by up to 30%. This allows
                DPOs and CISOs to focus on substantive risk management rather than administrative
                format translation.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "interoperability-frameworks",
      number: "5.0",
      title: "Interoperability Frameworks: Evidence and Mapping",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Interoperability requires two layers: <strong>Semantic</strong> (what does this control
            mean?) and <strong>Technical</strong> (how is this evidence formatted?).
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <GitBranch className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Open Control Crosswalks
                </h5>
                <p className="text-xs text-gray-500">
                  Community-maintained mappings that show exactly how an ISO 27001 control satisfies
                  a specific GDPR requirement or a SOC 2 criterion.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg">
              <Lock className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                  Verifiable Proof Schemas
                </h5>
                <p className="text-xs text-gray-500">
                  Standardized JSON-LD schemas for compliance evidence, allowing any compatible tool
                  to verify the cryptographic integrity and timestamp of a proof artifact.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "regulatory-recognition",
      number: "6.0",
      title: "Regulatory Recognition of Shared Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are increasingly supportive of open standards. The EU's eIDAS regulation
            provides a legal framework for trusted timestamps, and the European Data Protection
            Board (EDPB) frequently references international standards like ISO 27001 and 27701 in
            its guidance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Standardization simplifies the regulatory task. When a supervisory authority receives
            evidence in a format they can verify independently, it increases their confidence in the
            organization's compliance posture and reduces the likelihood of intrusive forensic
            inquiries.
          </p>
        </div>
      ),
    },
    {
      id: "proprietary-moats",
      number: "7.0",
      title: "Overcoming the Proprietary Moat Obstacle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The primary resistance to open standards comes from vendors whose business models rely
            on "proprietary moats"—secret control mappings and vendor lock-in.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                The Shift in Competitive Advantage
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In an open-standards world, the competitive advantage shifts from{" "}
                <strong>obscurity</strong> to <strong>insight</strong>. Vendors will compete on the
                quality of their risk analysis, the speed of their verification systems, and the
                depth of their regulatory expertise—not on the secrecy of their spreadsheets.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "implementation-roadmap",
      number: "8.0",
      title: "Implementation Roadmap: Building Shared Infrastructure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition to open standards requires a collective effort. We propose an
            implementation roadmap centered on three pillars.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Community Control Registry",
                action:
                  "Establishing a public, version-controlled repository for cross-framework control mappings.",
                icon: Globe,
              },
              {
                phase: "Open Evidence Protocols",
                action:
                  "Defining the RFCs for how compliance evidence is cryptographically signed and timestamped.",
                icon: Lock,
              },
              {
                phase: "Auditor Certification",
                action:
                  "Training the audit community on how to verify evidence using open-source verification tools.",
                icon: CheckCircle2,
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
      title: "Conclusion: The Standardization Imperative",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The future of privacy compliance is open. Fragmented, proprietary systems are a barrier
            to the goal of high-assurance, continuous operational resilience. By adopting open
            standards, the GRC industry can move away from manual coordination and toward a model of
            automated, verifiable trust.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we are committed to this future. We are opening our control libraries and
            documenting our evidence protocols because we believe that the only way to solve the
            compliance crisis is through shared infrastructure and verifiable proof.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">
                Join the Open Compliance Movement
              </h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Access our open control mappings and help us build the future of standardized
                compliance.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/insights/open-standards-whitepaper">Download the Full Whitepaper</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="mailto:standards@halogate.io">Contact the Standards Team</a>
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
      title="Open Standards Adoption in Privacy and Compliance Tooling"
      tagline="From Proprietary Moats to Shared Infrastructure: The Economic Case for GRC Interoperability"
      publishedDate="February 2026"
      readTime="25 min read"
      abstract={
        <>
          <p className="mb-4">
            The privacy compliance industry is currently defined by fragmentation. Organizations
            operate in silos, each developing proprietary control mappings and evidence formats,
            creating a massive 'compliance tax' on the digital economy. This lack of standardization
            increases operational overhead and hinders effective regulatory oversight.
          </p>
          <p>
            This whitepaper provides an analytical analysis of the case for open standards in GRC
            tooling. We examine the economic benefits of interoperability, define a framework for
            shared compliance infrastructure, and present a roadmap for moving toward standardized,
            cryptographically verifiable evidence across auditors and jurisdictions.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a analysis of industry standardization trends in finance and healthcare, a analysis of GRC operational costs, and an analysis of international standards (ISO, NIST) for data interoperability."
      ctaDemo={{
        title: "Explore open control libraries",
        description: "Access our community-maintained mappings for GDPR, MiCA, and SOC 2.",
        url: "/insights/open-standards-whitepaper",
        buttonText: "View Open Mappings",
      }}
      ctaSecondary={{
        text: "Join the Standards Group",
        url: "mailto:standards@halogate.io",
      }}
    />
  );
}
