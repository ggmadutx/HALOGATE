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
  Trash2,
  ShieldCheck,
  Lock,
  ArrowLeft,
  FileSearch,
  CheckCircle2,
  Scale,
  Zap,
  Target,
  Database
} from "lucide-react";

export default function InsightFunctionalErasure() {
  useEffect(() => {
    document.title = "Functional Erasure: The Legal Standard for 'Beyond Recovery' | Halogate Research";
    const descriptionContent = "GDPR doesn't require physical destruction. It requires that data be functionally unrecoverable. Learn why cryptographic erasure is the most efficient path to verifiable compliance.";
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
        { label: "Functional Erasure" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-functional-erasure">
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
              Functional Erasure: The Legal Standard for 'Beyond Recovery' That Most IT Teams Miss
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              GDPR doesn't require physical destruction of media. It requires that data be functionally unrecoverable. Here's what that means technically.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Data is not deleted until it is cryptographically impossible to retrieve."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The "Right to be Forgotten" (Article 17 of the GDPR) has created a significant technical challenge for organizations. While many IT teams rely on simple database deletes, these actions rarely meet the legal standard of erasure, as data often persists in backups, logs, and unallocated disk space.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper explores the concept of "Functional Erasure." We analyze the NIST SP 800-88 guidelines for media sanitization and examine how cryptographic erasure provides a scalable, verifiable path to compliance. We conclude with a framework for building a verifiable erasure program that satisfies both technical auditors and legal regulators.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Functional Erasure</Badge>
                <Badge variant="secondary">GDPR Article 17</Badge>
                <Badge variant="secondary">NIST SP 800-88</Badge>
                <Badge variant="secondary">Cryptographic Erasure</Badge>
                <Badge variant="secondary">Data Sovereignty</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Trash2 className="h-7 w-7 text-teal-500" /> 1. What "Erasure" Legally Requires
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In a legal context, particularly under GDPR, "erasure" does not necessarily mean the physical destruction of every bit on every platter. It means the data must be rendered "beyond recovery" using reasonable means.
            </p>
            <div className="space-y-4 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" /> Irretrievability
                </p>
                <p className="text-sm text-gray-600">The primary requirement is that the data cannot be reconstructed or accessed, even with forensic tools.</p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <p className="font-bold mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" /> Verifiability
                </p>
                <p className="text-sm text-gray-600">You must be able to prove that the erasure occurred. An "Update table set is_deleted = true" is not verifiable erasure.</p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <FileSearch className="h-7 w-7 text-blue-500" /> 2. NIST SP 800-88: The Gold Standard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The National Institute of Standards and Technology (NIST) provides the standard framework for media sanitization (SP 800-88), defining three levels of sanitization:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-blue-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2">Clear</h3>
                  <p className="text-sm text-gray-600">Overwriting data with non-sensitive data using standard read/write commands.</p>
                </CardContent>
              </Card>
              <Card className="border-blue-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2">Purge</h3>
                  <p className="text-sm text-gray-600">More advanced methods (like degaussing or firmware commands) to render data unrecoverable even against laboratory forensics.</p>
                </CardContent>
              </Card>
              <Card className="border-blue-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2">Destroy</h3>
                  <p className="text-sm text-gray-600">Physical destruction of the media (shredding, incineration, melting).</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Lock className="h-7 w-7 text-purple-500" /> 3. Cryptographic Erasure: The Modern Path
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In cloud and multi-tenant environments, physical destruction or overwriting is often impossible or impractical. <strong>Cryptographic Erasure (Crypto-Shredding)</strong> is the alternative:
            </p>
            <Card className="mb-8 border-purple-500/20 bg-purple-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4">How it works</h3>
                <ol className="list-decimal list-inside space-y-3 text-sm">
                  <li>Data is encrypted with a unique key <em>before</em> it is stored.</li>
                  <li>When erasure is required, you simply destroy the unique encryption key.</li>
                  <li>The encrypted data remains, but it is mathematically impossible to decrypt.</li>
                  <li>This meets the NIST "Purge" standard if the encryption and key management are robust.</li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Scale className="h-7 w-7 text-indigo-500" /> 4. Building a Verifiable Program
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To survive a regulatory audit, your erasure program must have:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <Target className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Policy-Driven Retention</p>
                  <p className="text-sm text-gray-600">Automated triggers that initiate erasure based on data age or consent withdrawal.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <ShieldCheck className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Certificate of Destruction</p>
                  <p className="text-sm text-gray-600">Cryptographically verifiable evidence that the key was destroyed at a specific time.</p>
                </div>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Are You Truly Deleting Data?</h2>
              <p className="text-xl mb-8 opacity-90">
                Implement cryptographic erasure today and prove your compliance with mathematical certainty.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-erasure">
                    Verify Erasure Proof
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Trash2 className="h-6 w-6 text-gray-400" />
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
