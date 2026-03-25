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
  ShieldCheck,
  Zap,
  Lock,
  Search,
  Hash,
  ArrowLeft,
  ChevronRight,
  Database,
  Globe,
  Scale,
  EyeOff,
  UserCheck,
  Shield
} from "lucide-react";

export default function InsightZeroKnowledgeAudit() {
  useEffect(() => {
    document.title = "The Zero-Knowledge Audit: Proving Compliance Without Exposing PII | Halogate Insights";
    const descriptionContent = "Proving compliance without exposing sensitive data is the future of GRC. Learn how Zero-Knowledge proofs and Merkle trees enable the ZK-Audit framework.";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <PublicLayout
      breadcrumbs={[
        { label: "Insights", href: "/insights" },
        { label: "The Zero-Knowledge Audit" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-zero-knowledge-audit">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 20 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The Zero-Knowledge Audit: Proving You're Compliant Without Exposing a Single PII Record
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              GDPR says prove everything. Privacy says reveal nothing. Cryptography says: both are possible.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "The most secure data is the data you never have to share."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The tension between regulatory accountability and data privacy is reaching a breaking point. Organizations are caught between GDPR's requirement to demonstrate compliance and the inherent risk of exposing sensitive data to third-party auditors and regulators.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper proposes the "Zero-Knowledge Audit" (ZK-Audit) framework. By leveraging Zero-Knowledge proofs (ZKP), Merkle trees, and cryptographic commitment schemes, organizations can satisfy the standard of proof required by regulators without revealing any underlying Personally Identifiable Information (PII). We explore the technical foundations of range proofs, selective disclosure, and how this architecture future-proofs compliance against emerging privacy regulations.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">ZK-Proofs</Badge>
                <Badge variant="secondary">Privacy Engineering</Badge>
                <Badge variant="secondary">GDPR</Badge>
                <Badge variant="secondary">Merkle Trees</Badge>
                <Badge variant="secondary">Commitment Schemes</Badge>
                <Badge variant="secondary">Audit Innovation</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Scale className="h-7 w-7 text-teal-500" /> 1. The Compliance-Privacy Paradox
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              For decades, the "gold standard" of auditing has been direct inspection. An auditor sits in a room (physical or virtual) and looks at records. If you claim to have 1,000 customers with valid KYC, the auditor picks 50 and looks at their passports. 
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <EyeOff className="h-5 w-5 text-red-500" /> Traditional Audit Risk
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Exposure of PII to third parties, increased breach surface area, and reliance on sampling which can miss systemic failures.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-green-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-green-500" /> ZK-Audit Solution
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Mathematical proof of compliance across 100% of records without exposing a single data field to the auditor.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Lock className="h-7 w-7 text-blue-500" /> 2. Cryptographic Commitment Schemes
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              At the heart of the ZK-Audit is the "Commitment." A commitment allows you to "lock" a value in a way that you cannot change it later, but without revealing what the value is.
            </p>
            <div className="space-y-4 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <h4 className="font-bold mb-1">Pedersen Commitments</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Used frequently in privacy coins, these allow for "Homomorphic Encryption" — where you can perform math (like summing customer balances) on encrypted data to prove a total without knowing the individual amounts.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
                <h4 className="font-bold mb-1">Hash-Based Commitments</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  The simplest form of commitment. By hashing a document with a "salt" (random value), you create a permanent anchor that can be verified later.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Zap className="h-7 w-7 text-amber-500" /> 3. ZK-Proofs in Compliance Context
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Zero-Knowledge Proofs allow a "Prover" (the company) to convince a "Verifier" (the auditor) that a statement is true without revealing anything else.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardContent className="py-6">
                  <h4 className="font-bold mb-2">Range Proofs</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Prove a customer is over 18 without revealing their actual birthdate. Essential for age-gated services and financial compliance.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6">
                  <h4 className="font-bold mb-2">Membership Proofs</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Prove a transaction is part of a sanctioned-screened set without revealing the transaction details.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Database className="h-7 w-7 text-purple-500" /> 4. Merkle Trees for Selective Disclosure
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              By combining ZKPs with Merkle trees, organizations achieve "Selective Disclosure." You can prove the integrity of a massive dataset (the tree root) and then surgically reveal only the specific proofs needed for a particular audit query.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              This architecture is particularly powerful for cross-border compliance. A US regulator can be shown proof of US-customer compliance without ever having "sight" of EU-customer PII, thus preventing accidental GDPR violations during a US audit.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Globe className="h-7 w-7 text-indigo-500" /> 5. Implementation Path
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <ChevronRight className="h-5 w-5 text-indigo-500 shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300"><b>Step 1:</b> Replace raw data exports with cryptographically salted hashes.</p>
              </div>
              <div className="flex items-start gap-4">
                <ChevronRight className="h-5 w-5 text-indigo-500 shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300"><b>Step 2:</b> Implement a Merkle-based evidence ledger for all compliance activities.</p>
              </div>
              <div className="flex items-start gap-4">
                <ChevronRight className="h-5 w-5 text-indigo-500 shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300"><b>Step 3:</b> Deploy a ZK-Verifier portal for auditors to check proofs independently.</p>
              </div>
              <div className="flex items-start gap-4">
                <ChevronRight className="h-5 w-5 text-indigo-500 shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300"><b>Step 4:</b> Obtain "Audit-Ready" certification for your ZK-Evidence layer.</p>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Ready for the Zero-Knowledge Future?</h2>
              <p className="text-xl mb-8 opacity-90">
                Join the vanguard of organizations proving compliance without compromising privacy.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request ZK-Audit Consultation
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-integrity">
                    See the Verifier in Action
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
