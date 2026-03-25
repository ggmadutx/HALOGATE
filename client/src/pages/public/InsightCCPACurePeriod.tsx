import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Gavel,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  FileWarning,
  Zap,
  Scale,
  Clock,
  Calendar,
  FileText,
  Shield,
  Search,
  CheckCircle2,
  Lock,
  History,
  Fingerprint,
  Archive,
} from "lucide-react";

export default function InsightCCPACurePeriod() {
  useEffect(() => {
    const title = "The CCPA 'Cure Period' Is Dead: Why Regulators Have Ended Grace Periods";
    const description = "California's 30-day cure period is gone. You no longer get a warning before the fine. You get the fine. Learn how CPRA changed the enforcement landscape and why continuous compliance is the only risk strategy.";
    const url = "https://halogate.io/insights/ccpa-cure-period";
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
    { number: "1.0", title: "The Hook: The Warning Shot That Never Came", id: "hook" },
    { number: "2.0", title: "The Lie: We'll Fix It If We Get Caught", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The CPRA Enforcement Reality", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The $5 Million Mistake", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Continuous Compliance", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Real-Time Privacy Guardrails", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: The End of the Grace Period", id: "conclusion" },
  ];

  const citations = [
    {
      title: "California Consumer Privacy Act (CCPA) - Original Text",
      url: "https://oag.ca.gov/privacy/ccpa",
      description: "The original 2018 legislation which included the 30-day 'right to cure' provision."
    },
    {
      title: "California Privacy Rights Act (CPRA) - Amendment to CCPA",
      url: "https://cppa.ca.gov/law/cpra/",
      description: "The 2020 ballot initiative which amended the CCPA and eliminated the automatic 30-day cure period."
    },
    {
      title: "CPPA Enforcement Advisory: Global Privacy Control (GPC)",
      url: "https://cppa.ca.gov/announcements/2024/20240402.html",
      description: "A regulatory advisory signaling immediate enforcement actions regarding browser-level privacy signals."
    },
    {
      title: "Sephora $1.2M Settlement: AG Bonta Announces First Enforcement Action",
      url: "https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-settlement-sephora-first-enforcement-action",
      description: "The landmark settlement that proved the California AG's willingness to issue major fines for technical failures."
    },
    {
      title: "DoorDash $375k Settlement: CCPA Violation in Marketing Cooperative",
      url: "https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-375000-settlement-doordash-violations-state",
      description: "Case study on the sale of personal information without proper disclosure and the subsequent immediate fine."
    },
    {
      title: "FTC: Federal Scrutiny of Dark Patterns and Consent",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-how-companies-use-digital-dark-patterns-trick-trap-consumers",
      description: "Federal guidance reinforcing the move away from grace periods for deceptive UI practices."
    }
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Warning Shot That Never Came",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            In the early days of California's privacy revolution, the legal team's favorite shield was the "30-Day Cure Period." It was a comfort blanket for CISOs and General Counsels: "If the regulator finds a problem, they'll give us a warning. We'll have a month to fix it before the fines start." That comfort blanket has been incinerated. With the transition from CCPA to CPRA, the automatic grace period is gone. You no longer get a warning shot. You get the fine. In the new regulatory landscape, the age of "we'll fix it if we get caught" has come to a brutal, expensive end.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> The End of Grace
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "The 30-day cure period was a defining feature of the original CCPA. Its elimination under CPRA is the clearest signal yet that regulators expect technical compliance to be a constant state, not a reactive response."
              </p>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: We'll Fix It If We Get Caught",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry's greatest lie is the belief that privacy compliance is a project with a start and end date. Many organizations treat CCPA as a "set-and-forget" implementation. They update their privacy policy, add a "Do Not Sell" link to their footer, and assume they are covered until their next annual audit.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This reactive posture is now a fatal liability. The California Privacy Protection Agency (CPPA) is not looking at your policies; they are looking at your technical implementation in real-time. They are using automated scanners to detect Global Privacy Control (GPC) signals. They are monitoring your cookie banners for dark patterns. And because there is no longer a mandatory cure period, the moment their scanner detects a violation, the fine calculator starts running.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" /> Instant Discovery
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Automated regulatory tools can scan thousands of websites per hour. If your consent manager fails for even an afternoon due to a bad deployment, you could be flagged and fined before you even know there was an outage.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-500" /> Discretionary Silence
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  While the CPPA has the *discretion* to grant a cure period, they are under no obligation to do so. Their enforcement trajectory suggests they are moving away from grace periods entirely to encourage proactive compliance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: The CPRA Enforcement Reality",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of the shift toward aggressive, immediate enforcement is already in the public record.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Case Study: Sephora and the $1.2M Fine</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              In the first major enforcement action, Sephora was fined $1.2M for failing to process Global Privacy Control (GPC) signals. The Attorney General didn't just ask them to fix it; they issued a major fine to send a message to the entire industry: technical failures are not "curable" mistakes; they are violations of the law.
            </p>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-teal-500" /> CPRA Fine Calculator
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">$2,500</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Per individual unintentional violation</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">$7,500</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Per individual intentional violation</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">No Limit</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">On aggregate fines across a user base</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The CPPA has also launched "sweeps" focusing on specific sectors, such as employer-employee data handling. These sweeps are designed to find systemic non-compliance across an entire industry, and without a cure period, a sweep can become a massive revenue-generating event for the regulator.
          </p>
        </div>
      )
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The $5 Million Mistake",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-semibold">
            In a "no-cure" environment, the math of non-compliance changes dramatically.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <Gavel className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Multiplier Effect</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  CCPA fines are "per violation." If your opt-out link is broken for 2,000 users, that's potentially 2,000 violations. Even at the lower $2,500 tier, you are looking at a $5 million liability from a single technical glitch.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Breach of Trust</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  When a fine is issued immediately, it is a public record. The brand damage of an immediate fine is significantly higher than a quiet "cure" of a problem. You aren't just losing money; you are losing the trust of your customers and investors.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Continuous Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an environment with no grace periods, your compliance posture must be perfect at all times. This requires a shift from **Periodic Audits** to **Continuous Compliance**.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">The Pillars of Continuous Privacy Defense</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Search className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>1. Real-Time Monitoring:</strong> Automated systems that scan your external privacy surface (banners, links, signals) every hour to detect configuration drift or outages.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Fingerprint className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>2. Verifiable Consent Ledger:</strong> A cryptographically anchored record of every user interaction, proving exactly what they saw and what they agreed to.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>3. Zero-Trust Privacy Architecture:</strong> Moving privacy controls from the front-end (UI) to the data layer, ensuring that even if the UI fails, the underlying data is protected.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework turns privacy from a legal obligation into an engineering discipline. It builds a defense that is always active, even when you aren't looking.
          </p>
        </div>
      )
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Real-Time Privacy Guardrails",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to continuous compliance is about building guardrails into your development lifecycle.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold">Automate External Validation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Deploy automated scanners to verify that your Global Privacy Control (GPC) support and "Do Not Sell" links are functional after every deployment.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold">Establish a Truth Layer for Consent</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Anchor your consent logs on a public blockchain to create a tamper-proof audit trail that can be presented to a regulator as proof of continuous compliance.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold">Integrate Privacy into CI/CD</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Make privacy UI testing a mandatory part of your deployment pipeline, preventing "compliance regression" before it reaches production.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: The End of the Grace Period",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The death of the CCPA cure period is the final warning for the reactive compliance era. Regulators have made their intentions clear: they expect perfection in your technical implementation, and they will no longer give you a warning before taking action. The only way to survive in this new environment is to move beyond periodic audits and into a state of continuous, verifiable compliance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the real-time monitoring and cryptographic anchoring you need to ensure that your compliance shield never drops. Stop waiting for a warning that will never come. Shift to continuous compliance today.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Eliminate the Risk of Immediate Fines</h2>
              <p className="text-xl mb-8 opacity-90">
                Shift to Halogate's continuous compliance engine and stop relying on a dead cure period.
              </p>
              <div className="flex justify-center gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-white hover:bg-gray-100">
                  Request Strategy Session
                </a>
                <a href="/verify-hash" className="inline-flex items-center justify-center px-6 py-3 border border-white text-base font-medium rounded-md text-white bg-transparent hover:bg-white/10">
                  Explore Truth Layer
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }
  ];

  return (
    <WhitepaperTemplate
      title="The CCPA 'Cure Period' Is Dead"
      subtitle="Why Regulators Have Ended Grace Periods"
      description="California's 30-day cure period is gone. You no longer get a warning before the fine. You get the fine. Learn how CPRA changed the enforcement landscape and why continuous compliance is the only risk strategy."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="Regulatory Batch"
      badgeText="Enforcement Analysis"
      abstract="The original California Consumer Privacy Act (CCPA) offered a safety net for organizations: the 30-day 'cure period.' If a regulator identified a violation, the company had 30 days to fix it before facing fines. With the implementation of the California Privacy Rights Act (CPRA), this cure period has been eliminated for most violations. This whitepaper analyzes the impact of this change on corporate risk strategy and explains why a continuous compliance posture is now the only defensible strategy for organizations operating in California."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
