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
  UserCheck,
  Search,
  Zap,
  Landmark,
  Briefcase,
  Layers,
  Activity,
  Balance,
  ShieldCheck,
  EyeOff,
  Bell,
  LayoutDashboard,
  BarChart3,
  Network,
  PenTool,
  ClipboardCheck,
  History,
  TrendingDown,
  FileSearch,
  Target,
  FileCheck
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightCSuiteNegligence() {
  useEffect(() => {
    const title = "C-Suite Negligence: When 'I Didn't Know' Becomes Gross Negligence";
    const description = "The historical defense of 'plausible deniability' for C-suite executives is rapidly being reclassified as 'gross negligence' by regulators and courts. Learn how to build a defensible evidence record.";
    const url = "https://halogate.io/insights/c-suite-negligence";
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
    { number: "1.0", title: "The Death of Plausible Deniability", id: "death-deniability" },
    { number: "2.0", title: "The 'Sullivan' Effect: Criminalizing Silence", id: "sullivan-effect" },
    { number: "3.0", title: "Caremark Duties in the Cyber Era", id: "caremark-duties" },
    { number: "4.0", title: "The SEC's 'Reasonable Investigation' Standard", id: "sec-standard" },
    { number: "5.0", title: "SolarWinds: A Study in Personal Liability", id: "solarwinds-case" },
    { number: "6.0", title: "The Lie of the 'Curated' Dashboard", id: "dashboard-lie" },
    { number: "7.0", title: "The Evidence Trap: Fragmented GRC", id: "evidence-trap" },
    { number: "8.0", title: "The Solution: Cryptographic Fiduciary Proof", id: "solution-framework" },
    { number: "9.0", title: "Implementation: The Defensible C-Suite", id: "implementation-path" },
    { number: "10.0", title: "Conclusion: From Trust to Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "SEC v. SolarWinds Corp. and Timothy G. Brown (S.D.N.Y. 2023)",
      url: "https://www.sec.gov/litigation/litrelease/lr-25881",
      description: "Landmark SEC enforcement action charging both a corporation and its CISO with fraud for misleading investors about cybersecurity risks.",
    },
    {
      title: "In re Caremark International Inc. Derivative Litigation, 698 A.2d 959 (Del. Ch. 1996)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description: "The foundational case establishing the duty of directors to ensure that corporate reporting systems exist and are monitored.",
    },
    {
      title: "United States v. Joseph Sullivan (N.D. Cal. 2023)",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-security-officer-uber-sentenced-three-years-probation-condoning-hush-money",
      description: "Criminal conviction of a CISO for obstruction of justice and misprision of a felony related to a data breach cover-up.",
    },
    {
      title: "Marchand v. Barnhill, 212 A.3d 805 (Del. 2019)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=supreme%20court",
      description: "Delaware Supreme Court decision clarifying that boards must monitor mission-critical risks, of which cybersecurity is now primary.",
    },
    {
      title: "SEC Final Rule: Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure",
      url: "https://www.sec.gov/rules/2023/07/cybersecurity-risk-management-strategy-governance-and-incident-disclosure",
      description: "New SEC mandates for material incident disclosure (4-day rule) and periodic reporting of governance practices.",
    },
    {
      title: "Delaware Court of Chancery: In re McDonald's Corp. Stockholder Derivative Litigation (2023)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description: "Clarification that corporate officers, not just directors, owe a fiduciary duty of oversight.",
    },
  ];

  const sections = [
    {
      id: "death-deniability",
      number: "1.0",
      title: "The Death of Plausible Deniability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For decades, the "Corporate Shield" was thought to be an impenetrable barrier for individual executives. The Chief Information Security Officer (CISO) or the Chief Technology Officer (CTO) operated under a comfortable assumption: if the systems failed, the company paid. The individual might lose their job, but their personal assets, their liberty, and their legal standing remained protected by the entity.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Shift
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "In a modern regulatory environment, 'plausible deniability' is no longer a defense—it is a confession of systemic failure."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Today, that assumption is not just outdated; it is dangerous. Regulators, led by the US Securities and Exchange Commission (SEC) and emboldened by the Delaware Court of Chancery, have moved from targeting organizations to targeting the individuals who lead them. The phrase "I didn't know" has been reclassified. In the eyes of a prosecutor, "I didn't know" is now synonymous with "I failed to implement a reasonable information and reporting system."
          </p>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Detailed Evolution of Negligence</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why the "I didn't know" defense is failing, we must look at the specific legal shifts that have occurred over the last five years. In the past, "gross negligence" required a showing of "reckless indifference" or a "deliberate disregard" for the company's welfare. This was a high bar, often requiring evidence of direct, intentional sabotage or massive, obvious incompetence.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              However, the modern standard has shifted toward "Informed Oversight." Under the SEC's 2023 Cybersecurity Risk Management rules, an executive is expected to be "informed" about the company's cybersecurity risks in the same way they are informed about financial risks. If a CFO can't claim ignorance of a massive accounting error, a CISO can no longer claim ignorance of a massive security hole.
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
              <h5 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The Duty of Inquiry</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The "Duty of Inquiry" means that an executive cannot simply wait for a subordinate to report a problem. They must proactively ask the right questions. If those questions aren't asked—or if the answers aren't verified—the executive has failed the duty of inquiry, which is a key component of gross negligence.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the Delaware Court of Chancery has signaled that "ignoring red flags" is not the only way to fail. A "systemic failure to implement a reporting system" is itself a breach of duty. This means that even if no breach occurs, an executive could be held liable for the mere *absence* of a robust, verifiable reporting architecture.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This shift has profound implications for how C-suite executives interact with their technical teams. It is no longer enough to have a monthly meeting. There must be a continuous, verifiable flow of truth from the system level to the boardroom. Anything less is a legal liability waiting to be triggered by the next incident.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "sullivan-effect",
      number: "2.0",
      title: "The 'Sullivan' Effect: Criminalizing Silence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The conviction of Joe Sullivan, former CISO of Uber, for misprision of a felony and obstruction of justice marked the end of the "professional courtesy" era in cybersecurity. Sullivan's decision to handle a breach as a "bug bounty" rather than a regulatory event resulted in a criminal sentence. This wasn't just about a technical failure; it was about the *intent* and the *omission*.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Gavel className="h-5 w-5 text-blue-500" /> The Precedent
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The Sullivan case established that a security executive's primary duty is not just to the board or the CEO, but to the regulatory truth. When that executive obscures that truth—even to "save" the company—they cross a line into personal criminal liability.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "Sullivan Effect" has created a chilling environment for C-suites. Executives are now forced to choose between the internal pressure to "manage the narrative" and the external requirement to "disclose the reality." Without an independent, verifiable record of what was known and when, the executive is at the mercy of the company's internal politics when the deposition begins.
          </p>
        </div>
      ),
    },
    {
      id: "caremark-duties",
      number: "3.0",
      title: "Caremark Duties in the Cyber Era",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The *Caremark* standard is the yardstick by which Delaware courts measure fiduciary duty. It requires that boards of directors (and now, as of 2023, corporate officers) ensure that "information and reporting systems" exist and are "monitored." In the context of cybersecurity, this means a passive review of a quarterly slide deck is insufficient.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Oversight Failure
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  A "sustained or systemic failure" to exercise oversight. This is no longer just about avoiding a breach; it's about the quality of the reporting system itself.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Scale className="h-4 w-4 text-teal-500" /> Mission-Critical Risk
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Cybersecurity is now legally classified as a "mission-critical" risk. This elevates the standard of care to its highest level, similar to food safety or financial solvency.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The *McDonald's* decision in 2023 further clarified that these duties extend to officers. A CISO cannot argue that "the board didn't ask." The CISO has an affirmative duty to report "red flags" and failures. If the reporting system is broken, the CISO is the first person legally exposed for that breakage.
          </p>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Practical Failure of Trust</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              One of the most common reasons C-suite executives fall into the negligence trap is a misplaced reliance on "professional trust." In any other part of the business—finance, sales, or logistics—trust is secondary to verification. A CEO would never accept a verbal "we hit our numbers" without a verified audit of the accounts. Yet, in cybersecurity, this same CEO will accept a "we are secure" from a CISO without any independent way to verify the claim.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This discrepancy is what regulators are now targeting. The "C-Suite Negligence" they describe is the failure to apply the same rigorous verification standards to security that are applied to every other mission-critical function. If you don't have a "Truth Layer" that bypasses the human element, you are effectively operating on faith. In a court of law, faith is not a substitute for due diligence.
            </p>
            <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-lg border border-indigo-500/20">
              <h5 className="text-indigo-900 dark:text-indigo-400 font-bold mb-2">The Cost of Blind Spots</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A "blind spot" in your reporting system is a liability multiplier. If your reporting system is designed in a way that allows a CISO to filter out "bad news," then you haven't implemented a "reasonable reporting system." You have implemented a "comfort system." Regulators look for these comfort systems as proof of a systemic failure to exercise oversight.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the negligence standard is being raised by the availability of new technologies. In the past, you could argue that continuous verification was technically impossible or too expensive. Today, with the rise of cryptographic evidence meshes and automated control anchoring, that argument is dead. If the technology exists to provide you with the truth, and you choose to remain in a state of ignorance, you have made a choice that a "Reasonable Executive" would not make.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The conclusion for the C-suite is clear: your personal liability is directly proportional to your level of independent verification. The more you rely on "curated reports," the more exposed you are. The more you rely on "mathematical proof," the more defensible your leadership becomes.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "sec-standard",
      number: "4.0",
      title: "The SEC's 'Reasonable Investigation' Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's new rules for cybersecurity incident disclosure (the 4-day rule) and governance reporting have introduced a high-stakes "reasonableness" test. When an executive signs a 10-K or a registration statement, they are making a representation that their statements are based on a "reasonable investigation."
          </p>
          <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
            <h4 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The SEC Trap</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              If an internal Slack thread shows a CISO worrying about a vulnerability on Monday, but the SEC filing on Friday says "no material risks exist," that CISO has personally committed securities fraud. The SEC is now subpoenaing internal chat logs to prove this exact delta.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A "reasonable investigation" requires more than a conversation. It requires a documented, verifiable process of verifying that the statements made to investors match the internal reality of the company's security posture. In the event of a breach, the SEC will look at the *integrity* of that investigation process.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-case",
      number: "5.0",
      title: "SolarWinds: A Study in Personal Liability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's charges against SolarWinds and its CISO, Timothy Brown, are the most direct assault on the Corporate Shield to date. The SEC alleged that Brown knew of specific, material vulnerabilities and failed to include them in public disclosures. Even more significantly, they charged that the company's internal control failures were themselves a violation.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-teal-500" /> Lessons from Timothy Brown
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span><strong>Internal Communications:</strong> Emails and chats are evidence. If you say it's bad internally and "managed" externally, you are at risk.</span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span><strong>Disclosure Controls:</strong> The process for reporting a risk to the board is as important as the risk itself.</span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span><strong>Fiduciary Responsibility:</strong> The CISO is a "fiduciary" in the eyes of the law, meaning they must put the truth above the company's short-term stock price.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "dashboard-lie",
      number: "6.0",
      title: "The Lie of the 'Curated' Dashboard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most C-suite executives receive their security updates via "curated" dashboards. These are reports that have been filtered through multiple layers of management, often with the intent of "cleaning up" the data to show progress. In the legal world, this curation is known as "sanitizing evidence."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A dashboard that shows "100% compliant" while the underlying logs show thousands of failed authentication attempts is not just inaccurate; it is a liability trap. When the breach occurs, the CISO will be asked why they didn't report the failures. If the answer is "the dashboard didn't show them," the next question will be "Why did you rely on a curated dashboard?"
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <EyeOff className="h-5 w-5" /> The Visibility Gap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Curation is the enemy of defensibility. An executive needs a "truth layer" that is independent of the teams being audited—a direct, immutable feed from the systems themselves.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Psychology of the Dashboard</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The "curated dashboard" is a psychological tool as much as a technical one. It is designed to provide "peace of mind" to the executive and the board. However, in a high-risk environment, peace of mind is often a precursor to disaster. When a dashboard shows "100% patched," it is often only referring to the systems that the IT team *knows* about. It ignores the "shadow IT," the legacy servers, and the forgotten cloud instances that are the true source of risk.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              For an executive, relying on such a dashboard is a form of "Willful Blindness." The law expects you to know that your teams are incentivized to present a positive narrative. If you don't implement a system that challenges that narrative with raw, uncurated data, you have failed to exercise reasonable oversight. You have chosen the "story" over the "truth."
            </p>
            <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
              <h5 className="text-red-900 dark:text-red-400 font-bold mb-2">The 'Single Pane of Glass' Trap</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The "Single Pane of Glass" is a common industry promise. But if that glass is frosted or tinted by the teams managing the data, it is a liability. A true "truth layer" must be independent, automated, and cryptographically anchored at the source. It must be a "Single Pane of Truth," not just a single pane of reporting.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, dashboards are inherently static snapshots. They don't show the *history* of compliance. A regulator will ask: "Was this system patched last Tuesday when the vulnerability was first announced?" A dashboard that only shows today's status can't answer that question. You need an immutable timeline of proof, not a shifting status of belief.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "evidence-trap",
      number: "7.0",
      title: "The Evidence Trap: Fragmented GRC",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Modern Governance, Risk, and Compliance (GRC) tools are often just glorified spreadsheet managers. They collect "evidence" in the form of screenshots, PDF exports, and manual attestations. This evidence is fragmented, static, and—most importantly—easy to manipulate.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a deposition, "here is a screenshot of the setting" is weak evidence. The prosecutor will ask: "When was this screenshot taken? By whom? Has it been edited? Was this setting representative of the whole environment?" If you can't answer those questions with 100% certainty, you are in the evidence trap.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" /> Manual Evidence
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>Easy to falsify or "cherry-pick"</li>
                <li>Static (only shows a moment in time)</li>
                <li>No independent verification</li>
                <li>Highly vulnerable to human error</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-500" /> Cryptographic Evidence
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>Impossible to falsify (Merkle-verified)</li>
                <li>Continuous (shows real-time posture)</li>
                <li>Independent (system-to-blockchain)</li>
                <li>Mathematically defensible</li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Cryptographic Fiduciary Proof",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only way for a C-suite executive to protect themselves from negligence charges is to move from a "Trust" model to a "Proof" model. This requires a Cryptographic Fiduciary Proof framework—a system that anchors all mission-critical compliance evidence in an immutable, timestamped ledger.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Three Pillars of Defensibility</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Lock className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Immutable Anchoring</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Evidence is hashed and anchored to the blockchain (RFC 3161), making it impossible to edit after the fact.</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Activity className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Direct Connectivity</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Data travels from the system to the evidence mesh without human curation or "cleaning."</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Search className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Independent Verify</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Executives can independently verify any claim without relying on internal IT teams.</p>
                </CardContent>
              </Card>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Future of Fiduciary Proof</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand the future of fiduciary proof, we must look at how technology is finally catching up to the requirements of the law. For decades, the "Information and Reporting Systems" required by the *Caremark* decision were purely manual and human-dependent. They relied on logs being read by people, who then wrote reports, which were then reviewed by managers, and eventually presented to the board. Every step in this chain was a point of potential failure and narrative manipulation.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Cryptographic anchoring changes this entire dynamic. By moving the "Root of Trust" from a person to a mathematical algorithm, we remove the "Moral Hazard" inherent in manual reporting. An automated system that anchors control status directly to a blockchain doesn't have a career to protect or a bonus to earn. It simply records the truth. This is what we call "Fiduciary Proof"—evidence that is so robust it satisfies the highest standard of corporate duty.
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
              <h5 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The Defensibility of Automation</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In a legal proceeding, an automated, anchored system is far more defensible than a human witness. A human can be cross-examined on their memory, their biases, and their motives. A cryptographic hash anchored to an RFC 3161 timestamp is a mathematical fact. It proves that a specific state existed at a specific time, and that it hasn't been changed since. This is the ultimate "Incontrovertible Evidence."
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, Fiduciary Proof allows for "Continuous Oversight." Instead of a board being informed about a risk three months after it was detected, they can be informed in real-time. This real-time visibility is what allows an executive to move from a reactive posture to a proactive one. It transforms oversight from a "post-mortem" exercise into a "real-time steering" function.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The implementation of a Fiduciary Proof framework is the most significant step a C-suite executive can take to protect their personal liability. It is the architectural equivalent of an insurance policy that can't be canceled and a legal defense that can't be defeated. It is the transition from a "Trust-Based Architecture" to a "Truth-Based Architecture."
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By implementing this architecture, an executive can prove—with mathematical certainty—that they exercised their oversight duty. When the regulator asks "Why didn't you know?", the executive can point to a verified, immutable audit trail of what was monitored and verified every single day.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "9.0",
      title: "Implementation: The Defensible C-Suite",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a defensible posture doesn't require a total overhaul of your security stack. It requires the implementation of an Evidence Mesh that sits on top of your existing tools.
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Identify Mission-Critical Controls</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Determine which controls, if they failed, would constitute a material risk or a fiduciary breach.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Anchor Evidence at Source</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Connect these systems directly to an immutable evidence mesh. Bypass the "manual report" pipeline.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Establish Independent Monitoring</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Give the C-suite and the Board their own "Truth Dashboard" that allows for independent verification of control health.</p>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Roadmap to Defensibility</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To successfully navigate the implementation path, an organization must move through three distinct phases of maturity. The first phase is "Discovery and Mapping," where the executive team identifies the specific data points that constitute their "fiduciary frontier"—those areas where a failure would lead to personal liability. This is a collaborative exercise between the legal, risk, and security teams, aimed at creating a "Liability Map" of the organization.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The second phase is "Source Anchoring." This is the technical heart of the implementation, where critical systems are connected directly to the Halogate Evidence Mesh. By anchoring evidence at the source, we remove the "Curation Bias" that infects traditional GRC reporting. The data flows directly from the system to an immutable ledger, ensuring that the evidence seen by the board is the same as the reality on the ground.
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
              <h5 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The 'Evidence-First' Culture</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The final phase is the cultural transition to "Evidence-First" governance. In this phase, the board and the C-suite stop asking "Are we secure?" and start asking "What is the status of our proof?" This shift in language signals a move from a trust-based model to a verification-based model. It creates a culture of accountability where every claim must be backed by an anchored record.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the roadmap includes the establishment of "Independent Verification Keys." These keys allow the board or the CEO to verify the health of the organization's controls without needing to rely on the internal IT staff. This independence is the ultimate protection against the "Fall Guy" scenario, ensuring that the executive always has access to the truth, even in the midst of a crisis.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              By following this roadmap, an executive can build a "Wall of Evidence" that is mathematically impossible to dismantle. It provides the proactive oversight required by modern law and the personal protection needed for the era of individual accountability.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "10.0",
      title: "Conclusion: From Trust to Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "blind trust" in corporate governance is over. The Corporate Shield has been dismantled by a new regulatory standard of "proactive oversight." For C-suite executives, this is a moment of extreme vulnerability, but also an opportunity.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By replacing curated reports with cryptographic proof, executives can transition from being the "fall guy" for systemic failures to being the architect of a truly defensible organization. The choice is simple: you can rely on a manual process that will likely fail you in court, or you can build a truth layer that protects your personal liability and your organization's future.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Protect Your Leadership Legacy
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Transition from plausible deniability to cryptographic proof. Halogate's Evidence Mesh provides the immutable record you need to survive a regulatory storm.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/request-demo">
                  <Button className="bg-teal-600 hover:bg-teal-700 text-white min-h-9" data-testid="button-request-demo">
                    Request Executive Briefing <ArrowRight className="ml-2 h-4 w-4" />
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
      title="C-Suite Negligence: When 'I Didn't Know' Becomes Gross Negligence"
      subtitle="Ignorance of your security posture isn't an excuse anymore — it's evidence of negligence."
      abstract="The historical defense of 'plausible deniability' for C-suite executives is rapidly being reclassified as 'gross negligence' by regulators and courts. As cybersecurity becomes central to fiduciary duty, the standard for executive awareness has shifted from passive receipt of reports to proactive verification of security posture. This paper explores the legal evolution of the 'knowledge' standard in corporate governance, focusing on the Caremark standard and the SEC's 'reasonable investigation' requirements."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="Executive Liability"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-csuite-negligence"
    />
  );
}
