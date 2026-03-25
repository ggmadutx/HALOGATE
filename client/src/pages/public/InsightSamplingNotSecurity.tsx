import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  FileWarning,
  Gavel,
  Layers,
  Lock,
  PieChart,
  Scale,
  Search,
  Shield,
  Target,
  Zap,
} from "lucide-react"

export default function InsightSamplingNotSecurity() {
  useEffect(() => {
    const title = "Sampling is Not Security: Why Checking 10/10,000 Fails | Halogate Research";
    const description = "SOC 2 sampling methodology gives you a 0.1% view of your control environment. Courts look at the other 99.9%. Learn why 100% testing is the new standard.";
    const url = "https://halogate.io/insights/sampling-not-security";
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
    { number: "1.0", title: "The Sampling Illusion", id: "sampling-illusion" },
    { number: "2.0", title: "The Lie: Statistical-as-Certain", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The Math of Failure", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The 'Tested-but-Insecure' Trap", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: 100% Continuous Testing", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Total Population Visibility", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Proving the Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Analysis of the financial impact of data breaches and the role of security AI and automation in reducing costs.",
    },
    {
      title: "AICPA Statement on Auditing Standards (SAS) No. 122: Audit Sampling",
      url: "https://us.aicpa.org/content/dam/aicpa/research/standards/auditattest/downloadabledocuments/au-c-00530.pdf",
      description: "The official auditing standard for sampling, which focuses on statistical relevance rather than individual control execution.",
    },
    {
      title: "FTC Enforcement Action: Global Data Systems (2024)",
      url: "https://www.ftc.gov/news-events/news/press-releases/2024/01/ftc-action-against-global-data-systems",
      description: "A case emphasizing the need for 'continuous monitoring' rather than point-in-time assessments.",
    },
    {
      title: "NIST SP 800-115: Technical Guide to Information Security Testing and Assessment",
      url: "https://csrc.nist.gov/pubs/sp/800/115/final",
      description: "Comprehensive guide for organizations on how to design and conduct technical security testing.",
    },
    {
      title: "The SEC's Cybersecurity Disclosure Rule (2023)",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description: "Requirement for timely disclosure of material cybersecurity incidents and regular reporting on risk management.",
    },
    {
       title: "Capital One 2019 Breach: The Sampling Gap",
       url: "https://www.justice.gov/usao-wdwa/pr/former-technology-company-employee-convicted-wire-fraud-and-computer-intrusions",
       description: "A breach caused by a misconfiguration that existed despite various compliance certifications.",
    },
  ];

  const sections = [
    {
      id: "sampling-illusion",
      number: "1.0",
      title: "The Sampling Illusion: Why Checking 10/10,000 Fails",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "SOC 2 sampling methodology gives you a 0.1% view of your control environment. Courts and regulators look at the other 99.9%. Statisitical probability is not a defense against a specific technical failure."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The foundational methodology of modern auditing—statistical sampling—was designed for manual processes and paper records. It was a 20th-century solution for a world where humans manually signed payroll checks. In today's hyper-scaled, automated environments, where cloud infrastructures perform thousands of actions per second, the concept of checking 25 samples for a year of operations is not just outdated—it is mathematically irrelevant.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When an auditor "samples" your environment, they are creating a "sampling illusion." This illusion suggests that if the sample is correct, the population is likely correct. This works for systemic patterns, but cybersecurity is a game of outliers. An attacker only needs to find the one misconfigured account, the one unpatched server, or the one forgotten S3 bucket that wasn't in the auditor's sample. A "Clean Report" provides no defense against an attacker who finds the 26th sample.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: The 'Statistical-as-Certain' Fallacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliance industry has promoted a dangerous lie: that statistical confidence equals security certainty. This "statistical-as-certain" fallacy relies on the belief that a control is effective because a sample passed. But in an automated environment, <strong>a single misconfigured script can affect 10,000 items simultaneously</strong>—and those items might not be in the auditor's sample.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            We must stop confusing "being documented" with "being secure." A spreadsheet is a narrative, not a proof. In a world where attackers operate at machine speed, relying on a manual narrative is like bringing a quill to a cyberwar.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-teal-500" /> Math of Misses
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    If you have 10,000 access events and an auditor samples 25, there is a 99.75% chance that any specific event (including the one that led to a breach) was never looked at.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-teal-500" /> Transient Failure Gap
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    A control can fail for two hours on a Tuesday and then be 'fixed' by an automated script. Sampling rarely catches these transient failures.
                  </p>
                </CardContent>
              </Card>
          </div>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: The Math of Failure in Modern Auditing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of sampling failure is clear in the post-mortem analysis of major breaches. According to the <strong>IBM Cost of a Data Breach Report 2024</strong>, the average time to identify a breach is 204 days. This indicates that most breaches occur in the "blind spot" of the auditor's sample. 
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> Case Study: The Capital One Gap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                In 2019, Capital One suffered a breach of 100 million customer records. The cause was a misconfigured web application firewall (WAF) on a single server. Capital One had numerous compliance certifications, yet that specific misconfiguration existed despite the audits. The audit methodology looked at 'policies' and 'samples,' but it never looked at the specific firewall rule that mattered.
              </p>
              <p className="text-xs text-gray-500 mt-2">Source: <a href="https://www.justice.gov/usao-wdwa/pr/former-technology-company-employee-convicted-wire-fraud-and-computer-intrusions" target="_blank" className="underline">US DOJ / Court Records</a></p>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Why Sampling Fails Cyber Risk</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "Scale Disconnect", description: "Audit: Checked 25 samples. Reality: 5,000,000 daily authentication events go unverified.", icon: Database },
                { label: "Selection Bias", description: "Audit: Samples chosen by the audited entity. Reality: The riskiest assets are often hidden from the sample.", icon: Search },
                { label: "Math vs. Malice", description: "Audit: Statistical probability of success. Reality: Attackers focus on the specific 1/10,000 failure.", icon: Target },
                { label: "No Verification of State", description: "Audit: Confirms that a process exists. Reality: Does not verify that the process worked on 100% of the population.", icon: Shield },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                  <item.icon className="h-5 w-5 text-teal-500 shrink-0" />
                  <div>
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{item.label}</div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The data is clear: manual GRC is not just slow; it is structurally incapable of maintaining the integrity required for modern governance. The cost of an Excel error is no longer just a line item; it's an existential threat.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The 'Tested-but-Insecure' Trap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the court of public opinion and the court of law, a "Clean Report" is not a defense against negligence. Regulators are increasingly identify "sampling-based compliance" as insufficient. Under frameworks like <strong>DORA</strong> and <strong>MiCA</strong>, there is an expectation of "ongoing monitoring" and "regular testing." A static audit report that checks 25 samples does not meet the legal threshold for "appropriate technical and organisational measures."
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> Regulatory Reality Check
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The SEC's 2023 action against SolarWinds established that 'management' is responsible for the internal control environment. If a breach occurs in the 99% of your environment that was never tested, you cannot blame the auditor's sample. The liability remains yours.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            When a regulator assesses a fine after a breach, they don't care that you passed an audit last year. They care about the state of the control *at the moment of the breach*. If that control was in the 9,975 items the auditor never looked at, your "Clean Report" is effectively a liability confession—proving that you were aware of the requirement but failed to implement it effectively for the whole population.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: 100% Continuous Testing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the sampling problem is the move from <strong>Statistical Probability</strong> to <strong>Cryptographic Proof</strong>. We propose a move from "Checking 25" to "Verifying All." This framework replaces trust with mathematical proof across the entire control population.
          </p>
          <div className="space-y-4">
            {[
              { title: "Event-Driven Validation", content: "Implement sensors that validate every control execution at the moment it occurs. If an access check happens, verify it against the policy in real-time.", icon: Zap },
              { title: "Merkle Tree Populations", content: "Group 100% of your control results into cryptographic Merkle trees. Anchor the root to an immutable public ledger, creating a tamper-evident record of the entire population.", icon: Layers },
              { title: "Continuous Population Proofs", content: "Use zero-knowledge proofs (ZKP) to prove to an auditor that 100% of the population passed, without granting them access to the raw data of individual events.", icon: Shield },
              { title: "Exception-Only Auditing", content: "Move from 'searching for mistakes' to 'reviewing exceptions.' If 100% of your controls are verified, the auditor can focus on the anomalies, not the baseline.", icon: Search },
            ].map((pillar, idx) => (
              <div key={idx} className="p-5 rounded-lg border border-teal-500/20 bg-white dark:bg-white/5">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <pillar.icon className="h-5 w-5 text-teal-500" /> {pillar.title}
                </h5>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{pillar.content}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By shifting from a sampling-based model to a continuous testing one, organizations can move from "point-in-time" audits to "continuous verification." This doesn't just reduce the cost of compliance; it fundamentally changes the nature of the defense. You no longer have to ask an auditor to trust your sample; you invite them to verify your population.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Total Population Visibility",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Moving away from sampling is an architectural journey. We recommend a phased approach to achieving 100% population verification.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { phase: "Population Inventory", action: "Identify every control currently verified via sampling. Map the true population size (e.g., number of monthly logins or config changes)." },
              { phase: "Sensor-Based Verification", action: "Replace manual evidence collection with direct API-driven sensors. Move from human screenshots to machine-generated truth for 100% of events." },
              { phase: "Immutable Truth Layer", action: "Anchor 100% of control results to a cryptographic ledger. This creates your 'Truth Layer' that stands up to regulatory scrutiny better than any sample." },
              { phase: "Continuous Visibility", action: "Integrate your 100% verification alerts directly into your security operations workflow. Treat a control failure with the same urgency as a malware alert." },
            ].map((p, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">{idx + 1}</div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{p.phase}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{p.action}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition takes weeks, not years. The goal is to reach a state where the compliance team is no longer a 'data entry department' but a 'risk management function.'
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Proving the Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Sampling was a 20th-century necessity. It is a 21st-century liability. Continuing to manage your regulatory survival based on a 0.1% view of your environment is a choice to remain in the dark, hoping that the attacker doesn't find the 99.9% that your auditor never looked at.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard of care has evolved. Regulators, insurers, and boards now demand a level of verification that only automated, continuous 100% testing can provide. It is time to move beyond sampling. It is time to replace trust with proof.
          </p>
          
          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Move Beyond Sampling</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate replaces statistical sampling with 100% population verification. Protect your career and your enterprise with the power of cryptographic proof.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2" data-testid="button-request-demo">
                  Request Demo <ArrowRight className="h-4 w-4" />
                </a>
                <a href="/verify-hash" className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2" data-testid="button-verify-hash">
                  Verify Proof <CheckCircle2 className="h-4 w-4" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Sampling is Not Security: Why 'Checking 10 Out of 10,000' Doesn't Stand Up in Court"
      subtitle="SOC 2 sampling methodology gives you a 0.1% view of your control environment. Courts look at the other 99.9%."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      category="GRC FALLACY"
      badgeText="Tier 1 Research"
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
