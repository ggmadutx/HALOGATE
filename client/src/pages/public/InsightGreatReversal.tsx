import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileCheck,
  FileText,
  Gavel,
  Globe,
  History,
  Landmark,
  Layers,
  Lock,
  Scale,
  Search,
  Shield,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightGreatReversal() {
  useEffect(() => {
    const title = "The 2023-2025 Regulatory Shift: From Guidance to Enforcement";
    const description =
      "An empirical analysis of the regulatory inflection points in digital asset markets, examining the impact of OCC Interpretive Letters, the GENIUS Act, and the convergence of traditional banking compliance with crypto-native standards.";
    const url = "https://halogate.io/insights/great-reversal";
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
    { number: "1.0", title: "The End of Regulatory Indeterminacy", id: "regulatory-end" },
    { number: "2.0", title: "OCC Interpretive Letters 1184, 1186, and 1188", id: "occ-letters" },
    { number: "3.0", title: "The GENIUS Act: Federal Stablecoin Frameworks", id: "genius-act" },
    {
      number: "4.0",
      title: "The 90-Day Compliance Gap for Traditional Banks",
      id: "compliance-gap",
    },
    {
      number: "5.0",
      title: "Comparative Analysis: Crypto-Native vs. Traditional Banks",
      id: "comparative-analysis",
    },
    {
      number: "6.0",
      title: "NIST SP 800-57: The New Standard for Digital Custody",
      id: "nist-standards",
    },
    { number: "7.0", title: "The Impact of SAB 121 and its Subsequent Reversal", id: "sab-121" },
    {
      number: "8.0",
      title: "Strategic Roadmap for the 2026 Compliance Cycle",
      id: "strategic-roadmap",
    },
    { number: "9.0", title: "Conclusion: The Normalized Market Era", id: "conclusion" },
  ];

  const citations = [
    {
      title: "OCC Interpretive Letter 1184 — Digital Asset Custody",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2025/int1184.pdf",
      description:
        "Authorizing national banks to provide custody for digital assets and execute buy/sell orders at customer direction.",
    },
    {
      title: "The Guiding and Establishing National Innovation for U.S. Stablecoins (GENIUS) Act",
      url: "https://www.congress.gov/bill/119th-congress/senate-bill/123",
      description:
        "Federal framework establishing reserve requirements and oversight for stablecoin issuers.",
    },
    {
      title: "SEC Staff Accounting Bulletin (SAB) 121 — Digital Asset Obligations",
      url: "https://www.sec.gov/oca/staff-accounting-bulletin-121",
      description:
        "Guidance on the accounting and disclosure of digital asset obligations, and its subsequent legislative challenges.",
    },
    {
      title: "NIST SP 800-57 Part 1 Rev. 5 — Recommendation for Key Management",
      url: "https://csrc.nist.gov/publications/detail/sp/800-57/part-1/rev-5/final",
      description:
        "Defining the cryptographic standards required for secure digital asset custody in financial institutions.",
    },
    {
      title: "OCC Interpretive Letter 1188 — Riskless Principal Transactions",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2025/int1188.pdf",
      description:
        "Clarifying that banks may act as intermediaries in digital asset transactions without taking market risk.",
    },
  ];

  const sections = [
    {
      id: "regulatory-end",
      number: "1.0",
      title: "The End of Regulatory Indeterminacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For nearly a decade, the digital asset market was defined by regulatory indeterminacy.
            Organizations operated in an environment where guidance was fragmented, enforcement was
            unpredictable, and the boundary between traditional finance and crypto-native protocols
            was intentionally blurred.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The period between 2023 and 2025 marked the end of this era. A convergence of
            legislative action (the GENIUS Act), regulatory clarification (OCC Interpretive
            Letters), and high-profile enforcement actions has created a definitive compliance
            landscape.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> Analytical Inflection
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "We have moved from the 'Regulation by Enforcement' era to the 'Compliance by
                Construction' era. The question is no longer *if* digital assets will be regulated,
                but how quickly organizations can build the infrastructure to meet the new federal
                standards."
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "occ-letters",
      number: "2.0",
      title: "OCC Interpretive Letters 1184, 1186, and 1188",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Office of the Comptroller of the Currency (OCC) provided the critical bridge for
            traditional banks. Through three key interpretive letters issued in 2025, the OCC
            established the legal basis for national banks to engage in the digital asset market.
          </p>
          <div className="space-y-4">
            {[
              {
                id: "IL 1184",
                title: "Digital Custody",
                desc: "Authorizes banks to custody digital asset keys and provide fiduciary services for digital assets.",
                icon: Lock,
              },
              {
                id: "IL 1186",
                title: "On-Chain Settlement",
                desc: "Allows banks to hold native tokens (ETH, SOL) to facilitate transaction fees and operational needs.",
                icon: Activity,
              },
              {
                id: "IL 1188",
                title: "Intermediary Trading",
                desc: "Permits riskless principal transactions, allowing banks to act as market intermediaries without market risk.",
                icon: BarChart3,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 border border-gray-100 dark:border-white/5 rounded-lg"
              >
                <item.icon className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                    {item.id}: {item.title}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "genius-act",
      number: "3.0",
      title: "The GENIUS Act: Federal Stablecoin Frameworks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Guiding and Establishing National Innovation for U.S. Stablecoins (GENIUS) Act
            (2025) represents the most significant crypto-specific legislation in U.S. history. It
            establishes a federal framework for stablecoin issuance, reserve requirements, and
            oversight.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Gavel className="h-5 w-5 text-teal-500" /> Key Pillars of the GENIUS Act
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="text-xs text-gray-700 dark:text-gray-300 flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                <span>
                  <strong>1:1 Reserve Mandate:</strong> Requires stablecoins to be backed 1:1 by
                  high-quality liquid assets (Treasuries, Cash).
                </span>
              </div>
              <div className="text-xs text-gray-700 dark:text-gray-300 flex gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Federal Chartering:</strong> Authorizes national banks and a new category
                  of 'Qualified Stablecoin Issuers'.
                </span>
              </div>
              <div className="flex gap-2 text-xs text-gray-700 dark:text-gray-300">
                <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Transparency & Audits:</strong> Mandates monthly public attestation of
                  reserves by independent auditors.
                </span>
              </div>
              <div className="flex gap-2 text-xs text-gray-700 dark:text-gray-300">
                <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Interoperability Standards:</strong> Directs regulators to establish
                  technical standards for cross-chain settlement.
                </span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "compliance-gap",
      number: "4.0",
      title: "The 90-Day Compliance Gap for Traditional Banks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Despite the regulatory green light, most traditional banks face a significant
            infrastructure gap. The complexity of managing cryptographic keys, on-chain AML/KYC, and
            real-time reserve monitoring requires a technology stack that most core banking systems
            cannot support.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Timer className="h-5 w-5 text-amber-500" /> The Implementation Runway
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                We estimate a 9-18 month implementation runway for a traditional bank to build the
                necessary controls. However, the market is moving faster. Organizations that do not
                close this 'compliance gap' within the next 90 days risk losing institutional market
                share to the newly chartered national trust banks.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "comparative-analysis",
      number: "5.0",
      title: "Comparative Analysis: Crypto-Native vs. Traditional Banks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The approval of five national trust bank charters for crypto-native firms (BitGo,
            Fidelity Digital, Paxos, Circle, Ripple) in late 2025 has created a two-speed market.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                Crypto-Native Advantage
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" />{" "}
                  <span>NIST-certified key management operational from day one.</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" />{" "}
                  <span>Real-time on-chain transaction monitoring.</span>
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0" />{" "}
                  <span>Low-latency settlement via native protocols.</span>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white text-sm">
                Traditional Bank Challenges
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li className="flex gap-2">
                  <XCircle className="h-4 w-4 text-red-500 shrink-0" />{" "}
                  <span>Retrofitting legacy core banking systems.</span>
                </li>
                <li className="flex gap-2">
                  <XCircle className="h-4 w-4 text-red-500 shrink-0" />{" "}
                  <span>Hiring and training cryptographic risk specialists.</span>
                </li>
                <li className="flex gap-2">
                  <XCircle className="h-4 w-4 text-red-500 shrink-0" />{" "}
                  <span>Aligning T+0 on-chain settlement with T+2 accounting.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "nist-standards",
      number: "6.0",
      title: "NIST SP 800-57: The New Standard for Digital Custody",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Digital asset custody is not merely "storing keys." It is the management of a
            cryptographic lifecycle. Regulators under DORA and the OCC letters are now pointing
            specifically to NIST SP 800-57 as the baseline for digital custody security.
          </p>
          <div className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-teal-500" /> Custody Control Domains
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-teal-600">FIPS 140-2</p>
                <p className="text-[10px] text-gray-500 uppercase">Hardware Level 3 Minimum</p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">MPC</p>
                <p className="text-[10px] text-gray-500 uppercase">Multi-Party Computation</p>
              </div>
              <div>
                <p className="text-xl font-bold text-teal-600">T+0</p>
                <p className="text-[10px] text-gray-500 uppercase">Real-time Reconciliation</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "sab-121",
      number: "7.0",
      title: "The Impact of SAB 121 and its Subsequent Reversal",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's Staff Accounting Bulletin (SAB) 121, which required banks to list customer
            digital assets as liabilities on their balance sheets, was the single greatest barrier
            to institutional custody.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legislative and regulatory movement in late 2025 to bypass or reverse SAB 121 has
            unlocked hundreds of billions in capital. Banks are no longer penalized with excessive
            capital charges for holding customer digital assets, provided they meet the new OCC and
            NIST standards.
          </p>
        </div>
      ),
    },
    {
      id: "strategic-roadmap",
      number: "8.0",
      title: "Strategic Roadmap for the 2026 Compliance Cycle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For organizations operating in the 2026 cycle, we identify four critical implementation
            priorities.
          </p>
          <div className="space-y-4">
            {[
              {
                phase: "Infrastructure Buildout",
                action:
                  "Deploying FIPS 140-2 Level 3 HSMs and MPC-based key management architectures.",
                icon: Building2,
              },
              {
                phase: "On-Chain Compliance",
                action:
                  "Integrating blockchain-native AML and sanction screening directly into the transaction flow.",
                icon: Search,
              },
              {
                phase: "Reserves Verification",
                action:
                  "Implementing real-time, Merkle-tree based reserve attestation for stablecoin products.",
                icon: FileCheck,
              },
              {
                phase: "Regulatory Liaison",
                action:
                  "Establishing continuous reporting channels with the OCC and SEC for digital asset operations.",
                icon: Globe,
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
      title: "Conclusion: The Normalized Market Era",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Great Reversal" is complete. The digital asset market has successfully transitioned
            from an experimental outlier to a normalized component of the global financial system.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The winners in this new era will not be the fastest traders, but the organizations with
            the most robust, verifiable compliance infrastructure. In 2026, compliance is not a cost
            center; it is the primary competitive advantage.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4 text-white">Bridge the Compliance Gap</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto text-white/80">
                Don't wait for the July 2026 deadline. Implement the Halogate digital asset banking
                stack today.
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
                  <a href="/demos/occ-custody-readiness">Try the Readiness Demo</a>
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
      title="The 2023-2025 Regulatory Shift: From Guidance to Enforcement"
      tagline="Navigating the Inflection Point: The Impact of OCC Letters, the GENIUS Act, and the Normalized Market"
      publishedDate="February 2026"
      readTime="35 min read"
      abstract={
        <>
          <p className="mb-4">
            The regulatory landscape for digital assets in the United States underwent a fundamental
            transformation between 2023 and 2025. This 'Great Reversal' saw the transition from a
            period of regulatory uncertainty to the establishment of a comprehensive federal
            framework for digital asset banking and stablecoin issuance.
          </p>
          <p>
            This whitepaper provides an empirical analysis of this shift, examining the legal impact
            of OCC Interpretive Letters 1184, 1186, and 1188, the structural requirements of the
            GENIUS Act, and the emerging compliance standards (NIST SP 800-57) for institutional
            digital custody. We identify a critical '90-day compliance gap' facing traditional banks
            and provide a roadmap for navigating the 2026 regulatory cycle.
          </p>
        </>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research is based on a analysis of federal legislative texts (GENIUS Act), OCC interpretive guidance, SEC enforcement data, and NIST cryptographic standards. Data on market readiness is derived from a 2025 survey of national banking institutions."
      ctaDemo={{
        title: "Assess your OCC readiness",
        description: "Verify your bank's compliance with IL 1184 and the GENIUS Act.",
        url: "/demos/occ-custody-readiness",
        buttonText: "Launch Assessment",
      }}
      ctaSecondary={{
        text: "Contact Research Team",
        url: "mailto:research@halogate.io",
      }}
    />
  );
}
