import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  Calendar,
  Shield,
  AlertTriangle,
  Users,
  Scale,
  Building2,
  FileCheck,
  TrendingUp,
  Landmark,
  ClipboardCheck,
} from "lucide-react";

export default function InsightBanksCryptoReversal() {
  useEffect(() => {
    document.title = "5 Crypto Companies Just Became Banks | Halogate Insights";
    const metaDescription = document.querySelector('meta[name="description"]');
    const descriptionContent =
      "In December 2025, the OCC conditionally approved five crypto-native companies for national trust bank charters. Here's what it means for traditional banks and what every CCO needs to do now.";
    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:title");
      meta.content = "5 Crypto Companies Just Became Banks. Here's Why Your Bank Should Be Worried.";
      document.head.appendChild(meta);
    }

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:description");
      meta.content = descriptionContent;
      document.head.appendChild(meta);
    }

    const ogType = document.querySelector('meta[property="og:type"]');
    if (!ogType) {
      const meta = document.createElement("meta");
      meta.setAttribute("property", "og:type");
      meta.content = "article";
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
        { label: "5 Crypto Companies Just Became Banks" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="blog-banks-crypto">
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
                <BarChart3 className="mr-1 h-3 w-3" />
                Analysis
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                12 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" />
                February 7, 2026
              </span>
            </div>

            <h1
              className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white"
              data-testid="text-blog-title"
            >
              5 Crypto Companies Just Became Banks. Here's Why Your Bank Should Be Worried.
            </h1>

            <p className="text-lg text-gray-500 dark:text-gray-400 italic" data-testid="text-blog-author">
              Halogate Research Team
            </p>
          </div>

          <Separator className="my-8 bg-gray-200 dark:bg-white/10" />

          {/* Opening Hook */}
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
              In December 2025, the OCC did something unprecedented: it conditionally approved five crypto-native
              companies for national trust bank charters. BitGo. Fidelity Digital Assets. Paxos. Circle. Ripple.
              All approved within six months of application.
            </p>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
              While your bank was still debating whether to form a digital assets committee, these companies were
              building compliance programs purpose-built for the regulatory framework that now exists.
            </p>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-medium">
              The irony is hard to miss: crypto companies are adopting banking compliance faster than banks are
              adopting crypto.
            </p>
          </div>

          <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

          {/* Section: The December Surprise */}
          <section className="mb-16" data-testid="section-december-surprise">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
              <Landmark className="h-7 w-7 text-teal-500 flex-shrink-0" />
              The December Surprise
            </h2>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Five conditional approvals. One month. Zero precedent. Here is what each firm is building:
            </p>

            <Card className="mb-8 border-teal-500/20 bg-teal-500/5">
              <CardContent className="py-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">BitGo</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Institutional-grade digital asset custody with qualified custodian status under federal charter.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Fidelity Digital Assets</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Extending its existing custody infrastructure under a national trust bank framework.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Paxos</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Stablecoin issuance and settlement backed by a national trust charter.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Circle</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        USDC reserve management and payment rails under federal banking supervision.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Ripple</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Cross-border payment settlement and digital asset custody services.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Six months from application to conditional approval. For context, traditional bank mergers take
              12 to 18 months. De novo bank charters often take two to three years. The OCC moved at a pace
              that signals intent, not caution.
            </p>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              This was not a trial balloon. This was a starting gun.
            </p>
          </section>

          {/* Section: Three Letters, One Message */}
          <section className="mb-16" data-testid="section-three-letters">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
              <FileCheck className="h-7 w-7 text-teal-500 flex-shrink-0" />
              Three Letters, One Message
            </h2>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              The foundation was laid before the charters were granted. Three OCC Interpretive Letters
              redefined what banks are permitted to do with digital assets:
            </p>

            <div className="grid gap-4 md:grid-cols-3 mb-8">
              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <p className="font-bold text-teal-500 text-lg mb-2">IL 1184</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    National banks may provide cryptocurrency custody services, including holding unique
                    cryptographic keys associated with digital assets.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <p className="font-bold text-teal-500 text-lg mb-2">IL 1186</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Banks may hold stablecoin reserves, confirming that dollar-backed digital currency
                    management is a permissible banking activity.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <p className="font-bold text-teal-500 text-lg mb-2">IL 1188</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Banks may participate in independent node verification networks, including distributed
                    ledger-based payment systems.
                  </p>
                </CardContent>
              </Card>
            </div>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              The message is clear: the OCC is not asking banks to figure out digital assets. It is telling them
              they can. And competitors already are.
            </p>
          </section>

          {/* Section: The Compliance Paradox */}
          <section className="mb-16" data-testid="section-compliance-paradox">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
              <Scale className="h-7 w-7 text-teal-500 flex-shrink-0" />
              The Compliance Paradox
            </h2>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Here is the part that should keep bank compliance officers up at night.
            </p>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Crypto companies, once derided for avoiding regulation, now have more purpose-built compliance
              infrastructure for digital assets than most traditional banks. They built it because they had to.
              Years of enforcement actions, consent orders, and regulatory scrutiny forced crypto firms to
              invest in compliance systems that banks have never needed to build.
            </p>

            <Card className="my-8 border-amber-500/20 bg-amber-500/5">
              <CardContent className="py-6">
                <h4 className="font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  The Gap in Plain View
                </h4>
                <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-3">
                    <span className="text-amber-500 font-bold mt-0.5">1.</span>
                    <span>
                      Crypto firms have dedicated digital asset compliance teams. Most banks have a working group
                      that meets quarterly.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-500 font-bold mt-0.5">2.</span>
                    <span>
                      Crypto firms have wallet screening, on-chain analytics, and Travel Rule solutions deployed.
                      Most banks are still evaluating vendors.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-amber-500 font-bold mt-0.5">3.</span>
                    <span>
                      Crypto firms have passed OCC examinations. Most banks have never had a digital asset-related
                      exam finding because they have never been examined on it.
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Banks are still treating digital assets as an "emerging risk" when the OCC is treating them as
              permissible activities. That disconnect is a strategic liability.
            </p>
          </section>

          {/* Section: What This Means for Your Bank */}
          <section className="mb-16" data-testid="section-what-this-means">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
              <TrendingUp className="h-7 w-7 text-teal-500 flex-shrink-0" />
              What This Means for Your Bank
            </h2>

            {/* Subsection 1 */}
            <div className="mb-10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-teal-500 flex-shrink-0" />
                Customer Migration Risk
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                Customers will go where services are. If your bank does not offer digital asset custody, clients
                who need it will move to an institution that does. This is not speculation. Fidelity Digital Assets
                already manages custody for institutional clients. Circle already processes billions in stablecoin
                transactions monthly. They are not starting from zero. They are starting from market share.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The question is not whether customers will demand these services. The question is whether they
                will demand them from you or from a newly chartered competitor.
              </p>
            </div>

            {/* Subsection 2 */}
            <div className="mb-10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-teal-500 flex-shrink-0" />
                Regulatory Expectation Shift
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                The OCC expects banks to have assessed digital asset risks even if they choose not to offer services.
                Read that again. Even if your institution has decided not to offer digital asset services, the
                regulator expects a documented risk assessment explaining that decision.
              </p>
              <Card className="my-6 border-teal-500/20 bg-teal-500/5">
                <CardContent className="py-4">
                  <p className="text-gray-700 dark:text-gray-300 text-sm italic">
                    "We are not doing crypto" is no longer an adequate risk assessment. It is, at best, a
                    conclusion without analysis. At worst, it is a finding waiting to happen.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Subsection 3 */}
            <div className="mb-10">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Scale className="h-5 w-5 text-teal-500 flex-shrink-0" />
                The GENIUS Act Countdown
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                The GENIUS Act establishes a comprehensive federal framework for stablecoin issuance and payment.
                Final rules are due by July 2026. That is less than six months from now.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Banks that are not preparing now will miss the window. The institutions that have already received
                charters will have a six-to-twelve-month head start on compliance with a framework that does not
                even exist yet in final form. They are building to the draft. Your bank has not read the draft.
              </p>
            </div>
          </section>

          {/* Section: Three Things Every Bank CCO Needs */}
          <section className="mb-16" data-testid="section-cco-action-items">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
              <ClipboardCheck className="h-7 w-7 text-teal-500 flex-shrink-0" />
              Three Things Every Bank CCO Needs on Their Desk by Monday
            </h2>

            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-8">
              Regardless of whether your institution plans to offer digital asset services, these three
              deliverables should be in progress before the next board meeting.
            </p>

            <div className="space-y-6">
              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-md bg-teal-500/10 text-teal-500 font-bold text-lg flex-shrink-0">
                      1
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white mb-2">
                        Gap Assessment Against OCC Interpretive Letters 1184, 1186, and 1188
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Map your current control environment against the activities these letters authorize. Identify
                        which controls you already have, which need modification, and which do not exist. This is
                        your baseline.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-md bg-teal-500/10 text-teal-500 font-bold text-lg flex-shrink-0">
                      2
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white mb-2">
                        Framework Mapping of Existing Controls to Digital Asset Custody Requirements
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Your BSA/AML program, information security controls, and operational risk framework already
                        cover some of what digital asset custody requires. Map what transfers and what does not. The
                        gap is smaller than most institutions assume, but the gaps that exist are critical.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200 dark:border-white/10">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-md bg-teal-500/10 text-teal-500 font-bold text-lg flex-shrink-0">
                      3
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white mb-2">
                        A 90-Day Readiness Plan That Can Be Presented to the Board
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Not a multi-year digital transformation roadmap. A 90-day plan that demonstrates the
                        institution has assessed the landscape, identified its position, and has a path to readiness.
                        Boards respond to timelines and milestones, not ambiguity.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator className="my-12 bg-gray-200 dark:bg-white/10" />

          {/* Closing CTA */}
          <section data-testid="section-cta">
            <Card className="border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
              <CardContent className="py-10">
                <p className="text-xl font-semibold text-gray-900 dark:text-white mb-4 leading-relaxed">
                  The regulatory uncertainty excuse is gone. The framework exists. The competitors are chartered.
                  The only question left is whether your institution will be ready.
                </p>

                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  Halogate's OCC Custody Readiness platform maps your existing controls to IL 1184, 1186, and 1188
                  requirements, identifies gaps, and generates a board-ready readiness plan in days, not months.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0"
                    data-testid="button-occ-demo"
                    asChild
                  >
                    <Link href="/demos/occ-custody-readiness">
                      Try the OCC Readiness Demo
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" data-testid="button-request-demo" asChild>
                    <Link href="/request-demo">
                      Request a Demo
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </article>
    </PublicLayout>
  );
}
