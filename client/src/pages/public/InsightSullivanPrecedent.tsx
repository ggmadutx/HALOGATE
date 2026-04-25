import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  FileText,
  Gavel,
  History,
  Key,
  Landmark,
  Lock,
  Network,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
export default function InsightSullivanPrecedent() {
  useEffect(() => {
    const title = "US v. Sullivan: The Legal Framework for Individual CISO Accountability";
    const description =
      "A detailed analysis of the Sullivan precedent, the 'willful blindness' doctrine, and the evolving landscape of individual liability for cybersecurity executives under federal law.";
    const url = "https://halogate.io/insights/sullivan-precedent";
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
      title: "US v. Sullivan: Legal Analysis of the Verdict",
      id: "sullivan-analysis",
    },
    {
      number: "2.0",
      title: "The 'Willful Blindness' Doctrine in Cybersecurity",
      id: "willful-blindness",
    },
    {
      number: "3.0",
      title: "SEC Disclosure Obligations for Material Breaches",
      id: "sec-disclosure",
    },
    {
      number: "4.0",
      title: "Individual Accountability in Securities Law",
      id: "individual-accountability",
    },
    {
      number: "5.0",
      title: "Misprision of a Felony and Obstruction of Justice",
      id: "legal-charges",
    },
    {
      number: "6.0",
      title: "The SEC v. SolarWinds Impact on Executive Liability",
      id: "solarwinds-impact",
    },
    { number: "7.0", title: "Institutional Evidence Frameworks", id: "evidence-frameworks" },
    { number: "8.0", title: "Bridging the Reporting and Reality Gap", id: "reporting-gap" },
    {
      number: "9.0",
      title: "Compliance Architecture for Personal Defensibility",
      id: "compliance-architecture",
    },
    { number: "10.0", title: "The Future of CISO Fiduciary Obligations", id: "future-obligations" },
  ];

  const citations = [
    {
      title: "United States v. Sullivan - DOJ Press Release",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-security-officer-uber-convicted-covering-data-breach-involving-millions",
      description: "Federal criminal prosecution of Uber CISO Joe Sullivan",
    },
    {
      title: "SEC Charges SolarWinds and CISO with Fraud (October 2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "First SEC charges against a CISO for cybersecurity disclosures",
    },
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Average breach detection time: 204 days, containment: 73",
    },
    {
      title: "IETF RFC 3161: Time-Stamp Protocol (TSP)",
      url: "https://datatracker.ietf.org/doc/html/rfc3161",
      description: "Technical standard for trusted timestamping services",
    },
    {
      title: "FTC Consent Decrees Database",
      url: "https://www.ftc.gov/enforcement/cases-proceedings",
      description: "Companies currently under FTC privacy/security orders",
    },
    {
      title: "HHS Breach Portal (HIPAA 'Wall of Shame')",
      url: "https://ocrportal.hhs.gov/ocr/breach/breach_report.jsf",
      description: "652 healthcare breaches reported in 2024",
    },
    {
      title: "Coalition Cyber Insurance Claims Report",
      url: "https://www.coalitioninc.com/cyber-insurance-claims-data",
      description: "D&O coverage analysis and legal defense cost data",
    },
    {
      title: "United States v. Jewell, 532 F.2d 697 (9th Cir. 1976)",
      url: "https://law.justia.com/cases/federal/appellate-courts/F2/532/697/396739/",
      description: "Legal precedent establishing the 'willful blindness' doctrine",
    },
    {
      title: "eIDAS Regulation (EU) 910/2014",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32014R0910",
      description: "European framework for electronic signatures and trust services",
    },
    {
      title: "SEC Enforcement Actions Database",
      url: "https://www.sec.gov/litigation/litreleases.shtml",
      description: "Major cybersecurity enforcement actions (2020-2024)",
    },
  ];

  const sections = [
    {
      id: "sullivan-analysis",
      number: "1.0",
      title: "US v. Sullivan: Legal Analysis of the Verdict",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The October 2022 conviction of Joseph Sullivan, former Chief Security Officer (CSO) of
            Uber, represented a landmark shift in the application of federal criminal law to
            corporate cybersecurity. Sullivan was found guilty of obstruction of justice and
            misprision of a felony—charges that originated not from the occurrence of a significant
            data breach in 2016, but from the specific governance decisions made in its immediate
            aftermath.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-teal-500" /> Administrative Governance as Obstruction
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                The case established that internal administrative procedures—such as the
                mischaracterization of a breach ransom as a 'bug bounty' payment—can constitute
                criminal concealment under federal law.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Legal analysis of the Sullivan verdict suggests that the court emphasized the divergence
            between 'corporate intent' and 'regulatory reality.' By utilizing a bug-bounty program
            to facilitate non-disclosure agreements with threat actors, the governance mechanism was
            reinterpreted by prosecutors as an instrument for concealing a felony (misprision) and
            impeding a federal investigation (obstruction).
          </p>
        </div>
      ),
    },
    {
      id: "willful-blindness",
      number: "2.0",
      title: "The 'Willful Blindness' Doctrine in Cybersecurity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A critical component of the Sullivan prosecution was the application of the 'willful
            blindness' doctrine. Originating from *United States v. Jewell*, this doctrine posits
            that a defendant's knowledge of a fact can be inferred if they deliberately avoid
            learning about it. In a cybersecurity context, this means that a CISO cannot claim 'lack
            of knowledge' if they fail to implement reasonable reporting systems that would have
            alerted them to a material breach.
          </p>
          <div className="bg-gray-100 dark:bg-gray-800/50 p-6 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-500" /> Legal standard: US v. Jewell (1976)
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The doctrine requires proof that: (1) the defendant subjectively believed there was a
              high probability that a fact exists, and (2) the defendant took deliberate actions to
              avoid learning of that fact.
            </p>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For cybersecurity executives, this doctrine effectively dismantles the 'I didn't know'
            defense. If the governance architecture is designed to prioritize curated reports over
            raw system truth, the CISO may be viewed as 'willfully blind' to the actual state of the
            control environment.
          </p>
        </div>
      ),
    },
    {
      id: "sec-disclosure",
      number: "3.0",
      title: "SEC Disclosure Obligations for Material Breaches",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SEC's 2023 Cybersecurity Risk Management rules have introduced rigorous requirements
            for the disclosure of material incidents. Public companies are now obligated to disclose
            material breaches within four business days of determining materiality. This timeline
            leaves little margin for administrative friction or internal narrative management.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-teal-500" /> The 4-Day Mandate
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  The requirement for timely disclosure necessitates an automated, real-time
                  mechanism for assessing and escalating material security events.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-500" /> Governance Disclosure
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Companies must now report annually on the board's oversight of cybersecurity risks
                  and management's role in assessing those risks.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Failure to comply with these disclosure obligations can result in charges of securities
            fraud. The SEC's focus has shifted from the breach itself to the *integrity of the
            disclosure process*, placing individual executives at the center of the regulatory
            target.
          </p>
        </div>
      ),
    },
    {
      id: "individual-accountability",
      number: "4.0",
      title: "Individual Accountability in Securities Law",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Historically, corporate entities have served as a buffer for individual executive
            liability. However, current SEC enforcement strategies explicitly target individuals who
            oversee 'mission-critical' functions. In the context of cybersecurity, the CISO is now
            viewed as a fiduciary with personal responsibility for the accuracy of internal control
            representations.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-lg border border-amber-500/20">
            <h4 className="text-amber-900 dark:text-amber-400 font-bold mb-2 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" /> The Fiduciary Realignment
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              The legal classification of cybersecurity as a 'mission-critical' risk elevates the
              standard of care for CISOs, aligning their responsibilities with those of CFOs
              regarding financial reporting.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "legal-charges",
      number: "5.0",
      title: "Misprision of a Felony and Obstruction of Justice",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The specific charges in the Sullivan case—18 U.S.C. § 4 (Misprision of a Felony) and 18
            U.S.C. § 1505 (Obstruction of Justice)—highlight the risk of 'omission as a crime.'
            Misprision occurs when an individual has knowledge of the actual commission of a felony,
            fails to report it to authorities, and takes affirmative steps to conceal the crime.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In Sullivan's case, the concealment was tied to the mischaracterization of the hacker
            payment. For future cases, any administrative decision that obscures the 'materiality'
            or 'nature' of a breach could theoretically trigger these same federal charges. The
            'willful intent' to conceal is often inferred from the absence of a transparent,
            verifiable reporting record.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-impact",
      number: "6.0",
      title: "The SEC v. SolarWinds Impact on Executive Liability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The October 2023 SEC enforcement action against SolarWinds and its CISO, Timothy Brown,
            reinforced the Sullivan precedent by applying it to civil securities fraud. The SEC
            alleged that Brown knew of specific, material vulnerabilities but failed to disclose
            them, instead using generalized, hypothetical risk disclosures in public filings.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-teal-500" /> SEC Enforcement Patterns
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Fraud charges:</strong> SEC is charging individuals with fraud for
                    'knowingly' making false or misleading statements about security.
                  </span>
                </li>
                <li className="flex gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Internal Controls:</strong> Charges are based on the failure to maintain
                    'reasonable' internal control reporting systems.
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "evidence-frameworks",
      number: "7.0",
      title: "Institutional Evidence Frameworks",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To survive a Sullivan-style investigation, an executive must move from 'trust-based'
            reporting to an 'institutional evidence framework.' This framework prioritizes
            contemporaneous, uncurated data over periodic, human-summarized reports. The goal is to
            create a 'Truth Record' that is independent of the executive's memory or the
            organization's political narrative.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Contemporaneous Logging
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Evidence must be recorded at the exact moment a control is executed, preventing
                  retrospective curation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                  Independent Anchoring
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Evidence records should be anchored to an immutable, third-party ledger to ensure
                  integrity.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "reporting-gap",
      number: "8.0",
      title: "Bridging the Reporting and Reality Gap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 'Sullivan gap' is the discrepancy between what the CISO reports to the
            board/regulators and what the security systems actually show. In Sullivan's case, the
            gap was bridged by intent; in future cases, it may be bridged by simple negligence.
            Bridging this gap requires a technical architecture that provides the executive with the
            same raw data that an attacker sees.
          </p>
          <div className="bg-teal-50 dark:bg-teal-900/10 p-6 rounded-lg border border-teal-500/20">
            <h4 className="text-teal-900 dark:text-teal-400 font-bold mb-2">The Uncurated Truth</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              The move to 'Truth-Based' reporting involves direct, real-time feeds from security
              controls into the governance portal, bypassing manual summary layers that can
              introduce 'willful blindness' or 'administrative sanitation.'
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "compliance-architecture",
      number: "9.0",
      title: "Compliance Architecture for Personal Defensibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Defensibility is a technical requirement, not a legal hope. Executives should implement
            a 'Personal Defensibility Mesh'—a cryptographically anchored record of their due
            diligence, the questions they asked, and the evidence they were presented. This record
            must persist independently of the company's servers to ensure that the executive has a
            defensible record of their fiduciary actions in the event of an investigation.
          </p>
        </div>
      ),
    },
    {
      id: "future-obligations",
      number: "10.0",
      title: "The Future of CISO Fiduciary Obligations",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Sullivan precedent has fundamentally rewired the CISO's role. It is no longer a
            technical position with administrative oversight; it is a high-stakes fiduciary role
            with personal legal exposure. The 'Sullivan Era' demands a new standard of care: one
            built on uncurated truth, mathematical proof, and an immutable record of diligence. For
            the modern CISO, the compliance stack is not just a security tool—it is a legal
            lifeline.
          </p>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="US v. Sullivan: The Legal Framework for Individual CISO Accountability"
      tagline="Navigating the 'Willful Blindness' Doctrine in the Era of SEC Enforcement"
      readTime="30 min read"
      publishedDate="March 2026"
      abstract="An analytical deep-dive into the legal precedent established by US v. Sullivan, examining the reclassification of cybersecurity governance from administrative oversight to criminal liability. This paper analyzes the 'willful blindness' doctrine, misprision of a felony, and obstruction of justice charges in a corporate context, proposing a new evidence framework for individual executive defensibility."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research synthesizes federal case law (US v. Sullivan, US v. Jewell), SEC enforcement releases (2020–2024), and technical standards for cryptographic evidence (RFC 3161) to define the modern standard of care for security executives."
      ctaDemo={{
        title: "Protect Your Executive Standing",
        description:
          "See how Halogate's 'Personal Defensibility Mesh' creates an immutable record of your C-suite due diligence.",
        url: "/request-demo",
        buttonText: "Request Defensibility Briefing",
      }}
      ctaSecondary={{
        text: "Read SolarWinds SEC Impact Analysis",
        url: "/insights/solarwinds-impact",
      }}
    />
  );
}
