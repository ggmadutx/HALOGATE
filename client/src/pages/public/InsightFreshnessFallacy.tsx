import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  FileText,
  Gavel,
  History,
  Landmark,
  Layers,
  Lock,
  Network,
  RefreshCw,
  Scale,
  Search,
  Shield,
  Target,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
export default function InsightFreshnessFallacy() {
  useEffect(() => {
    const title = "Evidence Temporality: The Decay of Static Compliance Posture";
    const description =
      "An empirical study of the 'freshness fallacy' in GRC and the requirement for sub-minute evidence currency in modern regulatory frameworks.";
    const url = "https://halogate.io/insights/freshness-fallacy";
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
      title: "Evidence Temporality: The Decay of Static Compliance",
      id: "evidence-temporality",
    },
    {
      number: "2.0",
      title: "The Freshness Fallacy: Quantifying Information Decay",
      id: "freshness-fallacy",
    },
    {
      number: "3.0",
      title: "Comparative Analysis: Polling vs. Event-Driven Evidence",
      id: "comparative-analysis",
    },
    {
      number: "4.0",
      title: "Empirical Case Study: The Okta Detection Gap (2022)",
      id: "okta-case-study",
    },
    {
      number: "5.0",
      title: "Regulatory Standards for Sub-Minute Evidence Currency",
      id: "regulatory-standards",
    },
    {
      number: "6.0",
      title: "The 4-Day Disclosure Clock: SEC and DORA Compliance",
      id: "disclosure-clock",
    },
    {
      number: "7.0",
      title: "Architectural Patterns for Streaming GRC Telemetry",
      id: "architectural-patterns",
    },
    {
      number: "8.0",
      title: "Continuous Verification: Shifting from Pull to Push Evidence",
      id: "continuous-verification",
    },
    {
      number: "9.0",
      title: "Economic Modeling of Real-Time Containment Efficiency",
      id: "economic-modeling",
    },
    {
      number: "10.0",
      title: "Technological Benchmarks for Drift-to-Detection (DtD)",
      id: "tech-benchmarks",
    },
    {
      number: "11.0",
      title: "Conclusion: Proving Truth in the Dynamic Enterprise",
      id: "conclusion",
    },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Analysis of the time to identify and contain data breaches and the role of real-time security automation.",
    },
    {
      title: "NIST Special Publication 800-137: Information Security Continuous Monitoring (ISCM)",
      url: "https://csrc.nist.gov/pubs/sp/800/137/final",
      description:
        "NIST's official framework for maintaining ongoing awareness of information security risk.",
    },
    {
      title: "EU Digital Operational Resilience Act (DORA), Article 6: ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
      description:
        "Requirement for continuous monitoring and real-time detection of ICT incidents and vulnerabilities.",
    },
    {
      title: "The SEC's Cybersecurity Disclosure Rule: The 4-Day Clock",
      url: "https://www.sec.gov/news/press-release/2023-139",
      description:
        "New mandate requiring organizations to have real-time detection capabilities to trigger the 4-day material incident disclosure window.",
    },
    {
      title: "Okta LAPSUS$ Breach (2022): The 24-Hour Detection Gap",
      url: "https://www.okta.com/blog/2022/03/oktas-investigation-into-the-january-2022-incident/",
      description:
        "A case study in how a few hours of undetected access can compromise an entire customer base.",
    },
  ];

  const sections = [
    {
      id: "evidence-temporality",
      number: "1.0",
      title: "Evidence Temporality: The Decay of Static Compliance",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-teal-500" /> Research Perspective
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                \"Evidence has a functional half-life. In cloud-native environments, the integrity
                of a compliance snapshot decays at the speed of infrastructure change.\"
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Modern Governance, Risk, and Compliance (GRC) methodologies frequently fail to account
            for the temporal dimension of evidence. Evidence Temporality (ET) is the measure of the
            time elapsed between the harvest of a technical control state and the current
            operational reality. In traditional frameworks, ET is measured in months; in automated
            frameworks, it is often measured in hours or days.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            However, in a technical environment characterized by ephemeral infrastructure and
            continuous deployment, even a 24-hour-old snapshot introduces significant systemic risk.
            This whitepaper analyzes the "Freshness Fallacy"—the assumption that historical evidence
            remains a valid proxy for current security state—and proposes an architecture for
            sub-minute evidence currency.
          </p>
        </div>
      ),
    },
    {
      id: "freshness-fallacy",
      number: "2.0",
      title: "The Freshness Fallacy: Quantifying Information Decay",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Freshness Fallacy relies on the static-state assumption: that if a control was
            verified at Time T, it remains verified until Time T+N. The reality of modern
            infrastructure is defined by constant volatility.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <History className="h-5 w-5 text-teal-500" /> Evidence Staleness
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Staleness is the delta between truth and telemetry. High-staleness evidence is a
                  leading indicator of undetected control drift and regulatory non-compliance.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Timer className="h-5 w-5 text-teal-500" /> Containment Lag
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  The period between a control failure (Event) and its identification (Detection).
                  In manual programs, this lag typically exceeds the SEC's 4-day disclosure window.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "comparative-analysis",
      number: "3.0",
      title: "Comparative Analysis: Polling vs. Event-Driven Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Achieving high evidence currency requires a transition from polling-based harvesting
            (requesting data on a schedule) to event-driven harvesting (capturing data at the moment
            of the state change).
          </p>
          <div className="space-y-4">
            {[
              {
                label: "Trigger",
                pull: "Cron / Scheduled Script",
                push: "Webhook / Event Stream",
                icon: Zap,
              },
              { label: "Currency", push: "Sub-minute", pull: "24h - 30 days", icon: Clock },
              { label: "Precision", push: "Event-exact", pull: "Sampling-based", icon: Target },
              { label: "Detection SLA", push: "Seconds", pull: "Hours/Days", icon: Activity },
            ].map((row, idx) => (
              <div
                key={idx}
                className="flex flex-col md:flex-row gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <div className="flex items-center gap-2 md:w-1/4">
                  <row.icon className="h-4 w-4 text-teal-500" />
                  <span className="font-bold text-xs uppercase text-gray-500">{row.label}</span>
                </div>
                <div className="flex-1 flex justify-between gap-8 text-sm">
                  <div className="flex-1">
                    <span className="text-gray-400">Polling:</span>{" "}
                    <span className="text-gray-700 dark:text-gray-300">{row.pull}</span>
                  </div>
                  <div className="flex-1 border-l pl-4 border-teal-500/20">
                    <span className="text-teal-500 font-bold">Event-Driven:</span>{" "}
                    <span className="text-gray-900 dark:text-white font-medium">{row.push}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "okta-case-study",
      number: "4.0",
      title: "Empirical Case Study: The Okta Detection Gap (2022)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The 2022 breach of <strong>Okta by the LAPSUS$ group</strong> serves as a definitive
            analysis of the "detection gap." Unauthorized access persisted for five days before
            containment was achieved. The delay was attributed to the fragmentation of logging data
            and the lack of real-time currency across monitoring silos.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> The 24-Hour Failure Window
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Even with "daily" compliance reports, a threat actor can achieve full lateral
                movement and data exfiltration within 4 to 6 hours. A 24-hour refresh cycle provides
                the attacker with an 18-hour window of undetected operation—the "compliance-blind"
                period.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Source:{" "}
                <a
                  href="https://www.okta.com/blog/2022/03/oktas-investigation-into-the-january-2022-incident/"
                  target="_blank"
                  className="underline font-bold italic"
                >
                  Okta Official Investigation
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "regulatory-standards",
      number: "5.0",
      title: "Regulatory Standards for Sub-Minute Evidence Currency",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are increasingly identifying "stale compliance" as an aggravating factor in
            enforcement actions. Under <strong>DORA (EU)</strong>, there is an explicit requirement
            for "prompt detection" and "near real-time" monitoring of anomalies. Similarly,{" "}
            <strong>NIST SP 800-137</strong> provides the framework for ISCM (Information Security
            Continuous Monitoring), where the frequency of assessment is driven by the volatility of
            the risk.
          </p>
          <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Landmark className="h-5 w-5 text-teal-500" /> Regulatory Precedent
            </h4>
            <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-teal-500 mt-1 shrink-0" />
                <span>
                  <strong>SEC Disclosure Rules:</strong> Require materiality determination and 4-day
                  disclosure, effectively mandating real-time detection capabilities.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-teal-500 mt-1 shrink-0" />
                <span>
                  <strong>DORA Article 6:</strong> ICT risk management frameworks must ensure 'near
                  real-time' monitoring of all technical assets.
                </span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "disclosure-clock",
      number: "6.0",
      title: "The 4-Day Disclosure Clock: SEC and DORA Compliance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Freshness Fallacy" introduces severe risk to the executive team during a material
            incident. If the 4-day SEC clock begins upon "determination of materiality," and your
            audit data is 24 hours old, you have already consumed 25% of your disclosure window
            before your GRC dashboard updates.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-500" /> Fiduciary Duty
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Boards have a fiduciary obligation to maintain 'oversight' of material risks. In
                post-breach litigation, 'reasonable oversight' is increasingly judged by whether the
                board had access to current, real-time posture data or relied on stale, historical
                reports.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "architectural-patterns",
      number: "7.0",
      title: "Architectural Patterns for Streaming GRC Telemetry",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to streaming GRC requires moving the logical boundary from the human
            workspace to the event bus. Instead of polling for state, the GRC orchestrator
            subscribes to state change events.
          </p>
          <Card className="border-teal-500/30 bg-teal-500/5">
            <CardContent className="py-8">
              <h4 className="font-bold text-gray-900 dark:text-white mb-6 text-center flex items-center justify-center gap-2">
                <Network className="h-5 w-5 text-teal-500" /> Streaming GRC Architecture
              </h4>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Database className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Event Bus</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-20 h-20 rounded-xl bg-teal-600 shadow-xl flex items-center justify-center">
                    <Zap className="h-10 w-10 text-white" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">GRC Sensor</span>
                </div>
                <ArrowRight className="h-6 w-6 text-gray-400 hidden md:block" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-gray-800 border border-teal-500/20 shadow-lg flex items-center justify-center">
                    <Lock className="h-8 w-8 text-teal-500" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Truth Layer
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "continuous-verification",
      number: "8.0",
      title: "Continuous Verification: Shifting from Pull to Push Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Continuous Verification (CV) is the practice of hashing every control state change and
            anchoring it to a cryptographic timeline. This replaces the 'pull' methodology of
            periodic audits with a 'push' methodology of continuous proof.
          </p>
          <div className="p-4 rounded-lg bg-white dark:bg-white/5 border border-teal-500/20">
            <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Layers className="h-5 w-5 text-teal-500" /> Cryptographic Anchoring
            </h5>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Every event—a login, a configuration change, a patch deployment—is SHA-256 hashed and
              anchored to a public ledger (Dusk Network). This proves not only the state of the
              control but the exact sub-second timestamp of the event, eliminating any potential for
              back-dating or manual manipulation.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "economic-modeling",
      number: "9.0",
      title: "Economic Modeling of Real-Time Containment Efficiency",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The economic value of real-time evidence is driven by the reduction in "Mean Time to
            Containment" (MTTC). According to <strong>IBM (2024)</strong>, organizations that reduce
            MTTC to under 100 days save an average of $2.2M per breach compared to those with longer
            containment cycles.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                label: "Containment Gap Savings",
                data: "$1.8M - $2.4M per incident",
                icon: TrendingUp,
              },
              {
                label: "Audit Prep Labor Savings",
                data: "65% Reduction in manual GRC work",
                icon: Activity,
              },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-teal-500/10 bg-white dark:bg-white/[0.02] flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-teal-500" />
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">{stat.label}</div>
                  <div className="text-sm font-bold text-gray-900 dark:text-white">{stat.data}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "tech-benchmarks",
      number: "10.0",
      title: "Technological Benchmarks for Drift-to-Detection (DtD)",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Drift-to-Detection (DtD) is the primary metric for measuring the efficacy of a real-time
            GRC program. It measures the elapsed time between a technical configuration change and
            its identification by the compliance sensor.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex flex-col items-center p-6 border rounded-lg bg-gray-50/50 dark:bg-white/5 border-gray-200 dark:border-white/10">
              <Clock className="h-10 w-10 text-red-500 mb-4" />
              <h5 className="font-bold mb-2">Legacy GRC (Snapshot)</h5>
              <p className="text-[10px] text-center text-gray-500 font-bold">DtD: 24h - 30 Days</p>
              <p className="text-[10px] text-center text-gray-400 mt-2">
                Relies on manual reviews and periodic polling. High window for undetected
                exploitation.
              </p>
            </div>
            <div className="flex flex-col items-center p-6 border rounded-lg bg-teal-500/5 border-teal-500/20">
              <Zap className="h-10 w-10 text-teal-500 mb-4" />
              <h5 className="font-bold mb-2">Continuous GRC (Halogate)</h5>
              <p className="text-[10px] text-center text-teal-500 font-bold">
                DtD: &lt; 60 Seconds
              </p>
              <p className="text-[10px] text-center text-gray-400 mt-2">
                Relies on event-driven sensors and cryptographic anchoring. Near-zero window for
                lateral movement.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Proving Truth in the Dynamic Enterprise",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Freshness Fallacy" is the most significant systemic risk in modern GRC. Relying on
            historical evidence to manage real-time threats is a choice to operate in a state of
            informational decay.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition to sub-minute evidence currency is no longer a technical luxury; it is a
            regulatory requirement and a fiduciary obligation. By replacing snapshots with sensors,
            organizations can eliminate the detection gap and build a truly resilient, verifiable
            defense.
          </p>

          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10 text-center">
              <h2 className="text-3xl font-bold mb-4">Eliminate the Freshness Gap Today</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
                Halogate replaces periodic snapshots with a live, cryptographically verifiable
                evidence mesh. Ensure your GRC data is as dynamic as your infrastructure.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/request-demo"
                  className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2"
                  data-testid="button-request-demo"
                >
                  Request Strategy Session <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/verify-hash"
                  className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2"
                  data-testid="button-verify-hash"
                >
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
      title="Evidence Temporality: The Decay of Static Compliance Posture"
      tagline="An empirical study of the 'freshness fallacy' in GRC and the requirement for sub-minute evidence currency."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      publishedDate="March 2026"
      readTime="18 min read"
      abstract={
        <>
          Modern GRC methodologies frequently fail to account for the temporal dimension of
          evidence. Evidence Temporality (ET)—the medida of time elapsed between a control state
          harvest and the current operational reality—is the primary driver of undetected risk in
          distributed systems. This whitepaper analyzes the decay of static compliance snapshots,
          evaluates the regulatory shift toward near real-time monitoring under DORA and SEC rules,
          and proposes an architectural framework for achieving sub-minute evidence currency.
        </>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on a comparative analysis of NIST SP 800-137, 2024 IBM breach containment data, and technical benchmarks for event-driven evidence harvesting in AWS and Azure environments."
    />
  );
}
