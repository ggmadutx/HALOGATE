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
  ShieldCheck,
  FileCheck,
  TrendingDown,
  UserX,
  Target,
  Handshake,
  Heart
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function InsightCEOFallGuy() {
  useEffect(() => {
    const title = "The CEO as the Fall Guy: Why Boards Are Sacrificing CEOs to Appease Regulators";
    const description = "When a major breach occurs, boards often sacrifice the CEO to protect the entity and their own members. Learn how to protect your role through independent, verifiable evidence.";
    const url = "https://halogate.io/insights/ceo-fall-guy";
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
    { number: "1.0", title: "The Ritual of Resignation", id: "ritual-resignation" },
    { number: "2.0", title: "The Board's Calculus: Entity vs. Executive", id: "board-calculus" },
    { number: "3.0", title: "Regulatory Appeasement: The New KPI", id: "appeasement-kpi" },
    { number: "4.0", title: "The Liability Firewall: Why Boards Distance Themselves", id: "liability-firewall" },
    { number: "5.0", title: "The 'Equifax' Precedent: A Timeline of Sacrifice", id: "equifax-precedent" },
    { number: "6.0", title: "The Illusion of Indemnification", id: "indemnification-illusion" },
    { number: "7.0", title: "Evidence Asymmetry: The CEO's Blind Spot", id: "evidence-asymmetry" },
    { number: "8.0", title: "The Solution: Independent Governance Anchoring", id: "solution-framework" },
    { number: "9.0", title: "Implementation: The Defensible CEO", id: "implementation-path" },
    { number: "10.0", title: "Summary: Taking Back the Record", id: "summary" },
  ];

  const citations = [
    {
      title: "SEC Charges Against SolarWinds and its CISO (2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "Analysis of how regulatory charges against individuals can trigger board-level distancing and termination.",
    },
    {
      title: "Equifax Data Breach: Case Study on Executive Resignations",
      url: "https://www.gao.gov/products/gao-18-559",
      description: "GAO report detailing the internal and external pressures that led to the resignation of Equifax's CEO and other executives.",
    },
    {
      title: "Delaware Corporate Law: The Business Judgment Rule vs. Oversight Failure",
      url: "https://corpgov.law.harvard.edu/2023/02/08/delaware-court-of-chancery-clarifies-officer-oversight-duties/",
      description: "Legal analysis of the McDonald's decision which explicitly extended oversight duties to corporate officers.",
    },
    {
      title: "The Cost of a Data Breach Report (IBM/Ponemon 2024)",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Statistics on the correlation between leadership changes and the total financial impact of a data breach.",
    },
    {
      title: "Stanford University: CEO Turnover in the Wake of Data Breaches",
      url: "https://www.gsb.stanford.edu/insights/how-data-breaches-affect-ceo-tenure",
      description: "Research showing that CEOs are significantly more likely to be terminated following a high-profile security failure.",
    },
  ];

  const sections = [
    {
      id: "ritual-resignation",
      number: "1.0",
      title: "The Ritual of Resignation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the aftermath of a catastrophic data breach, a predictable ritual begins. First comes the public apology, then the promise of a "thorough investigation," and finally, the resignation of the CEO. This sequence is so common it has become a corporate template. The board of directors, tasked with "protecting the brand," often views the CEO as the most effective tool for crisis management—not through their leadership, but through their departure.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> The Scapegoat
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "When a board needs to appease a regulator, a billion-dollar fine is less painful than a million-dollar leadership change."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "sacrifice" is rarely about finding the person truly responsible for the technical failure. It is about demonstrating accountability to the market and the regulators. For the CEO, the risk is asymmetric: they are held responsible for failures in systems they were told were secure, by teams they were told were competent, based on reports they were told were accurate.
          </p>
        </div>
      ),
    },
    {
      id: "board-calculus",
      number: "2.0",
      title: "The Board's Calculus: Entity vs. Executive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A board of directors has a primary fiduciary duty to the corporation and its shareholders. When a breach occurs, the board must weigh the survival of the entity against the survival of the executive. In this calculus, the executive is almost always the "variable" that can be removed.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" /> Market Signaling
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Removing a CEO signals to investors that "the old way" has ended. It is a visible, if shallow, attempt at remediation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-blue-500" /> Legal Distancing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Termination allows the board to argue that the failure was one of "execution" (CEO) rather than "oversight" (Board).
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Structural Isolation of the CEO</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              One of the most insidious parts of the "Fall Guy" phenomenon is the structural isolation that occurs immediately after a breach. A CEO who was once the centerpiece of the board's strategy is suddenly treated as a "material risk factor." Communications that were once informal and frequent become formal, documented, and—critically—mediated by the company's general counsel.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This isolation is a calculated move to prevent "Joint Liability." If the board and the CEO remain unified, they rise or fall together. If the board isolates the CEO, they can argue that the CEO's "failures" were unknown to them. This creates a "Knowledge Gap" that the board uses as a defensive shield. The CEO, meanwhile, is left without the very support system they used to build the company.
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
              <h5 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The Silence of the Counsel</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                In a crisis, the General Counsel represents "the company," not the individual executives. A CEO who shares their "fears" or "doubts" with the GC may inadvertently be providing the board with the very evidence needed to terminate them "for cause." The CEO's belief that they have attorney-client privilege is a dangerous misconception; the privilege belongs to the entity, and the entity is controlled by the board.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the board's "Special Investigation" is often designed to find a single point of failure. In the complex world of modern IT, there is no such thing as a single point of failure. But for the purpose of a press release or a regulatory settlement, the CEO is the most convenient single point of failure. The board can claim that by removing the CEO, they have removed the "root cause" of the breach.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This structural isolation means that a CEO's most important defense is not their relationship with the board, but their independent record of truth. If the board attempts to rewrite history to isolate the CEO, the CEO must be able to point to an immutable record of what they actually did to oversee the company's security.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This distancing is a defensive maneuver. By sacrificing the CEO, the board creates a "liability firewall" that protects its own members from personal lawsuits. They can claim they were "misled" by the executive, thereby shifting the "gross negligence" charge from the boardroom to the corner office.
          </p>
        </div>
      ),
    },
    {
      id: "appeasement-kpi",
      number: "3.0",
      title: "Regulatory Appeasement: The New KPI",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators, particularly the SEC and EU DPAs, are no longer satisfied with corporate fines. They want "individual accountability." In settlement negotiations, agencies often look more favorably on companies that have "refreshed their leadership." This makes the CEO's termination a bargaining chip in the legal settlement process.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-amber-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Scale className="h-5 w-5 text-amber-500" /> The Negotiation Chip
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              In many high-profile cases, the "voluntary" resignation of the CEO is a non-public condition for a reduced fine or a deferred prosecution agreement. The board is essentially trading the CEO's career for the company's balance sheet.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Dynamics of Scapegoating</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              To understand the mechanism of the CEO-as-fall-guy, one must examine the specific internal pressures that build within a board during a crisis. The board is composed of individuals who have their own reputations and personal assets to protect. When a breach is announced, the first instinct of the board is often to form a "Special Committee." While ostensibly created to investigate the breach, the real purpose of these committees is often to create a legal record that separates the board from the management team.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This record-building process is inherently adversarial to the CEO. The committee's lawyers will look for any instance where the CEO was informed of a risk and didn't act with "sufficient urgency." In the fog of war that follows a breach, almost any action can be reframed as insufficient. If the CEO stayed too involved, it's "micromanagement that obscured the truth." If they stayed out of the technical details, it's "a failure of oversight."
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-lg border border-blue-500/20">
              <h5 className="text-blue-900 dark:text-blue-400 font-bold mb-2">The Double Bind</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The CEO is caught in a double bind. They are expected to trust their CISO, but if that trust is misplaced, the CEO is the one who faces the board's wrath. If the CEO tries to verify the CISO's reports independently, they are accused of bypassing the chain of command. This lack of an independent, board-sanctioned truth layer is what makes the CEO so vulnerable.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the board's fiduciary duty to "the corporation" is often interpreted as a duty to "the corporation's survival." If the survival of the corporation requires a clean break from the past, the CEO is the most obvious part of that past to be discarded. This is why many CEO terminations follow a very specific pattern: a "mutual agreement" to step down, followed by a press release emphasizing the board's commitment to "a new era of security leadership."
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This "new era" narrative is a powerful tool for appeasing regulators. It allows the company to argue that the "problem" has been solved because the person "responsible" is gone. The underlying technical failures may still exist, but the "accountability KPI" has been met.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This trend has turned "regulatory appeasement" into a silent KPI for board members. They aren't just measuring the CEO's performance; they are measuring their "sacrifice value" in a crisis.
          </p>
        </div>
      ),
    },
    {
      id: "liability-firewall",
      number: "4.0",
      title: "The Liability Firewall: Why Boards Distance Themselves",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under the *Caremark* standard, board members can be held personally liable for a failure of oversight. The best defense against a Caremark claim is to show that the board *had* a reporting system and *acted* when it received information. If that information was "wrong," the board can blame the provider of that information: the CEO.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white">The Board's Narrative</h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">"We asked for reports, the CEO gave us green dashboards. We were misled."</p>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white">The CEO's Reality</h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">"I reported what the CISO told me. I relied on the systems the board approved."</p>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Without an independent, verifiable record of what was actually reported and when, the CEO is defenseless against this board narrative. The board owns the minutes, the board owns the company's lawyers, and the board owns the narrative.
          </p>
        </div>
      ),
    },
    {
      id: "equifax-precedent",
      number: "5.0",
      title: "The 'Equifax' Precedent: A Timeline of Sacrifice",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2017 Equifax breach serves as the definitive case study in CEO sacrificing. Within weeks of the breach announcement, the CEO, CIO, and CSO were all "retired." The board's subsequent investigation, as reported to the GAO, focused heavily on "individual failures" rather than systemic oversight gaps.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5 text-teal-500" /> The Timeline of a Fall
              </h4>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-3">
                  <Badge variant="outline">Day 1</Badge>
                  <span>Breach announcement; Stock price drops 13%.</span>
                </li>
                <li className="flex gap-3">
                  <Badge variant="outline">Day 5</Badge>
                  <span>Board forms "special committee" to investigate.</span>
                </li>
                <li className="flex gap-3">
                  <Badge variant="outline">Day 14</Badge>
                  <span>CIO and CSO "retire" effective immediately.</span>
                </li>
                <li className="flex gap-3">
                  <Badge variant="outline">Day 20</Badge>
                  <span>CEO "retires." Board emphasizes that a "fresh start" is needed.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the Equifax case, the "retirement" of the CEO allowed the board to survive a wave of shareholder derivative suits that might have otherwise reached the directors themselves. The sacrifice worked—for the board.
          </p>
        </div>
      ),
    },
    {
      id: "indemnification-illusion",
      number: "6.0",
      title: "The Illusion of Indemnification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Most CEOs take comfort in their indemnification agreements and D&O insurance. But these protections are conditional. Most policies and agreements have "conduct exceptions" for gross negligence or willful misconduct. If a board determines that a CEO's actions (or inactions) constitute gross negligence, they can refuse to indemnify.
          </p>
          <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
            <h4 className="text-red-900 dark:text-red-400 font-bold mb-2 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> The Trap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              When a board terminates a CEO "for cause" in the wake of a breach, they are often doing so to trigger these conduct exceptions—effectively cutting off the CEO's legal defense funding and leaving their personal assets at risk.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">The Financial Abandonment of the CEO</h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The financial abandonment of a CEO during a crisis is one of the most brutal aspects of the "Fall Guy" phenomenon. In a typical corporate environment, an executive's legal fees are advanced by the company. This allows the executive to mount a defense without depleting their own wealth. But this advancement is a privilege, not an absolute right. It is subject to the board's determination that the executive acted in "good faith."
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              When a breach occurs, the board is under pressure to "save money" and "demonstrate accountability." If they can find a reason to deny legal fee advancement, they will. They will point to a "failure of oversight" as proof that the CEO did not act in good faith. This immediately puts the CEO in a position where they must fight two wars simultaneously: one against the regulator and another against their former employer for the right to a defense.
            </p>
            <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-lg border border-red-500/20">
              <h5 className="text-red-900 dark:text-red-400 font-bold mb-2">The 'Clawback' Clause</h5>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                New SEC rules have expanded the power of boards to "claw back" executive compensation in the event of a material restatement or a material failure. If a breach leads to a restatement of the company's risk profile, the board can legally demand the return of the CEO's bonuses and stock awards from previous years. This turns the CEO's entire net worth into a "security deposit" for the company's cybersecurity failures.
              </p>
            </div>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Furthermore, the D&O insurer will often follow the board's lead. If the board says the CEO didn't act in good faith, the insurer will use that as a basis to deny coverage under the "Conduct Exclusion." The CEO is effectively orphaned, with no company support, no insurance coverage, and a board that is actively working to destroy their credibility.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This financial abandonment is why a CEO needs a "Personal Defense Fund" that is not composed of money, but of *Evidence*. An immutable, cryptographically anchored record of your due diligence is the only thing that can force an insurer to pay and prevent a board from triggering a "for cause" termination.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Without an independent record to prove their due diligence, the CEO is forced to pay for their own defense against a company with unlimited resources.
          </p>
        </div>
      ),
    },
    {
      id: "evidence-asymmetry",
      number: "7.0",
      title: "Evidence Asymmetry: The CEO's Blind Spot",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental problem for the CEO is "evidence asymmetry." The board owns the company's servers, the Slack logs, the email archives, and the board minutes. Once a CEO is terminated, they lose access to the very evidence they need to prove they acted reasonably.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the legal battle that follows, the company can "discover" the emails that make the CEO look bad while "failing to find" the reports where the CEO asked for more security budget. This asymmetry is what turns a regular termination into a "Fall Guy" scenario.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-teal-500" /> Internal Custody
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  The company controls all digital evidence. They can curate the narrative by controlling the data.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <UserX className="h-4 w-4 text-teal-500" /> Executive Exile
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Upon termination, the executive is immediately locked out of all systems, losing their ability to find exculpatory evidence.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "8.0",
      title: "The Solution: Independent Governance Anchoring",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To avoid being the fall guy, a CEO must maintain a personal, independent, and cryptographically verifiable record of their governance activity. This is not about stealing company secrets; it is about anchoring the *fact* of their due diligence in an immutable ledger that exists outside of company control.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The Independent Truth Layer</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Lock className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Self-Sovereign Audit</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">The CEO anchors hashes of critical reports and decisions to a public blockchain, creating a permanent record of their knowledge.</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><Activity className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Direct Verification</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">The CEO uses an independent platform to verify control health, bypassing the curated reports of their own internal teams.</p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <div className="mb-2 text-teal-500"><ShieldCheck className="h-6 w-6" /></div>
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">Defensible Record</h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">If terminated, the CEO has a mathematically verifiable record of their due diligence that can be presented in court.</p>
                </CardContent>
              </Card>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This architecture flips the script. Instead of the board telling the CEO "what happened," the CEO can tell the board (and the court) "here is what I verified every day."
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "9.0",
      title: "Implementation: The Defensible CEO",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For a CEO, protecting their personal liability requires a move from "Passive Acceptance" to "Active Verification."
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">1</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Independent Truth Feed</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Set up an independent evidence mesh that anchors critical security posture data directly from the systems to a blockchain.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">2</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Anchor Your Directives</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Whenever you issue a security directive or approve a budget, anchor that decision. Create an immutable record that you prioritized security.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold shrink-0">3</div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">Maintain a Personal Evidence Vault</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Ensure that your record of verification is independent of your corporate credentials. If you are locked out, your truth survives.</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "summary",
      number: "10.0",
      title: "Summary: Taking Back the Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The trend of sacrificing CEOs is not going to end. As long as boards need a way to appease regulators and protect themselves, the executive will be at risk. The only way to change the outcome is to change the evidence.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By implementing a cryptographic evidence mesh, a CEO can transition from being a "Fall Guy" to being a "Verified Leader." They can prove their due diligence, protect their personal assets, and ensure that their leadership legacy is defined by facts, not by boardroom politics.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5 mt-8">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-4 flex items-center justify-center gap-2">
                <ShieldCheck className="h-6 w-6 text-teal-500" /> Secure Your Executive Standing
              </h3>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Don't let the board define your truth. Build an independent, verifiable record of your governance and protect your professional future.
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
      title="The CEO as the Fall Guy: Why Boards Are Sacrificing CEOs to Appease Regulators"
      subtitle="When the board needs someone accountable, the CEO is the most convenient scapegoat."
      abstract="In the aftermath of major data breaches, boards face intense pressure to demonstrate accountability. Frequently, this results in the CEO being terminated to appease regulators and shareholders. This paper analyzes the board-level dynamics of accountability, the limitations of traditional indemnification, and the growing trend of regulatory-driven CEO departures. We present a strategy for CEOs to maintain an independent, cryptographically verifiable record of their governance actions."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      badge="Executive Governance"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      data-testid="whitepaper-ceo-fall-guy"
    />
  );
}
