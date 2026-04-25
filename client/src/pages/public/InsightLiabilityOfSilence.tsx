import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  EyeOff,
  FileCheck,
  FileText,
  Gavel,
  History,
  Landmark,
  Lock,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  TrendingDown,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightLiabilityOfSilence() {
  useEffect(() => {
    const title = "The Liability of Silence: How 'Hiding the Mess' Costs More Than the Breach";
    const description =
      "Uber's CISO was convicted for concealing a breach. The 'hush money' strategy is now a criminal act. Learn about the legal risks of non-disclosure and the 72-hour notification mandate.";
    const url = "https://halogate.io/insights/liability-of-silence";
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
    { number: "1.0", title: "The Instinct of Concealment", id: "instinct-concealment" },
    {
      number: "2.0",
      title: "United States v. Joseph Sullivan: The CISO's Nightmare",
      id: "sullivan-case",
    },
    { number: "3.0", title: "The Math of Obstruction: Fines vs. Felonies", id: "math-obstruction" },
    { number: "4.0", title: "GDPR Article 33: The 72-Hour Ticking Clock", id: "gdpr-clock" },
    { number: "5.0", title: "The SEC 4-Day Rule: Materiality as a Battlefield", id: "sec-rule" },
    {
      number: "6.0",
      title: "The False Certification Trap (SOX 302/906)",
      id: "certification-trap",
    },
    {
      number: "7.0",
      title: "Internal Investigations vs. External Obligations",
      id: "internal-vs-external",
    },
    {
      number: "8.0",
      title: "The Solution: Disclosure-Ready Evidence Architecture",
      id: "solution-framework",
    },
    { number: "9.0", title: "Implementation: Mastering the Timeline", id: "implementation-path" },
    { number: "10.0", title: "Conclusion: Transparency as Personal Protection", id: "conclusion" },
  ];

  const citations = [
    {
      title: "U.S. Department of Justice: Former Uber CISO Joseph Sullivan Sentenced",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-security-officer-uber-sentenced-three-years-probation-condoning-hush-money",
      description:
        "Official DOJ release on the criminal conviction of a CISO for obstruction of justice and misprision of a felony related to a breach cover-up.",
    },
    {
      title: "GDPR Article 33: Notification of a personal data breach to the supervisory authority",
      url: "https://gdpr-info.eu/art-33-gdpr/",
      description:
        "The legal requirement for notifying regulators within 72 hours of becoming aware of a breach.",
    },
    {
      title:
        "SEC Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure (2023)",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description:
        "The definitive SEC rule requiring material incident disclosure within four business days.",
    },
    {
      title: "Uber $148 Million Settlement with 50 States (2018)",
      url: "https://www.ftc.gov/news-events/news/press-releases/2018/09/uber-pay-148-million-settle-data-breach-charges",
      description:
        "FTC analysis of the financial penalties resulting directly from the decision to hide a major data breach.",
    },
    {
      title: "ENISA: Guidelines on personal data breach notification under GDPR",
      url: "https://www.enisa.europa.eu/publications/guidelines-on-personal-data-breach-notification-under-gdpr",
      description:
        "Technical and operational guidance on meeting the 72-hour window and documenting discovery.",
    },
  ];

  const sections = [
    {
      id: "instinct-concealment",
      number: "1.0",
      title: "The Instinct of Concealment",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When a security incident is first detected, the human instinct is to contain and
            conceal. For a CISO, the first thought is often "How do I fix this before the CEO finds
            out?" For the CEO, it's "How do we manage this without a press release?" In the old era
            of cybersecurity, this was called "incident management." In the current era, it is
            called "obstruction of justice."
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> The Lie
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Transparency is no longer a value; it is a legal survival strategy in the era of
                72-hour notification windows."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from a technical failure to a criminal disaster happens in the gap
            between *detection* and *disclosure*. Regulators have moved past punishing the breach
            itself—they are now punishing the silence. The "Liability of Silence" is now the single
            greatest personal risk facing the modern C-suite.
          </p>
        </div>
      ),
    },
    {
      id: "sullivan-case",
      number: "2.0",
      title: "United States v. Joseph Sullivan: The CISO's Nightmare",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The criminal conviction of Joe Sullivan, former CISO of Uber, is the "Patient Zero" for
            the liability of silence. Sullivan was not prosecuted for the 2016 breach itself. He was
            prosecuted for the decision to pay the attackers $100,000 via a bug bounty program and
            have them sign NDAs stating that no data had been taken.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-red-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Gavel className="h-5 w-5 text-red-500" /> Misprision of a Felony
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Sullivan was convicted of "misprision of a felony"—an 18th-century law that
              criminalizes the active concealment of a crime. By choosing "silence" over
              "disclosure," he transformed a corporate crisis into a personal felony.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Anatomy of a Cover-Up</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why the liability of silence is so severe, one must examine the specific
              actions that constitute "active concealment" in the eyes of a prosecutor. In the
              Sullivan case, the key piece of evidence was not just the payment to the hackers, but
              the deliberate attempt to recharacterize that payment as a "bug bounty." This
              recharacterization was a lie told to the legal department, to the board, and
              ultimately to the regulators.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The "Cover-Up" often begins with a series of small, seemingly defensible decisions.
              "We'll wait until the investigation is more complete before we notify." "We'll
              characterize this as an 'unauthorized access attempt' rather than a 'breach'." "We'll
              keep the internal discussion off email and on ephemeral messaging." Each of these
              decisions, when viewed in isolation, might seem like prudent risk management. But when
              viewed through the lens of a subsequent breach, they are reconstructed by prosecutors
              as a conspiracy to obstruct.
            </p>
            <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
              <h5 className="text-red-900 dark:text-red-400 font-bold mb-2">
                The Digital Paper Trail
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In modern legal cases, "silence" is rarely absolute. There is almost always a
                digital paper trail of the *decision* to remain silent. Slack messages, deleted
                emails (recovered from backups), and calendar invites for "emergency syncs" all
                become evidence of the cover-up. The very tools used to manage the crisis become the
                tools used to prosecute it.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the liability of silence extends beyond the CISO. If the General Counsel
              or the CEO is aware of the concealment and fails to correct the record, they too are
              legally exposed. This creates a "toxic silence" within the C-suite, where every member
              is incentivized to protect themselves at the expense of the others.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The lesson of the Sullivan conviction is that the only safe path is immediate,
              verifiable transparency. Any attempt to "manage the clock" is an attempt to manage
              your own criminal exposure—and the clock is always working against you.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The DOJ's message was clear: a CISO's job is to report, not to hide. Any executive who
            participates in a "hush money" strategy or uses non-disclosure agreements to bury a
            regulatory event is now a target for criminal prosecution.
          </p>
        </div>
      ),
    },
    {
      id: "math-obstruction",
      number: "3.0",
      title: "The Math of Obstruction: Fines vs. Felonies",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The financial calculus of silence is overwhelmingly negative. Uber paid $148 million to
            settle with US states over the 2016 concealment—orders of magnitude more than the breach
            itself would have cost in fines. But the financial cost is secondary to the individual
            cost:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-500" /> Entity Multiplier
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Fines are typically 2x to 10x higher when "willful concealment" or "obstruction"
                  is proven. Regulators use high fines as a deterrent for future silence.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-red-500" /> Personal Prosecution
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Criminal charges target the individuals who made the decision to hide the mess.
                  D&O insurance often excludes criminal defense, leaving executives bankrupt.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The math is simple: the "mess" is expensive, but the "cover-up" is life-destroying.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-clock",
      number: "4.0",
      title: "GDPR Article 33: The 72-Hour Ticking Clock",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            GDPR Article 33 is the most aggressive disclosure mandate in history. It requires
            notification to the supervisory authority within 72 hours of "becoming aware" of a
            breach. The legal battlefield is the definition of "awareness."
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Bell className="h-5 w-5" /> The Awareness Trap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Regulators increasingly look at system logs (SIEM/SOC alerts) to determine when the
              organization *should* have been aware. If a system flagged the breach on Monday, but
              the CISO didn't "read the report" until Wednesday, the clock started on Monday.
              Ignorance of your own logs is not a defense; it's a separate violation.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Psychology of the 72-Hour Clock
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The 72-hour window under GDPR (and similar windows in other jurisdictions) is designed
              to be a "stress test" for corporate governance. It forces an organization to move from
              a state of "uncertainty" to a state of "formal notification" in a very short period.
              This pressure often leads to a breakdown in communication between the technical teams
              and the legal department. Technical teams want more time to investigate; legal teams
              want to minimize the scope of the notification.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              In this environment, "silence" is often the path of least resistance. But for an
              executive, this silence is a ticking time bomb. Every hour that passes without a
              notification is an hour that a regulator will later scrutinize. They will look at the
              internal Slack logs to see what was known at Hour 24, Hour 48, and Hour 70. If they
              find that the "Awareness Trap" was triggered early, but the notification was delayed
              for "narrative management," the fines will be catastrophic.
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
              <h5 className="text-teal-900 dark:text-teal-400 font-bold mb-2">
                The Concurrent Investigation Standard
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Regulators expect "Concurrent Investigation"—the idea that you notify as soon as you
                have a "reasonable degree of certainty" that a breach occurred, and then provide
                supplemental information as the investigation proceeds. Waiting for a "final report"
                is a confession of a late notification. An executive must be able to prove they
                pushed for early notification, even when the data was incomplete.
              </p>
            </div>
            <div className="space-y-6">
              <h4 className="font-bold text-gray-900 dark:text-white">
                The Risks of Delayed Notification
              </h4>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Delaying notification is almost always a board-level decision, driven by the desire
                to "protect the brand" or "manage the stock price." But in the modern regulatory
                environment, a delayed notification is treated as an active attempt to mislead the
                market. The SEC's 4-day rule and GDPR's 72-hour window are not just administrative
                deadlines; they are "Consumer Protection" mandates. Every day you delay is another
                day that individuals are at risk of identity theft or financial fraud because they
                don't know their data has been compromised.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                For an executive, the risk of a delayed notification is that it creates a "Fraud of
                Omission." If you have a material fact (the breach) and you fail to disclose it
                while the company is issuing other news or while insiders are trading stock, you
                have committed securities fraud. This is why regulators are now subpoenaing the
                personal calendars and phone records of executives to see exactly when they were
                informed of the breach and what they did in the subsequent hours.
              </p>
              <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
                <h5 className="text-red-900 dark:text-red-400 font-bold mb-2">
                  The 'Inside Information' Trap
                </h5>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  A breach is the ultimate "Inside Information." If any insider (executive,
                  director, or employee) sells stock after the breach is discovered but before it is
                  publicly disclosed, the entire company is exposed to insider trading charges. The
                  "Liability of Silence" thus extends beyond the CISO and the CEO to the entire
                  board and leadership team.
                </p>
              </div>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Furthermore, the delay in notification often leads to "Secondary Breaches." Once
                attackers know you are hiding the breach, they may use that knowledge to extort the
                company for even more money—a process known as "Double Extortion." If the company
                pays the second ransom to keep the silence, they have now committed multiple
                felonies, including money laundering and potentially violating OFAC sanctions if the
                attackers are a state-sponsored group.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                To survive this, you need an automated "Notification Trigger" that is based on
                objective data, not on subjective management decisions. By anchoring your detection
                events to a cryptographic evidence mesh, you create an immutable record that the
                notification clock has started. This removes the "Materiality Games" and provides
                the executive with the proof they need to show they acted with integrity and
                transparency.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the 72-hour clock is not just about notifying the regulator; it's about
              notifying the *individuals* whose data was compromised if there is a "high risk" to
              their rights and freedoms. Deciding *not* to notify individuals because "we don't want
              to cause a panic" is a frequent board-level decision that leads to massive
              class-action liability and regulatory obstruction charges.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To survive the clock, you need a "Disclosure-Ready Evidence Chain." This is an
              automated system that captures the moment of detection and anchors it to an immutable
              ledger. It removes the ability for humans to "negotiate the timeline" and provides the
              executive with the mathematical proof they need to show they met their legal
              obligations.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Meeting a 72-hour window requires a disclosure-ready architecture where evidence is
            automatically collected, validated, and ready for reporting. If you are starting your
            investigation manually at Hour 1, you will fail by Hour 72.
          </p>
        </div>
      ),
    },
    {
      id: "sec-rule",
      number: "5.0",
      title: "The SEC 4-Day Rule: Materiality as a Battlefield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In December 2023, the SEC's new rules required public companies to disclose material
            incidents within four business days of *determining* materiality. This has turned the
            "materiality assessment" into a legal high-wire act.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Target className="h-5 w-5 text-blue-500" /> Materiality Games
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The SEC is explicitly watching for companies that delay the "determination" of
              materiality to avoid the 4-day clock. They expect a documented, consistent, and
              verifiable process for making that determination. Any deviation from your own internal
              policy is evidence of fraud.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Economics of Discovery</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The SEC 4-day rule has fundamentally changed the economics of cybersecurity discovery.
              In the past, an incident might be "under investigation" for weeks or even months
              before it was formally acknowledged as a breach. During this time, the company could
              manage the narrative and prepare its market response. Today, that luxury is gone. The
              4-day window for materiality determination is a "hard" regulatory gate.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              For an executive, the risk is that their technical teams will delay reporting a
              "material" finding to avoid triggering the SEC clock. This creates a state of
              "Information Asymmetry" where the executive is signing disclosures without knowing the
              full extent of the risk. If the SEC later discovers that the technical team knew about
              a material loss on Day 1, but the "determination" was delayed until Day 10, the CEO
              and CISO will be the ones charged with failing to implement disclosure controls.
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-lg border border-blue-500/20">
              <h5 className="text-blue-900 dark:text-blue-400 font-bold mb-2">
                The 'Reasonableness' Standard
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The SEC applies a "Reasonableness" standard to the timing of the materiality
                determination. If a "Reasonable Investor" would have wanted to know about the
                incident sooner, the delay is considered a violation. This means the executive must
                be able to prove they had a rigorous, objective, and anchored process for assessing
                materiality from the moment of detection.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the SEC is now investigating the *process* of materiality determination.
              They are looking for "Consistency of Logic." If you determined that a 10,000-record
              loss was material last year, but a 1,000,000-record loss is "not material" this year,
              you must be able to explain that discrepancy with anchored evidence. Any subjective or
              arbitrary changes to your materiality threshold will be interpreted as a deliberate
              attempt to hide a breach.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To survive the SEC 4-day rule, you need an Evidence Mesh that provides an immutable
              record of every detection event, every assessment meeting, and every decision point.
              This is the only way to prove you acted in good faith and that your disclosure
              timeline was governed by facts, not by fear.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Executives must be able to prove *why* they didn't think an incident was material at
            Hour 24, and what new data changed that assessment at Hour 72. Without a timestamped,
            immutable record of the assessment process, the SEC will assume the delay was
            intentional.
          </p>
        </div>
      ),
    },
    {
      id: "certification-trap",
      number: "6.0",
      title: "The False Certification Trap (SOX 302/906)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The most dangerous moment for an executive is when they sign a quarterly or annual
            certification (like SOX 302 or 906) while an incident is being "managed" internally.
            This creates a "false certification"—a direct, personal criminal act.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" /> The Liability
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Certifying that "all material risks are disclosed" while hiding a breach is the
                fastest way to a federal indictment.
              </p>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-500" /> The Defense
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                A verified, timestamped audit trail of discovery and assessment that matches the
                certification date.
              </p>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Psychology of the False Certification
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand the danger of a false certification, one must examine the specific
              internal pressures that build within a C-suite during a quarterly close. The focus is
              almost entirely on the financial results—revenue, margins, and guidance. Cybersecurity
              is often treated as a "compliance check-box" at the end of the process. An executive
              who is busy managing a billion-dollar earnings call may not be aware that their CISO
              is currently "managing" a breach that occurred two weeks ago.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This "Information Disconnect" is where the criminal liability lives. When the
              executive signs the certification stating they have "disclosed all material risks,"
              they are legally responsible for everything the CISO knows. If the CISO knows about a
              breach, the executive is considered to "constructively know" about the breach. The
              signature on the SOX 302 form is a legal representation that the executive has done
              their "due inquiry." If that inquiry was limited to a 5-minute conversation with a
              CISO who was incentivized to stay silent, the executive has failed the test.
            </p>
            <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
              <h5 className="text-red-900 dark:text-red-400 font-bold mb-2">
                The 'Certification of Ignorance'
              </h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In many fraud cases, the executive's signature is recharacterized as a
                "Certification of Ignorance." The prosecutor will argue that the executive
                intentionally structured their reporting system to *not* know about bad news,
                thereby allowing them to sign the "clean" certification. This "Willful Blindness" is
                treated as the equivalent of actual knowledge in a criminal case.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the false certification creates a "Continuous Fraud." Every day that the
              breach remains undisclosed while the company's stock is being traded, the liability
              grows. Regulators view this as a systematic attempt to manipulate the market by
              withholding material information. The individual who signed the certification is the
              primary target for this "systemic fraud" charge.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To avoid the false certification trap, you need an Evidence Mesh that provides the CEO
              and CFO with an independent, "non-curated" view of the company's security posture.
              They must be able to verify that no material incidents are "in-flight" before they put
              their personal liberty on the line with a signature.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "internal-vs-external",
      number: "7.0",
      title: "Internal Investigations vs. External Obligations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Many companies believe that an "ongoing internal investigation" is a valid reason to
            delay notification. Regulators disagree. Both GDPR and the SEC rules state that the
            clock starts upon *discovery* or *awareness*, not upon *completion* of the
            investigation.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The expectation is "concurrent notification." You notify the regulator that you have a
            problem, and you provide updates as the investigation proceeds. Any company that waits
            until the investigation is "perfect" before notifying the regulator is effectively
            confessing to a late notification.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Disclosure-Ready Evidence Architecture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To survive the era of transparency, an organization needs a Disclosure-Ready Evidence
            Architecture. This moves incident response from a manual, heroic effort to a systematic,
            verifiable process.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Pillars of Transparency</h4>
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
                    Every detection event, assessment meeting, and decision point is anchored to a
                    blockchain with an RFC 3161 timestamp.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <Activity className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Direct Anchoring
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Critical incident data is anchored directly from the SIEM/SOC to the evidence
                    mesh, preventing "manual cleanup" of detection times.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500">
                    <Search className="h-6 w-6" />
                  </div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Verify-On-Demand
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Regulators can be given a "Verification Key" to independently verify the
                    timeline of discovery and response without seeing the sensitive data.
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
      title: "Implementation: Mastering the Timeline",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Mastering the disclosure timeline requires a three-step integration:
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                1
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Automate Awareness Anchoring
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Connect your detection systems directly to a cryptographic evidence mesh. Create
                  an immutable record of when you "became aware."
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                2
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Formalize Materiality Assessments
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Use a standardized, anchored workflow for determining materiality. Document every
                  participant and every data point considered.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">
                3
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">
                  Build a "Truth Repository"
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Maintain an independent record of all discovery and response actions. If the board
                  turns against you, your timeline survives.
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
      title: "Conclusion: Transparency as Personal Protection",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of "hiding the mess" is over. In a world of 72-hour windows and SEC mandates,
            silence is no longer an option—it is a personal liability. For the CISO and the CEO,
            transparency is the only defensible strategy.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By implementing a disclosure-ready evidence architecture, you can move from a posture of
            fear to a posture of mathematical certainty. You can prove you met your obligations, you
            can protect your personal liberty, and you can ensure that the "Liability of Silence"
            never becomes your personal tragedy.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Master Your Disclosure Timeline
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Don't let silence become a felony. Build a disclosure-ready response framework with
                cryptographic proof of every step.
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
      title="The Liability of Silence: How 'Hiding the Mess' Costs More Than the Breach"
      subtitle="Uber paid $148M because a CISO buried a breach. The cover-up always costs more than the crime."
      abstract="Modern data protection laws have established strict, short windows for disclosure. Failure to meet these deadlines, or active concealment, transforms a technical failure into a criminal or regulatory disaster. This paper examines the Joe Sullivan (Uber CISO) case, the math of obstruction versus disclosure, and the specific requirements of the GDPR 72-hour and SEC 4-day rules. We argue for a disclosure-ready evidence chain that provides immutable proof of incident detection and response."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="CISO Liability"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-liability-of-silence"
    />
  );
}
