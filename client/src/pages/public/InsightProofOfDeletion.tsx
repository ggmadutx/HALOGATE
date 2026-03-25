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
  Search,
  FileCheck,
  Scale,
  Lock,
  Landmark,
  CheckCircle2,
  Trash2,
  AlertCircle
} from "lucide-react";

export default function InsightProofOfDeletion() {
  useEffect(() => {
    document.title = "The Proof of Deletion Mandate | Halogate Insights";
    const descriptionContent =
      "Regulators are no longer accepting 'we deleted it' as an answer. Learn about the emerging cryptographic deletion evidence standard and how to build a deletion archive.";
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
        { label: "The Proof of Deletion Mandate" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-proof-of-deletion">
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
              The Proof of Deletion Mandate: What Happens When a Regulator Asks for Evidence You Don't Have
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Regulators are no longer accepting "we deleted it" as an answer. They want proof. Do you have it?
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Geoffrey Madu, Founder & CEO, Halogate
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The accountability principle of GDPR Article 5(2) places the burden of proof squarely on the data controller. For years, organizations have satisfied deletion requests with simple database flag changes and verbal attestations. However, as enforcement matures, DPAs are increasingly demanding technical evidence that data has actually been removed from all systems, including secondary storage and archives.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                This paper defines the emerging "Proof of Deletion" standard. We examine why traditional logs are insufficient for regulatory defense and how cryptographic attestations of erasure—linked to hardware-certified key destruction—create a defensible record of compliance that traditional GRC systems cannot provide.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">GDPR</Badge>
                <Badge variant="secondary">Accountability</Badge>
                <Badge variant="secondary">Audit Trail</Badge>
                <Badge variant="secondary">Cryptographic Proof</Badge>
                <Badge variant="secondary">Regulatory Defense</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Scale className="h-7 w-7 text-purple-500" /> 1. The Accountability Gap
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When a regulator asks for proof of deletion, most companies point to a ticket in JIRA or a log entry that says "Status: Deleted." This is not evidence of deletion; it is evidence of an instruction to delete.
            </p>
            <Card className="mb-8 border-purple-500/20">
              <CardContent className="py-6">
                <h3 className="font-semibold mb-4 text-gray-900 dark:text-white">Why Traditional Logs Fail</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-gray-600 dark:text-gray-400"><strong>No Temporal Proof:</strong> Log timestamps can be modified by privileged users, making it impossible to prove when a deletion actually occurred.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-gray-600 dark:text-gray-400"><strong>No Integrity:</strong> Logs are often stored in plain text or standard databases where they can be altered or deleted to cover non-compliance.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
                    <p className="text-sm text-gray-600 dark:text-gray-400"><strong>No Confirmation:</strong> A log of a "DELETE" command does not confirm the data was actually removed from the underlying storage media or backups.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <FileCheck className="h-7 w-7 text-teal-500" /> 2. The Cryptographic Deletion Standard
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To meet the "Proof of Deletion" mandate, organizations must move to a verifiable, cryptographic standard of evidence.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-teal-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Lock className="h-5 w-5 text-teal-500" /> HSM-Certified Destruction
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    The highest standard of proof is a destruction certificate generated by a FIPS 140-2 Level 3 Hardware Security Module (HSM), proving the encryption key for a specific dataset no longer exists.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-teal-500/20">
                <CardContent className="py-6">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Landmark className="h-5 w-5 text-teal-500" /> Blockchain Anchoring
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    By anchoring deletion hashes on a public blockchain, organizations create a tamper-proof, time-stamped record of compliance that can be independently verified by any auditor or regulator.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Trash2 className="h-7 w-7 text-blue-500" /> 3. Building a Deletion Evidence Archive
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A robust compliance program must include a dedicated, immutable archive for deletion evidence.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Automated Attestation Capture</p>
                  <p className="text-gray-600 dark:text-gray-400">Every deletion event should automatically trigger the creation of a cryptographic attestation.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Immutable Storage</p>
                  <p className="text-gray-600 dark:text-gray-400">Store attestations in a system where they cannot be modified or deleted, ensuring the integrity of the audit trail.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <p className="font-bold">Auditor Verification Portal</p>
                  <p className="text-gray-600 dark:text-gray-400">Provide regulators with a self-service portal where they can verify deletion proofs against on-chain anchors without needing data access.</p>
                </div>
              </div>
            </div>
          </section>

          <Card className="bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Are You Ready for a Deletion Audit?</h2>
              <p className="text-xl mb-8 opacity-90">
                Turn your deletion logs into cryptographic proof with Halogate.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/request-demo">Request a Deletion Audit</Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/20 hover:bg-primary-foreground/10" asChild>
                  <Link href="/verify-hash">Verify a Deletion Proof</Link>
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
