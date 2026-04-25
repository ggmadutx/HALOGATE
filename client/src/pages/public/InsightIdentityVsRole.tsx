import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  UserCheck,
  ShieldCheck,
  ArrowLeft,
  Key,
  Users,
  ShieldAlert,
  Fingerprint,
  Zap,
  Target,
  FileText,
  Clock,
  Landmark,
  Gavel,
  ShieldMinus,
  Link2,
} from "lucide-react";

export default function InsightIdentityVsRole() {
  useEffect(() => {
    const title = "Identity vs. Role: Why Level 3 Authentication Stops Insider Threats";
    const description =
      "Role-based access control (RBAC) lets anyone with the role access data. Identity-based access requires proving who you are. Learn why FIPS 140-2 Level 3 identity requirements are the new gold standard.";
    const url = "https://halogate.io/insights/identity-vs-role";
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
    { number: "1.0", title: "The RBAC Vulnerability", id: "rbac-vulnerability" },
    { number: "2.0", title: "The Lie: Roles are Sufficient for Security", id: "the-lie" },
    { number: "3.0", title: "The Evidence: Identity Sprawl and Credential Theft", id: "evidence" },
    { number: "4.0", title: "The Liability: Roles Without Accountability", id: "liability" },
    {
      number: "5.0",
      title: "The Solution: Identity-Based Authentication",
      id: "solution-framework",
    },
    { number: "6.0", title: "Technical Pillars: FIPS 140-2 Level 3 Identity", id: "pillars" },
    { number: "7.0", title: "Cryptographic Non-Repudiation", id: "non-repudiation" },
    {
      number: "8.0",
      title: "Implementation Path: From Groups to Individuals",
      id: "implementation",
    },
    { number: "9.0", title: "Conclusion: Identity is the New Perimeter", id: "conclusion" },
  ];

  const citations = [
    {
      title:
        "NIST FIPS 140-2: Security Requirements for Cryptographic Modules (Identity-Based Auth)",
      url: "https://csrc.nist.gov/publications/detail/fips/140/2/final",
      description:
        "Section 4.3 specifying the requirement for identity-based authentication for Level 3 and 4 modules.",
    },
    {
      title: "Microsoft 2023 Digital Defense Report - Identity Attacks",
      url: "https://www.microsoft.com/en-us/security/security-reports/microsoft-digital-defense-report-2023",
      description:
        "Detailed analysis of the rise in credential-based attacks and the failure of traditional RBAC.",
    },
    {
      title: "CISA Zero Trust Maturity Model 2.0",
      url: "https://www.cisa.gov/resources-tools/resources/zero-trust-maturity-model",
      description:
        "Guidelines for moving from network-centric to identity-centric security models.",
    },
    {
      title: "Verizon 2024 Data Breach Investigations Report (DBIR) - Insider Threats",
      url: "https://www.verizon.com/business/resources/reports/dbir/",
      description:
        "Statistical analysis of breaches involving compromised or malicious internal identities.",
    },
    {
      title: "ENISA Report on Non-Human Identities (NHI) and Machine Identity Management",
      url: "https://www.enisa.europa.eu/publications/machine-identity-management",
      description:
        "Regulatory perspectives on the growth of non-human identities and the need for cryptographic anchoring.",
    },
  ];

  const sections = [
    {
      id: "rbac-vulnerability",
      number: "1.0",
      title: "The RBAC Vulnerability",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                <Shield className="h-5 w-5 text-teal-500" /> The Hook
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "Role-based access control lets anyone who has the role access the data.
                Identity-based access requires proving who you are — not just what you claim to be.
                Roles are permissions. Identity is accountability."
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                — Geoffrey Madu, Founder & CEO, Halogate
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Traditional security architectures rely heavily on Role-Based Access Control (RBAC).
            While effective for basic permissions, RBAC creates a significant blind spot: it treats
            all members of a role as interchangeable. In a typical RBAC system, access is granted
            based on membership in a group. If five people share the "DB Admin" role, any action
            taken by that role is difficult to trace back to a specific individual without
            extensive, often modifiable, logs.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This "group-based trust" is the fundamental flaw that insider threats exploit. Whether
            it is a compromised credential used by an external attacker or a disgruntled employee
            acting maliciously, RBAC cannot distinguish between legitimate and malicious use of a
            valid role. The system sees the role, but it doesn't truly see the person.
          </p>
        </div>
      ),
    },
    {
      id: "the-lie",
      number: "2.0",
      title: "The Lie: Roles are Sufficient for Security",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The technology industry has perpetuated a lie for decades: that roles are a sufficient
            proxy for identity. We have built massive identity and access management (IAM) systems
            that are actually just role management systems. We assume that if a user has
            successfully authenticated via a password or a basic MFA prompt, and they belong to the
            correct group, then the action they are taking is authorized.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This lie is convenient because roles are easy to manage and scale. But it ignores the
            reality of credential theft and session hijacking. An attacker doesn't need to "hack"
            your system; they just need to "become" a member of a high-privilege role. Once they
            have that role, they have broad, unmonitored access that looks exactly like normal
            administrative activity.
          </p>
        </div>
      ),
    },
    {
      id: "evidence",
      number: "3.0",
      title: "The Evidence: Identity Sprawl and Credential Theft",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The evidence of RBAC's failure is in the headlines of every major data breach. The 2024
            DBIR report shows that over 80% of breaches involve compromised credentials. Attackers
            are no longer using sophisticated exploits; they are using valid roles. In the 2023 MGM
            breach, the attackers used social engineering to gain a single administrative role,
            which then gave them the keys to the entire casino empire.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <ShieldAlert className="h-5 w-5 text-red-500" /> Shared Risk
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  If multiple users share a role, any action taken by that role is anonymous in the
                  absence of forensic log analysis.
                </p>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h3 className="font-bold mb-2 flex items-center gap-2 text-gray-900 dark:text-white text-sm">
                  <Key className="h-5 w-5 text-red-500" /> Credential Theft
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Stealing a credential with a powerful role grants immediate, broad access that
                  looks like normal activity.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Furthermore, the explosion of Non-Human Identities (NHIs)—API keys, service accounts,
            and AI agents—has created a state of "Identity Sprawl" where roles are granted to
            automated systems with even less oversight than human users. These NHIs are often
            over-privileged and poorly monitored, creating massive backdoors into critical
            infrastructure.
          </p>
        </div>
      ),
    },
    {
      id: "liability",
      number: "4.0",
      title: "The Liability: Roles Without Accountability",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For the CISO, roles without individual accountability are a massive liability. In a
            regulatory deposition or a legal trial, being able to say "the Admin role did it" is an
            admission of a lack of control. Regulators under GDPR and MiCA want to know WHO
            performed an action, WHO authorized it, and HOW you know for certain that it was them.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            If you cannot provide cryptographic proof of identity for administrative actions, you
            are failing the "Standard of Care" required for protecting sensitive data. This is
            especially true for the management of encryption keys and master certificate roots.
            Allowing role-based access to these "Crown Jewels" is a structural deficiency that can
            lead to personal liability for negligence.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                <Gavel className="h-5 w-5 text-amber-500" /> The Legal Standard
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                Under many regulatory frameworks, "Accountability" is a core principle. This
                requires not just knowing that a role was used, but having a non-repudiable link
                between a specific human (or machine) identity and the action taken.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "solution-framework",
      number: "5.0",
      title: "The Solution: Identity-Based Authentication",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The solution is a fundamental shift from role-based to identity-based authentication.
            This is the core requirement of the FIPS 140-2 Level 3 standard. It moves beyond "What
            role do you have?" to "Who are you, and can you prove it with a hardware-bound
            cryptographic key?"
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
              The Three Pillars of Identity-Based Auth
            </h4>
            <div className="space-y-3">
              {[
                {
                  title: "Hardware-Bound Identity",
                  desc: "Every administrator is issued a physical hardware security key (Yubikey) that is uniquely bound to their identity.",
                  icon: Fingerprint,
                },
                {
                  title: "Cryptographic Non-Repudiation",
                  desc: "Every critical action requires a digital signature from the user's hardware key, creating an immutable proof of action.",
                  icon: ShieldCheck,
                },
                {
                  title: "Zero-Trust Integration",
                  desc: "Access is granted only after identity is verified AND context is checked, never just based on role membership.",
                  icon: Target,
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex gap-4 p-4 rounded-lg bg-teal-500/5 border border-teal-500/20"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500">
                    <pillar.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">
                      {pillar.title}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "pillars",
      number: "6.0",
      title: "Technical Pillars: FIPS 140-2 Level 3 Identity",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            FIPS 140-2 Level 3 is the only technical standard that explicitly mandates
            identity-based authentication for cryptographic modules. It recognizes that in
            high-stakes environments, role-based trust is a failure state.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">
                  Identity-Based Auth (Level 3)
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  The module verifies the identity of the specific operator. This prevents an
                  attacker with 'stolen roles' from accessing the module.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-teal-500">
                    <CheckCircle2 className="h-3 w-3" /> Unique user IDs
                  </li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500">
                    <CheckCircle2 className="h-3 w-3" /> Cryptographic challenge-response
                  </li>
                  <li className="flex items-center gap-2 text-[10px] text-teal-500">
                    <CheckCircle2 className="h-3 w-3" /> Hardware-bound credentials
                  </li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">
                  Role-Based Auth (Level 2)
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  The module only verifies that the operator belongs to a role. Any member of the
                  'Admin' role can perform any 'Admin' action.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-[10px] text-red-500">
                    <XCircle className="h-3 w-3" /> Shared group credentials
                  </li>
                  <li className="flex items-center gap-2 text-[10px] text-red-500">
                    <XCircle className="h-3 w-3" /> No individual accountability
                  </li>
                  <li className="flex items-center gap-2 text-[10px] text-red-500">
                    <XCircle className="h-3 w-3" /> Vulnerable to group compromise
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "non-repudiation",
      number: "7.0",
      title: "Cryptographic Non-Repudiation",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The ultimate goal of identity-based access is non-repudiation: the ability to prove that
            a specific individual performed a specific action, and that they cannot deny it later.
            In a Truth Layer architecture, every administrative action is anchored to the
            individual's hardware key.
          </p>
          <div className="space-y-3">
            {[
              {
                title: "Individual Signing",
                desc: "Admins sign every configuration change with their hardware-bound private key.",
                icon: Key,
              },
              {
                title: "Immutable Evidence",
                desc: "The signature is anchored to the Bitcoin blockchain, creating a permanent record of who did what and when.",
                icon: Landmark,
              },
              {
                title: "Eliminating the 'I didn't do it' Defense",
                desc: "Hardware keys require physical presence (touch) and a PIN, making it impossible to claim 'the dog ate my password'.",
                icon: Zap,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex gap-4 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <item.icon className="h-3 w-3" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-xs">
                    {item.title}
                  </div>
                  <p className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "implementation",
      number: "8.0",
      title: "Implementation Path: From Groups to Individuals",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Transitioning to identity-based authentication is a cultural and technical journey. It
            requires moving from the convenience of "group permissions" to the discipline of
            "individual accountability."
          </p>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  step: "1. Identity Audit",
                  desc: "Identify all high-privilege roles and the individuals who currently hold them.",
                  icon: Users,
                },
                {
                  step: "2. Token Distribution",
                  desc: "Issue hardware security keys to all administrators and bind them to their unique identities.",
                  icon: Fingerprint,
                },
                {
                  step: "3. Policy Enforcement",
                  desc: "Configure critical systems to require hardware-backed identity signatures for all changes.",
                  icon: Lock,
                },
                {
                  step: "4. Continuous Monitoring",
                  desc: "Integrate identity proofs into your Truth Layer for real-time, verifiable accountability.",
                  icon: Clock,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-white/10"
                >
                  <h5 className="font-bold text-gray-900 dark:text-white text-sm mb-1 flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-teal-500" /> {item.step}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "conclusion",
      number: "9.0",
      title: "Conclusion: Identity is the New Perimeter",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In the decentralized, autonomous enterprise of 2026, the network perimeter is gone. The
            cloud perimeter is porous. The only remaining perimeter is Identity. If you cannot prove
            with cryptographic certainty who is accessing your data, you are not secure. The shift
            from role-based to identity-based authentication is the only way to stop the insider
            threat and survive the coming era of regulatory enforcement.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            At Halogate, we believe that identity is not just a username and password; it is a
            cryptographic proof. Our solutions are built on the FIPS 140-2 Level 3 standard to
            ensure that your identities are non-repudiable and your accountability is absolute.
            Don't wait for the next MGM or SolarWinds to realize that roles are not enough. Start
            building your identity-centric future today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Card className="flex-1 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Request Demo</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  See how Halogate implements Level 3 Identity-Based Auth for global enterprises.
                </p>
                <a
                  href="/request-demo"
                  className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-semibold text-sm"
                >
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
            <Card className="flex-1 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6 text-center">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">Verify Identity</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                  Visit the Verifier and see how cryptographic identity proofs replace group-based
                  trust.
                </p>
                <a
                  href="/verify-hash"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm"
                >
                  Try the Verifier <ArrowRight className="h-4 w-4" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Identity vs. Role: Why Level 3 Authentication Stops Insider Threats"
      subtitle="Role-based access control lets anyone who has the role access the data. Identity-based access requires proving who you are."
      author="Geoffrey Madu"
      role="Founder & CEO, Halogate"
      date="March 2026"
      readTime="18 min read"
      abstract="Traditional security architectures rely heavily on Role-Based Access Control (RBAC). While effective for basic permissions, RBAC creates a significant blind spot: it treats all members of a role as interchangeable. This whitepaper examines the shift from role-based to identity-based authentication, a requirement codified in the FIPS 140-2 Level 3 standard. We explore how hardware-bound identity tokens, zero-trust architecture, and cryptographic non-repudiation transform the security posture of an organization."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      category="Cryptographic Architecture"
      tags={["Identity-Based Auth", "RBAC", "Zero Trust", "Insider Threat", "FIPS 140-2 Level 3"]}
    />
  );
}
