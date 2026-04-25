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
  MousePointer2,
  Activity,
  UserCheck,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightDarkPatterns() {
  useEffect(() => {
    const title = "FTC Section 5 and the DSA: A Regulatory Framework for Deceptive UX Design";
    const description =
      "A research-oriented analysis of the evolving global regulatory landscape regarding manipulative user interface design and its impact on informed consent.";
    const url = "https://halogate.io/insights/dark-patterns";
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
    { number: "1.0", title: "Introduction: The Taxonomy of Deception", id: "taxonomy-deception" },
    { number: "2.0", title: "FTC Section 5: Unfair and Deceptive Practices", id: "ftc-framework" },
    {
      number: "3.0",
      title: "The EU Digital Services Act (DSA): Article 25 Mandates",
      id: "dsa-mandates",
    },
    { number: "4.0", title: "GDPR and the Nullification of Consent", id: "gdpr-nullification" },
    {
      number: "5.0",
      title: "Case Study: Epic Games and the $520M Settlement",
      id: "epic-games-case",
    },
    {
      number: "6.0",
      title: "The 'One-Click Refusal' Principle: CNIL Enforcement",
      id: "cnil-enforcement",
    },
    {
      number: "7.0",
      title: "Cognitive Biases in UI Design: An Empirical Review",
      id: "cognitive-biases",
    },
    {
      number: "8.0",
      title: "Dark Pattern Classification: The EDPB Guidelines",
      id: "edpb-classification",
    },
    {
      number: "9.0",
      title: "Verifiable Consent Architecture: Beyond the Banner",
      id: "verifiable-architecture",
    },
    {
      number: "10.0",
      title: "Audit Methodology: Quantifying Design Manipulation",
      id: "audit-methodology",
    },
    { number: "11.0", title: "Conclusion: From Dark to Transparent Design", id: "conclusion" },
  ];

  const citations = [
    {
      title: "EDPB Guidelines 03/2022 on Dark Patterns in Social Media Platforms",
      url: "https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-032022-dark-patterns-social-media-platform-interfaces_en",
      description:
        "The primary European guidance defining and categorizing dark patterns under GDPR.",
    },
    {
      title: "FTC Report: Bringing Dark Patterns to Light",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-how-companies-use-digital-dark-patterns-trick-trap-consumers",
      description:
        "A comprehensive federal analysis of manipulative design practices used to deceive consumers into data sharing and purchases.",
    },
    {
      title: "CNIL €150M Fine for Google: One-Click Refusal Principle",
      url: "https://www.cnil.fr/en/cookies-cnil-fines-google-and-facebook-total-210-million-euros",
      description:
        "The landmark ruling that established the legal requirement for refusal mechanisms to be as easy to use as consent mechanisms.",
    },
    {
      title: "Epic Games $520M Settlement with FTC: Dark Patterns Enforcement",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/12/fortnite-over-500-million-settlements-ftc-allegations-epic-games-violated-childrens-privacy-law",
      description:
        "Case study on how manipulative UI design led to one of the largest consumer protection fines in history.",
    },
    {
      title: "California Privacy Rights Act (CPRA) - Prohibiting Dark Patterns",
      url: "https://cppa.ca.gov/law/cpra/",
      description:
        "Section 1798.140(h) which explicitly states that consent obtained through dark patterns does not constitute 'consent' under California law.",
    },
    {
      title: "EU Digital Services Act (DSA) - Article 25: Online Interface Design",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2065",
      description:
        "Regulatory mandate prohibiting the design of online interfaces in a way that deceives or manipulates users.",
    },
  ];

  const sections = [
    {
      id: "taxonomy-deception",
      number: "1.0",
      title: "Introduction: The Taxonomy of Deception",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The term "Dark Patterns" refers to user interface (UI) designs that are architected to
            manipulate users into taking actions they might not otherwise take, often to the
            detriment of their privacy or financial interests. While previously a subject of ethical
            debate within the design community, dark patterns have now moved into the center of the
            global regulatory landscape.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            From the Federal Trade Commission (FTC) in the United States to the European Data
            Protection Board (EDPB), regulators are increasingly treating manipulative design as a
            functional violation of consumer protection and data privacy laws. This paper examines
            the evolving taxonomy of dark patterns, the specific legislative frameworks targeting
            these practices, and the technical requirements for obtaining verifiable,
            non-manipulated consent.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Layout className="h-5 w-5 text-teal-500" /> Defining the Problem
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                A "Dark Pattern" is not merely bad design; it is a structural manipulation of the
                user's choice architecture. When a UI is optimized to hide the negative consequences
                of an action, the resulting "consent" is legally nullified under modern privacy
                frameworks.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "ftc-framework",
      number: "2.0",
      title: "FTC Section 5: Unfair and Deceptive Practices",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the United States, the Federal Trade Commission (FTC) leverages Section 5 of the FTC
            Act—which prohibits "unfair or deceptive acts or practices"—to target dark patterns. The
            FTC's 2022 report, "Bringing Dark Patterns to Light," identified four primary categories
            of design deception: misleading consumers and misrepresenting choices, failing to
            provide important information, subverting consumer choice, and using default settings to
            trap consumers.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-teal-500" /> FTC Enforcement Tiers
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Deceptive Marketing (e.g., fake countdown timers)</li>
                  <li>• Hidden Fees (e.g., 'drip pricing')</li>
                  <li>• Difficult Cancellations (the 'roach motel')</li>
                  <li>• Unauthorized Charges (especially in gaming)</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Regulatory Impact
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Multi-million dollar civil penalties</li>
                  <li>• Mandatory behavioral monitorings</li>
                  <li>• Disgorgement of ill-gotten revenues</li>
                  <li>• Required redesign of user interfaces</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "dsa-mandates",
      number: "3.0",
      title: "The EU Digital Services Act (DSA): Article 25 Mandates",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The European Union's Digital Services Act (DSA), which became fully applicable in
            February 2024, introduces an explicit prohibition on dark patterns in Article 25. The
            mandate requires providers of online platforms not to design, organize, or operate their
            online interfaces in a way that deceives or manipulates users or that otherwise
            materially distorts or impairs the ability of users to make free and informed decisions.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This represents a significant escalation from the "general principles" of the GDPR to a
            specific, design-focused regulatory requirement. Article 25 specifically targets
            practices that make it difficult for users to terminate services, or that repeatedly ask
            for consent after a user has already refused.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-nullification",
      number: "4.0",
      title: "GDPR and the Nullification of Consent",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under the GDPR, consent must be "freely given, specific, informed, and unambiguous."
            Dark patterns, such as "forced consent" or "obfuscated opt-outs," violate these
            requirements. The EDPB Guidelines 03/2022 clarify that if a UI is designed to push a
            user toward consent, that consent is not "freely given" and is therefore legally
            invalid.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <UserCheck className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The Contaminated Database</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                If consent is nullified due to dark patterns, any data collected based on that
                consent is considered illegally processed. Regulators may order the total deletion
                of the affected user base.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "epic-games-case",
      number: "5.0",
      title: "Case Study: Epic Games and the $520M Settlement",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The December 2022 settlement between the FTC and Epic Games (Fortnite) represents the
            largest dark pattern enforcement action in history. The FTC alleged that Epic used
            "counterintuitive, inconsistent, and confusing button configurations" to trick users
            into making unintended in-game purchases.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The settlement—comprised of a $275M penalty for COPPA violations and $245M in consumer
            refunds—established a clear precedent: the architecture of the UI is as legally relevant
            as the product being sold. The FTC's focus on "frictionless" purchasing as a deceptive
            practice marks a major shift in how digital commerce is regulated.
          </p>
        </div>
      ),
    },
    {
      id: "cnil-enforcement",
      number: "6.0",
      title: "The 'One-Click Refusal' Principle: CNIL Enforcement",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The French regulator, CNIL, has been a leader in enforcing design symmetry in cookie
            consent banners. In 2022, CNIL fined Google €150M and Facebook €60M because it was
            significantly more difficult for users to refuse cookies than to accept them.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <MousePointer2 className="h-4 w-4 text-teal-500" /> Symmetry Requirement
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  The 'Refuse' button must be as easy to click as the 'Accept' button. Hiding the
                  'No' option behind a 'Settings' link while the 'Yes' option is a prominent primary
                  button is a violation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Immediate Impact
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  These fines established the 'Ease of Use' standard as a quantifiable metric for
                  regulatory compliance. UI designers are now effectively compliance officers.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "cognitive-biases",
      number: "7.0",
      title: "Cognitive Biases in UI Design: An Empirical Review",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Dark patterns succeed by exploiting known cognitive biases. Empirical research
            identifies several key biases used in deceptive UX:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-600 dark:text-gray-400 ml-4">
            <li>
              <strong>Default Effect:</strong> Users are highly likely to accept the pre-selected
              option.
            </li>
            <li>
              <strong>Scarcity Bias:</strong> Fake countdown timers create a false sense of urgency.
            </li>
            <li>
              <strong>Anchoring:</strong> Showing a 'discounted' price next to an inflated original
              price.
            </li>
            <li>
              <strong>Confirmshaming:</strong> Using emotive language to make the user feel guilty
              for opting out.
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "edpb-classification",
      number: "8.0",
      title: "Dark Pattern Classification: The EDPB Guidelines",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EDPB Guidelines 03/2022 provide a detailed classification of dark patterns in social
            media interfaces. These classifications are becoming the de facto standard for all
            online platforms:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: "Overloading",
                items: ["Continuous prompting", "Privacy maze", "Too many choices"],
                icon: Layout,
              },
              {
                title: "Skipping",
                items: ["Deceptive defaults", "Hiding opt-outs", "Forced login"],
                icon: MousePointer2,
              },
              {
                title: "Stirring",
                items: ["Confirmshaming", "Visual interference", "Emotional manipulation"],
                icon: AlertTriangle,
              },
              {
                title: "Fickle",
                items: ["Unstable UI", "Hidden changes", "Inconsistent terminology"],
                icon: Zap,
              },
            ].map((group) => (
              <Card
                key={group.title}
                className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
              >
                <CardContent className="py-5">
                  <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                    <group.icon className="h-4 w-4 text-teal-500" /> {group.title}
                  </h5>
                  <ul className="space-y-2">
                    {group.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400"
                      >
                        <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "verifiable-architecture",
      number: "9.0",
      title: "Verifiable Consent Architecture: Beyond the Banner",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Compliance in the age of the DSA and GDPR requires a shift from "policy" to "proof." A
            verifiable consent architecture captures the exact state of the UI at the moment consent
            was granted.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Fingerprint className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">UI State Witnessing</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                By anchoring a hash of the consent UI (including CSS and layout) to a public
                blockchain, organizations can prove the absence of dark patterns during a regulatory
                audit.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "audit-methodology",
      number: "10.0",
      title: "Audit Methodology: Quantifying Design Manipulation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Auditing a UI for dark patterns involves both qualitative and quantitative analysis. Key
            metrics include the "Click-Depth" required for refusal versus acceptance, the "Visual
            Prominence Ratio" of primary versus secondary actions, and the "Cognitive Friction
            Index" of the consent flow.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A compliant design should achieve a 1:1 ratio for click-depth and visibility across all
            affirmative and negative choices. Any deviation from this symmetry must be documented
            with a specific, non-manipulative justification.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: From Dark to Transparent Design",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The regulatory crackdown on dark patterns marks the end of "clever" design as a growth
            strategy. In the new regulatory environment, the user interface is a functional part of
            the compliance stack. Organizations that continue to use manipulative design are
            building on a foundation of legal debt that will eventually result in massive fines and
            data nullification.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The path forward is transparent, symmetric design, backed by cryptographic proof of
            informed consent. At Halogate, we provide the tools to witness and verify your design
            integrity, turning your UI from a compliance liability into a demonstrable asset of user
            trust.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Witness Your Design Integrity</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Stop guessing about dark pattern liability. Anchor your consent flows in a
                verifiable truth layer and prove your commitment to fair design.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Explore Truth Layer</a>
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
      title="FTC Section 5 and the DSA: The Regulatory Framework for UI Design"
      tagline="A research-oriented analysis of the evolving global regulatory landscape regarding manipulative user interface design."
      readTime="20 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The emergence of "dark patterns"—manipulative user interface designs—has triggered a
          global regulatory response, moving from ethical concerns to specific legal prohibitions.
          From the US FTC's Section 5 enforcement to the EU Digital Services Act's (DSA) explicit
          mandates in Article 25, the architecture of the user interface is now as legally
          significant as the underlying data processing activities. This paper examines the taxonomy
          of deceptive design, the empirical evidence of regulatory crackdown, and the technical
          requirements for achieving "fair design" symmetry and verifiable informed consent.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research synthesizes FTC enforcement reports, EDPB design guidelines, DSA Article 25 requirements, and CNIL case law to define a quantitative framework for assessing dark pattern liability."
    />
  );
}
