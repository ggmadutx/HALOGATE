import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  FileText,
  Clock,
  Calendar,
  UserCheck,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Key,
  Users,
  ShieldAlert,
  Fingerprint,
  Zap,
  Target
} from "lucide-react";

export default function InsightIdentityVsRole() {
  useEffect(() => {
    document.title = "Identity vs. Role: Why Level 3 Authentication Stops Insider Threats | Halogate Research";
    const descriptionContent = "Role-based access control (RBAC) lets anyone with the role access data. Identity-based access requires proving who you are. Learn why FIPS 140-2 Level 3 identity requirements are the new gold standard.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
    
    return () => {
      document.title = "Halogate";
    };
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "Identity vs. Role" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-identity-vs-role">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 15 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Identity vs. Role: Why Level 3 Authentication Stops Insider Threats
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Role-based access control lets anyone who has the role access the data. Identity-based access requires proving who you are — not just what you claim to be.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Roles are permissions. Identity is accountability."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Traditional security architectures rely heavily on Role-Based Access Control (RBAC). While effective for basic permissions, RBAC creates a significant blind spot: it treats all members of a role as interchangeable. If a "Senior Admin" credential is compromised, or if a disgruntled admin decides to act, the system cannot distinguish between legitimate and malicious use.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper examines the shift from role-based to identity-based authentication, a requirement codified in the FIPS 140-2 Level 3 standard. We explore how hardware-bound identity tokens, zero-trust architecture, and cryptographic non-repudiation transform the security posture of an organization, effectively neutralizing the most common insider threat vectors.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Identity-Based Auth</Badge>
                <Badge variant="secondary">RBAC</Badge>
                <Badge variant="secondary">Zero Trust</Badge>
                <Badge variant="secondary">Insider Threat</Badge>
                <Badge variant="secondary">FIPS 140-2 Level 3</Badge>
                <Badge variant="secondary">Non-repudiation</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Users className="h-7 w-7 text-teal-500" /> 1. The RBAC Vulnerability
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In a typical RBAC system, access is granted based on membership in a group. This "group-based trust" is the fundamental flaw that insider threats exploit.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-red-500" /> Shared Risk
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">If five people share the "DB Admin" role, any action taken by that role is difficult to trace back to a specific individual without extensive, often modifiable, logs.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Key className="h-5 w-5 text-red-500" /> Credential Theft
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Attackers don't hack systems; they log in. Stealing a credential with a powerful role grants immediate, broad access that looks like normal activity.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <UserCheck className="h-7 w-7 text-blue-500" /> 2. FIPS 140-2 Level 3 Identity Requirements
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              FIPS 140-2 Level 3 demands a higher standard: <strong>Identity-Based Authentication</strong>. This means the cryptographic module must verify the identity of the specific operator, not just their role.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4">Hardware-Bound Identity</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  The most effective way to meet this requirement is through hardware security keys (like Yubikeys) or smart cards that are bound to a specific individual.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-sm">
                    <Fingerprint className="h-4 w-4 text-blue-500" /> 
                    <span>Something you HAVE (the physical key) + Something you KNOW (a PIN)</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                    <Lock className="h-4 w-4 text-blue-500" /> 
                    <span>Private keys that never leave the hardware module</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm">
                    <Zap className="h-4 w-4 text-blue-500" /> 
                    <span>Cryptographic proof of every signature or decryption action</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <ShieldCheck className="h-7 w-7 text-purple-500" /> 3. Cryptographic Non-Repudiation
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The ultimate goal of identity-based access is non-repudiation: the ability to prove that a specific individual performed a specific action, and that they cannot deny it later.
            </p>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <p className="font-bold mb-2">Audit vs. Evidence</p>
                <p className="text-sm text-gray-600">A log saying "Admin accessed file" is an audit. A cryptographic signature saying "John Doe's Hardware Key #123 signed this access request at 14:02:01" is evidence.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <p className="font-bold mb-2">Eliminating the "I didn't do it" Defense</p>
                <p className="text-sm text-gray-600">When every critical action requires a cryptographic signature from a hardware-bound key, an insider cannot claim their credentials were stolen or that someone else was using their terminal.</p>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Eliminate Insider Risks Today</h2>
              <p className="text-xl mb-8 opacity-90">
                Move beyond roles and start verifying identity with Halogate's Level 3 solutions.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Demo
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-hash">
                    Verify Identity Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <p className="font-bold">Geoffrey Madu</p>
                <p className="text-sm text-gray-500">Founder & CEO, Halogate</p>
              </div>
            </div>
            <Link href="/insights">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Insights
              </Button>
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
