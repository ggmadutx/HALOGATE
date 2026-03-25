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
  Eye,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Layout,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Zap,
  Target
} from "lucide-react";

export default function InsightDarkPatterns() {
  useEffect(() => {
    document.title = "Dark Patterns in Data Collection: UI Compliance | Halogate Research";
    const descriptionContent = "Pre-checked boxes. Buried opt-outs. 'Agree to all' buttons. Learn how your design team might be building a $5M compliance violation through dark patterns and how to audit your consent UI.";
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
        { label: "Dark Patterns in Data Collection" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-dark-patterns">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 14 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              Dark Patterns in Data Collection: How Your UI is Earning You a $5M Fine
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Pre-checked boxes. Buried opt-outs. 'Agree to all' buttons that look identical to 'customize.' Your design team built a compliance violation.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              "When a user is tricked into consent, the consent is not legally valid."
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The concept of "dark patterns"—user interface designs that trick or manipulate users into taking actions they might not otherwise take—has moved from a topic of ethical debate to a central focus of regulatory enforcement. From the EU's Digital Services Act to the FTC's increased scrutiny of "trap and trick" marketing, the design of your user interface is now as critical for compliance as your underlying security architecture.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This whitepaper examines the 6 most common types of dark patterns in consent flows as defined by the EDPB and FTC. We analyze recent enforcement actions, including the French CNIL's landmark cookie fines, and provide a framework for auditing your consent UI and implementing a "Privacy-by-Design" consent architecture.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Dark Patterns</Badge>
                <Badge variant="secondary">Consent Flow</Badge>
                <Badge variant="secondary">EDPB</Badge>
                <Badge variant="secondary">FTC Enforcement</Badge>
                <Badge variant="secondary">CPRA</Badge>
                <Badge variant="secondary">Privacy-by-Design</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <Eye className="h-7 w-7 text-teal-500" /> 1. What Are Dark Patterns?
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The European Data Protection Board (EDPB) defines dark patterns as practices in user interfaces that "attempt to influence users' behavior" and "hinder their ability to protect their personal data."
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-500" /> Overloading
                  </h3>
                  <p className="text-sm text-gray-600">Presenting users with so many options or requests that they become fatigued and simply click "Agree to All" just to make the prompt go away.</p>
                </CardContent>
              </Card>
              <Card className="border-red-500/20">
                <CardContent className="py-6">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" /> Skipping
                  </h3>
                  <p className="text-sm text-gray-600">Designing the interface so that users overlook privacy settings entirely, often through pre-checked boxes or hidden "customize" links.</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Scale className="h-7 w-7 text-blue-500" /> 2. Landmark Enforcement Actions
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators are no longer issuing warnings for poor UI; they are issuing major fines:
            </p>
            <ul className="space-y-4 mb-8">
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>CNIL €150M Fine (Google):</strong> In Jan 2022, the French regulator fined Google €150M because it was more difficult to refuse cookies than to accept them. This established the "one click to refuse" principle.</span>
              </li>
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>FTC vs. Epic Games ($520M):</strong> A significant portion of this record fine was for "dark patterns" used to trick players into making unintended purchases and for making cancellation difficult.</span>
              </li>
              <li className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-amber-500 mt-1 shrink-0" />
                <span><strong>California CPRA:</strong> Explicitly prohibits the use of dark patterns to obtain consent. Any consent obtained via dark patterns is null and void under the law.</span>
              </li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Layout className="h-7 w-7 text-purple-500" /> 3. Auditing Your Consent UI
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              If any of these exist in your consent flow, you are at risk of a major fine:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 ml-4 mb-8">
              <li>Are "Accept" and "Refuse" buttons visually identical (color, size, placement)?</li>
              <li>Are any privacy-related boxes pre-checked by default?</li>
              <li>Does it take more clicks to opt-out than it does to opt-in?</li>
              <li>Is the "customize settings" link buried in small text at the bottom?</li>
              <li>Do you use "confirmshaming" language (e.g., "No thanks, I'd prefer to pay more")?</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <ShieldCheck className="h-7 w-7 text-indigo-500" /> 4. Privacy-by-Design Architecture
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              True compliance starts at the data layer and reflects in the UI. A defensible architecture includes:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <Target className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Granular Consent</p>
                  <p className="text-sm text-gray-600">Allowing users to opt-in to specific data uses (marketing, analytics, functional) without being forced into an all-or-nothing choice.</p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
                <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <p className="font-bold">Verifiable Consent Ledger</p>
                  <p className="text-sm text-gray-600">A cryptographically anchored record of exactly what the user saw and what they agreed to, preventing disputes about the validity of the consent.</p>
                </div>
              </div>
            </div>
          </section>

          <Card className="my-16 bg-primary text-primary-foreground">
            <CardContent className="py-12 text-center">
              <h2 className="text-3xl font-bold mb-4">Is Your UI a Liability?</h2>
              <p className="text-xl mb-8 opacity-90">
                Audit your design today and move to a verifiable, privacy-by-design consent flow.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button size="lg" variant="secondary" data-testid="button-request-demo">
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white/20" data-testid="button-verify-consent">
                    Verify Consent Integrity
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center mt-12 pt-8 border-t">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                <Eye className="h-6 w-6 text-gray-400" />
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
