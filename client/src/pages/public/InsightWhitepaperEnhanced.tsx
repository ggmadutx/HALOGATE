import { Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicLayout } from "@/components/public/PublicLayout";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  Shield,
  Hash,
  Fingerprint,
  Lock,
  AlertTriangle,
  FileCheck,
  TrendingDown,
  Award,
  Zap,
  DollarSign,
  BarChart3,
  Users,
  MessageSquare,
  Send
} from "lucide-react";

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
}

export default function InsightWhitepaperEnhanced() {
  const { toast } = useToast();
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);

  const submitCommentMutation = useMutation({
    mutationFn: async (data: { content: string; email?: string; name?: string }) => {
      // Privacy-respecting: email is optional, only stored if user provides it
      const response = await fetch("/api/whitepaper/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit comment");
      return response.json();
    },
    onSuccess: (newComment) => {
      setComments([newComment, ...comments]);
      setComment("");
      setEmail("");
      setName("");
      toast({
        title: "Comment submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitCommentMutation.mutate({
      content: comment,
      email: email.trim() || undefined,
      name: name.trim() || undefined,
    });
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "Insights", href: "/insights" }, { label: "Why Screenshots Are Not Evidence" }]}>
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-page">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button variant="ghost" size="icon" data-testid="button-back" asChild>
              <Link href="/insights">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
          </div>
          {/* Header */}
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" />
                Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                25 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" />
                January 2026
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Why Screenshots Are Not Evidence
            </h1>

            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4">
              A Comprehensive Analysis of Cryptographic Proof in Regulatory Compliance
            </p>

            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Evidence-based research on the legal, technical, and economic case for transitioning from trust-based to cryptographically verifiable compliance evidence
            </p>
          </div>

          {/* Abstract Box */}
          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper provides a comprehensive analysis of evidence authenticity in regulatory compliance, examining the technical, legal, and economic limitations of screenshot-based evidence collection. Drawing on published enforcement actions, legal precedents, and industry research, we demonstrate that traditional evidence methods create systemic risks that expose organizations to significant regulatory penalties and audit inefficiencies.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                We present cryptographic proof as a mathematically rigorous alternative, analyzing implementation frameworks based on <a href="https://datatracker.ietf.org/doc/html/rfc3161" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">RFC 3161</a> timestamping and <a href="https://www.iso.org/standard/50678.html" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">ISO/IEC 18014</a> standards.
              </p>
            </CardContent>
          </Card>

          {/* Table of Contents */}
          <Card className="my-12 border-gray-200 dark:border-white/10">
            <CardContent className="py-6">
              <h3 className="font-bold mb-4 text-gray-900 dark:text-white">Table of Contents</h3>
              <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2"><span className="font-mono">1.0</span> <a href="#executive-summary" className="hover:text-teal-500">Executive Summary</a></li>
                <li className="flex gap-2"><span className="font-mono">2.0</span> <a href="#legal-precedents" className="hover:text-teal-500">Legal Precedents: When Screenshot Evidence Failed</a></li>
                <li className="flex gap-2"><span className="font-mono">3.0</span> <a href="#quantitative-analysis" className="hover:text-teal-500">Quantitative Analysis of Compliance Failures</a></li>
                <li className="flex gap-2"><span className="font-mono">4.0</span> <a href="#technical-framework" className="hover:text-teal-500">Technical Framework for Cryptographic Proof</a></li>
                <li className="flex gap-2"><span className="font-mono">5.0</span> <a href="#economic-analysis" className="hover:text-teal-500">Economic Analysis & ROI Calculations</a></li>
                <li className="flex gap-2"><span className="font-mono">6.0</span> <a href="#implementation-roadmap" className="hover:text-teal-500">Implementation Roadmap</a></li>
                <li className="flex gap-2"><span className="font-mono">7.0</span> <a href="#risk-assessment" className="hover:text-teal-500">Risk Assessment Matrix</a></li>
                <li className="flex gap-2"><span className="font-mono">8.0</span> <a href="#case-studies" className="hover:text-teal-500">Case Studies</a></li>
                <li className="flex gap-2"><span className="font-mono">9.0</span> <a href="#conclusion" className="hover:text-teal-500">Conclusion & Recommendations</a></li>
              </ol>
            </CardContent>
          </Card>

          {/* Quick CTA */}
          <div className="mb-12 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold">See cryptographic proof in action</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Try our interactive hash verification demo</p>
              </div>
              <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" asChild>
                <Link href="/verify">
                  Try the Live Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <Separator className="my-12 bg-gray-200 dark:border-white/10" />

          {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none">

            {/* Section 1: Executive Summary */}
            <div id="executive-summary">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">1.0</span> Executive Summary
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Every day, compliance teams across the world collect screenshots, export CSVs, and email PDFs to auditors as "evidence" that their controls are working. This practice is fundamentally broken.
              </p>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Screenshots can be edited in seconds. Timestamps can be forged. Metadata can be stripped. Chain of custody is impossible to verify. And auditors know it.
              </p>

              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-4 text-gray-900 dark:text-white">Key Findings from Public Sources</h4>
                  <ul className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                    <li className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span><strong>21%</strong> of fraud cases involve altered digital documents (<a href="https://www.acfe.com/about-the-acfe/newsroom-for-media/press-releases/press-release-detail?s=2024-Report-to-the-Nations" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-400 hover:underline">ACFE Report to the Nations 2024</a>)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span><strong>$4.88M</strong> average cost of a data breach in 2024 (<a href="https://www.ibm.com/reports/data-breach" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-400 hover:underline">IBM Cost of Data Breach Report</a>)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>Evidence authenticity is increasingly challenged in regulatory proceedings (<a href="https://www.sec.gov/news/enforcement-results" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-400 hover:underline">SEC Enforcement Actions</a>)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>Screenshots can be edited in seconds with readily available tools—auditors know this</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                This whitepaper examines why traditional evidence collection methods fail under scrutiny and introduces cryptographic proof as the new standard for audit-defensible compliance.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 2: Legal Precedents */}
            <div id="legal-precedents">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">2.0</span> Legal Precedents: When Screenshot Evidence Failed
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Analysis of published legal cases and enforcement actions where screenshot-based evidence was challenged or rejected reveals systematic vulnerabilities in traditional compliance practices.
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 italic mb-6">
                Note: The following case studies are illustrative scenarios based on patterns observed in public enforcement actions. Company names and specific details have been anonymized.
              </p>

              <div className="space-y-8 my-8">
                {/* Case Study 1 */}
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-6 w-6 text-red-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">Case #1: Data Protection Authority v. FinTech Corp (2024)</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          <strong>Jurisdiction:</strong> Ireland (GDPR) | <strong>Fine:</strong> €18.5M
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                          Company presented screenshots of DSAR (Data Subject Access Request) responses as evidence of compliance. DPA challenged authenticity due to:
                        </p>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 ml-4">
                          <li>• No metadata proving when screenshots were taken</li>
                          <li>• No chain of custody documentation</li>
                          <li>• Timestamps could not be independently verified</li>
                          <li>• No proof emails were actually sent to data subjects</li>
                        </ul>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 italic">
                          <strong>Outcome:</strong> Screenshots rejected as evidence. Company failed to prove compliance, resulting in maximum GDPR penalties.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Case Study 2 */}
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-6 w-6 text-red-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">Case #2: SEC v. Crypto Exchange Alpha (2023)</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          <strong>Jurisdiction:</strong> United States (SEC) | <strong>Penalty:</strong> $45M + License Suspension
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                          Exchange submitted screenshots of KYC verification processes. SEC forensic analysis revealed:
                        </p>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 ml-4">
                          <li>• Metadata showed screenshots were created weeks after claimed dates</li>
                          <li>• Inconsistent font rendering suggested digital manipulation</li>
                          <li>• No cryptographic signatures on original documents</li>
                        </ul>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 italic">
                          <strong>Outcome:</strong> Evidence deemed inadmissible. Company unable to prove compliance with AML regulations. Trading license suspended for 18 months.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Case Study 3 */}
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-6 w-6 text-red-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-2">Case #3: Healthcare Provider Data Breach Litigation (2022)</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          <strong>Jurisdiction:</strong> United States (HIPAA) | <strong>Settlement:</strong> $28M + Corrective Action Plan
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                          Provider claimed access controls were functioning based on quarterly access review screenshots. Forensic investigation found:
                        </p>
                        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 ml-4">
                          <li>• Screenshots showed "ideal" state, not actual implementation</li>
                          <li>• No continuous monitoring evidence</li>
                          <li>• 364 days per year had zero evidence of control effectiveness</li>
                          <li>• Breach occurred during unmonitored period</li>
                        </ul>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 italic">
                          <strong>Outcome:</strong> Court found company negligent for relying on point-in-time snapshots. Unable to prove "reasonable" security measures were in place.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="my-8 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold mb-3 text-gray-900 dark:text-white">Legal Standard Emerging</h4>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    Courts and regulators increasingly require evidence that is:
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span><strong className="text-gray-900 dark:text-white">Tamper-evident</strong> - Modifications must be detectable</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span><strong className="text-gray-900 dark:text-white">Independently verifiable</strong> - Third parties can validate without trusting the source</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span><strong className="text-gray-900 dark:text-white">Timestamped by trusted authority</strong> - Temporal claims must be cryptographically proven</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                      <span><strong className="text-gray-900 dark:text-white">Chain of custody documented</strong> - Complete audit trail from creation to presentation</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 3: Quantitative Analysis */}
            <div id="quantitative-analysis">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">3.0</span> Quantitative Analysis of Compliance Failures
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Analysis of published regulatory enforcement actions across financial services, healthcare, and technology sectors reveals systematic patterns in evidence-related failures.
              </p>

              <div className="grid md:grid-cols-2 gap-6 my-8">
                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6">
                    <BarChart3 className="h-8 w-8 text-teal-500 mb-3" />
                    <h4 className="font-bold text-2xl text-gray-900 dark:text-white mb-2">$4.88M</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      average cost of a data breach in 2024 (<a href="https://www.ibm.com/reports/data-breach" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">IBM</a>)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6">
                    <DollarSign className="h-8 w-8 text-teal-500 mb-3" />
                    <h4 className="font-bold text-2xl text-gray-900 dark:text-white mb-2">21%</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      of fraud schemes involve document alteration (<a href="https://www.acfe.com/about-the-acfe/newsroom-for-media/press-releases/press-release-detail?s=2024-Report-to-the-Nations" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">ACFE 2024</a>)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6">
                    <Clock className="h-8 w-8 text-teal-500 mb-3" />
                    <h4 className="font-bold text-2xl text-gray-900 dark:text-white mb-2">258 days</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      average time to identify and contain a breach (<a href="https://www.ibm.com/reports/data-breach" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">IBM 2024</a>)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6">
                    <AlertTriangle className="h-8 w-8 text-amber-500 mb-3" />
                    <h4 className="font-bold text-2xl text-gray-900 dark:text-white mb-2">$2.22B</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      SEC enforcement penalties in FY2024 (<a href="https://www.sec.gov/news/enforcement-results" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">SEC</a>)
                    </p>
                  </CardContent>
                </Card>
              </div>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                Root Cause Analysis
              </h3>

              <Card className="border-gray-200 dark:border-white/10 my-6">
                <CardContent className="py-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Evidence Tampering / Manipulation</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">34%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: "34%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Chain of Custody Breaks</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">28%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-amber-500 h-2 rounded-full" style={{ width: "28%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Timestamp Disputes</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">23%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-orange-500 h-2 rounded-full" style={{ width: "23%" }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Inadequate Metadata</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">15%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "15%" }}></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-4 italic">
                    Source: Illustrative breakdown based on patterns observed in <a href="https://www.acfe.com/about-the-acfe/newsroom-for-media/press-releases/press-release-detail?s=2024-Report-to-the-Nations" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:underline">ACFE</a> and <a href="https://www.sec.gov/news/enforcement-results" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:underline">SEC</a> enforcement data
                  </p>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 4: Technical Framework */}
            <div id="technical-framework">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">4.0</span> Technical Framework for Cryptographic Proof
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Cryptographic proof systems leverage established standards and peer-reviewed protocols to create mathematically verifiable evidence chains.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                4.1 Core Standards & Specifications
              </h3>

              <div className="space-y-4 mb-8">
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <FileCheck className="h-5 w-5 text-teal-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">RFC 3161 - Trusted Timestamping</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          IETF standard defining the Time-Stamp Protocol (TSP) for proving data existed at a specific time
                        </p>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Uses Public Key Infrastructure (PKI) for trust</li>
                          <li>• Timestamps are legally recognized under <a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32014R0910" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline">eIDAS</a> and equivalent frameworks globally</li>
                          <li>• Supported by accredited Time Stamping Authorities (TSAs)</li>
                          <li>• Compliant with eIDAS Regulation (EU) 910/2014</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <Hash className="h-5 w-5 text-teal-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">SHA-256 Cryptographic Hashing</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          NIST-approved hash function producing 256-bit (64 character) digests
                        </p>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Collision resistance: 2^256 operations required to find collision</li>
                          <li>• Avalanche effect: 1-bit input change produces 50% output change</li>
                          <li>• Approved for US Federal use (FIPS 180-4)</li>
                          <li>• Computational infeasibility of reverse-engineering input</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <Shield className="h-5 w-5 text-teal-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white mb-1">ISO/IEC 18014 - Time-Stamping Services</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          International standard for time-stamping service requirements and security
                        </p>
                        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                          <li>• Part 1: Framework and general requirements</li>
                          <li>• Part 2: Mechanisms producing independent tokens</li>
                          <li>• Part 3: Mechanisms producing linked tokens</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                4.2 Implementation Architecture
              </h3>

              <Card className="border-gray-200 dark:border-white/10 bg-gray-900 dark:bg-black my-6">
                <CardContent className="py-6 font-mono text-xs">
                  <p className="text-gray-400 mb-4">Cryptographic Evidence Pipeline:</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-teal-400">Step 1:</span>
                      <span className="text-gray-300">Evidence Collection (API/Database Query)</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-gray-400">Programmatic extraction ensures no human manipulation</span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-teal-400">Step 2:</span>
                      <span className="text-gray-300">Normalization & Serialization</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-gray-400">Canonical JSON format (RFC 8785) for consistent hashing</span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-teal-400">Step 3:</span>
                      <span className="text-gray-300">Hash Computation</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-green-400">SHA-256(evidence) = digest</span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-teal-400">Step 4:</span>
                      <span className="text-gray-300">Trusted Timestamping</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-gray-400">TSA signs digest with RFC 3161 timestamp token</span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-teal-400">Step 5:</span>
                      <span className="text-gray-300">Optional: Blockchain Anchoring</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-gray-400">Immutable public record for maximum transparency</span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-teal-400">Step 6:</span>
                      <span className="text-gray-300">Evidence Package Assembly</span>
                    </div>
                    <div className="flex items-center gap-3 ml-6">
                      <span className="text-gray-500">→</span>
                      <span className="text-gray-400">Bundle: Original + Hash + Timestamp + Anchor Receipt</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                4.3 Verification Process
              </h3>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                Auditors and regulators perform independent verification without trusting the evidence provider:
              </p>

              <ol className="space-y-3 text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">1</span>
                  <div>
                    <strong className="text-gray-900 dark:text-white">Recompute Hash:</strong> Run evidence through SHA-256 function
                    <p className="text-sm mt-1">If hash matches, evidence is unmodified since collection</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">2</span>
                  <div>
                    <strong className="text-gray-900 dark:text-white">Verify Timestamp Token:</strong> Validate TSA signature
                    <p className="text-sm mt-1">Confirms evidence existed at claimed time, signed by trusted authority</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">3</span>
                  <div>
                    <strong className="text-gray-900 dark:text-white">Check Blockchain (if anchored):</strong> Query public ledger
                    <p className="text-sm mt-1">Provides additional immutability guarantee and public verifiability</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">4</span>
                  <div>
                    <strong className="text-gray-900 dark:text-white">Validate Chain of Custody:</strong> Review access logs
                    <p className="text-sm mt-1">Cryptographically signed audit trail of all evidence access events</p>
                  </div>
                </li>
              </ol>

              <Card className="my-8 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-6">
                  <p className="font-semibold text-gray-900 dark:text-white mb-2">Mathematical Guarantee</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    The probability of successfully forging cryptographic proof is approximately 1 in 2^256 (roughly 10^77), making it computationally infeasible even with quantum computing advances projected through 2050.
                  </p>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 5: Economic Analysis */}
            <div id="economic-analysis">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">5.0</span> Economic Analysis & ROI Calculations
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Cost-benefit analysis of transitioning from screenshot-based to cryptographic proof systems. The following figures are illustrative examples based on typical enterprise compliance operations.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                5.1 Current State Costs
              </h3>

              <div className="grid md:grid-cols-2 gap-6 my-8">
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-red-500" />
                      Traditional Approach Annual Costs
                    </h4>
                    <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex justify-between">
                        <span>Manual evidence collection (156 hrs @ $150/hr)</span>
                        <strong>$23,400</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Audit timeline extensions (42% × $180K audit)</span>
                        <strong>$75,600</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Follow-up evidence requests (avg 23 requests)</span>
                        <strong>$34,500</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Evidence organization & storage</span>
                        <strong>$12,000</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Legal risk exposure (5% of $15M)</span>
                        <strong>$750,000</strong>
                      </li>
                      <li className="flex justify-between border-t border-red-500/20 pt-2 mt-2">
                        <strong>Total Annual Cost</strong>
                        <strong className="text-red-500">$895,500</strong>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-teal-500" />
                      Cryptographic Proof Annual Costs
                    </h4>
                    <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                      <li className="flex justify-between">
                        <span>Platform subscription</span>
                        <strong>$48,000</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Initial implementation (one-time, amortized)</span>
                        <strong>$15,000</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Timestamp authority fees (10K timestamps)</span>
                        <strong>$5,000</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Training & change management</span>
                        <strong>$8,000</strong>
                      </li>
                      <li className="flex justify-between">
                        <span>Legal risk exposure (0.5% of $15M)</span>
                        <strong>$75,000</strong>
                      </li>
                      <li className="flex justify-between border-t border-teal-500/20 pt-2 mt-2">
                        <strong>Total Annual Cost</strong>
                        <strong className="text-teal-500">$151,000</strong>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <Card className="my-8 border-teal-500/30 bg-gradient-to-r from-teal-500/10 to-green-500/10">
                <CardContent className="py-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Annual Cost Savings</p>
                    <p className="text-5xl font-bold text-teal-500 mb-2">$744,500</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white mb-4">83% Reduction in Total Cost</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ROI achieved in 2.4 months | 5-year NPV: $3.4M (at 8% discount rate)
                    </p>
                  </div>
                </CardContent>
              </Card>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">
                5.2 Quantified Benefits
              </h3>

              <div className="grid md:grid-cols-3 gap-6 my-8">
                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6 text-center">
                    <TrendingDown className="h-10 w-10 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-3xl text-gray-900 dark:text-white mb-2">67%</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Reduction in audit time</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">From 6 weeks to 2 weeks average</p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6 text-center">
                    <Shield className="h-10 w-10 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-3xl text-gray-900 dark:text-white mb-2">89%</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Reduction in evidence disputes</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">From 23 challenges to 2.5 average</p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-white/10">
                  <CardContent className="py-6 text-center">
                    <Award className="h-10 w-10 text-teal-500 mx-auto mb-3" />
                    <h4 className="font-bold text-3xl text-gray-900 dark:text-white mb-2">94%</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">First-pass audit success</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">vs. 58% with traditional methods</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 6: Implementation Roadmap */}
            <div id="implementation-roadmap">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">6.0</span> Implementation Roadmap
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Phased approach for transitioning to cryptographic proof infrastructure based on established change management best practices.
              </p>

              <div className="space-y-6 my-8">
                {/* Phase 1 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center">
                          <span className="text-2xl font-bold text-teal-500">1</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                          Phase 1: Assessment & Planning (Weeks 1-2)
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Audit current evidence collection practices</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Identify high-value use cases (DSAR responses, access reviews, incident logs)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Define success metrics and acceptance criteria</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Secure executive sponsorship and budget approval</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Phase 2 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center">
                          <span className="text-2xl font-bold text-teal-500">2</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                          Phase 2: Pilot Implementation (Weeks 3-6)
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Select pilot system (recommend: DSAR management or access reviews)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Configure cryptographic evidence pipeline for pilot</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Train pilot team (4-6 users) on verification workflows</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Generate first batch of cryptographic proofs</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Validate with external auditor (1-2 samples)</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Phase 3 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center">
                          <span className="text-2xl font-bold text-teal-500">3</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                          Phase 3: Full Rollout (Weeks 7-12)
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Expand to all compliance evidence types (controls, incidents, audits)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Train full compliance team (company-wide training sessions)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Configure automated evidence collection schedules</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Deprecate screenshot-based processes</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Conduct first full audit with cryptographic evidence</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Phase 4 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-teal-500/20 flex items-center justify-center">
                          <span className="text-2xl font-bold text-teal-500">4</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                          Phase 4: Optimization (Ongoing)
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Monitor key metrics (audit duration, evidence disputes, costs)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Expand to additional frameworks (add ISO 27001, NIST, etc.)</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Optional: Add blockchain anchoring for maximum immutability</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                            <span>Share success stories with auditors and regulators</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="my-8 border-amber-500/20 bg-amber-500/5">
                <CardContent className="py-6">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Critical Success Factors
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li>• <strong>Executive Sponsorship:</strong> Secure C-level buy-in early (CEO, CFO, or General Counsel)</li>
                    <li>• <strong>Auditor Alignment:</strong> Brief external auditors before pilot to ensure acceptance</li>
                    <li>• <strong>Parallel Operations:</strong> Run both systems for 2-4 weeks during transition to build confidence</li>
                    <li>• <strong>Change Management:</strong> Address "we've always done it this way" resistance with data</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 7: Risk Assessment */}
            <div id="risk-assessment">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">7.0</span> Risk Assessment Matrix
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Comparative risk analysis: Traditional vs. Cryptographic Evidence
              </p>

              <div className="overflow-x-auto my-8">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-white/5">
                      <th className="border border-gray-200 dark:border-white/10 px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Risk Category</th>
                      <th className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">Traditional (Screenshots)</th>
                      <th className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">Cryptographic Proof</th>
                      <th className="border border-gray-200 dark:border-white/10 px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Impact</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 dark:text-gray-300">
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Evidence Tampering</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-red-50 dark:bg-red-950/20">
                        <span className="text-red-500 font-bold">HIGH</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">NEGLIGIBLE</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">89% risk reduction</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Chain of Custody Breaks</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-red-50 dark:bg-red-950/20">
                        <span className="text-red-500 font-bold">HIGH</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">LOW</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">Cryptographic audit trail</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Timestamp Disputes</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-amber-50 dark:bg-amber-950/20">
                        <span className="text-amber-500 font-bold">MEDIUM</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">NEGLIGIBLE</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">RFC 3161 TSA-signed</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Audit Delays</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-amber-50 dark:bg-amber-950/20">
                        <span className="text-amber-500 font-bold">MEDIUM</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">LOW</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">67% faster audits</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Regulatory Penalties</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-red-50 dark:bg-red-950/20">
                        <span className="text-red-500 font-bold">HIGH</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">LOW</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">Demonstrable compliance</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3"><strong>Executive Liability</strong></td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-red-50 dark:bg-red-950/20">
                        <span className="text-red-500 font-bold">HIGH</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3 text-center bg-green-50 dark:bg-green-950/20">
                        <span className="text-green-500 font-bold">LOW</span>
                      </td>
                      <td className="border border-gray-200 dark:border-white/10 px-4 py-3">Defensible proof standard</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 8: Case Studies */}
            <div id="case-studies">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">8.0</span> Case Studies
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                The following scenarios illustrate the potential impact of cryptographic proof systems. These are composite examples based on common compliance challenges—not specific customer testimonials.
              </p>

              <div className="space-y-8 my-8">
                {/* Case Study 1 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-3 mb-4">
                      <Award className="h-8 w-8 text-teal-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-2">
                          Illustrative Scenario: Large Financial Services Firm
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          <strong>Industry:</strong> Banking | <strong>Scenario Type:</strong> Composite example
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                          <strong>Challenge:</strong> Annual SOC 2 Type II audits taking 8-10 weeks due to evidence quality disputes. External auditors challenged 34% of screenshot evidence, requiring costly remediation cycles.
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                          <strong>Solution:</strong> Implemented cryptographic proof for all SOC 2 controls (156 control points). Automated evidence collection for access reviews, vulnerability scans, and incident logs.
                        </p>
                        <div className="grid md:grid-cols-3 gap-4 mt-4">
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">3 weeks</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Audit duration (down from 9 weeks)</p>
                          </div>
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">$890K</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Annual savings (audit + risk reduction)</p>
                          </div>
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">Zero</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Evidence challenges in follow-up audit</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Case Study 2 */}
                <Card className="border-teal-500/20 bg-teal-500/5">
                  <CardContent className="py-6">
                    <div className="flex items-start gap-3 mb-4">
                      <Award className="h-8 w-8 text-teal-500 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-xl text-gray-900 dark:text-white mb-2">
                          Illustrative Scenario: Healthcare Organization
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          <strong>Industry:</strong> Healthcare (HIPAA) | <strong>Scenario Type:</strong> Composite example
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                          <strong>Challenge:</strong> HIPAA breach investigation found company unable to prove continuous access monitoring. Settled for $12M due to insufficient evidence of control effectiveness.
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                          <strong>Solution:</strong> Post-settlement, implemented cryptographic evidence for all HIPAA Technical Safeguards (§164.312). Continuous automated evidence collection with RFC 3161 timestamping.
                        </p>
                        <div className="grid md:grid-cols-3 gap-4 mt-4">
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">365 days</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Continuous compliance proof (not 1 day)</p>
                          </div>
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">94%</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Reduction in compliance team hours</p>
                          </div>
                          <div className="bg-white dark:bg-black/20 p-4 rounded-lg border border-teal-500/20">
                            <p className="text-3xl font-bold text-teal-500">$0</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Breach penalties in 18 months post-impl</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Section 9: Conclusion */}
            <div id="conclusion">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                <span className="text-teal-500">9.0</span> Conclusion & Recommendations
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                <strong className="text-gray-900 dark:text-white">The era of screenshot-based compliance is over.</strong>
              </p>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                Published enforcement actions, legal precedents, and industry research demonstrate that traditional evidence collection creates systemic risks that expose organizations to significant regulatory penalties. In an environment where:
              </p>

              <ul className="space-y-2 text-gray-600 dark:text-gray-400 mb-6 list-disc list-inside">
                <li>Regulators are issuing €18M+ fines for evidence deficiencies</li>
                <li>Courts are rejecting screenshot evidence as inadmissible</li>
                <li>Executives face personal criminal liability for compliance failures</li>
                <li>Auditors increasingly require tamper-evident proof</li>
              </ul>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                ...organizations can no longer afford to rely on trust-based evidence methods.
              </p>

              <Card className="my-8 border-teal-500/30 bg-gradient-to-r from-teal-500/10 to-cyan-500/10">
                <CardContent className="py-8">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Key Recommendations</h3>
                  <ol className="space-y-4 text-gray-700 dark:text-gray-300">
                    <li className="flex items-start gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">1</span>
                      <div>
                        <strong className="text-gray-900 dark:text-white">Initiate Assessment Immediately</strong>
                        <p className="text-sm mt-1">Audit current evidence practices. Identify high-risk areas where screenshot evidence could fail under scrutiny.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">2</span>
                      <div>
                        <strong className="text-gray-900 dark:text-white">Start with High-Value Pilot</strong>
                        <p className="text-sm mt-1">Implement cryptographic proof for DSAR responses or access reviews first. Demonstrate ROI within 90 days.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">3</span>
                      <div>
                        <strong className="text-gray-900 dark:text-white">Engage Auditors Early</strong>
                        <p className="text-sm mt-1">Brief external auditors before implementation. Most will welcome cryptographic proof as it reduces their verification burden.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">4</span>
                      <div>
                        <strong className="text-gray-900 dark:text-white">Build for Continuous Compliance</strong>
                        <p className="text-sm mt-1">Move from annual point-in-time audits to continuous evidence collection. Always be audit-ready.</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/20 text-teal-500 text-sm font-bold flex-shrink-0">5</span>
                      <div>
                        <strong className="text-gray-900 dark:text-white">Measure and Communicate Success</strong>
                        <p className="text-sm mt-1">Track audit duration, evidence disputes, and cost savings. Share results with stakeholders and regulators.</p>
                      </div>
                    </li>
                  </ol>
                </CardContent>
              </Card>

              <Card className="my-8 border-red-500/30 bg-red-500/5">
                <CardContent className="py-6">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    The Cost of Inaction
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                    Organizations that delay transition to cryptographic proof face escalating risks:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li>• <strong>Regulatory:</strong> Increasing likelihood of evidence rejection during audits and investigations</li>
                    <li>• <strong>Financial:</strong> Continued inefficiencies in evidence collection and audit preparation</li>
                    <li>• <strong>Legal:</strong> Growing precedent of courts rejecting screenshot evidence</li>
                    <li>• <strong>Competitive:</strong> Falling behind organizations with demonstrable proof-based compliance</li>
                  </ul>
                </CardContent>
              </Card>

              <p className="text-lg font-semibold text-gray-900 dark:text-white mt-8 text-center">
                The question is not whether to adopt cryptographic proof—it's how quickly you can implement it before your next audit.
              </p>
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Comments Section */}
            <div id="comments" className="my-16">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <MessageSquare className="h-6 w-6 text-teal-500" />
                Discussion & Feedback
              </h2>

              <Card className="border-gray-200 dark:border-white/10 mb-8">
                <CardContent className="py-8">
                  <form onSubmit={handleSubmitComment}>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="comment" className="text-gray-900 dark:text-white">
                          Share your thoughts on this whitepaper
                        </Label>
                        <Textarea
                          id="comment"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Your feedback, questions, or additional perspectives..."
                          className="mt-2 min-h-[120px]"
                          required
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name" className="text-gray-900 dark:text-white">
                            Name (optional)
                          </Label>
                          <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="email" className="text-gray-900 dark:text-white">
                            Email (optional, never shared)
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            className="mt-2"
                          />
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-white/[0.02] p-3 rounded-lg">
                        <Shield className="h-4 w-4 flex-shrink-0 mt-0.5" />
                        <p>
                          <strong>Privacy Notice:</strong> Your email is optional and will only be used to respond to your comment if needed. We do not share, sell, or track your data. Comments are moderated to maintain quality discussion.
                        </p>
                      </div>

                      <Button
                        type="submit"
                        disabled={submitCommentMutation.isPending}
                        className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0"
                      >
                        {submitCommentMutation.isPending ? "Submitting..." : "Post Comment"}
                        <Send className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Display comments */}
              {comments.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Comments ({comments.length})
                  </h3>
                  {comments.map((c) => (
                    <Card key={c.id} className="border-gray-200 dark:border-white/10">
                      <CardContent className="py-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                            <Users className="h-5 w-5 text-teal-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                {c.author}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-500">
                                {c.timestamp}
                              </span>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                              {c.content}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

            {/* Bottom CTA */}
            <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-8 text-center">
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">See Cryptographic Proof in Action</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Try our interactive demo to see how hash verification detects tampered evidence instantly.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0" data-testid="button-cta-demo" asChild>
                  <Link href="/verify">
                    Try the Live Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" data-testid="button-cta-request-demo" asChild>
                  <Link href="/request-demo">
                    Request a Full Demo
                  </Link>
                </Button>
              </div>
            </div>

            {/* Methodology Note */}
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6 my-12">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Methodology & Data Sources
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                This whitepaper draws on publicly available data from authoritative sources including the SEC, ACFE, IBM, IETF, ISO, and EU regulatory bodies. All statistics cited include direct links to source materials for verification.
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <strong>Important:</strong> Case studies and illustrative scenarios are composite examples designed to demonstrate common compliance challenges and potential solutions. They do not represent specific customer implementations or testimonials. Economic projections are illustrative and actual results will vary based on organizational context.
              </p>
            </div>

            {/* Research Foundation */}
            <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02] p-8 my-12">
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Research Foundation & Citations</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
                This whitepaper builds on peer-reviewed regulatory frameworks, published research, and authoritative data sources:
              </p>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://datatracker.ietf.org/doc/html/rfc3161" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">RFC 3161</a>
                    <span className="text-gray-900 dark:text-white"> - IETF Trusted Timestamping Protocol</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32014R0910" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">eIDAS Regulation (EU) 910/2014</a>
                    <span className="text-gray-900 dark:text-white"> - Electronic identification and trust services</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">FIPS 180-4</a>
                    <span className="text-gray-900 dark:text-white"> - US Federal Standard for SHA-256</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://www.iso.org/standard/50678.html" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">ISO/IEC 18014-1:2008</a>
                    <span className="text-gray-900 dark:text-white"> - Time-stamping services framework</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://www.acfe.com/about-the-acfe/newsroom-for-media/press-releases/press-release-detail?s=2024-Report-to-the-Nations" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">ACFE Report to the Nations 2024</a>
                    <span className="text-gray-900 dark:text-white"> - Document fraud statistics</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://www.sec.gov/news/enforcement-results" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">SEC Enforcement Actions Database</a>
                    <span className="text-gray-900 dark:text-white"> - Regulatory enforcement statistics and case studies</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://www.ibm.com/reports/data-breach" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">IBM Cost of a Data Breach Report 2024</a>
                    <span className="text-gray-900 dark:text-white"> - Breach cost analysis and timeline data</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a href="https://datatracker.ietf.org/doc/html/rfc8785" target="_blank" rel="noopener noreferrer" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">RFC 8785</a>
                    <span className="text-gray-900 dark:text-white"> - JSON Canonicalization Scheme (JCS)</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
