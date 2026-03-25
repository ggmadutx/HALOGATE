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
  Search,
  FileCheck,
  Globe,
  Trash2,
  Database,
  History,
  CheckCircle2,
  Scale
} from "lucide-react";

export default function InsightRightToForgotten() {
  useEffect(() => {
    document.title = "The Right to be Forgotten Myth: Article 17 Compliance | Halogate Insights";
    const descriptionContent =
      "Why most companies are in permanent violation of GDPR Article 17 and how to build a provable deletion workflow using crypto-shredding and cryptographic attestations.";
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
        { label: "The Right to be Forgotten Myth" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-right-to-forgotten">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 17 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The Right to be Forgotten Myth: Why Most Companies Are in Permanent Violation of Article 17
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              You said you deleted it. You didn't. GDPR Article 17 doesn't grade on a curve.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Geoffrey Madu, Founder & CEO, Halogate
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                GDPR Article 17, the "Right to Erasure," is one of the most cited yet least understood requirements in modern data protection. While most organizations have a process for handling deletion requests, the technical reality of modern distributed systems makes true erasure nearly impossible with traditional methods. Data persists in backups, database replicas, log files, and third-party processor environments long after a "delete" command is issued.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                This paper explores the "logical deletion" trap and why regulators are shifting toward a stricter evidence-based standard for erasure. We introduce the concept of crypto-shredding as the only mathematically provable solution for Article 17 compliance and outline a framework for building a provable deletion workflow that stands up to regulatory scrutiny.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GDPR</Badge>
                <Badge variant="secondary">Article 17</Badge>
                <Badge variant="secondary">Privacy</Badge>
                <Badge variant="secondary">Crypto-Shredding</Badge>
                <Badge variant="secondary">Data Deletion</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. The "Logical Deletion" Trap
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In most applications, "deleting" a record merely sets a <code>is_deleted</code> flag to <code>true</code>. The data remains on the disk, in the database indexes, and in every backup taken prior to the flag being set. This is "logical deletion," and from a GDPR perspective, it is often insufficient.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Database className="h-5 w-5 text-amber-500" /> Backups and Replicas
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Average enterprise data is backed up daily and retained for 30-90 days. Deleting a record from production does nothing to the data stored on backup media. If a backup is ever restored, the "forgotten" data reappears.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-amber-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Search className="h-5 w-5 text-amber-500" /> Log Files and Caches
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Application logs, audit trails, and CDN caches often contain fragments of PII. These systems are designed for append-only durability, making selective deletion technically challenging and operationally risky.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Trash2 className="h-7 w-7 text-teal-500" /> 2. Crypto-Shredding: The Real Solution
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Crypto-shredding involves encrypting data with a unique key and then deleting the key when the data needs to be "erased." Without the key, the encrypted data becomes mathematically indistinguishable from random noise, effectively achieving deletion across all storage tiers—including backups—simultaneously.
            </p>
            <Card className="mb-8 border-teal-500/20 bg-gradient-to-r from-teal-500/5 to-transparent">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-4">The Deletion Certificate Standard</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                  Regulators are no longer accepting "we deleted it" as an answer. They want a <strong>Deletion Certificate</strong> that includes:
                </p>
                <ul className="list-disc list-inside space-y-2 text-sm text-gray-600 dark:text-gray-400 ml-4">
                  <li>Cryptographic hash of the target data before deletion</li>
                  <li>Proof of unique key destruction from a FIPS 140-2 certified HSM</li>
                  <li>On-chain anchor of the destruction event timestamp</li>
                  <li>Attestation of the specific legal basis for the erasure</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <History className="h-7 w-7 text-blue-500" /> 3. Implementation Path
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Transitioning from logical deletion to provable erasure requires a fundamental shift in data architecture.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Identify PII at Rest</p>
                  <p className="text-gray-600 dark:text-gray-400">Map all data flows to identify where "deletable" data resides, including secondary systems.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Implement Per-User Keys</p>
                  <p className="text-gray-600 dark:text-gray-400">Encrypt data at the record or user level using unique keys managed by a sovereign key orchestration layer.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Automate the Deletion Archive</p>
                  <p className="text-gray-600 dark:text-gray-400">Store destruction certificates in a cryptographically anchored archive to provide immediate proof during a regulatory inquiry.</p>
                </div>
              </div>
            </div>
          </section>

          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Verify Your Deletion Workflow</h2>
              <p className="text-xl mb-8 opacity-90">
                Don't guess if you're compliant. Use Halogate's cryptographic engine to prove erasure.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/request-demo">Request a Demo</Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10" asChild>
                  <Link href="/verify-hash">Verify Deletion Certificate</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mt-12 flex justify-between items-center">
            <Link href="/insights" className="text-teal-500 hover:text-teal-600 flex items-center gap-2 font-medium">
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Insights
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
