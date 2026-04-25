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
  Landmark,
  Briefcase,
  Layers,
  Activity,
  ShieldCheck,
  Bell,
  BarChart3,
  Network,
  ClipboardCheck,
  History,
  Target,
  FileCheck,
} from "lucide-react";

export default function InsightCSuiteNegligence() {
  useEffect(() => {
    const title =
      "Executive Governance: Fiduciary Obligations in the Era of SEC Cybersecurity Enforcement";
    const description =
      "An analysis of the evolving legal standards for C-suite oversight, shifting from 'plausible deniability' to 'informed inquiry' under modern securities law and Delaware jurisprudence.";
    const url = "https://halogate.io/insights/c-suite-negligence";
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
    { number: "1.0", title: "Evolution of the Fiduciary Standard", id: "fiduciary-evolution" },
    {
      number: "2.0",
      title: "The 'Sullivan' Precedent: Executive Accountability",
      id: "sullivan-precedent",
    },
    {
      number: "3.0",
      title: "Caremark Duties: Cybersecurity as a Mission-Critical Risk",
      id: "caremark-cyber",
    },
    {
      number: "4.0",
      title: "SEC Disclosure Obligations: Reasonable Investigation Standards",
      id: "sec-investigation",
    },
    {
      number: "5.0",
      title: "SolarWinds Analysis: The Risk of Material Misstatement",
      id: "solarwinds-analysis",
    },
    {
      number: "6.0",
      title: "Information Architecture: Beyond Curated Dashboards",
      id: "info-architecture",
    },
    {
      number: "7.0",
      title: "The Evidence Framework: Verifiable Governance",
      id: "evidence-framework",
    },
    { number: "8.0", title: "Implementing Cryptographic Fiduciary Proofs", id: "crypto-fiduciary" },
    {
      number: "9.0",
      title: "Governance Integration: The Defensible Executive Office",
      id: "governance-integration",
    },
    {
      number: "10.0",
      title: "Analytical Conclusion: The Shift to Empirical Oversight",
      id: "analytical-conclusion",
    },
  ];

  const citations = [
    {
      title: "SEC v. SolarWinds Corp. and Timothy G. Brown (S.D.N.Y. 2023)",
      url: "https://www.sec.gov/litigation/litrelease/lr-25881",
      description:
        "Landmark SEC enforcement action charging both a corporation and its CISO with fraud for misleading investors about cybersecurity risks.",
    },
    {
      title:
        "In re Caremark International Inc. Derivative Litigation, 698 A.2d 959 (Del. Ch. 1996)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description:
        "The foundational case establishing the duty of directors to ensure that corporate reporting systems exist and are monitored.",
    },
    {
      title: "United States v. Joseph Sullivan (N.D. Cal. 2023)",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-security-officer-uber-sentenced-three-years-probation-condoning-hush-money",
      description:
        "Criminal conviction of a CISO for obstruction of justice and misprision of a felony related to a data breach cover-up.",
    },
    {
      title: "Marchand v. Barnhill, 212 A.3d 805 (Del. 2019)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=supreme%20court",
      description:
        "Delaware Supreme Court decision clarifying that boards must monitor mission-critical risks, of which cybersecurity is now primary.",
    },
    {
      title:
        "SEC Final Rule: Cybersecurity Risk Management, Strategy, Governance, and Incident Disclosure",
      url: "https://www.sec.gov/rules/2023/07/cybersecurity-risk-management-strategy-governance-and-incident-disclosure",
      description:
        "New SEC mandates for material incident disclosure (4-day rule) and periodic reporting of governance practices.",
    },
    {
      title:
        "Delaware Court of Chancery: In re McDonald's Corp. Stockholder Derivative Litigation (2023)",
      url: "https://courts.delaware.gov/opinions/List.aspx?ag=court%20of%20chancery",
      description:
        "Clarification that corporate officers, not just directors, owe a fiduciary duty of oversight.",
    },
  ];

  const sections = [
    {
      id: "fiduciary-evolution",
      number: "1.0",
      title: "Evolution of the Fiduciary Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The historical interpretation of the 'Corporate Shield' has undergone a significant
            transformation within the last five years. Executive governance, particularly regarding
            digital assets and cybersecurity, is no longer evaluated through the lens of passive
            delegation. The standard of 'plausible deniability'—once a common, albeit unofficial,
            defensive strategy—has been structurally dismantled by regulatory enforcement and
            judicial reclassification.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Scale className="h-5 w-5 text-teal-500" /> The Jurisprudential Shift
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "In a modern regulatory environment, the absence of knowledge is not a defense; it
                is a primary indicator of a systemic failure in the duty of inquiry."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Contemporary legal standards, led by the US Securities and Exchange Commission (SEC) and
            the Delaware Court of Chancery, now emphasize the 'Informed Oversight' model. This model
            posits that executives, particularly those in the C-suite, have an affirmative
            obligation to implement and monitor reporting systems that provide accurate, timely, and
            material information regarding mission-critical risks. The shift from 'reasonable
            effort' to 'empirical verification' represents the most significant change in executive
            liability since the Sarbanes-Oxley Act of 2002.
          </p>
          <div className="space-y-6">
            <h4 className="font-bold text-gray-900 dark:text-white">
              The Technicalization of Negligence
            </h4>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Legal negligence in the executive suite is increasingly defined by the failure to
              leverage available technological safeguards. In a landscape where cryptographic proof
              and real-time monitoring are viable, the continued reliance on manual, sampled, or
              anecdotal reporting is being reclassified as 'gross negligence.' This reclassification
              is predicated on the 'Reasonable Executive' standard: if a technological solution
              exists to provide certainty, the decision to remain in a state of uncertainty is
              viewed as a deliberate breach of fiduciary duty.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "sullivan-precedent",
      number: "2.0",
      title: "The 'Sullivan' Precedent: Executive Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The criminal prosecution and conviction of Joseph Sullivan, the former Chief Security
            Officer of Uber, established a clear boundary for individual accountability. The case
            focused not on the technical occurrence of a breach, but on the subsequent governance
            decisions—specifically the use of a bug-bounty program to facilitate a non-disclosure
            agreement (NDA) regarding a material security event.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Gavel className="h-5 w-5 text-blue-500" /> Administrative vs. Criminal Liability
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The Sullivan conviction demonstrates that when an executive's internal narrative
              intentionally diverges from the regulatory reality, they transition from
              administrative negligence to criminal liability.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This precedent has profound implications for C-suite communication. Executives are now
            legally incentivized to ensure that internal reporting systems are tamper-evident. If
            the 'record of truth' within an organization is subject to manual curation or executive
            filtering, the individual responsible for that curation faces significant personal
            exposure during a regulatory investigation.
          </p>
        </div>
      ),
    },
    {
      id: "caremark-cyber",
      number: "3.0",
      title: "Caremark Duties: Cybersecurity as a Mission-Critical Risk",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 'Caremark' standard, established by the Delaware Court of Chancery, requires
            directors and officers to ensure that corporate reporting systems exist and are
            monitored. Recent decisions, including *Marchand v. Barnhill* and *In re McDonald's
            Corp.*, have clarified that these duties are most rigorous when applied to
            'mission-critical' risks.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-teal-500" /> Systemic Oversight Failure
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  A failure to implement any reporting system or a sustained failure to monitor such
                  a system constitutes a breach of the duty of loyalty.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Scale className="h-4 w-4 text-teal-500" /> The Duty of Loyalty
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Delaware law now explicitly extends these oversight obligations to corporate
                  officers, not just the board of directors.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For the C-suite, this means that the mere existence of a security team is insufficient.
            Fulfilling the Caremark duty requires proof of a functional, monitored reporting
            architecture that escalates material risks to the highest levels of the organization
            without administrative friction.
          </p>
        </div>
      ),
    },
    {
      id: "sec-investigation",
      number: "4.0",
      title: "SEC Disclosure Obligations: Reasonable Investigation Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's 2023 rules regarding cybersecurity incident disclosure and risk management
            have codified the 'Reasonable Investigation' standard. Executives signing periodic
            reports must certify that their disclosures are based on a process designed to ensure
            that material information is made known to them.
          </p>
          <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
            <h4 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The Disclosure Gap</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Regulatory scrutiny now focuses on the 'delta' between internal risk assessments and
              external disclosures. If internal communication systems (e.g., Slack, email) reveal
              known material risks that are omitted from public filings, the executive is liable for
              securities fraud.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The implementation of 'Disclosure Controls and Procedures' (DCP) is no longer a purely
            administrative task. It requires a technical architecture that anchors the internal
            state of security to the external narrative of compliance.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-analysis",
      number: "5.0",
      title: "SolarWinds Analysis: The Risk of Material Misstatement",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's case against SolarWinds and its CISO, Timothy Brown, serves as a masterclass
            in the risks of material misstatement. The SEC alleged that the company's public
            disclosures—which described security risks in general, hypothetical terms—were
            materially misleading because the company was aware of specific, non-hypothetical
            vulnerabilities.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-teal-500" /> Analytical Takeaways
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Hypothetical vs. Actual:</strong> Risks must be disclosed as actual
                    events once they are known, not as hypothetical possibilities.
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Internal Consistency:</strong> Public statements must match internal
                    engineering records and security assessments.
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <span>Individual Exposure:</span> CISOs are increasingly viewed as corporate
                    officers with primary disclosure responsibility.
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "info-architecture",
      number: "6.0",
      title: "Information Architecture: Beyond Curated Dashboards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The primary failure point in executive oversight is the 'Curated Dashboard.' In most
            organizations, security data is filtered through multiple layers of management before
            reaching the C-suite. This curation process, while intended to improve efficiency, often
            results in a 'sanitized' view of risk that omits material indicators of failure.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <Search className="h-5 w-5" /> The Visibility Deficit
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              When an executive relies on a curated report, they are effectively delegating their
              fiduciary judgment to the curator of that report. In a legal context, this delegation
              is a liability.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution is an 'Uncurated Truth Layer'—a technical architecture that provides the
            executive with a direct, immutable feed from the systems being governed. This bypasses
            the 'human filter' and provides the mathematical proof required for defensible
            oversight.
          </p>
        </div>
      ),
    },
    {
      id: "evidence-framework",
      number: "7.0",
      title: "The Evidence Framework: Verifiable Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Verifiable governance is built on three pillars: temporality, integrity, and population.
            Traditional GRC (Governance, Risk, and Compliance) systems fail on all three. They are
            point-in-time, subject to modification, and based on sampled data.
          </p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Temporality
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Proof that a control was operating effectively at the exact moment a risk was
                    identified.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Integrity
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Cryptographic anchoring to ensure the evidence record cannot be altered or
                    deleted after the fact.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-4">
                  <h6 className="font-bold text-sm mb-1 text-gray-900 dark:text-white">
                    Population
                  </h6>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    A shift from checking '25 samples' to verifying 100% of the relevant technical
                    population.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "crypto-fiduciary",
      number: "8.0",
      title: "Implementing Cryptographic Fiduciary Proofs",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The highest level of executive protection is achieved through 'Cryptographic Fiduciary
            Proofs.' By anchoring control health and executive attestations to a public, immutable
            ledger (e.g., Bitcoin via the Halogate Mesh), the C-suite creates a permanent,
            third-party-verifiable record of their due diligence.
          </p>
          <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-lg border border-indigo-500/20">
            <h5 className="text-indigo-900 dark:text-indigo-400 font-bold mb-2">
              The 'Truth Layer' Advantage
            </h5>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              In a deposition, an executive who can point to a cryptographically anchored record of
              their oversight activities has a definitive defense. They aren't asking the court to
              'trust' their memory; they are presenting mathematical proof of their actions.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "governance-integration",
      number: "9.0",
      title: "Governance Integration: The Defensible Executive Office",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Integrating these proofs into the executive workflow requires a shift in how the Office
            of the CEO/CISO operates. Compliance is no longer an annual event; it is a continuous,
            automated stream of evidence that informs every strategic decision. This integration
            provides the foundation for 'Defensible Governance,' where the leadership team is
            protected by the same technical excellence that protects the company's data.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-teal-500/5 border border-teal-500/20">
              <h5 className="font-bold text-sm mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                <Target className="h-4 w-4 text-teal-500" /> Strategic Alignment
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Aligning security evidence with business objectives to ensure that risk is managed,
                not just reported.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-teal-500/5 border border-teal-500/20">
              <h5 className="font-bold text-sm mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-500" /> Personal Protection
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Building an immutable personal record of due diligence that remains with the
                executive regardless of their tenure at the firm.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "analytical-conclusion",
      number: "10.0",
      title: "Analytical Conclusion: The Shift to Empirical Oversight",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of 'soft' governance is ending. The intersection of SEC enforcement, Delaware
            corporate law, and advanced cryptographic tools has created a new reality for the
            C-suite. In this reality, the only defensible position is one built on empirical
            evidence.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Executives must lead the transition from 'Trust-Based' to 'Truth-Based' oversight. This
            transition does not just protect the organization from a breach; it protects the
            leadership team from the legal and professional fallout that follows. By adopting the
            'Truth Layer,' the C-suite ensures that their fiduciary obligations are met with the
            same rigor and precision that they apply to the company's financial success.
          </p>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Executive Governance: Fiduciary Obligations in the Era of SEC Cybersecurity Enforcement"
      tagline="Moving from Plausible Deniability to Empirical Oversight"
      readTime="25 min read"
      publishedDate="March 2026"
      abstract="A comprehensive analysis of the evolving legal landscape for C-suite executives, focusing on the dismantling of the 'plausible deniability' defense and the rise of 'Informed Oversight' as the new standard for fiduciary duty. The paper explores the impact of SEC v. SolarWinds, the Sullivan precedent, and the expansion of Caremark duties to corporate officers, proposing a new information architecture built on cryptographic proof and uncurated truth."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on an analysis of recent SEC enforcement actions, Delaware Court of Chancery opinions (2019–2024), and the technical requirements of the SEC's 2023 Cybersecurity Risk Management rules."
      ctaDemo={{
        title: "Build Your Fiduciary Proof Record",
        description:
          "See how Halogate anchors your executive oversight to the Bitcoin blockchain for immutable defensibility.",
        url: "/request-demo",
        buttonText: "Schedule Governance Briefing",
      }}
      ctaSecondary={{
        text: "Read SEC Rule 10b-5 Analysis",
        url: "/insights/sec-investigation",
      }}
    />
  );
}
