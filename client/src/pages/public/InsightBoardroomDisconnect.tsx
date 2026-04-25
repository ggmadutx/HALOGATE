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
} from "lucide-react";
export default function InsightBoardroomDisconnect() {
  useEffect(() => {
    const title = "Information Architecture: Bridging the Board-Level Security Intelligence Gap";
    const description =
      "An analysis of the structural communication barriers between technical security functions and board-level oversight, and the implementation of empirical reporting frameworks for director-level defensibility.";
    const url = "https://halogate.io/insights/boardroom-disconnect";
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
      title: "Information Architecture: The Communication Gap",
      id: "info-architecture",
    },
    {
      number: "2.0",
      title: "Governance Obligations: Director Cybersecurity Duties",
      id: "governance-obligations",
    },
    { number: "3.0", title: "Caremark Duty: Oversight as an Affirmative Act", id: "caremark-duty" },
    {
      number: "4.0",
      title: "SEC Mandates: Empirical Evidence from SEC Filings",
      id: "sec-mandates",
    },
    { number: "5.0", title: "The Liability of 'Rubber Stamp' Oversight", id: "rubber-stamp" },
    {
      number: "6.0",
      title: "Translating Technical Metrics into Governance Insight",
      id: "translating-metrics",
    },
    { number: "7.0", title: "The Board-Level 'Truth Layer' Framework", id: "truth-layer" },
    {
      number: "8.0",
      title: "Implementation: Cryptographic Risk Attestation",
      id: "implementation",
    },
    {
      number: "9.0",
      title: "Director Defensibility: Building the Evidence Record",
      id: "defensibility",
    },
    { number: "10.0", title: "Analytical Summary: From Oversight to Evidence", id: "summary" },
  ];

  const citations = [
    {
      title: "In re Caremark International Inc. Derivative Litigation (1996)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description:
        "Foundational Delaware case establishing that boards must ensure reporting systems exist and are monitored.",
    },
    {
      title: "SEC Cybersecurity Disclosure Rules for Public Companies (2023)",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description:
        "New mandates requiring companies to describe the board's oversight of cybersecurity risks.",
    },
    {
      title: "Marchand v. Barnhill (Delaware Supreme Court 2019)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=supreme%20court",
      description:
        "Clarification that boards must monitor 'mission-critical' risks, with cyber now firmly in that category.",
    },
    {
      title: "NACD: Cyber-Risk Oversight Handbook for Directors (2024)",
      url: "https://www.nacdonline.org/insights/publications/cyber-risk-oversight-handbook/",
      description:
        "Industry guidelines for boards on how to translate technical data into governance decisions.",
    },
    {
      title: "Forescout: The State of Cybersecurity in the Boardroom",
      url: "https://www.forescout.com/resources/state-of-cybersecurity-in-the-boardroom-report/",
      description:
        "Research detailing the persistent information gap between CISOs and board members.",
    },
  ];

  const sections = [
    {
      id: "info-architecture",
      number: "1.0",
      title: "Information Architecture: The Communication Gap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A fundamental structural failure exists in the modern corporate architecture: the
            communication gap between technical security functions and board-level oversight. While
            security teams generate vast quantities of data regarding vulnerabilities, threats, and
            control efficacy, boards often receive highly abstracted, curated summaries that lack
            the empirical depth required for effective fiduciary oversight. This disconnect is not
            merely a linguistic one; it is an architectural flaw that creates significant personal
            liability for directors.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-teal-500" /> The Information Asymmetry
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                When security intelligence is filtered through multiple layers of administrative
                curation, the resulting 'board deck' often omits the material evidence required to
                fulfill the director's duty of inquiry.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This gap is increasingly identified by regulators as a primary driver of systemic
            oversight failure. Under new SEC mandates, boards must now describe their 'process' for
            overseeing cybersecurity risk—a requirement that cannot be met with the infrequent,
            anecdotal reporting that has characterized the previous decade.
          </p>
        </div>
      ),
    },
    {
      id: "governance-obligations",
      number: "2.0",
      title: "Governance Obligations: Director Cybersecurity Duties",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal obligations of corporate directors regarding cybersecurity have transitioned
            from 'general awareness' to 'rigorous monitoring.' Directors are now expected to treat
            cybersecurity as a primary, mission-critical risk, comparable to financial solvency or
            product safety. This elevation of duty requires a corresponding elevation in the quality
            of information reaching the boardroom.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white">
              <Lock className="h-5 w-5 text-blue-500" /> The Duty of Inquiry
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              A director's fiduciary duty includes the obligation to ask probing questions and
              verify management's assertions. Reliance on unverified, curated summaries is
              increasingly viewed as a breach of the duty of loyalty.
            </p>
          </div>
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
            The *Caremark* standard in Delaware law requires that boards ensure a 'reasonable
            information and reporting system' exists and is 'monitored.' The *Marchand v. Barnhill*
            decision specifically applied this to mission-critical risks, of which cybersecurity is
            now legally primary. Oversight is no longer a passive reception of reports; it is an
            affirmative act of monitoring.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-500" /> Rigorous Reporting
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Oversight must be supported by a reporting system that provides material data at a
                  frequency matching the risk's dynamics.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <History className="h-4 w-4 text-teal-500" /> Historical Context
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Directors must be able to demonstrate a history of oversight, showing that they
                  acted when material 'red flags' were escalated.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "sec-mandates",
      number: "4.0",
      title: "SEC Mandates: Empirical Evidence from SEC Filings",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's 2023 rules explicitly require public companies to describe the board's
            oversight of cybersecurity risks in their annual reports. This disclosure must include
            the specific committee responsible for oversight and the process by which that committee
            is informed of material risks.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Landmark className="h-5 w-5" /> The Regulatory Gap
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              A review of early SEC filings under the new rules reveals a significant gap: many
              companies describe 'frequent meetings' but fail to describe a 'rigorous process' for
              empirical verification.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "rubber-stamp",
      number: "5.0",
      title: "The Liability of 'Rubber Stamp' Oversight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 'Rubber Stamp' board—one that approves management's security plans without
            independent inquiry—faces extreme liability under current jurisprudence. In the event of
            a breach, the defense that 'management said we were secure' is no longer tenable.
            Directors are expected to apply the same skepticism to security reports that they apply
            to financial audits.
          </p>
        </div>
      ),
    },
    {
      id: "translating-metrics",
      number: "6.0",
      title: "Translating Technical Metrics into Governance Insight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Bridging the gap requires a translation of technical metrics (MTTD, MTTR, patch rates)
            into governance insights (residual risk, control efficacy, evidence freshness). Boards
            do not need to be technical experts, but they do need to be 'evidence-literate.' They
            must demand reports that show not just 'what happened,' but 'what can be proven to have
            happened.'
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" /> Legacy Metrics
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>"We blocked 1 million attacks this month."</li>
                <li>"100% of employees completed training."</li>
                <li>"We are 90% patched for critical CVEs."</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h5 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-500" /> Governance Truths
              </h5>
              <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-2">
                <li>"100% of material risks are anchored to proof."</li>
                <li>"Zero failures in mission-critical controls today."</li>
                <li>"Evidence freshness for SOC 2 is sub-60 seconds."</li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "truth-layer",
      number: "7.0",
      title: "The Board-Level 'Truth Layer' Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To fulfill their oversight duty, boards require a 'Truth Layer'—an independent,
            empirical feed of security intelligence that bypasses the administrative curation of the
            management team. This architecture provides the board with a direct view of the
            company's defensive posture, enabling them to fulfill the 'Duty of Inquiry' with
            mathematical certainty.
          </p>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "8.0",
      title: "Implementation: Cryptographic Risk Attestation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The implementation of a Board-Level Truth Layer utilizes cryptographic risk attestation.
            Key security metrics and control statuses are anchored to an immutable public ledger,
            creating a permanent, tamper-evident record of the board's oversight activities. This
            moves the boardroom from 'story-based' reporting to 'evidence-based' monitoring.
          </p>
          <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-lg border border-indigo-500/20">
            <h5 className="text-indigo-900 dark:text-indigo-400 font-bold mb-2">
              The Attestation Architecture
            </h5>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              By anchoring governance reports to a blockchain root, boards can prove exactly what
              information they were presented with and when, providing a total legal defense against
              charges of ignorance or negligence.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "defensibility",
      number: "9.0",
      title: "Director Defensibility: Building the Evidence Record",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Personal asset protection for directors is no longer guaranteed by D&O insurance alone.
            In cases of gross negligence, insurers often invoke 'conduct exclusions.' A director's
            true defensibility is built on a continuous record of informed inquiry. A Board-Level
            Truth Layer provides this record, ensuring that every oversight decision is backed by
            uncurated, empirical proof.
          </p>
        </div>
      ),
    },
    {
      id: "summary",
      number: "10.0",
      title: "Analytical Summary: From Oversight to Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The disconnect between the boardroom and the security team is a primary risk factor for
            modern organizations. Bridging this gap requires a fundamental redesign of the
            organization's information architecture. By moving from 'trust' to 'proof,' boards can
            fulfill their fiduciary duties, comply with SEC mandates, and protect their personal
            assets. The future of corporate governance is not more meetings; it is better evidence.
          </p>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Information Architecture: Bridging the Board-Level Security Intelligence Gap"
      tagline="Moving from Narrative Trust to Empirical Oversight for Director Defensibility"
      readTime="20 min read"
      publishedDate="March 2026"
      abstract="This whitepaper analyzes the structural failures in communication between technical security functions and corporate boards. It examines the legal implications of the 'Information Asymmetry,' the expansion of Caremark oversight duties, and the requirements of the SEC's 2023 cybersecurity rules. We propose a new Board-Level 'Truth Layer' framework that leverages cryptographic proof to provide directors with the empirical insight required for defensible governance."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This analysis is based on a review of Delaware Court of Chancery decisions (1996–2024), SEC 2023 cybersecurity mandates, and research from the National Association of Corporate Directors (NACD)."
      ctaDemo={{
        title: "Bridge Your Boardroom Gap",
        description:
          "See how Halogate provides directors with an uncurated, empirical feed of security truth for total oversight defensibility.",
        url: "/request-demo",
        buttonText: "Schedule Boardroom Briefing",
      }}
      ctaSecondary={{
        text: "Read Delaware Caremark Analysis",
        url: "/insights/caremark-duty",
      }}
    />
  );
}
