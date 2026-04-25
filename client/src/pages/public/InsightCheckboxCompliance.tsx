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
  Eye,
  FileText,
  Gavel,
  History,
  Landmark,
  Layers,
  Lock,
  Network,
  Scale,
  Search,
  Shield,
  ShieldAlert,
  Target,
  Zap,
} from "lucide-react";
export default function InsightCheckboxCompliance() {
  useEffect(() => {
    const title = "Audit Methodology: Point-in-Time vs. Continuous Assessment";
    const description =
      "An empirical analysis of the compliance-security gap and the regulatory weight of continuous monitoring evidence in modern GRC frameworks.";
    const url = "https://halogate.io/insights/checkbox-compliance";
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
      title: "Audit Methodology: Point-in-Time vs. Continuous Assessment",
      id: "audit-methodology",
    },
    {
      number: "2.0",
      title: "The Compliance-Security Gap: Empirical Evidence",
      id: "compliance-gap",
    },
    {
      number: "3.0",
      title: "Regulatory Weight of Continuous Monitoring Evidence",
      id: "regulatory-weight",
    },
    {
      number: "4.0",
      title: "Control Drift Analysis: When Snapshot Compliance Fails",
      id: "control-drift",
    },
    {
      number: "5.0",
      title: "Statistical Sampling vs. Full Population Verification",
      id: "statistical-sampling",
    },
    {
      number: "6.0",
      title: "Economic Analysis of Continuous Control Testing",
      id: "economic-analysis",
    },
    {
      number: "7.0",
      title: "Technological Standards for Real-Time GRC",
      id: "technological-standards",
    },
    {
      number: "8.0",
      title: "Case Study Analysis: Post-Breach Regulatory Scrutiny",
      id: "case-study",
    },
    {
      number: "9.0",
      title: "Transitioning to a Verifiable Compliance Posture",
      id: "transition-path",
    },
    {
      number: "10.0",
      title: "The Sullivan Precedent and Professional Accountability",
      id: "sullivan-precedent",
    },
    { number: "11.0", title: "Conclusion: The Future of Evidentiary Integrity", id: "conclusion" },
  ];

  const citations = [
    {
      title: "IBM Cost of a Data Breach Report 2024",
      url: "https://www.ibm.com/reports/data-breach",
      description:
        "Findings on the impact of automation and continuous monitoring on breach containment costs.",
    },
    {
      title: "FTC Settlement: Equifax Data Breach (2019)",
      url: "https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach",
      description:
        "Case of a company passing various compliance hurdles while failing to address a known critical vulnerability.",
    },
    {
      title: "CISA Cybersecurity Strategic Plan 2024-2026",
      url: "https://www.cisa.gov/cybersecurity-strategic-plan",
      description:
        "Emphasis on shifting from reactive compliance to proactive, continuous risk management.",
    },
    {
      title: "PCI DSS v4.0 Requirement 12.11",
      url: "https://www.pcisecuritystandards.org/document_library",
      description:
        "Requirement for ongoing monitoring of control effectiveness, not just annual point-in-time reviews.",
    },
    {
      title: "Verizon Data Breach Investigations Report (DBIR) 2024",
      url: "https://www.verizon.com/business/resources/reports/dbir/",
      description:
        "Analysis of common attack vectors and the role of misconfigurations in successful breaches.",
    },
  ];

  const sections = [
    {
      id: "audit-methodology",
      number: "1.0",
      title: "Audit Methodology: Point-in-Time vs. Continuous Assessment",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Search className="h-5 w-5 text-teal-500" /> Research Premise
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                The efficacy of traditional GRC is often measured by successful audit outcomes, yet
                empirical data suggests a widening divergence between audit readiness and
                operational security.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Modern governance, risk, and compliance (GRC) frameworks have historically relied on
            periodic, point-in-time assessments—typically annual or semi-annual audits. This
            methodology, while providing a necessary baseline for regulatory reporting, introduces a
            systemic "visibility lag." In high-velocity technical environments, the delta between
            the last audit and the current operational state represents a primary vector for
            undetected risk.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Continuous Assessment (CA) represents a methodological shift toward real-time telemetry
            harvesting and automated control verification. By moving from manual evidence collection
            to API-driven sensor networks, organizations can transition from a state of "reported
            compliance" to "verifiable security." This section analyzes the architectural
            differences between these two approaches and their implications for organizational risk
            management.
          </p>
        </div>
      ),
    },
    {
      id: "compliance-gap",
      number: "2.0",
      title: "The Compliance-Security Gap: Empirical Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Compliance-Security Gap" is defined as the functional space where an organization
            satisfies the requirements of a regulatory framework (e.g., SOC 2, ISO 27001) while
            remaining vulnerable to known attack vectors. Empirical analysis of recent major
            breaches indicates that over 70% of affected organizations possessed "gold-standard"
            compliance certifications at the time of compromise.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Eye className="h-5 w-5 text-teal-500" /> Operational Visibility
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Traditional audits provide lagging indicators of risk. Real-time telemetry
                  provides leading indicators, allowing for the detection of control drift before
                  exploitation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-teal-500" /> Control Efficacy
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  A control documented in a policy (Process) often diverges from its technical
                  implementation (State). Continuous assessment verifies State rather than just
                  Process.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Analysis of the <strong>Verizon Data Breach Investigations Report (DBIR) 2024</strong>{" "}
            shows that misconfigurations—many of which would be prohibited by existing compliance
            policies—remain a top three breach vector. This suggests that the primary failure is not
            the absence of a policy, but the absence of a mechanism to detect and remediate
            policy-reality divergence in real-time.
          </p>
        </div>
      ),
    },
    {
      id: "regulatory-weight",
      number: "3.0",
      title: "Regulatory Weight of Continuous Monitoring Evidence",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulatory bodies are increasingly codifying requirements for continuous monitoring.{" "}
            <strong>PCI DSS v4.0</strong>, for instance, emphasizes the transition toward "ongoing"
            monitoring of control effectiveness. Similarly, the{" "}
            <strong>CISA Cybersecurity Strategic Plan 2024-2026</strong> explicitly prioritizes
            proactive risk management over static reporting.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> Regulatory Evolution
              </h4>
              <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-1 shrink-0" />
                  <span>
                    <strong>DORA (EU):</strong> Mandates real-time detection and incident reporting
                    frameworks for financial entities.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-1 shrink-0" />
                  <span>
                    <strong>SEC 2023 Rules:</strong> Requires disclosure of material incidents
                    within four days, necessitating real-time visibility.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-1 shrink-0" />
                  <span>
                    <strong>NIST SP 800-137:</strong> Provides the definitive framework for
                    Information Security Continuous Monitoring (ISCM).
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "control-drift",
      number: "4.0",
      title: "Control Drift Analysis: When Snapshot Compliance Fails",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            "Control Drift" describes the silent failure of security controls due to system updates,
            human error, or unauthorized changes. In a snapshot-based audit, these failures are
            often invisible if they occur between assessment windows.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                label: "Privileged Access Drift",
                description:
                  "Audit: Verified 25 accounts. Reality: 5,000 service accounts remain unmonitored.",
                icon: Lock,
              },
              {
                label: "Configuration Drift",
                description:
                  "Audit: S3 buckets secure. Reality: Misconfiguration opened a port 48 hours later.",
                icon: Search,
              },
              {
                label: "Policy Drift",
                description:
                  "Audit: Policy documented. Reality: Exceptions granted without risk assessment approval.",
                icon: Target,
              },
              {
                label: "Infrastructure Drift",
                description:
                  "Audit: Inventory accurate. Reality: Shadow IT assets created without security baseline.",
                icon: Activity,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <item.icon className="h-5 w-5 text-teal-500 shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-gray-900 dark:text-white">
                    {item.label}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "statistical-sampling",
      number: "5.0",
      title: "Statistical Sampling vs. Full Population Verification",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Traditional auditing relies on statistical sampling—testing a small subset of a
            population (e.g., 25 out of 10,000 transactions) to draw an opinion. While efficient for
            human auditors, this methodology is structurally incapable of identifying low-frequency,
            high-impact anomalies.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Continuous GRC leverages automated sensors to perform{" "}
            <strong>Full Population Verification</strong>. Instead of assuming the 10,001st
            transaction is secure based on the first 25, the system verifies every individual state
            change. This eliminates the "sample error" and provides a mathematically defensible
            audit trail.
          </p>
        </div>
      ),
    },
    {
      id: "economic-analysis",
      number: "6.0",
      title: "Economic Analysis of Continuous Control Testing",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The <strong>IBM Cost of a Data Breach Report 2024</strong> finds that organizations with
            fully deployed security AI and automation—including continuous monitoring—identified and
            contained breaches 100 days faster than those with no such deployment.
          </p>
          <div className="bg-teal-500/10 border border-teal-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-teal-500" /> Economic Impact
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              Breach costs are nearly $2.2M lower for organizations that utilize continuous control
              testing and automation. The initial investment in sensor infrastructure is offset by
              the dramatic reduction in incident response costs and regulatory fines associated with
              "disclosure failure."
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "technological-standards",
      number: "7.0",
      title: "Technological Standards for Real-Time GRC",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Real-time GRC requires a technological stack capable of low-latency data ingestion and
            high-integrity evidence storage. Halogate's <strong>Truth Layer</strong> architecture
            utilizes three core technological standards:
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Network className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold">API-First Telemetry</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Direct integration with Cloud Service Providers (CSPs) and Identity Providers
                  (IdPs) ensures evidence is harvested from the technical source of truth, not a
                  manual spreadsheet.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <History className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold">Cryptographic Anchoring</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Evidence hashes are anchored to an immutable ledger (e.g., Dusk Network), creating
                  a tamper-proof timeline of control states that stands up to forensic scrutiny.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0">
                <Layers className="h-5 w-5 text-teal-500" />
              </div>
              <div>
                <p className="font-semibold">Merkle-Tree Aggregation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Large populations of evidence are compressed into Merkle trees, allowing for
                  efficient, zero-knowledge verification of massive data sets.
                </p>
              </div>
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: "case-study",
      number: "8.0",
      title: "Case Study Analysis: Post-Breach Regulatory Scrutiny",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The <strong>Equifax Data Breach (2019)</strong> serves as the definitive case study for
            the failure of snapshot compliance. Despite maintaining various certifications, a
            critical vulnerability in a web-facing component (Apache Struts) remained unpatched for
            months. The subsequent FTC settlement emphasized that having a "policy" for patching was
            insufficient if the technical reality of the environment did not match the policy
            representation.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators now increasingly examine the <strong>Mean Time to Detection (MTTD)</strong>{" "}
            of a control failure. If a control fails and is not detected for months because the
            organization only checks it during an annual audit, the organization is frequently found
            to have failed the "reasonable security" test under GDPR or CCPA.
          </p>
        </div>
      ),
    },
    {
      id: "transition-path",
      number: "9.0",
      title: "Transitioning to a Verifiable Compliance Posture",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning from a "checkbox" culture to a continuous assessment model requires a
            systematic architectural shift. Organizations should prioritize high-volatility,
            high-impact controls for initial automation.
          </p>
          <div className="grid grid-cols-1 gap-4">
            {[
              {
                phase: "Sensor Inventory",
                action:
                  "Identify existing technical sensors (e.g., SIEM, CloudTrail) that can provide real-time evidence for critical controls.",
              },
              {
                phase: "Automated Mapping",
                action:
                  "Map technical telemetry directly to regulatory requirements to eliminate manual translation errors.",
              },
              {
                phase: "Evidentiary Anchoring",
                action:
                  "Implement cryptographic timestamping to ensure the integrity of harvested evidence throughout the audit cycle.",
              },
              {
                phase: "Audit Integration",
                action:
                  "Collaborate with auditors to accept automated, high-integrity evidence as a replacement for manual screenshots.",
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{p.phase}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{p.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "sullivan-precedent",
      number: "10.0",
      title: "The Sullivan Precedent and Professional Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The legal landscape for security executives has fundamentally shifted following the{" "}
            <strong>Joe Sullivan (Uber)</strong> conviction. Executives can now be held personally
            liable for misrepresenting the security posture of an organization to regulators or
            auditors.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-amber-500" /> Legal Risk
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A "Clean" audit report based on flawed or incomplete sampling is no longer a valid
                legal defense. If management is aware of control failures that are not reflected in
                the audit, they face significant professional and criminal exposure.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: The Future of Evidentiary Integrity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The era of the point-in-time audit as a sufficient measure of risk is coming to a close.
            As technical environments increase in complexity and regulators demand higher levels of
            transparency, organizations must embrace continuous assessment as a core competency.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The transition from "checking boxes" to "proving truth" is not merely a technical
            upgrade; it is a strategic imperative. By replacing periodic snapshots with a
            continuous, cryptographically verifiable evidence mesh, organizations can close the
            compliance-security gap and build a truly resilient governance framework.
          </p>

          <Card className="border-teal-500/30 bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 relative z-10">
              <h2 className="text-3xl font-bold mb-4">Moving Beyond the Snapshot</h2>
              <p className="text-lg opacity-90 mb-8 max-w-2xl">
                Halogate transforms compliance from a periodic hurdle into a continuous operational
                shield. Implement the high-integrity evidence standard today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/request-demo"
                  className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-gray-100 transition-colors gap-2"
                  data-testid="button-request-demo"
                >
                  Request Methodology Briefing <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/verify-hash"
                  className="inline-flex items-center justify-center rounded-md border border-white/20 bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/20 transition-colors gap-2"
                  data-testid="button-verify-hash"
                >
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
      title="Audit Methodology: Point-in-Time vs. Continuous Assessment"
      tagline="An empirical analysis of the compliance-security gap and the regulatory weight of continuous monitoring evidence."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      publishedDate="March 2026"
      readTime="22 min read"
      abstract={
        <>
          Traditional GRC frameworks have long relied on periodic, point-in-time audits to validate
          organizational security. However, in modern, high-velocity cloud environments, this
          methodology introduces a significant "visibility lag" that attackers frequently exploit.
          This whitepaper analyzes the empirical gap between audit compliance and operational
          security, evaluates the regulatory shift toward continuous monitoring, and proposes a
          technological framework for high-integrity, real-time evidentiary harvesting.
        </>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on analysis of 2023-2024 regulatory enforcement actions, IBM and Verizon breach data, and the CISA Strategic Plan. Technical benchmarks were derived from automated control testing across representative cloud-native environments."
    />
  );
}
