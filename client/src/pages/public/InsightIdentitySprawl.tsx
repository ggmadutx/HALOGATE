import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  Binary,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileText,
  Fingerprint,
  Gavel,
  Globe,
  History,
  Key,
  Link,
  Lock,
  Network,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InsightIdentitySprawl() {
  useEffect(() => {
    const title =
      "Identity Sprawl: The Proliferation of Non-Human Identities (NHI) in Distributed AI Systems";
    const description =
      "A research-oriented analysis of the explosion of machine-to-machine identities and the resulting architectural challenges for Zero-Trust and GRC frameworks.";
    const url = "https://halogate.io/insights/identity-sprawl";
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
    { number: "1.0", title: "Introduction: The NHI Explosion", id: "nhi-explosion" },
    { number: "2.0", title: "Defining the Non-Human Identity (NHI) Surface", id: "nhi-surface" },
    { number: "3.0", title: "The Ratio Problem: 45 Machines to 1 Human", id: "ratio-problem" },
    {
      number: "4.0",
      title: "Service Accounts and the SolarWinds Precedent",
      id: "solarwinds-case",
    },
    { number: "5.0", title: "DORA and the Governance of ICT Identities", id: "dora-governance" },
    {
      number: "6.0",
      title: "NIST SP 800-63-4: The Evolution of Identity Standards",
      id: "nist-evolution",
    },
    { number: "7.0", title: "Identity in Agentic AI Architectures", id: "agentic-ai" },
    {
      number: "8.0",
      title: "Cryptographic Provenance for Machine Actors",
      id: "cryptographic-provenance",
    },
    {
      number: "9.0",
      title: "Lifecycle Management: From Onboarding to Decommissioning",
      id: "lifecycle-management",
    },
    {
      number: "10.0",
      title: "The Role of Verifiable Credentials in Zero-Trust",
      id: "verifiable-credentials",
    },
    { number: "11.0", title: "Conclusion: Identity as the Final Perimeter", id: "conclusion" },
  ];

  const citations = [
    {
      title: "Okta Security Incident (October 2023): Tracking the NHI Threat",
      url: "https://www.okta.com/blog/2023/11/tracking-the-recent-security-incident/",
      description:
        "Analysis of a breach involving a stolen session token for a service account, highlighting NHI vulnerabilities.",
    },
    {
      title: "Cyberark 2023 Identity Security Threat Landscape Report",
      url: "https://www.cyberark.com/resources/threat-landscape-report",
      description:
        "Research showing that machine identities outnumber human identities by 45:1 in typical enterprises.",
    },
    {
      title: "NIST SP 800-63-4: Digital Identity Guidelines (Draft)",
      url: "https://pages.nist.gov/800-63-4/",
      description:
        "Expanding identity standards to include machine-to-machine (M2M) and non-human actors.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description:
        "Requires financial entities to maintain high standards of identity governance for all ICT actors.",
    },
    {
      title: "SEC S-P Rule: Protecting Customer Information",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description:
        "Updated rules requiring firms to monitor and secure all identities with access to consumer data.",
    },
    {
      title: "The SolarWinds Attack: A Supply Chain and Identity Crisis",
      url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a",
      description:
        "Details on how attackers leveraged over-privileged service accounts for lateral movement.",
    },
  ];

  const sections = [
    {
      id: "nhi-explosion",
      number: "1.0",
      title: "Introduction: The NHI Explosion",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The traditional model of Identity and Access Management (IAM) has historically been
            human-centric, focusing on the security of usernames, passwords, and biometrics.
            However, the rapid proliferation of cloud-native architectures, microservices, and
            agentic AI has triggered an explosion of Non-Human Identities (NHIs).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NHIs—including API keys, service accounts, CI/CD secrets, and autonomous AI agents—now
            represent the majority of identities within the enterprise estate. Unlike human
            identities, NHIs are often over-privileged, under-monitored, and lack clear ownership,
            creating a "Shadow Identity" problem that has become a primary target for sophisticated
            threat actors. This research examines the architectural challenges of Identity Sprawl
            and the requirement for a new, cryptographic governance framework for machine actors.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Cpu className="h-5 w-5 text-teal-500" /> The New Perimeter
              </h4>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                In a distributed AI system, the machine identity is the new perimeter. If an
                autonomous agent can be compromised or manipulated, its access becomes the
                attacker's access—without ever triggering a traditional human-centric MFA prompt.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "nhi-surface",
      number: "2.0",
      title: "Defining the Non-Human Identity (NHI) Surface",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NHI surface is diverse and often fragmented across multiple cloud environments. A
            comprehensive NHI census must include: 1) Service Accounts (Cloud-native and on-prem),
            2) API Keys and Secrets, 3) OAuth Tokens and Scopes, 4) Workload Identities in
            Kubernetes, and 5) AI Agent Credentials.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-teal-500" /> DevOps Identities
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• CI/CD pipeline secrets</li>
                  <li>• Infrastructure-as-Code (IaC) runners</li>
                  <li>• Automated deployment service principals</li>
                  <li>• Build system tokens</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-teal-500" /> AI & Automation
                </h5>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <li>• LLM API keys</li>
                  <li>• RAG system service accounts</li>
                  <li>• Autonomous agent session tokens</li>
                  <li>• Model training workload identities</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "ratio-problem",
      number: "3.0",
      title: "The Ratio Problem: 45 Machines to 1 Human",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Empirical research from Cyberark indicates that machine identities outnumber human
            identities by a ratio of 45:1 in typical enterprise environments. This creates a
            fundamental governance imbalance. Organizations spend 90% of their IAM budget on the 2%
            of identities that are human, while leaving the 98% that are machines largely
            unmonitored.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "Identity Imbalance" is a systemic risk. Machines move faster, handle higher data
            volumes, and are often granted "privileged access" by default to ensure operational
            continuity.
          </p>
        </div>
      ),
    },
    {
      id: "solarwinds-case",
      number: "4.0",
      title: "Service Accounts and the SolarWinds Precedent",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The SolarWinds attack (SUNBURST) demonstrated the devastating potential of
            over-privileged NHIs. Attackers leveraged compromised service accounts with broad
            administrative privileges to move laterally through victim networks, bypassing
            traditional perimeter defenses.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <ShieldAlert className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">Privilege Creep</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                The SolarWinds precedent proved that a single 'forgotten' service account with
                excessive permissions is a latent liability that can invalidate years of investment
                in human MFA.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "dora-governance",
      number: "5.0",
      title: "DORA and the Governance of ICT Identities",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The EU's Digital Operational Resilience Act (DORA) explicitly mandates that financial
            entities maintain high standards of identity governance for all "ICT actors." Crucially,
            the regulation does not distinguish between human and machine actors.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This means that for DORA-regulated entities, Identity Sprawl is not just a security
            problem; it is a regulatory violation. Auditors are now expected to review NHI
            registries, rotation policies, and privilege levels with the same rigor previously
            reserved for human employees.
          </p>
        </div>
      ),
    },
    {
      id: "nist-evolution",
      number: "6.0",
      title: "NIST SP 800-63-4: The Evolution of Identity Standards",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The draft version of NIST SP 800-63-4 reflects this evolution, significantly expanding
            its scope to include machine-to-machine (M2M) and non-human actors. The guidelines move
            toward a "subject-agnostic" model where identity proofing and authentication standards
            are applied based on risk level rather than actor type.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This shift validates the requirement for NHI governance as a core component of federal
            and enterprise security architectures.
          </p>
        </div>
      ),
    },
    {
      id: "agentic-ai",
      number: "7.0",
      title: "Identity in Agentic AI Architectures",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Agentic AI systems—where autonomous agents interact with each other and external
            APIs—represent the next wave of identity sprawl. Each agent requires a unique identity
            to access knowledge bases, execute code, and move data.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4 text-teal-500" /> Identity Attribution
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Agents must be traceable to a specific human 'owner' or 'supervisor' to ensure
                  accountability under emerging AI liability frameworks.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  <History className="h-4 w-4 text-teal-500" /> Ephemeral Sessions
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  AI agents should operate with short-lived session tokens rather than static API
                  keys, minimizing the impact of a potential compromise.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "cryptographic-provenance",
      number: "8.0",
      title: "Cryptographic Provenance for Machine Actors",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Taming the sprawl requires moving from "Static Credentials" to "Cryptographic
            Provenance." Every machine actor should have a "Birth Certificate"—a cryptographically
            signed identity anchored to a hardware-backed root of trust (e.g., TPM or HSM).
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This allows for the implementation of "Machine MFA," where every request from an NHI
            must be accompanied by a signed witness of its current compliance status and authorized
            intent.
          </p>
        </div>
      ),
    },
    {
      id: "lifecycle-management",
      number: "9.0",
      title: "Lifecycle Management: From Onboarding to Decommissioning",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            NHIs require a lifecycle management process identical in rigor to human employees. This
            includes: 1) Automated discovery and registration, 2) Ownership attribution, 3) Regular
            privilege attestation, 4) Mandatory credential rotation, and 5) Verified
            decommissioning.
          </p>
          <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
            <Archive className="h-6 w-6 text-teal-500 shrink-0" />
            <div>
              <p className="font-bold mb-1">The Zombie Identity Risk</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Decommissioning is the most critical and often neglected phase. 'Zombie' identities
                from retired projects are the #1 source of exploited NHIs in modern breaches.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "verifiable-credentials",
      number: "10.0",
      title: "The Role of Verifiable Credentials in Zero-Trust",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The future of Zero-Trust for NHIs lies in the adoption of Verifiable Credentials (VCs).
            An NHI can present a VC that contains its identity, its authorized scopes, and a
            real-time proof of its compliance status.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This creates a "Truth Layer" for identity interactions, where the receiving system does
            not trust the request because of the key, but because of the verifiable attributes
            attached to the identity.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "11.0",
      title: "Conclusion: Identity as the Final Perimeter",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As the perimeter dissolves into a sea of API calls and autonomous interactions, identity
            becomes the final and only stable perimeter. The explosion of Non-Human Identities is
            the ultimate challenge for 2026 security architectures. Organizations that continue to
            ignore the sprawl are building on a foundation of unmanaged risk.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we provide the tools to witness, verify, and govern your entire identity
            estate—human and machine alike. Don't let your machine identities become the silent
            threat to your compliance. Shift to cryptographic NHI governance today.
          </p>
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Master Your Non-Human Perimeter</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Tame identity sprawl and bring your machine actors under the same rigor as your
                people.
              </p>
              <div className="flex justify-center gap-4">
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <a href="/request-demo">Request Strategy Session</a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                >
                  <a href="/verify-hash">Explore Truth Layer</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Identity Sprawl: Proliferation of Non-Human Identities"
      tagline="A research-oriented analysis of the explosion of machine-to-machine identities and architectural challenges for Zero-Trust."
      readTime="18 min read"
      publishedDate="March 2026"
      abstract={
        <p>
          In 2026, Non-Human Identities (NHIs)—including API keys, service accounts, and autonomous
          AI agents—outnumber human identities by a ratio of 45:1. This explosion of
          machine-to-machine interactions has created a massive "Identity Sprawl" that remains
          largely unmanaged by traditional human-centric IAM frameworks. This paper analyzes the
          systemic risks of over-privileged NHIs, the regulatory requirements for machine identity
          governance under DORA and SEC rules, and the role of cryptographic provenance and
          verifiable credentials in securing the autonomous stack.
        </p>
      }
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
      methodologyNote="This research is based on a synthesis of NIST SP 800-63-4 standards, DORA Article 16 requirements, SEC S-P Rule amendments, and empirical breach data from the Okta and SolarWinds incidents."
    />
  );
}
