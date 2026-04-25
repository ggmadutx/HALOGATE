import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  ArrowRight,
  Scale,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Globe,
  Building2,
  Landmark,
  Lock,
  TrendingUp,
  Users,
  Map,
  Target,
  Layers,
  Gavel,
  Network,
  FileText,
  Flag,
  Briefcase,
  ShieldCheck,
  Clock,
  DollarSign,
  Handshake,
  Route,
  Compass,
  Anchor,
  GitBranch,
} from "lucide-react";

export default function InsightTransatlanticCartography() {
  useEffect(() => {
    const title = "The Missing Cartography: Five Passages from US Operations to EU Authorization";
    const description =
      "A practical map of the licensing mechanisms available to US digital asset companies seeking EU market access under MiCA — the cartography Antonio A. Batalla called for.";
    const url = "https://halogate.io/insights/transatlantic-cartography";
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
    { number: "1.0", title: "Accepting the Challenge", id: "accepting-challenge" },
    { number: "2.0", title: "Why Cartography, Not Strategy", id: "why-cartography" },
    { number: "3.0", title: "Passage I: Direct NCA Authorization", id: "passage-direct" },
    {
      number: "4.0",
      title: "Passage II: Acquisition of an Authorized EU Entity",
      id: "passage-acquisition",
    },
    {
      number: "5.0",
      title: "Passage III: Strategic Partnership with a Licensed CASP",
      id: "passage-partnership",
    },
    {
      number: "6.0",
      title: "Passage IV: Transitional Regime Navigation",
      id: "passage-transitional",
    },
    { number: "7.0", title: "Passage V: The EMI–CASP Dual License", id: "passage-emi" },
    {
      number: "8.0",
      title: "Choosing the Passage: A Decision Framework",
      id: "decision-framework",
    },
    { number: "9.0", title: "The NCA Selection Problem", id: "nca-selection" },
    { number: "10.0", title: "What the Stack Actually Buys You", id: "stack-value" },
    { number: "11.0", title: "From Coastline to Interior", id: "coastline-interior" },
  ];

  const citations = [
    {
      title:
        "Regulation (EU) 2023/1114 — Markets in Crypto-Assets (MiCA), Title V: Authorization of CASPs",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description:
        "Articles 59–83 establishing the CASP authorization framework, passporting rights, and ongoing supervisory obligations",
    },
    {
      title:
        "Antonio A. Batalla, 'A New Digression: When the Stack Travels but the Business Model Cannot' (March 2026)",
      url: "https://www.linkedin.com/pulse/new-digression-when-stack-travels-business-model-cannot-batalla-wddve/",
      description:
        "Follow-up analysis accepting the Layer 5 thesis while calling for a practical cartography of transatlantic licensing routes",
    },
    {
      title:
        "ESMA Guidelines on MiCA Authorization — Technical Standards for CASP Applications (2024–2025)",
      url: "https://www.esma.europa.eu/policy-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica",
      description:
        "ESMA supervisory guidance on NCA application procedures, fitness-and-propriety assessments, and governance expectations",
    },
    {
      title: "Regulation (EU) 2022/2554 — Digital Operational Resilience Act (DORA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
      description:
        "ICT risk management requirements applicable to all financial entities including authorized CASPs",
    },
    {
      title: "EBA Guidelines on Prudential Requirements for CASPs under MiCA",
      url: "https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/crypto-assets",
      description:
        "Capital adequacy, own funds calculations, and prudential safeguards for CASP authorization classes",
    },
    {
      title: "MiCA Article 65 — Passporting of Crypto-Asset Services",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description:
        "Freedom to provide crypto-asset services across member states on the basis of home-state NCA authorization",
    },
    {
      title: "Directive 2009/110/EC — Electronic Money Institutions (EMD2)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32009L0110",
      description:
        "EMI licensing framework relevant to stablecoin issuers seeking dual EMI–CASP authorization under MiCA",
    },
    {
      title: "MiCA Article 143 — Transitional Measures for Existing Crypto-Asset Service Providers",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description:
        "Grandfather provisions allowing firms operating under national regimes to continue during the transition period",
    },
    {
      title: "BaFin — Guidance on Crypto Custody Business Licensing (KWG § 1 Abs. 1a Satz 2 Nr. 6)",
      url: "https://www.bafin.de/EN/Aufsicht/BankenFinanzdienstleister/Zulassung/Kryptoverwahrgeschaeft/kryptoverwahrgeschaeft_node_en.html",
      description:
        "German pre-MiCA national licensing framework for crypto custody — basis for transitional regime passage",
    },
    {
      title: "AMF — Registration and Licensing of Digital Asset Service Providers (PSAN/DASP)",
      url: "https://www.amf-france.org/en/professionals/fintech/my-relations-amf/obtain-dasp-authorisation",
      description:
        "French pre-MiCA DASP framework — basis for transitional regime claims under MiCA Article 143",
    },
    {
      title:
        "Halogate — Layer 5: When the Stack Travels but the Business Model Cannot (February 2026)",
      url: "https://halogate.io/insights/layer-5-fragmentation",
      description:
        "The preceding analysis establishing the five-layer compliance architecture and the non-portability thesis",
    },
    {
      title:
        "Halogate — The DORA-MiCA Compliance Stack: A Unified Framework for CASPs (February 2026)",
      url: "https://halogate.io/blog/dora-mica-unified-compliance-stack",
      description:
        "The unified five-layer framework for integrating DORA and MiCA compliance that initiated this exchange",
    },
  ];

  const sections = [
    {
      id: "accepting-challenge",
      number: "1.0",
      title: "Accepting the Challenge",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Compass className="h-5 w-5 text-teal-500" /> The Provocation
              </h4>
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                "We can already see the coastline, but the map is still incomplete."
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                — Antonio A. Batalla,{" "}
                <a
                  href="https://www.linkedin.com/pulse/new-digression-when-stack-travels-business-model-cannot-batalla-wddve/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 hover:underline"
                >
                  A New Digression
                </a>
                , March 2026
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Antonio A. Batalla's response to our Layer 5 paper was, characteristically, both
            generous and precise. He accepted the central thesis — that a stack can travel but a
            business model may not — while identifying exactly where the analysis needed to go next.
            His phrase was deliberate: the asymmetry "remains orphaned of proper cartography." We
            can see where the journey ends. We have not yet drawn the routes.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This paper accepts that challenge. It is not a revision of Layer 5. Layer 5 established
            that the legal perimeter is non-portable and that no amount of technical excellence can
            substitute for regulatory authorization. Antonio A. Batalla agreed, adding that "a
            strong stack is an advantage; it is not a passport." Both observations remain correct.
            What was missing — and what Antonio A. Batalla rightly demanded — was the practical
            cartography: not whether the journey is hard, but which routes actually exist.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            What follows is an attempt to draw that map. We identify five distinct passages
            available to US digital asset companies seeking EU market access under MiCA. Each
            passage has different requirements, timelines, capital costs, risk profiles, and
            strategic implications. None of them is simple. None of them can be automated. But all
            of them are navigable — and the choice between them is itself a strategic decision that
            shapes the firm's European future.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Antonio A. Batalla also made a distinction that deserves emphasis: the difference
            between market access and market presence. We adopt that distinction here. This paper
            maps the passages to market access — the legal and regulatory routes to authorization.
            Market presence — the commercial, cultural, and operational work of actually building a
            European business — is a separate cartography that deserves its own treatment.
          </p>
        </div>
      ),
    },
    {
      id: "why-cartography",
      number: "2.0",
      title: "Why Cartography, Not Strategy",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The word "cartography" is not decorative. Antonio A. Batalla chose it deliberately, and
            it carries a specific implication that distinguishes this exercise from strategic
            consulting or regulatory guidance.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A strategy tells you what to do. A map shows you what exists. The distinction matters
            because the transatlantic licensing landscape is not a single optimization problem with
            a single optimal solution. It is a terrain with multiple viable routes, each suited to
            different starting positions, risk tolerances, capital structures, and business models.
            A firm with $50M in venture backing and an existing OCC trust charter faces a different
            landscape than a 15-person DeFi protocol looking to formalize its European user base.
            Both need maps. Neither needs the other's strategy.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Map className="h-5 w-5 text-teal-500" /> Five Passages at a Glance
              </h4>
              <div className="space-y-3">
                {[
                  {
                    num: "I",
                    name: "Direct NCA Authorization",
                    who: "Well-capitalized firms building for long-term EU presence",
                    time: "6–18 months",
                    cost: "EUR 350K–1.3M",
                    color: "teal",
                  },
                  {
                    num: "II",
                    name: "Acquisition of an Authorized EU Entity",
                    who: "Firms seeking speed and existing supervisory relationships",
                    time: "3–9 months",
                    cost: "EUR 2M–25M+",
                    color: "blue",
                  },
                  {
                    num: "III",
                    name: "Strategic Partnership with a Licensed CASP",
                    who: "Firms testing EU demand before committing to full authorization",
                    time: "2–6 months",
                    cost: "EUR 50K–300K annual",
                    color: "indigo",
                  },
                  {
                    num: "IV",
                    name: "Transitional Regime Navigation",
                    who: "Firms with existing EU operations under national frameworks",
                    time: "12–18 months (window closing)",
                    cost: "EUR 200K–800K",
                    color: "amber",
                  },
                  {
                    num: "V",
                    name: "EMI–CASP Dual License",
                    who: "Stablecoin issuers and firms needing fiat-crypto integration",
                    time: "9–24 months",
                    cost: "EUR 500K–2M",
                    color: "purple",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className={`flex gap-4 p-4 rounded-lg bg-${item.color}-500/5 border border-${item.color}-500/20`}
                  >
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-full bg-${item.color}-500/10 flex items-center justify-center text-${item.color}-500 font-bold text-sm`}
                    >
                      {item.num}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 dark:text-white text-sm">
                        {item.name}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.who}</p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-xs text-gray-500">
                          <strong>Timeline:</strong> {item.time}
                        </span>
                        <span className="text-xs text-gray-500">
                          <strong>Cost range:</strong> {item.cost}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Each passage is examined below in detail: what it requires, who it suits, where it
            leads, and what it costs. But first, a caveat that Antonio A. Batalla would insist upon:
            this cartography is drawn as of March 2026. MiCA's Level 2 and Level 3 regulatory
            technical standards are still being finalized. NCA practices are still crystallizing.
            The GENIUS Act remains in legislative flux. The map will need revision. What matters now
            is that the map exists at all.
          </p>
        </div>
      ),
    },
    {
      id: "passage-direct",
      number: "3.0",
      title: "Passage I: Direct NCA Authorization",
      content: (
        <div className="space-y-6">
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Landmark className="h-5 w-5 text-teal-500" /> The Sovereign Route
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Apply directly to a national competent authority for MiCA CASP authorization.
                Establish an EU legal entity. Build or adapt governance, capital, and operational
                infrastructure to meet MiCA Title V and DORA requirements. Receive authorization.
                Passport across 27 member states.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the passage that MiCA was designed for, and it is the one that most US firms
            instinctively reach for — because it mirrors the logic of domestic licensing. You
            identify the regulator. You prepare the application. You submit. You wait. You receive
            authorization or you don't.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The mechanics are straightforward in principle. MiCA Article 59 requires that a CASP
            applicant be a legal person established in a member state. Article 62 specifies the
            application contents: a programme of operations, a description of governance
            arrangements, evidence of good repute and competence of management, proof of own funds
            (EUR 50,000 to EUR 150,000 depending on service class), business continuity
            arrangements, ICT security policies, and — critically — a description of the internal
            control mechanisms designed to comply with AML/CFT obligations.
          </p>
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 dark:text-white">
              What the application actually requires
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  category: "Entity & Governance",
                  items: [
                    "EU-incorporated legal entity (not a branch)",
                    "Board composition with EU-resident directors",
                    "Organizational chart with clear reporting lines",
                    "Fit-and-proper documentation for all qualifying shareholders and management",
                  ],
                  icon: Building2,
                },
                {
                  category: "Capital & Prudential",
                  items: [
                    "Minimum own funds (EUR 50K–150K by service class)",
                    "Professional indemnity insurance or equivalent",
                    "Audited financial projections (3-year minimum)",
                    "Capital adequacy calculation methodology",
                  ],
                  icon: DollarSign,
                },
                {
                  category: "Operational & ICT",
                  items: [
                    "ICT risk management framework (DORA Art. 6)",
                    "Business continuity and disaster recovery plans",
                    "Incident classification and reporting procedures",
                    "Third-party ICT provider register and oversight",
                  ],
                  icon: Shield,
                },
                {
                  category: "Compliance & Conduct",
                  items: [
                    "AML/CFT program with EU-specific risk assessment",
                    "Conflicts of interest policy",
                    "Complaints handling procedure",
                    "Client asset segregation arrangements (if custody)",
                  ],
                  icon: Scale,
                },
              ].map((group) => (
                <Card
                  key={group.category}
                  className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
                >
                  <CardContent className="py-5">
                    <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                      <group.icon className="h-4 w-4 text-teal-500" /> {group.category}
                    </h5>
                    <ul className="space-y-2">
                      {group.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400"
                        >
                          <CheckCircle2 className="h-3 w-3 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The NCA has up to 40 working days to assess the completeness of the application (Article
            63), then 25 working days to issue a draft decision, followed by consultation with
            relevant authorities. In practice, the total timeline from submission to authorization
            ranges from 3 to 12 months depending on the NCA — but this understates the real
            timeline, because most of the work occurs before submission. A well-prepared application
            typically requires 3 to 6 months of pre-submission preparation: entity incorporation,
            governance buildout, policy drafting, capital arrangement, and preliminary dialogue with
            the NCA.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The Pre-Submission Trap
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Most US firms underestimate the pre-submission phase. The NCA application is not a
                form to fill out. It is a comprehensive demonstration of regulatory readiness. An
                incomplete or poorly structured application doesn't just delay authorization — it
                signals to the NCA that the applicant does not understand the regime. First
                impressions with supervisors are supervisory relationships. They persist.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Best suited for:</strong> Well-capitalized firms with a clear European business
            case, willingness to invest EUR 350K–1.3M in Year 1, and a long-term commitment to the
            EU market. This is the passage for firms building a permanent European presence — not
            testing the waters.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>What the stack buys you:</strong> This is where Antonio A. Batalla's framing
            proves most precise. A mature compliance stack — Layers 1 through 3 of the architecture
            we described in the earlier papers — does not replace the NCA application. But it
            materially accelerates the pre-submission preparation. Evidence systems, control
            frameworks, governance patterns, and risk assessment methodologies that have been
            validated by US auditors translate structurally to MiCA requirements. The firm is not
            starting from a blank page. It is adapting an existing architecture to a new regulatory
            dialect. That adaptation is still expensive. But it is meaningfully less expensive than
            building from zero.
          </p>
        </div>
      ),
    },
    {
      id: "passage-acquisition",
      number: "4.0",
      title: "Passage II: Acquisition of an Authorized EU Entity",
      content: (
        <div className="space-y-6">
          <Card className="border-blue-500/20 bg-blue-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Handshake className="h-5 w-5 text-blue-500" /> The Acquisition Route
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Acquire a controlling stake in an entity that already holds MiCA CASP authorization
                (or a grandfathered national license in transition to MiCA). Inherit the
                authorization, the supervisory relationship, the EU legal entity, and — critically —
                the institutional memory of having navigated the licensing process.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the passage that moves fastest, and it is the one that most directly addresses
            the timing problem Antonio A. Batalla identified. A direct NCA application, properly
            executed, takes 6 to 18 months. An acquisition can close in 3 to 9 months — because the
            authorization already exists. What the acquirer purchases is not just a license. It is a
            supervisory history, a governance structure that has already passed NCA scrutiny, and a
            set of institutional relationships that would take years to build organically.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The passage is not without complications. MiCA Article 83 requires notification to the
            NCA of any proposed acquisition of a qualifying holding in a CASP (typically 10% or more
            of capital or voting rights). The NCA has up to 60 working days to assess the
            acquisition and may oppose it if the acquirer fails fitness-and-propriety tests, if the
            acquisition would compromise the CASP's sound and prudent management, or if there are
            reasonable grounds to suspect money laundering or terrorist financing connections.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-green-500/20 bg-green-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> Advantages
                </h5>
                <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Fastest path to authorization — inherits existing license</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Established NCA relationship and supervisory track record</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Existing EU entity with governance infrastructure</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>May include existing EU customer base and banking relationships</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Institutional knowledge of local regulatory expectations</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" /> Risks
                </h5>
                <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      Acquisition premium — EU licensed entities command 3–10x revenue multiples
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Hidden compliance liabilities inherited with the entity</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>Cultural and operational integration challenges</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      NCA may scrutinize change-of-control more aggressively than fresh applications
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      Governance structures may need significant restructuring post-acquisition
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The acquisition market for EU-licensed digital asset entities is currently
            seller-favorable. MiCA's authorization requirements have created a supply constraint:
            there are more firms seeking EU market access than there are authorized entities
            available for acquisition. This pricing pressure is likely to intensify through
            2026–2027 as transitional periods expire and the population of authorized CASPs grows
            slowly relative to demand.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Best suited for:</strong> Well-funded firms (Series B+, or established
            incumbents) with an urgent European timeline and the capital to pay acquisition
            premiums. Particularly advantageous for firms whose US operations already demonstrate
            the kind of institutional maturity that NCAs evaluate during change-of-control
            assessments.
          </p>
        </div>
      ),
    },
    {
      id: "passage-partnership",
      number: "5.0",
      title: "Passage III: Strategic Partnership with a Licensed CASP",
      content: (
        <div className="space-y-6">
          <Card className="border-indigo-500/20 bg-indigo-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Network className="h-5 w-5 text-indigo-500" /> The Partnership Route
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Enter the EU market through a contractual arrangement with an already-authorized
                CASP. The licensed partner provides the regulatory perimeter — the authorization,
                the NCA relationship, the EU entity structure. The US firm provides technology,
                liquidity, or operational capability. The arrangement may take the form of a
                white-label agreement, an outsourcing relationship, or a joint venture.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This is the passage for firms that are not yet ready to commit the capital or timeline
            required by Passages I or II — but want European market exposure while they build toward
            full authorization. It is also the passage that most directly tests Antonio A. Batalla's
            distinction between market access and market presence.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The licensed CASP provides what the US firm cannot produce on its own: regulatory
            authorization. The US firm operates under the partner's license, subject to the
            partner's compliance framework, and within the partner's supervisory perimeter. From the
            NCA's perspective, the licensed CASP remains the regulated entity. The US firm is a
            service provider — potentially an outsourced or delegated function under DORA's
            third-party ICT framework.
          </p>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-5">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The DORA Oversight Constraint
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Any partnership arrangement where the US firm provides technology or operational
                services to the licensed EU CASP triggers DORA's third-party ICT risk management
                requirements (Chapter V). The licensed CASP must maintain a register of the
                arrangement, conduct pre-contractual assessments, include mandatory contractual
                provisions (including audit rights and exit strategies), and assess concentration
                risk. This is not optional. The partnership cannot be structured as an informal
                commercial arrangement. It must be architected as a formally governed outsourcing or
                delegation relationship that the NCA can supervise.
              </p>
            </CardContent>
          </Card>
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900 dark:text-white">Three partnership models</h4>
            {[
              {
                model: "White-Label",
                desc: "The US firm's technology operates under the EU partner's brand and license. End customers interact with the licensed CASP. The US firm is invisible to the market but provides the operational backbone.",
                pros: "Fastest to market (2–4 months). Lowest capital requirement. No EU entity needed initially.",
                cons: "No brand presence. Complete dependency on partner's license. Revenue share typically 30–50%.",
                icon: Layers,
              },
              {
                model: "Outsourced Operations",
                desc: "The licensed CASP outsources specific operational functions — technology infrastructure, analytics, risk scoring — to the US firm. The CASP retains regulatory responsibility and customer-facing operations.",
                pros: "Preserves some US firm brand identity. Cleaner regulatory boundary. Easier to transition to Passage I later.",
                cons: "DORA outsourcing requirements apply in full. NCA may scrutinize the arrangement. Limited commercial flexibility.",
                icon: GitBranch,
              },
              {
                model: "Joint Venture",
                desc: "The US firm and an EU partner create a jointly-owned entity that applies for its own CASP authorization. Combines the US firm's technology and capital with the EU partner's regulatory knowledge and local presence.",
                pros: "Both parties share risk and reward. Combines complementary capabilities. JV entity builds its own supervisory track record.",
                cons: "Complex governance. Potential conflicts between shareholder interests. Authorization timeline reverts to Passage I (6–18 months).",
                icon: Handshake,
              },
            ].map((item) => (
              <Card
                key={item.model}
                className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]"
              >
                <CardContent className="py-5">
                  <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-indigo-500" /> {item.model}
                  </h5>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{item.desc}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-xs">
                      <span className="font-medium text-green-600 dark:text-green-400">
                        Advantages:
                      </span>{" "}
                      <span className="text-gray-600 dark:text-gray-400">{item.pros}</span>
                    </div>
                    <div className="text-xs">
                      <span className="font-medium text-amber-600 dark:text-amber-400">
                        Constraints:
                      </span>{" "}
                      <span className="text-gray-600 dark:text-gray-400">{item.cons}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Best suited for:</strong> Firms in the validation phase — testing European
            demand, building institutional knowledge, and preparing for eventual full authorization.
            Also appropriate for smaller firms that lack the capital for Passage I or II but have
            technology or capability that European partners value. The partnership passage is not a
            destination. It is a staging area.
          </p>
        </div>
      ),
    },
    {
      id: "passage-transitional",
      number: "6.0",
      title: "Passage IV: Transitional Regime Navigation",
      content: (
        <div className="space-y-6">
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" /> The Grandfather Route
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                MiCA Article 143 allows crypto-asset service providers that were already operating
                under national law before MiCA's application date to continue providing services
                during a transitional period — up to 18 months, depending on the member state. Firms
                with existing national authorizations or registrations can use this window to
                prepare and submit their full MiCA CASP application while continuing operations.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This passage is the most time-sensitive, and it is the one most likely to be
            misunderstood by US firms approaching Europe for the first time. The transitional regime
            is not an open door. It is a closing window — and it is only available to firms that
            were already operating under a national framework before MiCA's full application.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The relevant national frameworks include Germany's crypto custody license under KWG § 1,
            France's PSAN/DASP registration under the AMF, Lithuania's VASP registration, and
            similar national regimes across the EU. A US firm that obtained one of these national
            registrations before MiCA's application — or that acquired a firm holding one — can
            invoke Article 143 to continue operating while preparing its full MiCA application.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">
                  Transitional Period by Member State
                </h5>
                <div className="space-y-2 text-xs">
                  {[
                    {
                      country: "Germany (BaFin)",
                      period: "18 months",
                      note: "Full transitional period",
                    },
                    { country: "France (AMF)", period: "18 months", note: "For registered DASPs" },
                    {
                      country: "Lithuania (Bank of Lithuania)",
                      period: "18 months",
                      note: "For registered VASPs",
                    },
                    {
                      country: "Ireland (CBI)",
                      period: "Up to 18 months",
                      note: "Subject to CBI confirmation",
                    },
                    {
                      country: "Netherlands (AFM/DNB)",
                      period: "Varies",
                      note: "Shorter period under discussion",
                    },
                  ].map((item) => (
                    <div
                      key={item.country}
                      className="flex items-center justify-between p-2 rounded bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                    >
                      <span className="font-medium text-gray-900 dark:text-white">
                        {item.country}
                      </span>
                      <div className="text-right">
                        <Badge
                          variant="outline"
                          className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs"
                        >
                          {item.period}
                        </Badge>
                        <p className="text-gray-500 mt-0.5">{item.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="border-red-500/20 bg-red-500/5">
              <CardContent className="py-5">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" /> Critical Constraints
                </h5>
                <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      Must have been operating under national law <strong>before</strong> MiCA's
                      application date
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      Transitional rights do not include passporting — services are limited to the
                      member state of registration
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      The window is closing — firms that did not secure national registration are
                      too late for this passage
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>DORA obligations apply regardless of transitional status</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span>
                      NCAs may apply heightened scrutiny to transitional firms perceived as
                      "fast-tracking"
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Best suited for:</strong> US firms that had the foresight (or the advisory
            guidance) to obtain a national registration in an EU member state before MiCA's full
            application. For these firms, the transitional regime provides the critical asset of
            operational continuity — they can serve EU customers while preparing their MiCA
            application, rather than facing a gap between national license expiry and MiCA
            authorization. For firms that did not secure a national registration, this passage is no
            longer available.
          </p>
        </div>
      ),
    },
    {
      id: "passage-emi",
      number: "7.0",
      title: "Passage V: The EMI–CASP Dual License",
      content: (
        <div className="space-y-6">
          <Card className="border-purple-500/20 bg-purple-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-purple-500" /> The Dual Authorization Route
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                For firms whose business model involves both crypto-asset services and the issuance
                or redemption of e-money tokens (stablecoins pegged to fiat currencies), MiCA
                requires dual authorization: an Electronic Money Institution (EMI) license under
                EMD2 and a CASP authorization under MiCA Title V. This is a distinct passage with
                its own requirements, timelines, and strategic implications.
              </p>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            MiCA's treatment of stablecoins is one of the regulation's most consequential design
            choices. Asset-Referenced Tokens (ARTs) and E-Money Tokens (EMTs) are subject to
            requirements that go beyond standard CASP obligations: reserve asset requirements,
            redemption rights, restrictions on interest payments, and — for "significant" tokens —
            direct ESMA/EBA supervision rather than NCA-level oversight.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            For a US firm that issues or plans to issue stablecoins in the EU market, a standalone
            CASP authorization is insufficient. MiCA Article 48 requires that EMT issuers be
            authorized as credit institutions or electronic money institutions. The CASP
            authorization permits the firm to provide services related to crypto-assets. The EMI
            license permits the firm to issue e-money tokens. The two authorizations are
            complementary but distinct — and they involve different NCAs, different capital
            requirements, and different supervisory expectations.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Scale className="h-5 w-5 text-purple-500" /> CASP vs. EMI–CASP Comparison
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-white/10">
                      <th className="text-left py-3 pr-4 font-semibold text-gray-900 dark:text-white">
                        Dimension
                      </th>
                      <th className="text-left py-3 pr-4 font-semibold text-teal-500">CASP Only</th>
                      <th className="text-left py-3 font-semibold text-purple-500">EMI + CASP</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600 dark:text-gray-400">
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Capital requirement
                      </td>
                      <td className="py-3 pr-4">EUR 50K–150K</td>
                      <td className="py-3">EUR 350K+ (EMI minimum)</td>
                    </tr>
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Authorization bodies
                      </td>
                      <td className="py-3 pr-4">Single NCA</td>
                      <td className="py-3">NCA for EMI + NCA for CASP (may be same)</td>
                    </tr>
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Reserve requirements
                      </td>
                      <td className="py-3 pr-4">None</td>
                      <td className="py-3">1:1 reserve backing for EMTs</td>
                    </tr>
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Redemption obligations
                      </td>
                      <td className="py-3 pr-4">None</td>
                      <td className="py-3">At-par redemption at any time</td>
                    </tr>
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Timeline
                      </td>
                      <td className="py-3 pr-4">6–18 months</td>
                      <td className="py-3">9–24 months (sequential applications)</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Significance threshold
                      </td>
                      <td className="py-3 pr-4">N/A</td>
                      <td className="py-3">EBA supervision if token exceeds thresholds</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Circle's experience is instructive here. The company obtained an EMI license from the
            Commission de Surveillance du Secteur Financier (CSSF) in Luxembourg, positioning USDC
            as one of the first major stablecoins with full EU regulatory compliance. That process —
            from initial engagement to authorization — took well over a year and required
            substantial investment in EU-based governance, compliance, and operational
            infrastructure.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            <strong>Best suited for:</strong> Stablecoin issuers, payment companies bridging fiat
            and crypto, and firms whose core business model involves the creation, redemption, or
            custody of e-money tokens. Also relevant for exchange operators who want to offer direct
            fiat on/off-ramp services rather than relying on banking partners. The dual license is
            the most expensive and complex passage, but for the right business model, it creates the
            deepest competitive moat.
          </p>
        </div>
      ),
    },
    {
      id: "decision-framework",
      number: "8.0",
      title: "Choosing the Passage: A Decision Framework",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The five passages are not interchangeable. Each one suits a different starting position,
            risk tolerance, timeline, and strategic intention. The choice between them is itself a
            Layer 5 decision — one that no compliance platform can make and no technology stack can
            optimize.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Route className="h-5 w-5 text-teal-500" /> Passage Selection Logic
              </h4>
              <div className="space-y-4">
                {[
                  {
                    question: "Do you need to serve EU customers within the next 6 months?",
                    yes: "Passage III (Partnership) or Passage II (Acquisition). Direct authorization (Passage I) will not close in time.",
                    no: "All passages remain viable. Proceed to next question.",
                  },
                  {
                    question: "Do you have EUR 2M+ available for market entry?",
                    yes: "Passage II (Acquisition) becomes viable. Passage I is also well-funded. Consider which offers better strategic value.",
                    no: "Passage I (Direct) or Passage III (Partnership). Passage III has lowest capital requirement.",
                  },
                  {
                    question:
                      "Does your business model involve stablecoin issuance or fiat token operations?",
                    yes: "Passage V (EMI–CASP Dual License) is likely required regardless of which other passage you pursue.",
                    no: "Standard CASP authorization is sufficient. Focus on Passages I–IV.",
                  },
                  {
                    question:
                      "Did you obtain an EU national registration before MiCA's application date?",
                    yes: "Passage IV (Transitional) gives you operational continuity while preparing your MiCA application.",
                    no: "Passage IV is no longer available. Focus on Passages I, II, III, or V.",
                  },
                  {
                    question:
                      "Is your primary goal long-term EU market presence or near-term demand validation?",
                    yes: "If long-term: Passage I or II. Build the permanent infrastructure.",
                    no: "If validation: Passage III. Test the market before committing the capital.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">
                          {item.question}
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-3">
                          <div className="text-xs">
                            <span className="font-medium text-teal-600 dark:text-teal-400">
                              If yes:
                            </span>{" "}
                            <span className="text-gray-600 dark:text-gray-400">{item.yes}</span>
                          </div>
                          <div className="text-xs">
                            <span className="font-medium text-amber-600 dark:text-amber-400">
                              If no:
                            </span>{" "}
                            <span className="text-gray-600 dark:text-gray-400">{item.no}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Note that these passages are not mutually exclusive. A firm might begin with Passage III
            (partnership) to establish European market presence while simultaneously pursuing
            Passage I (direct authorization) for long-term independence. A firm using Passage IV
            (transitional) must ultimately complete a Passage I application to continue operating
            after the transitional period expires. The passages are routes, not destinations — and
            the destination, in every case, is full MiCA CASP authorization.
          </p>
        </div>
      ),
    },
    {
      id: "nca-selection",
      number: "9.0",
      title: "The NCA Selection Problem",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Whichever passage a firm chooses (except Passage III, which depends on the partner's
            NCA), it must eventually confront the NCA selection problem: which member state should
            serve as the home jurisdiction? This decision is binding. Once authorized, the home NCA
            is the firm's primary supervisor. The choice shapes regulatory culture, supervisory
            intensity, application timeline, and the quality of the ongoing supervisory
            relationship.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Antonio A. Batalla's earlier work noted the risk of NCA interpretation variance — what
            some practitioners call "gold-plating," where NCAs impose requirements beyond MiCA's
            minimums. That risk is real, and it varies materially by jurisdiction.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Globe className="h-5 w-5 text-teal-500" /> NCA Profiles for US Firms (as of March
                2026)
              </h4>
              <div className="space-y-3">
                {[
                  {
                    nca: "Lithuania (Bank of Lithuania)",
                    strengths:
                      "Fastest processing times. English-language applications accepted. Fintech-friendly culture. Lower operational costs. Growing digital asset ecosystem.",
                    considerations:
                      "Smaller supervisory team. Less established institutional reputation. May attract ESMA scrutiny for perceived leniency.",
                    timeline: "3–6 months",
                  },
                  {
                    nca: "Ireland (Central Bank of Ireland)",
                    strengths:
                      "English-language jurisdiction. Strong rule-of-law reputation. Common-law legal traditions familiar to US firms. Major tech/financial services hub.",
                    considerations:
                      "CBI has historically been conservative. Application standards are high. Higher operational costs than Eastern Europe.",
                    timeline: "6–12 months",
                  },
                  {
                    nca: "France (AMF)",
                    strengths:
                      "Deep supervisory experience from PSAN/DASP regime. Strong fintech ecosystem. Political commitment to European digital asset leadership.",
                    considerations:
                      "French-language documentation may be required. AMF consumer protection focus adds compliance layers. Gold-plating risk on marketing and disclosure.",
                    timeline: "6–12 months",
                  },
                  {
                    nca: "Germany (BaFin)",
                    strengths:
                      "Most experienced EU crypto supervisor. Pre-MiCA licensing track record. Institutional credibility with counterparties and investors.",
                    considerations:
                      "Most conservative interpretations. Longest timelines. Highest compliance expectations. German-language requirements for some documentation.",
                    timeline: "9–18 months",
                  },
                  {
                    nca: "Luxembourg (CSSF)",
                    strengths:
                      "Investment fund capital of Europe. Strong for EMI + CASP dual licenses. Sophisticated financial regulatory culture.",
                    considerations:
                      "Primarily suited for larger, institutional-grade firms. Not optimized for retail-focused CASP models.",
                    timeline: "6–12 months",
                  },
                ].map((item) => (
                  <div
                    key={item.nca}
                    className="p-4 rounded-lg bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {item.nca}
                      </h5>
                      <Badge
                        variant="outline"
                        className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs"
                      >
                        {item.timeline}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="font-medium text-green-600 dark:text-green-400">
                          Strengths:
                        </span>{" "}
                        <span className="text-gray-600 dark:text-gray-400">{item.strengths}</span>
                      </div>
                      <div>
                        <span className="font-medium text-amber-600 dark:text-amber-400">
                          Considerations:
                        </span>{" "}
                        <span className="text-gray-600 dark:text-gray-400">
                          {item.considerations}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The critical insight — one that Antonio A. Batalla's cartography metaphor captures
            precisely — is that NCA selection is not forum shopping. It is route selection. A firm
            that chooses Lithuania for speed must accept a different supervisory culture than one
            that chooses Germany for institutional credibility. Both routes lead to MiCA
            authorization with EU-wide passporting rights. But the journey shapes the firm's
            relationship with European regulation in ways that persist long after authorization is
            granted.
          </p>
        </div>
      ),
    },
    {
      id: "stack-value",
      number: "10.0",
      title: "What the Stack Actually Buys You",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Antonio A. Batalla's formulation — "a strong stack is an advantage; it is not a
            passport" — is the correct frame. But it is worth being precise about what the advantage
            actually consists of, because the value is real even if the limitation is fundamental.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            A US firm with a mature compliance stack — meaning operational Layers 1 through 3 as
            described in the earlier papers — arrives at any of the five passages with specific,
            quantifiable advantages:
          </p>
          <Card className="border-teal-500/20 bg-teal-500/5">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-500" /> Quantified Stack Advantages by
                Passage
              </h4>
              <div className="space-y-3">
                {[
                  {
                    passage: "I (Direct)",
                    advantage:
                      "Pre-submission preparation reduced by 40–60%. Evidence packages for governance, risk management, and control frameworks can be adapted rather than built from scratch. Estimated cost savings: EUR 100K–400K.",
                    metric: "40–60% faster preparation",
                  },
                  {
                    passage: "II (Acquisition)",
                    advantage:
                      "Due diligence accelerated. The acquiring firm can assess the target's compliance infrastructure against its own mature framework — identifying gaps and integration requirements faster than a firm without baseline operational maturity.",
                    metric: "Faster integration assessment",
                  },
                  {
                    passage: "III (Partnership)",
                    advantage:
                      "Stronger negotiating position. Licensed EU CASPs prefer partners with demonstrated operational maturity because it reduces the outsourcing risk that DORA requires them to manage. A SOC 2 Type II report is not a passport, but it is a credibility signal.",
                    metric: "Better partnership terms",
                  },
                  {
                    passage: "IV (Transitional)",
                    advantage:
                      "MiCA application preparation during the transitional period is materially easier when the firm already has evidence systems, policy frameworks, and risk methodologies that can be adapted to MiCA's specific requirements.",
                    metric: "Smoother transition to full MiCA",
                  },
                  {
                    passage: "V (EMI–CASP)",
                    advantage:
                      "The dual license requires demonstrating operational resilience, governance, and risk management to two separate authorization processes. Existing compliance infrastructure reduces the duplication of effort between the EMI and CASP applications.",
                    metric: "Reduced dual-license overhead",
                  },
                ].map((item) => (
                  <div
                    key={item.passage}
                    className="flex gap-4 p-3 rounded-lg bg-white/50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                  >
                    <div className="flex-shrink-0">
                      <Badge
                        variant="outline"
                        className="bg-teal-500/10 text-teal-500 border-teal-500/20 text-xs"
                      >
                        {item.passage}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{item.advantage}</p>
                      <p className="text-xs font-medium text-teal-600 dark:text-teal-400 mt-1">
                        {item.metric}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The stack does not eliminate Layer 5. It does not replace the NCA application. It does
            not substitute for EU legal entity incorporation, local governance, or supervisory
            relationship building. But it compresses the timeline, reduces the cost, and — perhaps
            most importantly — signals to the NCA that the applicant operates at a level of
            institutional maturity that European supervisors respect. NCAs are not algorithms. They
            are human institutions staffed by experienced supervisors who form judgments about
            applicant readiness. A firm that arrives with audited evidence systems and battle-tested
            controls makes a different impression than one that arrives with a blank compliance
            program and a timeline.
          </p>
        </div>
      ),
    },
    {
      id: "coastline-interior",
      number: "11.0",
      title: "From Coastline to Interior",
      content: (
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Antonio A. Batalla said we could see the coastline but the map was incomplete. This
            paper has attempted to draw five routes from that coastline into the interior — from the
            recognition that Layer 5 is non-portable to the practical mechanisms by which US firms
            can actually navigate the EU licensing perimeter.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The cartography is, by nature, provisional. MiCA's regulatory technical standards are
            still being finalized by ESMA and EBA. NCA practices are crystallizing in real time as
            the first wave of CASP applications moves through the system. The GENIUS Act's ultimate
            shape will affect how Passage V interacts with bilateral stablecoin regulation. The map
            will need updates. But the terrain is now visible enough to navigate.
          </p>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Anchor className="h-5 w-5 text-teal-500" /> What This Cartography Establishes
              </h4>
              <div className="space-y-3">
                {[
                  "There are five distinct passages from US operations to EU authorization — not one. The choice between them is a strategic decision with long-term consequences.",
                  'Each passage has a different cost structure, timeline, risk profile, and strategic implication. The "right" passage depends on the firm\'s starting position, not on abstract regulatory analysis.',
                  "A mature compliance stack materially accelerates every passage — but it substitutes for none of them. Antonio A. Batalla's formulation holds: it is an advantage, not a passport.",
                  "NCA selection is not forum shopping. It is route selection. The choice of home supervisor shapes the firm's European regulatory experience for years.",
                  "The passages are not mutually exclusive. Firms can combine them — partnership for speed, direct authorization for permanence, transitional rights for continuity.",
                  "The cartography is provisional. It will require revision as Level 2 and Level 3 measures crystallize and NCA practices mature.",
                ].map((point, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-700 dark:text-gray-300">{point}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <div className="mt-8 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/20">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">
              An Ongoing Conversation
            </h4>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              This exchange with Antonio A. Batalla has now produced three connected papers: the
              original{" "}
              <a
                href="/blog/dora-mica-unified-compliance-stack"
                className="text-teal-600 dark:text-teal-400 hover:underline"
              >
                DORA-MiCA Compliance Stack
              </a>
              , the{" "}
              <a
                href="/insights/layer-5-fragmentation"
                className="text-teal-600 dark:text-teal-400 hover:underline"
              >
                Layer 5 analysis
              </a>
              , and now this cartography. Each has been sharpened by the other's critique. That is
              how serious regulatory analysis should work — not as pronouncement, but as dialogue.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              Antonio A. Batalla's observation that "the most interesting work begins precisely
              where that distinction stops being theoretical" is, in our view, the right frame for
              what comes next. The five passages described here are the beginning of a practical
              cartography, not its completion. The interior — the operational, commercial, and
              cultural work of building genuine European market presence — remains to be mapped.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
              We said a stack can travel. Antonio A. Batalla agreed, but added: it is not a
              passport. We now say: here are the five passages where the passport is actually
              issued. The firms that navigate them successfully will define the next chapter of
              transatlantic digital asset markets. The conversation continues.
            </p>
          </div>
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            <CardContent className="py-6">
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Users className="h-5 w-5 text-teal-500" /> Acknowledgment
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                This paper was written in direct response to{" "}
                <a
                  href="https://www.linkedin.com/in/aamusategui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 hover:underline"
                >
                  <strong>Antonio A. Batalla</strong>
                </a>{" "}
                (Structures for Complexity), whose{" "}
                <a
                  href="https://www.linkedin.com/pulse/new-digression-when-stack-travels-business-model-cannot-batalla-wddve/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 hover:underline"
                >
                  March 2026 response
                </a>{" "}
                to our Layer 5 analysis called for the practical cartography that this paper
                attempts to provide. His insistence that "a strong stack is an advantage; it is not
                a passport" is the organizing principle of every passage described here. Subscribe
                to his{" "}
                <a
                  href="https://www.linkedin.com/newsletters/legaltech-digital-businesses-7349087077604429825/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 hover:underline"
                >
                  LegalTech & Digital Businesses newsletter
                </a>{" "}
                for ongoing analysis of EU regulatory architecture.
              </p>
            </CardContent>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="The Missing Cartography: Five Passages from US Operations to EU Authorization"
      tagline="A practical map of the licensing mechanisms available to US digital asset companies seeking EU market access under MiCA — answering Antonio A. Batalla's call for the cartography that Layer 5 left undrawn."
      readTime="30 min read"
      publishedDate="March 2026"
      abstract={
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            In March 2026, Antonio A. Batalla responded to our Layer 5 analysis with a precise
            observation: the transatlantic licensing asymmetry "remains orphaned of proper
            cartography." We could see the coastline — the non-portability of business models, the
            gap between technical compliance and regulatory authorization, the directional asymmetry
            of the Atlantic crossing — but the map was incomplete. We had established that the
            journey was hard. We had not drawn the routes.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            This paper accepts that challenge. It identifies five distinct passages available to US
            digital asset companies seeking EU market access under MiCA: direct NCA authorization,
            acquisition of an authorized EU entity, strategic partnership with a licensed CASP,
            transitional regime navigation, and the EMI–CASP dual license for stablecoin-adjacent
            business models. Each passage has different requirements, timelines, capital costs, and
            strategic implications. None can be automated. All can be navigated.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            The paper also examines the NCA selection problem — the choice of home member state
            supervisor that shapes the firm's European regulatory experience — and quantifies what a
            mature compliance stack actually buys at each passage. Antonio A. Batalla's formulation
            holds throughout: a strong stack is an advantage; it is not a passport. But the
            advantage is real, measurable, and passage-specific.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
            This is the third paper in an ongoing exchange between Halogate and Antonio A. Batalla
            (Structures for Complexity) on transatlantic digital asset regulation.
          </p>
        </div>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This cartography synthesizes primary regulatory sources (MiCA Title V, DORA, EMD2, national licensing frameworks), NCA guidance documents from BaFin, AMF, Bank of Lithuania, CBI, and CSSF, practitioner experience from US-to-EU market entry advisory, and the ongoing analytical exchange with Antonio A. Batalla. Cost and timeline estimates reflect publicly reported authorization experiences and advisory fee schedules as of March 2026. All regulatory references are current as of publication."
      ctaDemo={{
        title: "Navigating a Passage to EU Authorization?",
        description:
          "Halogate's compliance platform accelerates Layers 1–3 preparation for every passage — from direct NCA applications to partnership due diligence and transitional regime readiness.",
        url: "/request-demo",
        buttonText: "Request a Demo",
      }}
      ctaSecondary={{
        text: "Read: Layer 5 — When the Stack Travels but the Business Model Cannot",
        url: "/insights/layer-5-fragmentation",
      }}
    />
  );
}
