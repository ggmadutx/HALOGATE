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
  LayoutDashboard,
  BarChart3,
  Network
} from "lucide-react";

export default function InsightBoardroomDisconnect() {
  useEffect(() => {
    document.title = "Boardroom Disconnect: Translating 'Zero Trust' | Halogate Research";
    const descriptionContent = "Board members approve security budgets they can't assess and sign off on risk reports they can't interpret. Learn how to bridge the gap and protect personal assets.";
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
        { label: "Boardroom Disconnect" },
      ]}
    >
      <article className="py-16 px-4 sm:px-6" data-testid="whitepaper-boardroom-disconnect">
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
              Boardroom Disconnect: Translating "Zero Trust" Into Personal Asset Protection
            </h1>
            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4" data-testid="text-whitepaper-subtitle">
              Board members approve budgets they can't assess and sign off on reports they can't interpret. That's personal liability.
            </p>
            <p className="text-lg text-gray-500 dark:text-gray-400 italic">
              When security jargon meets legal liability, the board needs a translator that speaks in evidence.
            </p>
          </div>

          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                The gap between board-level governance and technical security implementation is a primary driver of corporate liability. Board members are frequently presented with "Zero Trust" architectures or "SOC 2 Type II" reports that they lack the technical expertise to interpret. Yet, these same board members are signing off on disclosures that attest to the adequacy of these systems.
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                This paper explores the SEC requirement for boards to understand material cyber risks and the application of Delaware Caremark duties to cybersecurity. We present a framework for translating technical security metrics into boardroom-accessible risk attestation, using cryptographic proof to bridge the gap between "it's working" and "it's defensible."
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">Board Governance</Badge>
                <Badge variant="secondary">Zero Trust</Badge>
                <Badge variant="secondary">Asset Protection</Badge>
                <Badge variant="secondary">Risk Reporting</Badge>
                <Badge variant="secondary">SEC Disclosure</Badge>
              </div>
            </CardContent>
          </Card>

          <Separator className="my-12" />

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-1">
              <AlertTriangle className="h-7 w-7 text-amber-500" /> 1. What Board Members Are Actually Approving
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              When a board approves a cybersecurity budget or signs off on a risk report, they are effectively making a legal attestation about the company's risk management capabilities. Most board members, however, rely entirely on the CISO's presentation, which may be optimized for "green" status rather than for surfacing material risks.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              This reliance on curated, non-verifiable information is the "disconnect." If the information is later found to be inaccurate, the board members can be held personally liable for a failure of oversight.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-2">
              <EyeOff className="h-7 w-7 text-blue-500" /> 2. How Security Jargon Creates Liability Exposure
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Jargon like "Zero Trust," "Lateral Movement," and "Endpoint Detection" often obscures rather than clarifies risk. For a board member, these terms are meaningless without a translation into business risk and legal liability.
            </p>
            <Card className="mb-8 border-blue-500/20 bg-blue-500/5">
              <CardContent className="py-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">The Jargon Trap</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li><strong>False Sense of Security:</strong> High-level technical terms can make a system sound more robust than it is.</li>
                  <li><strong>Inability to Question:</strong> Directors may feel unqualified to challenge technical assertions, leading to rubber-stamping.</li>
                  <li><strong>Disclosure Risk:</strong> Using technical jargon in SEC filings can be viewed as "misleading" if the underlying reality is different.</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-3">
              <Scale className="h-7 w-7 text-purple-500" /> 3. SEC Requirement: Board Oversight of Cyber Risks
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The SEC's 2023 rules explicitly require companies to describe the board's oversight of risks from cybersecurity threats. This includes identifying which board committee or subcommittee is responsible for such oversight and the process by which the board is informed about such risks.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              This isn't just a disclosure requirement; it's a governance mandate. If the board's "process for being informed" is simply a quarterly PowerPoint, the SEC may find that oversight to be inadequate.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-4">
              <Landmark className="h-7 w-7 text-teal-500" /> 4. Delaware Caremark Duties Applied to Cyber
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Delaware law, which governs most US public companies, requires directors to ensure that "reasonable information and reporting systems" exist. In recent years, the courts have applied this "Caremark duty" to cybersecurity.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              A board that ignores "red flags" (like failed audits or known vulnerabilities) or fails to implement an effective reporting system for cyber risks can be held personally liable for breaches that result in material harm to the company.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-5">
              <LayoutDashboard className="h-7 w-7 text-amber-500" /> 5. Board-Level Compliance Dashboards That Work
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              To bridge the gap, boards need dashboards that focus on *evidence status* rather than technical metrics. This means:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 dark:text-gray-300 mb-6">
              <li><strong>Control Health:</strong> Are the controls that protect our most material assets actually working?</li>
              <li><strong>Evidence Freshness:</strong> How old is the data we are relying on for this attestation?</li>
              <li><strong>Third-Party Verification:</strong> Has this status been independently verified by an immutable system?</li>
            </ul>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-6">
              <Network className="h-7 w-7 text-indigo-500" /> 6. Cryptographic Risk Attestation for Directors
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              The ultimate bridge between technical security and boardroom governance is cryptographic attestation. By anchoring security status in a Merkle-based evidence mesh, directors can sign off on disclosures with the confidence that the underlying data is immutable and provable.
            </p>
          </section>

          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" data-testid="heading-section-7">
              <FileCheck className="h-7 w-7 text-green-500" /> 7. Implementation: The Defensible Boardroom
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Translate technical risk into boardroom confidence. Halogate's cryptographic evidence mesh provides the "truth layer" that directors need to protect their personal assets and fulfill their fiduciary duties.
            </p>
            <Card className="border-teal-500/30 bg-teal-500/5">
              <CardContent className="py-8 text-center">
                <h3 className="text-xl font-bold mb-4">Bridge the Boardroom Disconnect</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Protect your directors and your organization with verifiable risk reporting that speaks the language of evidence.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link href="/request-demo">
                    <Button className="bg-teal-600 hover:bg-teal-700 text-white" data-testid="button-request-demo">
                      Request Board Briefing <ArrowRight className="ml-2 h-4 w-4" />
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
