import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  Shield,
  Lock,
  AlertTriangle,
  TrendingDown,
  DollarSign,
  BarChart3,
  Users,
  Building2,
  Scale,
  Landmark,
  XCircle,
  Timer,
  Layers,
  Eye,
  Search,
  ShieldCheck,
  ShieldAlert,
  Server,
  Key,
  Globe,
  BookOpen,
  ClipboardCheck,
  Target,
  Zap,
} from "lucide-react";

export default function InsightGreatReversal() {
  useEffect(() => {
    document.title = "The 90-Day Compliance Gap | Halogate Research Whitepaper";
    const metaDescription = document.querySelector('meta[name="description"]');
    const descriptionContent =
      "How OCC Interpretive Letters 1184, 1186, and 1188 created a two-speed market for digital asset banking. Analysis of the compliance gap and 90-day action plan for traditional banks before July 2026 GENIUS Act rules.";
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:title");
      meta.content = "The 90-Day Compliance Gap: OCC Letters & the Two-Speed Market | Halogate";
      document.head.appendChild(meta);
    }

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:description");
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }

    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "The 90-Day Compliance Gap" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-great-reversal">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button variant="ghost" size="icon" data-testid="button-back" asChild>
              <Link href="/insights">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
          </div>
          {/* Header */}
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" />
                Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                35 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" />
                February 2026
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The 90-Day Compliance Gap
            </h1>

            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              How OCC Interpretive Letters 1184, 1186, and 1188 Created a Two-Speed Market
              {"\u2014"}And What Traditional Banks Must Do Before July 2026
            </p>

            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Bridging the divide between traditional banking compliance infrastructure and the
              crypto-native regulatory frameworks reshaping U.S. financial services
            </p>
          </div>

          {/* Abstract Box */}
          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The regulatory landscape for digital assets in U.S. banking has fundamentally shifted. Between
                May and December 2025, the Office of the Comptroller of the Currency (OCC) issued three
                interpretive letters{"\u2014"}IL 1184, IL 1186, and IL 1188{"\u2014"}that collectively authorized national
                banks to custody digital assets, hold native blockchain tokens, and execute riskless principal
                crypto transactions. In parallel, the OCC conditionally approved five national trust bank
                charters for crypto-native firms including BitGo, Paxos, and Ripple.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                Traditional banks now face a narrowing window to build compliance infrastructure before GENIUS
                Act (Public Law 119-27) final rules arrive in July 2026. This whitepaper quantifies the
                compliance controls gap, maps the new regulatory framework, and provides a concrete 90-day
                action plan for banks that cannot afford to wait.
              </p>
            </CardContent>
          </Card>

          {/* Table of Contents */}
          <Card className="my-12 border-gray-200 dark:border-white/10">
            <CardContent className="py-6">
              <h3 className="font-bold mb-4 text-gray-900 dark:text-white">Table of Contents</h3>
              <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2"><span className="font-mono">1.0</span> <a href="#executive-summary" className="hover:text-teal-500">Executive Summary</a></li>
                <li className="flex gap-2"><span className="font-mono">2.0</span> <a href="#regulatory-inflection" className="hover:text-teal-500">The Regulatory Inflection Point: Three Letters That Changed Everything</a></li>
                <li className="flex gap-2"><span className="font-mono">3.0</span> <a href="#five-trust-banks" className="hover:text-teal-500">The Five New National Trust Banks: A Competitive Analysis</a></li>
                <li className="flex gap-2"><span className="font-mono">4.0</span> <a href="#compliance-controls-gap" className="hover:text-teal-500">The Compliance Controls Gap</a></li>
                <li className="flex gap-2"><span className="font-mono">5.0</span> <a href="#framework-mapping" className="hover:text-teal-500">Framework Mapping: The New Compliance Stack</a></li>
                <li className="flex gap-2"><span className="font-mono">6.0</span> <a href="#readiness-checklist" className="hover:text-teal-500">The 90-Day Readiness Checklist</a></li>
                <li className="flex gap-2"><span className="font-mono">7.0</span> <a href="#economic-impact" className="hover:text-teal-500">Economic Impact Analysis</a></li>
                <li className="flex gap-2"><span className="font-mono">8.0</span> <a href="#risk-assessment" className="hover:text-teal-500">Risk Assessment: What Happens If You Wait</a></li>
                <li className="flex gap-2"><span className="font-mono">9.0</span> <a href="#conclusion" className="hover:text-teal-500">Conclusion & Recommendations</a></li>
              </ol>
            </CardContent>
          </Card>

          {/* Quick CTA */}
          <div className="mb-12 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Assess your OCC readiness now</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Interactive custody compliance self-assessment</p>
              </div>
              <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" data-testid="button-cta-occ-demo" asChild>
                <Link href="/demos/occ-custody-readiness">
                  Try the Readiness Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

          {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none">

            {/* Section 1: Executive Summary */}
            <div id="executive-summary">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">1.0</span> Executive Summary
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                In December 2025, the OCC conditionally approved national trust bank charters for five
                crypto-native companies: BitGo Bank & Trust, Fidelity Digital Assets, Paxos Trust Company,
                First National Digital (part of Circle Group), and Ripple National Trust. These firms can now
                operate nationwide under a federal charter, custody digital assets for institutional and retail
                clients, execute buy and sell orders, settle blockchain transactions, and{"\u2014"}under the GENIUS Act
                signed into law in July 2025{"\u2014"}issue and manage stablecoins backed by U.S. Treasury reserves.
              </p>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Meanwhile, the vast majority of the roughly 4,500 national banks and federal savings
                associations supervised by the OCC have not formed a digital assets committee, have not
                assessed how the three interpretive letters apply to their operations, and have not begun
                building the compliance infrastructure required to offer digital asset services{"\u2014"}or even to
                evaluate the risks those services pose to their existing business.
              </p>

              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">The Two-Speed Market at a Glance</h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-2 flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        Crypto-Native Banks
                      </h5>
                      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Purpose-built compliance from day one</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>NIST 800-57 key management operational</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Blockchain-native AML/OFAC screening</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>National trust bank charter secured</span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-semibold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Traditional Banks
                      </h5>
                      <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>No digital asset committee formed</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>No cryptographic key management</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>AML systems not blockchain-aware</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>12-18 months to build in-house</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                This whitepaper analyzes the compliance gap between these two classes of institutions,
                maps the new regulatory framework created by the convergence of OCC interpretive letters,
                the GENIUS Act, and NIST standards, and provides a concrete 90-day action plan for
                traditional banks that need to move quickly. The clock is ticking: GENIUS Act final
                implementing rules are expected by July 2026, and banks without adequate digital asset risk
                frameworks will face heightened supervisory scrutiny.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 2: The Regulatory Inflection Point */}
            <div id="regulatory-inflection">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">2.0</span> The Regulatory Inflection Point: Three Letters That Changed Everything
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Between May and December 2025, the OCC issued three interpretive letters that collectively
                dismantled the regulatory barriers preventing national banks from engaging with digital
                assets. Each letter built on the previous one, creating an increasingly permissive framework
                that culminated in full authorization for banks to act as intermediaries in crypto
                transactions.
              </p>

              {/* Timeline */}
              <Card className="my-8 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-8">
                  <h4 className="font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
                    <Timer className="h-5 w-5 text-teal-500" />
                    Regulatory Timeline: May 2025 - February 2026
                  </h4>
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-teal-500 flex-shrink-0 mt-1.5" />
                        <div className="w-0.5 h-full bg-teal-500/30" />
                      </div>
                      <div className="pb-6">
                        <p className="font-semibold text-gray-900 dark:text-white">May 2025 - Interpretive Letter 1184</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          National banks may provide custody for digital assets and execute buy/sell orders at
                          customer direction. Banks can outsource custody and trade execution to qualified
                          third-party sub-custodians with appropriate risk management and due diligence
                          controls in place.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-teal-500 flex-shrink-0 mt-1.5" />
                        <div className="w-0.5 h-full bg-teal-500/30" />
                      </div>
                      <div className="pb-6">
                        <p className="font-semibold text-gray-900 dark:text-white">July 2025 - GENIUS Act Signed into Law</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          The Guiding and Establishing National Innovation for U.S. Stablecoins Act (Public
                          Law 119-27) establishes a federal framework for stablecoin issuance, reserve
                          requirements, and oversight. National banks and national trust banks are authorized
                          as permitted stablecoin issuers.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-teal-500 flex-shrink-0 mt-1.5" />
                        <div className="w-0.5 h-full bg-teal-500/30" />
                      </div>
                      <div className="pb-6">
                        <p className="font-semibold text-gray-900 dark:text-white">November 2025 - Interpretive Letter 1186</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Banks may hold native blockchain tokens such as ETH and SOL to pay gas fees for
                          customer transactions. Banks may also hold small amounts of crypto as principal to
                          facilitate operational needs. This letter resolved a critical operational question:
                          banks no longer need to rely solely on third parties to fund transaction fees on
                          public blockchains.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-teal-500 flex-shrink-0 mt-1.5" />
                        <div className="w-0.5 h-full bg-teal-500/30" />
                      </div>
                      <div className="pb-6">
                        <p className="font-semibold text-gray-900 dark:text-white">December 2025 - Interpretive Letter 1188</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Banks may act as intermediaries in riskless principal crypto transactions. This
                          allows banks to facilitate customer trades by simultaneously buying and selling
                          digital assets without taking market risk{"\u2014"}the same model used in fixed income and
                          foreign exchange markets for decades.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-teal-500 flex-shrink-0 mt-1.5" />
                        <div className="w-0.5 h-full bg-teal-500/30" />
                      </div>
                      <div className="pb-6">
                        <p className="font-semibold text-gray-900 dark:text-white">December 2025 - Five National Trust Bank Charters Approved</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          OCC conditionally approves national trust bank charters for BitGo, Fidelity
                          Digital Assets, Paxos, First National Digital (Circle), and Ripple. All five
                          received conditional approval within approximately six months of application.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-amber-500 flex-shrink-0 mt-1.5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">January 8, 2026 - Proposed Rule: 12 CFR 5.20 Amendment</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          OCC proposes amending 12 CFR 5.20 to clarify that national trust banks are not
                          limited to fiduciary activities and may engage in the full range of trust-related
                          banking activities. Public comment deadline: February 11, 2026.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">What the Letters Mean Together</h3>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Taken individually, each letter addresses a narrow operational question. Taken together, they
                create a comprehensive authorization framework: banks can custody crypto (IL 1184), fund
                blockchain operations (IL 1186), and trade as intermediaries (IL 1188). Combined with the
                GENIUS Act's stablecoin provisions, national banks and national trust banks now have a
                regulatory path to offer a full suite of digital asset services.
              </p>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The speed of this transformation cannot be overstated. As recently as early 2024, the OCC's
                stance{"\u2014"}inherited from the prior administration's SAB 121 and related guidance{"\u2014"}effectively
                discouraged banks from engaging with digital assets. In less than 18 months, the regulatory
                posture has reversed completely. Banks that were waiting for regulatory clarity no longer have
                that excuse.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 3: The Five New National Trust Banks */}
            <div id="five-trust-banks">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">3.0</span> The Five New National Trust Banks: A Competitive Analysis
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The five firms that received conditional national trust bank charters represent some of
                the most established names in digital asset infrastructure. Each brings deep technical
                expertise, existing institutional client relationships, and{"\u2014"}critically{"\u2014"}compliance
                infrastructure that was purpose-built for digital assets rather than retrofitted from
                traditional banking systems.
              </p>

              <div className="grid gap-4 my-8">
                {[
                  {
                    name: "BitGo Bank & Trust",
                    type: "De novo charter",
                    services: "Custody, settlement, stablecoin services",
                    detail: "Institutional-grade multi-signature custody with insurance coverage. Serves over 700 institutional clients globally.",
                  },
                  {
                    name: "Fidelity Digital Assets",
                    type: "Conversion (NY trust company)",
                    services: "Custody, settlement, fiduciary services",
                    detail: "Backed by Fidelity Investments' $4.9 trillion AUM. Converts existing New York trust charter to national trust bank.",
                  },
                  {
                    name: "Paxos Trust Company",
                    type: "Conversion (NY trust company)",
                    services: "Stablecoin issuance, custody",
                    detail: "Issuer of USDP stablecoin and infrastructure provider for PayPal's PYUSD. Regulated stablecoin issuance since 2018.",
                  },
                  {
                    name: "First National Digital (Circle)",
                    type: "Part of Circle Group",
                    services: "Custody, stablecoin reserve management",
                    detail: "Circle issues USDC, the second-largest stablecoin by market capitalization. First National Digital manages reserve custody and compliance.",
                  },
                  {
                    name: "Ripple National Trust",
                    type: "De novo charter",
                    services: "Custody, trade execution, brokerage",
                    detail: "Ripple's institutional custody and brokerage arm. Leverages RippleNet's cross-border payment infrastructure for digital asset settlement.",
                  },
                ].map((bank, index) => (
                  <Card key={index} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <Building2 className="h-5 w-5 text-teal-500 flex-shrink-0" />
                            <h4 className="font-bold text-gray-900 dark:text-white">{bank.name}</h4>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{bank.detail}</p>
                        </div>
                        <div className="sm:text-right flex-shrink-0">
                          <Badge variant="outline" className="bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 mb-1">
                            {bank.type}
                          </Badge>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{bank.services}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Competitive Implications
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    All five charters were conditionally approved within approximately six months of
                    application{"\u2014"}an unprecedented pace for the OCC. This signals clear regulatory intent
                    to accelerate digital asset banking infrastructure.
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    These firms have purpose-built compliance from day one. Their technology stacks,
                    risk frameworks, and operational procedures were designed around blockchain
                    operations. Traditional banks, by contrast, need to retrofit decades of legacy
                    infrastructure{"\u2014"}core banking systems, risk management platforms, AML tools, and
                    internal audit processes{"\u2014"}to accommodate an entirely new asset class with unique
                    custody, settlement, and security requirements.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 4: The Compliance Controls Gap */}
            <div id="compliance-controls-gap">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">4.0</span> The Compliance Controls Gap
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The OCC's interpretive letters and the GENIUS Act do not merely create new opportunities;
                they create new obligations. Any national bank that offers or plans to offer digital asset
                services must demonstrate adequate controls across six critical risk domains. The gap between
                what crypto-native firms already have and what traditional banks need to build is substantial.
              </p>

              {/* Gap 1: Technology Risk */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Key className="h-5 w-5 text-teal-500" />
                  4.1 Technology Risk: Cryptographic Key Management
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>HSM-backed key generation per NIST SP 800-57</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Multi-party computation (MPC) for key sharding</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Automated key rotation and lifecycle management</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Disaster recovery with geographically distributed backups</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Asymmetric key infrastructure (not just symmetric TLS keys)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Blockchain-specific signing ceremonies and approval workflows</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Cold, warm, and hot wallet segregation policies</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Seed phrase and private key recovery procedures</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Gap 2: Operational Risk */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Server className="h-5 w-5 text-teal-500" />
                  4.2 Operational Risk: Wallet Security & Transaction Monitoring
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Real-time on-chain transaction monitoring</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Multi-signature authorization for high-value transfers</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Automated reconciliation between on-chain and off-chain ledgers</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Blockchain node infrastructure or RPC provider agreements</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Wallet address whitelisting and governance procedures</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Smart contract interaction policies and review processes</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Gap 3: Cybersecurity */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-teal-500" />
                  4.3 Cybersecurity: Blockchain-Specific Attack Vectors
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Defenses against address poisoning and phishing attacks</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Smart contract audit and vulnerability assessment programs</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>MEV (Maximal Extractable Value) protection mechanisms</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Blockchain-specific threat models and penetration testing</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>DeFi interaction security reviews and approval gates</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Incident response playbooks for private key compromise</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Gap 4: Liquidity Risk */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-teal-500" />
                  4.4 Liquidity Risk: Crypto Volatility Management
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Real-time mark-to-market valuation systems</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Volatility-adjusted capital reserve models</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Stablecoin reserve attestation frameworks</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Crypto-specific stress testing and scenario analysis</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Gas fee volatility management for IL 1186 compliance</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Intraday settlement risk monitoring for blockchain transactions</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Gap 5: Illicit Finance */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Eye className="h-5 w-5 text-teal-500" />
                  4.5 Illicit Finance Risk: AML/Sanctions Screening
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Blockchain analytics for wallet risk scoring (Chainalysis, Elliptic)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>OFAC SDN list cross-referencing against blockchain addresses</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Travel Rule compliance for crypto-to-crypto transfers (FATF R.16)</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Integration of blockchain analytics into existing BSA/AML systems</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Wallet-to-customer identity mapping and KYC procedures</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>SAR filing procedures specific to on-chain suspicious activity</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Gap 6: Third-Party */}
              <div className="my-8">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-teal-500" />
                  4.6 Third-Party Vendor Oversight
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-teal-500/20 bg-teal-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-teal-600 dark:text-teal-400 mb-3 text-sm">Crypto-Native Banks Have</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>In-house custody technology (no outsourcing required)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>Established vendor due diligence for blockchain infrastructure</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-red-500/20 bg-red-500/5">
                    <CardContent className="py-5">
                      <h5 className="font-semibold text-red-600 dark:text-red-400 mb-3 text-sm">Traditional Banks Must Build</h5>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Sub-custodian due diligence per OCC Bulletin 2023-17</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>SLA and audit right provisions for crypto custody vendors</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span>Concentration risk assessment for blockchain service providers</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 5: Framework Mapping */}
            <div id="framework-mapping">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">5.0</span> Framework Mapping: The New Compliance Stack
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The new minimum compliance standard for digital asset banking sits at the intersection of
                three regulatory and standards frameworks. Banks must satisfy all three simultaneously{"\u2014"}no
                single framework alone is sufficient.
              </p>

              <div className="grid md:grid-cols-3 gap-4 my-8">
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6 text-center">
                    <Landmark className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">OCC Custody Handbook</h4>
                    <p className="text-3xl font-bold text-teal-500 mb-1">18</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Required Controls</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      Asset safekeeping, segregation, recordkeeping, insurance, internal controls, reporting
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6 text-center">
                    <Key className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">NIST SP 800-57</h4>
                    <p className="text-3xl font-bold text-teal-500 mb-1">20</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Key Management Controls</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      Key generation, distribution, storage, rotation, destruction, compromise recovery
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6 text-center">
                    <Scale className="h-8 w-8 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">GENIUS Act</h4>
                    <p className="text-3xl font-bold text-teal-500 mb-1">68</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Stablecoin Requirements</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      Reserve composition, attestation, redemption rights, transparency, risk management
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="my-8 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
                <CardContent className="py-6">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                        106 Unique Controls When Deduplicated
                      </h4>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        When overlapping requirements across the three frameworks are consolidated, banks
                        face 106 unique controls they must implement, test, and evidence. Many banks
                        currently have zero of these in place for digital asset operations.
                      </p>
                    </div>
                    <div className="text-center flex-shrink-0">
                      <p className="text-4xl font-bold text-teal-500">106</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Unique Controls</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="my-8 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                    <Layers className="h-5 w-5 text-teal-500" />
                    Halogate Controls Library Coverage
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    Halogate's compliance platform maintains a controls library of 2,000+ controls mapped
                    across 75+ regulatory frameworks. All 106 controls required by the OCC/NIST/GENIUS Act
                    convergence are included, pre-mapped, and ready for implementation with automated
                    evidence collection and audit trail generation.
                  </p>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-teal-500">2,000+</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Controls</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-teal-500">75+</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Frameworks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-teal-500">100%</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Coverage</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 6: 90-Day Readiness Checklist */}
            <div id="readiness-checklist">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">6.0</span> The 90-Day Readiness Checklist
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The following action plan is designed for traditional banks that need to build digital asset
                compliance infrastructure within a 90-day window. Each phase builds on the previous one,
                creating a structured path from initial assessment to OCC examination readiness.
              </p>

              {/* Phase 1 */}
              <div className="my-8">
                <Card className="border-teal-500/20">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                      <Target className="h-5 w-5 text-teal-500" />
                      Phase 1: Assessment & Strategy (Days 1-30)
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Foundation and gap identification</p>
                    <div className="space-y-3">
                      {[
                        "Form a Digital Assets Committee with representation from compliance, risk, legal, IT, and business lines",
                        "Inventory current controls: map existing BSA/AML, cybersecurity, and custody controls to identify reusable components",
                        "Assess OCC interpretive letter applicability: determine which of IL 1184, 1186, and 1188 apply to your planned or existing digital asset activities",
                        "Conduct initial gap assessment against the 106-control framework (OCC Custody + NIST 800-57 + GENIUS Act)",
                        "Identify third-party custody or sub-custody partners if outsourcing is part of the strategy",
                        "Engage external counsel to review regulatory obligations and board reporting requirements",
                        "Draft a board-level digital asset strategy memo with risk appetite statement",
                      ].map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/10 text-teal-500 text-xs font-bold flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{step}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Phase 2 */}
              <div className="my-8">
                <Card className="border-teal-500/20">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-teal-500" />
                      Phase 2: Infrastructure Build (Days 31-60)
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Technical implementation and control deployment</p>
                    <div className="space-y-3">
                      {[
                        "Implement cryptographic key management infrastructure per NIST SP 800-57 (HSM procurement, key ceremony procedures, backup protocols)",
                        "Deploy blockchain transaction monitoring tools integrated with existing AML/sanctions screening platforms",
                        "Establish custody controls: segregation of duties, multi-signature wallets, cold/warm/hot storage policies",
                        "Build AML screening capabilities for blockchain addresses using chain analytics providers (e.g., Chainalysis, Elliptic, TRM Labs)",
                        "Develop wallet governance policies: address whitelisting, transaction limits, approval workflows",
                        "Configure liquidity risk monitoring for any crypto positions held under IL 1186 authorization",
                        "Integrate OFAC SDN screening for blockchain wallet addresses into existing compliance workflows",
                      ].map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/10 text-teal-500 text-xs font-bold flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{step}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Phase 3 */}
              <div className="my-8">
                <Card className="border-teal-500/20">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-teal-500" />
                      Phase 3: Validation & Documentation (Days 61-90)
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Testing, evidence generation, and examination preparation</p>
                    <div className="space-y-3">
                      {[
                        "Conduct comprehensive gap assessment: verify all 106 controls are implemented, documented, and evidenced",
                        "Generate cryptographically anchored audit evidence for each control (timestamps, hash proofs, chain of custody)",
                        "Submit digital asset compliance package to internal audit for independent review",
                        "Prepare OCC examination materials: control inventory, risk assessment documentation, board minutes, policy suite",
                        "Execute tabletop exercises for key compromise, wallet breach, and blockchain fork scenarios",
                        "Finalize third-party vendor oversight documentation (if applicable) per OCC Bulletin 2023-17",
                        "Present readiness assessment to the Board or Board Risk Committee with remediation timeline for any remaining gaps",
                      ].map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-teal-500/10 text-teal-500 text-xs font-bold flex-shrink-0 mt-0.5">
                            {i + 1}
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{step}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 7: Economic Impact Analysis */}
            <div id="economic-impact">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">7.0</span> Economic Impact Analysis
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The cost of building digital asset compliance infrastructure varies dramatically depending
                on approach. Banks face a fundamental build-versus-buy decision with significant implications
                for timeline, capital expenditure, and operational risk.
              </p>

              <div className="grid md:grid-cols-3 gap-4 my-8">
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-red-500" />
                      In-House Build
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-2xl font-bold text-red-500">$2-5M</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Initial build cost</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-red-500">$500K-$1M</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Annual maintenance</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-red-500">12-18 months</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Implementation timeline</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">
                      Requires hiring blockchain engineers, compliance specialists, and building custom
                      infrastructure. High execution risk and ongoing talent retention challenges.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-teal-500" />
                      Platform Approach
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-2xl font-bold text-teal-500">$50-150K</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Annual platform cost</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-teal-500">Included</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Updates and maintenance</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-teal-500">90 days</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Implementation timeline</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">
                      Pre-built controls library, automated evidence collection, and continuous framework
                      updates. Reduces execution risk and accelerates time to compliance.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-amber-500" />
                      Cost of Inaction
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-lg font-bold text-amber-500">Revenue Loss</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Customers migrating to banks that offer digital asset services
                        </p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-amber-500">Regulatory Penalties</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Consent orders for inadequate risk management controls
                        </p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-amber-500">Reputational Damage</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Perceived as technologically behind by institutional clients
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The economics strongly favor a platform approach for most institutions. The 90-day
                implementation timeline aligns with the GENIUS Act regulatory window, and the annual cost
                represents a fraction of the $2-5M required for an in-house build{"\u2014"}before accounting for
                ongoing maintenance, talent costs, and the opportunity cost of a 12-18 month delay.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 8: Risk Assessment */}
            <div id="risk-assessment">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">8.0</span> Risk Assessment: What Happens If You Wait
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The consequences of inaction compound over time. Banks that delay building digital asset
                compliance infrastructure face escalating risks across four dimensions.
              </p>

              <div className="space-y-4 my-8">
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-red-500" />
                      Customer Migration
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      Institutional clients increasingly require their banking partners to support digital
                      asset custody and settlement. Asset managers, hedge funds, and corporate treasuries
                      are evaluating banks based on their digital asset capabilities. When five
                      crypto-native firms offer these services under a national trust bank charter with
                      full FDIC-insured deposit capabilities, the value proposition for institutional
                      clients to migrate becomes compelling. Banks without digital asset services risk
                      losing their most sophisticated and profitable client segments.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      Regulatory Scrutiny
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      The OCC has made its position clear through three interpretive letters and five
                      charter approvals: digital assets are part of the banking system. Banks that have
                      not even assessed how these letters apply to their operations may face examiner
                      questions about their risk assessment practices. The OCC expects banks to evaluate
                      emerging risks proactively{"\u2014"}including risks from new technologies and market
                      developments{"\u2014"}as part of their ongoing risk management obligations under 12 CFR
                      Part 30 (Safety and Soundness Standards).
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      Competitive Disadvantage
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      The five new national trust banks have purpose-built technology stacks, deep
                      blockchain expertise, and a first-mover advantage in the market. Each month of
                      delay widens the gap. BitGo, Paxos, and Ripple are not waiting for traditional
                      banks to catch up{"\u2014"}they are actively building institutional client relationships
                      and expanding their service offerings. By the time GENIUS Act final rules are
                      published in mid-2026, the competitive landscape may already be defined.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-red-500" />
                      Charter Expansion
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      The five approved charters may be just the beginning. The OCC's proposed amendment
                      to 12 CFR 5.20 signals a willingness to expand the activities permissible for
                      national trust banks. Additional crypto-native firms are expected to apply for
                      charters in 2026, further intensifying competition. Every new entrant with a
                      federal charter is a potential competitor that traditional banks are not prepared to
                      face.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 9: Conclusion */}
            <div id="conclusion">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">9.0</span> Conclusion & Recommendations
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The U.S. banking system is splitting into two tiers: institutions that are building digital
                asset capabilities and institutions that are not. The OCC's interpretive letters, the
                GENIUS Act, and the five new national trust bank charters have eliminated the regulatory
                ambiguity that once justified inaction. The question is no longer whether banks should
                engage with digital assets, but how quickly they can build the compliance infrastructure
                to do so safely.
              </p>

              <Card className="my-8 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">Three Key Takeaways</h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-500/10 text-teal-500 font-bold flex-shrink-0">
                        1
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">The regulatory framework now exists</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Between OCC Interpretive Letters 1184, 1186, and 1188, the GENIUS Act, and
                          existing standards like NIST SP 800-57, banks have a clear compliance roadmap.
                          The excuse of "regulatory uncertainty" is no longer available.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-500/10 text-teal-500 font-bold flex-shrink-0">
                        2
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">Crypto-native firms have a head start, but banks have advantages</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Traditional banks possess institutional trust built over decades, existing
                          deposit relationships, regulatory relationships with the OCC, and established
                          customer bases. These advantages are significant{"\u2014"}but they erode with each
                          month of inaction.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-500/10 text-teal-500 font-bold flex-shrink-0">
                        3
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">The window is 90 days</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          GENIUS Act final implementing rules are expected by July 2026. Banks that begin
                          their 90-day readiness program now will be positioned to offer digital asset
                          services under the new framework. Banks that wait will face a longer, more
                          expensive, and more risky path to compliance.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* CTA Section */}
            <div className="rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20 p-8 my-12">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Start Your 90-Day Readiness Program
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Halogate provides the compliance infrastructure traditional banks need to meet OCC, NIST,
                and GENIUS Act requirements. Pre-built controls, automated evidence collection, and
                examination-ready documentation{"\u2014"}deployed in 90 days.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" data-testid="button-cta-occ-readiness" asChild>
                  <Link href="/demos/occ-custody-readiness">
                    Try OCC Custody Readiness Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" data-testid="button-cta-bank-integration" asChild>
                  <Link href="/demos/bank-crypto-integration">
                    Explore Bank Integration Demo
                  </Link>
                </Button>
                <Button variant="outline" data-testid="button-cta-request-consultation" asChild>
                  <Link href="/request-demo">
                    Request a Consultation
                  </Link>
                </Button>
              </div>
            </div>

            {/* Methodology Note */}
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6 my-12">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Methodology & Data Sources
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                This whitepaper draws on publicly available regulatory documents, OCC interpretive letters,
                federal legislation, and industry standards. All regulatory references include citations to
                primary source materials. Economic projections are based on industry benchmarks and
                published cost data.
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Important:</strong> Economic estimates and competitive analyses are illustrative
                and based on publicly available market data. Actual implementation costs and timelines will
                vary based on institutional size, complexity, and existing infrastructure. This whitepaper
                does not constitute legal or regulatory advice.
              </p>
            </div>

            {/* References */}
            <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02] p-8 my-12">
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Regulatory Sources & References</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
                This whitepaper references the following regulatory documents and standards:
              </p>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">OCC Interpretive Letter 1184</span> (May 2025)
                    {" "}{"\u2014"} Digital asset custody and trade execution authority for national banks
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">OCC Interpretive Letter 1186</span> (November 2025)
                    {" "}{"\u2014"} Authority to hold native blockchain tokens for gas fee payments
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">OCC Interpretive Letter 1188</span> (December 2025)
                    {" "}{"\u2014"} Riskless principal crypto transaction intermediation
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">GENIUS Act (Public Law 119-27)</span> (July 2025)
                    {" "}{"\u2014"} Guiding and Establishing National Innovation for U.S. Stablecoins Act
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">12 CFR Part 9</span>
                    {" "}{"\u2014"} Fiduciary Activities of National Banks
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">OCC Custody Services Handbook</span>
                    {" "}{"\u2014"} Comptroller's Handbook for asset custody examination procedures
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">NIST SP 800-57 Part 1 Rev. 5</a>
                    {" "}{"\u2014"} Recommendation for Key Management: Part 1 - General
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">12 CFR 5.20 Proposed Amendment</span> (January 8, 2026)
                    {" "}{"\u2014"} Clarification of national trust bank activity scope
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">OCC Bulletin 2023-17</span>
                    {" "}{"\u2014"} Third-Party Relationships: Risk Management Guidance
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="font-semibold text-gray-900 dark:text-white">12 CFR Part 30</span>
                    {" "}{"\u2014"} Safety and Soundness Standards for National Banks
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
