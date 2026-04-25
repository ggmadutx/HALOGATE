import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Balance,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck,
  FileText,
  Gavel,
  History,
  Landmark,
  Layers,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Target,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightCorporateShield() {
  useEffect(() => {
    const title = "The End of the Corporate Shield: Why CISOs Are Now Personally Liable";
    const description =
      "The 'Corporate Shield' is no longer a defense for CISOs and executives. SEC enforcement and global regulations are now targeting individuals personally. Learn how to protect your assets.";
    const url = "https://halogate.io/insights/corporate-shield";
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
    { number: "1.0", title: "The Myth of the Veil", id: "myth-veil" },
    {
      number: "2.0",
      title: "The SEC's New Posture: SolarWinds and Timothy Brown",
      id: "sec-posture",
    },
    {
      number: "3.0",
      title: "Respondeat Superior vs. Personal Responsibility",
      id: "respondeat-superior",
    },
    { number: "4.0", title: "EU and UK: The Accountability Principle", id: "eu-uk-accountability" },
    { number: "5.0", title: "The 'Reasonable Executive' Standard", id: "reasonable-executive" },
    {
      number: "6.0",
      title: "Internal Awareness vs. External Disclosure",
      id: "internal-vs-external",
    },
    { number: "7.0", title: "The Risk of 'Doing Your Job'", id: "job-risk" },
    { number: "8.0", title: "The Solution: Cryptographic Self-Defense", id: "solution-framework" },
    {
      number: "9.0",
      title: "Implementation: Building Your Personal Record",
      id: "implementation-path",
    },
    { number: "10.0", title: "Summary: Survival in the Era of Accountability", id: "summary" },
  ];

  const citations = [
    {
      title: "SEC v. SolarWinds Corp. and Timothy G. Brown (S.D.N.Y. 2023)",
      url: "https://www.sec.gov/litigation/litrelease/lr-25881",
      description:
        "The definitive case where the SEC charged a CISO personally for failing to disclose known security risks.",
    },
    {
      title: "UK Information Commissioner's Office (ICO): Individual Liability for Data Offenses",
      url: "https://ico.org.uk/for-organisations/guide-to-data-protection/guide-to-le-processing/individual-liability/",
      description:
        "ICO guidance on when directors and officers can be personally prosecuted for data protection failures.",
    },
    {
      title: "GDPR Article 83: General conditions for imposing administrative fines",
      url: "https://gdpr-info.eu/art-83-gdpr/",
      description:
        "Analysis of the accountability principle and its application to 'controllers and processors' at the individual level.",
    },
    {
      title: "Harvard Law School: The Growing Risk of CISO Liability",
      url: "https://corpgov.law.harvard.edu/2023/11/15/sec-charges-solarwinds-ciso-with-fraud/",
      description:
        "Legal analysis of the shift from entity-level to individual-level enforcement in cybersecurity.",
    },
    {
      title: "NIST: Cybersecurity Framework 2.0 - Governance and Oversight",
      url: "https://www.nist.gov/cyberframework",
      description:
        "Updated NIST guidelines emphasizing the role of executive leadership in risk management and accountability.",
    },
  ];

  const sections = [
    {
      id: "myth-veil",
      number: "1.0",
      title: "The Myth of the Veil",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Historically, the CISO operated under the protective shadow of the "Corporate
            Shield"—the legal principle that individual employees are generally not personally
            liable for actions taken on behalf of their employer. If a breach occurred, the company
            paid the fine, and the executive moved on. This "veil of protection" was the cornerstone
            of executive security careers.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldOff className="h-5 w-5 text-teal-500" /> The End
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "The corporate veil is no longer a shield; it is a target. Regulators have realized
                that to change corporate behavior, they must target the humans behind the
                decisions."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Today, that veil has been shredded. Regulators, led by the SEC, have adopted a
            "Human-in-the-Loop" enforcement strategy. They are no longer content with hitting
            billion-dollar companies with million-dollar fines. They are now going after the
            personal assets and professional standing of the executives who sign the reports.
          </p>
        </div>
      ),
    },
    {
      id: "sec-posture",
      number: "2.0",
      title: "The SEC's New Posture: SolarWinds and Timothy Brown",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's charges against SolarWinds and its CISO, Timothy Brown, sent shockwaves
            through the industry. This wasn't just about a breach; it was about the *omission* of
            known risks in public filings. The SEC alleged that Brown knew of specific, material
            vulnerabilities and failed to disclose them, thereby misleading investors.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Gavel className="h-5 w-5 text-blue-500" /> Individual Fraud
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              By charging the CISO personally with "fraud," the SEC established that a technical
              executive's primary legal duty is to the investing public, not to the company's
              internal narrative. This is the new baseline for CISO liability.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Anatomy of Individual Exposure
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand the end of the Corporate Shield, one must examine the specific legal
              mechanisms regulators are using to pierce it. The most common tool is the "False
              Statement" charge. In the past, if a company issued a misleading statement about its
              security, the company was fined for a "failure of disclosure control." Today, the
              individual who provided the information for that statement is charged with "aiding and
              abetting" a fraud or, as in the Brown case, with primary fraud.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This shift transforms the CISO from a "manager" into a "certifier." When a CISO
              provides data for an SEC filing, they are legally certifying the truth of that data.
              If internal documents show the data was known to be incomplete or misleading, the CISO
              is the one who has "perpetrated the fraud." The company may pay a fine, but the CISO
              faces professional bans, personal asset seizure, and potentially prison.
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-lg border border-blue-500/20">
              <h5 className="text-blue-900 dark:text-blue-400 font-bold mb-2">
                The 'Gatekeeper' Doctrine
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Regulators are increasingly applying the "Gatekeeper Doctrine" to CISOs. This
                doctrine, traditionally applied to auditors and lawyers, suggests that certain
                professionals have an obligation to the public that transcends their obligation to
                their employer. If the gatekeeper fails to sound the alarm, they are personally
                responsible for the consequences.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the Corporate Shield is often withdrawn by the company itself when
              individual charges are brought. To protect the entity, boards will often "cooperate"
              with regulators by providing evidence against the individual executive. This "Entity
              vs. Executive" dynamic is the final nail in the coffin of the Corporate Shield. In a
              high-stakes investigation, you are not a team; you are potential adversaries.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The only way to survive the end of the shield is to build your own "Truth Shield"—a
              personal, immutable record of your diligence that is independent of corporate control.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SolarWinds case proved that "I was following company policy" is not a defense
            against federal fraud charges. An executive is expected to be a "truth-teller" to the
            market, even if it conflicts with the company's PR strategy.
          </p>
        </div>
      ),
    },
    {
      id: "respondeat-superior",
      number: "3.0",
      title: "Respondeat Superior vs. Personal Responsibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal doctrine of *respondeat superior* (let the master answer) typically holds
            companies responsible for the acts of their employees. But regulators are increasingly
            bypassing this doctrine. They are arguing that cybersecurity is so critical to national
            security and market stability that it deserves a "Personal Responsibility" standard,
            similar to the medical or legal professions.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-teal-500" /> Entity Liability
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Fines paid from corporate coffers. Business as usual.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-teal-500" /> Individual Liability
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Fines paid from personal assets. Professional bans. Indictments.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This shift means that the CISO's "fiduciary duty" is now personal. If you sign a report,
            you are personally vouching for its truth. If you are wrong, you are the one who
            "answers" to the master.
          </p>
        </div>
      ),
    },
    {
      id: "eu-uk-accountability",
      number: "4.0",
      title: "EU and UK: The Accountability Principle",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In Europe and the UK, the "Accountability Principle" under GDPR has similar teeth. While
            fines are usually levied against the "controller" (the company), national laws
            increasingly allow for the prosecution of directors and officers who "consented to or
            connived" in a failure.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Scale className="h-5 w-5" /> The UK ICO Position
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              The UK Information Commissioner's Office has stated that where an offense is committed
              with the "consent or connivance of, or to be attributable to any neglect on the part
              of" any director or officer, they can be prosecuted alongside the company. "Neglect"
              is a very broad legal term that puts every CISO in the crosshairs.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Global Expansion of Accountability
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The erosion of the corporate shield is not just a US phenomenon. In the UK, the
              "Senior Managers and Certification Regime" (SM&CR) has established a clear link
              between technical failure and personal liability for leaders in the financial sector.
              This regime requires that senior managers be "personally accountable" for any
              regulatory breach in their area of responsibility. If a bank's security fails, the
              Chief Operations Officer (COO) or CISO can't just blame the IT department; they must
              prove they took "reasonable steps" to prevent the failure.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              In the EU, the "Duty of Diligence" is being codified into the Corporate Sustainability
              Due Diligence Directive (CSDDD). This directive will require large companies to
              identify and mitigate risks not just within their own walls, but across their entire
              supply chain. For a CISO, this means that their "Accountability" now extends to the
              security posture of their third-party vendors. If a vendor breach leads to a material
              loss, the CISO will be asked why they didn't have a "Reasonable System" for monitoring
              that vendor.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
              <h5 className="text-amber-900 dark:text-amber-400 font-bold mb-2">
                The 'Connivance' Standard
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In many jurisdictions, "Connivance" is the threshold for individual liability. It
                doesn't require active participation in a crime; it only requires that you were
                aware of a risk and "chose to look the other way." In the context of a board
                meeting, if a CISO presents a risk and the board "chooses" to delay the budget for
                fixing it, both the CISO and the board members have "connived" in the creation of a
                vulnerability.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the accountability principle is being used by class-action lawyers to
              target individual executives in shareholder derivative suits. These suits argue that
              the executives' "neglect" caused a decrease in shareholder value. By naming
              individuals in the suit, the lawyers create immediate pressure on the company's D&O
              insurer, often leading to a settlement that includes professional bans or personal
              fines for the named individuals.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The global message is clear: the corporate shield is a 20th-century luxury that the
              21st-century regulator can no longer afford to respect. To survive as an executive,
              you must move from a posture of "Trust in the Shield" to a posture of "Trust in the
              Proof."
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Accountability Principle requires that you *prove* you are compliant. If a CISO
            can't prove their due diligence, the regulator will assume "neglect."
          </p>
        </div>
      ),
    },
    {
      id: "reasonable-executive",
      number: "5.0",
      title: "The 'Reasonable Executive' Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Courts are settling on a new "Reasonable Executive" standard. This standard doesn't
            require that you prevent every breach. It requires that your *statements* about your
            security match your *internal knowledge*.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-500" /> The Reasonableness Test
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Knowledge:</strong> Did you have visibility into the risk? (Ignorance is
                    no longer a defense).
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Reporting:</strong> Did you report that risk accurately to the board?
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Verification:</strong> Did you take reasonable steps to verify the
                    controls were working?
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "internal-vs-external",
      number: "6.0",
      title: "Internal Awareness vs. External Disclosure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The most dangerous gap for a CISO is the delta between "what we say to ourselves" and
            "what we say to the world." Internal Slack messages, emails, and bug tracking logs are
            all discoverable in a legal case.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If you are "screaming into the void" about a vulnerability internally, but signing a
            "clean" SOC 2 report externally, you have personally committed fraud. The CISO is now
            the "gatekeeper of truth." If they fail that role, they fail the "Reasonable Executive"
            test.
          </p>
          <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
            <h4 className="text-red-900 dark:text-red-400 font-bold mb-2 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" /> The Disclosure Delta
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              In the SolarWinds case, the SEC specifically used internal emails to prove that the
              CISO knew about risks that were omitted from public filings. Your internal truth is
              your external liability.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "job-risk",
      number: "7.0",
      title: "The Risk of 'Doing Your Job'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Ironically, a CISO's diligent documentation of risks can become their greatest liability
            if those risks aren't disclosed. "Doing your job" by identifying vulnerabilities creates
            a "knowledge record" that a regulator can use to prove you knew about a problem and
            "chose" not to fix or report it.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This creates a perverse incentive for executives to *not* know about problems. But the
            "Caremark" duty solves this: you have an affirmative duty to implement a system that
            makes you know. You can't win. The only path forward is verified, continuous truth.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Cryptographic Self-Defense",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an environment of personal liability, "taking someone's word for it" is no longer
            acceptable. Executives need a mechanism for "Cryptographic Self-Defense"—an independent,
            immutable record of their due diligence.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Self-Defense Architecture
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <History className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Immutable Record
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Every risk report, board presentation, and budget request is anchored to a
                    blockchain, creating a permanent record of the executive's actions.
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
                    The executive uses an independent mesh to verify control health, bypassing the
                    "curated" reports of their internal teams.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Personal Defense
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    If the board sacrifices the executive, the executive has a mathematically
                    verifiable record of their due diligence to show the court.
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
      title: "Implementation: Building Your Personal Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Building a personal record of defensibility requires three key actions:
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                1
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Independent Evidence Mesh</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Connect your critical systems to an independent evidence mesh that bypasses human
                  curation. Get the truth, not the story.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                2
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Anchor All Governance Acts
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Every time you report a risk, ask for budget, or approve a policy, anchor that act
                  to a blockchain. Create an immutable timeline of your diligence.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                3
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Own Your Verification Key</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ensure that your verification record is independent of your corporate credentials.
                  If you are terminated, your proof stays with you.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "summary",
      number: "10.0",
      title: "Summary: Survival in the Era of Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The end of the Corporate Shield is a moment of extreme professional risk, but it is also
            a moment of clarity. By removing the "illusion of protection," regulators have forced
            executives to build "real protection."
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only reliable shield in the 21st century is the Truth. By implementing a
            cryptographic evidence mesh, you can protect your personal assets, your professional
            standing, and your leadership legacy. Don't hide behind a veil that no longer exists.
            Stand on a truth that can't be edited.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Build Your Defensible Shield
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Transition from personal liability to cryptographic proof. Protect your future with
                Halogate's Evidence Mesh.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    className="bg-teal-600 hover:bg-teal-700 text-white min-h-9"
                    data-testid="button-request-demo"
                  >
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
      title="The End of the Corporate Shield: Why CISOs Are Now Personally Liable"
      subtitle="The corporate veil isn't protecting you anymore. Here's the legal architecture that changed everything."
      abstract="For decades, the Chief Information Security Officer (CISO) operated under the assumption of the 'Corporate Shield'. However, a seismic shift in regulatory enforcement, particularly by the SEC and EU authorities, has dismantled this protection. This paper examines the evolution of personal liability, landmark cases like SolarWinds, and provides a framework for cryptographic proof as the only reliable mechanism for individual executive defense."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="Executive Liability"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-corporate-shield"
    />
  );
}
