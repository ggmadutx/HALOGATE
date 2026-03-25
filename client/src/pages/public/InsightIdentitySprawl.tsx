import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  Fingerprint,
  Gavel,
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
} from "lucide-react"

export default function InsightIdentitySprawl() {
  useEffect(() => {
    const title = "Identity Sprawl: The Explosion of Non-Human Identities (NHI)";
    const description = "Understanding the explosion of Non-Human Identities in 2026 and how to manage the resulting security and compliance risks.";
    const url = "https://halogate.io/insights/identity-sprawl";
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
    { number: "1.0", title: "The Hook: The Ghost in the Machine", id: "hook" },
    { number: "2.0", title: "The Lie: IAM is for Humans Only", id: "the-lie" },
    { number: "3.0", title: "The Evidence: NHI Breaches and Regulatory Blind Spots", id: "the-evidence" },
    { number: "4.0", title: "The Liability: The Unaudited Perimeter", id: "the-liability" },
    { number: "5.0", title: "The Solution Framework: Cryptographic NHI Governance", id: "solution-framework" },
    { number: "6.0", title: "Implementation Path: Taming the Sprawl", id: "implementation-path" },
    { number: "7.0", title: "Conclusion: Identity as the New Truth", id: "conclusion" },
  ];

  const citations = [
    {
      title: "Okta Security Incident (October 2023): Tracking the NHI Threat",
      url: "https://www.okta.com/blog/2023/11/tracking-the-recent-security-incident/",
      description: "Analysis of a breach involving a stolen session token for a service account, highlighting NHI vulnerabilities.",
    },
    {
      title: "Cyberark 2023 Identity Security Threat Landscape Report",
      url: "https://www.cyberark.com/resources/threat-landscape-report",
      description: "Research showing that machine identities outnumber human identities by 45:1 in typical enterprises.",
    },
    {
      title: "NIST SP 800-63-4: Digital Identity Guidelines (Draft)",
      url: "https://pages.nist.gov/800-63-4/",
      description: "Expanding identity standards to include machine-to-machine (M2M) and non-human actors.",
    },
    {
      title: "DORA Regulation (EU 2022/2554) - ICT Risk Management",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
      description: "Requires financial entities to maintain high standards of identity governance for all ICT actors.",
    },
    {
      title: "SEC S-P Rule: Protecting Customer Information",
      url: "https://www.sec.gov/news/press-release/2024-55",
      description: "Updated rules requiring firms to monitor and secure all identities with access to consumer data.",
    },
    {
      title: "The SolarWinds Attack: A Supply Chain and Identity Crisis",
      url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a",
      description: "Details on how attackers leveraged over-privileged service accounts for lateral movement.",
    },
  ];

  const sections = [
    {
      id: "hook",
      number: "1.0",
      title: "The Hook: The Ghost in the Machine",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The NHI Crisis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Your human employees have 1 identity each. Your AI agents, service accounts, and API keys have thousands. None of them are audited."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, a mid-sized fintech firm discovers that a set of API keys, created four years ago for a decommissioned cloud project, has been used to exfiltrate 400,000 customer records. The keys had "God Mode" permissions across the production environment. They were never rotated, never monitored, and—critically—never associated with a human owner. This is "Identity Sprawl," and it is the fastest-growing attack surface in the modern enterprise.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While CISOs have spent millions on MFA (Multi-Factor Authentication) and SSO (Single Sign-On) for their human employees, a silent population of Non-Human Identities (NHIs) has exploded. AI agents, CI/CD pipelines, service accounts, and cloud secrets now outnumber human identities by a ratio of 50:1. Yet, in most organizations, these machine actors are managed via spreadsheets, hard-coded environment variables, and unencrypted config files.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            We are effectively guarding the front door with elite security guards while leaving the 50 service elevators wide open and unmonitored. As the perimeter dissolves into a sea of API calls and autonomous agent interactions, the lack of NHI governance is no longer just a security risk—it's a massive regulatory blind spot.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: IAM is for Humans Only",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The industry has perpetuated a dangerous lie: that IAM (Identity and Access Management) is a "people problem." For decades, identity security has focused on the human element—passwords, biometrics, and behavioral analytics. Machine identities were treated as "plumbing"—static credentials that "just work" in the background.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is a lie. NHIs are identities in every legal and security sense of the word. They have access to data, they execute transactions, and they make decisions. Treating them as secondary to human identities is like auditing a company's finances by only looking at the CEO's credit card and ignoring the entire automated payroll and procurement systems.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-teal-500" /> The Identity Imbalance
              </h4>
              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div className="p-4 border rounded-lg bg-blue-500/5 border-blue-500/20">
                  <p className="font-bold text-blue-600 mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4" /> Human Identity (The Focus)
                  </p>
                  <ul className="text-xs space-y-2 text-gray-600 dark:text-gray-400">
                    <li>• Population: 1,000</li>
                    <li>• Security: MFA, SSO, IGA</li>
                    <li>• Monitoring: 24/7 SIEM alert</li>
                    <li>• Lifecycle: Onboard/Offboard by HR</li>
                  </ul>
                  <p className="text-[10px] text-blue-500 mt-2">Status: Over-Secured (Relative to Risk)</p>
                </div>
                <div className="p-4 border rounded-lg bg-red-500/5 border-red-500/20">
                  <p className="font-bold text-red-600 mb-2 flex items-center gap-2">
                    <Fingerprint className="h-4 w-4" /> Non-Human Identity (The Reality)
                  </p>
                  <ul className="text-xs space-y-2 text-gray-600 dark:text-gray-400">
                    <li>• Population: 50,000+</li>
                    <li>• Security: Static API Keys, Long-lived tokens</li>
                    <li>• Monitoring: Zero or fragmented logs</li>
                    <li>• Lifecycle: "Set and Forget" by Devs</li>
                  </ul>
                  <p className="text-[10px] text-red-500 mt-2">Status: The Undefended Perimeter</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The lie persists because NHIs are hard. They don't have biometrics. They don't answer MFA prompts. They require automated, programmatic governance that most IAM platforms were never built to provide. But in a 2026 stack, an AI agent with an API key is more dangerous than an employee with a password. It's time to stop the human obsession and start the machine audit.
          </p>
        </div>
      ),
    },
    {
      id: "the-evidence",
      number: "3.0",
      title: "The Evidence: NHI Breaches and Regulatory Blind Spots",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of the NHI crisis is documented in the major breaches of the last three years. The Okta incident of October 2023 was a landmark: attackers stole a session token for a service account within Okta's customer support system. This wasn't a password theft; it was a non-human identity theft. Similarly, the SolarWinds attack succeeded because the hackers compromised over-privileged service accounts that lacked granular identity governance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Regulators are waking up. The EU's Digital Operational Resilience Act (DORA) and the SEC's updated S-P Rule explicitly require financial entities to manage *all* identities with access to critical systems. NIST SP 800-63-4 is being drafted specifically to address the machine identity gap. If your SOC 2 audit only covers human identities, it is no longer a valid representation of your security posture.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">The NHI Evidence Matrix</h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { 
                  title: "Cyberark Threat Report", 
                  evidence: "Machine identities now outnumber human identities 45:1. 68% of NHIs have access to sensitive data but lack rotation or MFA.",
                  link: "https://www.cyberark.com/resources/threat-landscape-report",
                  icon: TrendingUp 
                },
                { 
                  title: "DORA Regulation (EU)", 
                  evidence: "Mandates strict access control and identity governance for all ICT actors. Doesn't distinguish between human and machine.",
                  link: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2554",
                  icon: Gavel 
                },
                { 
                  title: "Okta NHI Breach", 
                  evidence: "Proved that a single stolen service token can bypass MFA and SSO for the entire customer support stack.",
                  link: "https://www.okta.com/blog/2023/11/tracking-the-recent-security-incident/",
                  icon: Shield 
                },
                { 
                  title: "NIST 800-63-4 (Draft)", 
                  evidence: "New federal standard for digital identity includes 'Machine Actors' as primary subjects for authentication and lifecycle management.",
                  link: "pages.nist.gov/800-63-4/",
                  icon: Search 
                },
              ].map((item) => (
                <Card key={item.title} className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <item.icon className="h-4 w-4 text-teal-500" /> {item.title}
                    </h5>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{item.evidence}</p>
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-[10px] text-teal-600 hover:underline flex items-center gap-1">
                      Verify Citation <ArrowRight className="h-2 w-2" />
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The message is clear: if you can't identify it, you can't secure it. And if you can't secure it, you are liable for its actions. The "Shadow NHI" population is no longer a technical debt; it is a legal liability.
          </p>
        </div>
      ),
    },
    {
      id: "the-liability",
      number: "4.0",
      title: "The Liability: The Unaudited Perimeter",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In an AI-driven world, Identity Sprawl is a liability amplifier. When an autonomous agent uses an over-privileged service account to access a database, it leaves a fragmented audit trail. If that agent then "hallucinates" and exfiltrates data, the CISO will be asked a simple question: "Why did that agent have access to that data, and who authorized it?"
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If the answer is "it's a service account we created for a legacy project," that is an admission of failure in internal controls. The SEC's enforcement against SolarWinds established that CISOs are personally liable for the integrity of their reporting systems. If your reporting system ignores 98% of the identities in your stack, your reporting is fundamentally flawed.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" /> The Privilege Creep Trap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                A service account created for "read-only" access in 2022 is upgraded to "read-write" for a weekend task in 2024. The task ends, but the permission remains. In 2026, an attacker compromises that account. This is not a "hack"; it is a failure of identity lifecycle management.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The Delaware Court's focus on "fiduciary duty of oversight" means that boards must ensure their executives are managing the *real* risks, not just the visible ones. Identity Sprawl is the ultimate "invisible risk." Failing to address it is a breach of the duty to maintain a functioning system of internal controls.
          </p>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution Framework: Cryptographic NHI Governance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Taming the sprawl requires moving from *Static Secrets* to *Dynamic Cryptographic Identity*. We must treat every machine actor as a first-class citizen in our security architecture.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Key className="h-4 w-4 text-teal-500" /> 1. Just-in-Time (JIT) Secrets
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Kill the static API key. Replace it with ephemeral, short-lived tokens that expire the moment the specific task is complete.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-teal-500" /> 2. Cryptographic Provenance
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Every NHI action must be cryptographically signed. This creates a "Machine Birth Certificate" that ties every action to a verified identity.
                </p>
              </CardContent>
            </Card>
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h5 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-500" /> 3. Continuous Audit
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Automated discovery engines must scan the stack 24/7 to identify and rotate "Shadow NHIs" before they can be exploited.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This framework replaces "Hope-Based Governance" with "Math-Based Governance." It allows you to prove to a regulator that your NHI population is fully governed, even as it scales to millions of actors.
          </p>
        </div>
      ),
    },
    {
      id: "implementation-path",
      number: "6.0",
      title: "Implementation Path: Taming the Sprawl",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Taming identity sprawl is not a weekend project; it is a structural shift in how your organization manages trust. The path forward follows four phases:
          </p>
          <div className="space-y-4">
            {[
              { step: "Phase I: The Shadow Census", action: "Deploy NHI discovery tools to map every API key, service account, and CI/CD secret. Expect to find 10x more than your current IAM registry." },
              { step: "Phase II: Rotation Enforcement", action: "Mandate rotation for all machine credentials. Move high-risk service accounts to 24-hour TTL (Time-to-Live) windows." },
              { step: "Phase III: Cryptographic Witnessing", action: "Integrate a Witnessing Service (like Halogate's Truth Layer) that anchors machine identity lifecycle events to an immutable ledger." },
              { step: "Phase IV: Zero Trust NHI", action: "Implement 'Machine-to-Machine' authentication where every request requires a signed witness of the requester's current compliance status." },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">{idx + 1}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 dark:text-white text-sm">{item.step}</div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.action}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            By the end of Phase IV, your NHI population is no longer a sprawl—it is a governed, cryptographically verifiable workforce.
          </p>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "7.0",
      title: "Conclusion: Identity as the New Truth",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the autonomous stack of 2026, identity is the only perimeter that matters. The explosion of Non-Human Identities is the ultimate test of an organization's commitment to "Zero Trust." If you aren't governing your machines as strictly as your people, you aren't doing IAM; you're just doing HR.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The "Shadow NHI" population is a liability that can no longer be ignored. By adopting a Cryptographic Identity Framework, organizations can turn their machine identities from a silent threat into a verifiable pillar of their GRC program.
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-bold">
            Trust the math, not the machine.
          </p>
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center">
                <Link className="h-6 w-6 text-teal-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">NHI Governance</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">Zero Trust</Badge>
              <Badge variant="outline" className="text-teal-500 border-teal-500/20">DORA</Badge>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Identity Sprawl: The Explosion of Non-Human Identities in Your 2026 Stack"
      subtitle="Your human employees have 1 identity each. Your AI agents, service accounts, and API keys have thousands. None of them are audited."
      author="Geoffrey Madu"
      date="March 2026"
      category="AI Governance"
      readTime="18 min read"
      abstract="The enterprise perimeter has dissolved into a sea of Non-Human Identities (NHIs). Service accounts, API keys, CI/CD pipelines, and now autonomous AI agents represent the fastest-growing attack surface in the modern stack. By 2026, NHIs are expected to outnumber human identities by a ratio of 50:1. This paper examines the 'Identity Sprawl' crisis. We demonstrate why traditional IAM (Identity and Access Management) systems fail to manage NHIs and how this sprawl creates massive regulatory blind spots under SOC 2 and DORA. We propose a Cryptographic Identity Framework to bring NHIs under the same level of scrutiny as human employees."
      tableOfContents={tableOfContents}
      citations={citations}
      sections={sections}
    />
  );
}
