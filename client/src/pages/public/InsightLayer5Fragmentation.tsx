import { WhitepaperTemplate } from "@/components/policies/WhitepaperTemplate";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import {
  AlertTriangle,
  Scale,
  Shield,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Globe,
  Building2,
  Landmark,
  Lock,
  TrendingUp,
  Users,
  BarChart3,
  Map,
  Target,
  Layers,
  Gavel,
  Network,
  FileText,
  Flag,
  Briefcase,
  ShieldCheck,
} from "lucide-react";

export default function InsightLayer5Fragmentation() {
  useEffect(() => {
    const title = "Layer 5: When the Stack Travels but the Business Model Cannot";
    const description = "A US-centric analysis of EU↔US regulatory and";
    const url = "https://halogate.io/insights/layer-5-fragmentation";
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
    { number: "1.0", title: "The Portability Illusion", id: "portability-illusion" },
    { number: "2.0", title: "Five Layers of Compliance Architecture", id: "five-layers" },
    { number: "3.0", title: "Layer 5: The Legal Perimeter", id: "legal-perimeter" },
    {
      number: "4.0",
      title: "Licensing Pathways: Two Continents, Two Philosophies",
      id: "licensing-pathways",
    },
    {
      number: "5.0",
      title: "Supervisory Fragmentation: Who Watches the Watchdog?",
      id: "supervisory-fragmentation",
    },
    {
      number: "6.0",
      title: "Enforcement Asymmetries: The Direction of Travel Matters",
      id: "enforcement-asymmetries",
    },
    { number: "7.0", title: "The US-to-EU Misperception", id: "us-to-eu-misperception" },
    { number: "8.0", title: "Market Access vs. Market Presence", id: "market-access" },
    { number: "9.0", title: "What Travels and What Doesn't", id: "what-travels" },
    { number: "10.0", title: "The Layer-5 Decision Tree", id: "decision-tree" },
    { number: "11.0", title: "Building for Jurisdictional Reality", id: "jurisdictional-reality" },
  ];

  const citations = [
    {
      title: "Regulation (EU) 2023/1114 - Markets in Crypto-Assets (MiCA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32023R1114",
      description: "Full text of the EU's digital asset regulatory framework",
    },
    {
      title:
        "OCC Interpretive Letter 1174 - Authority of National Banks to Provide Cryptocurrency Custody Services (2020)",
      url: "https://www.occ.gov/topics/charters-and-licensing/interpretations-and-actions/2020/int1170.pdf",
      description: "OCC clarification",
    },
    {
      title:
        "OCC Interpretive Letters 1184, 1186, 1188 - Stablecoin and Blockchain Payment Activities",
      url: "https://www.occ.gov/news-issuances/news-releases/2021/nr-occ-2021-2.html",
      description: "OCC authorization for national banks to participate in",
    },
    {
      title: "SEC v. W.J. Howey Co., 328 U.S. 293 (1946)",
      url: "https://supreme.justia.com/cases/federal/us/328/293/",
      description: "Supreme Court decision establishing the four-prong investment contract",
    },
    {
      title:
        "GENIUS Act - Guiding and Establishing National Innovation for U.S. Stablecoins (2025-2026)",
      url: "https://www.congress.gov/bill/119th-congress/senate-bill/394",
      description: "U.S. legislative framework for payment stablecoin regulation",
    },
    {
      title: "Regulation (EU) 2022/2554 - Digital Operational Resilience Act (DORA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32022R2554",
      description: "EU regulation on ICT risk management for financial",
    },
    {
      title: "SEC Staff Accounting Bulletin No. 121 (SAB 121)",
      url: "https://www.sec.gov/oca/staff-accounting-bulletin-121",
      description: "SEC guidance requiring entities custodying digital assets to record",
    },
    {
      title: "ESMA Guidelines on MiCA Implementation (2024)",
      url: "https://www.esma.europa.eu/policy-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica",
      description: "ESMA's official MiCA supervisory guidance and technical standards",
    },
    {
      title: "FinCEN Notice of Proposed Rulemaking - Digital Asset Financial Institutions (2025)",
      url: "https://www.fincen.gov/news/news-releases",
      description: "FinCEN proposed requirements for MSBs and digital asset",
    },
    {
      title: "IOSCO Policy Recommendations for Crypto and Digital Asset Markets (2023)",
      url: "https://www.iosco.org/library/pubdocs/pdf/IOSCOPD747.pdf",
      description: "International standards body recommendations for global crypto market",
    },
    {
      title: "New York BitLicense - 23 NYCRR Part 200",
      url: "https://www.dfs.ny.gov/virtual_currency_businesses",
      description: "NYDFS regulatory framework for virtual currency business activities",
    },
    {
      title: "Basel Committee - Prudential Treatment of Cryptoasset Exposures (2022)",
      url: "https://www.bis.org/bcbs/publ/d545.htm",
      description: "Global prudential standards for banks holding or servicing",
    },
    {
      title: "Antonio A. Batalla, 'Structures for Complexity' - The US-to-EU Misperception (2026)",
      url: "https://www.linkedin.com/in/antonio-a-batalla",
      description: "Original observation on directional asymmetry in transatlantic regulatory",
    },
    {
      title:
        "European Banking Authority (EBA) - Guidelines on MiCA Prudential Requirements for CASPs",
      url: "https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/crypto-assets",
      description: "EBA prudential guidelines for digital asset service providers under",
    },
    {
      title: "SEC Commissioner Hester Peirce - 'Token Safe Harbor Proposal 2.0' (2021)",
      url: "https://www.sec.gov/news/speech/peirce-statement-token-safe-harbor-proposal-2.0",
      description: "Proposed three-year safe harbor for token projects to",
    },
  ];

  const sections = [
    {
      id: "portability-illusion",
      number: "1.0",
      title: "The Portability Illusion",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            There is a persistent belief in American Web3 circles that compliance is a technical
            problem with a technical solution. Build the right governance stack, implement the right
            evidence system, automate the right controls, and you can deploy anywhere. The
            architecture is sound. The tooling is portable. The logic is universal.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            This belief is half right, and the half that is wrong can destroy a company.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The governance patterns that underpin modern compliance programs — risk assessments,
            control frameworks, evidence chains, audit trails — are genuinely portable. A SOC 2 Type
            II evidence package generated in Delaware translates structurally to an ISO 27001
            control set reviewed in Frankfurt. An immutable audit log anchored on Ethereum Sepolia
            carries the same cryptographic guarantees whether it's examined by the SEC or ESMA. The
            technical layer of compliance has achieved a degree of universality that would have been
            unthinkable a decade ago.
          </p>{" "}
          <Card className="border-amber-500/20 bg-amber-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-amber-500" /> The Core Thesis
              </h4>{" "}
              <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                {" "}
                "A stack can travel; a business model may not."
              </p>{" "}
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                {" "}
                Governance patterns and evidence systems are portable across jurisdictions. But
                market access is constrained by licensing pathways, local supervisory expectations,
                and enforcement asymmetries that no amount of technical excellence can abstract
                away.
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            But business models are not technical artifacts. A business model is a set of
            assumptions about who you can serve, what you can offer, how you can earn revenue, and
            under what conditions a regulator will allow you to continue operating. Those
            assumptions are jurisdiction-specific, and they diverge sharply between the United
            States and the European Union in ways that compliance automation cannot reconcile.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            This paper examines that divergence from a US-centric viewpoint. It is written for
            American founders, compliance officers, and investors who are either building for
            European markets or watching European regulatory frameworks — particularly MiCA, DORA,
            and the evolving CASP licensing regime — and asking whether their existing compliance
            infrastructure gives them a head start. The answer is nuanced, and the nuance matters.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "five-layers",
      number: "2.0",
      title: "Five Layers of Compliance Architecture",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            To understand where portability breaks down, it helps to decompose the compliance stack
            into five distinct layers. Each layer has different portability characteristics, and the
            failure to distinguish between them is the source of most transatlantic compliance
            miscalculations.
          </p>{" "}
          <div className="space-y-4">
            {" "}
            {[
              {
                layer: "Layer 1",
                name: "Technical Controls",
                desc: "Encryption, access management, logging, monitoring, vulnerability scanning",
                portable: true,
                icon: Lock,
                color: "teal",
              },
              {
                layer: "Layer 2",
                name: "Evidence Systems",
                desc: "Audit trails, blockchain-anchored evidence, cryptographic proof chains, tamper-proof logs",
                portable: true,
                icon: Shield,
                color: "teal",
              },
              {
                layer: "Layer 3",
                name: "Governance Patterns",
                desc: "Risk assessment frameworks, control mapping, policy libraries, training programs",
                portable: true,
                icon: Layers,
                color: "teal",
              },
              {
                layer: "Layer 4",
                name: "Regulatory Mapping",
                desc: "Framework-specific control alignment (SOC 2 → ISO 27001, CCPA → GDPR), obligation registers",
                portable: "partial",
                icon: Map,
                color: "amber",
              },
              {
                layer: "Layer 5",
                name: "Legal Perimeter",
                desc: "Licensing requirements, supervisory relationships, enforcement expectations, market access conditions",
                portable: false,
                icon: Gavel,
                color: "red",
              },
            ].map((item) => (
              <Card
                key={item.layer}
                className={`border-${item.color}-500/20 bg-${item.color}-500/5`}
              >
                {" "}
                <CardContent className="py-5">
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-lg bg-${item.color}-500/10 flex items-center justify-center`}
                    >
                      {" "}
                      <item.icon className={`h-5 w-5 text-${item.color}-500`} />{" "}
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <div className="flex items-center gap-3 mb-1">
                        {" "}
                        <h4 className="font-bold text-gray-900 dark:text-white">
                          {item.layer}: {item.name}
                        </h4>{" "}
                        <Badge
                          variant="outline"
                          className={
                            item.portable === true
                              ? "bg-teal-500/10 text-teal-500 border-teal-500/20"
                              : item.portable === "partial"
                                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                : "bg-red-500/10 text-red-500 border-red-500/20"
                          }
                        >
                          {" "}
                          {item.portable === true
                            ? "Portable"
                            : item.portable === "partial"
                              ? "Partially Portable"
                              : "Non-Portable"}
                        </Badge>{" "}
                      </div>{" "}
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Layers 1 through 3 travel well. A well-architected compliance platform can generate
            evidence, enforce controls, and implement governance patterns that satisfy auditors in
            any jurisdiction. Layer 4 requires translation but not reinvention — the structural
            similarity between SOC 2 Trust Service Criteria and ISO 27001 Annex A controls means
            that mapping exercises are conceptually straightforward. But "straightforward" is not
            "simple": the real work at Layer 4 is labour-intensive in evidence production, control
            ownership assignment, and audit-ready traceability. The mapping is not hard to
            understand; it is hard to operationalize with the rigour that auditors require.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Layer 5 is where everything changes. The legal perimeter is not a technical problem. It
            is a political, institutional, and cultural problem, and it resists automation in ways
            that American technologists systematically underestimate.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "legal-perimeter",
      number: "3.0",
      title: "Layer 5: The Legal Perimeter",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The legal perimeter is where jurisdiction meets commerce. It determines not what you
            must do to be compliant, but whether you are permitted to operate at all. In the United
            States, the legal perimeter for digital asset businesses is defined by a patchwork of
            federal and state regulators — the SEC, CFTC, FinCEN, OCC, state money transmitter
            licensing authorities, and increasingly, state-specific digital asset frameworks like
            New York's BitLicense. In the European Union, MiCA creates a single, harmonized
            licensing framework administered by national competent authorities (NCAs) under ESMA
            coordination.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            These two systems share almost no structural DNA. They were designed by different
            institutions, under different legal traditions, in response to different market
            failures, and they produce radically different compliance obligations — not at the
            control level, but at the market access level.
          </p>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            <Card className="border-blue-500/20 bg-blue-500/5">
              {" "}
              <CardContent className="py-6">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  {" "}
                  <Flag className="h-5 w-5 text-blue-500" /> US Legal Perimeter
                </h4>{" "}
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>No unified federal crypto licensing regime</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>SEC/CFTC jurisdictional overlap unresolved</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>State-by-state MTL requirements (50+ jurisdictions)</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>GENIUS Act pending — stablecoin framework in flux</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>OCC trust charter pathway available for crypto-native firms</span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-indigo-500/20 bg-indigo-500/5">
              {" "}
              <CardContent className="py-6">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  {" "}
                  <Globe className="h-5 w-5 text-indigo-500" /> EU Legal Perimeter
                </h4>{" "}
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>MiCA: single harmonized CASP licensing regime</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>Passporting rights across 27 member states + EEA</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>DORA mandates operational resilience for CASPs</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>NCA interpretation variance (gold-plating risk)</span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      EU data residency expectations and transfer constraints complicate
                      cross-border ops
                    </span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The structural difference is not a matter of regulatory maturity or political will. It
            is a consequence of institutional design. The EU builds frameworks first and enforces
            them later. The US enforces first — often through litigation — and builds frameworks
            retrospectively. A US-based firm looking at Europe sees clarity where it is accustomed
            to ambiguity. A European firm looking at the US sees chaos where it expects order. Both
            perceptions are accurate, and both are incomplete.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "licensing-pathways",
      number: "4.0",
      title: "Licensing Pathways: Two Continents, Two Philosophies",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            For a US-based digital asset company contemplating European market entry, the licensing
            question is existential. Under MiCA, offering crypto-asset services to EU customers
            without a CASP license — or the transitional authorization granted by a national
            regulator — is unlawful. There is no equivalent of the SEC's enforcement-first,
            license-later approach. You either have authorization or you do not serve the market.
          </p>{" "}
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                {" "}
                <Scale className="h-5 w-5 text-teal-500" /> Licensing Pathway Comparison
              </h4>{" "}
              <div className="overflow-x-auto">
                {" "}
                <table className="w-full text-sm">
                  {" "}
                  <thead>
                    {" "}
                    <tr className="border-b border-gray-200 dark:border-white/10">
                      {" "}
                      <th className="text-left py-3 pr-4 font-semibold text-gray-900 dark:text-white">
                        Dimension
                      </th>{" "}
                      <th className="text-left py-3 pr-4 font-semibold text-blue-500">
                        United States
                      </th>{" "}
                      <th className="text-left py-3 font-semibold text-indigo-500">
                        European Union
                      </th>{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody className="text-gray-600 dark:text-gray-400">
                    {" "}
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Primary regime
                      </td>{" "}
                      <td className="py-3 pr-4">Patchwork (SEC, CFTC, state MTLs)</td>{" "}
                      <td className="py-3">MiCA (harmonized, ESMA-coordinated)</td>{" "}
                    </tr>{" "}
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        License scope
                      </td>{" "}
                      <td className="py-3 pr-4">Activity-specific, state-by-state</td>{" "}
                      <td className="py-3">Service-class based, single passport</td>{" "}
                    </tr>{" "}
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Timeline
                      </td>{" "}
                      <td className="py-3 pr-4">6-24 months (per state); uncertain federally</td>{" "}
                      <td className="py-3">3-12 months (NCA dependent)</td>{" "}
                    </tr>{" "}
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Capital requirements
                      </td>{" "}
                      <td className="py-3 pr-4">Variable; bonding requirements differ by state</td>{" "}
                      <td className="py-3">EUR 50K-150K depending on CASP class</td>{" "}
                    </tr>{" "}
                    <tr className="border-b border-gray-100 dark:border-white/5">
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Governance requirements
                      </td>{" "}
                      <td className="py-3 pr-4">Implicit (enforcement-derived standards)</td>{" "}
                      <td className="py-3">Explicit (MiCA Art. 68, DORA Art. 5-6)</td>{" "}
                    </tr>{" "}
                    <tr>
                      {" "}
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">
                        Cross-border access
                      </td>{" "}
                      <td className="py-3 pr-4">No passporting; per-state authorization</td>{" "}
                      <td className="py-3">Full EEA passporting from single NCA</td>{" "}
                    </tr>{" "}
                  </tbody>{" "}
                </table>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The practical implication is stark. A US firm with a compliance program — SOC 2 Type II
            certified, blockchain-anchored evidence, automated control monitoring — still cannot
            offer services in Europe without MiCA authorization. The compliance stack earns you
            nothing at the border. It may accelerate your NCA application (good evidence systems are
            a competitive advantage in the authorization process), but it does not substitute for
            it.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Conversely, a MiCA-licensed CASP looking at the US market faces the opposite problem: a
            single European license gives you nothing in America. You need FinCEN MSB registration,
            state-by-state money transmitter licensing (or an OCC trust charter, if your model
            supports it), and potentially SEC or CFTC registration depending on what assets you
            handle. The compliance burden doesn't compound; it multiplies.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "supervisory-fragmentation",
      number: "5.0",
      title: "Supervisory Fragmentation: Who Watches the Watchdog?",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Both the US and the EU suffer from supervisory fragmentation, but the shape of that
            fragmentation is different in ways that matter for compliance architecture.
          </p>{" "}
          <Card className="border-blue-500/20 bg-blue-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5 text-blue-500" /> US Supervisory Fragmentation
              </h4>{" "}
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                {" "}
                In the US, fragmentation is <strong>horizontal</strong>: multiple federal agencies
                with overlapping mandates compete for jurisdiction over the same activities.
              </p>{" "}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {" "}
                {[
                  { agency: "SEC", focus: "Securities (Howey Test)", status: "Active enforcement" },
                  {
                    agency: "CFTC",
                    focus: "Commodities & derivatives",
                    status: "Active enforcement",
                  },
                  { agency: "FinCEN", focus: "AML/BSA compliance", status: "Active rulemaking" },
                  {
                    agency: "OCC",
                    focus: "National bank charters",
                    status: "Trust charter pathway",
                  },
                  { agency: "FDIC", focus: "Deposit insurance", status: "Crypto caution letters" },
                  {
                    agency: "State regulators",
                    focus: "MTLs, BitLicense",
                    status: "50+ jurisdictions",
                  },
                ].map((item) => (
                  <div
                    key={item.agency}
                    className="p-3 rounded-lg bg-white/50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/10"
                  >
                    {" "}
                    <div className="font-semibold text-gray-900 dark:text-white text-sm">
                      {item.agency}
                    </div>{" "}
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {item.focus}
                    </div>{" "}
                    <Badge
                      variant="outline"
                      className="mt-2 text-xs bg-blue-500/10 text-blue-400 border-blue-500/20"
                    >
                      {item.status}
                    </Badge>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="border-indigo-500/20 bg-indigo-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <Globe className="h-5 w-5 text-indigo-500" /> EU Supervisory Fragmentation
              </h4>{" "}
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                {" "}
                In the EU, fragmentation is <strong>vertical</strong>: a harmonized framework exists
                at the EU level, but implementation and enforcement are delegated to 27+ national
                competent authorities with varying capacity, appetite, and interpretation.
              </p>{" "}
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                {" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                  <span>
                    <strong>Gold-plating risk:</strong> NCAs may impose requirements beyond MiCA
                    minimums (BaFin's historically conservative approach, AMF's focus on consumer
                    protection)
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                  <span>
                    <strong>Interpretation variance:</strong> The same MiCA article may be read
                    differently in Lithuania vs. France vs. Germany
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />{" "}
                  <span>
                    <strong>Capacity asymmetry:</strong> Some NCAs have deep fintech expertise;
                    others are processing their first CASP applications
                  </span>{" "}
                </li>{" "}
                <li className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                  <span>
                    <strong>Passporting mitigates:</strong> Once licensed by any NCA, services
                    extend across all 27 member states
                  </span>{" "}
                </li>{" "}
              </ul>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            For the US compliance professional, the key insight is this: the EU's vertical
            fragmentation is more predictable than the US's horizontal fragmentation, but it is not
            more simple. You are trading jurisdictional ambiguity for institutional ambiguity. The
            question shifts from "which regulator has authority?" to "how will this particular
            regulator interpret its authority?"
          </p>{" "}
        </div>
      ),
    },
    {
      id: "enforcement-asymmetries",
      number: "6.0",
      title: "Enforcement Asymmetries: The Direction of Travel Matters",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Antonio A. Batalla's original observation — that "when travelling direction and sense
            means different things" — captures a critical asymmetry that most transatlantic
            compliance analysis misses. The regulatory experience of moving from the US to the EU is
            qualitatively different from moving from the EU to the US, even when the same
            regulations apply.
          </p>{" "}
          <Card className="border-teal-500/20 bg-teal-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <ArrowRight className="h-5 w-5 text-teal-500" /> US → EU: From Ambiguity to
                Structure
              </h4>{" "}
              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                {" "}
                <p>
                  {" "}
                  A US firm entering the EU encounters{" "}
                  <strong>more regulatory clarity but higher upfront compliance cost</strong>. MiCA
                  tells you exactly what you need: governance structure (Art. 68), capital
                  requirements (Art. 67), prudential safeguards, conduct-of-business rules, and
                  white paper disclosure obligations. DORA adds ICT risk management, third-party
                  oversight, and incident reporting. The rules are written down. The question is not
                  "what must I do?" but "can I afford to do it?"
                </p>{" "}
                <div className="mt-4 space-y-2">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500" />{" "}
                    <span>Clear authorization pathway with defined requirements</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500" />{" "}
                    <span>Existing US compliance evidence accelerates NCA applications</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
                    <span>
                      EU data residency expectations and transfer constraints may require EU
                      infrastructure
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500" />{" "}
                    <span>
                      No shortcut — MiCA license required regardless of US credentials
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="border-amber-500/20 bg-amber-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <ArrowRight className="h-5 w-5 text-amber-500 rotate-180" /> EU → US: From Structure
                to Ambiguity
              </h4>{" "}
              <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                {" "}
                <p>
                  {" "}
                  A European firm entering the US encounters{" "}
                  <strong>less regulatory clarity but more existential risk</strong>. There is no
                  single application to file, no harmonized framework to follow. Instead, you face
                  simultaneous exposure to the SEC (is your token a security?), the CFTC (is it a
                  commodity?), FinCEN (are you a money services business?), and 50+ state regulators
                  (do you need a money transmitter license in each state?). The answer to "what must
                  I do?" is often "it depends on which regulator acts first."
                </p>{" "}
                <div className="mt-4 space-y-2">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500" />{" "}
                    <span>No single federal license — multi-agency registration required</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500" />{" "}
                    <span>
                      Enforcement risk from SEC/CFTC even while operating in good faith
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
                    <span>
                      State MTL process: 12-24 months, $500K-$2M in legal and bonding costs
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
                    <span>SAB 121 implications for custodial services</span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The directional asymmetry has a practical consequence: US firms tend to{" "}
            <em>overestimate</em> the difficulty of EU market entry (because they project US
            ambiguity onto EU structures) while <em>underestimating</em> the operational cost
            (because they assume their existing compliance stack covers more than it does). European
            firms tend to <em>underestimate</em> the difficulty of US market entry (because they
            expect structural clarity that doesn't exist) while <em>overestimating</em> the value of
            their existing authorization (because a MiCA license carries no weight with US
            regulators).
          </p>{" "}
        </div>
      ),
    },
    {
      id: "us-to-eu-misperception",
      number: "7.0",
      title: "The US-to-EU Misperception",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Antonio A. Batalla's specific framing — that "the US-to-EU misperception deserves its
            own starting statement" — identifies a cognitive bias that deserves systematic
            examination. American firms approaching European markets carry several assumptions that
            are wrong in specific, predictable ways.
          </p>{" "}
          <div className="space-y-4">
            {" "}
            <Card className="border-red-500/20 bg-red-500/5">
              {" "}
              <CardContent className="py-5">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  {" "}
                  <XCircle className="h-5 w-5 text-red-500" /> Misperception #1: "Our SOC 2 Gets Us
                  Halfway There"
                </h4>{" "}
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  SOC 2 Type II certification demonstrates mature controls, but MiCA authorization
                  requires governance structures, capital adequacy, prudential safeguards, and
                  conduct-of-business rules that SOC 2 does not address. A SOC 2 report is evidence
                  of operational maturity, not a substitute for regulatory authorization. It may
                  improve your NCA application's credibility, but it does not reduce the scope of
                  what you must demonstrate.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-red-500/20 bg-red-500/5">
              {" "}
              <CardContent className="py-5">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  {" "}
                  <XCircle className="h-5 w-5 text-red-500" /> Misperception #2: "MiCA Is Just
                  Another Compliance Framework"
                </h4>{" "}
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  MiCA is not a compliance framework. It is a licensing regime. The distinction
                  matters. A compliance framework (SOC 2, ISO 27001, NIST CSF) tells you what
                  controls to implement. A licensing regime tells you whether you may operate. You
                  can fail a SOC 2 audit and continue operating (with reputational consequences).
                  You cannot operate without MiCA authorization — with sanctions risk and, in some
                  Member States, potential criminal exposure. The risk calculus is categorically
                  different.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-red-500/20 bg-red-500/5">
              {" "}
              <CardContent className="py-5">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  {" "}
                  <XCircle className="h-5 w-5 text-red-500" /> Misperception #3: "The EU Is One
                  Market"
                </h4>{" "}
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  Passporting rights mean a single CASP license provides legal access to all 27
                  member states. But legal access is not market access. Consumer expectations,
                  language requirements, local banking relationships, fiat on/off-ramp
                  infrastructure, and cultural norms around financial services vary enormously
                  between, say, Germany and Portugal. The legal perimeter is unified. The commercial
                  perimeter is not.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-red-500/20 bg-red-500/5">
              {" "}
              <CardContent className="py-5">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  {" "}
                  <XCircle className="h-5 w-5 text-red-500" /> Misperception #4: "Enforcement Is
                  Lighter in Europe"
                </h4>{" "}
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  The perception that EU regulators are less aggressive than the SEC is an artifact
                  of timing, not temperament. MiCA enforcement is ramping up in 2025-2026 as
                  transitional periods expire. NCAs in France (AMF), Germany (BaFin), and the
                  Netherlands (AFM) have deep supervisory experience from traditional financial
                  services. GDPR enforcement alone — with fines reaching 4% of global turnover —
                  demonstrates that European regulators have both the mandate and the appetite for
                  aggressive action. The gentleness is gone.
                </p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            These misperceptions are not merely academic. They lead to material business failures:
            US firms that budget for compliance tooling but not for MiCA authorization costs, firms
            that assume their US legal entity can serve European customers remotely without an
            EU-based licensed subsidiary, and firms that treat EU data protection as an afterthought
            rather than a foundational constraint on their European operating model.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "market-access",
      number: "8.0",
      title: "Market Access vs. Market Presence",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The distinction between market access and market presence is where Layer 5 most visibly
            constrains business model portability. Market access is a legal question: may you offer
            services to customers in a jurisdiction? Market presence is a commercial question: can
            you acquire and retain customers profitably?
          </p>{" "}
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-teal-500" /> The Market Access Stack (for US Firms
                Entering the EU)
              </h4>{" "}
              <div className="space-y-3">
                {" "}
                {[
                  {
                    step: "1",
                    label: "EU Legal Entity",
                    desc: "Establish a subsidiary or branch in an EU/EEA member state",
                    cost: "EUR 15K-50K setup + ongoing operational costs",
                    time: "1-3 months",
                  },
                  {
                    step: "2",
                    label: "NCA Selection",
                    desc: "Choose home member state NCA for MiCA authorization — jurisdiction shopping is real and strategic",
                    cost: "Advisory costs EUR 30K-100K",
                    time: "1-2 months analysis",
                  },
                  {
                    step: "3",
                    label: "CASP Authorization",
                    desc: "File MiCA authorization application with governance, capital, prudential, and conduct-of-business documentation",
                    cost: "EUR 100K-500K (legal + preparation)",
                    time: "3-12 months",
                  },
                  {
                    step: "4",
                    label: "Operational Infrastructure",
                    desc: "EU-based data processing (GDPR), local banking relationships, fiat on/off-ramp partners",
                    cost: "EUR 50K-200K annual",
                    time: "2-6 months",
                  },
                  {
                    step: "5",
                    label: "DORA Compliance",
                    desc: "ICT risk management framework, third-party oversight, incident reporting capabilities",
                    cost: "EUR 50K-150K implementation",
                    time: "3-6 months",
                  },
                  {
                    step: "6",
                    label: "Ongoing Supervision",
                    desc: "Periodic reporting, NCA inspections, annual fitness-and-propriety assessments",
                    cost: "EUR 100K-300K annual",
                    time: "Continuous",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-4 p-4 rounded-lg bg-gray-50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                  >
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                      {item.step}
                    </div>{" "}
                    <div className="flex-1">
                      {" "}
                      <div className="font-semibold text-gray-900 dark:text-white text-sm">
                        {item.label}
                      </div>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.desc}</p>{" "}
                      <div className="flex gap-4 mt-2">
                        {" "}
                        <span className="text-xs text-gray-500">
                          <strong>Cost:</strong> {item.cost}
                        </span>{" "}
                        <span className="text-xs text-gray-500">
                          <strong>Timeline:</strong> {item.time}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="mt-4 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                {" "}
                <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                  {" "}
                  Total estimated cost for EU market entry: EUR 350K - 1.3M in Year 1, excluding
                  personnel. This is the price of Layer 5 — and no compliance platform can reduce it
                  to zero.
                </p>{" "}
              </div>{" "}
              <div className="mt-4 p-4 rounded-lg bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/10">
                {" "}
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                  {" "}
                  <BarChart3 className="h-4 w-4 text-teal-500" /> Cost Range Methodology Note
                </h5>{" "}
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                  {" "}
                  The EUR 350K-1.3M range reflects four primary cost drivers that vary by CASP
                  profile:
                </p>{" "}
                <div className="grid grid-cols-2 gap-2">
                  {" "}
                  {[
                    {
                      driver: "Service class",
                      low: "Non-custody (exchange, advisory)",
                      high: "Custody services (higher capital, governance burden)",
                    },
                    {
                      driver: "EU entity status",
                      low: "Existing EU subsidiary or branch",
                      high: "Greenfield EU entity formation required",
                    },
                    {
                      driver: "Infrastructure model",
                      low: "Cloud-native, outsourced ops",
                      high: "On-premises, in-house compliance team",
                    },
                    {
                      driver: "Banking & on-ramp",
                      low: "Partner/white-label fiat rails",
                      high: "Direct banking relationships, own on-ramp",
                    },
                  ].map((item) => (
                    <div
                      key={item.driver}
                      className="p-2 rounded bg-white/50 dark:bg-white/[0.02] border border-gray-100 dark:border-white/5"
                    >
                      {" "}
                      <div className="font-medium text-xs text-gray-900 dark:text-white">
                        {item.driver}
                      </div>{" "}
                      <div className="text-xs text-teal-600 dark:text-teal-400 mt-1">
                        Low end: {item.low}
                      </div>{" "}
                      <div className="text-xs text-amber-600 dark:text-amber-400">
                        High end: {item.high}
                      </div>{" "}
                    </div>
                  ))}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Market presence requires additional investment that compliance tooling cannot automate:
            local language support, EU-based customer service, relationships with European banking
            partners, integration with SEPA payment infrastructure, and — critically — an
            understanding of European consumer expectations around data privacy that goes beyond
            GDPR technical compliance. European consumers are culturally predisposed to view data
            protection as a fundamental right, not a regulatory obligation. That distinction shapes
            product design, marketing, and customer relationships in ways that American firms
            consistently underestimate.
          </p>{" "}
        </div>
      ),
    },
    {
      id: "what-travels",
      number: "9.0",
      title: "What Travels and What Doesn't",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The practical question for any US-based firm is: given the non-portability of Layer 5,
            what value does a mature compliance stack actually provide when entering European
            markets? The answer is: significant but bounded.
          </p>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            <Card className="border-teal-500/20 bg-teal-500/5">
              {" "}
              <CardContent className="py-6">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-teal-500" /> What Travels
                </h4>{" "}
                <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Evidence architecture:</strong> Blockchain-anchored audit trails,
                      cryptographic proof chains, tamper-proof logs — these carry universal
                      evidentiary weight
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Control frameworks:</strong> SOC 2 controls map structurally to ISO
                      27001 Annex A — the translation is conceptually straightforward, though
                      operationally labour-intensive
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Risk assessment methodologies:</strong> Quantitative and qualitative
                      risk frameworks are jurisdiction-agnostic
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Governance patterns:</strong> Policy hierarchies, approval workflows,
                      access reviews, training programs
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Technical security controls:</strong> Encryption, IAM, SIEM,
                      vulnerability management, penetration testing
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Operational maturity signals:</strong> Auditor confidence, due
                      diligence packages, institutional readiness
                    </span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="border-red-500/20 bg-red-500/5">
              {" "}
              <CardContent className="py-6">
                {" "}
                <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  {" "}
                  <XCircle className="h-5 w-5 text-red-500" /> What Doesn't Travel
                </h4>{" "}
                <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  {" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Licensing status:</strong> US registrations, state MTLs, SEC no-action
                      letters carry zero weight with EU NCAs
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Regulatory relationships:</strong> Your relationship with the OCC does
                      not translate to BaFin or AMF
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Legal entity structure:</strong> Delaware LLCs cannot hold MiCA
                      authorizations — EU-based entity required
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Data architecture assumptions:</strong> US data handling practices may
                      conflict with EU data residency expectations and cross-border transfer
                      constraints
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Consumer protection models:</strong> US caveat-emptor assumptions
                      conflict with EU consumer protection mandates
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2">
                    {" "}
                    <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />{" "}
                    <span>
                      <strong>Revenue model assumptions:</strong> Fee structures, marketing
                      practices, and product bundling rules differ materially
                    </span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card className="border-teal-500/20 bg-teal-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                {" "}
                <TrendingUp className="h-5 w-5 text-teal-500" /> The Competitive Advantage of
                Portable Compliance
              </h4>{" "}
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {" "}
                While Layer 5 cannot be automated, firms with mature Layers 1-3 enter the MiCA
                authorization process with a material advantage. NCAs evaluate applicants on
                governance maturity, operational resilience, and evidence quality. A firm that can
                produce blockchain-anchored compliance evidence, demonstrate automated control
                monitoring, and present a complete audit trail with cryptographic integrity
                verification is objectively stronger than a firm with manual spreadsheet-based
                compliance. The stack doesn't eliminate the licensing hurdle, but it lowers the bar
                to clear it — and it dramatically reduces the ongoing cost of supervisory compliance
                once authorized.
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>
      ),
    },
    {
      id: "decision-tree",
      number: "10.0",
      title: "The Layer-5 Decision Tree",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The analysis above can be distilled into a practical decision sequence. For US firms
            evaluating EU market entry, these six questions determine your Layer-5 exposure — and
            each "yes" increases both the cost and complexity of your market access path.
          </p>{" "}
          <Card className="border-teal-500/20 bg-teal-500/5">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-teal-500" /> Layer-5 Readiness Assessment
              </h4>{" "}
              <div className="space-y-0">
                {" "}
                {[
                  {
                    num: "Q1",
                    question: "Do you serve — or intend to serve — EU/EEA-resident persons?",
                    yesImplication: "MiCA authorization required. Proceed to Q2.",
                    noImplication:
                      "Layer 5 EU exposure is minimal. Monitor reverse-solicitation rules.",
                    color: "teal",
                  },
                  {
                    num: "Q2",
                    question:
                      "Which CASP services will you offer? (custody vs. execution/exchange vs. advisory)",
                    yesImplication:
                      "Custody triggers highest capital requirements (EUR 125K-150K) and governance burden. Non-custody services have lower thresholds.",
                    noImplication: "",
                    color: "blue",
                  },
                  {
                    num: "Q3",
                    question:
                      "Will you operate under your own CASP license, or via a partner/white-label arrangement?",
                    yesImplication:
                      "Own license: full NCA application, EU entity, governance structure. Partner/white-label: faster entry, lower control, dependency risk.",
                    noImplication: "",
                    color: "indigo",
                  },
                  {
                    num: "Q4",
                    question: "Do you already have an EU legal entity with appropriate governance?",
                    yesImplication:
                      "Existing entity reduces setup cost by EUR 15K-50K and timeline by 1-3 months. Governance structure may still need MiCA-specific adaptation.",
                    noImplication: "",
                    color: "purple",
                  },
                  {
                    num: "Q5",
                    question:
                      "Is your third-party/outsourcing model compatible with EU supervisory expectations?",
                    yesImplication:
                      "DORA Art. 28-30 imposes strict ICT third-party oversight. US cloud providers must meet EU contractual and data processing requirements.",
                    noImplication: "",
                    color: "amber",
                  },
                  {
                    num: "Q6",
                    question: "Do you have a banking/on-ramp plan for EU fiat operations?",
                    yesImplication:
                      "EU banking relationships are independently difficult for crypto firms. Plan 3-6 months for banking partner acquisition. Consider EMI partnerships.",
                    noImplication: "",
                    color: "rose",
                  },
                ].map((item, idx) => (
                  <div key={item.num} className="flex gap-4 relative">
                    {" "}
                    {idx < 5 && (
                      <div className="absolute left-4 top-12 bottom-0 w-px bg-gray-200 dark:bg-white/10" />
                    )}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-xs z-10">
                      {" "}
                      {item.num}
                    </div>{" "}
                    <div className="flex-1 pb-5">
                      {" "}
                      <h5 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {item.question}
                      </h5>{" "}
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                        {" "}
                        {item.yesImplication}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="mt-2 p-3 rounded-lg bg-teal-500/5 border border-teal-500/20">
                {" "}
                <p className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                  {" "}
                  If you answered "yes" to Q1: you have Layer-5 exposure. Questions 2-6 determine
                  the magnitude of your market entry investment and the optimal licensing pathway.
                  This decision tree does not replace legal counsel — but it ensures you ask the
                  right questions before engaging one.
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>
      ),
    },
    {
      id: "jurisdictional-reality",
      number: "11.0",
      title: "Building for Jurisdictional Reality",
      content: (
        <div className="space-y-6">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            The thesis of this paper — that a stack can travel but a business model may not — is not
            an argument against transatlantic expansion. It is an argument for doing it with
            accurate expectations.
          </p>{" "}
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                {" "}
                <ShieldCheck className="h-5 w-5 text-teal-500" /> Recommendations for US Firms
                Approaching EU Markets
              </h4>{" "}
              <div className="space-y-4">
                {" "}
                {[
                  {
                    num: "1",
                    title: "Separate your compliance stack from your market entry strategy",
                    desc: "Your platform, evidence systems, and governance patterns are assets. Your market entry is a separate capital expenditure that requires legal counsel, local partners, and regulatory advisory — not more software.",
                  },
                  {
                    num: "2",
                    title: "Budget for Layer 5 explicitly",
                    desc: "EUR 350K-1.3M in Year 1 for EU market entry is a reasonable planning assumption. This is not a compliance cost — it is a market access cost. Your CFO needs to understand the distinction.",
                  },
                  {
                    num: "3",
                    title: "Choose your home NCA strategically",
                    desc: "Lithuania, Ireland, and France have emerged as preferred CASP authorization jurisdictions for different reasons (speed, English-language processing, fintech-friendly culture). The choice of NCA shapes your regulatory experience for years.",
                  },
                  {
                    num: "4",
                    title: "Build for GDPR from the architecture level",
                    desc: "EU data residency and cross-border transfer constraints are not feature flags. If your current architecture assumes US-based data processing, you need EU infrastructure before you need an NCA application. Meeting EU data protection expectations is a prerequisite to MiCA authorization, not a parallel workstream.",
                  },
                  {
                    num: "5",
                    title: "Treat DORA as a competitive advantage, not a burden",
                    desc: "US firms with mature operational resilience practices (BCP, DR, incident response) are already close to DORA compliance. Formalizing these practices under DORA's framework creates a governance asset that European competitors — many of whom are still building these capabilities — cannot easily replicate.",
                  },
                  {
                    num: "6",
                    title: "Plan for bilateral compliance, not sequential compliance",
                    desc: "If you intend to serve both US and EU markets, build your compliance architecture for dual-jurisdiction operation from inception. Retrofitting is 3-5x more expensive than designing for it.",
                  },
                ].map((item) => (
                  <div key={item.num} className="flex gap-4">
                    {" "}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-500 font-bold text-sm">
                      {item.num}
                    </div>{" "}
                    <div>
                      {" "}
                      <h5 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {item.title}
                      </h5>{" "}
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {item.desc}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="mt-8 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/20">
            {" "}
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">
              Conclusion
            </h4>{" "}
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              {" "}
              Layer 5 — the legal perimeter — is the layer that compliance platforms cannot automate
              and technology cannot abstract. It is where governance meets geography, where evidence
              meets enforcement, and where the portability of your technical stack confronts the
              non-portability of your business model.
            </p>{" "}
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              {" "}
              The firms that will succeed in transatlantic digital asset markets are those that
              invest equally in Layers 1-3 (technical controls, evidence systems, governance
              patterns) and Layer 5 (legal entity structure, regulatory authorization, supervisory
              relationships). The stack gives you speed. Layer 5 gives you permission. You need
              both.
            </p>{" "}
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
              {" "}
              A stack can travel. A business model must be rebuilt. The companies that understand
              this distinction will define the next decade of transatlantic digital asset markets.
              The companies that don't will learn it the expensive way.
            </p>{" "}
          </div>{" "}
          <Card className="border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]">
            {" "}
            <CardContent className="py-6">
              {" "}
              <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                {" "}
                <Users className="h-5 w-5 text-teal-500" /> Acknowledgment
              </h4>{" "}
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {" "}
                This paper was inspired by a conversation with <strong>
                  Antonio A. Batalla
                </strong>{" "}
                (Structures for Complexity), whose observation that "the US-to-EU misperception
                deserves its own post with this starting statement: when travelling, direction and
                sense means different things" crystallized the directional asymmetry at the heart of
                transatlantic regulatory analysis. His work on structural complexity in regulatory
                systems informed the five-layer decomposition presented here.
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>
      ),
    },
  ];

  return (
    <WhitepaperTemplate
      title="Layer 5: When the Stack Travels but the Business Model Cannot"
      tagline="A US-centric analysis of EU↔US regulatory fragmentation — why governance patterns port across borders but licensing pathways, enforcement asymmetries, and supervisory expectations do not."
      readTime="35 min read"
      publishedDate="February 2026"
      abstract={
        <div className="space-y-4">
          {" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            There is a growing assumption among US-based digital asset companies that a mature
            compliance stack — automated controls, blockchain-anchored evidence, SOC 2 certification
            — provides a transferable foundation for European market entry. This assumption is
            partially correct and dangerously incomplete.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            This paper decomposes compliance architecture into five layers and demonstrates that
            while Layers 1-3 (technical controls, evidence systems, governance patterns) are
            genuinely portable across jurisdictions, Layer 5 — the legal perimeter — is not. Layer 5
            encompasses licensing regimes, supervisory relationships, enforcement philosophies, and
            market access conditions that vary fundamentally between the US and the EU and resist
            automation.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {" "}
            Drawing on the regulatory divergence between MiCA's harmonized CASP licensing framework
            and America's fragmented multi-agency approach, we examine four common misperceptions
            held by US firms approaching European markets, quantify the cost of Layer 5 market entry
            (EUR 350K-1.3M in Year 1), and provide a six-point framework for building bilateral
            compliance architectures that acknowledge jurisdictional reality without abandoning the
            efficiency gains of a portable compliance stack.
          </p>{" "}
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
            {" "}
            Developed in collaboration with Antonio A. Batalla (Structures for Complexity).
          </p>{" "}
        </div>
      }
      tableOfContents={tableOfContents}
      sections={sections}
      citations={citations}
      methodologyNote="This analysis synthesizes primary regulatory sources (MiCA, DORA, OCC Interpretive Letters, SEC enforcement actions), practitioner experience from US-to-EU market entry projects, and the structural complexity framework developed by Antonio A. Batalla. Cost estimates are derived from publicly available advisory fee schedules and reported authorization costs across multiple EU member states. All regulatory references are current as of February 2026."
      ctaDemo={{
        title: "Building for Both Sides of the Atlantic?",
        description: "Halogate's compliance platform automates Layers 1-3",
        url: "/request-demo",
        buttonText: "Request a Demo",
      }}
      ctaSecondary={{
        text: "Read: The DORA-MiCA Compliance Stack",
        url: "/insights/dora-mica-whitepaper",
      }}
    />
  );
}
