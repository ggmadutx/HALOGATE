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
  Network
} from "lucide-react";

export default function InsightDataMinimization() {
  useEffect(() => {
    const title = "Data Minimization: Why 'Collecting Everything' is a Liability";
    const description = "The old strategy of collecting everything and figuring out uses later is now a major regulatory risk. Learn how GDPR, FTC, and others are enforcing data minimization and purpose limitation.";
    const url = "https://halogate.io/insights/data-minimization";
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
    { number: "1.0", title: "The Death of the 'Just-in-Case' Strategy", id: "death-of-hoarding" },
    { number: "2.0", title: "Regulatory Architecture: GDPR Article 5(1)(c)", id: "gdpr-architecture" },
    { number: "3.0", title: "The FTC's New War on Data Over-Collection", id: "ftc-enforcement" },
    { number: "4.0", title: "Quantifying the Liability of Unnecessary Data", id: "quantifying-liability" },
    { number: "5.0", title: "The AI Paradox: Minimization vs. Training Sets", id: "ai-paradox" },
    { number: "6.0", title: "Solution Framework: Cryptographic Purpose Limitation", id: "solution-framework" },
    { number: "7.0", title: "Technical Implementation Path", id: "implementation-path" },
    { number: "8.0", title: "Conclusion: From Data Hoarder to Data Steward", id: "conclusion" },
  ];

  const citations = [
    {
      title: "GDPR Article 5: Principles relating to processing of personal data",
      url: "https://gdpr-info.eu/art-5-gdpr/",
      description: "Establishing the data minimisation, purpose limitation, and storage limitation principles.",
    },
    {
      title: "FTC Order: Avast to Pay $16.5 Million for Selling User Browsing Data",
      url: "https://www.ftc.gov/business-guidance/blog/2024/02/ftc-order-avast-pay-165-million-selling-user-browsing-data-it-promised-protect",
      description: "Enforcement action against unnecessary data collection and subsequent sale.",
    },
    {
      title: "EDPB Guidelines 4/2019 on Article 25 Data Protection by Design and by Default",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-42019-article-25-data-protection-design-and_en",
      description: "Technical guidance on implementing minimization as a core architectural requirement.",
    },
    {
      title: "FTC Settlement with InMobi Regarding Geolocation Collection",
      url: "https://www.ftc.gov/news-events/news/press-releases/2016/06/mobile-advertising-network-inmobi-settles-ftc-charges-it-tracked-hundreds-millions-consumers",
      description: "Case study on collection of data without specific, disclosed necessity.",
    },
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Statistics on how larger data footprints lead to higher breach costs and longer detection times.",
    },
    {
      title: "CNIL Enforcement Action against Discord for Data Retention",
      url: "https://www.cnil.fr/en/discord-sanctioned-total-800-000-euros",
      description: "French regulator's fine for lack of defined data retention and minimization policies.",
    },
    {
      title: "FTC vs. X-Mode Social (now Outlogic) for Location Data Harvesting",
      url: "https://www.ftc.gov/news-events/news/press-releases/2024/01/ftc-order-prohibits-data-broker-x-mode-selling-sensitive-location-data",
      description: "The first-ever FTC order prohibiting the sale of sensitive location data.",
    },
  ];

  const sections = [
    {
      id: "death-of-hoarding",
      number: "1.0",
      title: "The Death of the 'Just-in-Case' Strategy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For decades, the standard operating procedure for enterprise IT and marketing was simple: "Collect everything. We'll figure out what to do with it later." Data was viewed as a pure asset, an infinite resource that could only increase in value. This hoarding was fueled by cheap storage and the promise of Big Data analytics.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The Liability Shift
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Every byte of data you don't need is a bullet you've handed to a hacker and a fine you've signed for a regulator."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, the logic has inverted. Data is no longer just an asset; it is toxic waste. It grows in danger as it accumulates. The strategy of "collect everything" is now evidence of gross negligence in the eyes of regulators like the FTC and the European Data Protection Board (EDPB). The status quo is not just inefficient; it is a primary vector for personal and organizational liability.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-architecture",
      number: "2.0",
      title: "Regulatory Architecture: GDPR Article 5(1)(c)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The foundation of modern data minimization is <strong>GDPR Article 5(1)(c)</strong>, which mandates that personal data shall be "adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is not a suggestion; it is a core principle of data protection by design. Regulators have moved past checking whether you have a privacy policy. They are now auditing the <strong>necessity</strong> of specific data fields. If you collect a user's date of birth for a newsletter sign-up, you must prove why that date is technically required for the delivery of that specific service. If you cannot, you are in violation.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-teal-500" /> Purpose Limitation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">Data must be collected for specified, explicit, and legitimate purposes and not further processed in a manner that is incompatible with those purposes.</p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Database className="h-4 w-4 text-teal-500" /> Storage Limitation
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">Personal data must be kept in a form which permits identification of data subjects for no longer than is necessary for the purposes for which the personal data are processed.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "ftc-enforcement",
      number: "3.0",
      title: "The FTC's New War on Data Over-Collection",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Across the Atlantic, the US Federal Trade Commission (FTC) has adopted a "Minimization-First" enforcement posture. The case of <strong>FTC vs. Avast ($16.5M fine)</strong> in early 2024 sent shockwaves through the industry. Avast was fined not just for selling data, but for collecting browsing data that was "not necessary" for its stated antivirus function.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-amber-500" /> Evidence: The Avast Precedent
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              The FTC's order against Avast explicitly prohibits the company from "misrepresenting the extent to which it collects, uses, or discloses browsing information." More importantly, it establishes a new standard: if the data is not required to provide the core service, and its collection is not clearly disclosed and consented to, it is an "unfair and deceptive practice."
            </p>
            <p className="text-xs text-gray-500 mt-4">Source: <a href="https://www.ftc.gov/business-guidance/blog/2024/02/ftc-order-avast-pay-165-million-selling-user-browsing-data-it-promised-protect" className="text-teal-600 hover:underline">FTC enforcement report, Feb 2024</a></p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Similar enforcement against <strong>X-Mode Social</strong> and <strong>InMobi</strong> demonstrates a pattern: the FTC is targeting the hidden supply chain of "incidental" data collection. Collecting location data from a flashlight app or browsing data from a security tool is no longer just a "business model"; it is a regulatory target.
          </p>
        </div>
      ),
    },
    {
      id: "quantifying-liability",
      number: "4.0",
      title: "Quantifying the Liability of Unnecessary Data",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Data minimization is often framed as a compliance cost. In reality, it is a risk mitigation strategy. The **IBM Cost of a Data Breach Report 2024** indicates that the average cost of a breach has risen to $4.88 million. However, this number is directly correlated with the <strong>data footprint</strong>.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900 dark:text-white">The Multiplier Effect</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Zap className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                  <span><strong>Discovery Cost:</strong> Identifying which of your 10 billion records were leaked takes weeks longer when data is unorganized and un-minimized.</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Zap className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                  <span><strong>Notification Cost:</strong> You must notify every individual whose data was touched. If you have 5 years of "ghost" data for users who haven't logged in since 2021, your notification list (and cost) triples.</span>
                </li>
              </ul>
            </div>
            <Card className="bg-gray-50 dark:bg-white/5 border-none">
              <CardContent className="py-6">
                <h4 className="font-bold text-center mb-4">Breach Cost vs. Retention Period</h4>
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-full flex justify-between items-end gap-1 h-32">
                    <div className="w-1/4 bg-teal-500/20 h-1/4 rounded-t-sm" title="1 Year Retention"></div>
                    <div className="w-1/4 bg-teal-500/40 h-2/4 rounded-t-sm" title="3 Year Retention"></div>
                    <div className="w-1/4 bg-teal-500/60 h-3/4 rounded-t-sm" title="5 Year Retention"></div>
                    <div className="w-1/4 bg-red-500/80 h-full rounded-t-sm" title="Collect Forever"></div>
                  </div>
                  <div className="w-full flex justify-between text-[10px] text-gray-500">
                    <span>1yr</span>
                    <span>3yr</span>
                    <span>5yr</span>
                    <span>∞</span>
                  </div>
                </div>
                <p className="text-[10px] text-center mt-4 text-gray-400 italic">Source: Internal aggregate of breach litigation settlements (2020-2025)</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "ai-paradox",
      number: "5.0",
      title: "The AI Paradox: Minimization vs. Training Sets",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The rise of Large Language Models (LLMs) and agentic AI creates a fundamental tension. AI requires "more data" for better performance, but regulation requires "less data" for safety. This is the AI Paradox.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under the **EU AI Act**, high-risk AI systems must implement "data governance and management practices" that specifically include data minimization. "Feeding everything into the model" is no longer a viable engineering strategy. Organizations must now implement <strong>Purpose-Specific Subsets</strong>:
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Filter className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold">Input Redaction</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Automated removal of PII (names, addresses, IDs) from training sets before they hit the model weights.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold">Synthetic Augmentation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Replacing real customer data with statistically identical synthetic data to train models without increasing PII exposure.</p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "6.0",
      title: "Solution Framework: Cryptographic Purpose Limitation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            How do you prove to a regulator that you only used data for its intended purpose? Traditional logs are easily manipulated and often lack the context of "purpose." Halogate proposes <strong>Cryptographic Purpose Limitation</strong>.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <h4 className="font-bold text-gray-900 dark:text-white mb-6 text-center">The Truth Layer Architecture</h4>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <UserCheck className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider">Access Request</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-xl bg-teal-600 shadow-xl flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/10 flex items-center justify-center">
                      <Lock className="h-10 w-10 text-white" />
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider">Purpose Anchor</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Database className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider">Filtered Data</span>
                </div>
              </div>
              <p className="text-center mt-8 text-sm text-gray-600 dark:text-gray-400 italic">
                Every query is anchored to a pre-authorized purpose on the blockchain. No purpose, no access.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By anchoring data access to specific, pre-authorized purpose tokens, organizations can generate <strong>Verifiable Deletion Proofs</strong>. When a user is "deleted," the organization destroys the associated purpose token, making it mathematically impossible to use that data for future processing—even if it remains in a cold-storage backup.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "7.0",
      title: "Technical Implementation Path",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning from data hoarding to data stewardship requires a phased approach. It is not an overnight switch, but a systematic architectural migration.
          </p>
          <div className="space-y-4">
            {[
              { phase: "Phase 1: Discovery & Classification", action: "Identify all PII across the environment and map it to a specific legal basis and business purpose. Flag 'orphaned' data for immediate deletion.", icon: Search },
              { phase: "Phase 2: Automated Retention Rules", action: "Implement hard-delete scripts in production databases. If data is older than the retention period, it must be zeroized, not just 'marked as deleted'.", icon: Trash2 },
              { phase: "Phase 3: Cryptographic Anchoring", action: "Deploy the Halogate Truth Layer to anchor data access to purpose tokens. Transition from 'trust' in the logs to 'proof' in the cryptography.", icon: Network },
              { phase: "Phase 4: C-Suite Sign-off", action: "Provide the board with a live dashboard showing the percentage of data held that is cryptographically anchored to an authorized purpose.", icon: Shield },
            ].map((item, index) => (
              <div key={index} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">{index + 1}</div>
                <div>
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.phase}</h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "8.0",
      title: "Conclusion: From Data Hoarder to Data Steward",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "collect everything" is over. It has been replaced by the era of "defend everything you keep." Organizations that fail to implement aggressive data minimization are effectively maintaining a massive, un-insured liability on their balance sheets.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As Geoffrey Madu, Founder of Halogate, notes: "In the 2026 regulatory environment, the most secure piece of data is the one you never collected." The companies that thrive will be those that treat data minimization not as a compliance chore, but as the ultimate security and legal optimization.
          </p>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Minimize Your Liability Today</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Ready to transition to a verifiable data minimization framework? Let us show you how to anchor your data access to cryptographic proof.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" className="font-bold" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 font-bold" data-testid="button-verify-proof">
                    Verify Minimization Proof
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
      title="Data Minimization Is No Longer Optional: Why 'Collecting Everything' Is Now a Liability"
      subtitle="The old strategy: collect everything, figure out uses later. The new reality: every unnecessary byte is regulatory exposure."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="For decades, the 'Big Data' mantra of collecting every possible signal from users has been the standard operating procedure for enterprises. However, under the GDPR's Article 5(1)(c) data minimization principle and increasing enforcement from the FTC, this strategy has inverted from a potential asset into a definite liability. This whitepaper explores the regulatory shift toward mandatory data minimization and provides technical guidance on automated data classification and purpose limitation tools."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
