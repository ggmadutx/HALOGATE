import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  FileText,
  Clock,
  Calendar,
  Settings,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Zap,
  Target,
  FileSearch,
  Users,
  Eye,
  Gavel,
  Shield,
  Activity,
  ArrowRight,
  Database,
  Lock,
  Search,
  Network,
  Fingerprint,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function InsightADMT() {
  useEffect(() => {
    const title = "Automated Decision Making: The New Regulatory Target";
    const description =
      "Your algorithms are making decisions about people's lives. Both California and Europe have decided that's a regulated activity. Learn about GDPR Article 22, CPRA ADMT rules, and building an ADMT compliance architecture.";
    const url = "https://halogate.io/insights/admt-regulation";
    const image = "/og-insights.jpg";

    document.title = `${title} | Halogate`;

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:type", "article");
    setMetaTag("og:url", url);
    setMetaTag("og:image", image);
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", title, false);
    setMetaTag("twitter:description", description, false);
    setMetaTag("twitter:image", image, false);
    setMetaTag("description", description, false);

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const tableOfContents = [
    { number: "1.0", title: "The Rise of the Algorithmic Life", id: "algorithmic-life" },
    { number: "2.0", title: "Defining ADMT: Beyond the 'Black Box'", id: "defining-admt" },
    { number: "3.0", title: "GDPR Article 22: The European Standard", id: "gdpr-article-22" },
    { number: "4.0", title: "California's CPRA: The New Front Line", id: "cpra-california" },
    {
      number: "5.0",
      title: "The Explainability Mandate: Recital 71",
      id: "explainability-mandate",
    },
    { number: "6.0", title: "Case Study: Algorithmic Bias in Finance", id: "case-study-bias" },
    { number: "7.0", title: "Architecture for Defensible ADMT", id: "defensible-architecture" },
    { number: "8.0", title: "Implementation: The 2026 Roadmap", id: "implementation-roadmap" },
  ];

  const citations = [
    {
      title: "GDPR Article 22: Automated individual decision-making, including profiling",
      url: "https://gdpr-info.eu/art-22-gdpr/",
      description:
        "Establishing the right not to be subject to a decision based solely on automated processing.",
    },
    {
      title: "CPRA Proposed Regulations: Automated Decisionmaking Technology",
      url: "https://cppa.ca.gov/regulations/pdf/20231127_admt_draft.pdf",
      description:
        "California Privacy Protection Agency's draft rules for ADMT opt-out and access rights.",
    },
    {
      title: "EU AI Act (Regulation 2024/1689): Requirements for High-Risk AI",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
      description: "Comprehensive regulatory framework for high-risk AI systems in the EU.",
    },
    {
      title: "FTC Report on Algorithmic Bias and Consumer Protection",
      url: "https://www.ftc.gov/news-events/news/press-releases/2021/04/aiming-truth-fairness-equity-your-companys-use-ai",
      description: "FTC's guidance on using AI truthfully, fairly, and equitably.",
    },
    {
      title: "NIST AI Risk Management Framework 1.0",
      url: "https://www.nist.gov/itl/ai-risk-management-framework",
      description:
        "Standard for managing risks to individuals, organizations, and society associated with AI.",
    },
    {
      title: "OECD AI Principles",
      url: "https://oecd.ai/en/dashboards/ai-principles/",
      description: "International standards for trustworthy AI.",
    },
    {
      title: "ICO Guidance on Explainability in AI",
      url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/artificial-intelligence/explaining-decisions-made-with-artificial-intelligence/",
      description:
        "Practical framework for organizations to explain AI-driven decisions to individuals.",
    },
  ];

  const sections = [
    {
      id: "algorithmic-life",
      number: "1.0",
      title: "The Rise of the Algorithmic Life",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In 2026, the majority of life-altering decisions—from credit approvals and insurance
            pricing to job candidate screening and medical triage—are no longer made by humans in
            mahogany-paneled offices. They are made by lines of code, neural networks, and automated
            workflows.
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-teal-500" /> The Transparency Crisis
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "When an algorithm says 'no,' the law requires you to explain why. 'The model
                decided' is no longer a legal defense."
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            As automated systems scale, so does the "Black Box" problem. Organizations have reaped
            the efficiency gains of automation while neglecting the accountability debt. Regulators
            in California and Europe have reached a consensus: the era of opaque algorithmic
            decision-making is over. Automated Decision-Making Technology (ADMT) is now a primary
            regulatory target.
          </p>
        </div>
      ),
    },
    {
      id: "defining-admt",
      number: "2.0",
      title: "Defining ADMT: Beyond the 'Black Box'",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            What qualifies as ADMT? The definition is broader than most organizations realize. It is
            not limited to "AI" or "Machine Learning."
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-blue-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-500" /> Fully Automated Decisions
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Decisions made entirely by software without any human intervention (e.g., an
                  automated rejection of a loan application based on credit score).
                </p>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" /> Assisted Decisions
                </h5>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Systems that significantly influence a human decision (e.g., an algorithm that
                  ranks 1,000 resumes, where the human only sees the top 5).
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Under both GDPR and CPRA, the key threshold is whether the decision has "legal or
            similarly significant effects." This includes any decision that impacts a person's
            financial status, health, access to education, or employment opportunities. If your
            algorithm touches a human's destiny, it is ADMT.
          </p>
        </div>
      ),
    },
    {
      id: "gdpr-article-22",
      number: "3.0",
      title: "GDPR Article 22: The European Standard",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The European Union's <strong>GDPR Article 22</strong> establishes a fundamental right:
            "The data subject shall have the right not to be subject to a decision based solely on
            automated processing, including profiling, which produces legal effects concerning him
            or her."
          </p>
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-6">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-violet-500" /> The Three Safeguards
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              When an organization is permitted to use ADMT (usually through explicit consent or
              necessity for a contract), they must implement:
            </p>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5" />
                <span>The right to obtain human intervention on the part of the controller.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5" />
                <span>The right to express his or her point of view.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5" />
                <span>The right to contest the decision.</span>
              </li>
            </ul>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Crucially, the **EU AI Act** (effective 2026) layers additional requirements on
            "high-risk" systems, mandating rigorous technical documentation, risk management, and
            human oversight. Failure to comply can result in fines of up to 7% of global turnover.
          </p>
        </div>
      ),
    },
    {
      id: "cpra-california",
      number: "4.0",
      title: "California's CPRA: The New Front Line",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            While the EU focuses on the *right not to be subject* to decisions, California's
            **CPRA** (via the CPPA) focuses on the <strong>right to opt-out</strong> and the{" "}
            <strong>right to access information</strong>.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" /> The Opt-Out Right
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Consumers must be given a clear, non-punitive path to opt-out of the use of ADMT
                  for significant decisions. If you cannot provide a non-automated alternative, you
                  may be in violation.
                </p>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <FileSearch className="h-4 w-4 text-amber-500" /> Pre-Use Disclosures
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Organizations must disclose *before* the decision is made exactly what logic will
                  be used and how the consumer can exercise their rights.
                </p>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mt-4">
            The CPPA draft regulations (Nov 2023) indicate that organizations must provide
            "meaningful information about the logic" including the "key parameters" that influenced
            the model.
          </p>
        </div>
      ),
    },
    {
      id: "explainability-mandate",
      number: "5.0",
      title: "The Explainability Mandate: Recital 71",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            What does "meaningful logic" actually mean? <strong>GDPR Recital 71</strong> clarifies
            this as a "right to an explanation." This is not an engineering requirement to provide
            the source code or weights of a neural network. It is a communication requirement to
            explain the <strong>why</strong> in human-readable terms.
          </p>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
              <h5 className="font-bold mb-2">The "Why" vs. The "How"</h5>
              <p className="text-sm text-gray-600">
                The regulator does not care about the gradient descent algorithm. They care about
                the fact that "The loan was denied because your debt-to-income ratio exceeded 40%
                and your last three payments were late."
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200">
              <h5 className="font-bold mb-2">Counterfactual Explanations</h5>
              <p className="text-sm text-gray-600">
                The "gold standard" of explainability: "If your income had been $5,000 higher, the
                decision would have been 'Yes'." This allows individuals to actually contest and
                correct the logic.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "case-study-bias",
      number: "6.0",
      title: "Case Study: Algorithmic Bias in Finance",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The liability of ADMT is most acute in financial services. A major US credit card issuer
            faced scrutiny when its algorithm allegedly granted significantly lower credit limits to
            women than men with identical financial profiles.
          </p>
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3">The Proxy Problem</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Even if an algorithm does not explicitly use "gender" or "race" as a variable, it
                may pick up <strong>proxies</strong>. For example, zip codes or shopping habits can
                become statistically identical to race or gender. Without rigorous{" "}
                <strong>Bias Auditing</strong> and <strong>Verifiable Logic</strong>, an
                organization may be committing systemic discrimination without knowing it.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      id: "defensible-architecture",
      number: "7.0",
      title: "Architecture for Defensible ADMT",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            To build a defensible ADMT system, organizations must move from "manual reviews" to{" "}
            <strong>Cryptographic Transparency</strong>. Halogate provides the "Truth Layer" for
            automated decisions.
          </p>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Fingerprint className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Decision Snapshots</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Every automated decision is captured with its inputs, the specific version of the
                  model used, and the generated explanation. This is cryptographically hashed and
                  anchored.
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-5 rounded-xl border border-teal-500/20 bg-white dark:bg-gray-900 shadow-sm">
              <Lock className="h-6 w-6 text-teal-500 shrink-0" />
              <div>
                <p className="font-bold mb-1">Verifiable Audit Trail</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  When a regulator or consumer contests a decision, you don't provide a "generic"
                  explanation. You provide a verifiable proof of the *exact* logic applied at that
                  moment in time.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "implementation-roadmap",
      number: "8.0",
      title: "Implementation: The 2026 Roadmap",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The window for "wait and see" has closed. Organizations using ADMT for significant
            decisions must execute a 12-month readiness plan.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Month 1-3: Inventory & Assessment</h5>
              <p className="text-xs text-gray-600">
                Identify every decision-making algorithm in the enterprise. Conduct Algorithmic
                Impact Assessments (AIAs) to identify "high-risk" systems.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Month 4-6: Transparency Logic</h5>
              <p className="text-xs text-gray-600">
                Implement "Explainability Modules" that translate model weights into human-readable
                parameters for every automated decision.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Month 7-9: Opt-Out & Review Path</h5>
              <p className="text-xs text-gray-600">
                Build the human-in-the-loop workflows. Ensure every "No" from an algorithm has a
                clear "Contest" button and a trained human reviewer.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200">
              <h5 className="font-bold text-sm mb-2">Month 10-12: Cryptographic Anchoring</h5>
              <p className="text-xs text-gray-600">
                Deploy the Halogate Truth Layer to ensure that every decision is immutable,
                verifiable, and defensible in a court of law.
              </p>
            </div>
          </div>
          <Card className="bg-primary text-primary-foreground border-none mt-8">
            <CardContent className="py-12 text-center">
              <h3 className="text-2xl font-bold mb-4">Is Your Algorithm Legally Defensible?</h3>
              <p className="mb-8 opacity-90 max-w-2xl mx-auto">
                Don't wait for a class-action lawsuit or a regulatory fine. Secure your automated
                decisions with Halogate's cryptographic transparency framework.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/request-demo">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="font-bold"
                    data-testid="button-request-demo"
                  >
                    Request Strategy Session
                  </Button>
                </Link>
                <Link href="/verify-hash">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 border-white/20 hover:bg-white/20 font-bold"
                    data-testid="button-verify-decision"
                  >
                    Explore Truth Layer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Automated Decision Making: The New Regulatory Target in California and Europe"
      subtitle="Your algorithms are making decisions about people's lives. Both California and Europe have decided that's a regulated activity."
      author="Geoffrey Madu"
      authorRole="Founder & CEO, Halogate"
      date="March 2026"
      readTime="20 min read"
      abstract="Automated Decision-Making Technology (ADMT)—from credit scoring and insurance underwriting to recruitment algorithms and pricing models—has moved to the forefront of the regulatory agenda. In both the European Union and California, new rules are mandating increased transparency, opt-out rights, and 'explainability' for automated systems that significantly affect individuals. This whitepaper explores the regulatory landscape of ADMT and provides a framework for building an ADMT compliance architecture."
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
    />
  );
}
