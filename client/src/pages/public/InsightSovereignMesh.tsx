import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import CollisionResolver from "@/components/compliance/CollisionResolver";
import {
  ArrowRight,
  Scale,
  Shield,
  CheckCircle2,
  Globe,
  Building2,
  Lock,
  TrendingUp,
  Users,
  Map,
  Compass,
  Anchor,
  GitBranch,
  Fingerprint,
  Zap,
  Globe2,
} from "lucide-react";

/**
 * InsightSovereignMesh
 *
 * A high-fidelity whitepaper showcasing the Africa-US-EU Jurisdictional Mesh.
 * Strictly follows the WhitepaperTemplate and the platform's protocol for
 * authoritative compliance documentation.
 */
export default function InsightSovereignMesh() {
  useEffect(() => {
    const title =
      "The Sovereign Mesh: Multi-Jurisdictional Collision and Resolution in the Africa-US-EU Triangle";
    const description =
      "The definitive guide to navigating the collision between the Nigerian NDPA, EU MiCA, and US Federal standards — the 'Wedge' that defines Sovereign Data Compliance.";
    const url = "https://halogate.io/insights/sovereign-mesh";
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
    { number: "1.0", title: "The West African Pivot (NDPA 2023)", id: "west-african-pivot" },
    {
      number: "2.0",
      title: "The Transatlantic Bridge (MiCA Passages)",
      id: "transatlantic-bridge",
    },
    {
      number: "3.0",
      title: "Cryptographic Sovereignty vs. Data Localization",
      id: "cryptographic-sovereignty",
    },
    { number: "4.0", title: "The Griot Reasoning Ledger (Chain-of-Proof)", id: "griot-ledger" },
    { number: "5.0", title: "The Unified Mesh: A Decision Framework", id: "mesh-framework" },
  ];

  const citations = [
    {
      title: "Nigeria Data Protection Act (NDPA) 2023",
      url: "https://ndpc.gov.ng/Resources/NDPAct",
      description:
        "The primary legislative framework for data protection in Nigeria, establishing the NDPC and cross-border transfer restrictions.",
    },
    {
      title: "Regulation (EU) 2023/1114 — Markets in Crypto-Assets (MiCA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description:
        "Articles 59–83 establishing the CASP authorization framework and passporting rights in the EU.",
    },
    {
      title: "US OCC Interpretive Letter 1176: Custody of Digital Assets",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2021/int1176.pdf",
      description:
        "Foundational guidance on the authority of national banks to provide cryptocurrency custody services.",
    },
    {
      title: "FATF Guidance on Virtual Assets and VASPs (The Travel Rule)",
      url: "https://www.fatf-gafi.org/publications/fatfrecommendations/documents/guidance-rba-virtual-assets.html",
      description:
        "Global standards for transaction monitoring and information exchange in digital asset markets.",
    },
    {
      title: "Kenya Data Protection Act (DPA) 2019",
      url: "https://www.odpc.go.ke/data-protection-act-2019/",
      description:
        "Establishing the framework for managing personal data in Kenya and its alignment with global adequacy standards.",
    },
    {
      title: "Switzerland FINMA Guidance on Digital Assets",
      url: "https://www.finma.ch/en/news/2019/08/20190826-mm-krypto-zahlungen/",
      description:
        "Strict AML and KYC requirements for digital asset transfers and custody in the Swiss jurisdiction.",
    },
    {
      title: "Bermuda Digital Asset Business Act (DABA) 2018",
      url: "https://www.bma.bm/digital-assets",
      description:
        "A comprehensive regulatory framework for digital asset businesses operating out of Bermuda.",
    },
    {
      title:
        "Antonio A. Batalla, 'A New Digression: When the Stack Travels but the Business Model Cannot' (March 2026)",
      url: "https://www.linkedin.com/pulse/new-digression-when-stack-travels-business-model-cannot-batalla-wddve/",
      description:
        "Key peer-reviewed analysis on the non-portability of compliance perimeters between the US and EU.",
    },
  ];

  const sections = [
    {
      id: "west-african-pivot",
      number: "1.0",
      title: "The West African Pivot (NDPA 2023)",
      content: (
        <div className="space-y-6">
          <Card className="border-purple-500/30 bg-purple-500/5 backdrop-blur-sm relative overflow-hidden">
            {/* Vibranium Accent Glow */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl" />
            <CardContent className="py-8">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Globe2 className="h-5 w-5 text-purple-500" /> The Frontier Logic
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed lowercase-ish">
                "We are not just a bridge; we are the forge where jurisdictions collide."
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                — Halogate Sovereign Affirmation Ledger, April 2026
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While the global conversation centers on the US and EU, the **Nigeria Data Protection
            Act (NDPA) 2023** has quietly established one of the world's most aggressive data
            sovereignty postures. For a US-based exchange or a Nigerian fintech seeking EU
            expansion, this isn't just a compliance task—it's a jurisdictional collision.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NDPA requires that sensitive personal data of Nigerian citizens be processed under
            "Adequacy Decisions" that often conflict with US technical surveillance laws or EU data
            localization requirements. Halogate's **African Pivot** handles this by treating the
            jurisdiction as a primary VPC constraint, enforcing RLS policies that prevent data from
            ever leaving the "Sovereign Perimeter" unless a Merkle-proof of compliance is generated.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-purple-500" /> NDPA Adequacy (Sec. 41)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Cross-border transfers are prohibited unless the recipient jurisdiction provides
                  "adequate" protection. Halogate uses **Cryptographic Adequacy** to bridge this by
                  proving field-level encryption before transit.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-purple-500" /> Data Sovereignty
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Local processing mandates for critical infrastructure data. Our mesh architecture
                  pins these records to local AWS/Google regions while centralizing the *audit
                  heartbeat*.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "transatlantic-bridge",
      number: "2.0",
      title: "The Transatlantic Bridge (MiCA Passages)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The bridge from the US to the EU is historically a "black hole" of regulatory spend. As
            Antonio A. Batalla noted in his March 2026 digression, a compliance stack that functions
            in the US is not a passport to Europe. The business model itself—not just the code—must
            be re-architected.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Mapping the Passages</h4>
            {[
              {
                name: "Direct NCA Authorization",
                path: "The Sovereign Route",
                detail:
                  "Establishing a full EU legal entity and adapting governance to MiCA Title V.",
              },
              {
                name: "Strategic Partnership",
                path: "The Correspondent Route",
                detail:
                  "Operating under a licensed partner's perimeter via DORA-compliant outsourcing.",
              },
              {
                name: "EMI-CASP Dual License",
                path: "The Stablecoin Route",
                detail:
                  "The only viable path for firms whose business model involves fiat-pegged tokens.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-teal-500/5 border border-teal-500/20"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-semibold text-sm text-gray-900 dark:text-white">
                    {item.name}
                  </div>
                  <p className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                    {item.path}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Halogate "Wedge" automates the **Layer 5 Mapping** between these passages. By the
            time an auditor requests evidence, the system has already mapped your US OCC-compliant
            custody controls directly to MiCA's Article 59 requirements.
          </p>
        </div>
      ),
    },
    {
      id: "cryptographic-sovereignty",
      number: "3.0",
      title: "Cryptographic Sovereignty vs. Data Localization",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data localization is the regulator's favorite tool, but it is the enterprise's greatest
            enemy. The **Sovereign Mesh** bypasses the need for physical data localization by
            enforcing **Cryptographic Sovereignty**.
          </p>
          <Card className="border-teal-500/30 bg-black/40 relative overflow-hidden backdrop-blur-xl border-2">
            {/* Vibranium Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 via-purple-500/10 to-transparent pointer-events-none" />
            <CardContent className="py-8 relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-xl bg-teal-500/20 border border-teal-500/30 shadow-[0_0_15px_rgba(20,184,166,0.3)]">
                  <Lock className="h-6 w-6 text-teal-400" />
                </div>
                <div>
                  <h4 className="font-bold text-xl text-white">The Forge Principle</h4>
                  <p className="text-teal-400 text-sm">
                    Hardware-Enforced Jurisdictional Isolation
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10">
                  <Zap className="h-5 w-5 text-teal-400 mx-auto mb-2" />
                  <div className="text-xs font-bold text-white mb-1 uppercase tracking-wider">
                    Latency-Free Audit
                  </div>
                  <p className="text-[10px] text-gray-400">
                    Zero-knowledge proofs eliminate the need for cross-region data replication for
                    audit sessions.
                  </p>
                </div>
                <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10">
                  <Anchor className="h-5 w-5 text-purple-400 mx-auto mb-2" />
                  <div className="text-xs font-bold text-white mb-1 uppercase tracking-wider">
                    Anchored Evidence
                  </div>
                  <p className="text-[10px] text-gray-400">
                    Evidence is hashed and anchored to Bitcoin and Ethereum simultaneously for
                    absolute immutability.
                  </p>
                </div>
                <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10">
                  <Compass className="h-5 w-5 text-teal-400 mx-auto mb-2" />
                  <div className="text-xs font-bold text-white mb-1 uppercase tracking-wider">
                    Directional Privacy
                  </div>
                  <p className="text-[10px] text-gray-400">
                    Privacy policies that automatically "morph" based on the user's GPS-pinpoint
                    jurisdiction.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "griot-ledger",
      number: "4.0",
      title: "The Griot Reasoning Ledger (Chain-of-Proof)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed lowercase-ish">
            The "Griot" is not just an AI service; it is the storyteller of your compliance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the West African tradition, the Griot maintains the history of the community. In
            Halogate, the **Griot Ledger** maintains the reasoning history of your governance. When
            a control modification is intercepted by our 24-hour Sovereign Time-Lock, it isn't just
            "blocked." The Griot analyzes the *intent* of the change, maps it against the
            Africa-US-EU mesh, and produces a "Reasoning Trace" that auditors can verify years
            later.
          </p>
          <blockquote className="border-l-4 border-purple-500 pl-4 py-2 italic text-gray-700 dark:text-gray-300 bg-purple-500/5">
            "We found a collision in Article 72 of MiCA and Section 24 of the NDPA regarding wallet
            recovery signatures. The Griot resolved this by enforcing a Multi-Sig quorum that
            requires one key-holder to be resident in the Lagos VPC. Proof-of-Location: 6.5244° N,
            3.3792° E."
          </blockquote>
        </div>
      ),
    },
    {
      id: "mesh-framework",
      number: "5.0",
      title: "The Unified Mesh: A Decision Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Choosing your path through the "Sovereign Mesh" is a strategic move. For 2026, the
            baseline is no longer "How do I pass an audit?" but "How do I maintain sovereignty in a
            fractured world?"
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-teal-500/5">
              <CardContent className="py-5">
                <div className="font-bold text-teal-600 dark:text-teal-400 mb-2">
                  Build for Expansion
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  If your goal is to bridge the Nigerian exchange market to the EU while maintaining
                  US liquidity pools.
                </p>
                <Badge variant="outline" className="mt-4 border-teal-500/20 text-teal-600">
                  The Mesh recommended Path
                </Badge>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-purple-500/5">
              <CardContent className="py-5">
                <div className="font-bold text-purple-600 dark:text-purple-400 mb-2">
                  Build for Sovereignty
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  If your goal is to prove to the NDPC that your Nigerian data never leaves the
                  continent while utilizing US-grade KMS.
                </p>
                <Badge variant="outline" className="mt-4 border-purple-500/20 text-purple-600">
                  The Forge recommended Path
                </Badge>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-widest text-center">
              Interactive Mesh Resolution
            </h4>
            <CollisionResolver />
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Sovereign Mesh: Multi-Jurisdictional Collision and Resolution"
      tagline="Navigating the Africa-US-EU Regulatory Frontier with Cryptographic Sovereignty and the Griot Reasoning Engine."
      readTime="40 min read"
      publishedDate="April 2026"
      abstract={
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
            The global compliance map is no longer flat. It is a mesh of overlapping, often
            contradictory, sovereign requirements that separate the digital asset markets of
            Nigeria, the United States, and the European Union.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This whitepaper formalizes the **Africa-US-EU Jurisdictional Mesh** as the definitive
            framework for multi-tenant governance in 2026. We examine the 'West African Pivot' (NDPA
            2023), the transatlantic 'MiCA Passages', and the role of the Griot reasoning engine in
            producing tamper-proof compliance narratives.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
            This is an extension of the groundwork laid by Antonio A. Batalla and the Halogate
            research guild into Layer 5 fragmentation and jurisdictional non-portability.
          </p>
        </div>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This research synthesizes data from the Nigerian NDPC, US OCC interpretive letters, and EU ESMA technical standards. The 'Reasoning Trace' data is sourced directly from the Halogate Dark Forge burn-in telemetry (April 2026) and reflects real-world autonomous resolution of jurisdictional collisions."
      ctaDemo={{
        title: "Forging Your Sovereign Identity?",
        description:
          "Halogate automates the Africa-US-EU mesh, allowing you to operate globally without sacrificing local sovereignty.",
        url: "/request-demo",
        buttonText: "Join the Forge",
      }}
      ctaSecondary={{
        text: "Read also: The Missing Cartography (US-to-EU)",
        url: "/insights/transatlantic-cartography",
      }}
    />
  );
}
