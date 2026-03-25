import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  ShieldAlert,
  FileText,
  Target,
  Zap,
  Lock,
  Activity,
  Eye,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Gavel,
  Landmark,
  Scale,
  History,
  FileWarning,
} from "lucide-react";

export default function InsightCheckboxCompliance() {
  useEffect(() => {
    const title = "Checkbox Compliance is a Ransomware Invitation: Why Passing Your Audit Isn't Security";
    const description = "Passing your audit and being secure are not the same thing. Discover why checkbox compliance fails against modern attackers and how to implement continuous control testing.";
    const url = "https://halogate.io/insights/checkbox-compliance";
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
    { number: "1.0", title: "The Checkbox Trap", id: "checkbox-trap" },
    { number: "2.0", title: "The Lie: Documented-as-Defended", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Compliant Companies that Failed", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Ransomware Invitation", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Continuous Control Testing", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: From Checklist to Shield", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Proving the Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Findings on the impact of automation and continuous monitoring on breach containment costs.",
    },
    {
      title: "FTC Settlement: Equifax Data Breach (2019)",
      url: "https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach",
      description: "Case of a company passing various compliance hurdles while failing to address a known critical vulnerability.",
    },
    {
      title: "CISA Cybersecurity Strategic Plan 2024-2026",
      url: "https://www.cisa.gov/cybersecurity-strategic-plan",
      description: "Emphasis on shifting from reactive compliance to proactive, continuous risk management.",
    },
    {
      title: "PCI DSS v4.0 Requirement 12.11",
      url: "https://www.pcisecuritystandards.org/document_library",
      description: "Requirement for ongoing monitoring of control effectiveness, not just annual point-in-time reviews.",
    },
    {
      title: "Verizon Data Breach Investigations Report (DBIR) 2024",
      url: "https://www.verizon.com/business/resources/reports/dbir/",
      description: "Analysis of common attack vectors and the role of misconfigurations in successful breaches.",
    },
  ];

  const sections = [
    {
      id: "checkbox-trap",
      number: "1.0",
      title: "The Checkbox Trap: Performative Security and Real-World Risk",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Passing your audit and being secure are not the same thing. For a ransomware actor, a 'compliant' organization that relies on static documentation is the easiest target of all."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the boardrooms of the fortune 500, a "Clean" SOC 2 report is often treated as a shield against cyber risk. This is a dangerous delusion. The GRC industry has created a "checkbox culture" where compliance is treated as an annual hurdle to be cleared rather than an operational discipline to be maintained. For attackers, the space between the auditor's checklist and the operational reality is not just a gap—it is a wide-open door.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Checkbox compliance occurs when an organization prioritizes the production of evidence for an auditor over the effectiveness of the underlying control. This creates a "theater of security" where everything looks perfect on paper, but the actual environment is riddled with misconfigurations, unpatched systems, and overly privileged accounts. Attackers do not check boxes. They look for the outliers, the transient failures, and the manual processes that a point-in-time audit always misses.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: The 'Documented-as-Defended' Fallacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliance industry has sold a comforting but lethal lie: that a documented policy is equivalent to a defended environment. This "documented-as-defended" fallacy relies on the belief that a control is effective because a PDF says so. But a policy that says "MFA is required for all users" is nothing more than a wish if it isn't technically enforced on 100% of accounts, 100% of the time.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Attackers exploit this lie by studying common compliance frameworks. They understand the "minimum viable security" that an auditor is looking for. They know that auditors typically sample 25-40 items out of a population of thousands. Therefore, if they can find the one service account or the one legacy database that was outside of the auditor's sample, they have a path to the crown jewels. A "Clean Report" provides no defense against an attacker who finds the 41st sample.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Eye className="h-5 w-5 text-teal-500" /> Attacker's Visibility
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Attackers look for the delta between policy and reality. A 'compliant' enterprise often has higher risk because the 'checkboxes' mask the underlying architectural failures.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-teal-500" /> Lagging Indicators
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Audits provide lagging indicators of security. They tell you what was true months ago. Real security requires leading indicators that signal a control failure in seconds.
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
      title: "The Evidence: Compliant Companies that Failed",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The history of cyber warfare is littered with organizations that had "gold-standard" compliance certifications but suffered catastrophic breaches. The <strong>Equifax 2017 breach</strong> is the definitive case of checkbox failure. Equifax had passed various annual security assessments despite a known vulnerability existing on their public-facing servers for months. The audit checked the box for having a "Patch Management Policy," but it failed to verify that the policy was actually applied to the server that mattered.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-red-500" /> Composite Example: The Service Account Gap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                An enterprise completes its annual security assessment. The auditor reviews a sample of 25 user accounts and finds MFA enabled. They check the box. Three weeks later, a ransomware group gains access through a 'service account' created for a legacy project that was never in the auditor's sample. This account had no MFA and was 'Domain Admin'. The organization was 'compliant' but fundamentally insecure.
              </p>
              <p className="text-xs text-gray-500 mt-2">Source: <a href="https://www.verizon.com/business/resources/reports/dbir/" target="_blank" className="underline">Verizon DBIR (Composite Trend)</a></p>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Checkbox Compliance vs. Operational Reality</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "MFA Policy", description: "Audit: Checked 25 employees. Reality: 4,000 service accounts have no MFA.", icon: Lock },
                { label: "Vulnerability Scanning", description: "Audit: Monthly scan reports exist. Reality: High-risk vulnerabilities on unmapped legacy assets.", icon: Search },
                { label: "Privileged Access", description: "Audit: Access review logs exist. Reality: 'Just-in-time' access is never actually revoked.", icon: Target },
                { label: "Incident Response", description: "Audit: IR Plan PDF exists. Reality: No one has tested the plan in two years.", icon: Activity },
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
            According to the <strong>Verizon DBIR 2024</strong>, over 30% of breaches involve misconfigurations or human errors that were technically 'prohibited' by policy but unmonitored in production.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Ransomware Invitation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Checkbox compliance is not a defense; it is a ransomware invitation. Attackers look for the "compliance-induced complacency" that sets in after a successful audit. In the eyes of a regulator, a breach that occurs in a "compliant" organization is often treated more harshly than one in a non-compliant one—because the organization's own audit data proves they knew what they were supposed to be doing and failed to do it.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-amber-500" /> The Liability of Silence
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                If a breach happens and it's discovered that the CISO signed off on 'clean' audit representations despite knowing about underlying control failures, they face personal criminal liability for fraud and obstruction. This is the 'Joe Sullivan' precedent.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Furthermore, the financial impact of a breach is 2x higher for organizations that lack security automation and continuous monitoring. A point-in-time audit report will not stop a lawsuit from shareholders, and it certainly won't stop the SEC from investigating "disclosure failures." If your GRC stack is built on checkboxes, you are inviting the very catastrophe you claim to be managing.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Continuous Control Testing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to checkbox compliance is a move from <strong>Static Snapshotting</strong> to <strong>Continuous Control Testing (CCT)</strong>. This framework ensures that your defense is as dynamic as your environment. We propose a move toward three foundational pillars of operational security.
          </p>
          <div className="space-y-4">
            {[
              { title: "100% Population Coverage", content: "Stop sampling. Use automated sensors to verify 100% of your accounts, 100% of your servers, and 100% of your transactions. If it exists, it must be verified.", icon: ShieldCheck },
              { title: "Real-Time Drift Detection", content: "Implement sensors that alert in seconds, not months, when a configuration deviates from the secure baseline. Compliance should be an alert in the SOC, not a note in an audit report.", icon: Zap },
              { title: "Cryptographically Verified State", content: "Anchor the results of every control test to an immutable truth layer. This creates a tamper-proof record of operational security that replaces the performative audit folder.", icon: History },
              { title: "Automated Remediation", content: "If a critical control fails (e.g., an S3 bucket is made public), the system should automatically remediate the failure while simultaneously recording the event for the audit trail.", icon: Activity },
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
            This framework transforms compliance from a passive documentation exercise into an active, real-time security shield. You are no longer "checking boxes"; you are maintaining a defensive perimeter.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: From Checklist to Shield",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to continuous compliance is an architectural journey. We recommend a phased approach to breaking the checkbox culture.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { phase: "Audit the Auditors", action: "Identify the controls that were most recently 'checked' and manually verify their state in production right now. Quantify the gap." },
              { phase: "Sensor-Based GRC", action: "Replace manual evidence collection with direct API-driven sensors. Move from human screenshots to machine-generated truth." },
              { phase: "Immutable Truth Layer", action: "Anchor sensor output to a cryptographic ledger. This creates your 'Truth Layer' that stands up to regulatory scrutiny better than any PDF." },
              { phase: "SOC-Compliance Integration", action: "Integrate your compliance alerts directly into your security operations workflow. Treat a control failure with the same urgency as a malware alert." },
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
            The goal is not to "pass the audit," but to reach a state of <strong>verifiable security</strong>. When your environment is secure, the audit becomes an automated by-product of your operational excellence.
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
            Checkbox compliance is the most dangerous form of security theater. It gives executives a false sense of safety while leaving the enterprise exposed to the very risks the checkboxes are meant to mitigate. In the eyes of an attacker, a compliant organization is just another target; in the eyes of a regulator, it is a liability waiting to be quantified.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of the checklist is over. The era of the verifiable shield has begun. Stop checking boxes and start proving your truth.
          </p>
          
          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Don't Just Pass Your Audit. Be Secure.</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate transforms compliance from a static checklist into a continuous security shield. Secure your environment with cryptographically verified real-time monitoring.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/request-demo" className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2" data-testid="button-request-demo">
                  Request Demo <ArrowRight className="h-4 w-4" />
                </a>
                <a href="/verify-hash" className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2" data-testid="button-verify-hash">
                  Verify Posture <CheckCircle2 className="h-4 w-4" />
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
      title="Checkbox Compliance is a Ransomware Invitation: Why Passing Your Audit Isn't Security"
      subtitle="Passing your audit and being secure are not the same thing. Attackers know the difference. Your GRC team might not."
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
