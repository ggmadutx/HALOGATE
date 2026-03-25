import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  Shield,
  AlertTriangle,
  Lock,
  Zap,
  Database,
  Search,
  FileCheck,
  Scale,
  Hash,
  Trash2,
  Binary,
  Archive,
  Key,
  Eraser
} from "lucide-react";

export default function InsightMathematicsOfDeletion() {
  useEffect(() => {
    document.title = "The Mathematics of Deletion: Why the 'Delete' Button is a Lie | Halogate Insights";
    const descriptionContent =
      "Why clicking delete doesn't make data disappear in modern distributed systems. Exploring the math of crypto-shredding, GDPR Article 17, and NIST SP 800-88 standards.";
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
        { label: "The Mathematics of Deletion" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-math-of-deletion">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 18 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The Mathematics of Deletion: Why the "Delete" Button is a Lie
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Clicking delete doesn't make data disappear. Here's the math that proves it.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "Data doesn't die; it just waits. If you can't prove the Mathematical Impossibility of recovery, you haven't deleted anything."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                Your data subject requests deletion under GDPR Article 17. Your team clicks "Delete" in the application. The record disappears from the UI. You send a confirmation email. But the data never left. Modern software applications almost universally implement "logical deletion"—marking records as deleted without physically removing them from storage. 
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper explores the persistence of data across backups, replicas, and caches, and demonstrates why traditional deletion methods fail regulatory standards. We present the mathematical framework for "Crypto-Shredding" (Cryptographic Erasure) as the only viable path to compliance in distributed systems, citing NIST SP 800-88 and GDPR Article 17 requirements.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GDPR Article 17</Badge>
                <Badge variant="secondary">NIST SP 800-88</Badge>
                <Badge variant="secondary">Crypto-Shredding</Badge>
                <Badge variant="secondary">Data Privacy</Badge>
                <Badge variant="secondary">AES-256</Badge>
                <Badge variant="secondary">FIPS 140-2</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The Deletion Lie
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The "Delete" button in most SaaS platforms is a UI element, not a physical operation. Logical deletion—marking a record with a <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">is_deleted</code> flag—is the industry standard. While efficient for performance and accidental recovery, it leaves organizations in a state of permanent regulatory exposure.
            </p>
            <Card className="mb-8 border-amber-500/20">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Where "Deleted" Data Hides</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Database className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Production Databases</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Soft-deleted records remain in the primary database indefinitely.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Archive className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Immutable Backups</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Enterprise backups are designed for durability, often retaining data for 7+ years.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Binary className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Read Replicas</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Data propagates to multiple availability zones and read-only copies.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">API & Edge Caches</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Redis, Memcached, and CDNs may retain copies of served content.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              According to <strong>NIST SP 800-88 Revision 1</strong>, logical deletion does not constitute sanitization. If the data can be recovered using forensic tools or restored from a backup, it has not been "erased" in the eyes of the law.
            </p>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-teal-500" /> 2. Legal Discovery & GDPR Article 17
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              <strong>GDPR Article 17</strong> (Right to Erasure) requires that personal data be erased "without undue delay." However, the regulation doesn't just ask for a UI change; it asks for a state where data "can no longer be processed or accessed" (ICO Guidance).
            </p>
            <div className="space-y-6">
              <Card className="border-teal-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">The Backup Paradox</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    If an organization restores a backup to recover from a ransomware attack, and that backup contains "deleted" PII, they have effectively re-processed that data in violation of Article 17. Regulators are increasingly scrutinizing whether organizations have the technical capability to ensure deleted data stays deleted during restoration events.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-teal-500/20">
                <CardContent className="py-6">
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">The "Reasonable Recovery" Standard</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    In legal discovery, courts have repeatedly held that organizations must produce data that is "technically recoverable," regardless of whether it was deleted in application interfaces. If your forensic team can find it, the opposing counsel's team will find it.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Key className="h-7 w-7 text-blue-500" /> 3. The Solution: Crypto-Shredding
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The only way to achieve irrecoverable deletion in modern distributed systems is to make the data mathematically unreadable. This process is known as <strong>Crypto-Shredding</strong> (or Cryptographic Erasure).
            </p>
            <Card className="mb-8 border-blue-500/20 bg-gradient-to-r from-blue-500/5 to-transparent">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                  <Binary className="h-5 w-5 text-blue-500" /> The Mathematics of Key Destruction
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Modern encryption (AES-256) uses a key space of 2<sup>256</sup> possible keys. To understand the magnitude of this number:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300 mb-6 ml-4">
                  <li>2<sup>256</sup> is approximately 1.15 x 10<sup>77</sup>.</li>
                  <li>The number of atoms in the observable universe is estimated at 10<sup>80</sup>.</li>
                  <li>To brute-force a single destroyed key would require more energy than the total solar output of our sun over its entire lifespan.</li>
                </ul>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed font-medium italic">
                  With proper key destruction, data recovery is not merely "difficult"—it is mathematically impossible.
                </p>
              </CardContent>
            </Card>
          </section>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Shield className="h-7 w-7 text-purple-500" /> 4. Implementation Path: FIPS 140-2
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Not all key destruction is equal. Software-based key deletion can leave traces. True compliance requires <strong>FIPS 140-2 Level 3</strong> Hardware Security Modules (HSMs).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Lock className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Envelope Encryption</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Data is encrypted with Data Encryption Keys (DEKs), which are themselves encrypted with Key Encryption Keys (KEKs) held in tamper-resistant HSMs.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-purple-500/20">
                <CardContent className="py-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Eraser className="h-5 w-5 text-purple-500" />
                    <h4 className="font-semibold text-gray-900 dark:text-white">Hardware Zeroization</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    When a deletion request is received, the HSM physically zeroizes the KEK. Without the KEK, the DEK cannot be decrypted, rendering the data "shredded."
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Card className="mb-8 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white flex items-center gap-2">
                  <Hash className="h-5 w-5 text-teal-500" /> Proof of Deletion
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Halogate generates a <strong>Cryptographic Attestation of Erasure</strong>—a signed proof from the HSM that the specific key was destroyed. This provides the "Accountability" required under GDPR Article 5(2).
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <Card className="bg-teal-600 text-white overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Stop Guessing, Start Proving</h3>
                    <p className="text-teal-50/90 max-w-xl">
                      Learn how Halogate's Sentinel architecture automates crypto-shredding to achieve mathematically provable GDPR compliance.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                    <Button asChild variant="secondary" size="lg" className="font-bold">
                      <Link href="/request-demo">Request Demo</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="bg-white/10 border-white/20 hover:bg-white/20 text-white font-bold">
                      <Link href="/verify-hash">Verify Evidence</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="flex justify-between items-center py-8 border-t border-gray-200 dark:border-gray-800">
            <Link href="/insights" className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
            <div className="text-right">
              <p className="font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
