import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  AlertTriangle,
  FileText,
  Timer,
  History,
  Activity,
  Shield,
  Scale,
  Lock,
  Search,
  CheckCircle2,
  Database,
  Layers,
  Zap,
  Clock,
  Bell,
  Gavel,
} from "lucide-react";

export default function InsightFreshnessFallacy() {
  useEffect(() => {
    const title = "The Freshness Fallacy: If Your Audit Data Is 24 Hours Old, It's Irrelevant";
    const description = "Compliance posture changes faster than audit cycles. What was true yesterday may be false today. Learn about the importance of real-time evidence currency.";
    const url = "https://halogate.io/insights/freshness-fallacy";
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
    { number: "1.0", title: "The Evidence Decay Problem", id: "evidence-decay" },
    { number: "2.0", title: "The Lie: Snapshot-as-Status", id: "the-lie" },
    { number: "3.0", title: "The Evidence: The Velocity of Risk", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The 'Audit Lag' Exposure", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Sub-Minute Evidence Currency", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: The Fresh Defense", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Proving the Now", id: "conclusion" },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description: "Analysis of the time to identify and contain data breaches and the role of real-time security automation.",
    },
    {
      title: "NIST Special Publication 800-137: Information Security Continuous Monitoring (ISCM)",
      url: "https://csrc.nist.gov/pubs/sp/800/137/final",
      description: "NIST's official framework for maintaining ongoing awareness of information security risk.",
    },
    {
      title: "EU Digital Operational Resilience Act (DORA), Article 6: ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
      description: "Requirement for continuous monitoring and real-time detection of ICT incidents and vulnerabilities.",
    },
    {
      title: "The SEC's Cybersecurity Disclosure Rule: The 4-Day Clock",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description: "New mandate requiring organizations to have real-time detection capabilities to trigger the 4-day material incident disclosure window.",
    },
    {
      title: "Okta LAPSUS$ Breach (2022): The 24-Hour Detection Gap",
      url: "https://www.okta.com/blog/2022/03/oktas-investigation-into-the-january-2022-incident/",
      description: "A case study in how a few hours of undetected access can compromise an entire customer base.",
    },
  ];

  const sections = [
    {
      id: "evidence-decay",
      number: "1.0",
      title: "The Evidence Decay Problem: Compliance Has a Half-Life",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Evidence has a half-life. In a high-velocity environment, that half-life is measured in minutes, not months. If your audit data is 24 hours old, it's irrelevant. You're trying to stop today's attacker with yesterday's screenshots."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the modern enterprise, "current" compliance is a dangerous fallacy. Most GRC tools and audit methodologies operate on cycles of months, weeks, or at best, days. They provide a "daily refresh" of your compliance posture, which sounds impressive in a boardroom. But in a cloud-native environment, a security configuration change can compromise a system in seconds. Relying on 24-hour-old data means you are potentially operating in a state of undetected non-compliance for 99% of your operational time.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "compliance decay" happens silently and continuously. A privileged access grant that isn't revoked, an auto-scaling group that fails to inherit a security policy, or a developer performing a "quick-fix" on a production server—all of these events render your "24-hour-old" audit data functionally obsolete. For a sophisticated threat actor, that 24-hour window is not a delay; it is an open invitation.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: The 'Snapshot-as-Status' Fallacy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The compliance industry has sold a comforting but lethal lie: that a "Snapshot" is equivalent to "Status." This fallacy relies on the belief that if you were compliant at 9 AM yesterday, you are compliant at 9 AM today. But in a high-velocity environment, there is no such thing as a static "state." Compliance is a dynamic equilibrium that must be constantly maintained and verified.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By focusing on "point-in-time" reports, organizations create a "blind spot" that attackers exploit. An attacker doesn't care that your report says "Compliant." They care that for 23 hours out of every 24, your monitoring system is effectively blind to the changes they are making. A report is just a memory; real security is a sensor.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Timer className="h-5 w-5 text-teal-500" /> Audit Lag
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    The time between a control failure and its detection. In traditional GRC, this is measured in months. Even in 'automated' GRC, a 24-hour lag is common and lethal.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <History className="h-5 w-5 text-teal-500" /> Evidence Currency
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    How well your data reflects current reality. Low currency evidence is effectively 'dark data'—it hides the current risk instead of illuminating it.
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
      title: "The Evidence: The Velocity of Risk and the Failure of Snapshots",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The <strong>IBM Cost of a Data Breach Report 2024</strong> indicates that organizations with real-time security automation identify breaches 100 days faster than those without. This "detection gap" is where the most significant financial and reputational damage occurs. A 100-day delay in detection is a direct consequence of relying on snapshot-based monitoring.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5 text-red-500" /> Case Study: The Okta Detection Gap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                In 2022, the LAPSUS$ group gained access to an Okta support engineer's laptop for five days. Despite Okta's robust security and compliance posture, the material impact of the breach was not fully understood for several days because the logging and monitoring systems lacked the real-time "currency" required to correlate events across the environment instantly. A few hours of delay in a high-trust system like Okta is an eternity.
              </p>
              <p className="text-xs text-gray-500 mt-2">Source: <a href="https://www.okta.com/blog/2022/03/oktas-investigation-into-the-january-2022-incident/" target="_blank" className="underline">Okta Official Investigation</a></p>
            </CardContent>
          </Card>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">Drivers of Rapid Compliance Decay</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: "Auto-Scaling Drift", description: "Audit: Verified 10 instances at 9 AM. Reality: 50 new instances launched at 11 AM with default settings.", icon: Database },
                { label: "Just-in-Time Privileges", description: "Audit: Access review log looks good. Reality: Admin access granted for a 'quick-fix' at 2 PM was never revoked.", icon: Clock },
                { label: "Zero-Day CVEs", description: "Audit: Patched at 10 AM. Reality: New high-risk CVE released at 3 PM renders the environment non-compliant.", icon: Bell },
                { label: "Configuration Flips", description: "Audit: WAF active. Reality: A developer 'temporarily' disabled the firewall to troubleshoot a bug at 6 PM.", icon: Activity },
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
            The math of decay is simple: in an environment that changes 100 times a day, a daily audit snapshot is correct for exactly 1% of the day. For the other 99%, you are operating in the dark.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The 'Audit Lag' Exposure in Enforcement",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability of "stale compliance" is no longer theoretical. Regulators are now codifying the requirement for "near real-time" monitoring. Under <strong>DORA Article 6</strong>, financial entities must have mechanisms to "promptly detect" and "monitor in near real-time" any anomalies. A 24-hour-old report is not "near real-time."
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> The 4-Day Clock
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                The SEC's new disclosure rules require companies to disclose material incidents within 4 business days. This clock begins when the incident is 'determined to be material'. If you rely on 24-hour-old audit data, you may have already lost 25% of your disclosure window before you even know you have a problem.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In a post-breach investigation, the first question a regulator will ask is: "When did the control fail, and when did you know?" If the failure happened at 11 AM and your system didn't flag it until 9 AM the next day, you have failed the 'timely oversight' test. This "Audit Lag" is increasingly characterized as <strong>professional negligence</strong> in CISO liability cases like <strong>SolarWinds (2023)</strong>.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Sub-Minute Evidence Currency",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution to the "Freshness Fallacy" is a move from <strong>Periodic Snapshots</strong> to <strong>Sub-Minute Evidence Currency</strong>. This framework ensures that your compliance posture is a live, streaming reflection of reality. We propose an architecture built on three real-time pillars.
          </p>
          <div className="space-y-4">
            {[
              { title: "Streaming Evidence Harvesting", content: "Capture control data at the source as it happens. Use Webhooks and event-driven collectors to move evidence from 'pull' to 'push' in real-time.", icon: Zap },
              { title: "Continuous Cryptographic Hashing", content: "Update a live Merkle tree with every harvested event. Every config change, login, and access grant is hashed and anchored instantly.", icon: Layers },
              { title: "Zero-Lag Drift Detection", content: "Set a sub-minute SLA for detecting configuration drift. Compliance failures should be treated as high-priority security alerts, not monthly report items.", icon: Activity },
              { title: "Verifiable Timestamping", content: "Anchor evidence with RFC 3161 compliant timestamps. This proves not just that the control worked, but exactly WHEN it worked, down to the millisecond.", icon: Clock },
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
            By shifting from a snapshot-based model to a streaming one, organizations move from "defending a ghost" to "monitoring the now." This is the only defensible posture in a high-velocity, high-risk world.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: The Fresh Defense",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to real-time compliance is a strategic shift in sensor deployment. We recommend a phased approach to achieving evidence currency.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              { phase: "Audit Currency Inventory", action: "Identify every control currently verified on a daily/weekly cycle. Prioritize 'high-volatility' controls like IAM and Network Config for real-time harvesting." },
              { phase: "Event-Driven Collector Deployment", action: "Replace polling-based scripts with event-driven sensors. Connect your compliance stack directly to your CloudWatch or Activity logs." },
              { phase: "Immutable Truth Streaming", action: "Stream your harvested evidence directly to a cryptographic truth layer. This begins your live, verifiable record of current state." },
              { phase: "Real-Time Remediation", action: "Integrate compliance alerts with automated remediation scripts. If a critical control drifts, the system should both alert and fix it in seconds." },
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
            The goal is to reach a state where your audit data is as dynamic as your risks. A fresh defense is the only effective defense.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Proving the Now",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The snapshot is dead. In an era of continuous delivery and instantaneous threat, a 24-hour-old audit report is a historical artifact, not a defensive strategy. Continuing to rely on stale data is a choice to remain blind to the current reality of your risk environment.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The standard of care has evolved to real-time verification. It is time to replace the "Freshness Fallacy" with a live, cryptographically verifiable truth layer. Stop looking at yesterday and start proving the now.
          </p>
          
          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Eliminate Audit Lag Today</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate replaces periodic snapshots with a live, cryptographically verifiable evidence mesh. Ensure your defense is as fresh as your risks.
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
      title="The Freshness Fallacy: If Your Audit Data Is 24 Hours Old, It's Irrelevant"
      subtitle="Compliance posture changes faster than audit cycles. What was true yesterday may be false today — and your audit doesn't know."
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
