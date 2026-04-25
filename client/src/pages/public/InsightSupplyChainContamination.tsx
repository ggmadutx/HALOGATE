import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Shield,
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck,
  FileText,
  Gavel,
  Globe,
  Network,
  Scale,
  Search,
  Lock,
  Zap,
  Layers,
  BarChart3,
  GitBranch,
  Target,
  FileWarning,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightSupplyChainContamination() {
  useEffect(() => {
    const title = "DORA Article 28: Third-Party ICT Risk Management Requirements";
    const description =
      "An analytical framework for managing sub-outsourcing and fourth-party risk under DORA Chapter V and GDPR Article 28, moving from static questionnaires to continuous cryptographic verification.";
    const url = "https://halogate.io/insights/supply-chain-contamination";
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
      title: "The Structural Shift in ICT Supply Chain Risk",
      id: "structural-shift",
    },
    { number: "2.0", title: "The 4th-Party Dependency Graph", id: "dependency-graph" },
    { number: "3.0", title: "DORA Chapter V: Managing ICT Third-Party Risk", id: "dora-chapter-v" },
    {
      number: "4.0",
      title: "GDPR Article 28: Sub-processor Chain of Responsibility",
      id: "gdpr-article-28",
    },
    {
      number: "5.0",
      title: "Concentration Risk and Systemic Failure Points",
      id: "concentration-risk",
    },
    { number: "6.0", title: "The NIST SP 800-161 Reference Architecture", id: "nist-reference" },
    {
      number: "7.0",
      title: "Cryptographic SBOM Verification: A New Standard",
      id: "sbom-verification",
    },
    {
      number: "8.0",
      title: "Operationalizing Continuous Supply Chain Oversight",
      id: "operational-oversight",
    },
    {
      number: "9.0",
      title: "The Future of Verifiable Digital Supply Chains",
      id: "future-supply-chain",
    },
  ];

  const citations = [
    {
      title: "Regulation (EU) 2022/2554 — Digital Operational Resilience Act (DORA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description:
        "Chapter V establishing requirements for the management of ICT third-party risk and oversight of critical third-party providers.",
    },
    {
      title: "GDPR Article 28 — Processor and Sub-processor Obligations",
      url: "https://gdpr-info.eu/art-28-gdpr/",
      description:
        "Defining the legal requirements for controllers and processors regarding sub-outsourcing and data protection.",
    },
    {
      title: "NIST SP 800-161 Rev. 1 — Cybersecurity Supply Chain Risk Management (C-SCRM)",
      url: "https://csrc.nist.gov/publications/detail/sp/800-161/rev-1/final",
      description:
        "Comprehensive guidance for organizations to identify, assess, and mitigate cybersecurity risks throughout the supply chain.",
    },
    {
      title: "ENISA Threat Landscape for Supply Chain Attacks (2025 Update)",
      url: "https://www.enisa.europa.eu/publications/enisa-threat-landscape-for-supply-chain-attacks",
      description:
        "Analysis of emerging threats in the software supply chain and recommended mitigation strategies.",
    },
    {
      title: "SEC Final Rule: Cybersecurity Risk Management and Disclosure",
      url: "https://www.sec.gov/files/rules/final/2023/33-11216.pdf",
      description:
        "Mandating disclosure of material cybersecurity incidents, including those originating in the supply chain.",
    },
    {
      title: "GAO-21-105010: SolarWinds Attack Analysis",
      url: "https://www.gao.gov/products/gao-21-105010",
      description:
        "Detailed investigation into the mechanics of the SolarWinds supply chain compromise.",
    },
  ];

  const sections = [
    {
      id: "structural-shift",
      number: "1.0",
      title: "The Structural Shift in ICT Supply Chain Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The traditional model of enterprise security, centered on the organizational perimeter,
            has been rendered obsolete by the move to cloud-native architectures and SaaS-first
            operational models. Modern organizations no longer operate isolated systems; they
            function as nodes within a global, highly interconnected graph of ICT dependencies.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This shift has transformed Third-Party Risk Management (TPRM) from a procurement
            exercise into a core component of operational resilience. However, conventional TPRM
            remains focused on the primary vendor (the 3rd party), often failing to account for the
            sub-processors and infrastructure providers (4th, 5th, and N-th parties) that actually
            host the data and execute the code.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Research Problem
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "How can financial entities and data controllers maintain operational resilience and
                regulatory compliance when their security posture is dependent on unmapped and
                unverified sub-outsourcing chains?"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This paper analyzes the regulatory and technical requirements for managing these
            extended supply chains. We move beyond the "blind trust" model of annual questionnaires
            toward a framework of continuous oversight and cryptographic verification, as demanded
            by the Digital Operational Resilience Act (DORA) and GDPR.
          </p>
        </div>
      ),
    },
    {
      id: "dependency-graph",
      number: "2.0",
      title: "The 4th-Party Dependency Graph",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Supply chain risk is rarely linear. It is a graph problem. When an organization
            integrates a single SaaS solution, it inherits a cascade of dependencies. A typical
            enterprise application may rely on a cloud service provider (infrastructure), a content
            delivery network (performance), multiple identity providers (authentication), and dozens
            of open-source libraries (functionality).
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Network className="h-5 w-5 text-teal-500" /> Visibility Gaps
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Most organizations lack a real-time inventory of their 4th-party dependencies.
                  They rely on "point-in-time" disclosures from vendors which are often incomplete
                  or outdated by the time they are reviewed.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-teal-500" /> Propagation Velocity
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Vulnerabilities in shared infrastructure or common libraries (e.g., Log4j)
                  propagate through the supply chain at machine speed, far outstripping the manual
                  response capabilities of traditional risk management teams.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SolarWinds attack demonstrated the scale of this problem. By compromising a single
            trusted component in the software build process, attackers were able to gain access to
            18,000 organizations. This was not a breach of the customers; it was a contamination of
            the supply chain.
          </p>
        </div>
      ),
    },
    {
      id: "dora-chapter-v",
      number: "3.0",
      title: "DORA Chapter V: Managing ICT Third-Party Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Digital Operational Resilience Act (DORA) formalizes the requirement for ICT supply
            chain oversight in the financial sector. Chapter V (Articles 28–44) establishes a
            rigorous framework for managing ICT third-party risk, with a specific focus on critical
            or important functions.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Gavel className="h-5 w-5 text-teal-500" /> Key Provisions of Article 28
            </h4>
            <div className="space-y-4">
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Sub-outsourcing Oversight:</strong> Article 28(2) requires financial
                  entities to ensure that contracts include provisions on whether sub-outsourcing is
                  permitted and under what conditions.
                </p>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Continuous Monitoring:</strong> Entities must maintain a "register of
                  information" on all contractual arrangements, covering the entire chain of
                  sub-processors (Article 28(3)).
                </p>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <strong>Termination Rights:</strong> Contracts must grant the right to terminate
                  in cases where the third-party provider fails to comply with security standards or
                  where sub-outsourcing compromises the entity's risk posture.
                </p>
              </div>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            DORA moves the industry away from "check-the-box" compliance toward a model of active,
            demonstrable oversight. The burden of proof is on the financial entity to show that it
            understands and has mitigated the risks inherent in its ICT supply chain.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-article-28",
      number: "4.0",
      title: "GDPR Article 28: Sub-processor Chain of Responsibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While DORA focuses on operational resilience, GDPR Article 28 focuses on data protection
            and accountability. It establishes a strict chain of responsibility from the data
            controller to the processor and all subsequent sub-processors.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Prior Authorization
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Article 28(2) stipulates that a processor shall not engage another processor
                  without prior specific or general written authorization of the controller.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Liability Cascade
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  If the sub-processor fails to fulfill its data protection obligations, the initial
                  processor remains fully liable to the controller for the performance of those
                  obligations (Article 28(4)).
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The practical challenge for DPOs is that "authorization" without "verification" is a
            legal fiction. If the controller does not have a mechanism to verify that the
            sub-processor is adhering to the required security controls, the authorization is
            fundamentally flawed.
          </p>
        </div>
      ),
    },
    {
      id: "concentration-risk",
      number: "5.0",
      title: "Concentration Risk and Systemic Failure Points",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            One of the most significant, yet least analyzed, risks in the ICT supply chain is
            concentration risk. This occurs when multiple independent vendors rely on the same
            critical sub-processor or infrastructure provider.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The Monoculture Problem
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Data indicates that over 70% of critical financial SaaS applications rely on a
                handful of hyperscale cloud providers. A failure in a single availability zone of a
                major provider can lead to a systemic collapse across hundreds of seemingly
                independent financial entities.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators under DORA are increasingly focused on this systemic dimension. Article 29
            specifically mandates the assessment of concentration risk at the individual and
            sectoral level. Organizations must be able to demonstrate that they have mapped their
            dependencies to identify these hidden single points of failure.
          </p>
        </div>
      ),
    },
    {
      id: "nist-reference",
      number: "6.0",
      title: "The NIST SP 800-161 Reference Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To address these challenges, NIST SP 800-161 provides a comprehensive Cybersecurity
            Supply Chain Risk Management (C-SCRM) reference architecture. It defines a set of
            practices for identifying, assessing, and mitigating risks throughout the lifecycle of
            ICT products and services.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">NIST C-SCRM Core Principles</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Risk Identification",
                  detail:
                    "Mapping the supply chain to identify all critical nodes and dependencies.",
                  icon: Search,
                },
                {
                  title: "Continuous Assessment",
                  detail: "Moving from periodic reviews to real-time monitoring of vendor posture.",
                  icon: Activity,
                },
                {
                  title: "Resilient Design",
                  detail:
                    "Building architectures that can withstand the failure of a supply chain partner.",
                  icon: Shield,
                },
                {
                  title: "Integrated Governance",
                  detail: "Aligning C-SCRM with enterprise risk management and legal frameworks.",
                  icon: Scale,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex gap-3 p-4 border border-gray-100 dark:border-white/5 rounded-lg"
                >
                  <item.icon className="h-5 w-5 text-teal-500 shrink-0" />
                  <div>
                    <h5 className="font-semibold text-sm text-gray-900 dark:text-white">
                      {item.title}
                    </h5>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "sbom-verification",
      number: "7.0",
      title: "Cryptographic SBOM Verification: A New Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The technical solution to supply chain contamination is the Software Bill of Materials
            (SBOM). However, an SBOM is only as good as its integrity. A static SBOM file can be
            tampered with or become outdated immediately.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Halogate proposes a move toward <strong>Verifiable SBOMs</strong>. By anchoring a
            cryptographic hash of the SBOM to a public blockchain, organizations can verify the
            authenticity and provenance of their software components in real-time.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <div className="flex flex-col md:flex-row items-center justify-around gap-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <FileText className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">SBOM Generation</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Lock className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Crypto Hashing</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <GitBranch className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Chain Anchoring</p>
                </div>
                <ArrowRight className="hidden md:block text-gray-300" />
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Eye className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-bold uppercase">Public Verify</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm italic">
            "When a new vulnerability like Log4j is announced, the question is no longer 'are we
            affected?' but 'can we prove we are not affected?' Verifiable SBOMs allow for
            near-instantaneous impact analysis across the entire N-th party graph."
          </p>
        </div>
      ),
    },
    {
      id: "operational-oversight",
      number: "8.0",
      title: "Operationalizing Continuous Supply Chain Oversight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Implementation of DORA and GDPR requirements for supply chain risk requires a systematic
            operational framework. We identify four key phases for transitioning to continuous
            oversight.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Discovery & Mapping",
                action:
                  "Automated identification of 4th-party sub-processors via packet analysis and contractual review.",
                icon: Search,
              },
              {
                phase: "Integrity Anchoring",
                action: "Establishing cryptographic proof for all vendor disclosures and SBOMs.",
                icon: Lock,
              },
              {
                phase: "Resilience Testing",
                action:
                  "Scenario-based testing of critical sub-processor failures to validate business continuity plans.",
                icon: Activity,
              },
              {
                phase: "Real-time Monitoring",
                action:
                  "Continuous integration of threat intelligence with the supply chain dependency graph.",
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
      id: "future-supply-chain",
      number: "9.0",
      title: "The Future of Verifiable Digital Supply Chains",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "blind trust" in the digital supply chain is ending. As regulatory pressure
            from DORA and GDPR intensifies, and as the technical complexity of ICT ecosystems
            continues to grow, organizations must move toward a model of verifiable security.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Cryptographic proof is not merely a security feature; it is a fundamental requirement
            for legal and operational defensibility in the modern world. Those organizations that
            embrace verifiable supply chains will not only be more resilient—they will be the only
            ones capable of proving their compliance in the face of inevitable disruptions.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">
                Transition to Verifiable Oversight
              </h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Move from static questionnaires to continuous cryptographic verification of your ICT
                supply chain with the Halogate framework.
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
                  <a href="/verify-hash">Verify a Supply Chain Proof</a>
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
      title="DORA Article 28: Third-Party ICT Risk Management Requirements"
      tagline="Managing Sub-outsourcing and Fourth-Party Risk in Highly Interconnected Ecosystems"
      publishedDate="March 2026"
      readTime="25 min read"
      abstract={
        <>
          <p className="mb-4">
            The Digital Operational Resilience Act (DORA) and GDPR Article 28 represent a
            fundamental regulatory shift in how organizations must manage their ICT supply chains.
            It is no longer sufficient to conduct point-in-time assessments of primary vendors;
            organizations must now maintain continuous oversight of the entire sub-outsourcing
            chain—the N-th party problem.
          </p>
          <p>
            This whitepaper provides an analytical framework for identifying and mitigating supply
            chain contamination. We analyze the regulatory requirements of DORA Chapter V and GDPR
            Article 28, examine the mechanics of concentration risk, and present a technical
            architecture for cryptographic SBOM verification to establish a verifiable chain of
            integrity.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a comprehensive analysis of the DORA and GDPR regulatory texts, NIST C-SCRM guidelines, and technical post-mortems of major supply chain incidents (SolarWinds, Log4j). Data on concentration risk is derived from a 2025 cross-sectoral study of financial SaaS dependencies."
      ctaDemo={{
        title: "Assess your supply chain risk",
        description:
          "Identify hidden 4th-party dependencies and concentration risks in your ICT environment.",
        url: "/demos/third-party-risk-demo",
        buttonText: "Try the Risk Mapper",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
