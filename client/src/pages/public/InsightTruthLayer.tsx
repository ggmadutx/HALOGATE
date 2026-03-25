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
  Layers,
  ShieldCheck,
  Zap,
  Lock,
  Search,
  Hash,
  ArrowLeft,
  ChevronRight,
  Database,
  Globe,
  Scale
} from "lucide-react";

export default function InsightTruthLayer() {
  useEffect(() => {
    document.title = "The Truth Layer: Cryptographic Data Integrity for Regulators | Halogate Insights";
    const descriptionContent = "Learn how to prove data integrity to regulators without revealing sensitive PII using zero-knowledge proofs, Merkle trees, and Bitcoin anchoring.";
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
        { label: "The Truth Layer" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-truth-layer">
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
              The Truth Layer: How to Prove Data Integrity to a Regulator Without Revealing the Data
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Zero-knowledge proofs aren't just a cryptography concept — they're the future of regulatory defense.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "In the age of algorithmic enforcement, 'trust me' is not a strategy. Verification is."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The core paradox of modern compliance is the requirement to prove everything while exposing nothing. Regulators demand evidence of compliance, but providing that evidence often involves exposing sensitive Personally Identifiable Information (PII) or trade secrets, creating new privacy risks.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper introduces the "Truth Layer" — a cryptographic architecture that separates data utility from data integrity. By utilizing Merkle proof mechanics, hash commitments, and public blockchain anchoring (specifically Bitcoin), organizations can provide mathematical proof of a record's existence, state, and temporal validity without ever revealing the underlying data.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Merkle Proofs</Badge>
                <Badge variant="secondary">Zero-Knowledge</Badge>
                <Badge variant="secondary">Data Integrity</Badge>
                <Badge variant="secondary">Bitcoin Anchoring</Badge>
                <Badge variant="secondary">RFC 3161</Badge>
                <Badge variant="secondary">RegTech</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Lock className="h-7 w-7 text-teal-500" /> 1. The Privacy Paradox in Compliance
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When a regulator like a Data Protection Authority (DPA) under GDPR or a financial supervisor under MiCA audits an organization, they ask for evidence. Traditionally, this evidence is a copy of a record: a log file, a database export, or a signed document.
            </p>
            <Card className="mb-8 border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-amber-700 dark:text-amber-400">The Risks of Traditional Evidence Sharing</h3>
                <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-start gap-2">
                    <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" />
                    <span><b>Data Sprawl:</b> Sensitive PII leaves your secure environment and resides on auditor laptops and regulatory portals.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" />
                    <span><b>Integrity Disputes:</b> Without a cryptographic anchor, an auditor can question if the record was modified specifically for the audit.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" />
                    <span><b>Temporal Uncertainty:</b> Proving <i>when</i> a document was created is notoriously difficult with standard file system metadata.</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Layers className="h-7 w-7 text-blue-500" /> 2. Merkle Proof Mechanics Simplified
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The Truth Layer relies on Merkle trees to aggregate thousands of records into a single "Root Hash." This root hash is then anchored to a public blockchain.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="p-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                <Hash className="h-8 w-8 text-blue-500 mb-4" />
                <h3 className="font-bold mb-2">Hash Commitments</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  A one-way cryptographic hash (SHA-256) of a document acts as a "digital fingerprint." You can reveal the hash to prove you have the document without revealing the content.
                </p>
              </div>
              <div className="p-6 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                <Search className="h-8 w-8 text-blue-500 mb-4" />
                <h3 className="font-bold mb-2">Merkle Proofs</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  A mathematical path that connects a specific document hash to the anchored root. It proves the document was part of the set without exposing the other documents.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Zap className="h-7 w-7 text-amber-500" /> 3. Halogate's Bitcoin Anchoring
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              While many blockchains exist, Halogate uses Bitcoin for anchoring the Truth Layer due to its unparalleled security and immutability. By embedding a Merkle root into an <code>OP_RETURN</code> transaction, we create a globally verifiable, timestamped proof of state.
            </p>
            <div className="flex items-center gap-4 p-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 mb-8">
              <Globe className="h-10 w-10 text-indigo-500 shrink-0" />
              <div>
                <h4 className="font-bold mb-1">Temporal Proof (RFC 3161)</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  By combining Bitcoin's block time with RFC 3161 compliant timestamping, Halogate provides a dual-layer proof of existence that satisfies even the most stringent regulatory requirements for temporal evidence.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Scale className="h-7 w-7 text-purple-500" /> 4. The Auditor Verification Workflow
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              How does this work in a real audit?
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">1</div>
                <p className="text-gray-700 dark:text-gray-300"><b>Request:</b> Auditor asks for proof that a specific KYC check was performed on Jan 15th.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">2</div>
                <p className="text-gray-700 dark:text-gray-300"><b>Generation:</b> The Truth Layer generates a Merkle proof for that specific KYC record's hash.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">3</div>
                <p className="text-gray-700 dark:text-gray-300"><b>Verification:</b> Auditor uses a public verifier to check the proof against the Bitcoin blockchain.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">4</div>
                <p className="text-gray-700 dark:text-gray-300"><b>Result:</b> Auditor is mathematically certain the record existed on that date and has not been tampered with.</p>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Start Building Your Truth Layer</h2>
              <p className="text-xl mb-8 opacity-90">
                Move beyond "Trust Me" compliance with cryptographic verification.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Book a Technical Deep Dive
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-integrity">
                    Try the Verifier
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
