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
  AlertTriangle,
  Shield,
  Scale,
  Lock,
  Gavel,
  FileCheck,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Search,
  Zap,
  Briefcase,
  Layers,
  Activity
} from "lucide-react";

export default function InsightCEOFallGuy() {
  useEffect(() => {
    document.title = "The CEO as the Fall Guy: Why Boards Sacrifice CEOs | Halogate Research";
    const descriptionContent = "When the board needs someone accountable, the CEO is the most convenient scapegoat. Learn how to protect your role through independent evidence.";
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
        { label: "The CEO as the Fall Guy" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-ceo-fall-guy">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" /> Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" /> 13 min read
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" /> March 2026
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-whitepaper-title">
              The CEO as the Fall Guy: Why Boards Are Sacrificing CEOs to Appease Privacy Regulators
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              When the board needs someone accountable, the CEO is the most convenient scapegoat.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              Indemnification agreements only work until they conflict with regulatory appeasement.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                In the aftermath of major data breaches or regulatory failures, boards of directors face intense pressure from shareholders, regulators, and the public to demonstrate accountability. Frequently, this results in the CEO being designated as the "responsible party" and terminated, often regardless of their direct involvement in the technical failure.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper analyzes the board-level dynamics of accountability, the limitations of traditional indemnification, and the growing trend of regulatory-driven CEO departures. We present a strategy for CEOs to maintain an independent, cryptographically verifiable record of their governance actions, providing a defensive shield that traditional corporate reports cannot provide.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Board Governance</Badge>
                <Badge variant="secondary">CEO Liability</Badge>
                <Badge variant="secondary">Accountability</Badge>
                <Badge variant="secondary">Privacy Regulation</Badge>
                <Badge variant="secondary">Risk Management</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <ShieldAlert className="h-7 w-7 text-amber-500" /> 1. The Board's Accountability Strategy
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When a catastrophic failure occurs, the board has two primary objectives: stabilizing the company and protecting its own members from liability. Termination of the CEO often serves both purposes. It provides a visible "signal of change" to the market and regulators, while simultaneously establishing a clear line of responsibility that stops at the executive level rather than ascending to the board.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              In the "blame game" that follows a breach, the CEO is often caught in the middle—held responsible for technical failures they weren't informed of, or for budget decisions that were approved by the board itself.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <Activity className="h-7 w-7 text-blue-500" /> 2. How CEOs Become the Liability Shield
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Regulators, particularly the SEC and EU DPAs, are increasingly focusing on "the person in charge." By holding the CEO accountable, the board can often argue that the systemic failure was one of execution (CEO) rather than oversight (Board).
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Factors in CEO Sacrificing</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>Visibility:</strong> The CEO is the most visible representative of the company.</li>
                  <li><strong>Contractual Leverage:</strong> Employment contracts often have "cause" clauses related to regulatory failures.</li>
                  <li><strong>Regulatory Appeasement:</strong> Agencies often look more favorably on companies that have "refreshed leadership."</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Gavel className="h-7 w-7 text-purple-500" /> 3. Recent CEO Forced Departures
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              From Equifax to Target to Uber, the history of major data breaches is a history of CEO departures. In many of these cases, the CEO was not aware of the specific technical vulnerability but was held responsible for the "culture of security" or the "failure to disclose."
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              What has changed is the speed of these departures. Under new SEC rules and GDPR enforcement patterns, the "wait and see" period has vanished. Boards now act within days of a material incident to distance the entity from the executive.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Lock className="h-7 w-7 text-teal-500" /> 4. Board Indemnification vs. CEO Exposure
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Many CEOs rely on D&O (Directors and Officers) insurance and corporate indemnification. However, these protections often have "conduct exceptions" for gross negligence or willful misconduct. If a board determines that a CEO's failure to oversee security constitutes gross negligence, they may decline to indemnify, leaving the CEO's personal assets at risk.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <Scale className="h-7 w-7 text-amber-500" /> 5. The Asymmetric Liability in Governance
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The board has the records. The company has the audit trails. If a CEO is terminated, they often lose access to the very evidence they need to defend their actions. This asymmetry creates a massive vulnerability for the outgoing executive.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Layers className="h-7 w-7 text-indigo-500" /> 6. Building a CEO's Independent Evidence Record
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To avoid being the fall guy, a CEO must maintain an independent, verifiable record of their governance activity. This includes:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Verification of Reports:</strong> Cryptographically anchoring the reports they received and the directives they gave.</li>
              <li><strong>Budgetary Records:</strong> Proving that security requests were met or, if denied, the documented rationale.</li>
              <li><strong>Independent Oversight:</strong> Using GRC platforms that provide third-party verification of control status, separate from internal IT reporting.</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: The Defensible Executive
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The best defense against being a scapegoat is an immutable audit trail. Halogate's cryptographic evidence mesh allows CEOs to verify their own diligence, creating a record that stands up even if the board turns against them.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Secure Your Governance Legacy</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Don't rely on corporate memories. Build an independent, verifiable record of your leadership and due diligence.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Executive Briefing <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/verify-hash">
                    <Button variant="outline" data-testid="button-verify-hash">
                      Verify Evidence <Search className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>

          <div className="mt-16 pt-8 border-t">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-2">About the Author</p>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-600 font-bold">GM</div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">Geoffrey Madu</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Founder & CEO, Halogate</p>
                  </div>
                </div>
              </div>
              <Link href="/insights">
                <Button variant="outline" className="no-default-hover-elevate">
                  Back to Insights
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
