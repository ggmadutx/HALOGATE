import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Fingerprint,
  Gavel,
  History,
  Layout,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Target,
  Zap,
} from "lucide-react"

export default function InsightDarkPatterns() {
  useEffect(() => {
    const title = "Dark Patterns in Data Collection: How Your UI is Earning You a $5M Fine";
    const description = "Pre-checked boxes. Buried opt-outs. 'Agree to all' buttons. Learn how your design team might be building a $5M compliance violation through dark patterns and how to audit your consent UI.";
    const url = "https://halogate.io/insights/dark-patterns";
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
    { number: "1.0", title: "The Hook: The Architecture of Deception", id: "hook" },
    { number: "2.0", title: "The Lie: Design is Neutral", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The EDPB and FTC Crackdown", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Cost of Manipulative UX", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Privacy-by-Design Consent", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Auditing the Consent Flow", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Design as a Compliance Asset", id: "conclusion" },
  ];

  const citations = [
    {
      title: "EDPB Guidelines 03/2022 on Dark Patterns in Social Media Platforms",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-032022-dark-patterns-social-media-platform-interfaces_en",
      description: "The primary European guidance defining and categorizing dark patterns under GDPR."
    },
    {
      title: "FTC Report: Bringing Dark Patterns to Light",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-how-companies-use-digital-dark-patterns-trick-trap-consumers",
      description: "A comprehensive federal analysis of manipulative design practices used to deceive consumers into data sharing and purchases."
    },
    {
      title: "CNIL €150M Fine for Google: One-Click Refusal Principle",
      url: "https://www.cnil.fr/en/cookies-cnil-fines-google-and-facebook-total-210-million-euros",
      description: "The landmark ruling that established the legal requirement for refusal mechanisms to be as easy to use as consent mechanisms."
    },
    {
      title: "Epic Games $520M Settlement with FTC: Dark Patterns Enforcement",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/12/fortnite-over-500-million-settlements-ftc-allegations-epic-games-violated-childrens-privacy-law",
      description: "Case study on how manipulative UI design led to one of the largest consumer protection fines in history."
    },
    {
      title: "California Privacy Rights Act (CPRA) - Prohibiting Dark Patterns",
      url: "https://cppa.ca.gov/law/cpra/",
      description: "Section 1798.140(h) which explicitly states that consent obtained through dark patterns does not constitute 'consent' under California law."
    },
    {
      title: "EU Digital Services Act (DSA) - Article 25: Online Interface Design",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2065",
      description: "Regulatory mandate prohibiting the design of online interfaces in a way that deceives or manipulates users."
    }
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Architecture of Deception",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
            In the high-stakes race for user growth and data acquisition, your design team might be your greatest compliance risk. They call it "optimization." They call it "nudging." They call it "reducing friction." But in the eyes of the EDPB, the FTC, and the CPPA, it has a different name: **Dark Patterns**. Pre-checked boxes, buried opt-out links, and "Confirm-shaming" buttons are no longer just ethical lapses; they are legally invalid methods of obtaining consent. If a user is tricked into saying "yes," the answer is legally "no." And as regulators move from inspecting policies to auditing UIs, the design of your consent flow is becoming a $5 million liability.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Consent Trap
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                "When a user interface is designed to manipulate a user into an action they wouldn't have otherwise taken, the resulting consent is null and void. A $150M fine is a high price to pay for a 'clever' UI trick."
              </p>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Design is Neutral",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry's most pervasive lie is the belief that design is a neutral tool for improving user experience. Many organizations treat their consent banners as a marketing asset rather than a regulatory requirement. They optimize for "Accept All" clicks, using color theory and layout to hide the "Refuse" option.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This approach ignores the fundamental legal requirement of "informed and freely given" consent. Under GDPR and CPRA, consent must be as easy to withdraw as it is to give. If you make the "Accept" button large and green while burying the "Refuse" option in a sub-menu of grey text, you have not obtained consent; you have committed a violation.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Layout className="h-5 w-5 text-amber-500" /> Overloading and Fatigue
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Presenting users with dozens of granular toggles or a 50-page privacy policy is a dark pattern known as "overloading." It is designed to induce fatigue, pushing the user to simply click "Agree to All" to make the prompt disappear.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Target className="h-5 w-5 text-amber-500" /> The 'Confirmshaming' Tactic
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Using emotive language to discourage opt-outs (e.g., "No thanks, I'd prefer to pay more" or "I don't like saving money") is now explicitly categorized as a manipulative dark pattern by the FTC.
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
      title: "The Evidence: The EDPB and FTC Crackdown",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are no longer issuing warnings for poor UI; they are issuing major fines to establish the boundaries of "fair" design.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Case Study: Google and the 'One-Click' Principle</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              In January 2022, the French regulator (CNIL) fined Google €150M because it was more difficult to refuse cookies than to accept them. This established the "one-click to refuse" principle in Europe: the "No" button must be just as accessible as the "Yes" button.
            </p>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="h-5 w-5 text-teal-500" /> Design Violation Metrics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">$520M</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">FTC fine for Epic Games dark patterns</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">€210M</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Total CNIL fines for 'Ease of Refusal' failures</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-teal-600">Null & Void</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Legal status of consent via Dark Patterns</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The CPPA has also confirmed that any consent obtained through dark patterns is invalid under California law. This means that if you use dark patterns to build your marketing database, that entire database is legally contaminated. You cannot use the data, and you could be fined for every record you collected.
          </p>
        </div>
      )
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Cost of Manipulative UX",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-semibold">
            In the new design enforcement era, a "clever" UX trick is a radioactive liability.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <Gavel className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Administrative Sanction Risk</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Fines for dark patterns are often higher than for accidental data breaches because they imply a deliberate attempt to circumvent the law. Regulators view dark patterns as a "willful and knowing" violation, which often triggers the maximum statutory penalty tiers.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-red-500/5 border border-red-500/10">
              <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
              <div>
                <p className="font-bold">The Contaminated Asset Liability</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  If your consent flow is found to be non-compliant, you may be ordered to delete all the data you collected through that flow. For a data-driven company, this is the equivalent of a "Death Penalty" for their marketing and analytics assets.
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
      title: "The Solution Framework: Privacy-by-Design Consent",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            True compliance requires moving from **Manipulative UX** to **Verifiable Consent Architecture**.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4">The Pillars of Fair Consent Design</h4>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Layout className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>1. Visual Symmetry:</strong> The "Accept" and "Refuse" options must have equal visual prominence. No more hiding the refusal in grey sub-menus.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Fingerprint className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>2. Verifiable Consent Ledger:</strong> A cryptographically anchored record of the *exact* UI state a user saw when they gave consent, proving the absence of dark patterns.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-teal-600 mt-1 shrink-0" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>3. Granular Control:</strong> Allowing users to opt-in to specific purposes (marketing, analytics) without being forced into an all-or-nothing choice.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This approach turns consent from a UX problem into a verifiable compliance asset.
          </p>
        </div>
      )
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Auditing the Consent Flow",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Auditing your UI is an immediate priority. If any of these exist in your consent flow, you are currently at risk.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold">The Symmetry Test</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Are the 'Accept' and 'Refuse' buttons identical in size, color contrast, and font weight? If they aren't, you have a dark pattern.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold">The Click-Path Analysis</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Does it take more clicks to opt-out than it does to opt-in? If the answer is yes, you are in violation of the 'One-Click Refusal' principle.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold">Anchor the Evidence</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Capture a hash of your consent UI state and anchor it on a public blockchain. This provides you with an immutable defense when a regulator asks for proof of fair design.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Design as a Compliance Asset",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "clever" design is being replaced by the era of "verifiable" design. In a world of increasing regulatory sophistication, the design of your user interface is no longer a matter of taste; it is a matter of law. Organizations that continue to use dark patterns are building their business on a foundation of legal debt that will eventually be called in.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the tools to ensure your consent flow is not just beautiful, but bulletproof. Shift to privacy-by-design today and turn your UI from a liability into a demonstrable proof of your commitment to user trust.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your UI a Liability?</h2>
              <p className="text-xl mb-8 opacity-90">
                Audit your design today and move to a verifiable, privacy-by-design consent flow with Halogate.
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
      title="Dark Patterns in Data Collection"
      subtitle="How Your UI is Earning You a $5M Fine"
      description="Pre-checked boxes. Buried opt-outs. 'Agree to all' buttons. Learn how your design team might be building a $5M compliance violation through dark patterns and how to audit your consent UI."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="Regulatory Batch"
      badgeText="Design Compliance"
      abstract="The concept of 'dark patterns'—user interface designs that trick or manipulate users into taking actions they might not otherwise take—has moved from a topic of ethical debate to a central focus of regulatory enforcement. From the EU's Digital Services Act to the FTC's increased scrutiny of 'trap and trick' marketing, the design of your user interface is now as critical for compliance as your underlying security architecture. This whitepaper examines the common types of dark patterns and provides a framework for auditing your consent UI."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
