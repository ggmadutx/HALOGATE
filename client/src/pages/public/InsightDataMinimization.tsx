import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  FileText,
  Clock,
  Calendar,
  Minimize2,
  ShieldCheck,
  Database,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Zap,
  Target,
  Search,
  Filter,
  ArrowRight,
  Gavel,
  Shield,
  Trash2,
  Lock,
  Eye,
  Activity,
  UserCheck,
  Building2,
  Network,
} from "lucide-react";

export default function InsightDataMinimization() {
  useEffect(() => {
    const title = "GDPR Article 5(1)(c): The Minimisation Mandate";
    const description =
      "A research-oriented analysis of the data minimisation principle, its comparative enforcement across EU and US jurisdictions, and the technical frameworks for purpose-limited processing.";
    const url = "https://halogate.io/insights/data-minimization";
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
      title: "GDPR Article 5(1)(c): The Minimisation Mandate",
      id: "minimisation-mandate",
    },
    {
      number: "2.0",
      title: "Comparative Enforcement: EU vs. US Data Minimisation Standards",
      id: "comparative-enforcement",
    },
    { number: "3.0", title: "Economic Analysis of Data Retention Costs", id: "economic-analysis" },
    {
      number: "4.0",
      title: "Architectural Purpose Limitation Patterns",
      id: "architectural-patterns",
    },
    {
      number: "5.0",
      title: "The AI Paradox: Minimisation in Training Data Life Cycles",
      id: "ai-paradox",
    },
    {
      number: "6.0",
      title: "Case Study: The Avast Precedent in FTC Jurisprudence",
      id: "avast-precedent",
    },
    {
      number: "7.0",
      title: "Storage Limitation and the Right to Erasure (Article 17)",
      id: "storage-limitation",
    },
    {
      number: "8.0",
      title: "Technical Verification of Verifiable Deletion",
      id: "verifiable-deletion",
    },
    {
      number: "9.0",
      title: "Minimisation by Design: EDPB Guidelines 4/2019",
      id: "design-guidelines",
    },
    {
      number: "10.0",
      title: "Quantifying Regulatory Risk in Data Hoarding Strategies",
      id: "quantifying-risk",
    },
    {
      number: "11.0",
      title: "Conclusion: Data Stewardship in the Age of Verifiability",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "GDPR Article 5: Principles relating to processing of personal data",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description:
        "Establishing the data minimisation, purpose limitation, and storage limitation principles.",
    },
    {
      title: "FTC Order: Avast to Pay $16.5 Million for Selling User Browsing Data",
      url: "https://www.ftc.gov/business-guidance/blog/2024/02/ftc-order-avast-pay-165-million-selling-user-browsing-data-it-promised-protect",
      description: "Enforcement action against unnecessary data collection and subsequent sale.",
    },
    {
      title: "EDPB Guidelines 4/2019 on Article 25 Data Protection by Design and by Default",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-42019-article-25-data-protection-design-and_en",
      description:
        "Technical guidance on implementing minimization as a core architectural requirement.",
    },
    {
      title: "FTC Settlement with InMobi Regarding Geolocation Collection",
      url: "https://www.ftc.gov/news-events/news/press-releases/2016/06/mobile-advertising-network-inmobi-settles-ftc-charges-it-tracked-hundreds-millions-consumers",
      description: "Case study on collection of data without specific, disclosed necessity.",
    },
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Statistics on how larger data footprints lead to higher breach costs and longer detection times.",
    },
    {
      title: "CNIL Enforcement Action against Discord for Data Retention",
      url: "https://www.cnil.fr/en/discord-sanctioned-total-800-000-euros",
      description:
        "French regulator's fine for lack of defined data retention and minimization policies.",
    },
    {
      title: "FTC vs. X-Mode Social (now Outlogic) for Location Data Harvesting",
      url: "https://www.ftc.gov/news-events/news/press-releases/2024/01/ftc-order-prohibits-data-broker-x-mode-selling-sensitive-location-data",
      description: "The first-ever FTC order prohibiting the sale of sensitive location data.",
    },
  ];

  const sections = [
    {
      id: "minimisation-mandate",
      number: "1.0",
      title: "GDPR Article 5(1)(c): The Minimisation Mandate",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Scale className="h-5 w-5 text-teal-500" /> Statutory Foundation
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                \"Personal data shall be adequate, relevant and limited to what is necessary in
                relation to the purposes for which they are processed.\"
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                — GDPR Article 5(1)(c)
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data minimisation is the foundational pillar of the European data protection regime. It
            mandates a restrictive approach to data collection, moving away from the "collect-all"
            methodologies that dominated early digital commerce. In an analytical context,
            minimisation is not merely a restriction; it is an architectural requirement that forces
            organizations to define the exact technical necessity for every data point harvested
            from a user.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The principle requires that data be "adequate, relevant and limited." This tripartite
            test ensures that organizations cannot justify over-collection under the guise of
            "improving services" unless a direct, technical link between the data point and the
            service delivery can be empirically demonstrated. This section explores the legal
            interpretation of these terms and their application in modern software architecture.
          </p>
        </div>
      ),
    },
    {
      id: "comparative-enforcement",
      number: "2.0",
      title: "Comparative Enforcement: EU vs. US Data Minimisation Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While the EU has a codified principle of minimisation in the GDPR, the US has
            historically relied on sector-specific regulations and the FTC's authority to prohibit
            "unfair or deceptive acts or practices." However, 2024 marked a significant convergence.
            The FTC's recent enforcement actions—particularly in the location and browsing data
            sectors—demonstrate a shift toward a de facto minimisation standard that mirrors GDPR
            expectations.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-teal-500" /> EU (GDPR)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Statutory mandate requiring affirmative proof of necessity for every data field
                  collected. Heavy emphasis on 'by design' and 'by default' implementation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Scale className="h-4 w-4 text-teal-500" /> US (FTC/CCPA)
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Enforcement-driven standard. Increasing focus on whether collection exceeds the
                  'reasonable expectation' of the consumer for the provided service.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "economic-analysis",
      number: "3.0",
      title: "Economic Analysis of Data Retention Costs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The traditional view that data storage is inexpensive ignores the associated "liability
            surface." When organizations retain data "just in case," they are effectively
            maintaining an uninsured liability on their balance sheet. Every byte of personal data
            retained increases the cost of potential breaches, the complexity of DSAR (Data Subject
            Access Request) fulfillment, and the severity of regulatory fines.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-amber-500" /> Breach Cost Multiplier
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              According to <strong>IBM's 2024 report</strong>, the average cost of a data breach is
              directly correlated with the size of the data footprint. Organizations that implement
              aggressive minimisation and automated retention policies identify breaches 25% faster
              and reduce the total cost of containment by $1.8M compared to those with large,
              un-managed data stores.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "architectural-patterns",
      number: "4.0",
      title: "Architectural Purpose Limitation Patterns",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Purpose limitation requires that data collected for one purpose (e.g., billing) is not
            used for an incompatible purpose (e.g., marketing) without separate authorization. In
            technical terms, this is achieved through "purpose-limited access controls."
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <h4 className="font-bold text-gray-900 dark:text-white mb-6 text-center flex items-center justify-center gap-2">
                <Network className="h-5 w-5 text-teal-500" /> Purpose Anchor Architecture
              </h4>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <UserCheck className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Service Request
                  </span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-teal-600 shadow-xl flex items-center justify-center">
                    <Lock className="h-10 w-10 text-white" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Purpose Token
                  </span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Database className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Minimal Dataset
                  </span>
                </div>
              </div>
              <p className="text-center mt-6 text-xs text-gray-600 dark:text-gray-400">
                Every technical query is cryptographically bound to an authorized purpose token. No
                purpose, no access.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "ai-paradox",
      number: "5.0",
      title: "The AI Paradox: Minimisation in Training Data Life Cycles",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            AI development often relies on the "data abundance" principle, which sits in direct
            conflict with the minimisation principle. However, the <strong>EU AI Act</strong> and
            GDPR Article 25 (Data Protection by Design) require that even training data sets be
            minimized.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: "Synthetic Augmentation",
                content:
                  "Replacing real customer data with statistically identical synthetic data to train models without increasing PII exposure.",
                icon: Zap,
              },
              {
                title: "Input Redaction",
                content:
                  "Automated removal of PII (names, addresses, IDs) from training sets before they hit the model weights.",
                icon: Filter,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <h5 className="font-bold text-sm mb-2 flex items-center gap-2">
                  <item.icon className="h-4 w-4 text-teal-500" /> {item.title}
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "avast-precedent",
      number: "6.0",
      title: "Case Study: The Avast Precedent in FTC Jurisprudence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2024 FTC settlement with <strong>Avast ($16.5M)</strong> represents a landmark in US
            minimisation enforcement. The FTC alleged that Avast collected highly sensitive browsing
            information that was "not necessary" for its stated service of providing security and
            privacy software. This enforcement action established that collection for secondary,
            non-disclosed commercial purposes is an "unfair" practice.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-red-500" /> Enforcement Impact
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The settlement order prohibits the misrepresentation of collection purposes and
                mandates a comprehensive data deletion program—forcing the organization to purge
                years of historical, un-minimized data.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "storage-limitation",
      number: "7.0",
      title: "Storage Limitation and the Right to Erasure (Article 17)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Minimisation is not only about what is collected, but for how long it is kept.{" "}
            <strong>GDPR Article 17</strong> (Right to Erasure) and Article 5(1)(e) (Storage
            Limitation) require that data be zeroized once the purpose for collection is fulfilled.
            In distributed systems, this requires automated retention policies.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg border border-teal-500/20 bg-white dark:bg-white/5">
              <Trash2 className="h-5 w-5 text-teal-500 mt-1 shrink-0" />
              <div>
                <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                  Automated Zeroization
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Systematic removal of data fields after the expiry of a defined retention period,
                  verified via cryptographic proofs of deletion.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "verifiable-deletion",
      number: "8.0",
      title: "Technical Verification of Verifiable Deletion",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            How does an organization prove that data was actually deleted from a distributed,
            high-availability environment? Traditional "delete logs" are insufficient because they
            can be easily manipulated. High-integrity GRC requires{" "}
            <strong>Verifiable Deletion Proofs</strong>.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By utilizing cryptographic purpose tokens, organizations can implement
            "crypto-shredding." When a user is deleted, the unique encryption key for that user's
            data is destroyed. Even if the encrypted data remains in a cold-storage backup, it is
            functionally erased. The destruction of the key is anchored to an immutable ledger,
            providing a mathematical proof of erasure to regulators.
          </p>
        </div>
      ),
    },
    {
      id: "design-guidelines",
      number: "9.0",
      title: "Minimisation by Design: EDPB Guidelines 4/2019",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The European Data Protection Board (EDPB) <strong>Guidelines 4/2019</strong> provide the
            definitive roadmap for implementing Article 25. The core takeaway is that minimisation
            must be integrated into the software development life cycle (SDLC).
          </p>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
              <span>
                Requirement for Privacy Impact Assessments (PIAs) to specifically audit data
                necessity.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
              <span>Technical defaults that prioritize non-collection over collection.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
              <span>
                Requirement for 'graceful degradation' if optional data is withheld by the user.
              </span>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "quantifying-risk",
      number: "10.0",
      title: "Quantifying Regulatory Risk in Data Hoarding Strategies",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Organizations that fail to implement minimisation face "regulatory accumulation risk."
            Unlike a one-time security breach, over-collection is a continuous violation. In a
            post-breach investigation, a regulator will not only fine the company for the leak but
            also for the non-compliant retention of the leaked data.
          </p>
          <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/20">
            <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" /> Aggravating Factors
            </h5>
            <p className="text-xs text-gray-700 dark:text-gray-300 italic">
              "Failing to implement data minimisation is frequently cited as an aggravating factor
              in CNIL and EDPB enforcement actions, often leading to a 50-100% increase in the final
              administrative fine."
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Data Stewardship in the Age of Verifiability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The regulatory environment of 2026 has fundamentally inverted the value of data. The
            most secure organization is no longer the one with the most data, but the one with the
            most <strong>defensible</strong> data. Data minimisation is not a compliance constraint;
            it is a strategic advantage.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By implementing automated purpose limitation and verifiable deletion, organizations can
            transition from data hoarders to data stewards, protecting their users, their board, and
            their future.
          </p>

          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Minimize Your Liability Today</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate automates the enforcement of GDPR Article 5(1)(c) with cryptographically
                verifiable purpose limitation and deletion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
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
                  Verify Deletion Proof <CheckCircle2 className="h-4 w-4" />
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
      title="GDPR Article 5(1)(c): The Minimisation Mandate"
      tagline="A research-oriented analysis of the data minimisation principle and technical frameworks for purpose-limited processing."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      publishedDate="March 2026"
      readTime="18 min read"
      abstract={
        <>
          Under the GDPR's Article 5(1)(c) data minimisation principle and increasing enforcement
          from the FTC, the "collect-all" data strategy has inverted from a potential asset into a
          significant liability. This whitepaper analyzes the regulatory shift toward mandatory data
          minimisation, evaluates the comparative enforcement landscape across EU and US
          jurisdictions, and proposes an architectural framework for purpose-limited processing and
          verifiable deletion.
        </>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on a comparative analysis of EU and US regulatory enforcement actions (2016-2024), EDPB guidelines, and architectural benchmarks for distributed systems."
    />
  );
}
