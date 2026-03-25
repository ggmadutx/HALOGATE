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
  Shield,
  ShieldCheck,
  Lock,
  Server,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Scale,
  Zap,
  ChevronRight
} from "lucide-react";

export default function InsightFIPS1402() {
  useEffect(() => {
    document.title = "FIPS 140-2 Level 3: Enterprise-Grade vs. Amateur Security | Halogate Research";
    const descriptionContent = "Not all encryption is equal. FIPS 140-2 Level 3 is the standard that separates defensible from indefensible. Learn why it's critical for healthcare, finance, and government compliance.";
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
        { label: "FIPS 140-2 Level 3" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-fips-1402">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 16 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              FIPS 140-2 Level 3: The Red Line Between Enterprise-Grade and Amateur-Hour Security
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Not all encryption is equal. FIPS 140-2 Level 3 is the standard that separates defensible from indefensible.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Encryption without validated hardware is just a promise waiting to be broken."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                In the modern regulatory landscape, simply stating that data is "encrypted" is no longer sufficient for high-stakes compliance. Regulators in finance, healthcare, and government increasingly demand proof that the cryptographic modules themselves are secure against both logical and physical attacks.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper explores the FIPS 140-2 standard, focusing on the critical distinctions of Level 3. We analyze the requirements for tamper-evidence, identity-based authentication, and physical protection that define this tier. We also examine how FIPS 140-2 Level 3 aligns with global frameworks like MiCA and DORA, providing a roadmap for organizations to select defensible cryptographic infrastructure.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">FIPS 140-2</Badge>
                <Badge variant="secondary">Cryptography</Badge>
                <Badge variant="secondary">HSM</Badge>
                <Badge variant="secondary">Compliance</Badge>
                <Badge variant="secondary">MiCA</Badge>
                <Badge variant="secondary">DORA</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Shield className="h-7 w-7 text-teal-500" /> 1. What is FIPS 140-2?
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The Federal Information Processing Standard (FIPS) 140-2 is a U.S. government computer security standard used to approve cryptographic modules. While it originated in the U.S., it has become the de facto global benchmark for cryptographic security.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Any organization handling sensitive government data, or operating in highly regulated sectors like banking and healthcare, often finds FIPS 140-2 compliance as a non-negotiable requirement for their security vendors.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Server className="h-7 w-7 text-blue-500" /> 2. The 4 Security Levels Explained
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {[
                { level: "Level 1", desc: "Software-only encryption with no physical security requirements." },
                { level: "Level 2", desc: "Adds requirements for tamper-evident coatings or seals." },
                { level: "Level 3", desc: "Requires physical tamper resistance and identity-based authentication.", highlight: true },
                { level: "Level 4", desc: "Provides the highest level of protection, including environmental failure protection." }
              ].map((item, idx) => (
                <Card key={idx} className={item.highlight ? "border-teal-500/50 bg-teal-500/5" : ""}>
                  <CardContent className="py-6">
                    <h3 className="font-bold text-lg mb-2">{item.level}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Lock className="h-7 w-7 text-purple-500" /> 3. Level 3 Requirements
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Level 3 is where the "Red Line" is drawn for enterprise security. It introduces three critical domains of protection:
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <ShieldCheck className="h-6 w-6 text-purple-500 shrink-0" />
                <div>
                  <p className="font-bold">Physical Tamper Resistance</p>
                  <p className="text-sm text-gray-600">The module must be encased in a hard, opaque potting material that makes it impossible to access the internal components without destroying the device or leaving clear evidence of tampering.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <CheckCircle2 className="h-6 w-6 text-purple-500 shrink-0" />
                <div>
                  <p className="font-bold">Identity-Based Authentication</p>
                  <p className="text-sm text-gray-600">Unlike Level 2 (which only requires role-based auth), Level 3 requires the module to authenticate the identity of the specific operator performing a function.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <Zap className="h-6 w-6 text-purple-500 shrink-0" />
                <div>
                  <p className="font-bold">CSP Zeroization</p>
                  <p className="text-sm text-gray-600">The module must automatically zeroize (delete) all Critical Security Parameters (CSPs) if it detects a physical breach.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Scale className="h-7 w-7 text-amber-500" /> 4. Global Regulatory Alignment
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              While FIPS 140-2 is a North American standard, its technical requirements are mirrored in European regulations:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <ChevronRight className="h-5 w-5 text-amber-500 mt-1" />
                <span><strong>MiCA (Markets in Crypto-Assets):</strong> Requires "strong internal control mechanisms" for CASPs. FIPS 140-2 Level 3 HSMs are the industry standard for meeting these requirements for private key storage.</span>
              </li>
              <li className="flex items-start gap-3">
                <ChevronRight className="h-5 w-5 text-amber-500 mt-1" />
                <span><strong>DORA (Digital Operational Resilience Act):</strong> Mandates robust ICT security. Hardware-backed encryption is a core component of the "protection and prevention" pillar.</span>
              </li>
            </ul>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Don't Settle for Amateur Security</h2>
              <p className="text-xl mb-8 opacity-90">
                Upgrade to FIPS 140-2 Level 3 protection for your most sensitive cryptographic assets.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Demo
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-hash">
                    Verify Hash
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Shield className="h-6 w-6 text-gray-400" />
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
