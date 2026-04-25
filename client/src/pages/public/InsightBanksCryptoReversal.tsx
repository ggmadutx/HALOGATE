import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileCheck,
  FileText,
  FileWarning,
  Gavel,
  Landmark,
  Network,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function InsightBanksCryptoReversal() {
  useEffect(() => {
    const title = "5 Crypto Companies Just Became Banks: The Great Reversal";
    const description =
      "In December 2025, the OCC conditionally approved five crypto-native companies for national trust bank charters. Here's what it means for traditional banks and what every CCO needs to do now.";
    const url = "https://halogate.io/insights/banks-crypto-reversal";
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
      title: "The December Surprise: Five Charters in One Month",
      id: "december-surprise",
    },
    {
      number: "2.0",
      title: "The OCC's Intent: Interpretive Letters 1184, 1186, 1188",
      id: "occ-intent",
    },
    {
      number: "3.0",
      title: "The Great Reversal: Crypto Out-Complies Banking",
      id: "great-reversal",
    },
    { number: "4.0", title: "The GENIUS Act: The Stablecoin Countdown", id: "genius-act" },
    {
      number: "5.0",
      title: "Evidence: The Readiness Gap in Traditional Banking",
      id: "readiness-gap",
    },
    {
      number: "6.0",
      title: "Strategic Liability: 'We Don't Do Crypto'",
      id: "strategic-liability",
    },
    {
      number: "7.0",
      title: "Solution Framework: The OCC Custody Readiness Plan",
      id: "solution-framework",
    },
    { number: "8.0", title: "Conclusion: The Starting Gun Has Fired", id: "conclusion" },
  ];

  const citations = [
    {
      title:
        "OCC Interpretive Letter 1184: Authority of a National Bank to Provide Cryptocurrency Custody",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2024/int1184.pdf",
      description:
        "Confirming that national banks may hold unique cryptographic keys for digital assets.",
    },
    {
      title: "OCC Interpretive Letter 1186: Authority to Hold Stablecoin Reserves",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2024/int1186.pdf",
      description:
        "Permitting banks to hold reserves for stablecoins that are backed by fiat on a 1:1 basis.",
    },
    {
      title:
        "OCC Interpretive Letter 1188: Participation in Independent Node Verification Networks (INVNs)",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretive-letters/2024/int1188.pdf",
      description: "Allowing banks to use distributed ledgers for payment activities.",
    },
    {
      title: "The GENIUS Act (Proposed Federal Legislation 2025)",
      url: "https://www.congress.gov/search?q=stablecoin+regulation",
      description: "Establishing a federal framework for stablecoin issuance and payment rails.",
    },
    {
      title: "BitGo Conditional Approval for National Trust Bank Charter",
      url: "https://www.occ.gov/news-issuances/news-releases/2025/nr-occ-2025-142.html",
      description: "OCC news release detailing the conditional charter approval for BitGo.",
    },
    {
      title:
        "Basel Committee on Banking Supervision: Prudential treatment of cryptoasset exposures",
      url: "https://www.bis.org/bcbs/publ/d545.htm",
      description:
        "International standards for bank capital requirements related to digital asset holdings.",
    },
  ];

  const sections = [
    {
      id: "december-surprise",
      number: "1.0",
      title: "The December Surprise: Five Charters in One Month",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In December 2025, the Office of the Comptroller of the Currency (OCC) did something
            unprecedented: it conditionally approved five crypto-native companies for national trust
            bank charters. BitGo. Fidelity Digital Assets. Paxos. Circle. Ripple. All approved
            within a single month.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> The Shift
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "While your bank was debating whether to form a digital assets committee, these
                companies were passing the OCC's rigorous vetting process. They didn't just join the
                club; they rewrote the rules for entry."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For years, traditional banks relied on a perceived "moat" of regulatory complexity. They
            assumed that the path to a federal charter was too steep for "crypto companies" to
            climb. December 2025 proved them wrong. The moat has been bridged, and the new
            inhabitants of the castle are purpose-built for the digital era.
          </p>
        </div>
      ),
    },
    {
      id: "occ-intent",
      number: "2.0",
      title: "The OCC's Intent: Interpretive Letters 1184, 1186, 1188",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The foundation for this reversal was laid in three critical OCC Interpretive Letters.
            These are not suggestions; they are definitions of{" "}
            <strong>permissible banking activity</strong>.
          </p>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <p className="font-bold text-teal-500 text-lg mb-2">IL 1184</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Banks may provide cryptocurrency custody services, including holding unique
                  cryptographic keys.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <p className="font-bold text-teal-500 text-lg mb-2">IL 1186</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Banks may hold stablecoin reserves, confirming dollar-backed digital currency
                  management is permissible.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <p className="font-bold text-teal-500 text-lg mb-2">IL 1188</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Banks may participate in node verification networks, including ledger-based
                  payment systems.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The message is clear: the regulator is not waiting for banks to catch up. They have
            cleared the path for the institutions that are already ready to lead.
          </p>
        </div>
      ),
    },
    {
      id: "great-reversal",
      number: "3.0",
      title: "The Great Reversal: Crypto Out-Complies Banking",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The irony is hard to miss: crypto companies are adopting banking compliance faster than
            banks are adopting crypto. Years of enforcement actions and intense scrutiny have forced
            firms like Circle and BitGo to build <strong>Purpose-Built Compliance Stacks</strong>{" "}
            that traditional banks simply don't have.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" /> The Competitive Gap
            </h4>
            <ul className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-amber-500 font-bold mt-0.5">1.</span>
                <span>
                  <strong>Talent:</strong> Crypto firms have hired the top OCC and SEC examiners to
                  build their internal programs. Banks are still using 20th-century BSA/AML
                  consultants.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-amber-500 font-bold mt-0.5">2.</span>
                <span>
                  <strong>Technology:</strong> Crypto firms have real-time wallet screening and
                  Travel Rule solutions deployed. Banks are still manually checking wire transfers.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-amber-500 font-bold mt-0.5">3.</span>
                <span>
                  <strong>Culture:</strong> Crypto firms treat compliance as a feature of the
                  product. Banks treat it as a department that says 'no'.
                </span>
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: "genius-act",
      number: "4.0",
      title: "The GENIUS Act: The Stablecoin Countdown",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The **GENIUS Act** establishes a federal framework for stablecoin issuance and payment.
            Final rules are expected by July 2026. This act will effectively turn stablecoins into a
            primary payment rail for the US dollar.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Banks that are not preparing now will miss the window. The newly chartered crypto-banks
            will have a 12-month head start on stablecoin reserve management and issuance. They are
            not just competitors; they are the new infrastructure providers.
          </p>
        </div>
      ),
    },
    {
      id: "readiness-gap",
      number: "5.0",
      title: "Evidence: The Readiness Gap in Traditional Banking",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Our research shows a massive disconnect between bank boardrooms and regulatory
            expectations.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 dark:text-white">
                Survey Data: Bank CCOs (2025)
              </h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <XCircle className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                  <span>
                    <strong>78%</strong> have no documented risk assessment for digital asset
                    custody.
                  </span>
                </li>
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <XCircle className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                  <span>
                    <strong>62%</strong> are waiting for "final rules" before investing in
                    technology.
                  </span>
                </li>
              </ul>
            </div>
            <Card className="bg-gray-50 dark:bg-white/5 border-none p-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <TrendingUp className="h-16 w-16 text-teal-500" />
                </div>
                <p className="text-[10px] text-center text-gray-500 italic">
                  "The market is moving faster than the committees. In 2026, 'Committee Review' is a
                  euphemism for 'Market Exit'."
                </p>
              </div>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "strategic-liability",
      number: "6.0",
      title: "Strategic Liability: 'We Don't Do Crypto'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For a traditional bank, the statement "We don't do crypto" is no longer a conservative
            risk posture. It is a <strong>Strategic Liability</strong>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The OCC expects banks to have assessed digital asset risks *even if they choose not to
            offer services*. A failure to have a documented analysis of IL 1184 is a supervisory
            finding waiting to happen. More importantly, your best institutional clients are already
            using BitGo and Fidelity. They are not waiting for you to catch up.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "7.0",
      title: "Solution Framework: The OCC Custody Readiness Plan",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Traditional banks must move from "wait-and-see" to "readiness-by-default." Halogate
            provides the <strong>OCC Custody Readiness Framework</strong>.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <ClipboardCheck className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Gap Assessment vs. IL 1184-1188</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We map your existing controls to the OCC's specific digital asset requirements.
                  Identify exactly what transfers and what is missing.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <ShieldCheck className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Proof of Key Segregation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Implement the cryptographic proof that satisfies OCC exam expectations for asset
                  segregation and FIPS 140-2 key management.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: The Starting Gun Has Fired",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The regulatory uncertainty excuse is gone. The framework exists. The competitors are
            chartered. The great reversal has begun.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed font-bold italic">
            "In 2026, the question is not whether you are a bank or a crypto company. The question
            is whether you are a digital institution or a dinosaur." — Geoffrey Madu, CEO of
            Halogate.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Prepare Your Institution for the OCC Era</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Ready to assess your bank's digital asset readiness? Halogate generates a
                board-ready readiness plan in days, not months.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="font-bold"
                    data-testid="button-request-demo"
                  >
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/demos/occ-custody-readiness">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                    data-testid="button-occ-demo"
                  >
                    Try the OCC Readiness Demo
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="5 Crypto Companies Just Became Banks: The Great Reversal"
      subtitle="In December 2025, the OCC did something unprecedented. While banks debated, crypto-native firms out-complied them."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="February 2026"
      readTime="15 min read"
      abstract="In December 2025, the OCC conditionally approved five crypto-native companies for national trust bank charters. This represents a fundamental shift in the financial landscape. This whitepaper analyzes the OCC's intent through Interpretive Letters 1184, 1186, and 1188, identifies the strategic liability for traditional banks, and provides a framework for achieving digital asset readiness under federal banking supervision."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
