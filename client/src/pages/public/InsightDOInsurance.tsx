import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Scale,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Gavel,
  Lock,
  FileText,
  Clock,
  Calendar,
  ShieldAlert,
  Search,
  Zap,
  ShieldCheck,
  Activity,
  UserCheck,
  Target,
  FileCheck,
  Landmark,
  Briefcase,
  Layers,
  Balance,
  ShieldOff,
  History,
  TrendingDown,
  FileSearch,
  AlertCircle,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightDOInsurance() {
  useEffect(() => {
    const title = "D&O Insurance is Not a Get-Out-of-Jail-Free Card";
    const description =
      "Executives assume their D&O policy protects them personally. In reality, cyber-exclusions, conduct clauses, and regulatory public policy are leaving CISOs bankrupt. Learn how to bridge the gap with proof.";
    const url = "https://halogate.io/insights/do-insurance";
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
    { number: "1.0", title: "The Coverage Illusion", id: "coverage-illusion" },
    { number: "2.0", title: "The Four Deadly Exclusions", id: "deadly-exclusions" },
    {
      number: "3.0",
      title: "Conduct Exceptions: When the Policy Evaporates",
      id: "conduct-exceptions",
    },
    { number: "4.0", title: "Regulatory Fines: The Uninsurable Risk", id: "regulatory-fines" },
    {
      number: "5.0",
      title: "Prior Known Circumstances: The Disclosure Trap",
      id: "disclosure-trap",
    },
    { number: "6.0", title: "The Cyber Liability Gap: D&O vs. Cyber Policy", id: "liability-gap" },
    {
      number: "7.0",
      title: "SolarWinds and the Failure of Traditional Protection",
      id: "solarwinds-failure",
    },
    {
      number: "8.0",
      title: "The Solution: Cryptographic Due Diligence Proof",
      id: "solution-framework",
    },
    {
      number: "9.0",
      title: "Implementation: Building the Defensible Record",
      id: "implementation-path",
    },
    { number: "10.0", title: "Conclusion: Insurance vs. Evidence", id: "conclusion" },
  ];

  const citations = [
    {
      title: "Marsh: The State of D&O Insurance for Cybersecurity Risks (2024)",
      url: "https://www.marsh.com/us/services/directors-officers-liability/insights/do-insurance-cybersecurity-risks.html",
      description:
        "Analysis of the narrowing coverage for cyber-related fiduciary breaches in standard D&O policies.",
    },
    {
      title: "SEC v. Timothy G. Brown (SolarWinds CISO Case Analysis)",
      url: "https://www.sec.gov/litigation/litrelease/lr-25881",
      description:
        "Impact of individual regulatory charges on the availability of corporate indemnification and insurance defense.",
    },
    {
      title: "Lloyd's of London: State-Backed Cyber Attack Exclusions",
      url: "https://www.lloyds.com/news-and-insights/news/market-bulletin-cyber-war-exclusions",
      description:
        "Mandatory policy language excluding coverage for attacks deemed to be state-sponsored—a common tag for major breaches.",
    },
    {
      title: "The Caremark Standard and D&O Liability (Delaware Law Review)",
      url: "https://corpgov.law.harvard.edu/2023/02/08/delaware-court-of-chancery-clarifies-officer-oversight-duties/",
      description:
        "How failing to monitor 'mission-critical' risks can trigger conduct exclusions in executive insurance.",
    },
    {
      title: "Allianz: Cyber Risk and D&O Insurance Trends (2025)",
      url: "https://www.agcs.allianz.com/news-and-insights/reports/cyber-risk-trends.html",
      description:
        "Report on the increasing frequency of insurers denying D&O claims related to cybersecurity oversight failures.",
    },
  ];

  const sections = [
    {
      id: "coverage-illusion",
      number: "1.0",
      title: "The Coverage Illusion",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Directors and Officers (D&O) insurance has long been the primary comfort for executives
            worried about corporate liability. The standard pitch is simple: "If you get sued for a
            wrongful act, we pay." But in the era of cyber-liability, this comfort is an illusion.
            "Wrongful acts" has a specific legal definition that is narrowing every year, and
            cyber-risk is the primary tool insurers use to narrow it.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldOff className="h-5 w-5 text-teal-500" /> The Mirage
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Relying on D&O insurance for personal cyber-liability is like bringing a paper
                umbrella to a hurricane. It looks good until it actually starts to rain."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Many CISOs assume they are covered by the corporate policy, only to find that standard
            exclusions for "criminal acts," "regulatory fines," and "prior known circumstances"
            leave them personally bankrupt. When the SEC comes for an executive, the insurer's first
            move isn't to defend the executive—it's to find a reason why the policy doesn't apply.
          </p>
        </div>
      ),
    },
    {
      id: "deadly-exclusions",
      number: "2.0",
      title: "The Four Deadly Exclusions",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Standard D&O policies are minefields of exclusions that specifically target the types of
            failures common in cybersecurity. These are not minor technicalities; they are
            structural barriers to coverage.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-red-500" /> Conduct Exclusion
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Triggers if an executive is found to have committed "gross negligence" or "willful
                  misconduct." In cyber-cases, regulators often lead with these exact charges.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-red-500" /> War/State Actor
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Lloyd's of London now mandates exclusions for "state-backed" attacks. Since most
                  major breaches are attributed to nation-states, this potentially excludes all
                  material cyber-claims.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            These exclusions turn the insurance policy into a "conditional promise" that is almost
            impossible to collect on when a material breach occurs.
          </p>
        </div>
      ),
    },
    {
      id: "conduct-exceptions",
      number: "3.0",
      title: "Conduct Exceptions: When the Policy Evaporates",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most D&O policies have a "Conduct Exclusion" that triggers upon a formal allegation or a
            final adjudication of "fraud" or "intentional illegal acts." If the SEC charges a CISO
            with fraud—as they did in the SolarWinds case—the insurer may "reserve their rights" and
            stop paying for the CISO's legal defense.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" /> The Defence Gap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              In a high-stakes federal case, legal fees can reach $500k to $1M in the first few
              months. If the insurer triggers the Conduct Exclusion, the executive must pay these
              fees from their personal savings. For most CISOs, this is a path to immediate
              bankruptcy.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The insurer is effectively betting against the executive. If the executive loses, the
            insurer doesn't have to pay. If the executive wins, the insurer might pay—but only after
            the executive has already spent their life savings on the defense.
          </p>
        </div>
      ),
    },
    {
      id: "regulatory-fines",
      number: "4.0",
      title: "Regulatory Fines: The Uninsurable Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Many jurisdictions (including many US states and EU countries) prohibit the insurance of
            regulatory fines as a matter of "public policy." The logic is simple: if you can insure
            against a fine, the fine loses its deterrent effect.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-red-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <TrendingDown className="h-5 w-5 text-red-500" /> The Fine Trap
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              If the SEC or a DPA fines you $250,000 personally for an oversight failure, you cannot
              use your insurance to pay it. It must come from your personal after-tax income. This
              is the "Uninsurable Risk" that no broker mentions during the policy renewal.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Anatomy of an Insurance Denial
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why D&O insurance fails CISOs, one must examine the specific behavior of
              insurers during a claim. An insurance company is a profit-seeking entity with a team
              of lawyers dedicated to "claims mitigation"—which is industry-speak for finding
              reasons to not pay. When a catastrophic breach occurs, the insurer's liability could
              reach into the tens of millions. Their primary incentive is to find an exclusion that
              applies.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The "Conduct Exclusion" is the most common tool for denial. It doesn't require a
              conviction; it often just requires a "judicial finding" or a "final adjudication" that
              a wrongful act was intentional. In the context of cybersecurity, if a CISO is found to
              have known about a risk and "failed to act," an insurer can argue this was an
              intentional omission. The CISO is then left to fight the insurer in court while
              simultaneously fighting the regulator.
            </p>
            <div className="bg-purple-50 dark:bg-purple-900/10 p-6 rounded-lg border border-purple-500/20">
              <h5 className="text-purple-900 dark:text-purple-400 font-bold mb-2">
                The 'Reservation of Rights'
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In many cases, an insurer will issue a "Reservation of Rights" letter. This means
                they will pay for your defense *for now*, but if they later determine that an
                exclusion applies, they reserve the right to claw back every penny they spent. This
                creates a "shadow liability" for the executive, who may suddenly find themselves
                owing $1M in legal fees to their own insurer.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the "Prior Knowledge" exclusion is a lethal trap. During the renewal
              process, insurers ask if any director or officer is aware of "any fact, circumstance,
              or situation which could reasonably be expected to give rise to a claim." This is a
              broad, subjective question. If a CISO has a risk register with 500 items, and one of
              those items later causes a breach, the insurer will argue that the CISO had "prior
              knowledge" and failed to disclose it during renewal.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This creates a "lose-lose" scenario. If you disclose every risk, your premiums
              skyrocket or you are denied coverage. If you don't disclose everything, your claim is
              denied. The only way to survive this is to have an immutable, third-party record of
              exactly what was known, what was prioritized, and why. Proof is the only thing an
              insurer's lawyer can't argue away.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the era of personal accountability, these fines are being leveled at the individual
            executive to "send a message." That message is: you are on your own.
          </p>
        </div>
      ),
    },
    {
      id: "disclosure-trap",
      number: "5.0",
      title: "Prior Known Circumstances: The Disclosure Trap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            D&O insurance is a "claims-made" policy. During every renewal, you must disclose any
            "prior known circumstances" that could lead to a claim. If you knew about a material
            vulnerability in June, but didn't disclose it to the insurer during the October renewal,
            any claim related to that vulnerability in December will be denied.
          </p>
          <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
            <h4 className="text-red-900 dark:text-red-400 font-bold mb-2 flex items-center gap-2">
              <History className="h-5 w-5" /> The Knowledge Record
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Insurers now subpoena internal bug trackers and risk registers during the claims
              process. If they find you knew about a risk and "forgot" to tell them, they will deny
              the claim for "misrepresentation." Your own diligence is being used to disqualify your
              coverage.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Psychology of the Insurance Renewal
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why the disclosure trap is so effective, one must look at the internal
              dynamics of a company during an insurance renewal. The goal of the CFO and the Risk
              Manager is typically to "manage the premium"—to keep the cost of insurance as low as
              possible. This creates an enormous amount of pressure on the CISO to "recharacterize"
              risks as "managed" or "remediated" during the renewal process.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              When a CISO tells the board that a risk is "under control" to avoid a premium hike,
              they are creating a "Misrepresentation Trap." If that risk later leads to a breach,
              the insurer will point to the renewal application as proof of fraud. The CISO, who was
              just trying to be a "team player," suddenly finds themselves being accused of
              misleading the insurer. This is the "Conflict of Interest" that exists at the heart of
              every corporate insurance policy.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
              <h5 className="text-amber-900 dark:text-amber-400 font-bold mb-2">
                The 'Reasonable Expectations' Test
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Insurers apply a "Reasonable Expectations" test to disclosures. If a "Reasonable
                CISO" would have known that a particular vulnerability could lead to a claim, and
                you didn't disclose it, the claim will be denied. This is a subjective test that is
                almost always weighted in favor of the insurer. The only way to win is to have a
                standardized, objective, and anchored process for risk disclosure.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the "Prior Knowledge" exclusion is often used to deny coverage for
              "systemic" risks. If you have been warned about a lack of MFA (Multi-Factor
              Authentication) for years, and a breach finally occurs because of it, the insurer will
              argue this was a "pre-existing condition" that was never properly addressed. They will
              claim they were insuring you against "accidents," not against "inevitable consequences
              of known neglect."
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To avoid this trap, you must move from "Annual Disclosures" to "Continuous Anchoring."
              By anchoring your risk register and your board updates to an immutable ledger, you
              create a "Truth Record" that can't be recharacterized by the insurer's lawyers. You
              can prove exactly what was known, when it was reported, and why it was prioritized.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only way to win this game is to have an immutable, verified record of what was known
            and what was disclosed to the board—and the insurer—in real-time.
          </p>
        </div>
      ),
    },
    {
      id: "liability-gap",
      number: "6.0",
      title: "The Cyber Liability Gap: D&O vs. Cyber Policy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            There is a massive "gap" between D&O insurance and Cyber insurance. Cyber policies are
            designed to protect the entity (remediation costs, legal fees for the company). D&O
            policies are designed to protect the directors (fiduciary breaches).
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-blue-500" /> Cyber Policy
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                "We don't cover management liability or fiduciary breaches. Talk to D&O."
              </p>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-purple-500" /> D&O Policy
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                "We don't cover data breaches or IT failures. Talk to Cyber."
              </p>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The individual executive is caught in this crossfire. When a breach leads to a
            shareholder suit for "oversight failure," both insurers will point at each other. This
            is the "Cyber Liability Gap" where personal assets are lost.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-failure",
      number: "7.0",
      title: "SolarWinds and the Failure of Traditional Protection",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's charges against SolarWinds' CISO, Timothy Brown, are a perfect case study in
            the failure of traditional protection. Brown was charged personally with fraud. This
            immediately triggered the "conduct exclusions" and "uninsurable risk" clauses in
            standard D&O policies.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Brown was forced to defend himself against a federal agency with near-unlimited
            resources. In this scenario, the corporate indemnification agreement—which should have
            protected him—became a liability. The board had to distance itself from him to protect
            its own members, leaving him isolated.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <FileSearch className="h-5 w-5 text-blue-500" /> The Warning
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              If the most high-profile CISO in the country can be left to fend for himself, so can
              you. Traditional insurance and corporate legal support are not "defenses"—they are
              "amenities" that can be withdrawn at any time.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Cryptographic Due Diligence Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only way to survive the failure of insurance is to move from "Policy-Based
            Protection" to "Evidence-Based Defense." You need a Cryptographic Due Diligence Proof—a
            system that proves you acted reasonably, regardless of what the insurer or the board
            says.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Defensible Record Architecture
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <History className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Immutable Timeline
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Every risk assessment, board update, and budget request is anchored to a
                    blockchain, creating a permanent record of your diligence.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <Activity className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Continuous Verify
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Use an independent mesh to verify control health, bypassing curated reports and
                    creating a "Reasonable Executive" evidence trail.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Personal Defence
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    If insurance fails, you have a mathematically verifiable record of your due
                    diligence to show the court and the regulator.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "9.0",
      title: "Implementation: Building the Defensible Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a defensible posture requires a shift from "Trust" to "Proof":
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                1
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Independent Evidence Mesh</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Connect your critical systems directly to an independent evidence mesh. Bypass the
                  manual reporting pipeline that insurers love to disqualify.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                2
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Anchor Your Disclosures</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Anchor all internal risk assessments and external board presentations. Create an
                  immutable timeline of exactly what you knew and when you reported it.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                3
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Personal Evidence Vault</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ensure your record of diligence is independent of your corporate credentials. If
                  the board turns against you, your truth stays with you.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: Insurance vs. Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            D&O insurance is a valuable corporate tool, but it is not a personal defense strategy.
            In the era of cyber-accountability, the only real protection is the Truth—mathematically
            proven and immutably anchored.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Don't rely on a paper umbrella when the storm hits. Build a defensible record of your
            due diligence today. If the insurer denies the claim, or the board denies the indemnity,
            you will have the mathematical proof you need to survive.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Build Your Defensible Evidence
                Today
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Transition from insurance-based trust to cryptographic-based proof. Protect your
                personal future with Halogate.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    className="bg-teal-600 hover:bg-teal-700 text-white min-h-9"
                    data-testid="button-request-demo"
                  >
                    Request Policy Review <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button variant="outline" className="min-h-9" data-testid="button-verify-hash">
                    Verify Evidence <Search className="ml-2 h-4 w-4" />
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
      title="D&O Insurance is Not a Get-Out-of-Jail-Free Card"
      subtitle="What your policy actually excludes when a data crisis hits — and why most CISOs don't find out until it's too late."
      abstract="Directors and Officers (D&O) insurance has long been the primary comfort for executives worried about corporate liability. However, the intersection of cyber-risk and individual executive accountability has exposed massive gaps in these policies. Many CISOs assume they are covered, only to find that standard exclusions for criminal acts, regulatory fines, and 'prior known circumstances' leave them personally exposed. This paper dissects the anatomy of a D&O policy and proposes a new standard for defensible record-keeping."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="Executive Liability"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-do-insurance"
    />
  );
}
