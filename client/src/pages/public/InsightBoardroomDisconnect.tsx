import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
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
  Layers,
  LayoutDashboard,
  Lock,
  Network,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react"
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightBoardroomDisconnect() {
  useEffect(() => {
    const title = "Boardroom Disconnect: Translating 'Zero Trust' Into Personal Asset Protection";
    const description = "Board members approve security budgets they can't assess and sign off on risk reports they can't interpret. This information gap is a massive personal liability for directors. Learn how to bridge it with evidence.";
    const url = "https://halogate.io/insights/boardroom-disconnect";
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
    { number: "1.0", title: "The Language Gap", id: "language-gap" },
    { number: "2.0", title: "The 'Zero Trust' Mirage", id: "zero-trust-mirage" },
    { number: "3.0", title: "Caremark Duty: Oversight as an Affirmative Act", id: "caremark-duty" },
    { number: "4.0", title: "SEC Mandates: Identifying the Cyber-Expert", id: "sec-mandates" },
    { number: "5.0", title: "The Liability of the 'Rubber Stamp'", id: "rubber-stamp" },
    { number: "6.0", title: "Translating Jargon into Risk", id: "translating-jargon" },
    { number: "7.0", title: "The Board-Level Truth Layer", id: "truth-layer" },
    { number: "8.0", title: "The Solution: Cryptographic Risk Attestation", id: "solution-framework" },
    { number: "9.0", title: "Implementation: The Defensible Boardroom", id: "implementation-path" },
    { number: "10.0", title: "Summary: From Oversight to Evidence", id: "summary" },
  ];

  const citations = [
    {
      title: "In re Caremark International Inc. Derivative Litigation (1996)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description: "Foundational Delaware case establishing that boards must ensure reporting systems exist and are monitored.",
    },
    {
      title: "SEC Cybersecurity Disclosure Rules for Public Companies (2023)",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description: "New mandates requiring companies to describe the board's oversight of cybersecurity risks.",
    },
    {
      title: "Marchand v. Barnhill (Delaware Supreme Court 2019)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=supreme%20court",
      description: "Clarification that boards must monitor 'mission-critical' risks, with cyber now firmly in that category.",
    },
    {
      title: "NACD: Cyber-Risk Oversight Handbook for Directors (2024)",
      url: "https://www.nacdonline.org/insights/publications/cyber-risk-oversight-handbook/",
      description: "Industry guidelines for boards on how to translate technical data into governance decisions.",
    },
    {
      title: "Forescout: The State of Cybersecurity in the Boardroom",
      url: "https://www.forescout.com/resources/state-of-cybersecurity-in-the-boardroom-report/",
      description: "Research detailing the persistent information gap between CISOs and board members.",
    },
  ];

  const sections = [
    {
      id: "language-gap",
      number: "1.0",
      title: "The Language Gap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In most modern boardrooms, a dangerous translation error is occurring. On one side, technical teams present metrics like "Mean Time to Detect" (MTTD), "Zero Trust Scorecards," and "SOC 2 Coverage." On the other side, board members interpret these as "we are safe." This gap—between technical status and governance understanding—is the primary driver of boardroom liability in the 21st century.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> The Lie
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "When security jargon meets legal liability, the board needs a translator that speaks in evidence, not in acronyms."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Board members are approving budgets they can't assess and signing off on risk reports they can't interpret. In the eyes of a regulator, this isn't just a communication failure; it is a failure of oversight. When the breach happens, the board's defense of "I didn't understand the jargon" will be treated as an admission of a fiduciary breach.
          </p>
        </div>
      ),
    },
    {
      id: "zero-trust-mirage",
      number: "2.0",
      title: "The 'Zero Trust' Mirage",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            "Zero Trust" has become the boardroom's favorite security buzzword. Directors approve multi-million dollar "Zero Trust migrations" because they have been told it is the silver bullet for cybersecurity. However, "Zero Trust" is an architecture, not a product. It requires continuous, granular verification that is almost never reported accurately to the board.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Lock className="h-5 w-5 text-blue-500" /> The Mirage
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The board sees a "Zero Trust Project" as 80% complete. In reality, the 20% that remains—the legacy systems that couldn't be migrated—is where 100% of the risk lives. This nuance is lost in the high-level reporting provided to directors.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Psychology of the Disconnect</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why this disconnect persists, we must look at the psychological dynamics of the modern boardroom. Directors are often selected for their financial expertise, industry experience, or political connections. While many are sophisticated users of technology, very few are "cyber-literate" in the way that current regulations demand. This creates a state of "Learned Helplessness," where directors stop asking difficult questions because they feel they lack the expertise to evaluate the answers.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Management teams often inadvertently reinforce this helplessness. In an attempt to be "efficient," they provide the board with aggregated, high-level summaries. These summaries strip away the "Evidence Context"—the raw data that shows whether a control is actually working. For a director, a report that says "Access Controls are Green" is a comfort, but it provides no legal defense. A director needs to see that "100% of high-risk access requests were verified against policy today." One is an opinion; the other is a fact.
            </p>
            <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-lg border border-indigo-500/20">
              <h5 className="text-indigo-900 dark:text-indigo-400 font-bold mb-2">The Verification Gap</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The Disconnect is ultimately a "Verification Gap." Management says the system works. The Board trusts management. But the Law says trust is not enough—there must be oversight. Oversight requires the ability to verify. Without an independent tool for verification, the Board is just a rubber stamp for management's optimism.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the board's own internal processes often contribute to the disconnect. Cyber-risk is frequently relegated to the Audit Committee, which is already overwhelmed with financial and regulatory compliance. Treating cybersecurity as just another "audit item" ignores its status as a dynamic, second-by-second operational risk. You can't oversee a real-time threat with a quarterly meeting cadence.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Bridging the disconnect requires a fundamental shift in how the board receives information. It requires moving from "Story-Based Reporting" to "Evidence-Based Monitoring." The board needs a window into the truth that is always open, not just when management chooses to pull back the curtain.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By relying on the "Zero Trust" mirage, boards are certifying a level of security that doesn't exist. They are signing off on a defense that is full of holes, creating a "false sense of security" that is itself a material risk.
          </p>
        </div>
      ),
    },
    {
      id: "caremark-duty",
      number: "3.0",
      title: "Caremark Duty: Oversight as an Affirmative Act",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The *Caremark* standard in Delaware law is the benchmark for boardroom oversight. It requires that directors ensure a "reasonable information and reporting system" exists. The key word is *monitored*. A board that sets a policy and then fails to monitor its implementation is in breach of its duty.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Affirmative Monitoring
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Directors must proactively seek information about "mission-critical" risks. Cyber-risk is now legally primary.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Red Flag Liability
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Ignoring "red flags"—like a failed pen-test or a series of minor breaches—triggers personal liability for the board.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The *Marchand v. Barnhill* decision clarified that boards must monitor "mission-critical" risks with a "rigorous" reporting system. A quarterly PowerPoint with curated charts does not meet the "rigorous" standard.
          </p>
        </div>
      ),
    },
    {
      id: "sec-mandates",
      number: "4.0",
      title: "SEC Mandates: Identifying the Cyber-Expert",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's 2023 rules explicitly require companies to describe the board's oversight of risks from cybersecurity threats. This includes identifying which board committee is responsible for oversight and the *process* by which the board is informed.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Landmark className="h-5 w-5" /> The Disclosure Trap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              If your SEC filing says your "Audit Committee oversees cyber-risk," but the Audit Committee minutes show they only discussed cyber-risk for 10 minutes once a year, the SEC will find your disclosure to be a material misstatement. Your *process* must match your *prose*.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Governance Gap in Practice</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why the SEC is so focused on board oversight, one must look at how cyber-risk is typically handled in a board meeting. It is often the last item on the agenda, handled by a CISO who has been told to "keep it brief" and "avoid the weeds." The resulting discussion is a series of high-level assurances that provide no actual insight into the company's defensive posture.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This "Governance Gap" is what regulators are now closing. They expect the board to have a "Rigorous Process" for overseeing cyber-risk. This includes not just receiving reports, but challenging the data behind those reports. A board that doesn't have an independent way to verify management's claims is a board that is failing its *Caremark* duties. The law expects you to be a "Skeptic," not a "Spectator."
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-lg border border-blue-500/20">
              <h5 className="text-blue-900 dark:text-blue-400 font-bold mb-2">The 'Expertise' vs. 'Evidence' Debate</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                While the SEC didn't ultimately mandate a "Cyber-Expert" on every board, they did mandate that the board disclose their *process* for oversight. This is a subtle but powerful shift. You don't need to be a technical expert, but you *must* have a process that provides you with expert-level truth. If you can't verify the truth, your process is legally insufficient.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the board's role in "Materiality Determination" is now under the SEC's microscope. The board must ensure that the company has "Disclosure Controls and Procedures" that bring material cyber-incidents to their attention immediately. If the board only hears about a breach on Day 10, they have already failed the 4-day SEC rule. This failure is a direct result of the Disconnect—the lack of a real-time truth layer between the technical teams and the directors.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The only way to bridge this gap is to implement a "Boardroom Truth Feed." This is an independent, automated, and anchored view of the company's most material risks. It allows the board to fulfill their oversight duty with mathematical certainty, providing a total legal defense for their leadership.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Boards are now scrambling to find "cyber-experts" to join their ranks. But a single expert can't solve the "Disconnect." The board needs a systemic way to receive *verifiable* information that doesn't require a PhD in computer science to understand.
          </p>
        </div>
      ),
    },
    {
      id: "rubber-stamp",
      number: "5.0",
      title: "The Liability of the 'Rubber Stamp'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Rubber Stamp" board is the regulator's favorite target. This is a board that approves everything the CEO asks for without independent verification. In the event of a breach, the "Rubber Stamp" defense—"We trusted our management team"—is no longer valid.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Directors have a duty to challenge management. But you can't challenge what you can't verify. The Disconnect creates a "mandatory trust" environment that is a legal death trap for directors.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-red-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <AlertTriangle className="h-5 w-5 text-red-500" /> The Result
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Personal assets of board members are now at risk in shareholder derivative suits. If a board can't prove they exercised *independent* judgment, they lose the protection of the Business Judgment Rule.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "translating-jargon",
      number: "6.0",
      title: "Translating Jargon into Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The board doesn't need to know the difference between a "stateless firewall" and a "next-gen IPS." They need to know the *Status of Evidence* for their most material risks.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" /> Technical Jargon
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>"MTTD is down by 15%"</li>
                <li>"We have 95% EDR coverage"</li>
                <li>"Our firewall rules were audited"</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-500" /> Governance Truth
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>"100% of breach evidence is anchored"</li>
                <li>"Zero critical control failures today"</li>
                <li>"Every risk report is cryptographically verified"</li>
              </ul>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Danger of Proxy Metrics</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand why the boardroom disconnect is so persistent, one must look at the nature of "Proxy Metrics." Most board reports are filled with them. "Number of blocked attacks," "Time to resolve vulnerabilities," and "Employee training completion rates" are all proxy metrics. They describe *activity*, but they don't prove *security*. A board that relies on activity metrics is effectively flying a plane based on how much fuel is in the tank, without knowing if the engines are actually running.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              For a director, proxy metrics are a liability. When the breach occurs, the regulator won't ask how many attacks you blocked. They will ask why *this* specific attack succeeded and whether you had a "Reasonable System" for detecting it. If your reporting system was focused on the wrong metrics, you have failed your oversight duty. You were monitoring the "noise" while ignoring the "signal."
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
              <h5 className="text-amber-900 dark:text-amber-400 font-bold mb-2">The 'False Confidence' Loop</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Proxy metrics create a "False Confidence Loop." Management reports positive activity; the Board feels secure; the Board approves more budget for similar activity. This loop continues until a breach breaks it. A director needs to break this loop proactively by demanding "Evidence Metrics"—data that proves a control is operating effectively at a specific point in time, anchored to an immutable ledger.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, proxy metrics are easy to manipulate. An IT team that is behind on patching can recharacterize "critical" vulnerabilities as "high" to make the report look better. A board that can't see the raw, uncurated data is at the mercy of this "narrative management." This is why the Disconnect is not just a communication problem; it is a structural vulnerability in the company's governance architecture.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To survive the new era of SEC oversight, boards must move from "Proxy Metrics" to "Cryptographic Proof." They must demand a reporting system that provides them with the truth, not just a story. This is the only way to protect the organization's assets and the directors' personal standing.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Governance Truth" is what protects personal assets. It moves the conversation from "what we think" to "what we can prove."
          </p>
        </div>
      ),
    },
    {
      id: "truth-layer",
      number: "7.0",
      title: "The Board-Level Truth Layer",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To bridge the disconnect, boards need a "Truth Layer" that is independent of the management team. This is not about bypassing the CEO; it is about providing the board with an independent, objective feed of compliance health.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A Board-Level Truth Layer provides:
          </p>
          <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
            <li><strong>Continuous Verification:</strong> Not a quarterly snapshot, but a real-time record.</li>
            <li><strong>Evidence Freshness:</strong> Proof that the data used for the attestation is current.</li>
            <li><strong>Non-Curation:</strong> Direct system data that hasn't been "filtered" by management.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Cryptographic Risk Attestation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The only way to bridge the gap between technical status and boardroom governance is Cryptographic Risk Attestation. By anchoring security status in an immutable evidence mesh, directors can sign off on disclosures with the confidence that the underlying data is provable.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Defensible Boardroom Architecture</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><History className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Immutable Timeline</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Every risk report and board update is anchored to a blockchain, creating a permanent record of what the board knew.</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Network className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Systemic Trust</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">The board relies on a mathematical system of proof rather than a manual system of curation.</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><ShieldCheck className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Direct Verify</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Directors can independently verify control status with a single click, fulfilling their affirmative oversight duty.</p>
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
      title: "Implementation: The Defensible Boardroom",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a defensible boardroom requires a three-step engagement:
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Translate Risks into Evidence</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Map your most material cyber-risks to specific, anchored evidence points. Focus on "status" not "story."</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Establish the Independent Feed</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Provide the Audit/Risk Committee with a dashboard that feeds directly from the Halogate Evidence Mesh.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Anchor Your Minutes</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Anchor your board minutes and risk attestations to the blockchain. Create an immutable record of your oversight.</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "summary",
      number: "10.0",
      title: "Summary: From Oversight to Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The boardroom disconnect is the greatest personal liability risk facing directors today. As regulators increase their focus on individual accountability, the "I didn't understand" defense is dead.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By replacing jargon with evidence and curated reports with cryptographic proof, boards can transition from being legally exposed to being mathematically defensible. The choice is simple: you can bridge the disconnect with truth, or you can face the consequences of silence.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Bridge the Disconnect Today
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Protect your directors and your organization with verifiable risk reporting. Transition from oversight to evidence with Halogate.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/request-demo">
                  <Button className="bg-teal-600 hover:bg-teal-700 text-white min-h-9" data-testid="button-request-demo">
                    Request Board Briefing <ArrowRight className="ml-2 h-4 w-4" />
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
      title="Boardroom Disconnect: Translating 'Zero Trust' Into Personal Asset Protection"
      subtitle="Board members approve budgets they can't assess and sign off on reports they can't interpret. That's personal liability."
      abstract="The gap between board-level governance and technical security implementation is a primary driver of corporate liability. Board members frequently sign off on disclosures that attest to the adequacy of systems they lack the expertise to interpret. This paper explores the SEC requirement for boards to understand material cyber risks and the application of Delaware Caremark duties to cybersecurity. We present a framework for translating technical metrics into boardroom-accessible risk attestation."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="Board Governance"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-boardroom-disconnect"
    />
  );
}
