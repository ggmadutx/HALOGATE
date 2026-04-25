import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Fingerprint,
  Gavel,
  History,
  Landmark,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightCCPACurePeriod() {
  useEffect(() => {
    const title =
      "CCPA § 1798.150: The Structural Evolution of Enforcement and the 30-Day Cure Period";
    const description =
      "An analytical review of the elimination of the mandatory cure period under the California Privacy Rights Act (CPRA) and the transition to a continuous enforcement model.";
    const url = "https://halogate.io/insights/ccpa-cure-period";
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
    { number: "1.0", title: "Introduction: The Legislative Pivot", id: "legislative-pivot" },
    {
      number: "2.0",
      title: "Historical Context: The 2018 Regulatory Baseline",
      id: "historical-context",
    },
    {
      number: "3.0",
      title: "The CPRA Amendment: Elimination of the Mandatory Cure",
      id: "cpra-amendment",
    },
    {
      number: "4.0",
      title: "Analytical Framework: Immediate Enforcement Risk",
      id: "enforcement-risk",
    },
    {
      number: "5.0",
      title: "Case Study Analysis: Sephora and the GPC Precedent",
      id: "sephora-case",
    },
    {
      number: "6.0",
      title: "The DoorDash Settlement: Marketing Cooperative Risks",
      id: "doordash-case",
    },
    {
      number: "7.0",
      title: "Regulatory Architecture: The CPPA Supervisory Model",
      id: "cppa-architecture",
    },
    {
      number: "8.0",
      title: "Statistical Modeling: Cumulative Liability Calculations",
      id: "liability-modeling",
    },
    {
      number: "9.0",
      title: "Technical Requirements: Global Privacy Control (GPC)",
      id: "gpc-requirements",
    },
    {
      number: "10.0",
      title: "Continuous Verification: The New Compliance Standard",
      id: "continuous-verification",
    },
    {
      number: "11.0",
      title: "Conclusion: From Reactive to Proactive Governance",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "California Consumer Privacy Act (CCPA) - Original Text",
      url: "https://oag.ca.gov/privacy/ccpa",
      description:
        "The original 2018 legislation which included the 30-day 'right to cure' provision.",
    },
    {
      title: "California Privacy Rights Act (CPRA) - Amendment to CCPA",
      url: "https://cppa.ca.gov/law/cpra/",
      description:
        "The 2020 ballot initiative which amended the CCPA and eliminated the automatic 30-day cure period.",
    },
    {
      title: "CPPA Enforcement Advisory: Global Privacy Control (GPC)",
      url: "https://cppa.ca.gov/announcements/2024/20240402.html",
      description:
        "A regulatory advisory signaling immediate enforcement actions regarding browser-level privacy signals.",
    },
    {
      title: "Sephora $1.2M Settlement: AG Bonta Announces First Enforcement Action",
      url: "https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-settlement-sephora-first-enforcement-action",
      description:
        "The landmark settlement that proved the California AG's willingness to issue major fines for technical failures.",
    },
    {
      title: "DoorDash $375k Settlement: CCPA Violation in Marketing Cooperative",
      url: "https://oag.ca.gov/news/press-releases/attorney-general-bonta-announces-375000-settlement-doordash-violations-state",
      description:
        "Case study on the sale of personal information without proper disclosure and the subsequent immediate fine.",
    },
    {
      title: "FTC: Federal Scrutiny of Dark Patterns and Consent",
      url: "https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-how-companies-use-digital-dark-patterns-trick-trap-consumers",
      description:
        "Federal guidance reinforcing the move away from grace periods for deceptive UI practices.",
    },
  ];

  const sections = [
    {
      id: "legislative-pivot",
      number: "1.0",
      title: "Introduction: The Legislative Pivot",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The California Consumer Privacy Act (CCPA), as originally enacted in 2018, established a
            significant regulatory baseline for data protection in the United States. Central to its
            initial enforcement framework was Section 1798.155, which provided businesses with a
            30-day "cure period" following notification of an alleged violation. This provision
            served as a functional grace period, allowing organizations to remediate non-compliant
            practices before the imposition of administrative fines.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            However, the adoption of the California Privacy Rights Act (CPRA) via a ballot
            initiative in 2020 introduced a fundamental structural shift. By amending the CCPA, the
            CPRA effectively eliminated the mandatory 30-day cure period for most violations,
            transitioning the regulatory landscape from a cooperative remediation model to an
            immediate enforcement model. This evolution reflects a broader trend in global data
            protection—moving away from reactive compliance toward a standard of continuous,
            verifiable readiness.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> Key Statutory Shift
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                The elimination of the mandatory cure period under CPRA signals the end of the
                "warning shot" era in US privacy law. Organizations are now expected to maintain
                compliance as an ongoing operational state, rather than a project triggered by
                regulatory inquiry.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "historical-context",
      number: "2.0",
      title: "Historical Context: The 2018 Regulatory Baseline",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In its 2018 iteration, the CCPA was designed to provide a transitional path for the
            American business community. The 30-day cure period was a pragmatic inclusion intended
            to prevent the immediate "weaponization" of the private right of action and
            administrative enforcement. It allowed for dialogue between the Office of the Attorney
            General (OAG) and the regulated entity, focusing on remediation rather than immediate
            sanction.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <History className="h-4 w-4 text-teal-500" /> CCPA 1.0 (2018–2022)
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Mandatory 30-day cure period</li>
                  <li>• Enforcement led solely by the OAG</li>
                  <li>• Focus on "notice and remediation"</li>
                  <li>• Limited private right of action (data breaches only)</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-500" /> CPRA / CCPA 2.0 (2023–Present)
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• Discretionary cure period (effectively eliminated)</li>
                  <li>• Dual enforcement: OAG and CPPA</li>
                  <li>• Immediate administrative fines possible</li>
                  <li>• Expanded definitions and new consumer rights</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "cpra-amendment",
      number: "3.0",
      title: "The CPRA Amendment: Elimination of the Mandatory Cure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The CPRA significantly revised Section 1798.155, removing the language that compelled
            the Attorney General to provide a 30-day window for remediation. While the new
            California Privacy Protection Agency (CPPA) retains the *discretion* to grant a cure
            period, the legislative intent—and subsequent enforcement behavior—indicates that this
            will be the exception rather than the rule.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The impact of this amendment cannot be overstated. In the original framework, a
            technical failure (such as a broken opt-out link) could be corrected with minimal
            financial impact if addressed within the 30-day window. Under the current framework,
            that same technical failure represents an immediate violation, with fines accruing from
            the moment the non-compliance began.
          </p>
        </div>
      ),
    },
    {
      id: "enforcement-risk",
      number: "4.0",
      title: "Analytical Framework: Immediate Enforcement Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition to immediate enforcement necessitates a new risk assessment framework for
            organizations. This framework must account for the shift from "auditable events" to
            "observable states." Regulators no longer need to wait for an annual report or a
            whistleblower complaint; they can use automated scanning tools to detect violations in
            real-time.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              Factors Increasing Enforcement Probability
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  category: "Technical Observability",
                  items: [
                    "Public-facing consent banners",
                    "Global Privacy Control (GPC) response",
                    "Cookie/Tracking pixel implementation",
                    "Opt-out link functionality",
                  ],
                  icon: Search,
                },
                {
                  category: "Regulatory Focus Areas",
                  items: [
                    "Sale/Sharing of sensitive data",
                    "Employee and B2B data handling",
                    "Children's privacy protections",
                    "Dark pattern utilization",
                  ],
                  icon: Gavel,
                },
                {
                  category: "Enforcement Mechanics",
                  items: [
                    "Automated regulatory scanning",
                    "Consumer complaints to the CPPA",
                    "Targeted industry 'sweeps'",
                    "Multi-agency coordination (FTC/OAG)",
                  ],
                  icon: Activity,
                },
                {
                  category: "Liability Multipliers",
                  items: [
                    "Number of affected consumers",
                    "Duration of the violation",
                    "Intentional vs. unintentional",
                    "Prior history of non-compliance",
                  ],
                  icon: Scale,
                },
              ].map((group) => (
                <Card
                  key={group.category}
                  className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                >
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <group.icon className="h-4 w-4 text-teal-500" /> {group.category}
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
        </div>
      ),
    },
    {
      id: "sephora-case",
      number: "5.0",
      title: "Case Study Analysis: Sephora and the GPC Precedent",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The $1.2 million settlement between the California Attorney General and Sephora in
            August 2022 serves as the primary empirical evidence of the new enforcement strategy.
            The core of the violation was the failure to process Global Privacy Control (GPC)
            signals, which the OAG categorized as a "sale" of personal information under the CCPA's
            broad definition.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Key Takeaway from Sephora
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                The Attorney General's office explicitly noted that while a notice to cure was sent
                during the investigation, the enforcement action proceeded because the organization
                failed to remediate the underlying technical architecture within the required
                timeframe. This case proved that "trying to fix it" is not a defense against
                immediate sanctions for established non-compliance.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "doordash-case",
      number: "6.0",
      title: "The DoorDash Settlement: Marketing Cooperative Risks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The $375,000 settlement with DoorDash in February 2024 further clarified the OAG's
            stance on "sales" of personal information in the context of marketing cooperatives. The
            investigation revealed that DoorDash shared customer data with a marketing cooperative
            without providing the required opt-out notice and link.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This enforcement action is significant because it targeted a common industry practice
            that many organizations had classified as "service provider" sharing rather than a
            "sale." The immediate fine reinforced that the OAG will apply its own interpretation of
            "sale" and "share" regardless of the organization's internal classification, and will do
            so without granting a mandatory period for re-classification.
          </p>
        </div>
      ),
    },
    {
      id: "cppa-architecture",
      number: "7.0",
      title: "Regulatory Architecture: The CPPA Supervisory Model",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The creation of the California Privacy Protection Agency (CPPA) introduced a dedicated
            regulatory body focused solely on privacy enforcement. Unlike the OAG, which has a broad
            mandate across all consumer protection issues, the CPPA is architected for deep,
            technical supervision of data practices.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The CPPA's supervisory model is moving toward a more "European" approach, characterized
            by active monitoring, stakeholder engagement, and the use of enforcement advisories.
            These advisories provide clear signals of regulatory intent, but they also serve as a
            warning that immediate action will follow for those who do not align their technical
            stacks with the advisory's requirements.
          </p>
        </div>
      ),
    },
    {
      id: "liability-modeling",
      number: "8.0",
      title: "Statistical Modeling: Cumulative Liability Calculations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a "no-cure" environment, liability is a function of volume and duration. The CCPA's
            penalty structure—up to $2,500 per unintentional violation and $7,500 per intentional
            violation—is applied "per consumer, per violation."
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5 text-center">
                <p className="text-3xl font-bold text-teal-600">10,000</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-2">
                  Affected Consumers
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5 text-center">
                <p className="text-3xl font-bold text-teal-600">$2,500</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-2">
                  Per Violation Penalty
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5 text-center">
                <p className="text-3xl font-bold text-red-600">$25M</p>
                <p className="text-xs text-gray-500 uppercase tracking-wider mt-2">
                  Theoretical Base Liability
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
            This simple calculation demonstrates why the elimination of the cure period is a
            systemic risk for organizations. A technical error that persists for even a few days
            across a large user base can result in liability that exceeds the organization's
            insurance coverage or even its total capitalization.
          </p>
        </div>
      ),
    },
    {
      id: "gpc-requirements",
      number: "9.0",
      title: "Technical Requirements: Global Privacy Control (GPC)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The most significant technical requirement established by the OAG and CPPA is the
            mandatory recognition of the Global Privacy Control (GPC). This browser-level signal
            allows consumers to opt-out of the sale and sharing of their personal information across
            all websites they visit.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Zap className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">Mandatory Recognition</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Recognition of the GPC is not optional. It is a legally required technical measure
                that must be implemented in a way that is frictionless and immediate for the user.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "continuous-verification",
      number: "10.0",
      title: "Continuous Verification: The New Compliance Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The shift in enforcement requires a corresponding shift in compliance methodology.
            Organizations must transition from "point-in-time" audits to "continuous verification."
            This involves the use of automated testing tools that simulate consumer interactions and
            verify regulatory responses (such as GPC signal processing) on a daily basis.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Verification must extend beyond the UI. It must include the data layer—ensuring that an
            opt-out signal in the browser is correctly propagated to all downstream marketing and
            analytics partners in real-time.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: From Reactive to Proactive Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The elimination of the CCPA's mandatory cure period is a definitive turning point in
            American privacy law. It signals that regulators no longer view data protection as a set
            of policies to be drafted, but as a set of technical controls to be maintained. The age
            of the "warning shot" has ended, and the era of immediate, technical accountability has
            begun.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Organizations that continue to rely on a reactive compliance posture are operating at a
            level of risk that is structurally unsustainable. The only defensible strategy in the
            post-CPRA environment is one of proactive governance—where compliance is built into the
            architecture of the stack and verified in real-time.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Transition to Continuous Compliance</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Eliminate the risk of immediate fines by anchoring your privacy controls in a
                verifiable truth layer.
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
      title="CCPA § 1798.150: The Structural Evolution of Enforcement"
      tagline="An analytical review of the elimination of the mandatory cure period and the transition to a continuous enforcement model."
      readTime="15 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          The original California Consumer Privacy Act (CCPA) offered a structural safety net for
          organizations: the 30-day "cure period." With the implementation of the California Privacy
          Rights Act (CPRA), this mandatory grace period has been eliminated, granting regulators
          the authority to issue immediate sanctions for non-compliance. This paper analyzes the
          empirical impact of this shift on corporate risk modeling, reviews the landmark
          enforcement actions against Sephora and DoorDash, and proposes a new architecture for
          continuous compliance verification.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on a statutory analysis of the CCPA and CPRA, public settlement documents from the California Office of the Attorney General, and enforcement advisories issued by the California Privacy Protection Agency (CPPA) through Q1 2026."
    />
  );
}
