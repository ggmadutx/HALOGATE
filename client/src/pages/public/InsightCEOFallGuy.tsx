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
  Heart,
} from "lucide-react";

export default function InsightCEOFallGuy() {
  useEffect(() => {
    const title = "Accountability Dynamics: The Board-Executive Liability Asymmetry";
    const description =
      "An empirical analysis of the structural mechanisms boards use to distance themselves from executive liability during high-impact security events, and how to build an independent record of truth.";
    const url = "https://halogate.io/insights/ceo-fall-guy";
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
    {
      number: "1.0",
      title: "Institutional Accountability Dynamics",
      id: "accountability-dynamics",
    },
    {
      number: "2.0",
      title: "The Board's Fiduciary Calculus: Entity vs. Executive",
      id: "fiduciary-calculus",
    },
    {
      number: "3.0",
      title: "Regulatory Settlement Strategy: Individual Accountability",
      id: "settlement-strategy",
    },
    {
      number: "4.0",
      title: "The 'Equifax' Precedent: Timeline of Leadership Turnover",
      id: "equifax-precedent",
    },
    {
      number: "5.0",
      title: "Delaware Corporate Law: The Business Judgment Rule",
      id: "corporate-law",
    },
    {
      number: "6.0",
      title: "The Structural Isolation of the Chief Executive",
      id: "executive-isolation",
    },
    {
      number: "7.0",
      title: "Evidence Asymmetry in Post-Breach Investigations",
      id: "evidence-asymmetry",
    },
    {
      number: "8.0",
      title: "The Fiduciary Duty of Oversight: Officers vs. Directors",
      id: "oversight-duty",
    },
    {
      number: "9.0",
      title: "Independent Governance Anchoring Frameworks",
      id: "governance-anchoring",
    },
    { number: "10.0", title: "Bridging the Boardroom Knowledge Gap", id: "knowledge-gap" },
  ];

  const citations = [
    {
      title: "SEC Charges Against SolarWinds and its CISO (2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description:
        "Analysis of how regulatory charges against individuals can trigger board-level distancing and termination.",
    },
    {
      title: "Equifax Data Breach: Case Study on Executive Resignations",
      url: "https://www.gao.gov/products/gao-18-559",
      description:
        "GAO report detailing the internal and external pressures that led to the resignation of Equifax's CEO and other executives.",
    },
    {
      title: "Delaware Corporate Law: The Business Judgment Rule vs. Oversight Failure",
      url: "https://corpgov.law.harvard.edu/2023/02/08/delaware-court-of-chancery-clarifies-officer-oversight-duties/",
      description:
        "Legal analysis of the McDonald's decision which explicitly extended oversight duties to corporate officers.",
    },
    {
      title: "The Cost of a Data Breach Report (IBM/Ponemon 2024)",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Statistics on the correlation between leadership changes and the total financial impact of a data breach.",
    },
    {
      title: "Stanford University: CEO Turnover in the Wake of Data Breaches",
      url: "https://www.gsb.stanford.edu/insights/how-data-breaches-affect-ceo-tenure",
      description:
        "Research showing that CEOs are significantly more likely to be terminated following a high-profile security failure.",
    },
  ];

  const sections = [
    {
      id: "accountability-dynamics",
      number: "1.0",
      title: "Institutional Accountability Dynamics",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the lifecycle of a corporate security crisis, the transition from crisis management
            to leadership accountability is governed by a predictable institutional dynamic. As
            regulatory pressure intensifies, the board of directors must navigate the complex
            intersection of entity preservation, fiduciary obligation, and public perception. This
            dynamic often results in a 'leadership refresh'—a structural mechanism designed to
            signal accountability to external stakeholders while attempting to mitigate
            institutional liability.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> The Accountability Asymmetry
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                Empirical data suggests that boards are increasingly utilizing executive termination
                as a primary tool for regulatory appeasement, shifting the narrative from systemic
                oversight failure to individual performance failure.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This 'Accountability Asymmetry' places the CEO and C-suite in a vulnerable position.
            While the executive team is responsible for the execution of security strategy, the
            board is responsible for its oversight. However, during a post-breach investigation, the
            distinction between 'failed execution' and 'failed oversight' becomes a legal
            battleground, with the board often leveraging its institutional position to isolate the
            executive team.
          </p>
        </div>
      ),
    },
    {
      id: "fiduciary-calculus",
      number: "2.0",
      title: "The Board's Fiduciary Calculus: Entity vs. Executive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A board's primary fiduciary duty is to the corporation and its shareholders. When a
            material security event threatens the entity's market valuation or regulatory standing,
            the board must perform a cold-blooded 'calculus of survival.' This calculus frequently
            determines that the removal of a high-profile executive is less costly—both financially
            and reputationally—than the ongoing defense of a leadership team associated with the
            failure.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-500" /> Market Signaling
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  The termination of a CEO serves as a visible signal to the market that the 'status
                  quo' has been rejected, potentially stabilizing stock price in the short term.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Gavel className="h-4 w-4 text-blue-500" /> Legal Distancing
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  By assigning responsibility to an individual, the board can argue that the failure
                  was an isolated operational error rather than a systemic governance defect.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "settlement-strategy",
      number: "3.0",
      title: "Regulatory Settlement Strategy: Individual Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC and other regulatory bodies have explicitly stated their preference for
            'individual accountability' in corporate settlements. In negotiations with agencies,
            companies that have demonstrated proactive internal disciplinary measures—including the
            termination of responsible executives—often receive more favorable terms. This makes the
            CEO's career a valuable 'negotiation chip' in the regulatory resolution process.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Scale className="h-5 w-5" /> The Regulatory Lever
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Deferred Prosecution Agreements (DPAs) often include provisions that require a
              'reassessment of leadership competency,' effectively mandating executive turnover as a
              condition for corporate leniency.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "equifax-precedent",
      number: "4.0",
      title: "The 'Equifax' Precedent: Timeline of Leadership Turnover",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2017 Equifax data breach remains the primary case study for leadership turnover
            following a security failure. Within weeks of the disclosure, the CEO, CIO, and CSO were
            all replaced. A subsequent GAO report identified that the internal pressure from the
            board and external pressure from Congress made the continued tenure of these executives
            tenable.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5 text-teal-500" /> The Equifax Accountability Timeline
              </h4>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-3">
                  <Badge variant="outline">September 7</Badge>
                  <span>Breach announcement; market cap declines by billions.</span>
                </li>
                <li className="flex gap-3">
                  <Badge variant="outline">September 15</Badge>
                  <span>CIO and CSO retire immediately following internal board review.</span>
                </li>
                <li className="flex gap-3">
                  <Badge variant="outline">September 26</Badge>
                  <span>
                    CEO steps down, citing the need for 'new leadership' to navigate the recovery.
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "corporate-law",
      number: "5.0",
      title: "Delaware Corporate Law: The Business Judgment Rule",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Business Judgment Rule typically protects directors and officers from personal
            liability for decisions made in good faith. However, this protection is predicated on
            'informed decision-making.' In cases of security failure, a board's strongest defense is
            to claim they were 'misled' or 'uninformed' by the executive team. By establishing this
            'Knowledge Gap,' the board preserves its Business Judgment protection at the expense of
            the executive's standing.
          </p>
        </div>
      ),
    },
    {
      id: "executive-isolation",
      number: "6.0",
      title: "The Structural Isolation of the Chief Executive",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Post-breach, a CEO often faces immediate structural isolation. The General Counsel, who
            previously reported to the CEO, now reports primarily to the board's special committee.
            External investigators are given access to all communications, and the CEO's own
            previous reports are scrutinized for 'optimism bias' or 'material omissions.' This
            isolation is a deliberate strategy to create a clear legal boundary between the
            'oversight board' and the 'execution team.'
          </p>
        </div>
      ),
    },
    {
      id: "evidence-asymmetry",
      number: "7.0",
      title: "Evidence Asymmetry in Post-Breach Investigations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The fundamental vulnerability of a CEO during an investigation is 'evidence asymmetry.'
            The board controls the internal record—servers, email logs, and board minutes. If a CEO
            is terminated, they may lose access to the very evidence required to prove their own due
            diligence. This makes the creation of an independent, immutable record of truth a
            strategic necessity for every high-stakes executive.
          </p>
        </div>
      ),
    },
    {
      id: "oversight-duty",
      number: "8.0",
      title: "The Fiduciary Duty of Oversight: Officers vs. Directors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Delaware Court of Chancery's 2023 *McDonald's* decision clarified that corporate
            officers—not just directors—owe a fiduciary duty of oversight. This means a C-suite
            executive cannot simply claim they were 'following board orders.' They have an
            affirmative obligation to proactively identify and report 'red flags.' Failure to do so
            is a breach of the duty of loyalty, which cannot be indemnified by the corporation.
          </p>
        </div>
      ),
    },
    {
      id: "governance-anchoring",
      number: "9.0",
      title: "Independent Governance Anchoring Frameworks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To mitigate the risk of isolation, executives must move to a 'Governance Anchoring'
            framework. This involves anchoring every key security decision, risk report, and board
            communication to a cryptographically immutable ledger. This 'Truth Layer' ensures that
            the executive's record of diligence is preserved and verifiable, preventing the board or
            regulators from retrospectively 'rewriting the narrative' during a crisis.
          </p>
          <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-lg border border-indigo-500/20">
            <h5 className="text-indigo-900 dark:text-indigo-400 font-bold mb-2">
              The Anchoring Advantage
            </h5>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Anchored evidence provides a 'time-stamped proof of knowledge.' It proves exactly what
              the executive knew and what they did at any specific point in the crisis lifecycle,
              providing a definitive defense against charges of 'willful blindness.'
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "knowledge-gap",
      number: "10.0",
      title: "Bridging the Boardroom Knowledge Gap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ultimate defense for a CEO is a board that is genuinely informed. Bridging the
            'Knowledge Gap' requires moving beyond periodic, curated reports to a continuous,
            uncurated truth feed. When the board and the executive team operate from the same
            immutable evidence base, the 'Accountability Asymmetry' is dissolved. Oversight becomes
            a shared, empirical process rather than an adversarial one. For the modern CEO, the
            compliance stack is not just a tool for the company—it is the foundation of their own
            professional defensibility.
          </p>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Accountability Dynamics: The Board-Executive Liability Asymmetry"
      tagline="Navigating Structural Scapegoating in High-Impact Security Events"
      readTime="25 min read"
      publishedDate="March 2026"
      abstract="This paper provides an empirical analysis of the board-executive accountability gap that emerges following a major cybersecurity event. It examines the structural isolation of the CEO, the legal distancing strategies employed by boards, and the regulatory preference for individual accountability in settlements. We propose a new framework for 'Governance Anchoring'—using cryptographic proof to create an immutable record of executive due diligence that survives institutional crisis."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="Analysis is based on GAO reports on high-profile breaches, Delaware Chancery Court rulings on officer oversight duties (2023), and Stanford research on CEO turnover in the wake of security failures."
      ctaDemo={{
        title: "Protect Your Executive Standing",
        description:
          "Discover how Halogate's governance anchoring prevents Scapegoating by creating a verifiable record of your due diligence.",
        url: "/request-demo",
        buttonText: "Request Accountability Briefing",
      }}
      ctaSecondary={{
        text: "Read Equifax GAO Case Study",
        url: "/insights/equifax-precedent",
      }}
    />
  );
}
