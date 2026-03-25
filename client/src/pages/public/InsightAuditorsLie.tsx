import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  Gavel,
  History,
  Layers,
  Lock,
  Scale,
  Search,
  SearchIcon,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react"

export default function InsightAuditorsLie() {
  useEffect(() => {
    const title = "The Auditor's Lie: Why Auditors Don't Care If You're Secure — Only If You're Documented";
    const description = "Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. Discover the gap between audit reports and cryptographic truth.";
    const url = "https://halogate.io/insights/auditors-lie";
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
    { number: "1.0", title: "The Evidence Collection Theater", id: "evidence-theater" },
    { number: "2.0", title: "The Lie: Audit Reports as Security Guarantees", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Audit Failures and Real-World Breaches", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Management Responsibility Gap", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: The Cryptographic Evidence Standard", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Continuous Verification", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Proving the Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "AICPA SOC 2 Trust Services Criteria (2017)",
      url: "https://www.aicpa-cima.com/resources/article/soc-2-trust-services-criteria-and-guidance",
      description: "The official framework for SOC 2 audits, emphasizing management's responsibility for control design.",
    },
    {
      title: "SEC Charges SolarWinds and its CISO (2023)",
      url: "https://www.sec.gov/news/press-release/2023-227",
      description: "Case where a clean audit report did not shield management from liability for misrepresented controls.",
    },
    {
      title: "FTC Enforcement Action: Equifax (2019)",
      url: "https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach",
      description: "Equifax's failure to patch a known vulnerability despite annual audit cycles.",
    },
    {
      title: "ISO/IEC 27001:2022 Auditing Standards",
      url: "https://www.iso.org/standard/27001",
      description: "Standards for auditing information security management systems.",
    },
    {
      title: "Uber CISO Joe Sullivan Conviction (2022)",
      url: "https://www.justice.gov/usao-ndca/pr/former-chief-information-security-officer-uber-convicted-federal-jury-obstruction",
      description: "The legal precedent for CISO liability regarding breach concealment and misrepresented audit responses.",
    },
  ];

  const sections = [
    {
      id: "evidence-theater",
      number: "1.0",
      title: "The Evidence Collection Theater: Performative Compliance",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "An audit report is a certificate of process, not a guarantee of outcome. Your SOC 2 is a receipt, not a shield."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a traditional audit, thousands of hours are spent on what we call "evidence collection theater." This process is largely performative. Organizations scramble to produce screenshots, PDFs, and export logs that prove a control was active at a specific point in time. The auditor, often a junior associate with limited technical depth, reviews these manual artifacts and check a box.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This ritual creates a massive "compliance overhead" while doing almost nothing to improve actual security. The goal of the theater is to provide the auditor with enough documentation to satisfy their professional standards for an "opinion." It is not to verify that the organization is actually protected from a breach. When the curtains close and the report is signed, the organization is "compliant" on paper, but often functionally insecure in reality.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Why Auditors Don't Care If You're Secure",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliance industry thrives on a fundamental misunderstanding of the auditor's role. Organizations treat SOC 2, ISO 27001, and SOX reports as proof of security, while auditors view them as professional opinions on documentation and process. The auditor is not an investigator; they are a professional witness to the narrative management provides.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The core lie is that "Passing an audit equals Being secure." An auditor is paid to verify that your documentation matches your stated policies. If your policy is weak, but you document your adherence to that weak policy perfectly, you will receive a "clean" audit report. The auditor has no professional or legal obligation to tell you that your architecture is flawed, only that it is documented.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Search className="h-5 w-5 text-teal-500" /> Sampling Failure
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Auditors typically sample 25-40 items out of a population of thousands. If the 25 are correct, the entire population is deemed "compliant." This is a statistical convenience, not a security guarantee.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-teal-500" /> Liability Shielding
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Audit firms include massive liability limitations in their contracts. They are not insurers. Their opinion is based solely on the snapshots you provide. If those snapshots hide a fire, the liability is 100% yours.
                  </p>
                </CardContent>
              </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By focusing on "documentation of process" rather than "verification of state," the traditional audit model leaves the most critical risks unexamined. It is a system designed to protect the auditor's firm from liability, not the client's data from theft.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: Audit Failures and Real-World Breaches",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The historical record is littered with companies that had "clean" audit reports weeks before catastrophic breaches. <strong>Equifax</strong>, for instance, had been through multiple audit cycles and assessments, yet failed to patch a known vulnerability (Apache Struts) that had been publicly disclosed for months. The audit confirmed they had a <em>process</em> for patching, but it failed to verify the <em>state</em> of their servers.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-red-500" /> The SEC vs. SolarWinds Precedent
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                In 2023, the SEC charged SolarWinds and its CISO for failing to disclose cybersecurity risks. Despite having various audit reports and SOC certificates, the SEC alleged that internal communications showed the CISO was aware of critical control failures that were never reflected in the audit responses. A clean audit report did not save them from charges of fraud.
              </p>
              <p className="text-xs text-gray-500 mt-2">Source: <a href="https://www.sec.gov/news/press-release/2023-227" target="_blank" className="underline">SEC Press Release</a></p>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Why Audits Fail to Detect Risk</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "Temporal Gaps", description: "Audits are point-in-time. A control that fails 10 minutes after the auditor leaves is not captured.", icon: Clock },
                { label: "Selection Bias", description: "Management often selects the samples for the auditor, leading to 'cherry-picked' compliance.", icon: SearchIcon },
                { label: "Lack of Technical Depth", description: "Many auditors focus on whether a policy document exists, not whether it is technically implemented.", icon: Database },
                { label: "Static Evidence", description: "Screenshots can be manipulated, backdated, or taken from 'golden' environments that don't reflect production.", icon: History },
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
            The data is clear: an audit opinion is not an insurance policy. It is a professional judgment based on limited, management-provided snapshots. In the court of public opinion and the court of law, a "Clean Report" is not a defense against negligence.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Management Responsibility Gap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Every audit report contains a "Management Responsibility" section. It is the most important paragraph in the document, and the one most CISOs ignore. It explicitly states that management is responsible for the design, implementation, and maintenance of internal controls. When you sign the management representation letter, you are taking full legal ownership of the evidence you provide.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> Professional Negligence
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                If a breach occurs, the investigation will not stop at the audit report. It will examine the gap between what management told the auditor and what was actually happening in the environment. If that gap is wide, it can be characterized as gross negligence—a charge that D&O insurance often does not cover.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability of the "Audit Lie" falls squarely on the CISO and the Board. You cannot outsource your liability to an audit firm. If you provide flawed evidence and they don't catch it, the failure is yours. This "responsibility gap" is where careers go to die. As the <strong>Joe Sullivan (Uber)</strong> conviction proved, concealing the truth about controls from auditors or regulators can lead to personal criminal liability.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: The Cryptographic Evidence Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the "Auditor's Lie" is not more audits, but a shift to a <strong>Cryptographic Evidence Standard</strong>. We must move from "Opinions based on Samples" to "Proofs based on Populations." This framework eliminates the theater of evidence collection by creating a continuous, verifiable stream of truth.
          </p>
          <div className="space-y-4">
            {[
              { title: "Verification of State, Not Process", content: "Stop documenting that you have a 'patching process.' Start proving that 100% of your production servers are at the required version at all times.", icon: ShieldCheck },
              { title: "Continuous Population Testing", content: "Automation allows for 100% population testing rather than sampling. Verify every transaction, every access grant, and every configuration change.", icon: Activity },
              { title: "Immutable Evidence Anchoring", content: "Anchor evidence hashes to a public ledger at the moment of generation. This creates a tamper-proof record that proves no backdating or deletion has occurred.", icon: Lock },
              { title: "Zero-Knowledge Auditing", content: "Prove you are compliant without granting auditors access to sensitive PII. Provide cryptographic proofs (ZKP) that verify the state without exposing the data.", icon: Layers },
            ].map((layer, idx) => (
              <div key={idx} className="p-5 rounded-lg border border-teal-500/20 bg-white dark:bg-white/5">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <layer.icon className="h-5 w-5 text-teal-500" /> {layer.title}
                </h5>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{layer.content}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This standard transforms the audit from a performative annual hurdle into a continuous operational discipline. You no longer need to "get ready" for an audit; your evidence is always ready, always verified, and always defensible.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Continuous Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to a verifiable truth model requires a strategic pivot in how GRC is managed. We recommend a phased approach to moving beyond documentation-heavy audits.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { phase: "Audit Inventory", action: "Identify all controls currently verified via manual screenshots. Prioritize those that manage financial or PII data for immediate automation." },
              { phase: "Sensor Deployment", action: "Deploy collectors that harvest evidence directly from technical sources (IDPs, Cloud Infrastructure, Code Repos). Eliminate the 'Management Snapshot' as evidence." },
              { phase: "Cryptographic Anchoring", action: "Hash and timestamp every collected artifact. Anchor these hashes to a public blockchain to create an immutable timeline of state." },
              { phase: "Auditor Transition", action: "Shift your audit engagements to focus on 'verification of proofs' rather than 'review of screenshots.' Reduce audit time and costs by 60%." },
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
            The goal is to reach a state where the audit report is just a formal sign-off on a set of mathematical proofs that have been generated and verified in real-time throughout the year.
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
            The traditional audit is a ritual that has outlived its utility. In an era of high-velocity cyber risk and personal executive liability, a paper-based certificate of process is no longer a valid defense. We must stop hiding behind the "Auditor's Lie" and start proving our operational reality.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The power to prove your truth exists today. It is built on cryptographic certainty, not management snapshots. It is time to replace the annual audit theater with the daily operational discipline of proof.
          </p>
          
          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Stop The Evidence Collection Theater</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate provides the cryptographic evidence standard that auditors can't ignore and regulators trust. Move from "we think we're secure" to "here is the proof."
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
      title="The Auditor's Lie: Why Auditors Don't Care If You're Secure — Only If You're Documented"
      subtitle="Your SOC 2 auditor isn't paid to find breaches. They're paid to find documentation. Discover the gap between audit reports and cryptographic truth."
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
