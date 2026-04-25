import { useEffect, useState, useCallback } from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Hash,
  FileCheck,
  Link2,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  ShieldCheck,
  Terminal,
  BookOpen,
  Layers,
  Lock,
  HelpCircle,
  Download,
  Globe,
} from "lucide-react";
import { SiBitcoin } from "react-icons/si";

export default function AuditorVerificationGuide() {
  const breadcrumbs = [{ label: "Auditor Verification Guide" }];
  const [copiedText, setCopiedText] = useState("");

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(text);
      setTimeout(() => setCopiedText(""), 2000);
    });
  }, []);

  useEffect(() => {
    document.title = "Auditor Verification Guide — Bitcoin Evidence Anchoring | Halogate";
    const metaDescription = document.querySelector('meta[name="description"]');
    const content =
      "A guide for audit professionals on how to independently verify Halogate's Bitcoin-anchored compliance evidence using Merkle proofs and the Bitcoin blockchain.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const faqItems = [
    {
      question: "Do I need any cryptocurrency or a Bitcoin wallet to verify evidence?",
      answer:
        "No. Verification is purely a read-only operation. You are inspecting publicly available data on the Bitcoin blockchain via a block explorer such as mempool.space. No wallet, funds, or blockchain expertise is required.",
    },
    {
      question: "What if the Bitcoin transaction has not yet been confirmed?",
      answer:
        "Evidence batches are anchored according to a daily or weekly cadence. A recently anchored batch may still be in the mempool awaiting confirmation. You can check the confirmation count on the block explorer. Halogate considers an anchor confirmed after 6 Bitcoin confirmations (approximately one hour).",
    },
    {
      question: "Can Halogate alter evidence after it has been anchored?",
      answer:
        "No. Once a Merkle root is written to the Bitcoin blockchain via an OP_RETURN transaction, it is immutable. Any alteration to any document in the evidence batch would produce a different Merkle root, which would not match the on-chain value. This is a fundamental property of cryptographic hash functions.",
    },
    {
      question: "What hash algorithm is used?",
      answer:
        "SHA-256, the same algorithm used by Bitcoin itself. It is an industry standard approved by NIST (FIPS 180-4) and widely used in digital signatures, TLS certificates, and blockchain systems.",
    },
    {
      question: "What if Bitcoin fees are extremely high during an anchoring cycle?",
      answer:
        "Halogate implements a configurable fee ceiling. If network fees exceed the threshold, anchoring is queued and retried when fees return to an acceptable level. Evidence integrity is never compromised — pending items are simply anchored in the next successful cycle.",
    },
    {
      question: "Can I verify evidence without internet access to Halogate?",
      answer:
        "Yes. The verification package JSON is entirely self-contained. You can verify the Merkle proof chain offline using the provided CLI script. The only external step is confirming the Bitcoin transaction on a block explorer, which is independent of Halogate.",
    },
    {
      question: "Why Bitcoin instead of Ethereum or another blockchain?",
      answer:
        "Bitcoin provides the highest degree of immutability, decentralization, and longevity of any public blockchain. Its proof-of-work consensus and 15+ year track record make it the most credible anchor for long-term evidence preservation. A single OP_RETURN transaction is sufficient to anchor an unlimited number of evidence items via the meta-Merkle tree structure.",
    },
    {
      question: "How do I obtain verification packages for my client's evidence?",
      answer:
        "Your client can generate verification packages from their Halogate tenant portal under the Evidence Anchoring section. They can download individual package JSON files and share them with you directly. You can also request them through your Halogate contact.",
    },
  ];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section
          className="relative py-24 px-4 sm:px-6 border-b border-[#2D3F54] overflow-hidden"
          aria-label="Auditor verification guide header"
        >
          {" "}
          <div className="absolute inset-0 bg-gradient-to-b from-amber-900/10 via-transparent to-transparent pointer-events-none" />{" "}
          <div className="max-w-4xl mx-auto text-center relative z-10">
            {" "}
            <div className="flex items-center justify-center mb-6">
              {" "}
              <div
                className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-400/10 border border-amber-500/30 flex items-center justify-center"
                data-testid="icon-guide-shield"
              >
                {" "}
                <BookOpen className="w-8 h-8 text-amber-400" />{" "}
              </div>{" "}
            </div>{" "}
            <Badge
              className="mb-6 bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs uppercase tracking-wide"
              data-testid="badge-guide-hero"
            >
              {" "}
              For Audit Professionals
            </Badge>{" "}
            <h1
              className="text-4xl md:text-5xl font-bold text-[#E8EEF2] mb-4"
              data-testid="text-guide-title"
            >
              {" "}
              Auditor Verification Guide
            </h1>{" "}
            <p
              className="text-xl text-[#A0B1C0] mb-8 max-w-3xl mx-auto"
              data-testid="text-guide-subtitle"
            >
              {" "}
              How to independently verify Bitcoin-anchored compliance evidence — no trust in
              Halogate required
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {" "}
              <Badge variant="outline" className="border-amber-500/30 text-amber-400">
                {" "}
                <SiBitcoin className="w-3 h-3 mr-1" /> Bitcoin Anchored
              </Badge>{" "}
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                {" "}
                <Shield className="w-3 h-3 mr-1" /> Zero-Trust Verification
              </Badge>{" "}
              <Badge variant="outline" className="border-blue-500/30 text-blue-400">
                {" "}
                <FileCheck className="w-3 h-3 mr-1" /> Auditor Focused
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 sm:px-6 border-b border-[#2D3F54]"
          data-testid="section-what-is-anchoring"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <SiBitcoin className="w-6 h-6 text-amber-400" /> What is Bitcoin Evidence Anchoring?
            </h2>{" "}
            <div className="space-y-4 text-[#A0B1C0]">
              {" "}
              <p className="text-base leading-relaxed">
                {" "}
                Bitcoin evidence anchoring is a method of creating tamper-proof, independently
                verifiable records of compliance evidence. Rather than relying on Halogate's
                database or any single party's attestation, evidence integrity is guaranteed by the
                Bitcoin blockchain — the most secure and decentralized public ledger in existence.
              </p>{" "}
              <p className="text-base leading-relaxed">
                {" "}
                When compliance evidence is collected (policies, control assessments, audit reports,
                training records, etc.), each document is hashed using SHA-256. These hashes are
                organized into a Merkle tree, and the root of that tree is written to the Bitcoin
                blockchain via an OP_RETURN transaction. This creates a permanent, public, and
                immutable timestamp proving that the evidence existed in its exact form at a
                specific point in time.
              </p>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <p className="text-sm text-[#E8EEF2] font-medium mb-3">
                    Key properties for auditors:
                  </p>{" "}
                  <ul className="space-y-2 text-sm text-[#A0B1C0]">
                    {" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong className="text-[#E8EEF2]">Immutability</strong> — Once anchored,
                        evidence cannot be altered without detection. Any change to any document
                        produces a different hash, breaking the proof chain.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong className="text-[#E8EEF2]">Independence</strong> — Verification
                        requires no access to Halogate systems. The proof chain can be validated
                        using only the verification package, standard SHA-256, and a public Bitcoin
                        block explorer.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong className="text-[#E8EEF2]">Temporal proof</strong> — The Bitcoin
                        block timestamp provides a third-party attestation of when the evidence
                        batch was committed, independent of any party's system clock.
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />{" "}
                      <span>
                        <strong className="text-[#E8EEF2]">Efficiency</strong> — A single Bitcoin
                        transaction can anchor thousands of evidence items via the Merkle tree
                        structure, keeping costs minimal.
                      </span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 sm:px-6 border-b border-[#2D3F54]"
          data-testid="section-proof-chain"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <Layers className="w-6 h-6 text-[#64FFDA]" /> How the Proof Chain Works
            </h2>{" "}
            <p className="text-base text-[#A0B1C0] mb-8 leading-relaxed">
              {" "}
              Halogate uses a two-tier Merkle tree architecture to efficiently anchor evidence from
              multiple organizations in a single Bitcoin transaction. Here is the complete proof
              chain from an individual document to the Bitcoin blockchain:
            </p>{" "}
            <div className="space-y-4 mb-8">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="w-10 h-10 rounded-full bg-[#64FFDA]/20 border border-[#64FFDA]/30 flex items-center justify-center text-[#64FFDA] font-bold flex-shrink-0">
                      1
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">Document Hash</p>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        Each compliance document is hashed using SHA-256, producing a unique
                        64-character hex string. This is the "leaf" of the Merkle tree. Any change
                        to the document, even a single byte, produces a completely different hash.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <div className="flex justify-center">
                {" "}
                <ArrowRight className="w-5 h-5 text-[#64FFDA] rotate-90" />{" "}
              </div>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="w-10 h-10 rounded-full bg-[#64FFDA]/20 border border-[#64FFDA]/30 flex items-center justify-center text-[#64FFDA] font-bold flex-shrink-0">
                      2
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">Tenant Merkle Tree</p>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        All document hashes for a single organization are organized into a Merkle
                        tree. The tree produces a single root hash that represents the entire batch.
                        A "proof path" (a series of sibling hashes) allows verification that any
                        individual document is included in the tree without revealing other
                        documents.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <div className="flex justify-center">
                {" "}
                <ArrowRight className="w-5 h-5 text-[#64FFDA] rotate-90" />{" "}
              </div>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold flex-shrink-0">
                      3
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">Meta Merkle Tree</p>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        Tenant roots from multiple organizations are combined into a "meta" Merkle
                        tree. This allows a single Bitcoin transaction to anchor evidence from many
                        tenants. Each tenant's root has its own meta-proof path linking it to the
                        meta root.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <div className="flex justify-center">
                {" "}
                <ArrowRight className="w-5 h-5 text-amber-400 rotate-90" />{" "}
              </div>{" "}
              <Card className="bg-[#1A2332] border-amber-500/30">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold flex-shrink-0">
                      4
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1 flex items-center gap-2">
                        {" "}
                        Bitcoin OP_RETURN Transaction
                        <SiBitcoin className="w-4 h-4 text-amber-400" />{" "}
                      </p>{" "}
                      <p className="text-sm text-[#A0B1C0]">
                        The meta Merkle root is embedded in a Bitcoin transaction using the
                        OP_RETURN opcode. This transaction is permanently recorded on the Bitcoin
                        blockchain with a block height and timestamp. You can view it on any Bitcoin
                        block explorer such as{" "}
                        <a
                          href="https://mempool.space"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#64FFDA] hover:underline"
                        >
                          mempool.space
                        </a>
                        .
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card className="bg-[#0d1117] border-[#2D3F54]">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <p
                  className="text-xs font-mono text-[#A0B1C0] text-center leading-relaxed"
                  data-testid="text-proof-chain-diagram"
                >
                  {" "}
                  <span className="text-[#E8EEF2]">Document</span>{" "}
                  <span className="text-[#64FFDA]">→</span> SHA-256 Hash{" "}
                  <span className="text-[#64FFDA]">→</span> Tenant Proof Path{" "}
                  <span className="text-[#64FFDA]">→</span>{" "}
                  <span className="text-[#E8EEF2]">Tenant Root</span>{" "}
                  <span className="text-amber-400">→</span> Meta Proof Path{" "}
                  <span className="text-amber-400">→</span>{" "}
                  <span className="text-[#E8EEF2]">Meta Root</span>{" "}
                  <span className="text-amber-400">→</span>{" "}
                  <span className="text-amber-400">Bitcoin TX (OP_RETURN)</span>{" "}
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 sm:px-6 border-b border-[#2D3F54]"
          data-testid="section-step-by-step"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <FileCheck className="w-6 h-6 text-[#64FFDA]" /> Step-by-Step Verification
            </h2>{" "}
            <p className="text-base text-[#A0B1C0] mb-8 leading-relaxed">
              {" "}
              There are two ways to verify evidence: using Halogate's browser-based Verification
              Portal, or offline using a CLI script. Both methods perform the same mathematical
              verification.
            </p>{" "}
            <div className="space-y-8">
              {" "}
              <div>
                {" "}
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-4 flex items-center gap-2">
                  {" "}
                  <Globe className="w-5 h-5 text-[#64FFDA]" /> Method A: Browser-Based Verification
                </h3>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-6 space-y-5">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-7 h-7 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        1
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Obtain the Verification Package
                        </p>{" "}
                        <p>
                          Request the verification package JSON file from your client or their
                          Halogate contact. This is a self-contained file that includes the document
                          hash, tenant proof path, tenant root, meta proof path, meta root, and
                          Bitcoin transaction ID.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-7 h-7 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        2
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Navigate to the Verification Portal
                        </p>{" "}
                        <p>
                          Go to{" "}
                          <Link href="/verify" className="text-[#64FFDA] hover:underline">
                            /verify
                          </Link>{" "}
                          in your browser. Select the "Verify Real Evidence" mode and paste the
                          verification package JSON, or upload the JSON file.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-7 h-7 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        3
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Review the Verification Results
                        </p>{" "}
                        <p>
                          The portal will validate each step of the proof chain and display a
                          pass/fail result for: document hash integrity, tenant Merkle proof, meta
                          Merkle proof, and Bitcoin anchor confirmation. Each step is performed
                          client-side in your browser.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <div className="w-7 h-7 rounded-full bg-[#64FFDA]/20 flex items-center justify-center text-[#64FFDA] text-xs font-bold flex-shrink-0 mt-0.5">
                        4
                      </div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        <p className="text-[#E8EEF2] font-medium mb-1">
                          Confirm on Bitcoin Block Explorer
                        </p>{" "}
                        <p>
                          Click the Bitcoin transaction link to open it on{" "}
                          <a
                            href="https://mempool.space"
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#64FFDA] hover:underline"
                          >
                            mempool.space
                          </a>
                          . Verify that the OP_RETURN data in the transaction matches the meta
                          Merkle root from the verification package. Note the block height and
                          timestamp for your audit records.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
              <div>
                {" "}
                <h3 className="text-lg font-semibold text-[#E8EEF2] mb-4 flex items-center gap-2">
                  {" "}
                  <Terminal className="w-5 h-5 text-[#64FFDA]" /> Method B: Offline CLI Verification
                </h3>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="pt-6 space-y-5">
                    {" "}
                    <p className="text-sm text-[#A0B1C0]">
                      {" "}
                      For maximum independence, you can verify evidence entirely offline using a
                      standalone Node.js script. This script has zero external dependencies and
                      makes no network calls to Halogate.
                    </p>{" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          1
                        </div>{" "}
                        <div className="text-sm text-[#A0B1C0]">
                          {" "}
                          <p className="text-[#E8EEF2] font-medium mb-1">Prerequisites</p>{" "}
                          <p>
                            Install{" "}
                            <a
                              href="https://nodejs.org"
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#64FFDA] hover:underline"
                            >
                              Node.js v18+
                            </a>{" "}
                            on your machine. No other software is required.
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          2
                        </div>{" "}
                        <div className="text-sm text-[#A0B1C0]">
                          {" "}
                          <p className="text-[#E8EEF2] font-medium mb-1">
                            Obtain the verification script and package
                          </p>{" "}
                          <p>
                            Request{" "}
                            <code className="text-[#64FFDA] bg-[#0d1117] px-1.5 py-0.5 rounded text-xs">
                              verify-evidence.cjs
                            </code>{" "}
                            from your Halogate contact, along with the verification package JSON for
                            the evidence you wish to verify.
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          3
                        </div>{" "}
                        <div className="text-sm text-[#A0B1C0]">
                          {" "}
                          <p className="text-[#E8EEF2] font-medium mb-2">
                            Run the verification
                          </p>{" "}
                          <div className="space-y-3">
                            {" "}
                            <div>
                              {" "}
                              <p className="text-xs text-[#A0B1C0]/70 mb-1">
                                Verify a verification package:
                              </p>{" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                  {" "}
                                  node verify-evidence.cjs --package verification-package.json
                                </code>{" "}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-[#A0B1C0] flex-shrink-0"
                                  onClick={() =>
                                    copyToClipboard(
                                      "node verify-evidence.cjs --package verification-package.json",
                                    )
                                  }
                                  data-testid="button-copy-cmd-package"
                                >
                                  {" "}
                                  {copiedText ===
                                  "node verify-evidence.cjs --package verification-package.json" ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </Button>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-xs text-[#A0B1C0]/70 mb-1">
                                Verify a document file against its proof:
                              </p>{" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <code className="block flex-1 p-2 rounded bg-[#0d1117] border border-[#2D3F54] text-[#64FFDA] text-xs font-mono">
                                  {" "}
                                  node verify-evidence.cjs --file document.pdf --proof proof.json
                                </code>{" "}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-[#A0B1C0] flex-shrink-0"
                                  onClick={() =>
                                    copyToClipboard(
                                      "node verify-evidence.cjs --file document.pdf --proof proof.json",
                                    )
                                  }
                                  data-testid="button-copy-cmd-file"
                                >
                                  {" "}
                                  {copiedText ===
                                  "node verify-evidence.cjs --file document.pdf --proof proof.json" ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </Button>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          4
                        </div>{" "}
                        <div className="text-sm text-[#A0B1C0]">
                          {" "}
                          <p className="text-[#E8EEF2] font-medium mb-1">
                            Review and confirm on-chain
                          </p>{" "}
                          <p>
                            The script outputs the verification result for each proof chain step,
                            along with a mempool.space URL. Open this URL in your browser to confirm
                            the Bitcoin transaction exists and contains the expected meta Merkle
                            root in its OP_RETURN data.
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div
                      className="p-3 rounded-lg bg-[#0d1117] border border-[#2D3F54] text-xs text-[#A0B1C0]"
                      data-testid="text-script-note"
                    >
                      {" "}
                      <p>
                        <strong className="text-[#E8EEF2]">Transparency note:</strong> The
                        verification script is open for inspection. It performs only standard
                        SHA-256 hashing and binary Merkle tree traversal. You are encouraged to
                        review its source code. The script makes no network calls to Halogate
                        servers at any point during execution.
                      </p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 sm:px-6 border-b border-[#2D3F54]"
          data-testid="section-package-json"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <Download className="w-6 h-6 text-[#64FFDA]" /> Understanding the Verification Package
              JSON
            </h2>{" "}
            <p className="text-base text-[#A0B1C0] mb-6 leading-relaxed">
              {" "}
              The verification package is a self-contained JSON file that includes all the data
              needed to independently verify a piece of evidence. Here is the structure with field
              explanations:
            </p>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <pre
                  className="text-xs font-mono text-[#A0B1C0] overflow-x-auto leading-relaxed"
                  data-testid="text-package-example"
                >
                  {`{
 "certificateId": "HG-CERT-abc123",
 "documentHash": "a1b2c3...64-char SHA-256 hash of the original document",
 "documentTitle": "SOC 2 Access Review — Q4 2025",
 "documentType": "access_review",

 "tenantMerkleRoot": "d4e5f6...root of the tenant's Merkle tree",
 "tenantProofPath": [
 { "hash": "...", "position": "left" },
 { "hash": "...", "position": "right" }
 ],

 "metaMerkleRoot": "g7h8i9...root of the meta Merkle tree (anchored on Bitcoin)",
 "metaProofPath": [
 { "hash": "...", "position": "left" }
 ],

 "bitcoinTxId": "abc123def456...Bitcoin transaction ID",
 "bitcoinBlockHeight": 876543,
 "bitcoinBlockTimestamp": "2026-01-15T14:30:00Z",
 "explorerUrl": "https://mempool.space/tx/abc123def456..."
}`}
                </pre>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="mt-6 space-y-3">
              {" "}
              <Card className="bg-[#0d1117] border-[#2D3F54]">
                {" "}
                <CardContent className="pt-4 pb-4">
                  {" "}
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    {" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">documentHash</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        SHA-256 hash of the original document. Recompute this from the source file
                        to confirm it matches.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">tenantProofPath</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        Array of sibling hashes and their positions (left/right) that, combined with
                        the document hash, reconstruct the tenant Merkle root.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">tenantMerkleRoot</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        The root of the organization's Merkle tree. This is also a leaf in the meta
                        Merkle tree.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">metaProofPath</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        Sibling hashes linking the tenant root to the meta Merkle root, which is the
                        value written to Bitcoin.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">metaMerkleRoot</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        The root hash embedded in the Bitcoin OP_RETURN transaction. This is the
                        value you confirm on the block explorer.
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-[#E8EEF2] font-medium mb-1">bitcoinTxId</p>{" "}
                      <p className="text-xs text-[#A0B1C0]">
                        The Bitcoin transaction identifier. Use this to look up the transaction on
                        mempool.space or any Bitcoin block explorer.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 sm:px-6 border-b border-[#2D3F54]" data-testid="section-faq">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-8 flex items-center gap-2">
              {" "}
              <HelpCircle className="w-6 h-6 text-amber-400" /> Frequently Asked Questions
            </h2>{" "}
            <div className="space-y-4">
              {" "}
              {faqItems.map((item, index) => (
                <Card
                  key={index}
                  className="bg-[#1A2332] border-[#2D3F54]"
                  data-testid={`card-faq-${index}`}
                >
                  {" "}
                  <CardContent className="pt-5 pb-5">
                    {" "}
                    <p className="text-[#E8EEF2] font-medium mb-2">{item.question}</p>{" "}
                    <p className="text-sm text-[#A0B1C0] leading-relaxed">{item.answer}</p>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 sm:px-6" data-testid="section-cta">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <ShieldCheck className="w-12 h-12 text-[#64FFDA] mx-auto mb-4" />{" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-4">Ready to Verify Evidence?</h2>{" "}
            <p className="text-[#A0B1C0] mb-8 max-w-2xl mx-auto">
              {" "}
              Use the Auditor Verification Portal to look up certificates, verify proof chains, and
              confirm Bitcoin anchors — all without logging in.
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {" "}
              <Link href="/verify">
                {" "}
                <Button
                  className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white border-emerald-500"
                  data-testid="button-goto-portal"
                >
                  {" "}
                  <Shield className="w-4 h-4 mr-2" /> Auditor Verification Portal
                  <ArrowRight className="w-4 h-4 ml-2" />{" "}
                </Button>{" "}
              </Link>{" "}
              <Link href="/verify-hash">
                {" "}
                <Button
                  variant="outline"
                  className="border-[#2D3F54] text-[#A0B1C0]"
                  data-testid="button-goto-verify-hash"
                >
                  {" "}
                  <Hash className="w-4 h-4 mr-2" /> Verify Hash Demo
                </Button>{" "}
              </Link>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <footer
          className="py-12 px-4 sm:px-6 border-t border-[#2D3F54] bg-[#0a0e14]"
          data-testid="footer-guide"
        >
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <div className="flex items-center justify-center gap-3 mb-4">
              {" "}
              <ShieldCheck className="w-6 h-6 text-[#64FFDA]" />{" "}
              <span className="text-lg font-bold text-[#E8EEF2]">Halogate</span>{" "}
            </div>{" "}
            <p className="text-sm text-[#A0B1C0] mb-2">
              {" "}
              Tamper-evident compliance evidence, independently verifiable
            </p>{" "}
            <p className="text-xs text-[#A0B1C0]/50">
              {" "}
              This guide is intended for audit professionals. No authentication is required to
              verify evidence.
            </p>{" "}
          </div>{" "}
        </footer>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
